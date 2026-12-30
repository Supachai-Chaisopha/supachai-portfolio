"use client";

import type { PointerEvent, ReactNode } from "react";
import { useMotion } from "./motion";

type TiltCardProps = {
  as?: "article" | "div";
  className?: string;
  /** What the character says about this card; see character-guide.tsx */
  guideLine?: string;
  children: ReactNode;
};

/** A card that leans toward the mouse, with a light that follows it. */
export function TiltCard({
  as: Tag = "div",
  className = "",
  guideLine,
  children,
}: TiltCardProps) {
  const isMotionOn = useMotion();

  function handleMove(event: PointerEvent<HTMLElement>) {
    if (!isMotionOn || event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const area = card.getBoundingClientRect();
    const x = (event.clientX - area.left) / area.width;
    const y = (event.clientY - area.top) / area.height;
    card.style.setProperty("--light-x", `${x * 100}%`);
    card.style.setProperty("--light-y", `${y * 100}%`);
    card.style.setProperty("--tilt-x", `${(0.5 - y) * 12}deg`);
    card.style.setProperty("--tilt-y", `${(x - 0.5) * 14}deg`);
  }

  function handleLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <Tag
      data-guide-line={guideLine}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`tilt-card rounded-2xl border border-white/10 bg-surface ${className}`}
    >
      <div className="tilt-content">{children}</div>
    </Tag>
  );
}
