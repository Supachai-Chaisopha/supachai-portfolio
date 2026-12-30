"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { Clip, createCharacter, Look } from "./character-model";
import { setMotion, useMotion } from "./motion";

type Character = Awaited<ReturnType<typeof createCharacter>>;

const looks: { value: Look; label: string }[] = [
  { value: "finished", label: "Finished" },
  { value: "plain", label: "Shape only" },
  { value: "wireframe", label: "Triangles" },
  { value: "skeleton", label: "Skeleton" },
];

/** "still" is the moment that is shown when motion is off, in seconds. */
const clips: { value: Clip; label: string; still: number }[] = [
  { value: "idle", label: "Stand", still: 0.5 },
  { value: "walk", label: "Walk", still: 0.3 },
  { value: "talk", label: "Talk", still: 3.1 },
  { value: "wave", label: "Wave", still: 1.5 },
  { value: "wai", label: "Wai", still: 1.8 },
  { value: "present", label: "Present", still: 2 },
  { value: "think", label: "Think", still: 2.5 },
];

type ChoiceProps<Value extends string> = {
  title: string;
  options: { value: Value; label: string }[];
  selected: Value;
  onSelect: (value: Value) => void;
};

function Choice<Value extends string>({
  title,
  options,
  selected,
  onSelect,
}: ChoiceProps<Value>) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-muted">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-white/15 px-4 text-sm text-foreground transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent/15 has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={title}
              value={value}
              checked={value === selected}
              onChange={() => onSelect(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The 3D character, to turn around and take apart. */
export function CharacterViewer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const characterRef = useRef<Promise<Character> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [look, setLook] = useState<Look>("finished");
  const [clip, setClip] = useState<Clip>("idle");
  const [turn, setTurn] = useState(20);
  const isMotionOn = useMotion();
  // The drawing loop reads the choices from here
  const choices = useRef({ look, clip, turn });
  const redraw = useRef(() => {});

  useEffect(() => {
    choices.current = { look, clip, turn };
    redraw.current();
  }, [look, clip, turn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let character: Character = null;
    let isStopped = false;
    let isVisible = true;
    let frame = 0;
    let previous = 0;
    let heading = 0;
    let nextBlink = 2;

    function draw(elapsed: number, seconds: number) {
      if (!canvas || !character) return;
      const { look, clip, turn } = choices.current;
      const { clientWidth: width, clientHeight: height } = canvas;
      if (seconds > nextBlink + 0.2)
        nextBlink = seconds + 2 + Math.random() * 3;
      const blink = clamp((seconds - nextBlink) / 0.2);
      const goal = (turn * Math.PI) / 180;
      heading = elapsed
        ? heading + (goal - heading) * (1 - Math.exp(-elapsed / 0.09))
        : goal;
      character.setLook(look);
      if (isMotionOn) character.play(clip);
      else {
        const still = clips.find(({ value }) => value === clip)?.still ?? 0;
        character.freeze(clip, still);
      }
      character.draw(
        elapsed,
        { width, height },
        {
          placement: {
            x: width / 2,
            ground: height * 0.92,
            scale: (height * 0.84) / 1.8,
          },
          heading,
          lookX: 0,
          lookY: 0,
          blink: isMotionOn ? Math.sin(blink * Math.PI) : 0,
          smile: 0.3,
          reveal: 1,
          fadeLine: null,
        },
      );
    }

    function animate(milliseconds: number) {
      frame = requestAnimationFrame(animate);
      const seconds = milliseconds / 1000;
      const elapsed = Math.min(seconds - previous, 0.1);
      previous = seconds;
      if (isVisible) draw(elapsed, seconds);
    }

    const resizeObserver = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      character?.resize(canvas.clientWidth, canvas.clientHeight, ratio);
      draw(0, 0);
    });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });

    characterRef.current ??= import("./character-model").then((model) =>
      model.createCharacter(canvas),
    );
    characterRef.current
      .then((created) => {
        if (isStopped) return;
        if (!created) {
          setStatus("failed");
          return;
        }
        character = created;
        setStatus("ready");
        resizeObserver.observe(canvas);
        visibilityObserver.observe(canvas);
        if (isMotionOn) frame = requestAnimationFrame(animate);
        else redraw.current = () => draw(0, 0);
      })
      .catch((error) => {
        console.warn("The 3D character could not start.", error);
        if (!isStopped) setStatus("failed");
      });

    return () => {
      isStopped = true;
      redraw.current = () => {};
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [isMotionOn]);

  function handleDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (event.buttons !== 1) return;
    const { movementX } = event;
    setTurn((current) => clamp(current + movementX * 0.6, -180, 180));
  }

  return (
    <div className="grid items-center gap-8 rounded-2xl border border-white/10 bg-surface p-5 sm:p-8 lg:grid-cols-2">
      <div className="relative h-[26rem] rounded-lg bg-background lg:h-[34rem]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={(event) =>
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          onPointerMove={handleDrag}
          className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
        />
        {status !== "ready" && (
          <p
            role="status"
            className="absolute inset-0 grid place-items-center p-6 text-center text-muted"
          >
            {status === "loading"
              ? "Loading the 3D character…"
              : "The 3D character needs WebGL, which this browser does not offer."}
          </p>
        )}
      </div>
      <div className="space-y-7">
        <Choice
          title="Look"
          options={looks}
          selected={look}
          onSelect={setLook}
        />
        <Choice
          title="Motion"
          options={clips}
          selected={clip}
          onSelect={setClip}
        />
        <label className="block text-sm font-medium text-muted">
          Turn
          <input
            type="range"
            min={-180}
            max={180}
            value={turn}
            onChange={(event) => setTurn(Number(event.target.value))}
            className="mt-3 block h-6 w-full cursor-pointer accent-accent"
          />
        </label>
        <p className="text-sm text-muted">You can also drag the character.</p>
        <button
          type="button"
          onClick={() => setMotion(!isMotionOn)}
          className="min-h-11 cursor-pointer text-sm text-muted underline underline-offset-4 transition-colors hover:text-accent"
        >
          {isMotionOn ? "Pause motion" : "Play motion"}
        </button>
      </div>
    </div>
  );
}

function clamp(value: number, low = 0, high = 1) {
  return Math.min(high, Math.max(low, value));
}
