import type { Clip } from "./character-model";

/**
 * What the character does in each section of the page.
 *
 * A step plays one animation. Places go from 0 (left) to 1 (right) inside the
 * section's space, and "walkTo" makes the character walk there.
 */
export type Step =
  | { walkTo: number }
  | {
      clip: Exclude<Clip, "walk">;
      /** Leave out to play the animation once, from start to end */
      seconds?: number;
    };

export type Act = {
  /** Text in the speech bubble */
  line: string;
  /** Where the character appears */
  start: number;
  steps: Step[];
  /** The steps repeat from this one */
  repeatFrom: number;
  /** One moment that is shown when motion is off */
  still: { clip: Clip; seconds: number; place: number };
};

export const acts: Record<string, Act> = {
  hero: {
    line: "",
    start: 0.5,
    steps: [
      { clip: "wave" },
      { clip: "idle", seconds: 6 },
      { clip: "talk", seconds: 5 },
      { clip: "idle", seconds: 5 },
    ],
    repeatFrom: 0,
    still: { clip: "idle", seconds: 0.5, place: 0.5 },
  },
  stack: {
    line: "Here are the tools I use.",
    start: 0.15,
    steps: [
      { walkTo: 0.8 },
      { clip: "present" },
      { clip: "talk", seconds: 5 },
      { clip: "idle", seconds: 3 },
    ],
    repeatFrom: 1,
    still: { clip: "present", seconds: 2, place: 0.8 },
  },
  projects: {
    line: "This is what I'm building.",
    start: 1,
    steps: [
      { walkTo: 0.1 },
      { clip: "talk", seconds: 5 },
      { walkTo: 0.85 },
      { clip: "present" },
      { clip: "idle", seconds: 3 },
    ],
    repeatFrom: 0,
    still: { clip: "talk", seconds: 3.1, place: 0.8 },
  },
  about: {
    line: "A little about me.",
    start: 0.15,
    steps: [
      { clip: "wave" },
      { clip: "talk", seconds: 6 },
      { clip: "idle", seconds: 4 },
    ],
    repeatFrom: 1,
    still: { clip: "wave", seconds: 1.5, place: 0.15 },
  },
  experience: {
    line: "My work experience.",
    start: 0.85,
    steps: [
      { clip: "think" },
      { clip: "talk", seconds: 5 },
      { clip: "present" },
      { clip: "idle", seconds: 2 },
    ],
    repeatFrom: 0,
    still: { clip: "think", seconds: 2.5, place: 0.85 },
  },
  contact: {
    line: "Sawasdee! Let's talk.",
    start: 0.15,
    steps: [
      { clip: "wai" },
      { clip: "idle", seconds: 0.8 },
      { clip: "wave" },
      { clip: "idle", seconds: 5 },
    ],
    repeatFrom: 0,
    still: { clip: "wai", seconds: 1.8, place: 0.15 },
  },
};
