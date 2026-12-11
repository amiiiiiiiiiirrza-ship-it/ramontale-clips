import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash, Inked } from "../shapes";
import { CLOTH } from "../theme";
import { easeInOut, easeOut } from "../timeline";
import { Common, DARK, GOLD, GOLD_DARK, PAPER, Pop } from "./Everyday";
import { burst, Ring } from "./Ideas";
import { Label } from "./NumberObjects";

// Batch 3 of the general props: messages, time and status — waiting, mail, surprises,
// announcing, alerts, right/wrong, charge level, writing things down. Same contract:
// `at` is the word's frame, the prop pops in and its own moment ends on it, then it holds.
type V3 = [number, number, number];

// 0 → 1 between two frames, clamped; 1 when there is no `at`.
export const span = (frame: number, from: number | undefined, to: number | undefined, easing = easeOut) =>
  from === undefined || to === undefined ? 1 : interpolate(frame, [from, to], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Flat stroke from p to q in the xy plane, drawn up to fraction t.
export const Stroke: React.FC<{ p: [number, number]; q: [number, number]; t: number; w: number; color: string; z?: number; ink?: number }> = ({ p, q, t, w, color, z = 0, ink = 0 }) => {
  if (t <= 0.02) return null;
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) * t;
  return <Block size={[len + w * 0.6, w, 0.02]} color={color} position={[p[0] + (dx * t) / 2, p[1] + (dy * t) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]} ink={ink} />;
};

// See-through glass: unlit and pale so the sand inside always shows.
const Glass: React.FC<{ r: number; rTop: number; h: number; position: V3 }> = ({ r, rTop, h, position }) => (
  <mesh position={position}>
    <cylinderGeometry args={[rTop, r, h, 28, 1, true]} />
    <meshBasicMaterial color="#dff1ff" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

// ---- Hourglass: flips over, landing on `at`; then the sand runs down for four seconds ----
export const Hourglass: React.FC<Common & { sand?: string }> = ({ sand = CLOTH.amber, ...c }) => {
  const frame = useCurrentFrame();
  const flip = span(frame, c.at === undefined ? undefined : c.at - 8, c.at, easeInOut);
  const flipped = c.at === undefined || frame >= c.at;
  const f = c.at === undefined ? 0.35 : Math.min(1, Math.max(0, (frame - c.at) / 120));
  const L = 0.9 * (1 - f); // sand left in the top bulb
  const pile = 0.04 + 0.16 * f; // sand heaped in the bottom bulb
  const wood = "#9a6a3e";
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      <group position={[0, 0.33, 0]} rotation={[0, 0, flipped ? 0 : flip * Math.PI]}>
        <group position={[0, -0.33, 0]}>
          <Cyl r={0.22} h={0.06} color={wood} position={[0, 0.03, 0]} seg={28} ink={0.012} />
          <Cyl r={0.22} h={0.06} color={wood} position={[0, 0.63, 0]} seg={28} ink={0.012} />
          {[0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
            return <Cyl key={i} r={0.016} h={0.54} color={wood} position={[Math.cos(a) * 0.19, 0.33, Math.sin(a) * 0.19]} ink={0.006} />;
          })}
          {/* Before the flip the sand sits in the bottom bulb and turns with the glass */}
          {!flipped && <Cyl r={0.15} rTop={0.065} h={0.2} color={sand} position={[0, 0.16, 0]} seg={28} ink={0.006} />}
          <Glass r={0.17} rTop={0.03} h={0.27} position={[0, 0.195, 0]} />
          <Glass r={0.03} rTop={0.17} h={0.27} position={[0, 0.465, 0]} />
        </group>
      </group>
      {flipped && (
        <>
          {L > 0.03 && <Cyl r={0.026} rTop={(0.03 + 0.14 * L) * 0.88} h={0.27 * L} color={sand} position={[0, 0.33 + 0.135 * L, 0]} seg={28} ink={0.006} />}
          <Cyl r={0.15} rTop={0.02} h={pile} color={sand} position={[0, 0.06 + pile / 2, 0]} seg={28} ink={0.006} />
          {f < 1 && <Cyl r={0.009} h={0.27 - pile} color={sand} position={[0, 0.06 + pile + (0.27 - pile) / 2, 0]} ink={0} />}
        </>
      )}
    </Pop>
  );
};

// ---- Envelope: flap swings open, then the letter rises out, landing on `at` ----
export const Envelope: React.FC<Common & { text?: string; color?: string }> = ({ text = "HI!", color = "#f4e0ae", ...c }) => {
  const frame = useCurrentFrame();
  const open = span(frame, c.at === undefined ? undefined : c.at - 12, c.at === undefined ? undefined : c.at - 6);
  const rise = span(frame, c.at === undefined ? undefined : c.at - 6, c.at);
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0);
    s.lineTo(0.3, 0);
    s.lineTo(0, -0.22);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
  }, []);
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 12}>
      {/* Letter, inside the envelope and rising out of its top */}
      <group position={[0, 0.2 + rise * 0.22, 0]}>
        <Block size={[0.5, 0.34, 0.01]} color={PAPER} ink={0.008} />
        {text && <Label text={text} w={0.3} h={0.12} color={CLOTH.violet} position={[0, 0.07, 0.006]} />}
        {[-0.05, -0.1].map((y) => (
          <Block key={y} size={[0.32, 0.018, 0.004]} color="#c9c3d6" position={[0, y, 0.007]} ink={0} />
        ))}
      </group>
      {/* Front and back panels, so the letter is hidden until it rises */}
      <Block size={[0.6, 0.4, 0.012]} color={color} position={[0, 0.2, 0.016]} ink={0.012} />
      <Block size={[0.6, 0.4, 0.012]} color={color} position={[0, 0.2, -0.016]} ink={0.012} />
      <Stroke p={[-0.29, 0.39]} q={[0, 0.2]} t={1} w={0.012} color="#c9a865" z={0.023} />
      <Stroke p={[0.29, 0.39]} q={[0, 0.2]} t={1} w={0.012} color="#c9a865" z={0.023} />
      {/* Flap hinged on the top edge: folded down over the front, swings back to open */}
      <group position={[0, 0.4, 0.024]} rotation={[-open * Math.PI * 1.15, 0, 0]}>
        <Inked geometry={flap} color="#e8cf8f" ink={0.01} />
        <Cyl r={0.05} h={0.02} color={CLOTH.red} position={[0, -0.17, 0.012]} rotation={[Math.PI / 2, 0, 0]} ink={0.008} />
      </group>
    </Pop>
  );
};

// ---- GiftBox: lid pops off on `at` with a burst of confetti ----
export const GiftBox: React.FC<Common & { color?: string; ribbon?: string }> = ({ color = CLOTH.violet, ribbon = GOLD, ...c }) => {
  const frame = useCurrentFrame();
  const lift = span(frame, c.at === undefined ? undefined : c.at - 5, c.at);
  const b = burst(frame, c.at, 14);
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      <Block size={[0.44, 0.4, 0.44]} color={color} position={[0, 0.2, 0]} ink={0.014} />
      <Block size={[0.08, 0.402, 0.446]} color={ribbon} position={[0, 0.2, 0]} ink={0} />
      <Block size={[0.446, 0.402, 0.08]} color={ribbon} position={[0, 0.2, 0]} ink={0} />
      <group position={[lift * 0.16, 0.45 + lift * 0.32, 0]} rotation={[0, 0, -lift * 0.55]}>
        <Block size={[0.5, 0.1, 0.5]} color={color} ink={0.014} />
        <Block size={[0.08, 0.102, 0.506]} color={ribbon} ink={0} />
        <Block size={[0.506, 0.102, 0.08]} color={ribbon} ink={0} />
        {/* Bow */}
        <Ball r={0.07} scale={[1.4, 0.8, 0.6]} color={ribbon} position={[-0.08, 0.09, 0]} ink={0.01} />
        <Ball r={0.07} scale={[1.4, 0.8, 0.6]} color={ribbon} position={[0.08, 0.09, 0]} ink={0.01} />
        <Ball r={0.035} color={GOLD_DARK} position={[0, 0.08, 0.02]} ink={0.008} />
      </group>
      {b > 0 &&
        Array.from({ length: 10 }, (_, i) => {
          const a = 0.35 + (i / 9) * (Math.PI - 0.7);
          const r = 0.18 + (1 - b) * 0.42;
          const cols = [CLOTH.amber, CLOTH.green, CLOTH.red, CLOTH.blue, "#ffcf1f"];
          return (
            <group key={i} position={[Math.cos(a) * r, 0.42 + Math.sin(a) * r * 1.1, 0.12]} rotation={[0, 0, hash(i) * 6 + (1 - b) * 4]} scale={0.4 + b * 0.6}>
              <Block size={[0.07, 0.035, 0.01]} color={cols[i % cols.length]} ink={0} />
            </group>
          );
        })}
    </Pop>
  );
};

// ---- Megaphone: three sound arcs burst out of the mouth, the last one on `at` ----
export const Megaphone: React.FC<Common & { color?: string }> = ({ color = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const kick = c.at === undefined ? 0 : burst(frame, c.at - 6, 6) * 0.06;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      <group position={[-0.04 - kick, 0.3, 0]} rotation={[0, 0, 0.15]}>
        <Cyl r={0.07} rTop={0.2} h={0.42} color={color} position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]} seg={28} ink={0.012} />
        <Ring r={0.2} tube={0.025} color={PAPER} position={[0.21, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        <Cyl r={0.17} h={0.01} color={DARK} position={[0.205, 0, 0]} rotation={[0, 0, -Math.PI / 2]} seg={28} ink={0} />
        <Cyl r={0.08} h={0.08} color={DARK} position={[-0.24, 0, 0]} rotation={[0, 0, -Math.PI / 2]} ink={0.01} />
        <Block size={[0.06, 0.2, 0.06]} color={DARK} position={[-0.08, -0.15, 0]} rotation={[0, 0, -0.25]} ink={0.01} />
        {[0, 1, 2].map((i) => {
          const s = c.at === undefined ? 1 : span(frame, c.at - 9 + i * 3, c.at - 6 + i * 3);
          if (s <= 0.01) return null;
          return <Ring key={i} r={(0.12 + i * 0.1) * (0.6 + 0.4 * s)} tube={0.022} arc={1.3} color={CLOTH.amber} position={[0.3, 0, 0]} rotation={[0, 0, -0.65]} ink={0.008} />;
        })}
      </group>
    </Pop>
  );
};

// ---- Bell: swings and settles, then a red badge with a number pops on `at` ----
export const Bell: React.FC<Common & { count?: string; color?: string }> = ({ count = "3", color = GOLD, ...c }) => {
  const frame = useCurrentFrame();
  const t = span(frame, c.at === undefined ? undefined : c.at - 14, c.at, (x) => x);
  const swing = c.at === undefined ? 0 : Math.sin(t * Math.PI * 4) * 0.45 * (1 - t);
  const badge = c.at === undefined ? 1 : interpolate(frame, [c.at - 4, c.at - 1, c.at], [0, 1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 14}>
      <group position={[0, 0.62, 0]} rotation={[0, 0, swing]}>
        <group position={[0, -0.62, 0]}>
          <Ball r={0.05} color={GOLD_DARK} position={[0, 0.6, 0]} ink={0.01} />
          <Ball r={0.13} scale={[1, 0.85, 1]} color={color} position={[0, 0.44, 0]} ink={0.012} />
          <Cyl r={0.25} rTop={0.13} h={0.3} color={color} position={[0, 0.25, 0]} seg={32} ink={0.012} />
          <Cyl r={0.28} h={0.05} color={GOLD_DARK} position={[0, 0.1, 0]} seg={32} ink={0.012} />
          <Ball r={0.06} color={GOLD_DARK} position={[0, 0.04, 0]} ink={0.01} />
        </group>
      </group>
      {badge > 0.01 && (
        <group position={[0.2, 0.52, 0.22]} scale={badge}>
          <Cyl r={0.1} h={0.03} color={CLOTH.red} rotation={[Math.PI / 2, 0, 0]} seg={28} ink={0.01} />
          <Label text={count} w={0.14} h={0.14} color="#ffffff" position={[0, 0, 0.017]} />
        </group>
      )}
    </Pop>
  );
};

// ---- CheckMark: a tick draws in on a green badge, landing on `at`; `wrong` makes a red X ----
export const CheckMark: React.FC<Common & { wrong?: boolean }> = ({ wrong = false, ...c }) => {
  const frame = useCurrentFrame();
  const s1 = span(frame, c.at === undefined ? undefined : c.at - 8, c.at === undefined ? undefined : c.at - 4, (x) => x);
  const s2 = span(frame, c.at === undefined ? undefined : c.at - 4, c.at, easeOut);
  const col = wrong ? CLOTH.red : CLOTH.green;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      <Block size={[0.3, 0.05, 0.16]} color={DARK} position={[0, 0.025, 0]} ink={0.01} />
      <Block size={[0.05, 0.14, 0.05]} color={DARK} position={[0, 0.12, 0]} ink={0.01} />
      <group position={[0, 0.48, 0]}>
        <Cyl r={0.3} h={0.06} color={col} rotation={[Math.PI / 2, 0, 0]} seg={40} ink={0.014} />
        {wrong ? (
          <>
            <Stroke p={[-0.13, 0.13]} q={[0.13, -0.13]} t={s1} w={0.07} color="#ffffff" z={0.035} />
            <Stroke p={[0.13, 0.13]} q={[-0.13, -0.13]} t={s2} w={0.07} color="#ffffff" z={0.035} />
          </>
        ) : (
          <>
            <Stroke p={[-0.14, 0.01]} q={[-0.04, -0.1]} t={s1} w={0.07} color="#ffffff" z={0.035} />
            <Stroke p={[-0.04, -0.1]} q={[0.16, 0.13]} t={s2} w={0.07} color="#ffffff" z={0.035} />
          </>
        )}
      </group>
    </Pop>
  );
};

// ---- Battery: bars fill one by one, the last one on `at`; colour goes red → amber → green ----
export const Battery: React.FC<Common & { level?: number }> = ({ level = 4, ...c }) => {
  const frame = useCurrentFrame();
  const shown = Array.from({ length: 4 }, (_, i) => (i >= level ? 0 : c.at === undefined ? 1 : span(frame, c.at - (level - 1 - i) * 4 - 3, c.at - (level - 1 - i) * 4)));
  const filled = shown.filter((s) => s > 0.5).length;
  const col = filled <= 1 ? CLOTH.red : filled === 2 ? CLOTH.amber : CLOTH.green;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - level * 4 - 2}>
      <Block size={[0.36, 0.6, 0.14]} color={DARK} position={[0, 0.3, 0]} ink={0.012} />
      <Block size={[0.14, 0.05, 0.08]} color={DARK} position={[0, 0.625, 0]} ink={0.01} />
      <Block size={[0.28, 0.52, 0.01]} color="#e9e4f5" position={[0, 0.3, 0.071]} ink={0} />
      {shown.map((s, i) =>
        s > 0.01 ? (
          <group key={i} position={[0, 0.115 + i * 0.123, 0.08]} scale={[1, s, 1]}>
            <Block size={[0.24, 0.1, 0.012]} color={col} ink={0} />
          </group>
        ) : null,
      )}
    </Pop>
  );
};

// ---- Clipboard: a pencil writes a line across the page, finishing on `at` ----
export const Clipboard: React.FC<Common & { title?: string }> = ({ title = "PLAN", ...c }) => {
  const frame = useCurrentFrame();
  const t = span(frame, c.at === undefined ? undefined : c.at - 14, c.at, (x) => x);
  const N = 16;
  const pt = (k: number): [number, number] => {
    const x = -0.14 + (k / N) * 0.28;
    return [x, -0.12 + Math.sin(k * 1.3) * 0.025];
  };
  const head = t * N;
  const k0 = Math.min(N - 1, Math.floor(head));
  const tip = (() => {
    const [ax, ay] = pt(k0);
    const [bx, by] = pt(k0 + 1);
    const u = head - k0;
    return [ax + (bx - ax) * u, ay + (by - ay) * u] as [number, number];
  })();
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 14}>
      <group position={[0, 0.34, 0]}>
        <Block size={[0.44, 0.6, 0.03]} color="#9a6a3e" ink={0.012} />
        <Block size={[0.38, 0.5, 0.008]} color={PAPER} position={[0, -0.02, 0.019]} ink={0} />
        <Block size={[0.16, 0.07, 0.04]} color="#b8bcc8" position={[0, 0.29, 0.02]} ink={0.008} />
        {title && <Label text={title} w={0.26} h={0.08} color={DARK} position={[0, 0.15, 0.024]} />}
        {[0.06, 0.0, -0.06].map((y) => (
          <Block key={y} size={[0.28, 0.016, 0.004]} color="#c9c3d6" position={[0, y, 0.024]} ink={0} />
        ))}
        {/* The written line, segment by segment */}
        {Array.from({ length: N }, (_, k) => (
          <Stroke key={k} p={pt(k)} q={pt(k + 1)} t={Math.min(1, Math.max(0, head - k))} w={0.018} color={CLOTH.blue} z={0.026} />
        ))}
        {/* Pencil, its tip on the end of the line */}
        <group position={[tip[0], tip[1], 0.03]} rotation={[0.5, 0, -0.45]}>
          <Cyl r={0.001} rTop={0.012} h={0.025} color={DARK} position={[0, 0.0125, 0]} ink={0} />
          <Cyl r={0.012} rTop={0.03} h={0.05} color="#e8c49a" position={[0, 0.05, 0]} ink={0.006} />
          <Cyl r={0.03} h={0.3} color={GOLD} position={[0, 0.225, 0]} seg={6} ink={0.008} />
          <Cyl r={0.031} h={0.03} color="#b8bcc8" position={[0, 0.39, 0]} ink={0.006} />
          <Cyl r={0.03} h={0.04} color="#f28da0" position={[0, 0.425, 0]} ink={0.006} />
        </group>
      </group>
    </Pop>
  );
};
