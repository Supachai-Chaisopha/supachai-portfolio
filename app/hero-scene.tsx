"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import characterStill from "@/public/character/still.webp";
import { setMotion, useMotion } from "./motion";

/* -------------------------------------------------------------------------- */
/* Settings: change the look of the scene here                                */
/* -------------------------------------------------------------------------- */

const CYAN = "34, 211, 238";
const BLUE = "59, 130, 246";
const WHITE = "230, 237, 247";

const FULL_CIRCLE = Math.PI * 2;

/** Sizes and positions are fractions of the character's width and height. */
const rings = [
  // Two orbits that pass behind the character and in front of the chest
  { y: 0.74, radius: 0.6, tilt: 0.3, roll: -0.12, speed: 0.7, color: CYAN },
  { y: 0.74, radius: 0.68, tilt: 0.2, roll: 0.16, speed: -0.45, color: BLUE },
  // A halo that always stays behind the head
  {
    y: 0.36,
    radius: 0.39,
    tilt: 1.3,
    roll: 0.3,
    speed: 0.5,
    color: CYAN,
    alwaysBehind: true,
  },
];

const orbitLabels = ["DATA", "AUTOMATION", "APPLICATION"];

type Ring = (typeof rings)[number];
type Stage = { x: number; y: number; width: number; height: number };
type Pointer = { x: number; y: number };

/* -------------------------------------------------------------------------- */
/* Drawing                                                                    */
/* -------------------------------------------------------------------------- */

/** Finds where a point on a ring appears on screen, and how close it is. */
function projectRingPoint(
  ring: Ring,
  angle: number,
  stage: Stage,
  pointer: Pointer,
  isSmall: boolean,
) {
  const radius = ring.radius * stage.width * (isSmall ? 0.86 : 1);
  const tilt = ring.tilt + pointer.y * 0.1;
  const roll = ring.roll + pointer.x * 0.1;

  // depth: -1 is far behind the character, 1 is closest to the viewer
  const depth = Math.sin(angle) * Math.cos(tilt);
  const perspective = 1 + depth * 0.12;
  const x = Math.cos(angle) * radius * perspective;
  const y = Math.sin(angle) * Math.sin(tilt) * radius * perspective;

  return {
    x: stage.x + x * Math.cos(roll) - y * Math.sin(roll) + pointer.x * 10,
    y:
      stage.y +
      ring.y * stage.height +
      x * Math.sin(roll) +
      y * Math.cos(roll),
    depth,
    isFront: !ring.alwaysBehind && Math.sin(angle) > 0,
  };
}

function drawDot(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
) {
  context.fillStyle = `rgba(${color}, ${alpha * 0.18})`;
  context.beginPath();
  context.arc(x, y, size * 3.5, 0, FULL_CIRCLE);
  context.fill();
  context.fillStyle = `rgba(${color}, ${alpha})`;
  context.beginPath();
  context.arc(x, y, size, 0, FULL_CIRCLE);
  context.fill();
}

function drawLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  alpha: number,
  fontFamily: string,
) {
  context.font = `500 12px ${fontFamily}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  const width = context.measureText(text).width + 24;

  context.globalAlpha = alpha;
  context.beginPath();
  context.roundRect(x - width / 2, y - 40, width, 26, 13);
  context.fillStyle = "rgba(14, 21, 48, 0.85)";
  context.fill();
  context.strokeStyle = `rgba(${CYAN}, 0.6)`;
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = `rgb(${WHITE})`;
  context.fillText(text, x, y - 26.5);
  context.globalAlpha = 1;
}

function createParticles(count: number) {
  return Array.from({ length: count }, () => ({
    angle: Math.random() * FULL_CIRCLE,
    radius: 0.4 + Math.random() * 0.75,
    y: Math.random(),
    size: 0.6 + Math.random() * 1.5,
    speed: 0.04 + Math.random() * 0.12,
    color: Math.random() > 0.35 ? CYAN : BLUE,
  }));
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

type HeroSceneProps = {
  labelledBy: string;
  left: ReactNode;
  right: ReactNode;
};

/**
 * The hero: text on both sides and the character in the middle. One canvas is
 * behind the character and one is in front, so the rings wrap around it. The
 * moving character itself is drawn by character-guide.tsx.
 */
export function HeroScene({ labelledBy, left, right }: HeroSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  const isMotionOn = useMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const stageElement = stageRef.current;
    const backCanvas = backRef.current;
    const frontCanvas = frontRef.current;
    const back = backCanvas?.getContext("2d");
    const front = frontCanvas?.getContext("2d");
    if (!section || !stageElement || !backCanvas || !frontCanvas) return;
    if (!back || !front) return;

    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const fontFamily =
      getComputedStyle(section).getPropertyValue("--font-geist-mono") ||
      "monospace";

    const particles = createParticles(90);
    const stage: Stage = { x: 0, y: 0, width: 0, height: 0 };
    const pointer: Pointer = { x: 0, y: 0 };
    let target: Pointer | null = null;
    let isSmall = false;
    let isVisible = true;
    let frame = 0;
    let lastDraw = 0;
    let start = 0;

    /** drawn: how much of the rings is visible, from 0 to 1 */
    function draw(seconds: number, drawn = 1) {
      if (!back || !front || !section) return;
      const { width, height } = section.getBoundingClientRect();
      back.clearRect(0, 0, width, height);
      front.clearRect(0, 0, width, height);

      // Phones get fewer particles
      for (const particle of particles.slice(0, isSmall ? 26 : 90)) {
        const angle = particle.angle + particle.speed * seconds;
        const depth = Math.sin(angle);
        const offsetX = Math.cos(angle) * particle.radius * stage.width;
        const coversFace =
          particle.y < 0.65 && Math.abs(offsetX) < stage.width * 0.3;
        drawDot(
          depth > 0.2 && !coversFace ? front : back,
          stage.x + offsetX + pointer.x * depth * 26,
          stage.y + particle.y * stage.height + pointer.y * depth * 16,
          particle.size * (1 + depth * 0.4),
          particle.color,
          (0.45 + depth * 0.3) * drawn,
        );
      }

      const segments = isSmall ? 72 : 128;
      for (const ring of rings) {
        for (let i = 0; i < segments * drawn; i++) {
          const angle = (i / segments) * FULL_CIRCLE;
          const next = ((i + 1.01) / segments) * FULL_CIRCLE;
          const from = projectRingPoint(ring, angle, stage, pointer, isSmall);
          const to = projectRingPoint(ring, next, stage, pointer, isSmall);

          // A bright head with a fading tail that travels around the ring
          const travel = (angle - seconds * ring.speed) / FULL_CIRCLE;
          const progress = travel - Math.floor(travel);
          const glow = Math.pow(ring.speed > 0 ? progress : 1 - progress, 7);
          const alpha = 0.16 + (from.depth + 1) * 0.1 + glow * 0.64;

          const context = from.isFront ? front : back;
          context.beginPath();
          context.moveTo(from.x, from.y);
          context.lineTo(to.x, to.y);
          if (glow > 0.05) {
            context.strokeStyle = `rgba(${ring.color}, ${glow * 0.25})`;
            context.lineWidth = 9;
            context.stroke();
          }
          context.strokeStyle = `rgba(${ring.color}, ${alpha})`;
          context.lineWidth = 1.2 + (from.depth + 1) * 0.5;
          context.stroke();
        }
      }

      if (drawn < 1) return;
      orbitLabels.forEach((label, index) => {
        const angle =
          seconds * 0.16 + 0.5 + (index / orbitLabels.length) * FULL_CIRCLE;
        const point = projectRingPoint(rings[0], angle, stage, pointer, isSmall);
        const context = point.isFront ? front : back;
        const alpha = 0.7 + point.depth * 0.3;
        drawDot(context, point.x, point.y, 4, CYAN, alpha);
        if (!isSmall) {
          drawLabel(context, label, point.x, point.y, alpha, fontFamily);
        }
      });
    }

    function animate(time: number) {
      frame = requestAnimationFrame(animate);
      // Phones run at about 30 frames per second to save battery
      if (isSmall && time - lastDraw < 30) return;
      const elapsed = Math.min(time - lastDraw, 100);
      lastDraw = time;

      // Without a mouse, the character sways gently on its own
      const seconds = time / 1000;
      const goal = target ?? {
        x: Math.sin(seconds * 0.7) * 0.45,
        y: Math.sin(seconds * 0.5) * 0.25,
      };
      const ease = 1 - Math.exp(-elapsed / 140);
      pointer.x += (goal.x - pointer.x) * ease;
      pointer.y += (goal.y - pointer.y) * ease;
      section?.style.setProperty("--pointer-x", pointer.x.toFixed(4));
      section?.style.setProperty("--pointer-y", pointer.y.toFixed(4));

      // Opening scene: the rings draw themselves first
      if (!start) start = seconds;
      const progress = Math.min((seconds - start) / 0.9, 1);
      draw(seconds, 1 - (1 - progress) ** 3);
    }

    /** Runs the animation only when it is on screen and allowed. */
    function update() {
      cancelAnimationFrame(frame);
      if (!isMotionOn) {
        pointer.x = 0;
        pointer.y = 0;
        section?.style.setProperty("--pointer-x", "0");
        section?.style.setProperty("--pointer-y", "0");
        draw(0);
      } else if (isVisible) {
        frame = requestAnimationFrame(animate);
      }
    }

    function resize() {
      if (!section || !stageElement || !backCanvas || !frontCanvas) return;
      const area = section.getBoundingClientRect();
      const box = stageElement.getBoundingClientRect();
      isSmall = area.width < 1024;
      stage.x = box.left - area.left + box.width / 2;
      stage.y = box.top - area.top;
      stage.width = box.width;
      stage.height = box.height;

      const scale = Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2);
      for (const canvas of [backCanvas, frontCanvas]) {
        canvas.width = Math.round(area.width * scale);
        canvas.height = Math.round(area.height * scale);
        canvas.getContext("2d")?.setTransform(scale, 0, 0, scale, 0, 0);
      }
      update();
    }

    function handlePointerMove(event: PointerEvent) {
      if (!hasMouse.matches) return;
      target = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    }

    function handlePointerLeave() {
      target = null;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);
    resizeObserver.observe(stageElement);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      update();
    });
    visibilityObserver.observe(section);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave,
    );

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, [isMotionOn]);

  const imageSizes = "(min-width: 1024px) 50vw, 512px";

  return (
    <section
      ref={sectionRef}
      aria-labelledby={labelledBy}
      className="hero relative overflow-hidden"
    >
      <div aria-hidden="true" className="hero-floor" />
      <canvas
        ref={backRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />

      <div className="mx-auto grid w-full max-w-[90rem] items-center gap-x-6 px-5 pt-10 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_auto_1fr] lg:pt-0">
        <div className="hero-text hero-enter relative z-20 text-center lg:self-start lg:pt-[17vh] lg:text-left xl:pl-[3vw]">
          {left}
        </div>

        <div ref={stageRef} data-guide="hero" className="hero-stage lg:self-end">
          <div aria-hidden="true" className="hero-glow" />
          {/* Shown until the animated character is ready, or without WebGL */}
          <div className="hero-still">
            <Image
              src={characterStill}
              alt="3D avatar of Supachai Chaisopha, smiling and wearing a black suit and tie"
              preload
              sizes={imageSizes}
              className="size-full"
            />
          </div>
        </div>

        <div className="hero-text hero-enter relative z-20 pb-16 text-center lg:self-start lg:pb-0 lg:pt-[17vh] lg:text-left">
          {right}
        </div>
      </div>

      <canvas
        ref={frontRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] size-full"
      />

      <button
        type="button"
        onClick={() => setMotion(!isMotionOn)}
        className="absolute bottom-3 right-3 z-20 min-h-11 cursor-pointer rounded-md px-3 text-sm text-muted transition-colors hover:text-accent"
      >
        {isMotionOn ? "Pause motion" : "Play motion"}
      </button>
    </section>
  );
}
