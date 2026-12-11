import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";
import { easeInOut } from "../timeline";
import { Common, GOLD, Pop } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { span } from "./Signals";

// Batch 6: the market and daydreams. Same contract as every prop: `at` is the word's frame, the prop
// pops in, its own moment ends on `at` (or starts on it, for steam and spills), then it holds.
type V3 = [number, number, number];
const before = (at: number | undefined, n: number) => (at === undefined ? undefined : at - n);

// ---- ThoughtBubble: three trail puffs pop one after another, the cloud blooms on `at`; children sit inside ----
// Put it above-left or above-right of a head; `flip` sends the trail down to the right instead of the left.
export const ThoughtBubble: React.FC<Common & { flip?: boolean; color?: string; children?: React.ReactNode }> = ({ flip = false, color = "#ffffff", children, ...c }) => {
  const frame = useCurrentFrame();
  const at = c.at;
  const dir = flip ? 1 : -1;
  const puff = (k: number) => (at === undefined ? 1 : span(frame, at - 14 + k * 4, at - 10 + k * 4));
  const cloud = span(frame, before(at, 4), at);
  const bob = Math.sin(frame / 9) * 0.03;
  return (
    <group position={c.position} rotation={c.rotation} scale={c.scale ?? 1}>
      {[0, 1, 2].map((k) => {
        const s = puff(k);
        return s <= 0.01 ? null : <Ball key={k} r={(0.05 + k * 0.035) * s} color={color} position={[dir * (0.75 - k * 0.22), -0.95 + k * 0.24, 0]} ink={0.012} />;
      })}
      {cloud > 0.01 && (
        <group position={[0, bob, 0]} scale={cloud}>
          {/* glow disc */}
          <Cyl r={1.0} h={0.01} color="#fff6c9" position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]} seg={36} ink={0} />
          <Ball r={0.42} color={color} position={[0, 0, -0.1]} scale={[1.55, 1, 0.45]} ink={0.02} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <Ball key={i} r={0.24} color={color} position={[Math.cos(a) * 0.58, Math.sin(a) * 0.36, -0.12]} scale={[1, 1, 0.45]} ink={0.02} />;
          })}
          <group position={[0, 0, 0.1]}>{children}</group>
        </group>
      )}
    </group>
  );
};

// ---- FoodBowl: rice and curry on a plate; steam curls rise from `at` ----
export const FoodBowl: React.FC<Common & { curry?: string }> = ({ curry = "#e88a2a", ...c }) => {
  const frame = useCurrentFrame();
  const t = c.at === undefined ? frame : frame - c.at;
  const b = burst(frame, c.at, 12);
  return (
    <Pop {...c}>
      <Cyl r={0.36} rTop={0.4} h={0.05} color="#fbf7ee" position={[0, 0.025, 0]} seg={32} />
      <Ring r={0.33} tube={0.014} color={CLOTH.blue} position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.16} rTop={0.26} h={0.16} color="#c0453a" position={[0, 0.13, 0]} seg={28} />
      <Cyl r={0.24} h={0.02} color={curry} position={[0, 0.21, 0]} seg={28} ink={0} />
      {[0, 1, 2].map((i) => (
        <Ball key={i} r={0.045} color={i === 1 ? "#4cbf7a" : "#c45a2a"} position={[-0.08 + i * 0.08, 0.225, (i - 1) * 0.04]} ink={0.004} />
      ))}
      {/* rice mound */}
      <Ball r={0.13} color="#fffaf0" position={[0.2, 0.1, 0.16]} scale={[1.2, 0.7, 1]} ink={0.012} />
      {/* steam: three wavy puffs that rise and fade */}
      {t >= 0 &&
        [0, 1, 2].map((i) => {
          const life = ((t + i * 10) % 30) / 30;
          return <Ball key={`s${i}`} r={0.06 * (1 - life * 0.5)} color="#ffffff" position={[(i - 1) * 0.1 + Math.sin(life * 6 + i) * 0.04, 0.3 + life * 0.45, 0]} ink={0} />;
        })}
      {b > 0 && <Cyl r={0.5 + (1 - b) * 0.2} h={0.01} color="#fff6c9" position={[0, 0.12, -0.3]} rotation={[Math.PI / 2, 0, 0]} seg={32} ink={0} />}
    </Pop>
  );
};

// ---- Shirt: a kurta on a hanger swings in and settles on `at` ----
export const Shirt: React.FC<Common & { color?: string; trim?: string }> = ({ color = CLOTH.teal, trim = GOLD, ...c }) => {
  const frame = useCurrentFrame();
  const settle = span(frame, before(c.at, 10), (c.at ?? 0) + 14);
  const swing = c.at === undefined ? 0 : Math.sin(settle * Math.PI * 3) * (1 - settle) * 0.35;
  return (
    <Pop {...c}>
      <group position={[0, 1.0, 0]} rotation={[0, 0, swing]}>
        {/* hook + hanger */}
        <Ring r={0.06} tube={0.012} arc={Math.PI * 1.3} color="#9aa0aa" position={[0, 0.08, 0]} />
        <Cyl r={0.012} h={0.62} color="#8a5a34" position={[0, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} ink={0.004} />
        {/* body */}
        <Block size={[0.5, 0.72, 0.06]} color={color} position={[0, -0.42, 0]} />
        {/* sleeves */}
        <Block size={[0.2, 0.36, 0.05]} color={color} position={[-0.3, -0.2, 0]} rotation={[0, 0, 0.5]} />
        <Block size={[0.2, 0.36, 0.05]} color={color} position={[0.3, -0.2, 0]} rotation={[0, 0, -0.5]} />
        {/* collar placket + trim */}
        <Block size={[0.06, 0.3, 0.02]} color={trim} position={[0, -0.2, 0.04]} ink={0.004} />
        <Block size={[0.5, 0.05, 0.02]} color={trim} position={[0, -0.76, 0.04]} ink={0.004} />
        {[0, 1, 2].map((i) => (
          <Ball key={i} r={0.016} color="#fbf7ee" position={[0, -0.1 - i * 0.09, 0.055]} ink={0} />
        ))}
      </group>
    </Pop>
  );
};

// ---- Basket: a wicker basket; the produce pops in one by one, the last landing on `at` ----
export const Basket: React.FC<Common & { fill?: string[] }> = ({ fill = [CLOTH.red, "#f28c28", "#4cbf7a", "#f2c14e", CLOTH.violet, CLOTH.red, "#4cbf7a"], ...c }) => {
  const frame = useCurrentFrame();
  const b = burst(frame, c.at, 12);
  const spots: V3[] = [
    [-0.16, 0.36, 0.05], [0, 0.38, 0.1], [0.16, 0.36, 0.04], [-0.08, 0.42, -0.08], [0.09, 0.44, -0.06], [0, 0.5, 0], [-0.2, 0.4, -0.12],
  ];
  return (
    <Pop {...c}>
      <Cyl r={0.26} rTop={0.34} h={0.32} color="#c99a5a" position={[0, 0.16, 0]} seg={20} />
      {[0.07, 0.16, 0.25].map((y) => (
        <Ring key={y} r={0.27 + y * 0.25} tube={0.012} color="#9c6b35" position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
      <Ring r={0.34} tube={0.025} color="#8a5a34" position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {/* handle */}
      <Ring r={0.3} tube={0.025} arc={Math.PI} color="#8a5a34" position={[0, 0.32, 0]} />
      {fill.map((col, i) => {
        const s = c.at === undefined ? 1 : span(frame, c.at - 14 + i * 2, c.at - 8 + i * 2, easeInOut);
        return s <= 0.01 ? null : <Ball key={i} r={0.1 * s} color={col} position={[spots[i % spots.length][0], spots[i % spots.length][1] + (1 - s) * 0.3, spots[i % spots.length][2]]} ink={0.008} />;
      })}
      {b > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + hash(i);
          const d = 0.45 + (1 - b) * 0.25;
          return <Ball key={`k${i}`} r={0.035 * b} color="#fff6c9" position={[Math.cos(a) * d, 0.45 + Math.sin(a) * d * 0.6, 0.1]} ink={0} />;
        })}
    </Pop>
  );
};
