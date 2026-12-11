import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, Inked } from "../shapes";
import { CLOTH } from "../theme";
import { easeBack, easeOut } from "../timeline";
import { Common, DARK, Pop, moment } from "./Everyday";
import { burst } from "./Ideas";
import { Beam, Puffs, spinAngle } from "./Power";

// Batch 5: "build it up" diorama parts — the pieces a machine is assembled from one fix at a time
// (pot on a fire, pipes that draw themselves on, flow arrows, a pump, a sight glass, an alarm light,
// a little village with houses and poles). Same `at` contract as the other props.
type V3 = [number, number, number];

const STEEL = "#9aa3ad";
const STEEL_DARK = "#6c7580";
const BRICK = "#b5553c";
const WOOD = "#7a5232";

const Glow: React.FC<{ r: number; color?: string; opacity?: number; position?: V3 }> = ({ r, color = "#fff0a0", opacity = 0.6, position }) => (
  <mesh position={position}>
    <circleGeometry args={[r, 32]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---- DropIn: the part falls from `height` above and lands ON `at` with a small bounce.
// Use it for the "so you add X" beat: a new part arriving from above reads as being placed. ----
export const DropIn: React.FC<Common & { height?: number; dur?: number; children: React.ReactNode }> = ({ at, height = 2.5, dur = 10, position = [0, 0, 0], rotation, scale = 1, children }) => {
  const frame = useCurrentFrame();
  if (at !== undefined && frame < at - dur) return null;
  const t = at === undefined ? 1 : interpolate(frame, [at - dur, at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fall = (1 - t * t) * height; // accelerates like a real drop
  const squash = at === undefined ? 0 : burst(frame, at, 8) * 0.12;
  return (
    <group position={[position[0], position[1] + fall, position[2]]} rotation={rotation} scale={[scale * (1 + squash * 0.5), scale * (1 - squash), scale * (1 + squash * 0.5)]}>
      {children}
    </group>
  );
};

// Polyline helpers: total length and a point at distance d.
const lengths = (pts: V3[]) => {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + new THREE.Vector3(...pts[i]).distanceTo(new THREE.Vector3(...pts[i - 1])));
  return out;
};
const along = (pts: V3[], acc: number[], d: number): V3 => {
  const total = acc[acc.length - 1];
  const dd = Math.max(0, Math.min(total, d));
  for (let i = 1; i < pts.length; i++) {
    if (dd <= acc[i] || i === pts.length - 1) {
      const seg = acc[i] - acc[i - 1] || 1;
      const k = (dd - acc[i - 1]) / seg;
      const a = pts[i - 1], b = pts[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  return pts[pts.length - 1];
};

// ---- Pipe: a fat pipe along `points` that draws itself on, finishing ON `at`. Joints get a collar. ----
export const Pipe: React.FC<{ points: V3[]; at?: number; draw?: number; color?: string; r?: number }> = ({ points, at, draw = 12, color = STEEL, r = 0.06 }) => {
  const frame = useCurrentFrame();
  const acc = useMemo(() => lengths(points), [points]);
  const total = acc[acc.length - 1];
  const shown = at === undefined ? 1 : interpolate(frame, [at - draw, at], [0, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (shown <= 0) return null;
  const d = total * shown;
  const head = along(points, acc, d);
  return (
    <group>
      {points.slice(1).map((q, i) => {
        if (acc[i] >= d) return null;
        const end = acc[i + 1] <= d ? q : head;
        return <Beam key={i} p={points[i]} q={end} r={r} color={color} ink={0.01} />;
      })}
      {points.map((p, i) => (acc[i] <= d ? <Ball key={i} r={r * 1.35} color={STEEL_DARK} position={p} ink={0.008} /> : null))}
      {shown < 1 && <Ball r={r * 1.35} color={STEEL_DARK} position={head} ink={0.008} />}
    </group>
  );
};

// ---- FlowArrows: little chevrons sliding along `points` from `at`, showing which way things flow ----
export const FlowArrows: React.FC<{ points: V3[]; at?: number; color?: string; count?: number; speed?: number; size?: number; lift?: number }> = ({
  points,
  at,
  color = "#ffffff",
  count = 4,
  speed = 0.012,
  size = 0.09,
  lift = 0.13,
}) => {
  const frame = useCurrentFrame();
  const acc = useMemo(() => lengths(points), [points]);
  if (at !== undefined && frame < at) return null;
  const total = acc[acc.length - 1];
  const fade = moment(frame, at === undefined ? undefined : at + 6, 6);
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const t = (((frame - (at ?? 0)) * speed + i / count) % 1 + 1) % 1;
        const p = along(points, acc, t * total);
        const q = along(points, acc, Math.min(total, t * total + 0.05));
        const dir = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
        if (dir.lengthSq() < 1e-8) return null;
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const e = new THREE.Euler().setFromQuaternion(quat);
        const s = size * fade * Math.min(1, t * 8, (1 - t) * 8);
        if (s < 0.005) return null;
        return (
          <group key={i} position={[p[0], p[1] + lift, p[2]]} rotation={[e.x, e.y, e.z]}>
            <Cyl r={s} rTop={0.001} h={s * 1.6} color={color} seg={12} ink={0.006} />
          </group>
        );
      })}
    </group>
  );
};

// ---- Hearth: a ring of bricks to set a pot on. Origin on the ground; the pot sits at y = 0.42 ----
export const HEARTH_TOP = 0.42;
export const Hearth: React.FC<Common> = (c) => (
  <Pop {...c}>
    {[-1, 1].map((s) => (
      <Block key={s} size={[0.18, 0.4, 0.7]} color={BRICK} position={[s * 0.36, 0.2, 0]} ink={0.012} />
    ))}
    <Block size={[0.9, 0.4, 0.16]} color={BRICK} position={[0, 0.2, -0.31]} ink={0.012} />
    {/* mortar lines */}
    {[-1, 1].map((s) => (
      <Block key={`m${s}`} size={[0.185, 0.015, 0.705]} color="#e8d9c4" position={[s * 0.36, 0.2, 0]} ink={0} />
    ))}
    <Block size={[0.905, 0.015, 0.165]} color="#e8d9c4" position={[0, 0.2, -0.31]} ink={0} />
    <Cyl r={0.5} h={0.02} color="#3a3330" position={[0, 0.01, 0]} ink={0} />
  </Pop>
);

// ---- Pot: a steel pot of water. Origin at its base. `boil` = frame the water starts bubbling;
// `steam` = frame steam starts lazily drifting out of the open top; `lid` = frame the lid drops on
// (after which nothing escapes from the top). ----
export const Pot: React.FC<Common & { boil?: number; steam?: number; lid?: number; color?: string }> = ({ boil, steam, lid, color = STEEL, ...c }) => {
  const frame = useCurrentFrame();
  const boiling = boil !== undefined && frame >= boil;
  const sealed = lid !== undefined && frame >= lid;
  const lidDrop = lid === undefined ? -1 : interpolate(frame, [lid - 8, lid], [0.9, 0], { easing: easeBack, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Pop {...c}>
      <Cyl r={0.45} rTop={0.47} h={0.6} color={color} position={[0, 0.3, 0]} seg={32} ink={0.015} />
      <Cyl r={0.49} h={0.05} color={STEEL_DARK} position={[0, 0.6, 0]} seg={32} ink={0.01} />
      {[-1, 1].map((s) => (
        <Block key={s} size={[0.14, 0.05, 0.1]} color={DARK} position={[s * 0.54, 0.5, 0]} ink={0.008} />
      ))}
      {/* water surface: sits just above the solid rim disc (0.575–0.625) so it reads as water, not a grey cap */}
      <Cyl r={0.43} h={0.01} color="#4f9be0" position={[0, 0.632, 0]} seg={32} ink={0} />
      {boiling &&
        !sealed &&
        [0, 1, 2, 3, 4].map((i) => {
          const ph = (((frame - boil!) / 12 + i / 5) % 1);
          const a = i * 2.1 + Math.floor((frame - boil!) / 12 + i / 5) * 1.3;
          return <Ball key={i} r={0.04 + 0.04 * Math.sin(ph * Math.PI)} color="#cfe8ff" position={[Math.cos(a) * 0.25, 0.645, Math.sin(a) * 0.22]} ink={0.004} />;
        })}
      {steam !== undefined && !sealed && <Puffs origin={[0, 0.62, 0]} dir={[0.15, 1, 0]} len={1.6} size={0.22} count={7} period={50} start={steam} opacity={0.8} />}
      {lidDrop >= 0 && frame >= (lid ?? 0) - 8 && (
        <group position={[0, 0.64 + lidDrop, 0]}>
          <Cyl r={0.5} rTop={0.42} h={0.08} color={STEEL_DARK} seg={32} ink={0.012} />
          <Cyl r={0.06} h={0.08} color={DARK} position={[0.18, 0.08, 0]} ink={0.006} />
          {/* bolts = sealed */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Ball key={i} r={0.03} color={DARK} position={[Math.cos(i * 1.047) * 0.44, 0.02, Math.sin(i * 1.047) * 0.44]} ink={0.004} />
          ))}
        </group>
      )}
    </Pop>
  );
};

// ---- SightGlass: a glass tube on a stand showing the water level (0..1). Blue column. ----
export const SightGlass: React.FC<Common & { level: number; height?: number; warn?: boolean }> = ({ level, height = 0.7, warn = false, ...c }) => {
  const h = Math.max(0.001, Math.min(1, level)) * (height - 0.04);
  return (
    <Pop {...c}>
      <Cyl r={0.09} h={height} color="#e7f3ff" position={[0, height / 2, 0]} seg={20} ink={0.012} />
      <Cyl r={0.075} h={h} color={warn ? CLOTH.red : "#3d8bfd"} position={[0, 0.02 + h / 2, 0.02]} seg={20} ink={0} />
      <Cyl r={0.12} h={0.05} color={STEEL_DARK} position={[0, 0.025, 0]} ink={0.008} />
      <Cyl r={0.12} h={0.05} color={STEEL_DARK} position={[0, height, 0]} ink={0.008} />
      {[0.25, 0.5, 0.75].map((k) => (
        <Block key={k} size={[0.06, 0.012, 0.01]} color={DARK} position={[0.1, height * k, 0.06]} ink={0} />
      ))}
    </Pop>
  );
};

// ---- Alarm: a red beacon that flashes from `at` until `until` ----
export const Alarm: React.FC<Common & { until?: number }> = ({ until, ...c }) => {
  const frame = useCurrentFrame();
  const on = c.at !== undefined && frame >= c.at && (until === undefined || frame < until);
  const flash = on && Math.floor((frame - (c.at ?? 0)) / 5) % 2 === 0;
  return (
    <Pop {...c}>
      <Cyl r={0.1} h={0.06} color={DARK} position={[0, 0.03, 0]} ink={0.008} />
      <Ball r={0.09} color={flash ? "#ff4d4d" : "#8a2a2a"} position={[0, 0.1, 0]} scale={[1, 1.2, 1]} ink={0.008} />
      {flash && <Glow r={0.35} color="#ff5a4a" opacity={0.45} position={[0, 0.12, 0.06]} />}
    </Pop>
  );
};

// ---- Pump: a little motor with a spinning flywheel and an inlet/outlet. Origin on the ground;
// pipes connect at (±0.3, 0.15, 0). Starts turning on `at`; coasts to a stop on `stopAt` (power cut). ----
export const Pump: React.FC<Common & { color?: string; stopAt?: number }> = ({ color = CLOTH.blue, stopAt, ...c }) => {
  const frame = useCurrentFrame();
  const coast = 20;
  const k = stopAt === undefined || frame <= stopAt ? 0 : Math.min(1, (frame - stopAt) / coast);
  const t = stopAt === undefined || frame <= stopAt ? frame : stopAt + coast * (1 - (1 - k) ** 2) / 2;
  const a = spinAngle(t, c.at, 0.4, 15);
  return (
    <Pop {...c}>
      <Block size={[0.5, 0.06, 0.4]} color={STEEL_DARK} position={[0, 0.03, 0]} ink={0.01} />
      <Cyl r={0.17} h={0.4} color={color} position={[0, 0.24, 0]} rotation={[0, 0, Math.PI / 2]} seg={24} ink={0.012} />
      <Cyl r={0.06} h={0.2} color={STEEL} position={[-0.3, 0.15, 0]} rotation={[0, 0, Math.PI / 2]} ink={0.006} />
      <Cyl r={0.06} h={0.2} color={STEEL} position={[0.3, 0.15, 0]} rotation={[0, 0, Math.PI / 2]} ink={0.006} />
      <group position={[0, 0.24, 0.24]} rotation={[0, 0, -a]}>
        <Cyl r={0.15} h={0.04} color={DARK} rotation={[Math.PI / 2, 0, 0]} ink={0.006} />
        {[0, 1, 2].map((i) => (
          <Block key={i} size={[0.28, 0.035, 0.05]} color={STEEL} rotation={[0, 0, (i * Math.PI) / 3]} position={[0, 0, 0.03]} ink={0} />
        ))}
      </group>
    </Pop>
  );
};

// ---- House: a small cottage, door on +z. Windows light up warm on `lit` and go dark on `off`
// (power cut). Origin on the ground, footprint about 1.0 × 0.9, ridge at about 1.25. ----
export const House: React.FC<Common & { color?: string; roof?: string; lit?: number; off?: number }> = ({ color = "#f1e3c8", roof = CLOTH.red, lit, off, ...c }) => {
  const frame = useCurrentFrame();
  const on = lit !== undefined && frame >= lit && (off === undefined || frame < off);
  const f = burst(frame, lit, 10);
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.6, 0);
    s.lineTo(0.6, 0);
    s.lineTo(0, 0.5);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: false });
    g.translate(0, 0, -0.525);
    return g;
  }, []);
  const win = on ? "#ffd86b" : "#3a4560";
  return (
    <Pop {...c}>
      <Block size={[1.0, 0.75, 0.9]} color={color} position={[0, 0.375, 0]} ink={0.015} />
      <Inked geometry={roofGeo} color={roof} ink={0.012} position={[0, 0.75, 0]} />
      <Block size={[0.2, 0.36, 0.02]} color={WOOD} position={[0, 0.18, 0.455]} ink={0.006} />
      {[-0.3, 0.3].map((x) => (
        <group key={x} position={[x, 0.48, 0.456]}>
          <Block size={[0.2, 0.2, 0.015]} color={win} ink={0.006} />
          {on && <Glow r={0.2 + f * 0.1} color="#ffcf5a" opacity={0.35 + f * 0.3} position={[0, 0, 0.02]} />}
        </group>
      ))}
      <Block size={[0.015, 0.2, 0.9]} color={win} position={[0.505, 0.45, 0]} ink={0} />
      <Block size={[0.12, 0.3, 0.12]} color="#8c7b6b" position={[0.28, 1.05, -0.2]} ink={0.008} />
    </Pop>
  );
};

// ---- Pole: a wooden power pole with a crossbar. `poleTip` gives the wire point on top. ----
export const poleTip = (position: V3, h = 2): V3 => [position[0], position[1] + h - 0.05, position[2]];
export const Pole: React.FC<Common & { h?: number }> = ({ h = 2, ...c }) => (
  <Pop {...c}>
    <Cyl r={0.05} rTop={0.04} h={h} color={WOOD} position={[0, h / 2, 0]} seg={10} ink={0.008} />
    <Block size={[0.5, 0.05, 0.06]} color={WOOD} position={[0, h - 0.12, 0]} ink={0.006} />
    {[-0.2, 0.2].map((x) => (
      <Cyl key={x} r={0.025} h={0.06} color="#e8e2d0" position={[x, h - 0.07, 0]} ink={0.004} />
    ))}
  </Pop>
);
