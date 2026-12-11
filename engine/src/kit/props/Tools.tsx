import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, Inked } from "../shapes";
import { CLOTH } from "../theme";
import { easeInOut } from "../timeline";
import { Common, DARK, GOLD, GOLD_DARK, PAPER, Pop } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { span, Stroke } from "./Signals";

// Batch 4 of the general props: the world, fairness, systems, measuring, growth, chance,
// safety and access. Same contract: `at` is the word's frame, the prop pops in and its own
// moment ends on it, then it holds.
type V3 = [number, number, number];

const before = (at: number | undefined, n: number) => (at === undefined ? undefined : at - n);

// ---- Globe: spins one and a half turns, then a red pin drops into it on `at` ----
const LAND: V3[] = [
  [0.35, 0.45, 0.82], [0.1, 0.55, 0.83], [0.45, 0.1, 0.89], [0.3, -0.25, 0.92],
  [-0.55, 0.3, 0.78], [-0.6, -0.1, 0.79], [-0.35, -0.5, 0.79], [0.75, 0.3, -0.6],
  [-0.2, 0.4, -0.89], [0.2, -0.6, -0.77], [-0.85, 0.1, -0.5], [0.9, -0.2, 0.38],
];
export const Globe: React.FC<Common & { pin?: string }> = ({ pin = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const spin = span(frame, before(c.at, 20), before(c.at, 6), easeInOut);
  const drop = span(frame, before(c.at, 6), c.at);
  const b = burst(frame, c.at, 10);
  const R = 0.32;
  const tip: V3 = [0.12, 0.3, 0.95];
  const n = Math.hypot(...tip);
  const d: V3 = [tip[0] / n, tip[1] / n, tip[2] / n];
  return (
    <Pop {...c}>
      <Cyl r={0.17} h={0.05} color={DARK} position={[0, 0.025, 0]} ink={0.01} />
      <Cyl r={0.025} h={0.14} color={GOLD_DARK} position={[0, 0.12, 0]} ink={0.008} />
      <group position={[0, 0.54, 0]} rotation={[0, 0, -0.35]}>
        <Ring r={R + 0.05} tube={0.016} arc={Math.PI * 1.15} color={GOLD} rotation={[0, 0, -Math.PI * 0.575]} />
        <group rotation={[0, (spin - 1) * Math.PI * 3, 0]}>
          <Ball r={R} color={CLOTH.blue} ink={0.012} />
          {LAND.map((p, i) => {
            const k = Math.hypot(...p);
            return <Ball key={i} r={0.075 + (i % 3) * 0.015} scale={[1, 0.8, 1]} color={CLOTH.green} position={[(p[0] / k) * R * 0.9, (p[1] / k) * R * 0.9, (p[2] / k) * R * 0.9]} ink={0} />;
          })}
        </group>
      </group>
      {/* the pin falls straight down and stops on the surface on `at` */}
      {drop > 0.01 && (
        <group position={[d[0] * R, 0.54 + d[1] * R + (1 - drop) * 0.9, d[2] * R]}>
          <Cyl r={0.012} h={0.16} color="#9aa0aa" position={[0, 0.08, 0]} ink={0.004} />
          <Ball r={0.055} color={pin} position={[0, 0.17, 0]} ink={0.01} />
        </group>
      )}
      {b > 0 && <Ring r={0.08 + (1 - b) * 0.18} tube={0.012 * b + 0.002} color={pin} position={[d[0] * R, 0.54 + d[1] * R + 0.01, d[2] * R + 0.02]} rotation={[-Math.PI / 2 + 0.5, 0, 0]} ink={0} />}
    </Pop>
  );
};

// ---- BalanceScale: the beam swings and settles tipped toward the heavy side on `at` ----
export const BalanceScale: React.FC<Common & { heavy?: "left" | "right" }> = ({ heavy = "left", ...c }) => {
  const frame = useCurrentFrame();
  const u = span(frame, before(c.at, 16), c.at, (x) => x);
  const target = (heavy === "left" ? 1 : -1) * 0.28;
  const tilt = target * (1 - (1 - u) * (1 - u) * Math.cos(3 * Math.PI * u));
  const L = 0.42;
  const top = 0.72;
  // a positive tilt turns the beam anticlockwise, so the left end drops; pans hang level from the ends
  const ends = [-1, 1].map((s) => [s * L * Math.cos(tilt), top + s * L * Math.sin(tilt)] as [number, number]);
  return (
    <Pop {...c}>
      <Block size={[0.36, 0.06, 0.22]} color={DARK} position={[0, 0.03, 0]} ink={0.012} />
      <Cyl r={0.03} h={0.68} color={GOLD_DARK} position={[0, 0.4, 0]} ink={0.008} />
      <Ball r={0.05} color={GOLD} position={[0, top + 0.05, 0]} ink={0.008} />
      <Block size={[L * 2, 0.04, 0.05]} color={GOLD} position={[0, top, 0.02]} rotation={[0, 0, tilt]} ink={0.01} />
      {ends.map(([x, y], i) => (
        <group key={i} position={[x, y, 0.02]}>
          <Stroke p={[0, 0]} q={[-0.11, -0.24]} t={1} w={0.012} color={DARK} />
          <Stroke p={[0, 0]} q={[0.11, -0.24]} t={1} w={0.012} color={DARK} />
          <Cyl r={0.15} rTop={0.16} h={0.035} color={GOLD} position={[0, -0.255, 0]} seg={32} ink={0.01} />
          {i === (heavy === "left" ? 0 : 1) ? (
            <Block size={[0.14, 0.12, 0.12]} color={CLOTH.violet} position={[0, -0.175, 0]} ink={0.01} />
          ) : (
            <Ball r={0.045} color={CLOTH.green} position={[0, -0.195, 0]} ink={0.008} />
          )}
        </group>
      ))}
    </Pop>
  );
};

// ---- Gears: two meshed gears turn together and come to rest on `at` ----
const Gear: React.FC<{ r: number; teeth: number; color: string; angle: number; position: V3 }> = ({ r, teeth, color, angle, position }) => (
  <group position={position} rotation={[0, 0, angle]}>
    <Cyl r={r} h={0.08} color={color} rotation={[Math.PI / 2, 0, 0]} seg={36} ink={0.01} />
    {Array.from({ length: teeth }, (_, i) => {
      const a = (i / teeth) * Math.PI * 2;
      return <Block key={i} size={[0.07, 0.07, 0.08]} color={color} position={[Math.cos(a) * (r + 0.025), Math.sin(a) * (r + 0.025), 0]} rotation={[0, 0, a]} ink={0.008} />;
    })}
    <Cyl r={r * 0.32} h={0.1} color={DARK} rotation={[Math.PI / 2, 0, 0]} ink={0.006} />
    <Block size={[r * 0.9, 0.035, 0.02]} color={PAPER} position={[r * 0.55, 0, 0.045]} ink={0} />
  </group>
);
export const Gears: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const t = span(frame, before(c.at, 20), c.at, easeInOut);
  const a1 = (t - 1) * Math.PI * 1.2;
  const r1 = 0.24;
  const r2 = 0.16;
  const n1 = 12;
  const n2 = 8;
  const dist = r1 + r2 + 0.065;
  const dir = -0.3;
  const cy = 0.5;
  const p2: V3 = [-0.14 + Math.cos(dir) * dist, cy + Math.sin(dir) * dist, 0];
  // gear 2 turns the other way at the tooth ratio, offset half a tooth so the teeth interlace
  const a2 = -a1 * (n1 / n2) + Math.PI / n2 + dir * (1 + n1 / n2);
  return (
    <Pop {...c}>
      <Block size={[0.6, 0.06, 0.2]} color={DARK} position={[0.05, 0.03, -0.06]} ink={0.012} />
      <Block size={[0.05, cy, 0.05]} color="#4a5068" position={[-0.14, cy / 2 + 0.03, -0.08]} ink={0.008} />
      <Block size={[0.05, p2[1], 0.05]} color="#4a5068" position={[p2[0], p2[1] / 2 + 0.03, -0.08]} ink={0.008} />
      <Gear r={r1} teeth={n1} color={CLOTH.amber} angle={a1} position={[-0.14, cy, 0]} />
      <Gear r={r2} teeth={n2} color={CLOTH.violet} angle={a2} position={p2} />
    </Pop>
  );
};

// ---- Thermometer: the red line climbs to `level` (0–1) on `at` ----
export const Thermometer: React.FC<Common & { level?: number; color?: string }> = ({ level = 0.85, color = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const rise = span(frame, before(c.at, 14), c.at);
  const H = 0.62;
  const fill = (0.08 + (level - 0.08) * rise) * H;
  return (
    <Pop {...c}>
      <Ball r={0.11} color={color} position={[0, 0.12, 0]} ink={0.012} />
      <Block size={[0.13, H, 0.08]} color={PAPER} position={[0, 0.2 + H / 2, 0]} ink={0.012} />
      <Ball r={0.065} scale={[1, 1, 0.62]} color={PAPER} position={[0, 0.2 + H, 0]} ink={0.012} />
      <Block size={[0.05, fill + 0.06, 0.02]} color={color} position={[0, 0.17 + (fill + 0.06) / 2, 0.045]} ink={0} />
      {Array.from({ length: 6 }, (_, i) => (
        <Block key={i} size={[i % 2 ? 0.035 : 0.055, 0.012, 0.01]} color={DARK} position={[0.05 - (i % 2 ? 0.01 : 0), 0.28 + i * 0.1, 0.045]} ink={0} />
      ))}
    </Pop>
  );
};

// ---- Plant: a sprout pushes up and its leaves open on `at` ----
const Leaf: React.FC<{ side: number; open: number; y: number; size?: number }> = ({ side, open, y, size = 1 }) => {
  if (open <= 0.02) return null;
  return (
    <group position={[0, y, 0]} rotation={[0, 0, side * (0.15 + open * 0.95)]} scale={open * size}>
      <Ball r={0.1} scale={[0.45, 1, 0.22]} color={CLOTH.green} position={[0, 0.1, 0]} ink={0.008} />
    </group>
  );
};
export const Plant: React.FC<Common & { pot?: string }> = ({ pot = "#c9744a", ...c }) => {
  const frame = useCurrentFrame();
  const grow = span(frame, before(c.at, 14), before(c.at, 5));
  const open1 = span(frame, before(c.at, 9), before(c.at, 2));
  const open2 = span(frame, before(c.at, 6), c.at);
  const h = 0.06 + grow * 0.32;
  return (
    <Pop {...c}>
      <Cyl r={0.12} rTop={0.16} h={0.24} color={pot} position={[0, 0.12, 0]} seg={28} ink={0.012} />
      <Cyl r={0.17} h={0.05} color={pot} position={[0, 0.25, 0]} seg={28} ink={0.012} />
      <Cyl r={0.145} h={0.02} color="#5a3d2b" position={[0, 0.27, 0]} seg={28} ink={0} />
      <Cyl r={0.018} h={h} color="#2f9a63" position={[0, 0.27 + h / 2, 0]} ink={0.006} />
      <Leaf side={1} open={open1} y={0.27 + h * 0.45} />
      <Leaf side={-1} open={open1} y={0.27 + h * 0.6} />
      <Leaf side={1} open={open2} y={0.27 + h} size={0.8} />
      <Leaf side={-1} open={open2} y={0.27 + h} size={0.8} />
    </Pop>
  );
};

// ---- Dice: rolls in from the left and lands showing `value` to the camera on `at` ----
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, 1], [1, -1]],
  3: [[-1, 1], [0, 0], [1, -1]],
  4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
  5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]],
  6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]],
};
// which number sits on each face, and the turn of each face's frame so its +z points out
const FACES: { n: number; rot: V3 }[] = [
  { n: 1, rot: [0, 0, 0] },
  { n: 6, rot: [0, Math.PI, 0] },
  { n: 3, rot: [0, Math.PI / 2, 0] },
  { n: 4, rot: [0, -Math.PI / 2, 0] },
  { n: 2, rot: [-Math.PI / 2, 0, 0] },
  { n: 5, rot: [Math.PI / 2, 0, 0] },
];
// the turn that brings face `value` round to the front
const SHOW: Record<number, V3> = { 1: [0, 0, 0], 6: [0, Math.PI, 0], 3: [0, -Math.PI / 2, 0], 4: [0, Math.PI / 2, 0], 2: [Math.PI / 2, 0, 0], 5: [-Math.PI / 2, 0, 0] };
export const Dice: React.FC<Common & { value?: 1 | 2 | 3 | 4 | 5 | 6; color?: string }> = ({ value = 6, color = PAPER, ...c }) => {
  const frame = useCurrentFrame();
  const u = span(frame, before(c.at, 16), c.at);
  const S = 0.32;
  const x = (u - 1) * 0.55;
  const hop = Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * 0.22;
  const roll = (1 - u) * Math.PI * 2;
  const show = SHOW[value];
  return (
    <Pop {...c}>
      <group position={[x, S * 0.68 + hop, 0]} rotation={[-0.2, -0.3, 0]}>
        <group rotation={[0, 0, roll]}>
          <group rotation={show}>
            <Block size={[S, S, S]} color={color} ink={0.014} />
            {FACES.map((f) => (
              <group key={f.n} rotation={f.rot}>
                {PIPS[f.n].map(([px, py], i) => (
                  <Cyl key={i} r={f.n === 1 ? 0.045 : 0.03} h={0.01} color={f.n === 1 ? CLOTH.red : DARK} position={[px * 0.085, py * 0.085, S / 2 + 0.004]} rotation={[Math.PI / 2, 0, 0]} ink={0} />
                ))}
              </group>
            ))}
          </group>
        </group>
      </group>
    </Pop>
  );
};

// ---- Shield: turns to face you as a check draws across it on `at`; a ring pings out ----
export const Shield: React.FC<Common & { color?: string }> = ({ color = CLOTH.blue, ...c }) => {
  const frame = useCurrentFrame();
  const turn = span(frame, before(c.at, 12), before(c.at, 4), easeInOut);
  const tick = span(frame, before(c.at, 6), c.at);
  const b = burst(frame, c.at, 12);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.3);
    s.quadraticCurveTo(0.14, 0.24, 0.27, 0.27);
    s.lineTo(0.26, 0.02);
    s.quadraticCurveTo(0.22, -0.24, 0, -0.36);
    s.quadraticCurveTo(-0.22, -0.24, -0.26, 0.02);
    s.lineTo(-0.27, 0.27);
    s.quadraticCurveTo(-0.14, 0.24, 0, 0.3);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    g.center();
    return g;
  }, []);
  const inner = useMemo(() => geo.clone().scale(0.8, 0.8, 1.15), [geo]);
  return (
    <Pop {...c}>
      <group position={[0, 0.42, 0]} rotation={[0, (1 - turn) * -0.9, 0]}>
        <Inked geometry={geo} color={color} ink={0.014} />
        <Inked geometry={inner} color="#2f6fd6" ink={0} position={[0, 0.005, 0.006]} />
        <Stroke p={[-0.12, 0.0]} q={[-0.035, -0.09]} t={Math.min(1, tick * 2.2)} w={0.06} color={PAPER} z={0.065} />
        <Stroke p={[-0.035, -0.09]} q={[0.14, 0.12]} t={Math.max(0, tick * 1.8 - 0.8)} w={0.06} color={PAPER} z={0.066} />
      </group>
      {b > 0 && <Ring r={0.34 + (1 - b) * 0.25} tube={0.016 * b + 0.002} color={CLOTH.green} position={[0, 0.42, -0.02]} ink={0} />}
    </Pop>
  );
};

// ---- Key: slides into a lock plate and turns a quarter on `at`; the plate glows ----
export const Key: React.FC<Common & { color?: string }> = ({ color = GOLD, ...c }) => {
  const frame = useCurrentFrame();
  const slide = span(frame, before(c.at, 16), before(c.at, 6));
  const turn = span(frame, before(c.at, 6), c.at, easeInOut);
  const b = burst(frame, c.at, 12);
  const x = -0.16 + (1 - slide) * 0.4;
  return (
    <Pop {...c}>
      <group rotation={[0, -0.45, 0]}>
        {/* lock plate faces +x; the key comes in from the right along -x */}
        <Block size={[0.08, 0.56, 0.32]} color="#4a5068" position={[-0.32, 0.36, 0]} ink={0.012} />
        <Block size={[0.02, 0.44, 0.22]} color={b > 0 ? "#ffe9a8" : CLOTH.cream} position={[-0.275, 0.36, 0]} ink={0} />
        <Ball r={0.035} scale={[0.4, 1, 1]} color={DARK} position={[-0.264, 0.39, 0]} ink={0} />
        <Block size={[0.012, 0.07, 0.03]} color={DARK} position={[-0.264, 0.345, 0]} ink={0} />
        <group position={[x, 0.39, 0]} rotation={[(1 - turn) * (-Math.PI / 2), 0, 0]}>
          <Cyl r={0.022} h={0.3} color={color} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} ink={0.008} />
          <Block size={[0.04, 0.06, 0.02]} color={color} position={[-0.09, -0.04, 0]} ink={0.006} />
          <Block size={[0.035, 0.045, 0.02]} color={color} position={[-0.03, -0.035, 0]} ink={0.006} />
          <Ring r={0.075} tube={0.03} color={color} position={[0.22, 0, 0]} ink={0.008} />
        </group>
      </group>
      {b > 0 && <Ring r={0.14 + (1 - b) * 0.22} tube={0.014 * b + 0.002} color={GOLD} position={[-0.29, 0.39, 0.05]} ink={0} />}
    </Pop>
  );
};
