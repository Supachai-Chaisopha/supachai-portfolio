"use client";

import { useEffect, useRef } from "react";
import { acts } from "./character-acts";
import type { Clip, createCharacter, Placement } from "./character-model";
import { useMotion } from "./motion";

type Character = Awaited<ReturnType<typeof createCharacter>>;

/** Meters. The model is 1.8 meters tall. */
const HEIGHT = 1.8;
const HALF_BODY = 0.42;
/** Meters per second; matches the feet in the walking animation */
const WALK_SPEED = 0.8;
const WALK_HEADING = 1.2;

/** Seconds */
const INTRO_DELAY = 0.55;
const INTRO_LENGTH = 0.95;
const LEAVE_LENGTH = 0.3;
const APPEAR_LENGTH = 0.7;
const BLEND = 0.45;
/** How long the character reacts to a card after a tap */
const TAP_REACTION = 4;

/** How much the character follows the mouse during each animation */
const attention: Record<Clip, number> = {
  idle: 1,
  talk: 0.8,
  wave: 0.8,
  walk: 0.3,
  present: 0.4,
  think: 0.3,
  wai: 0,
};

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;
const smooth = (value: number) => value * value * (3 - 2 * value);

/** A card that the visitor points at; its text is in data-guide-line */
type Reaction = { card: HTMLElement; clip: Clip; since: number; until: number };

/** The space in which the character may move, on screen */
type Space = { left: number; right: number; ground: number; scale: number };

/**
 * One character for the whole page. It performs on the element marked with
 * data-guide in each section. Between sections it dissolves into a line of
 * light and appears again at the next place.
 */
export function CharacterGuide() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubbleRef = useRef<HTMLParagraphElement>(null);
  const characterRef = useRef<Promise<Character> | null>(null);
  const hasEntered = useRef(false);
  const isMotionOn = useMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const bubble = bubbleRef.current;
    if (!canvas || !bubble) return;
    const spots = [...document.querySelectorAll<HTMLElement>("[data-guide]")];
    if (spots.length === 0) return;
    const names = spots.map((spot) => spot.dataset.guide ?? "hero");
    const sections = spots.map((spot) => spot.closest("section") ?? spot);
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)");

    let character: Character = null;
    let isStopped = false;
    let frame = 0;
    let previous = 0;
    const start = performance.now() / 1000;
    let enterAt = start + INTRO_DELAY;
    let mouse: { x: number; y: number } | null = null;

    // The act: which section, which step, and where the character is
    let section = findSection(-1);
    let step = 0;
    let stepStart = 0;
    let clip: Clip = "idle";
    let place = acts[names[section]].start;
    let heading = 0;
    let waveUntil = 0;
    let reaction: Reaction | null = null;
    let reveal = hasEntered.current ? 1 : 0;
    let placement: Placement = { x: 0, ground: 0, scale: 1 };

    const look = { x: 0, y: 0 };
    let glance = [0, 0];
    let nextGlance = 0;
    let nextBlink = start + 2.6;
    let blinkStart = -1;

    /** Finds the section that the visitor is reading. */
    function findSection(current: number) {
      const height = window.innerHeight;
      const page = document.documentElement;
      const remaining = page.scrollHeight - window.scrollY - height;
      if (window.scrollY > 0 && remaining < height * 0.1)
        return spots.length - 1;
      let found = 0;
      for (let i = 1; i < spots.length; i++) {
        // A small difference between down and up, so it never flickers
        const line = height * (i <= current ? 0.64 : 0.56);
        if (sections[i].getBoundingClientRect().top < line) found = i;
      }
      return found;
    }

    function measure(index: number): Space {
      const area = spots[index].getBoundingClientRect();
      if (names[index] === "hero") {
        // The hero shows the head and chest; the legs are out of view. These
        // numbers put the face in the same place as the still picture.
        const x = area.left + area.width / 2;
        const ground = area.top + area.width * 1.705;
        return { left: x, right: x, ground, scale: area.width * 0.883 };
      }
      const scale = area.height / HEIGHT;
      const margin = Math.min(HALF_BODY * scale, area.width / 2);
      return {
        left: area.left + margin,
        right: area.right - margin,
        ground: area.bottom,
        scale,
      };
    }

    function placeBubble(isShown: boolean) {
      if (!bubble) return;
      const line =
        reaction?.card.dataset.guideLine ?? acts[names[section]].line;
      let hasSpace = false;
      if (isShown && line) {
        if (bubble.textContent !== line) bubble.textContent = line;
        const { x, ground, scale } = placement;
        // Waving uses the hand on the left
        const leftEdge = x - (clip === "wave" ? 0.7 : 0.3) * scale;
        const rightEdge = x + 0.3 * scale;
        const leftSpace = leftEdge - 12;
        const rightSpace = window.innerWidth - 12 - rightEdge;
        const isRight = rightSpace > 200 || rightSpace > leftSpace;
        const space = isRight ? rightSpace : leftSpace;
        // On a narrow screen the text wraps to fit beside the head
        bubble.style.maxWidth = `${Math.round(clamp(space, 0, 240))}px`;
        const edge = isRight ? rightEdge : leftEdge - bubble.offsetWidth;
        const top = ground - 1.45 * scale - bubble.offsetHeight;
        // Stays below the menu when the text has several lines
        const safeTop = Math.max(top, ground - HEIGHT * scale);
        bubble.style.transform = `translate(${Math.round(edge)}px, ${Math.round(safeTop)}px)`;
        bubble.dataset.side = isRight ? "right" : "left";
        hasSpace = space > 96;
      }
      bubble.dataset.shown = String(hasSpace);
    }

    function render(elapsed: number, blink: number, smile: number) {
      const space = measure(section);
      const isHero = names[section] === "hero";
      placement = {
        x: mix(space.left, space.right, place),
        ground: space.ground,
        scale: space.scale,
      };
      const view = { width: window.innerWidth, height: window.innerHeight };
      character?.draw(elapsed, view, {
        placement,
        heading,
        lookX: look.x,
        lookY: look.y,
        blink,
        smile,
        // Only the upper half is visible in the hero, so stop halfway
        reveal: isHero && reveal < 1 ? reveal * 0.6 : reveal,
        fadeLine: isHero ? spots[section].getBoundingClientRect().bottom : null,
      });
    }

    /** One still picture, used when motion is off. */
    function drawStill() {
      section = findSection(section);
      const { still } = acts[names[section]];
      clip = still.clip;
      place = still.place;
      reveal = 1;
      character?.freeze(still.clip, still.seconds);
      render(0, 0, 0.3);
      placeBubble(true);
    }

    function updateLook(elapsed: number, now: number) {
      let [x, y] = glance;
      // Looks at the mouse, or at a card that was tapped or reached by keyboard
      const card = reaction?.card.getBoundingClientRect();
      const target =
        mouse ??
        (card && {
          x: card.left + card.width / 2,
          y: card.top + card.height / 2,
        });
      if (target) {
        const headY = placement.ground - 1.5 * placement.scale;
        x = clamp((target.x - placement.x) / (window.innerWidth * 0.42), -1, 1);
        y = clamp((target.y - headY) / (window.innerHeight * 0.5), -1, 1);
      } else if (now > nextGlance) {
        glance = [Math.random() * 0.8 - 0.4, Math.random() * 0.4 - 0.2];
        nextGlance = now + 1.6 + Math.random() * 2.4;
      }
      const speed = 1 - Math.exp(-elapsed / 0.16);
      look.x = mix(look.x, x * attention[clip], speed);
      look.y = mix(look.y, y * attention[clip], speed);
    }

    function updateBlink(now: number) {
      if (now > nextBlink && blinkStart < 0) blinkStart = now;
      if (blinkStart < 0) return 0;
      const progress = (now - blinkStart) / 0.2;
      if (progress < 1) return Math.sin(progress * Math.PI) ** 0.7;
      blinkStart = -1;
      nextBlink = now + (Math.random() < 0.2 ? 0.1 : 1.8 + Math.random() * 3);
      return 0;
    }

    function play(next: Clip, blend = BLEND) {
      clip = next;
      character?.play(next, blend);
    }

    /** Moves through the steps of the section's act. */
    function perform(elapsed: number, now: number) {
      if (!character) return;
      const act = acts[names[section]];
      const current = act.steps[step];
      let goalHeading = 0;
      let isDone = false;

      if (now < waveUntil) {
        play("wave");
        stepStart = now;
      } else if (reaction) {
        // One gesture, then a calm pose while the visitor reads the card
        const length = character.lengthOf(reaction.clip) - BLEND;
        play(now - reaction.since < length ? reaction.clip : "idle");
        const card = reaction.card.getBoundingClientRect();
        const distance = card.left + card.width / 2 - placement.x;
        goalHeading = clamp(distance / window.innerWidth, -0.4, 0.4);
        stepStart = now;
        if (now > reaction.until) reaction = null;
      } else if ("walkTo" in current) {
        const { left, right, scale } = measure(section);
        const distance = ((current.walkTo - place) * (right - left)) / scale;
        const side = Math.sign(distance);
        // Too close to be worth walking
        isDone = Math.abs(distance) < (clip === "walk" ? 0.03 : 0.3);
        if (!isDone) {
          play("walk");
          goalHeading = side * WALK_HEADING;
          // The turn comes first, then the steps
          const turned = clamp((heading * side) / WALK_HEADING);
          const move = Math.min(
            WALK_SPEED * elapsed * turned,
            Math.abs(distance),
          );
          place += (side * move * scale) / (right - left);
        }
      } else {
        play(current.clip);
        const length =
          current.seconds ?? character.lengthOf(current.clip) - BLEND;
        isDone = now - stepStart > length;
      }

      heading = mix(heading, goalHeading, 1 - Math.exp(-elapsed / 0.16));
      if (isDone) {
        step = step + 1 < act.steps.length ? step + 1 : act.repeatFrom;
        stepStart = now;
      }
    }

    function animate(milliseconds: number) {
      frame = requestAnimationFrame(animate);
      const now = milliseconds / 1000;
      const elapsed = clamp(now - previous, 0, 0.1);
      previous = now;

      const goal = findSection(section);
      const isLeaving = goal !== section;
      if (isLeaving) {
        hasEntered.current = true;
        reveal = clamp(reveal - elapsed / LEAVE_LENGTH);
      } else if (hasEntered.current) {
        reveal = clamp(reveal + elapsed / APPEAR_LENGTH);
      } else {
        reveal = smooth(clamp((now - enterAt) / INTRO_LENGTH));
        if (reveal >= 1) hasEntered.current = true;
      }

      if (isLeaving && reveal <= 0) {
        // Appear in the new section
        section = goal;
        step = 0;
        stepStart = now;
        waveUntil = 0;
        reaction = null;
        heading = 0;
        place = acts[names[section]].start;
        play("idle", 0);
      } else if (!isLeaving && reveal >= 1) {
        perform(elapsed, now);
      } else {
        stepStart = now;
      }

      updateLook(elapsed, now);
      const talking = clip === "talk" ? Math.sin(now * 11) * 0.35 : 0;
      render(elapsed, updateBlink(now), 0.3 + talking);
      placeBubble(!isLeaving && reveal >= 1 && clip !== "walk");
    }

    function resize() {
      const limit = window.innerWidth < 1024 ? 2 : 1.5;
      const ratio = Math.min(window.devicePixelRatio, limit);
      character?.resize(window.innerWidth, window.innerHeight, ratio);
      if (!isMotionOn) drawStill();
    }

    function handlePointerMove(event: PointerEvent) {
      if (hasMouse.matches) mouse = { x: event.clientX, y: event.clientY };
    }

    function handlePointerLeave() {
      mouse = null;
    }

    /** Pointing at a card makes the character talk about it. */
    function handleCard(event: Event) {
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>("[data-guide-line]") ?? null;
      // A tap also moves the focus to the main element, which is not a choice
      if (event.type === "focusin" && !target?.matches("a, button")) return;
      const now = performance.now() / 1000;
      const isTouch =
        event instanceof PointerEvent && event.pointerType !== "mouse";
      if (!card || !sections[section].contains(card)) {
        // A short delay, so moving between two cards stays calm
        if (reaction) reaction.until = Math.min(reaction.until, now + 0.3);
        return;
      }
      const until = isTouch ? now + TAP_REACTION : Infinity;
      if (reaction?.card === card) {
        reaction.until = until;
        return;
      }
      const area = card.getBoundingClientRect();
      // The present animation points to the left
      const isLeft = area.left + area.width / 2 < placement.x;
      reaction = { card, clip: isLeft ? "present" : "talk", since: now, until };
    }

    /** Clicking or tapping the character makes it wave. */
    function handlePointerDown(event: PointerEvent) {
      if (!character || clip === "walk" || clip === "wave") return;
      const x = (event.clientX - placement.x) / placement.scale;
      const y = (placement.ground - event.clientY) / placement.scale;
      if (Math.abs(x) < 0.4 && y > 0 && y < HEIGHT) {
        waveUntil =
          performance.now() / 1000 + character.lengthOf("wave") - BLEND;
      }
    }

    // Loaded once and separately, so the text of the page shows first
    characterRef.current ??= import("./character-model").then((model) =>
      model.createCharacter(canvas),
    );
    characterRef.current
      .then((created) => {
        if (isStopped || !created) return;
        character = created;
        // On a slow connection the still picture is already showing, so take its
        // place directly instead of playing the entrance
        const still = document.querySelector(".hero-still");
        if (still && Number(getComputedStyle(still).opacity) > 0.02) {
          hasEntered.current = true;
          reveal = 1;
        }
        // The first frame is slow, so it is drawn before the character shows
        resize();
        if (isMotionOn) render(0, 0, 0);
        document.documentElement.dataset.character = "ready";
        window.addEventListener("resize", resize);
        if (!isMotionOn) {
          window.addEventListener("scroll", drawStill, { passive: true });
          return;
        }
        previous = performance.now() / 1000;
        enterAt = Math.max(enterAt, previous);
        stepStart = previous;
        play("idle", 0);
        window.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });
        window.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("pointerover", handleCard);
        document.addEventListener("focusin", handleCard);
        document.documentElement.addEventListener(
          "pointerleave",
          handlePointerLeave,
        );
        frame = requestAnimationFrame(animate);
      })
      .catch((error) => {
        // The still picture in the hero stays visible
        console.warn("The animated character could not start.", error);
      });

    return () => {
      isStopped = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", drawStill);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerover", handleCard);
      document.removeEventListener("focusin", handleCard);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, [isMotionOn]);

  return (
    <div aria-hidden="true">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[5] h-dvh w-screen"
      />
      <p ref={bubbleRef} data-shown="false" className="guide-bubble" />
    </div>
  );
}
