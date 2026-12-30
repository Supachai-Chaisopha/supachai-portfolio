"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the page may animate. Motion plays by itself for every visitor, and
 * the button in the hero turns it off. Every component shares the answer, and
 * globals.css reads it from the data-motion attribute.
 */
let isOn = true;
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function setMotion(value: boolean) {
  isOn = value;
  document.documentElement.dataset.motion = value ? "on" : "off";
  listeners.forEach((listener) => listener());
}

export function useMotion() {
  return useSyncExternalStore(
    subscribe,
    () => isOn,
    () => true,
  );
}
