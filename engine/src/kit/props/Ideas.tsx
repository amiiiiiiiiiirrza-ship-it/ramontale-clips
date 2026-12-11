import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, Inked } from "../shapes";
import { CLOTH, INK } from "../theme";
import { easeOut } from "../timeline";
import { Common, DARK, GOLD, GOLD_DARK, moment, PAPER, Pop } from "./Everyday";
import { Label } from "./NumberObjects";

// Batch 2 of the general props: the ideas explainers keep pointing at — winning, launching,
// aiming, searching, growth, security, love, danger. Same contract as batch 1: `at` is the
// word's frame, the prop pops in and its own moment ends on it, then it holds still.
type V3 = [number, number, number];

// Ring (or part of one) with an ink hull, for handles, shackles and lens rims.
export const Ring: React.FC<{ r: number; tube: number; arc?: number; color: string; position?: V3; rotation?: V3; ink?: number }> = ({ r, tube, arc = Math.PI * 2, color, position, rotation, ink = 0.012 }) => {
  const geo = useMemo(() => new THREE.TorusGeometry(r, tube, 12, 40, arc), [r, tube, arc]);
  return <Inked geometry={geo} color={color} ink={ink} position={position} rotation={rotation} />;
};

// Short burst on `at`: 1 → 0 over `len` frames, 0 before.
export const burst = (frame: number, at: number | undefined, len = 10) =>
  at === undefined || frame < at ? 0 : Math.max(0, 1 - (frame - at) / len);

// ---- Trophy: gold cup on a plinth; sparkles burst on `at` ----
export const Trophy: React.FC<Common & { text?: string }> = ({ text = "#1", ...c }) => {
  const frame = useCurrentFrame();
  const b = burst(frame, c.at, 12);
  return (
    <Pop {...c}>
      <Block size={[0.4, 0.08, 0.26]} color={DARK} position={[0, 0.04, 0]} ink={0.012} />
      <Block size={[0.3, 0.16, 0.2]} color="#4a5068" position={[0, 0.16, 0]} ink={0.012} />
      {text && <Label text={text} w={0.22} h={0.1} color={GOLD} position={[0, 0.16, 0.103]} />}
      <Cyl r={0.05} rTop={0.03} h={0.14} color={GOLD_DARK} position={[0, 0.31, 0]} ink={0.01} />
      <Cyl r={0.06} rTop={0.24} h={0.32} color={GOLD} position={[0, 0.54, 0]} seg={32} ink={0.012} />
      <Cyl r={0.21} h={0.01} color={GOLD_DARK} position={[0, 0.7, 0]} seg={32} ink={0} />
      {/* Handles: half rings on each side */}
      <Ring r={0.09} tube={0.022} arc={Math.PI} color={GOLD} position={[-0.22, 0.56, 0]} rotation={[0, 0, Math.PI / 2]} />
      <Ring r={0.09} tube={0.022} arc={Math.PI} color={GOLD} position={[0.22, 0.56, 0]} rotation={[0, 0, -Math.PI / 2]} />
      {b > 0 &&
        [0, 1, 2, 3, 4].map((i) => {
          const a = 0.5 + i * 0.55;
          const r = 0.42 + (1 - b) * 0.12;
          return (
            <group key={i} position={[Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.05]} scale={b}>
              <Block size={[0.16, 0.035, 0.01]} color="#ffcf1f" ink={0} />
              <Block size={[0.035, 0.16, 0.01]} color="#ffcf1f" ink={0} />
            </group>
          );
        })}
    </Pop>
  );
};

// ---- Rocket: lifts off its pad on a flame, hovering by `at`; the flame keeps flickering ----
export const Rocket: React.FC<Common & { color?: string }> = ({ color = "#f3f4f8", ...c }) => {
  const frame = useCurrentFrame();
  const rise = c.at === undefined ? 0 : interpolate(frame, [c.at - 10, c.at], [-0.12, 0.12], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flick = 1 + Math.sin(frame * 1.7) * 0.12 + Math.sin(frame * 2.9) * 0.06;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 10}>
      <group position={[0, 0.3 + rise, 0]}>
        <Cyl r={0.15} rTop={0.16} h={0.56} color={color} position={[0, 0.28, 0]} seg={28} ink={0.012} />
        <Cyl r={0.16} rTop={0.01} h={0.28} color={CLOTH.red} position={[0, 0.7, 0]} seg={28} ink={0.012} />
        <Cyl r={0.07} h={0.03} color="#9fd8ff" position={[0, 0.38, 0.15]} rotation={[Math.PI / 2, 0, 0]} ink={0.012} />
        {/* Three fins */}
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
          return <Block key={i} size={[0.04, 0.2, 0.14]} color={CLOTH.red} position={[Math.cos(a) * 0.17, 0.08, Math.sin(a) * 0.17]} rotation={[0, -a, 0]} ink={0.01} />;
        })}
        <Cyl r={0.08} rTop={0.11} h={0.06} color={DARK} position={[0, -0.03, 0]} ink={0.01} />
        {/* Flame: two unlit cones so toon shading never dulls them */}
        <group position={[0, -0.06, 0]} scale={[1, flick, 1]}>
          <mesh position={[0, -0.16, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.1, 0.32, 20]} />
            <meshBasicMaterial color="#ff9a2e" toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.1, 0.02]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.055, 0.2, 20]} />
            <meshBasicMaterial color="#ffe14d" toneMapped={false} />
          </mesh>
        </group>
      </group>
    </Pop>
  );
};

// ---- Target: board on a stand; a dart flies in and hits the bullseye on `at` ----
export const Target: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const fly = c.at === undefined ? 1 : interpolate(frame, [c.at - 6, c.at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const quiver = c.at === undefined ? 0 : Math.max(0, 1 - Math.abs(frame - c.at) / 10) * Math.sin((frame - c.at) * 2.2) * 0.12 * (frame >= c.at ? 1 : 0);
  const rings = [CLOTH.red, "#ffffff", CLOTH.red, "#ffffff", CLOTH.red];
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      {/* Easel legs */}
      <Block size={[0.05, 0.9, 0.05]} color="#8a5a34" position={[-0.22, 0.42, -0.08]} rotation={[0, 0, -0.18]} />
      <Block size={[0.05, 0.9, 0.05]} color="#8a5a34" position={[0.22, 0.42, -0.08]} rotation={[0, 0, 0.18]} />
      <group position={[0, 0.9, 0]}>
        {rings.map((col, i) => (
          <Cyl key={i} r={0.38 - i * 0.075} h={0.05 + i * 0.006} color={col} rotation={[Math.PI / 2, 0, 0]} seg={40} ink={i === 0 ? 0.012 : 0} />
        ))}
        {frame >= (c.at ?? -Infinity) - 6 && (
          <group position={[(1 - fly) * 1.4, (1 - fly) * 0.25, 0.04 + 0.16]} rotation={[0, 1.0 + quiver, 0.15 + quiver]} scale={1.5}>
            {/* Dart points into the board (-z) */}
            <Cyl r={0.018} h={0.3} color={DARK} rotation={[Math.PI / 2, 0, 0]} ink={0.006} />
            <Cyl r={0.018} rTop={0.004} h={0.06} color="#a5aab3" position={[0, 0, -0.18]} rotation={[-Math.PI / 2, 0, 0]} ink={0} />
            <Block size={[0.12, 0.006, 0.09]} color={CLOTH.amber} position={[0, 0, 0.12]} ink={0.005} />
            <Block size={[0.006, 0.12, 0.09]} color={CLOTH.amber} position={[0, 0, 0.12]} ink={0.005} />
          </group>
        )}
      </group>
    </Pop>
  );
};

// ---- Magnifying glass: sweeps in from the left and settles on `at` ----
export const MagnifyingGlass: React.FC<Common> = (c) => {
  const frame = useCurrentFrame();
  const m = moment(frame, c.at, 8);
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 8}>
      <group position={[(1 - m) * -0.4, 0, 0]} rotation={[0, 0, (1 - m) * 0.5]}>
        <Block size={[0.07, 0.36, 0.06]} color="#8a5a34" position={[0.2, 0.2, 0]} rotation={[0, 0, 0.6]} ink={0.012} />
        <Block size={[0.08, 0.06, 0.07]} color={DARK} position={[0.08, 0.36, 0]} rotation={[0, 0, 0.6]} ink={0.01} />
        <Ring r={0.2} tube={0.035} color={DARK} position={[-0.06, 0.56, 0]} />
        <mesh position={[-0.06, 0.56, 0]}>
          <circleGeometry args={[0.19, 40]} />
          <meshBasicMaterial color="#cfeaff" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
        </mesh>
        {/* Glint */}
        <Block size={[0.03, 0.12, 0.005]} color="#ffffff" position={[-0.14, 0.63, 0.01]} rotation={[0, 0, -0.6]} ink={0} />
      </group>
    </Pop>
  );
};

// ---- Chart board: a line chart draws itself point by point, its arrow landing on `at` ----
export const ChartBoard: React.FC<Common & { values?: number[]; color?: string; title?: string }> = ({ values = [0.15, 0.3, 0.25, 0.5, 0.75], color = CLOTH.green, title = "", ...c }) => {
  const frame = useCurrentFrame();
  const n = values.length - 1;
  const W = 0.8;
  const H = 0.5;
  const pts = values.map((v, i) => [-W / 2 + (i / n) * W, -H / 2 + v * H] as [number, number]);
  const startDraw = c.at === undefined ? -Infinity : c.at - n * 3;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : startDraw}>
      <Block size={[0.05, 0.7, 0.05]} color="#8a5a34" position={[-0.4, 0.35, -0.06]} />
      <Block size={[0.05, 0.7, 0.05]} color="#8a5a34" position={[0.4, 0.35, -0.06]} />
      <group position={[0, 1.05, 0]}>
        <Block size={[1.1, 0.8, 0.04]} color={DARK} ink={0.012} />
        <Block size={[1.02, 0.72, 0.01]} color={PAPER} position={[0, 0, 0.022]} ink={0} />
        {title && <Label text={title} w={0.5} h={0.09} position={[0, 0.29, 0.03]} />}
        {/* Axes */}
        <Block size={[0.012, H + 0.06, 0.005]} color={INK} position={[-W / 2 - 0.03, -0.03, 0.03]} ink={0} />
        <Block size={[W + 0.06, 0.012, 0.005]} color={INK} position={[0, -H / 2 - 0.03, 0.03]} ink={0} />
        {pts.slice(1).map(([x, y], i) => {
          const [x0, y0] = pts[i];
          const t = interpolate(frame, [startDraw + i * 3, startDraw + (i + 1) * 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (t <= 0) return null;
          const dx = (x - x0) * t;
          const dy = (y - y0) * t;
          const len = Math.hypot(dx, dy);
          const last = i === n - 1;
          return (
            <group key={i}>
              <Block size={[len, 0.03, 0.006]} color={color} position={[x0 + dx / 2, y0 + dy / 2, 0.035]} rotation={[0, 0, Math.atan2(dy, dx)]} ink={0} />
              <Cyl r={0.025} h={0.006} color={color} position={[x0, y0, 0.036]} rotation={[Math.PI / 2, 0, 0]} ink={0} />
              {last && t >= 1 && (
                <mesh position={[x, y, 0.037]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
                  <coneGeometry args={[0.05, 0.1, 3]} />
                  <meshBasicMaterial color={color} toneMapped={false} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </Pop>
  );
};

// ---- Padlock: the shackle snaps shut on `at` (or springs open with `open`) ----
export const Padlock: React.FC<Common & { open?: boolean; color?: string }> = ({ open = false, color = GOLD, ...c }) => {
  const frame = useCurrentFrame();
  const m = moment(frame, c.at, 5);
  const lift = open ? m * 0.14 : (1 - m) * 0.14;
  const snap = burst(frame, c.at, 5) * 0.06;
  return (
    <Pop {...c} at={c.at === undefined ? undefined : c.at - 5}>
      <group scale={[1 + snap, 1 - snap, 1]}>
        {/* Shackle: a half ring on two legs; open swings it aside on the left leg */}
        <group position={[-0.15, lift, 0]} rotation={[0, open ? m * 1.2 : (1 - m) * 1.2, 0]}>
          <Ring r={0.15} tube={0.04} arc={Math.PI} color="#a5aab3" position={[0.15, 0.5, 0]} />
          <Cyl r={0.04} h={0.14} color="#a5aab3" position={[0, 0.43, 0]} ink={0.012} />
          <Cyl r={0.04} h={0.14} color="#a5aab3" position={[0.3, 0.43, 0]} ink={0.012} />
        </group>
        <Block size={[0.46, 0.4, 0.16]} color={color} position={[0, 0.2, 0]} ink={0.012} />
        <Cyl r={0.045} h={0.01} color={DARK} position={[0, 0.23, 0.082]} rotation={[Math.PI / 2, 0, 0]} ink={0} />
        <Block size={[0.03, 0.08, 0.01]} color={DARK} position={[0, 0.17, 0.082]} ink={0} />
      </group>
    </Pop>
  );
};

// ---- Heart: two quick beats (lub-dub) on `at`, then still ----
export const Heart: React.FC<Common & { color?: string }> = ({ color = CLOTH.red, ...c }) => {
  const frame = useCurrentFrame();
  const beat = c.at === undefined ? 0 : (burst(frame, c.at, 4) + burst(frame, c.at + 6, 4)) * 0.14;
  return (
    <Pop {...c}>
      <group position={[0, 0.3, 0]} scale={1 + beat}>
        <Ball r={0.17} color={color} position={[-0.12, 0.08, 0]} scale={[1, 1, 0.7]} />
        <Ball r={0.17} color={color} position={[0.12, 0.08, 0]} scale={[1, 1, 0.7]} />
        <Block size={[0.31, 0.31, 0.2]} color={color} position={[0, -0.07, 0]} rotation={[0, 0, Math.PI / 4]} ink={0.012} />
        <Ball r={0.04} color="#ffffff" position={[-0.16, 0.14, 0.11]} scale={[1, 1.4, 0.3]} ink={0} />
      </group>
    </Pop>
  );
};

// ---- Warning sign: amber triangle with "!" on a post; it flashes on `at` ----
export const WarningSign: React.FC<Common & { mark?: string; color?: string }> = ({ mark = "!", color = CLOTH.amber, ...c }) => {
  const frame = useCurrentFrame();
  const f = burst(frame, c.at, 10);
  const pulse = 1 + f * 0.1;
  return (
    <Pop {...c}>
      <Block size={[0.06, 0.8, 0.04]} color="#a5aab3" position={[0, 0.4, -0.06]} />
      {/* A three-sided cylinder facing the camera is the triangle; rotation -π/2 puts a point on top */}
      <group position={[0, 1.05, 0]} scale={pulse}>
        {f > 0 && (
          <mesh position={[0, 0, -0.06]}>
            <circleGeometry args={[0.5, 40]} />
            <meshBasicMaterial color="#ffd27a" transparent opacity={0.6 * f} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
        <Cyl r={0.4} h={0.05} color={DARK} rotation={[-Math.PI / 2, 0, 0]} seg={3} ink={0.01} />
        <Cyl r={0.32} h={0.06} color={color} position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} seg={3} ink={0} />
        <Label text={mark} w={0.22} h={0.26} color={INK} position={[0, -0.04, 0.035]} />
      </group>
    </Pop>
  );
};
