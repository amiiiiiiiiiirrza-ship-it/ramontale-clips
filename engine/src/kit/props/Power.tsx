import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash, Inked } from "../shapes";
import { CLOTH } from "../theme";
import { easeOut } from "../timeline";
import { Common, DARK, Pop, moment } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { Label } from "./NumberObjects";

// Batch 4: electricity — fuel, fire, boiler, steam, turbine, generator, transformer, pylons and
// wires, cooling tower, chimney, condenser, and the things that use power (TV, fan).
// Same contract: `at` is the word's frame, the prop pops in and its moment lands ON `at`, then holds
// (spinning and steaming things keep turning, which is their hold).
type V3 = [number, number, number];

const STEEL = "#9aa3ad";
const STEEL_DARK = "#6c7580";
const COPPER = "#d8823a";
const CONCRETE = "#d9d3c6";
const SPARK = "#ffe14d";

// A thin rod from p to q (any direction).
export const Beam: React.FC<{ p: V3; q: V3; r?: number; color?: string; ink?: number }> = ({ p, q, r = 0.03, color = STEEL_DARK, ink = 0.008 }) => {
  const a = new THREE.Vector3(...p);
  const b = new THREE.Vector3(...q);
  const d = b.clone().sub(a);
  const len = d.length();
  if (len < 1e-4) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(quat);
  const mid = a.add(b).multiplyScalar(0.5);
  return <Cyl r={r} h={len} color={color} position={[mid.x, mid.y, mid.z]} rotation={[e.x, e.y, e.z]} seg={8} ink={ink} />;
};

// Spin angle that ramps from rest up to `speed` rad/frame over `ramp` frames after `at`.
// Without `at` it simply turns at `speed`.
export const spinAngle = (frame: number, at: number | undefined, speed: number, ramp = 30) => {
  if (at === undefined) return frame * speed;
  const t = frame - at;
  if (t <= 0) return 0;
  if (t < ramp) return (speed * t * t) / (2 * ramp);
  return speed * (ramp / 2 + (t - ramp));
};

// ---- Puffs: steam or smoke rising in a loop from `origin` along `dir`, from frame `start` ----
export const Puffs: React.FC<{ origin?: V3; dir?: V3; len?: number; count?: number; period?: number; size?: number; color?: string; start?: number; opacity?: number }> = ({
  origin = [0, 0, 0],
  dir = [0, 1, 0],
  len = 1.4,
  count = 6,
  period = 40,
  size = 0.25,
  color = "#ffffff",
  start,
  opacity = 0.85,
}) => {
  const frame = useCurrentFrame();
  const t0 = start ?? -10000;
  if (frame < t0) return null;
  return (
    <group position={origin}>
      {Array.from({ length: count }, (_, i) => {
        const age = (frame - t0) / period - i / count;
        if (age < 0) return null;
        const ph = age - Math.floor(age);
        const wob = Math.sin((i + Math.floor(age)) * 2.3) * 0.15 * ph;
        const s = size * (0.45 + 1.1 * ph);
        return (
          <mesh key={i} position={[dir[0] * len * ph + wob, dir[1] * len * ph, dir[2] * len * ph]} scale={[s, s, s]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshBasicMaterial color={color} transparent opacity={opacity * Math.min(1, ph * 6) * (1 - ph)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- Glow disc: the kit's way to make something look lit (toon shading dulls pale colours) ----
const Glow: React.FC<{ r: number; color?: string; opacity?: number; position?: V3 }> = ({ r, color = "#fff0a0", opacity = 0.6, position }) => (
  <mesh position={position}>
    <circleGeometry args={[r, 32]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---- Zap: a zig-zag lightning bolt that strikes on `at` with a flash ----
export const Zap: React.FC<Common & { color?: string }> = ({ color = SPARK, ...c }) => {
  const frame = useCurrentFrame();
  const f = burst(frame, c.at, 10);
  const pts: [number, number][] = [[0.12, 0.9], [-0.1, 0.5], [0.08, 0.45], [-0.14, 0]];
  return (
    <Pop {...c}>
      <Glow r={0.5 + f * 0.25} opacity={0.25 + f * 0.4} position={[0, 0.45, -0.05]} />
      {pts.slice(1).map((q, i) => {
        const p = pts[i];
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        return <Block key={i} size={[0.1, Math.hypot(dx, dy) + 0.06, 0.05]} color={color} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]} ink={0.012} />;
      })}
    </Pop>
  );
};

// ---- CoalPile: black lumps tumble onto a heap, the last landing on `at` ----
export const CoalPile: React.FC<Common & { lumps?: number }> = ({ lumps = 14, ...c }) => {
  const frame = useCurrentFrame();
  const spots = useMemo(
    () =>
      Array.from({ length: lumps }, (_, i) => {
        const ring = i < 7 ? 0 : i < 12 ? 1 : 2;
        const a = i * 2.4;
        const rad = [0.32, 0.18, 0][ring];
        return [Math.cos(a) * rad, 0.09 + ring * 0.13, Math.sin(a) * rad * 0.8, 0.11 + hash(i) * 0.04] as const;
      }),
    [lumps],
  );
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - lumps * 2}>
      {spots.map(([x, y, z, r], i) => {
        const land = c.at === undefined ? -Infinity : c.at - (lumps - 1 - i) * 2;
        if (frame < land - 5) return null;
        const drop = interpolate(frame, [land - 5, land], [0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <Ball key={i} r={r} color={i % 3 ? "#2a2b31" : "#3b3d46"} position={[x, y + drop, z]} scale={[1.1, 0.8, 1]} ink={0.012} />;
      })}
    </Pop>
  );
};

// ---- Fire: flickering flames that flare up on `at` ----
export const Fire: React.FC<Common & { size?: number }> = ({ size = 1, ...c }) => {
  const frame = useCurrentFrame();
  const grow = moment(frame, c.at, 10);
  const flare = burst(frame, c.at, 14);
  const flames: [number, number, number, string][] = [
    [0, 0.62, 0.2, CLOTH.red],
    [-0.16, 0.42, 0.14, CLOTH.red],
    [0.17, 0.46, 0.14, CLOTH.red],
    [-0.05, 0.42, 0.14, CLOTH.amber],
    [0.08, 0.36, 0.12, CLOTH.amber],
    [0.0, 0.24, 0.09, SPARK],
  ];
  return (
    <Pop {...c}>
      <Glow r={0.55 * size * (0.5 + 0.5 * grow) + flare * 0.15} color="#ffb347" opacity={0.35 * grow + flare * 0.3} position={[0, 0.3 * size, -0.2]} />
      {[-0.18, 0, 0.18].map((x, i) => (
        <Ball key={i} r={0.1} color={grow > 0.5 ? "#7a2a1a" : "#2a2b31"} position={[x * size, 0.06, (i - 1) * 0.04]} scale={[1.2, 0.7, 1]} ink={0.01} />
      ))}
      {flames.map(([x, h, r, col], i) => {
        const fl = 1 + 0.18 * Math.sin(frame * 0.7 + i * 1.9) + 0.08 * Math.sin(frame * 1.3 + i);
        const hh = h * size * grow * fl * (1 + flare * 0.4);
        if (hh < 0.02) return null;
        return <Cyl key={i} r={r * size} rTop={0.005} h={hh} color={col} position={[x * size, 0.08 + hh / 2, i >= 3 ? 0.06 : 0]} seg={10} ink={0.01} />;
      })}
    </Pop>
  );
};

// ---- Boiler: a tall tank over a fire; through its round window the water starts boiling on `at`,
// and steam jets from the pipe on top ----
export const Boiler: React.FC<Common & { fire?: boolean; steam?: boolean }> = ({ fire = true, steam = true, ...c }) => {
  const frame = useCurrentFrame();
  const on = c.at === undefined || frame >= c.at - 8;
  const heat = c.at === undefined ? 1 : interpolate(frame, [c.at - 8, c.at + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const water = new THREE.Color("#2a86c9").lerp(new THREE.Color("#8fd0ff"), heat).getStyle();
  return (
    <Pop {...c}>
      {/* Brick firebox */}
      <Block size={[1.2, 0.5, 0.9]} color="#a5543a" position={[0, 0.25, 0]} ink={0.015} />
      <Block size={[0.6, 0.3, 0.02]} color="#1d1a24" position={[0, 0.22, 0.455]} ink={0} />
      {fire && <Fire at={c.at === undefined ? undefined : c.at - 8} position={[0, 0.08, 0.32]} scale={0.55} />}
      {/* Tank */}
      <Cyl r={0.48} h={1.3} color={STEEL} position={[0, 1.15, 0]} seg={32} ink={0.015} />
      <Ball r={0.48} color={STEEL} position={[0, 1.8, 0]} scale={[1, 0.45, 1]} ink={0.015} />
      {[0.62, 1.15, 1.68].map((y) => (
        <Cyl key={y} r={0.5} h={0.04} color={STEEL_DARK} position={[0, y, 0]} seg={32} ink={0} />
      ))}
      {/* Window into the water */}
      <group position={[0, 1.15, 0.49]}>
        <mesh>
          <circleGeometry args={[0.26, 32]} />
          <meshBasicMaterial color={DARK} />
        </mesh>
        <mesh position={[0, 0, 0.005]}>
          <circleGeometry args={[0.22, 32]} />
          <meshBasicMaterial color={water} toneMapped={false} />
        </mesh>
        {on &&
          Array.from({ length: 9 }, (_, i) => {
            const ph = ((frame * (0.03 + 0.02 * heat) + i / 9) % 1 + 1) % 1;
            const x = (hash(i + 3) - 0.5) * 0.3;
            const y = -0.2 + ph * 0.4;
            if (Math.hypot(x, y) > 0.2) return null;
            return (
              <mesh key={i} position={[x, y, 0.01]}>
                <circleGeometry args={[0.018 + 0.02 * hash(i), 12]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * heat} />
              </mesh>
            );
          })}
      </group>
      {/* Steam pipe out of the top, bending toward +x */}
      <Cyl r={0.07} h={0.5} color={STEEL_DARK} position={[0, 2.1, 0]} ink={0.01} />
      <Cyl r={0.07} h={0.5} color={STEEL_DARK} position={[0.22, 2.35, 0]} rotation={[0, 0, Math.PI / 2]} ink={0.01} />
      {steam && <Puffs origin={[0.5, 2.35, 0]} dir={[1, 0.35, 0]} len={1.2} size={0.16} period={22} start={c.at} />}
    </Pop>
  );
};

// ---- Turbine: a fan of curved blades in a ring that spins up from `at` (or `spinAt`, when it should
// arrive first and start turning later). Faces +z ----
export const Turbine: React.FC<Common & { blades?: number; speed?: number; steam?: boolean; spinAt?: number }> = ({ blades = 14, speed = 0.35, steam = false, spinAt, ...c }) => {
  const frame = useCurrentFrame();
  const go = spinAt ?? c.at;
  const a = spinAngle(frame, go, speed);
  return (
    <Pop {...c}>
      {/* Stand */}
      <Block size={[0.9, 0.5, 0.5]} color={STEEL_DARK} position={[0, 0.25, -0.05]} ink={0.015} />
      <group position={[0, 1.15, 0]}>
        <Ring r={0.72} tube={0.07} color={CLOTH.teal} />
        <Cyl r={0.8} h={0.2} color={STEEL} position={[0, 0, -0.12]} rotation={[Math.PI / 2, 0, 0]} seg={40} ink={0.015} />
        <group rotation={[0, 0, -a]}>
          {Array.from({ length: blades }, (_, i) => {
            const t = (i / blades) * Math.PI * 2;
            return (
              <group key={i} rotation={[0, 0, t]}>
                <Block size={[0.13, 0.52, 0.02]} color={i % 2 ? "#e6ebef" : "#c9d2da"} position={[0, 0.38, 0.02]} rotation={[0, 0.55, 0]} ink={0.008} />
              </group>
            );
          })}
          <Ball r={0.15} color={CLOTH.amber} position={[0, 0, 0.05]} scale={[1, 1, 0.6]} ink={0.012} />
          <Block size={[0.04, 0.16, 0.02]} color={DARK} position={[0, 0.0, 0.14]} ink={0} />
        </group>
      </group>
      {steam && <Puffs origin={[-1.35, 1.35, 0.15]} dir={[1, -0.15, 0]} len={0.85} size={0.13} period={14} count={7} start={go === undefined ? undefined : go - 10} />}
    </Pop>
  );
};

// ---- Generator: a cut-away drum; inside, a red/blue magnet spins inside copper coils. On `at` it
// starts turning and sparks jump from the coil. Faces +z ----
export const Generator: React.FC<Common & { speed?: number; shaft?: boolean; spinAt?: number }> = ({ speed = 0.3, shaft = true, spinAt, ...c }) => {
  const frame = useCurrentFrame();
  const go = spinAt ?? c.at;
  const a = spinAngle(frame, go, speed);
  const live = go === undefined || frame >= go + 6;
  const f = burst(frame, go === undefined ? undefined : go + 6, 14);
  return (
    <Pop {...c}>
      <Block size={[1.1, 0.4, 0.7]} color={STEEL_DARK} position={[0, 0.2, -0.05]} ink={0.015} />
      <group position={[0, 1.05, 0]}>
        {/* Drum, back plate and rim */}
        <Cyl r={0.7} h={0.4} color={CLOTH.blue} position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]} seg={40} ink={0.015} />
        <Ring r={0.66} tube={0.05} color="#2c5fb0" position={[0, 0, -0.04]} />
        {/* Copper coils: a ring of windings round the inside */}
        {Array.from({ length: 8 }, (_, i) => {
          const t = (i / 8) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, 0, t]}>
              {[0, 1, 2, 3].map((k) => (
                <Ring key={k} r={0.07} tube={0.018} color={COPPER} position={[0, 0.5, -0.12 + k * 0.045]} rotation={[0, 0, 0]} ink={0.004} />
              ))}
            </group>
          );
        })}
        {/* Spinning magnet */}
        <group rotation={[0, 0, -a]}>
          <Block size={[0.16, 0.36, 0.12]} color={CLOTH.red} position={[0, 0.18, 0]} ink={0.012} />
          <Block size={[0.16, 0.36, 0.12]} color={CLOTH.blue} position={[0, -0.18, 0]} ink={0.012} />
          <Label text="N" w={0.12} h={0.12} color="#ffffff" position={[0, 0.25, 0.065]} />
          <Label text="S" w={0.12} h={0.12} color="#ffffff" position={[0, -0.25, 0.065]} />
        </group>
        <Ball r={0.06} color={STEEL} position={[0, 0, 0.08]} ink={0.008} />
        {/* Sparks round the coil once it's live */}
        {live &&
          Array.from({ length: 8 }, (_, i) => {
            const t = (i / 8) * Math.PI * 2 + a * 0.5;
            const on = Math.sin(frame * 0.9 + i * 2.1) > 0.2 || f > 0;
            if (!on) return null;
            return <Block key={i} size={[0.03, 0.12 + f * 0.1, 0.01]} color={SPARK} position={[Math.cos(t) * 0.78, Math.sin(t) * 0.78, 0.05]} rotation={[0, 0, t - Math.PI / 2]} ink={0} />;
          })}
        {live && <Glow r={0.95 + f * 0.2} color="#fff6b0" opacity={0.18 + f * 0.35} position={[0, 0, -0.5]} />}
      </group>
      {/* Shaft coming in from the left (the turbine side) */}
      {shaft && <Cyl r={0.06} h={0.8} color={STEEL} position={[-0.95, 1.05, -0.2]} rotation={[0, 0, Math.PI / 2]} ink={0.01} />}
    </Pop>
  );
};

// ---- Transformer: a finned grey box with three bushings; `text` on its plate ("STEP UP");
// on `at` the bushings spark and an arrow shows which way the voltage goes ----
export const Transformer: React.FC<Common & { text?: string; up?: boolean }> = ({ text = "", up = true, ...c }) => {
  const frame = useCurrentFrame();
  const f = burst(frame, c.at, 12);
  const k = moment(frame, c.at, 8);
  const body = "#7d8f86";
  return (
    <Pop {...c}>
      <Block size={[1.0, 0.12, 0.7]} color={STEEL_DARK} position={[0, 0.06, 0]} ink={0.012} />
      <Block size={[0.85, 0.95, 0.55]} color={body} position={[0, 0.6, 0]} ink={0.015} />
      {/* Cooling fins on both sides */}
      {[-1, 1].map((s) =>
        Array.from({ length: 5 }, (_, i) => <Block key={`${s}${i}`} size={[0.16, 0.8, 0.03]} color="#6b7c73" position={[s * 0.5, 0.55, -0.2 + i * 0.1]} ink={0.006} />),
      )}
      {/* Bushings */}
      {[-0.25, 0, 0.25].map((x) => (
        <group key={x} position={[x, 1.08, 0]}>
          {[0, 0.07, 0.14, 0.21].map((y) => (
            <Cyl key={y} r={0.07} rTop={0.05} h={0.06} color="#f2efe6" position={[0, y, 0]} ink={0.006} />
          ))}
          <Ball r={0.035} color={COPPER} position={[0, 0.27, 0]} ink={0.006} />
          {f > 0 && <Block size={[0.02, 0.2 * f + 0.05, 0.01]} color={SPARK} position={[0.03, 0.38, 0.02]} rotation={[0, 0, 0.5]} ink={0} />}
        </group>
      ))}
      {/* Plate */}
      {text && (
        <>
          <Block size={[0.66, 0.2, 0.02]} color="#f6d84a" position={[0, 0.78, 0.285]} ink={0.006} />
          <Label text={text} w={0.6} h={0.16} position={[0, 0.78, 0.3]} />
        </>
      )}
      {/* Up / down arrow */}
      <group position={[0, 0.42, 0.29]} rotation={[0, 0, up ? 0 : Math.PI]} scale={0.7 + 0.3 * k}>
        <Block size={[0.07, 0.18, 0.02]} color={up ? CLOTH.red : CLOTH.green} position={[0, -0.03, 0]} ink={0.006} />
        <Cyl r={0.11} rTop={0.002} h={0.12} color={up ? CLOTH.red : CLOTH.green} position={[0, 0.11, 0]} seg={3} rotation={[0, 0, 0]} ink={0.006} />
      </group>
    </Pop>
  );
};

// ---- Pylon: a steel lattice tower with two cross arms and hanging insulators ----
// Height ~4.6 at scale 1. `pylonTips(position, scale, facing)` gives the six wire points.
const PYLON_H = 4.6;
const ARMS: [number, number][] = [
  [3.7, 1.15],
  [4.3, 0.8],
];
export const pylonTips = (position: V3, scale = 1, facing = 0): V3[] => {
  const out: V3[] = [];
  for (const [y, w] of ARMS)
    for (const s of [-1, 1]) {
      const lx = s * w * 0.92;
      out.push([position[0] + Math.cos(facing) * lx * scale, position[1] + (y - 0.32) * scale, position[2] - Math.sin(facing) * lx * scale]);
    }
  return out;
};
export const Pylon: React.FC<Common & { color?: string }> = ({ color = "#7f8a96", ...c }) => {
  const legs = useMemo(() => {
    const B = 0.55;
    const T = 0.16;
    const corners = (y: number): V3[] => {
      const w = B + (T - B) * (y / PYLON_H);
      return [
        [-w, y, -w],
        [w, y, -w],
        [w, y, w],
        [-w, y, w],
      ];
    };
    const levels = [0, 1.1, 2.1, 2.9, 3.7, 4.3, PYLON_H];
    const rods: [V3, V3, number][] = [];
    for (let l = 0; l < levels.length - 1; l++) {
      const a = corners(levels[l]);
      const b = corners(levels[l + 1]);
      for (let i = 0; i < 4; i++) {
        rods.push([a[i], b[i], 0.035]); // leg
        rods.push([b[i], b[(i + 1) % 4], 0.018]); // ring
        rods.push([a[i], b[(i + 1) % 4], 0.014]); // brace
        rods.push([a[(i + 1) % 4], b[i], 0.014]); // brace
      }
    }
    for (const [y, w] of ARMS) {
      const cw = B + (T - B) * (y / PYLON_H);
      for (const s of [-1, 1]) {
        rods.push([[s * cw, y, -cw * 0.6], [s * w, y, 0], 0.025]);
        rods.push([[s * cw, y, cw * 0.6], [s * w, y, 0], 0.025]);
        rods.push([[s * cw, y + 0.35, 0], [s * w, y, 0], 0.016]);
      }
    }
    return rods;
  }, []);
  return (
    <Pop {...c}>
      {legs.map(([p, q, r], i) => (
        <Beam key={i} p={p} q={q} r={r} color={color} ink={0.006} />
      ))}
      {ARMS.flatMap(([y, w]) =>
        [-1, 1].map((s) => (
          <group key={`${y}${s}`} position={[s * w * 0.92, y, 0]}>
            {[0.06, 0.14, 0.22].map((d) => (
              <Cyl key={d} r={0.05} h={0.05} color="#9fd0e8" position={[0, -d, 0]} ink={0.004} />
            ))}
          </group>
        )),
      )}
      <Block size={[1.4, 0.12, 1.4]} color={CONCRETE} position={[0, 0.06, 0]} ink={0.01} />
    </Pop>
  );
};

// ---- Wire: a sagging cable from `from` to `to`. With `flow`, glowing pulses race along it from
// `at` (or always, if no `at`). Not a Pop: wires simply draw on with `at`. ----
export const Wire: React.FC<{ from: V3; to: V3; sag?: number; at?: number; flow?: boolean; color?: string; pulse?: string; r?: number; speed?: number; draw?: number }> = ({
  from,
  to,
  sag = 0.35,
  at,
  flow = true,
  color = "#3a3f4b",
  pulse = SPARK,
  r = 0.014,
  speed = 0.03,
  draw = 10,
}) => {
  const frame = useCurrentFrame();
  const N = 16;
  const pt = (t: number): V3 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
  const shown = at === undefined ? 1 : interpolate(frame, [at - draw, at], [0, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (shown <= 0) return null;
  const segs = Math.max(1, Math.round(N * shown));
  const live = flow && (at === undefined || frame >= at);
  return (
    <group>
      {Array.from({ length: segs }, (_, i) => (
        <Beam key={i} p={pt(i / N)} q={pt(Math.min(shown, (i + 1) / N))} r={r} color={color} ink={0} />
      ))}
      {live &&
        [0, 0.33, 0.66].map((o, i) => {
          const t = ((frame - (at ?? 0)) * speed + o) % 1;
          const p = pt(t);
          return (
            <group key={i} position={p}>
              <mesh>
                <sphereGeometry args={[r * 3.2, 12, 8]} />
                <meshBasicMaterial color={pulse} toneMapped={false} />
              </mesh>
              <mesh>
                <sphereGeometry args={[r * 7, 12, 8]} />
                <meshBasicMaterial color={pulse} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};

// ---- CoolingTower: the curved concrete tower, steam billowing from the top ----
export const CoolingTower: React.FC<Common & { steam?: boolean }> = ({ steam = true, ...c }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const y = (i / 20) * 3;
      const u = (y - 2.1) / 2.1;
      pts.push(new THREE.Vector2(0.75 + 0.55 * u * u * (y < 2.1 ? 1 : 0.55), y));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  return (
    <Pop {...c}>
      <Inked geometry={geo} color={CONCRETE} ink={0.02} />
      <Cyl r={0.92} h={0.08} color="#c4bcab" position={[0, 2.97, 0]} seg={40} ink={0.01} />
      <Cyl r={1.32} h={0.12} color="#b9b09d" position={[0, 0.06, 0]} seg={40} ink={0.01} />
      {[0.5, 0.75].map((y) => (
        <Cyl key={y} r={1.32 - y * 0.75 + 0.02} h={0.05} color={CLOTH.red} position={[0, y + 2.1, 0]} seg={40} ink={0} />
      ))}
      {steam && <Puffs origin={[0, 3.0, 0]} dir={[0.2, 1, 0]} len={2.4} size={0.75} count={7} period={70} start={c.at} opacity={0.9} />}
    </Pop>
  );
};

// ---- Chimney: a tall striped stack puffing grey smoke ----
export const Chimney: React.FC<Common & { smoke?: string; height?: number }> = ({ smoke = "#8d8f97", height = 4, ...c }) => (
  <Pop {...c}>
    <Cyl r={0.34} rTop={0.24} h={height} color={CONCRETE} position={[0, height / 2, 0]} seg={24} ink={0.015} />
    {[0.78, 0.9].map((k) => (
      <Cyl key={k} r={0.34 - 0.1 * k + 0.01} h={height * 0.06} color={CLOTH.red} position={[0, height * k, 0]} seg={24} ink={0} />
    ))}
    <Puffs origin={[0, height + 0.1, 0]} dir={[0.35, 1, 0]} len={2} size={0.45} count={6} period={60} start={c.at} color={smoke} opacity={0.8} />
  </Pop>
);

// ---- Condenser: steam drifts in on the left, meets the cold blue pipes and falls out as water
// drops into a tray; starts on `at` ----
export const Condenser: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const on = c.at === undefined || frame >= c.at - 10;
  return (
    <Pop {...c}>
      <Block size={[1.3, 0.12, 0.7]} color={STEEL_DARK} position={[0, 0.06, 0]} ink={0.012} />
      {/* Tank with a window */}
      <Cyl r={0.42} h={1.2} color={STEEL} position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} seg={32} ink={0.015} />
      <Block size={[0.9, 0.5, 0.02]} color="#cfeaff" position={[0, 0.9, 0.4]} ink={0.01} />
      {/* Cold pipes zig-zag across the window */}
      {[0.75, 0.9, 1.05].map((y, i) => (
        <Cyl key={y} r={0.035} h={0.9} color={CLOTH.blue} position={[0, y, 0.43 + i * 0.002]} rotation={[0, 0, Math.PI / 2]} ink={0.006} />
      ))}
      {/* Snowflake badge = cold */}
      <Label text="❄" w={0.2} h={0.2} color={CLOTH.blue} position={[0.5, 1.22, 0.42]} />
      {/* Steam in, water out */}
      {on && <Puffs origin={[-1.2, 1.0, 0.1]} dir={[1, -0.05, 0]} len={0.55} size={0.13} period={18} count={5} start={c.at === undefined ? undefined : c.at - 10} />}
      <Cyl r={0.06} h={0.25} color={STEEL_DARK} position={[0.3, 0.42, 0]} ink={0.008} />
      <Block size={[0.5, 0.08, 0.4]} color="#5aa9e6" position={[0.3, 0.16, 0.05]} ink={0.008} />
      {on &&
        [0, 1, 2].map((i) => {
          const ph = ((((frame - (c.at ?? 0)) / 16 + i / 3) % 1) + 1) % 1;
          return <Ball key={i} r={0.04} color="#3d8bfd" position={[0.3, 0.3 - ph * 0.12, 0]} scale={[0.8, 1.2, 0.8]} ink={0.005} />;
        })}
    </Pop>
  );
};

// ---- TV: the screen flicks on at `at` to a bright sunny picture ----
export const TV: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const on = c.at === undefined || frame >= c.at;
  const f = burst(frame, c.at, 8);
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 6}>
      <Block size={[0.3, 0.04, 0.2]} color={DARK} position={[0, 0.02, 0]} ink={0.01} />
      <Block size={[0.06, 0.12, 0.04]} color={DARK} position={[0, 0.1, 0]} ink={0.008} />
      <Block size={[1.0, 0.6, 0.05]} color={DARK} position={[0, 0.45, 0]} ink={0.012} />
      {on ? (
        <group position={[0, 0.45, 0.027]}>
          <Block size={[0.92, 0.52, 0.004]} color="#8fd0ff" ink={0} />
          <Block size={[0.92, 0.16, 0.004]} color="#6cc46a" position={[0, -0.18, 0.002]} ink={0} />
          <mesh position={[0.25, 0.1, 0.006]}>
            <circleGeometry args={[0.08, 24]} />
            <meshBasicMaterial color="#ffd23f" toneMapped={false} />
          </mesh>
          {f > 0 && <Block size={[0.92, 0.52, 0.004]} color="#ffffff" position={[0, 0, 0.008]} ink={0} />}
        </group>
      ) : (
        <Block size={[0.92, 0.52, 0.004]} color="#11131a" position={[0, 0.45, 0.027]} ink={0} />
      )}
    </Pop>
  );
};

// ---- Fan: a desk fan whose blades spin up from `at` ----
export const Fan: React.FC<Common & { color?: string; spinAt?: number }> = ({ color = CLOTH.teal, spinAt, ...c }) => {
  const frame = useCurrentFrame();
  const a = spinAngle(frame, spinAt ?? c.at, 0.5, 20);
  return (
    <Pop {...c}>
      <Cyl r={0.2} h={0.05} color={color} position={[0, 0.025, 0]} ink={0.01} />
      <Cyl r={0.03} h={0.45} color={STEEL} position={[0, 0.27, 0]} ink={0.008} />
      <group position={[0, 0.55, 0]}>
        <Ring r={0.28} tube={0.015} color={STEEL} />
        <group rotation={[0, 0, -a]}>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]}>
              <Ball r={0.12} color={color} position={[0, 0.14, 0.02]} scale={[0.7, 1, 0.15]} ink={0.008} />
            </group>
          ))}
          <Ball r={0.05} color={DARK} position={[0, 0, 0.04]} ink={0.006} />
        </group>
      </group>
    </Pop>
  );
};
