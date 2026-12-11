import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FACES, type Expression } from "../../kit/Face";
import { easeInOut } from "../../kit/timeline";
import { ThreeCanvas } from "@remotion/three";
import { msToFrame } from "../../kit/timeline";
import WORDS from "./words.json";

export const w = (n: number) => msToFrame(WORDS[n].startMs);
// The voice ends, then the film dissolves back to the opening village for a short coda (the loop).
export const LOOP = msToFrame(WORDS[WORDS.length - 1].endMs + 350);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};

export type V3 = [number, number, number];
export const chest = (x: number, z = 0): V3 => [x, 1.2, z];
// Where a prop "held" in the right hand sits (no real holding in the rig).
export const hand = (x: number, z = 0, side = 1): V3 => [x + 0.35 * side, 1.0, z + 0.15];

// Layout: Raju works the field around x -0.9; on the road side he stands at x 1.35, grandma at x 2.45 (1.1 m apart, no overlap).
export const RAJU_FIELD: V3 = [-0.9, 0, 0.3];
export const RAJU_ROAD: V3 = [0.8, 0, 0.45];
export const GRAN_ROAD: V3 = [2.45, 0, 0.45];
export const TO_RIGHT = 0.55;
export const TO_LEFT = -0.55;

// How far the camera backs off from the kit framing: >1 keeps people and props smaller in 9:16.
import { angle as kitAngle, type AngleName, type Ease, type Move } from "../../kit/Camera";
// How far each angle backs off so people and props sit smaller in the 9:16 frame.
export const FRAME: Record<AngleName, number> = { wide: 1.2, medium: 1.45, close: 1.75, high: 1.3, overhead: 1.0, low: 1.55, side: 1.35 };
export const angle = (name: AngleName, focus: V3, move?: Move, ease?: Ease) => kitAngle(name, focus, FRAME[name], move, ease);

// Hard work: the determined face with a sweat drop.
export const SWEATY: Expression = { ...FACES.determined, extras: ["sweat"] };

// Carries its children from one point to another along an arc, visible only between start and end.
export const Arc: React.FC<{ from: V3; to: V3; start: number; end: number; height?: number; children: React.ReactNode }> = ({ from, to, start, end, height = 0.35, children }) => {
  const frame = useCurrentFrame();
  if (frame < start || frame >= end) return null;
  const t = interpolate(frame, [start, end], [0, 1], { easing: easeInOut });
  const p = from.map((a, i) => a + (to[i] - a) * t) as V3;
  p[1] += height * 4 * t * (1 - t);
  return <group position={p} rotation={[0, t * Math.PI * 4, 0]}>{children}</group>;
};

// The reverse angle for the roadside handover: from out on the far side of the road, looking back
// across the road at the two of them, with the field, hut and haystack behind. Raju faces camera.
// `k` > 1 backs off further. Moves: "push" (default), "pull", "truckL", "truckR".
export const roadside = (move: "push" | "pull" | "truckL" | "truckR" = "push", k = 1) => {
  const look: V3 = [1.45, 1.0, 0.35];
  const off: V3 = [4.6 * k, 1.0 * k, 6.6 * k];
  const at = (s: number, slide = 0): V3 => [look[0] + off[0] * s - slide * 1.1, look[1] + off[1] * s, look[2] + off[2] * s + slide * 0.77];
  const shot = (pos: V3, l: V3 = look) => ({ pos, look: l, fov: 40 });
  const slid = (d: number): V3 => [look[0] - d * 0.25, look[1], look[2] + d * 0.3];
  switch (move) {
    case "push": return { from: shot(at(1.04)), to: shot(at(0.96)), ease: "inOut" as const };
    case "pull": return { from: shot(at(0.96)), to: shot(at(1.05)), ease: "inOut" as const };
    // positive slide = toward the camera's left
    case "truckL": return { from: shot(at(1, -0.22), slid(-0.22)), to: shot(at(1, 0.22), slid(0.22)), ease: "linear" as const };
    case "truckR": return { from: shot(at(1, 0.22), slid(0.22)), to: shot(at(1, -0.22), slid(-0.22)), ease: "linear" as const };
  }
};
