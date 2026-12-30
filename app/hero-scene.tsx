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
  { y: 0.74, radius: 0.6, tilt: 0.3, roll: -0.12, speed: 0.55, color: CYAN },
  { y: 0.74, radius: 0.69, tilt: 0.2, roll: 0.16, speed: -0.38, color: BLUE },
  // A halo that always stays behind the head
  {
    y: 0.36,
    radius: 0.39,
    tilt: 1.42,
    roll: 0,
    speed: 0.45,
    color: CYAN,
    alwaysBehind: true,
  },
];

/** Every ring has this many lights, with a tail that fades out behind them. */
const COMETS = 2;
const TAIL_LENGTH = 1.5;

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
  /** 1 is on the ring; more is further out */
  distance = 1,
) {
  const radius = ring.radius * stage.width * (isSmall ? 0.86 : 1) * distance;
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
      stage.y + ring.y * stage.height + x * Math.sin(roll) + y * Math.cos(roll),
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

/**
 * A soft round light, drawn once and then stamped many times. This is much
 * smoother and faster than drawing blurred lines.
 */
function createLight(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, `rgba(${color}, 1)`);
    gradient.addColorStop(0.2, `rgba(${color}, 0.55)`);
    gradient.addColorStop(0.5, `rgba(${color}, 0.13)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return canvas;
}

/** Tiny lights that flow along the two orbits, like the dust of a planet. */
function createDust(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    ring: index % 2,
    angle: Math.random() * FULL_CIRCLE,
    // Most of the dust is close to the line, some of it is further away
    offset: (Math.random() - 0.5) * Math.random() * 0.16,
    lift: (Math.random() - 0.5) * Math.random() * 0.05,
    speed: 0.5 + Math.random() * 0.7,
    size: 1.6 + Math.random() * 3.4,
    twinkle: Math.random() * FULL_CIRCLE,
  }));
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
    const dust = createDust(170);
    const lights: Record<string, HTMLCanvasElement> = {
      [CYAN]: createLight(CYAN),
      [BLUE]: createLight(BLUE),
      [WHITE]: createLight(WHITE),
    };
    const stage: Stage = { x: 0, y: 0, width: 0, height: 0 };
    const pointer: Pointer = { x: 0, y: 0 };
    let target: Pointer | null = null;
    let isSmall = false;
    let isVisible = true;
    let frame = 0;
    let lastDraw = 0;
    let start = 0;

    function stamp(
      context: CanvasRenderingContext2D,
      color: string,
      point: { x: number; y: number },
      size: number,
      alpha: number,
    ) {
      context.globalAlpha = Math.max(0, Math.min(alpha, 1));
      context.drawImage(
        lights[color],
        point.x - size / 2,
        point.y - size / 2,
        size,
        size,
      );
    }

    /** The thin line of a ring, from one angle to another, in one stroke */
    function drawLine(
      context: CanvasRenderingContext2D,
      ring: Ring,
      from: number,
      to: number,
      alpha: number,
    ) {
      if (to <= from) return;
      const steps = Math.ceil((to - from) * 24);
      context.beginPath();
      for (let i = 0; i <= steps; i++) {
        const angle = from + ((to - from) * i) / steps;
        const point = projectRingPoint(ring, angle, stage, pointer, isSmall);
        context.lineTo(point.x, point.y);
      }
      // Fades out toward both sides, where the ring turns around
      const reach = ring.radius * stage.width;
      const gradient = context.createLinearGradient(
        stage.x - reach,
        0,
        stage.x + reach,
        0,
      );
      gradient.addColorStop(0, `rgba(${ring.color}, ${alpha * 0.25})`);
      gradient.addColorStop(0.5, `rgba(${ring.color}, ${alpha})`);
      gradient.addColorStop(1, `rgba(${ring.color}, ${alpha * 0.25})`);
      context.strokeStyle = gradient;
      context.lineWidth = 1.2;
      context.stroke();
    }

    /** How brightly the lights on a ring shine at an angle, from 0 to 1 */
    function shineAt(ring: Ring, angle: number, seconds: number) {
      const spacing = FULL_CIRCLE / COMETS;
      const behind = (seconds * ring.speed - angle) * Math.sign(ring.speed);
      const distance = ((behind % spacing) + spacing) % spacing;
      return Math.max(0, 1 - distance / TAIL_LENGTH) ** 2;
    }

    function drawRing(
      back: CanvasRenderingContext2D,
      front: CanvasRenderingContext2D,
      ring: Ring,
      seconds: number,
      drawn: number,
    ) {
      // The front half is from 0 to half a circle, the back half is the rest
      const end = FULL_CIRCLE * drawn;
      const half = Math.PI;
      if (ring.alwaysBehind) {
        drawLine(back, ring, 0, end, 0.32);
        // Marks around the halo that light up when a light passes
        const marks = isSmall ? 60 : 96;
        back.lineWidth = 1.4;
        for (let i = 0; i < marks * drawn; i++) {
          const angle = (i / marks) * FULL_CIRCLE - seconds * 0.05;
          const length = i % 8 === 0 ? 0.055 : 0.028;
          const from = projectRingPoint(
            ring,
            angle,
            stage,
            pointer,
            isSmall,
            1.045,
          );
          const to = projectRingPoint(
            ring,
            angle,
            stage,
            pointer,
            isSmall,
            1.045 + length,
          );
          const alpha = 0.16 + shineAt(ring, angle, seconds) * 0.75;
          back.strokeStyle = `rgba(${ring.color}, ${alpha})`;
          back.beginPath();
          back.moveTo(from.x, from.y);
          back.lineTo(to.x, to.y);
          back.stroke();
        }
      } else {
        drawLine(front, ring, 0, Math.min(end, half), 0.5);
        drawLine(back, ring, half, end, 0.28);
      }

      const scale = Math.max(0.6, stage.width / 720);
      const direction = Math.sign(ring.speed);
      // Close enough together that the tail looks like one line of light
      const tail = ring.radius * stage.width * TAIL_LENGTH;
      const steps = Math.min(240, Math.ceil(tail / 2.6));
      for (let comet = 0; comet < COMETS; comet++) {
        const head = seconds * ring.speed + (comet / COMETS) * FULL_CIRCLE;
        // From the end of the tail to the head, so the head is on top
        for (let i = steps; i >= 0; i--) {
          const fade = 1 - i / steps;
          const angle = head - direction * (i / steps) * TAIL_LENGTH;
          const point = projectRingPoint(ring, angle, stage, pointer, isSmall);
          const context = point.isFront ? front : back;
          const near = 1 + point.depth * 0.3;
          const size = (6 + 12 * fade ** 2) * scale * near;
          stamp(context, ring.color, point, size, fade ** 2 * 0.36 * drawn);
        }
        const point = projectRingPoint(ring, head, stage, pointer, isSmall);
        const context = point.isFront ? front : back;
        const near = (1 + point.depth * 0.3) * scale;
        stamp(context, ring.color, point, 74 * near, 0.6 * drawn);
        stamp(context, WHITE, point, 20 * near, drawn);
      }
    }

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

      // Lights add up where they cross, like real light
      back.globalCompositeOperation = "lighter";
      front.globalCompositeOperation = "lighter";
      for (const ring of rings) drawRing(back, front, ring, seconds, drawn);
      for (const grain of dust.slice(0, isSmall ? 70 : 170)) {
        const ring = rings[grain.ring];
        const angle = grain.angle + seconds * ring.speed * grain.speed * 0.6;
        const point = projectRingPoint(
          ring,
          angle,
          stage,
          pointer,
          isSmall,
          1 + grain.offset,
        );
        point.y += grain.lift * stage.height;
        const twinkle = 0.65 + Math.sin(seconds * 1.7 + grain.twinkle) * 0.35;
        const alpha = (0.55 + point.depth * 0.3) * twinkle * drawn;
        const size = grain.size * (1.2 + point.depth * 0.4);
        stamp(point.isFront ? front : back, ring.color, point, size, alpha);
      }
      for (const context of [back, front]) {
        context.globalAlpha = 1;
        context.globalCompositeOperation = "source-over";
      }

      if (drawn < 1) return;
      orbitLabels.forEach((label, index) => {
        const angle =
          seconds * 0.16 + 0.5 + (index / orbitLabels.length) * FULL_CIRCLE;
        const point = projectRingPoint(
          rings[0],
          angle,
          stage,
          pointer,
          isSmall,
        );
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
      const progress = Math.min((seconds - start) / 1.1, 1);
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

        <div
          ref={stageRef}
          data-guide="hero"
          className="hero-stage lg:self-end"
        >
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
