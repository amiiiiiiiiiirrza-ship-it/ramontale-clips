import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";
import { easeInOut } from "../timeline";
import { Common, DARK, GOLD, Pop } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { span, Stroke } from "./Signals";

// Batch 5, the last of the general props: thinking, pulling in, and hitting home.
// Same contract: `at` is the word's frame, the prop pops in and its own moment ends on it,
// then it holds.
type V3 = [number, number, number];

const before = (at: number | undefined, n: number) => (at === undefined ? undefined : at - n);
const easeIn = (x: number) => x * x;

// Gold sparks shooting out from a centre while `b` runs 1 → 0.
const Sparks: React.FC<{ b: number; n: number; r: number; len: number; c: [number, number]; z?: number; from?: number; to?: number }> = ({ b, n, r, len, c, z = 0.05, from = 0, to = Math.PI * 2 }) => {
  if (b <= 0) return null;
  const out = r + (1 - b) * len * 0.8;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = from + ((to - from) * (i + (to - from < 6 ? 0 : 0.5))) / (to - from < 6 ? n - 1 : n);
        const p: [number, number] = [c[0] + Math.cos(a) * out, c[1] + Math.sin(a) * out];
        const q: [number, number] = [p[0] + Math.cos(a) * len * b, p[1] + Math.sin(a) * len * b];
        return <Stroke key={i} p={p} q={q} t={1} w={0.03} color={GOLD} z={z} />;
      })}
    </>
  );
};

// ---- Brain: a glow builds behind it, then it pulses and sparks fly on `at` ----
const LUMPS: [number, number, number, number][] = [
  [0.1, 0.12, 0.08, 0.09], [0.17, 0.03, 0.03, 0.08], [0.08, -0.03, 0.1, 0.08], [0.14, 0.15, -0.06, 0.09],
  [0.06, 0.2, 0.01, 0.08], [0.19, 0.09, -0.1, 0.08], [0.1, 0.0, -0.12, 0.08], [0.04, 0.09, 0.14, 0.07],
];
export const Brain: React.FC<Common & { color?: string }> = ({ color = "#f29bb5", ...c }) => {
  const frame = useCurrentFrame();
  const glow = span(frame, before(c.at, 10), c.at);
  const b = burst(frame, c.at, 10);
  const pulse = 1 + 0.12 * b;
  return (
    <Pop {...c}>
      <Cyl r={0.15} rTop={0.12} h={0.1} color={DARK} position={[0, 0.05, 0]} seg={28} ink={0.012} />
      <Cyl r={0.04} h={0.1} color="#d97a95" position={[0, 0.14, 0]} ink={0.008} />
      <mesh position={[0, 0.36, -0.2]}>
        <circleGeometry args={[0.36 + b * 0.08, 40]} />
        <meshBasicMaterial color="#fff0a0" transparent opacity={glow * 0.5 + b * 0.3} depthWrite={false} toneMapped={false} />
      </mesh>
      <group position={[0, 0.3, 0]} scale={pulse}>
        {[1, -1].map((s) => (
          <group key={s}>
            <Ball r={0.17} scale={[0.75, 0.8, 1]} color={color} position={[s * 0.1, 0.08, 0]} ink={0.012} />
            {LUMPS.map(([x, y, z, r], i) => (
              <Ball key={i} r={r} color={i % 2 ? color : "#e7849f"} position={[s * x, y, z]} ink={0.008} />
            ))}
          </group>
        ))}
        {/* the seam between the halves */}
        <Block size={[0.012, 0.26, 0.2]} color="#c0607c" position={[0, 0.1, 0.06]} ink={0} />
      </group>
      <Sparks b={b} n={8} r={0.32} len={0.14} c={[0, 0.38]} z={0.1} />
    </Pop>
  );
};

// ---- Magnet: steel balls fly in and snap onto its tips, the last on `at` ----
const STEEL: { from: V3; to: V3 }[] = [
  { from: [0.75, 0.04, 0.08], to: [0.265, 0.2, 0] },
  { from: [0.9, 0.04, -0.06], to: [0.265, 0.44, 0] },
  { from: [0.62, 0.04, 0.14], to: [0.355, 0.2, 0] },
];
export const Magnet: React.FC<Common & { color?: string }> = ({ color = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const b = burst(frame, c.at, 10);
  const R = 0.12;
  return (
    <Pop {...c}>
      <Block size={[0.34, 0.04, 0.22]} color={DARK} position={[-0.05, 0.02, 0]} ink={0.012} />
      <Block size={[0.06, 0.2, 0.06]} color="#4a5068" position={[-0.12, 0.12, 0]} ink={0.008} />
      {/* built opening up, then turned so the open end faces +x */}
      <group position={[0, 0.32, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <Ring r={R} tube={0.05} arc={Math.PI} color={color} rotation={[0, 0, Math.PI]} />
        {[1, -1].map((s) => (
          <group key={s}>
            <Cyl r={0.05} h={0.16} color={color} position={[s * R, 0.08, 0]} ink={0.012} />
            <Cyl r={0.052} h={0.06} color="#c9ccd4" position={[s * R, 0.19, 0]} ink={0.012} />
          </group>
        ))}
      </group>
      {STEEL.map((p, i) => {
        const u = span(frame, before(c.at, 14 - i * 2), before(c.at, 4 - i * 2), easeIn);
        const x = p.from[0] + (p.to[0] - p.from[0]) * u;
        const y = p.from[1] + (p.to[1] - p.from[1]) * u + Math.sin(u * Math.PI) * 0.08;
        const z = p.from[2] + (p.to[2] - p.from[2]) * u;
        return <Ball key={i} r={0.045} color="#9aa0ad" position={[x, y, z]} ink={0.008} />;
      })}
      <Sparks b={b} n={5} r={0.1} len={0.1} c={[0.24, 0.32]} from={-1.1} to={1.1} />
    </Pop>
  );
};

// ---- Hammer: winds up and strikes, driving the nail home on `at` ----
export const Hammer: React.FC<Common & { color?: string }> = ({ color = "#9a6a3e", ...c }) => {
  const frame = useCurrentFrame();
  const wind = span(frame, before(c.at, 14), before(c.at, 5), easeInOut);
  const strike = span(frame, before(c.at, 4), c.at, easeIn);
  const b = burst(frame, c.at, 8);
  const L = 0.42;
  // hinged at the hand: 0 = flat on the nail, negative = raised
  const angle = -0.3 * (1 - wind) - 1.1 * wind * (1 - strike) - 0.15 * Math.sin(Math.PI * (1 - b)) * (b > 0 ? 1 : 0);
  const sink = strike;
  const nailX = -0.05;
  const top = 0.14;
  const stick = 0.1 - sink * 0.08;
  return (
    <Pop {...c}>
      <Block size={[0.5, top, 0.3]} color="#d9a066" position={[0, top / 2, 0]} ink={0.012} />
      <Cyl r={0.012} h={stick} color="#9aa0ad" position={[nailX, top + stick / 2, 0]} ink={0.006} />
      <Cyl r={0.03} h={0.014} color="#9aa0ad" position={[nailX, top + stick, 0]} ink={0.006} />
      <group position={[nailX + L, top + 0.02 + 0.11, 0]} rotation={[0, 0, angle]}>
        <Block size={[L, 0.045, 0.045]} color={color} position={[-L / 2, 0, 0]} ink={0.01} />
        <Block size={[0.12, 0.055, 0.055]} color={DARK} position={[-0.06, 0, 0]} ink={0.01} />
        <Block size={[0.09, 0.22, 0.1]} color="#6c7280" position={[-L, 0, 0]} ink={0.012} />
      </group>
      <Sparks b={b} n={5} r={0.08} len={0.12} c={[nailX, top + 0.02]} z={0.16} from={0.3} to={Math.PI - 0.3} />
    </Pop>
  );
};
