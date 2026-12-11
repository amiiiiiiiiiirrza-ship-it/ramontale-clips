import { Easing, interpolate } from "remotion";
import type { Expression, FaceName } from "./Face";
import { FACES } from "./Face";

// Rules from the style bible, as numbers.
export const GESTURE_FRAMES = 5; // a gesture takes ~5 frames
export const GESTURE_LEAD = 4; // and finishes 3-5 frames BEFORE its word
export const HEAD_TRAIL = 3; // head keeps turning 2-4 frames after the hand stops
export const FACE_LEAD = 2; // new face lands ~2 frames before the stressed word
export const DISSOLVE = 6;

export const msToFrame = (ms: number, fps = 30) => Math.round((ms / 1000) * fps);

// The frame a gesture should finish on, for a word starting at `wordFrame`.
export const beat = (wordFrame: number) => wordFrame - GESTURE_LEAD;

export const easeOut = Easing.bezier(0.2, 0.9, 0.3, 1);
export const easeInOut = Easing.bezier(0.6, 0, 0.3, 1);
// Gestures overshoot a little and settle, so a pose lands with snap instead of stopping dead.
export const easeBack = Easing.out(Easing.back(1.6));

// A move finishes ON `at`; it starts `dur` frames earlier. Before/after it the value holds dead still.
export type Key<T> = { at: number; value: T; dur?: number };

export const keyed = (frame: number, keys: Key<number>[], base: number, easing = easeOut) => {
  let v = base;
  for (const k of keys) {
    const dur = k.dur ?? GESTURE_FRAMES;
    if (frame >= k.at) v = k.value;
    else if (frame > k.at - dur) {
      v = interpolate(frame, [k.at - dur, k.at], [v, k.value], { easing });
      break;
    } else break;
  }
  return v;
};

export type FaceKey = { word: number; face: FaceName | Expression };

// Faces swap through a blink: half-closed 1 frame, closed 1 frame, new face lands FACE_LEAD before the word.
// Plus an idle blink every ~3.3 s so a held face is never a photo.
export const faceAt = (frame: number, keys: FaceKey[], start: FaceName | Expression = "neutral") => {
  const resolve = (f: FaceName | Expression) => (typeof f === "string" ? FACES[f] : f) as Expression;
  let expression = resolve(start);
  let blink = 0;
  for (const k of keys) {
    const land = k.word - FACE_LEAD;
    if (frame >= land) expression = resolve(k.face);
    else if (frame === land - 1) blink = 1;
    else if (frame === land - 2) blink = 0.5;
  }
  if (blink === 0) {
    const p = frame % 100;
    if (p === 60) blink = 0.5;
    if (p === 61) blink = 1;
    if (p === 62) blink = 0.5;
  }
  return { expression, blink };
};
