import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl } from "../shapes";
import { CLOTH, INK } from "../theme";
import { easeOut } from "../timeline";
import { Label } from "./NumberObjects";

// Batch 1 of the general props: the things explainer shorts reach for most.
// Sizes are real-world against an adult (~1.9 tall), so a phone fits a hand and a laptop fits a desk.
// Every prop takes an optional `at`: it pops in on that frame (a new picture every ~1.1 s).
// Props with a moment of their own (bulb lights, phone wakes, coins stack) also play it ending on `at`.
type V3 = [number, number, number];
export type Common = { at?: number; position?: V3; rotation?: V3; scale?: number };

export const DARK = "#2f3445";
export const GOLD = "#f2c14e";
export const GOLD_DARK = "#c9962e";
export const PAPER = "#fbf7ee";
const POP = 6; // frames a prop takes to pop in

// 0 → 1.1 → 1 over POP frames, landing on `at`. Without `at` the prop is simply there.
const popScale = (frame: number, at?: number) => {
  if (at === undefined) return 1;
  return interpolate(frame, [at - POP, at - 2, at], [0, 1.1, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

// 0 → 1 over `dur` frames ending on `at` — for a prop's own moment.
export const moment = (frame: number, at: number | undefined, dur = 8) =>
  at === undefined ? 1 : interpolate(frame, [at - dur, at], [0, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Pop: React.FC<Common & { children: React.ReactNode }> = ({ at, position, rotation, scale = 1, children }) => {
  const frame = useCurrentFrame();
  const s = scale * popScale(frame, at);
  if (s <= 0.001) return null;
  return (
    <group position={position} rotation={rotation} scale={s}>
      {children}
    </group>
  );
};

// ---- Phone: screen wakes from dark to a bright app on `at` ----
export const Phone: React.FC<Common & { screen?: string; text?: string }> = ({ screen = CLOTH.blue, text = "", ...c }) => {
  const frame = useCurrentFrame();
  const lit = moment(frame, c.at, 4);
  return (
    <Pop {...c}>
      <Block size={[0.3, 0.6, 0.04]} color={DARK} position={[0, 0.3, 0]} ink={0.012} />
      <Block size={[0.26, 0.52, 0.005]} color={lit > 0.5 ? screen : "#11131a"} position={[0, 0.31, 0.022]} ink={0} />
      {lit > 0.5 && (
        <>
          {/* Three app rows and a header bar */}
          <Block size={[0.26, 0.07, 0.004]} color="#ffffff" position={[0, 0.52, 0.026]} ink={0} />
          {[0.38, 0.26, 0.14].map((y) => (
            <Block key={y} size={[0.2, 0.07, 0.004]} color="#ffffff" position={[0, y, 0.026]} ink={0} />
          ))}
          {text && <Label text={text} w={0.24} h={0.06} position={[0, 0.52, 0.03]} color={INK} />}
        </>
      )}
      <Cyl r={0.012} h={0.004} color="#11131a" rotation={[Math.PI / 2, 0, 0]} position={[0, 0.585, 0.022]} ink={0} />
    </Pop>
  );
};

// ---- Laptop: the lid swings open, ending on `at` ----
export const Laptop: React.FC<Common & { screen?: string; text?: string }> = ({ screen = "#dff1ff", text = "", ...c }) => {
  const frame = useCurrentFrame();
  const open = c.at === undefined ? 1 : interpolate(frame, [c.at - 8, c.at], [0, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      {/* Base with keyboard and trackpad */}
      <Block size={[0.9, 0.04, 0.6]} color={CLOTH.grey} position={[0, 0.02, 0]} ink={0.012} />
      <Block size={[0.76, 0.006, 0.28]} color={DARK} position={[0, 0.043, -0.06]} ink={0} />
      <Block size={[0.26, 0.006, 0.14]} color="#a5aab3" position={[0, 0.043, 0.19]} ink={0} />
      {/* Lid hinges on the back edge: flat and closed → upright, tilted back 0.25 rad */}
      <group position={[0, 0.04, -0.3]} rotation={[open * 0.25 - (1 - open) * (Math.PI / 2), 0, 0]}>
        <Block size={[0.9, 0.58, 0.03]} color={CLOTH.grey} position={[0, 0.29, 0]} ink={0.012} />
        <Block size={[0.82, 0.5, 0.005]} color={screen} position={[0, 0.3, 0.017]} ink={0} />
        {text && <Label text={text} w={0.7} h={0.16} position={[0, 0.32, 0.022]} />}
        <Ball r={0.035} color="#ffffff" position={[0, 0.3, -0.017]} scale={[1, 1, 0.2]} ink={0} />
      </group>
    </Pop>
  );
};

// ---- Coin stack: coins drop in one by one, the last landing on `at` ----
export const CoinStack: React.FC<Common & { coins?: number }> = ({ coins = 6, ...c }) => {
  const frame = useCurrentFrame();
  const H = 0.05;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - coins * 3}>
      {Array.from({ length: coins }, (_, i) => {
        const land = c.at === undefined ? -Infinity : c.at - (coins - 1 - i) * 3;
        const drop = interpolate(frame, [land - 4, land], [0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (frame < land - 4) return null;
        return (
          <group key={i} position={[Math.sin(i * 2.3) * 0.012, H / 2 + i * H + drop, 0]} rotation={[0, i * 0.7, 0]}>
            <Cyl r={0.16} h={H * 0.92} color={GOLD} seg={28} ink={0.01} />
            <Cyl r={0.12} h={H * 0.94} color={GOLD_DARK} seg={28} ink={0} />
          </group>
        );
      })}
    </Pop>
  );
};

// ---- Money bag: tied sack with a $ on the front; it thumps down on `at` ----
export const MoneyBag: React.FC<Common & { symbol?: string }> = ({ symbol = "$", ...c }) => {
  const frame = useCurrentFrame();
  const squash = c.at === undefined ? 0 : Math.max(0, 1 - Math.abs(frame - c.at) / 4) * 0.12;
  return (
    <Pop {...c}>
      <group scale={[1 + squash, 1 - squash, 1 + squash]}>
        <Ball r={0.36} color="#c8a26b" position={[0, 0.34, 0]} scale={[1, 0.95, 0.9]} />
        <Cyl r={0.09} rTop={0.13} h={0.14} color="#c8a26b" position={[0, 0.72, 0]} />
        <Cyl r={0.1} h={0.05} color={CLOTH.red} position={[0, 0.66, 0]} ink={0.012} />
        {/* Flared neck: four little tufts */}
        {[0, 1, 2, 3].map((i) => (
          <Ball key={i} r={0.06} color="#c8a26b" position={[Math.cos(i * 1.57) * 0.09, 0.8, Math.sin(i * 1.57) * 0.09]} ink={0.012} />
        ))}
        <Label text={symbol} w={0.34} h={0.34} color="#2e7d4f" position={[0, 0.34, 0.33]} />
      </group>
    </Pop>
  );
};

// ---- Light bulb: switches on (glow + rays) on `at` ----
export const LightBulb: React.FC<Common & { lit?: boolean }> = ({ lit, ...c }) => {
  const frame = useCurrentFrame();
  const on = lit ?? (c.at === undefined ? true : frame >= c.at);
  const flash = c.at === undefined ? 0 : Math.max(0, 1 - (frame - c.at) / 8) * (frame >= c.at ? 1 : 0);
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 6}>
      <Ball r={0.22} color={on ? "#ffe14d" : "#e8eef2"} position={[0, 0.42, 0]} scale={[1, 1.1, 1]} />
      <Cyl r={0.09} rTop={0.16} h={0.12} color={on ? "#ffe14d" : "#e8eef2"} position={[0, 0.24, 0]} ink={0} />
      {/* Screw base */}
      {[0.16, 0.12, 0.08].map((y) => (
        <Cyl key={y} r={0.1} h={0.035} color="#a5aab3" position={[0, y, 0]} ink={0.008} />
      ))}
      <Cyl r={0.05} rTop={0.08} h={0.05} color={DARK} position={[0, 0.04, 0]} ink={0.008} />
      {/* Filament */}
      <Block size={[0.12, 0.015, 0.015]} color={on ? CLOTH.red : "#8a8f98"} position={[0, 0.42, 0.2]} ink={0} />
      {on && (
        <>
          <mesh position={[0, 0.44, -0.05]}>
            <circleGeometry args={[0.42 + flash * 0.15, 40]} />
            <meshBasicMaterial color="#fff0a0" transparent opacity={0.6 + flash * 0.3} depthWrite={false} toneMapped={false} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const r = 0.36 + flash * 0.08;
            return <Block key={i} size={[0.03, 0.12, 0.01]} color={CLOTH.amber} position={[Math.cos(a) * r, 0.44 + Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]} ink={0.008} />;
          })}
        </>
      )}
    </Pop>
  );
};

// ---- Book: a closed hardback, or open flat with `open` ----
export const Book: React.FC<Common & { open?: boolean; cover?: string; title?: string }> = ({ open = false, cover = CLOTH.violet, title = "", ...c }) => (
  <Pop {...c}>
    {open ? (
      <>
        <Block size={[0.36, 0.03, 0.48]} color={cover} position={[-0.18, 0.015, 0]} rotation={[0, 0, 0.06]} ink={0.01} />
        <Block size={[0.36, 0.03, 0.48]} color={cover} position={[0.18, 0.015, 0]} rotation={[0, 0, -0.06]} ink={0.01} />
        <Block size={[0.33, 0.04, 0.44]} color={PAPER} position={[-0.17, 0.045, 0]} rotation={[0, 0, 0.08]} ink={0.006} />
        <Block size={[0.33, 0.04, 0.44]} color={PAPER} position={[0.17, 0.045, 0]} rotation={[0, 0, -0.08]} ink={0.006} />
        {[-0.12, -0.04, 0.04, 0.12].map((z) =>
          [-0.17, 0.17].map((x) => <Block key={`${x}${z}`} size={[0.22, 0.004, 0.015]} color="#b9b3a6" position={[x, 0.07, z]} ink={0} />),
        )}
      </>
    ) : (
      <>
        <Block size={[0.38, 0.5, 0.1]} color={cover} position={[0, 0.25, 0]} ink={0.012} />
        <Block size={[0.36, 0.47, 0.08]} color={PAPER} position={[0.015, 0.25, 0]} ink={0} />
        <Block size={[0.26, 0.04, 0.005]} color={GOLD} position={[0, 0.38, 0.053]} ink={0} />
        {title && <Label text={title} w={0.3} h={0.08} color="#ffffff" position={[0, 0.22, 0.056]} />}
      </>
    )}
  </Pop>
);

// ---- Coffee cup: mug with steam that rises and fades in a loop ----
export const CoffeeCup: React.FC<Common & { color?: string }> = ({ color = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  return (
    <Pop {...c}>
      <Cyl r={0.13} rTop={0.14} h={0.26} color={color} position={[0, 0.13, 0]} />
      <Cyl r={0.12} h={0.01} color="#5a3420" position={[0, 0.245, 0]} ink={0} />
      {/* Handle: a squashed ring from three blocks */}
      <Block size={[0.1, 0.035, 0.04]} color={color} position={[0.18, 0.2, 0]} ink={0.01} />
      <Block size={[0.035, 0.12, 0.04]} color={color} position={[0.225, 0.14, 0]} ink={0.01} />
      <Block size={[0.1, 0.035, 0.04]} color={color} position={[0.18, 0.08, 0]} ink={0.01} />
      {/* Steam puffs, each on its own 40-frame loop */}
      {[0, 1, 2].map((i) => {
        const t = ((frame + i * 13) % 40) / 40;
        return (
          <Ball
            key={i}
            r={0.045 + t * 0.03}
            color="#ffffff"
            position={[Math.sin(t * 6 + i) * 0.04 + (i - 1) * 0.04, 0.32 + t * 0.35, 0]}
            scale={[1, 1, 0.4]}
            ink={0}
          />
        );
      })}
    </Pop>
  );
};

// ---- Question sign: a big ? on a post (or "!" via `mark`); it wobbles on `at` ----
export const QuestionSign: React.FC<Common & { mark?: string; color?: string }> = ({ mark = "?", color = CLOTH.amber, ...c }) => {
  const frame = useCurrentFrame();
  const wob = c.at === undefined ? 0 : Math.max(0, 1 - Math.abs(frame - c.at) / 12) * Math.sin((frame - c.at) * 0.9) * 0.18;
  return (
    <Pop {...c}>
      <Block size={[0.06, 0.84, 0.04]} color="#8a5a34" position={[0, 0.42, -0.06]} />
      <group position={[0, 1.15, 0]} rotation={[0, 0, wob]}>
        <Cyl r={0.34} h={0.06} color={color} rotation={[Math.PI / 2, 0, 0]} seg={36} />
        <Label text={mark} w={0.5} h={0.5} color={INK} position={[0, -0.01, 0.035]} />
      </group>
    </Pop>
  );
};

// ---- Glass jar: a money jar whose coins (and folded notes) rise to `fill` on `at` ----
// fill 0..1 of the jar, from the level `from`. `drop` drops one coin in through the open top on `at`
// (the lid is left off). Glass is very faint so the coins read through it; rim, base and lid carry the outline.
export const GlassJar: React.FC<Common & { fill?: number; from?: number; notes?: boolean; drop?: boolean; lid?: boolean }> = ({
  fill = 0.7,
  from = 0,
  notes = false,
  drop = false,
  lid = !drop,
  ...c
}) => {
  const frame = useCurrentFrame();
  const R = 0.24;
  const H = 0.58;
  const inner = H - 0.06;
  const level = (from + (fill - from) * moment(frame, c.at, 10)) * inner;
  const COIN = 0.045;
  const layers = Math.floor(level / COIN);
  const fall = drop && c.at !== undefined ? interpolate(frame, [c.at - 7, c.at], [H + 0.45, Math.max(level, 0.02) + 0.025], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : null;
  return (
    <Pop {...c}>
      {/* Coins: a pile filling the jar, an edge line per layer so it reads as coins, not liquid */}
      {level > 0.005 && <Cyl r={R - 0.035} h={level} color={GOLD} position={[0, 0.035 + level / 2, 0]} seg={28} ink={0} />}
      {Array.from({ length: layers }, (_, i) => (
        <Cyl key={i} r={R - 0.033} h={0.006} color={GOLD_DARK} position={[0, 0.035 + (i + 1) * COIN, 0]} seg={28} ink={0} />
      ))}
      {level > 0.06 &&
        [-0.08, 0.06].map((x, i) => (
          <Cyl key={x} r={0.07} h={0.02} color={GOLD} position={[x, 0.045 + level, 0.04 - i * 0.06]} rotation={[0.35, 0, i ? -0.3 : 0.25]} seg={20} ink={0.008} />
        ))}
      {notes &&
        level > 0.1 &&
        [-0.07, 0.07].map((x, i) => (
          <Block key={x} size={[0.16, 0.12, 0.012]} color="#7cc47a" position={[x, 0.06 + level, 0.02]} rotation={[-0.15, 0, i ? -0.35 : 0.35]} ink={0.008} />
        ))}
      {/* The falling coin, side-on so it reads */}
      {fall !== null && frame >= (c.at ?? 0) - 7 && (
        <Cyl r={0.075} h={0.022} color={GOLD} position={[0.02, fall + 0.035, 0.02]} rotation={[frame < (c.at ?? 0) ? Math.PI / 2 - 0.2 : 0.2, 0, 0.15]} seg={20} ink={0.01} />
      )}
      {/* Glass wall: very faint, no depth write so the coins show */}
      <mesh position={[0, H / 2, 0]}>
        <cylinderGeometry args={[R, R, H, 32, 1, true]} />
        <meshBasicMaterial color="#dff3fb" transparent opacity={0.18} depthWrite={false} side={2} />
      </mesh>
      {/* Highlight strip */}
      <Block size={[0.035, H * 0.7, 0.004]} color="#ffffff" position={[-R * 0.62, H * 0.5, R * 0.79]} rotation={[0, -0.65, 0]} ink={0} />
      {/* Base and neck rim */}
      <Cyl r={R} h={0.035} color="#bfe2ee" position={[0, 0.0175, 0]} seg={32} ink={0.01} />
      <Cyl r={R - 0.02} h={0.05} color="#bfe2ee" position={[0, H + 0.02, 0]} seg={32} ink={0.01} />
      {lid && <Cyl r={R - 0.005} h={0.07} color={GOLD_DARK} position={[0, H + 0.08, 0]} seg={32} ink={0.012} />}
    </Pop>
  );
};
