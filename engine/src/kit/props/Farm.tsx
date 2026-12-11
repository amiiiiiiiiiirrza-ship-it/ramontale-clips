import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";
import { easeInOut } from "../timeline";
import { Common, GOLD, GOLD_DARK, Pop } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { span } from "./Signals";

// Batch 5: the farm. Same contract as every prop: `at` is the word's frame, the prop pops in,
// its own moment ends on `at` (or starts on it, for things that pour or spill), then it holds.
type V3 = [number, number, number];

const before = (at: number | undefined, n: number) => (at === undefined ? undefined : at - n);
const SOIL = "#7c5233";
const STEM = "#2f9a63";
const LEAF = "#4cbf7a";

// Four-point sparkle ring, scaled by a burst value.
const Sparkles: React.FC<{ b: number; r?: number; color?: string; y?: number }> = ({ b, r = 0.3, color = "#fff6c9", y = 0 }) =>
  b <= 0 ? null : (
    <group position={[0, y, 0.05]}>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const d = r + (1 - b) * 0.25;
        return <Ball key={i} r={0.035 * b} color={color} position={[Math.cos(a) * d, Math.sin(a) * d, 0]} ink={0} />;
      })}
    </group>
  );

// ---- GoldCoin: spins in edge-on, lands facing the camera on `at`, glints ----
export const GoldCoin: React.FC<Common & { mark?: string }> = ({ mark = "★", ...c }) => {
  const frame = useCurrentFrame();
  const spin = span(frame, before(c.at, 14), c.at, easeInOut);
  const b = burst(frame, c.at, 12);
  const R = 0.22;
  return (
    <Pop {...c}>
      <group position={[0, R + 0.02, 0]} rotation={[0, (1 - spin) * Math.PI * 4, 0]}>
        <Cyl r={R} h={0.04} color={GOLD} rotation={[Math.PI / 2, 0, 0]} seg={36} ink={0.012} />
        <Ring r={R * 0.78} tube={0.012} color={GOLD_DARK} position={[0, 0, 0.022]} />
        <Ring r={R * 0.78} tube={0.012} color={GOLD_DARK} position={[0, 0, -0.022]} />
        <Cyl r={R * 0.42} h={0.05} color="#f7d677" rotation={[Math.PI / 2, 0, 0]} seg={5} ink={0.008} />
        {mark && <Ball r={0.03} color="#fff3c4" position={[-R * 0.45, R * 0.45, 0.03]} ink={0} />}
      </group>
      <Sparkles b={b} r={0.3} y={R} />
    </Pop>
  );
};

// ---- SeedPouch: tied cloth sack; seeds spill out from `at` and fall to the ground ----
export const SeedPouch: React.FC<Common & { color?: string }> = ({ color = "#d9b98a", ...c }) => {
  const frame = useCurrentFrame();
  const tip = span(frame, before(c.at, 8), c.at, easeInOut);
  const t = c.at === undefined ? 0 : Math.max(0, frame - c.at);
  return (
    <Pop {...c}>
      <group position={[0, 0.2, 0]} rotation={[0, 0, -tip * 0.9]}>
        <Ball r={0.18} color={color} scale={[1, 1.05, 0.9]} />
        <Cyl r={0.06} rTop={0.09} h={0.08} color={color} position={[0, 0.2, 0]} ink={0.01} />
        <Ring r={0.07} tube={0.014} color={CLOTH.red} position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Block size={[0.12, 0.03, 0.01]} color={CLOTH.red} position={[0.06, 0.13, 0.08]} rotation={[0, 0, -0.6]} ink={0} />
      </group>
      {/* Seeds pour from the mouth for ~1 s after `at` */}
      {c.at !== undefined &&
        Array.from({ length: 10 }, (_, i) => {
          const life = t - i * 2.5;
          if (life < 0) return null;
          const fall = Math.min(1, life / 12);
          const x = 0.24 + (hash(i * 3) - 0.5) * 0.08 + fall * 0.05;
          const y = 0.34 - fall * 0.32;
          return <Ball key={i} r={0.022} color="#6b4630" position={[x, y, (hash(i * 7) - 0.5) * 0.12]} scale={[1, 0.7, 1]} ink={0.004} />;
        })}
    </Pop>
  );
};

// ---- Crop: sprout grows into the plant, its vegetable pops on `at` ----
export type CropKind = "tomato" | "carrot" | "cabbage" | "pumpkin";
const CropBody: React.FC<{ kind: CropKind; grow: number; ripe: number }> = ({ kind, grow, ripe }) => {
  if (kind === "tomato") {
    const h = 0.1 + grow * 0.45;
    return (
      <group>
        <Cyl r={0.012} h={h + 0.1} color="#9a7a55" position={[0.06, (h + 0.1) / 2, -0.03]} ink={0.004} />
        <Cyl r={0.016} h={h} color={STEM} position={[0, h / 2, 0]} ink={0.005} />
        {[0.35, 0.6, 0.85].map((f, i) => (
          <Ball key={i} r={0.09 * grow} color={LEAF} position={[(i % 2 ? -1 : 1) * 0.07, h * f, 0]} scale={[1.2, 0.6, 0.8]} ink={0.006} />
        ))}
        {[[-0.08, 0.45, 0.06], [0.09, 0.62, 0.05], [-0.02, 0.78, 0.08]].map(([x, f, z], i) => (
          <Ball key={`t${i}`} r={0.055 * ripe} color={CLOTH.red} position={[x, h * f, z]} ink={0.008} />
        ))}
      </group>
    );
  }
  if (kind === "carrot") {
    return (
      <group>
        <Cyl r={0.05 * ripe} rTop={0.005} h={0.14 * ripe} color="#f08a2c" position={[0, 0.03, 0]} rotation={[Math.PI, 0, 0]} ink={0.006} />
        {[-0.35, 0, 0.35].map((a, i) => (
          <Ball key={i} r={0.06} color={LEAF} position={[Math.sin(a) * 0.06 * grow, 0.06 + 0.12 * grow, 0]} scale={[0.35, 1.6 * grow + 0.1, 0.35]} rotation={[0, 0, -a]} ink={0.005} />
        ))}
      </group>
    );
  }
  if (kind === "cabbage") {
    const s = 0.35 + grow * 0.65;
    return (
      <group scale={s}>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2;
          return <Ball key={i} r={0.11} color="#8fd18a" position={[Math.cos(a) * 0.09, 0.07, Math.sin(a) * 0.09]} scale={[1, 0.55, 1]} rotation={[0, -a, 0.5]} ink={0.006} />;
        })}
        <Ball r={0.1 * (0.3 + ripe * 0.7)} color="#c7ecb0" position={[0, 0.12, 0]} ink={0.008} />
      </group>
    );
  }
  // pumpkin
  return (
    <group>
      <Cyl r={0.012} h={0.5 * grow} color={STEM} position={[-0.15, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} ink={0.004} />
      {[-0.3, 0.05].map((x, i) => (
        <Ball key={i} r={0.08 * grow} color={LEAF} position={[x, 0.05, i ? -0.06 : 0.05]} scale={[1.2, 0.4, 1]} ink={0.006} />
      ))}
      <group position={[0.05, 0.11 * ripe, 0.05]} scale={ripe}>
        <Ball r={0.13} color="#f28c28" scale={[1.25, 0.85, 1.1]} ink={0.01} />
        <Cyl r={0.018} h={0.07} color="#5c7a2a" position={[0, 0.13, 0]} ink={0.005} />
      </group>
    </group>
  );
};
export const Crop: React.FC<Common & { kind?: CropKind }> = ({ kind = "tomato", ...c }) => {
  const frame = useCurrentFrame();
  const grow = 0.15 + 0.85 * span(frame, before(c.at, 16), before(c.at, 4));
  const ripe = span(frame, before(c.at, 6), c.at);
  return (
    <Pop {...c}>
      <Ball r={0.12} color={SOIL} position={[0, 0, 0]} scale={[1, 0.25, 1]} ink={0} />
      <CropBody kind={kind} grow={grow} ripe={ripe} />
    </Pop>
  );
};

// ---- CropRow: `n` crops across x, each a few frames after the last; the last lands on `at` ----
export const CropRow: React.FC<Common & { kind?: CropKind; n?: number; gap?: number; stagger?: number }> = ({ kind = "tomato", n = 5, gap = 0.5, stagger = 3, at, position, rotation, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {Array.from({ length: n }, (_, i) => (
      <Crop key={i} kind={kind} at={at === undefined ? undefined : at - (n - 1 - i) * stagger} position={[(i - (n - 1) / 2) * gap, 0, 0]} />
    ))}
  </group>
);

// ---- FruitTree: trunk rises, canopy swells, fruit pops in on `at` ----
export const FruitTree: React.FC<Common & { fruit?: string }> = ({ fruit = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const grow = 0.2 + 0.8 * span(frame, before(c.at, 18), before(c.at, 6));
  const ripe = span(frame, before(c.at, 6), c.at);
  const b = burst(frame, c.at, 10);
  const H = 1.1 * grow;
  return (
    <Pop {...c}>
      <Cyl r={0.08} rTop={0.06} h={H} color="#6b4630" position={[0, H / 2, 0]} />
      <group position={[0, H, 0]} scale={grow}>
        <Ball r={0.5} color={CLOTH.green} position={[0, 0.25, 0]} />
        <Ball r={0.36} color="#3fa86a" position={[-0.38, 0.05, 0.05]} />
        <Ball r={0.36} color="#3fa86a" position={[0.4, 0.08, 0]} />
        {[[-0.25, 0.3, 0.42], [0.2, 0.05, 0.45], [0.42, 0.3, 0.3], [-0.05, 0.55, 0.35], [-0.5, 0.0, 0.3], [0.05, 0.2, 0.5]].map(([x, y, z], i) => (
          <Ball key={i} r={0.07 * ripe} color={fruit} position={[x, y, z]} ink={0.008} />
        ))}
        <Sparkles b={b} r={0.55} y={0.2} color="#fff6c9" />
      </group>
    </Pop>
  );
};

// ---- Hoe: raised, then chops down into the soil on `at`; clods jump ----
export const Hoe: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const swing = span(frame, before(c.at, 6), c.at, easeInOut);
  const b = burst(frame, c.at, 10);
  const lift = 1 - swing;
  return (
    <Pop {...c}>
      <group rotation={[0, 0, 0.35 + lift * 1.0]}>
        <Cyl r={0.022} h={1.1} color="#b07a45" position={[0, 0.55, 0]} ink={0.008} />
        <Block size={[0.2, 0.05, 0.14]} color="#8a8f99" position={[-0.08, 0.04, 0]} rotation={[0, 0, 0.2]} ink={0.008} />
      </group>
      {b > 0 &&
        Array.from({ length: 5 }, (_, i) => {
          const a = Math.PI * (0.2 + 0.15 * i);
          const d = (1 - b) * 0.25;
          return <Ball key={i} r={0.03 * b + 0.01} color={SOIL} position={[-0.15 + Math.cos(a) * d, 0.03 + Math.sin(a) * d * 0.9 - (1 - b) * (1 - b) * 0.1, 0.05]} ink={0} />;
        })}
    </Pop>
  );
};

// ---- WateringCan: tips forward to pour on `at`, water drops fall for ~1 s ----
export const WateringCan: React.FC<Common & { color?: string }> = ({ color = CLOTH.blue, ...c }) => {
  const frame = useCurrentFrame();
  const tilt = span(frame, before(c.at, 8), c.at, easeInOut);
  const t = c.at === undefined ? -1 : frame - c.at;
  const pouring = t >= 0 && t < 36;
  return (
    <Pop {...c}>
      <group position={[0, 0.2, 0]} rotation={[0, 0, -tilt * 0.6]}>
        <Cyl r={0.17} rTop={0.15} h={0.3} color={color} seg={28} />
        <Cyl r={0.025} rTop={0.035} h={0.36} color={color} position={[0.24, 0.05, 0]} rotation={[0, 0, -1.0]} ink={0.008} />
        <Cyl r={0.055} h={0.03} color={color} position={[0.4, 0.15, 0]} rotation={[0, 0, -1.0]} ink={0.006} />
        <Ring r={0.11} tube={0.018} arc={Math.PI} color={color} position={[-0.05, 0.15, 0]} rotation={[0, 0, 0.3]} />
      </group>
      {pouring &&
        Array.from({ length: 8 }, (_, i) => {
          const life = ((t + i * 4) % 14) / 14;
          const x = 0.46 + (hash(i * 5) - 0.5) * 0.08;
          return <Ball key={i} r={0.022} color="#7cc8ff" position={[x + life * 0.04, 0.18 - life * 0.38, (hash(i * 9) - 0.5) * 0.1]} scale={[0.8, 1.3, 0.8]} ink={0} />;
        })}
    </Pop>
  );
};

// ---- DigSpot: a hole with a soil heap beside it; clods fly out on `at` ----
export const DigSpot: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const heap = span(frame, before(c.at, 10), c.at);
  const b = burst(frame, c.at, 12);
  return (
    <Pop {...c}>
      <Cyl r={0.28} h={0.02} color="#3d2818" position={[0, 0.005, 0]} seg={28} ink={0} />
      <Ring r={0.28} tube={0.035} color={SOIL} position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} ink={0} />
      <Ball r={0.22} color="#8f6340" position={[0.45, 0, -0.05]} scale={[1.2, 0.35 + heap * 0.35, 1]} ink={0.006} />
      {b > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const a = Math.PI * (0.15 + 0.13 * i);
          const d = (1 - b) * 0.4;
          return <Ball key={i} r={0.035} color={SOIL} position={[Math.cos(a) * d * 1.2, 0.05 + Math.sin(a) * d - (1 - b) * (1 - b) * 0.2, 0.05]} ink={0} />;
        })}
    </Pop>
  );
};
