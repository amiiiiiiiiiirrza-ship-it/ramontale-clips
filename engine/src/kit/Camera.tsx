import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { easeBack, easeInOut, easeOut } from "./timeline";

export type Shot = { pos: [number, number, number]; look: [number, number, number]; fov?: number };

// The camera is moving in ~90% of frames: it creeps from `from` to `to` across the shot.
// Pass `start`/`end` frames; outside them it holds the end points.
// `punches` are stressed-word frames: the lens eases in ~4.5% over 4 frames, landing on the word, and stays in.
// `ease`: "inOut" (default, a dolly), "out" (starts fast and settles, a reveal), "linear" (a steady glide).
export type Ease = "inOut" | "out" | "linear";
const EASES: Record<Ease, (t: number) => number> = { inOut: easeInOut, out: easeOut, linear: (t) => t };
export const CameraRig: React.FC<{ from: Shot; to?: Shot; start?: number; end: number; punches?: number[]; ease?: Ease }> = ({ from, to = from, start = 0, end, punches = [], ease = "inOut" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASES[ease] });
  const lerp3 = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * t) as [number, number, number];
  const pos = lerp3(from.pos, to.pos);
  const look = lerp3(from.look, to.look);
  let fov = (from.fov ?? 30) + ((to.fov ?? from.fov ?? 30) - (from.fov ?? 30)) * t;
  for (const p of punches) fov *= 1 - 0.045 * interpolate(frame, [p - 4, p], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeBack });
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.aspect = width / height;
    camera.near = 0.1;
    camera.far = 200;
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  });
  return null;
};

// Ready-made camera angles. Each returns { from, to } with a gentle built-in drift, so a shot is
// `<CameraRig {...angle("high", [0, 1, 0])} start={s - 6} end={e} />`.
// `focus` is the point the shot is about (a character's chest ~[x, 1.2, 0], a prop's centre).
// Never use the same angle twice in a row.
export type AngleName = "wide" | "medium" | "close" | "high" | "overhead" | "low" | "side";
type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ANGLES: Record<AngleName, { from: V3; to: V3; lookFrom?: V3; lookTo?: V3; fov: number }> = {
  // establishing: whole set, people small
  wide: { from: [0.5, 0.7, 10.5], to: [0, 0.6, 9.4], fov: 40 },
  // waist up, the default talking picture
  medium: { from: [0.35, 0.45, 6.4], to: [0.05, 0.4, 5.6], fov: 40 },
  // head and shoulders (focus on the chest), or one prop fills the frame
  close: { from: [0.15, 0.75, 3.9], to: [0.05, 0.7, 3.4], lookFrom: [0, 0.6, 0], lookTo: [0, 0.6, 0], fov: 36 },
  // three-quarter from above, looking down on the action
  high: { from: [3.4, 5.4, 6.4], to: [2.8, 4.9, 5.7], fov: 40 },
  // straight down: things on the floor or a table, crowds, scale
  overhead: { from: [0.02, 8.5, 0.6], to: [0.02, 7.4, 0.5], fov: 40 },
  // from the floor looking up: power, size, threat. Sits in front of the foreground furniture (z 3.6)
  low: { from: [0.5, -0.8, 3.0], to: [0.2, -0.8, 2.7], lookFrom: [0, 0.15, 0], lookTo: [0, 0.2, 0], fov: 50 },
  // eye level from the right, a slow dolly across
  side: { from: [3.3, 0.4, 5.2], to: [2.6, 0.4, 5.6], fov: 38 },
};
// `frame` > 1 shows people and props smaller (more of the set around them): the camera backs off
// by that factor. The low angle sits against the foreground furniture, so it widens its lens instead.
//
// `move` picks how the camera travels across the shot. Vary it from cut to cut; the same small push on
// every shot reads as monotonous.
//   push    dolly in ~9% (tension, attention)                   pull    dolly out ~10% (a reveal, an ending)
//   truckL  slide left, the background slides against the subject (parallax)        truckR  slide right
//   orbitL  swing ~5° around the focus to the left              orbitR  swing to the right
//   rise    crane up while looking at the focus                  fall    crane down
//   zoom    the lens tightens ~8% with the camera locked off (a stare, a realisation)
//   drift   the old gentle creep (use it for calm, quiet moments)
export type Move = "push" | "pull" | "truckL" | "truckR" | "orbitL" | "orbitR" | "rise" | "fall" | "zoom" | "drift";
const DEFAULT_EASE: Record<Move, Ease> = { push: "inOut", pull: "inOut", truckL: "linear", truckR: "linear", orbitL: "inOut", orbitR: "inOut", rise: "inOut", fall: "inOut", zoom: "inOut", drift: "inOut" };
// Shots last ~1 s, so every move is small: a calm, steady creep, never a swoop. Raise only for a
// deliberate long shot (> 3 s).
const CALM = 0.42;
const mul = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k];
const len = (v: V3) => Math.hypot(v[0], v[1], v[2]);
const rotY = (v: V3, r: number): V3 => [v[0] * Math.cos(r) + v[2] * Math.sin(r), v[1], -v[0] * Math.sin(r) + v[2] * Math.cos(r)];
const widen = (fov: number, k: number) => (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * k) * 180) / Math.PI;
export const angle = (name: AngleName, focus: V3 = [0, 1.2, 0], frame = 1, move: Move = "drift", ease?: Ease): { from: Shot; to: Shot; ease: Ease } => {
  const a = ANGLES[name];
  const lensOnly = name === "low";
  const k = lensOnly ? 1 : frame;
  const fov = lensOnly ? widen(a.fov, frame) : a.fov;
  const lookA = add(focus, a.lookFrom ?? [0, 0, 0]);
  const lookB = add(focus, a.lookTo ?? [0, 0, 0]);
  const shot = (off: V3, look: V3, f = fov): Shot => ({ pos: add(focus, off), look, fov: f });
  const e = ease ?? DEFAULT_EASE[move];
  if (move === "drift") return { from: shot(mul(a.from, k), lookA), to: shot(mul(a.to, k), lookB), ease: e };
  // The anchor: halfway along the preset's own creep.
  const base = mul(mul(add(a.from, a.to), 0.5), k);
  const d = len(base);
  // Sideways in the ground plane, perpendicular to the line of sight (to the camera's right).
  const flat = Math.hypot(base[0], base[2]) || 1;
  const right: V3 = [base[2] / flat, 0, -base[0] / flat];
  const side = (s: number): V3 => mul(right, s * 0.11 * CALM * d);
  switch (move) {
    case "push": return { from: shot(mul(base, 1 + 0.11 * CALM), lookA), to: shot(mul(base, 1 - 0.11 * CALM), lookB), ease: e };
    case "pull": return { from: shot(mul(base, 1 - 0.11 * CALM), lookA), to: shot(mul(base, 1 + 0.12 * CALM), lookB), ease: e };
    case "truckL":
    case "truckR": {
      const s = move === "truckR" ? 1 : -1;
      return { from: shot(add(base, side(-s)), add(lookA, mul(side(-s), 0.4))), to: shot(add(base, side(s)), add(lookB, mul(side(s), 0.4))), ease: e };
    }
    case "orbitL":
    case "orbitR": {
      const r = (move === "orbitR" ? 1 : -1) * 0.11 * CALM;
      return { from: shot(mul(rotY(base, -r), 0.98), lookA), to: shot(mul(rotY(base, r), 0.98), lookB), ease: e };
    }
    case "rise":
    case "fall": {
      const s = (move === "rise" ? 1 : -1) * 0.09 * CALM * d;
      return { from: shot(add(base, [0, -s, 0]), lookA), to: shot(add(base, [0, s, 0]), lookB), ease: e };
    }
    case "zoom": return { from: shot(base, lookA, fov), to: shot(base, lookB, fov * (1 - 0.2 * CALM)), ease: e };
  }
};
