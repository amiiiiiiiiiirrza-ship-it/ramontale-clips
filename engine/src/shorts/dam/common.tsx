import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, type Ease, type Shot } from "../../kit/Camera";
import { AutoShadows, CinemaLights } from "../../kit/Cinema";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { Block, Cyl, hash } from "../../kit/shapes";
import { Cloud, SkyDome, Sun } from "../../kit/places/Sky";
import { Generator, Puffs, Turbine, Wire } from "../../kit/props/Power";
import { DropIn, FlowArrows, House, Pipe, Pole, poleTip } from "../../kit/props/BuildUp";
import { WaterMaterial } from "../../kit/Water";
import { Chute, ClayFill, DamWall, LAKE, Rain, StoneRow, damFaceZ } from "../../kit/props/Dam";
import WORDS from "./words.json";

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <AutoShadows />
      {children}
    </ThreeCanvas>
  );
};

export const ZOOM = 1.9;
export const shot = (pos: V3, look: V3, fov = 40, k = ZOOM): Shot => ({ pos: [0, 1, 2].map((i) => look[i] + (pos[i] - look[i]) * k) as V3, look, fov });
export const move = (a: Shot, b: Shot, ease: Ease = "inOut"): Cam => ({ from: a, to: b, ease });

export const S = (n: number, next: number | null, cam: Cam, scene: React.ReactNode, over?: React.ReactNode, punches?: number[]): ShotDef => {
  const start = n === 0 ? 0 : w(n);
  const end = next === null ? END : w(next);
  return {
    start,
    render: () => (
      <>
        <Canvas>
          <CameraRig {...cam} start={Math.max(0, start - 6)} end={end} punches={punches} />
          {scene}
        </Canvas>
        {over}
      </>
    ),
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], clamp);
const mix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

// ---- Layout: the valley runs along z. The lake is upstream (−z), the dam spans the gorge at z = 0
// (x from −1 to 1), and the town sits on the plain downstream (+z), where the camera mostly is. ----
export const HALF = 1;
export const H = 1.4; // wall height
export const THIN = 0.18;
const BANK_TOP = 1.6;
const ROCK = "#a08566";
const GRASS = "#6e9c48";
const BED = "#b39a6c";

// The spillway: an open chute cut down the right bank, from the lake down to the river.
export const CHUTE: V3[] = [
  [1.65, 1.25, -2.7],
  [1.65, 1.25, -0.7],
  [1.65, 0.1, 1.15],
  [0.75, 0.04, 2.3],
];
// Turbine house below the left bank; the penstock goes through the wall.
export const TURB: V3 = [-2.1, 0, 2.0];
export const GEN: V3 = [-1.25, 0.05, 2.0];
const TS = 0.5;
const HUB = 1.15 * TS;
export const PENSTOCK: V3[] = [
  [-0.6, 0.4, -1.5],
  [-0.6, 0.4, 1.05],
  [-2.1, 0.4, 1.05],
  [-2.1, HUB, 1.75],
];
const SHAFT: V3[] = [
  [TURB[0], HUB, TURB[2] - 0.11],
  [GEN[0], HUB, TURB[2] - 0.11],
];
const TAILRACE: V3[] = [
  [-2.1, 0.05, 2.45],
  [-1.2, 0.05, 2.75],
  [-0.3, 0.05, 2.9],
];

export const HOUSES: { p: V3; r: number; c: string; roof: string; pole: number }[] = [
  { p: [-2.3, 0, 4.9], r: 0.15, c: "#f1e3c8", roof: "#c9483b", pole: 0 },
  { p: [-3.7, 0, 6.1], r: 0.3, c: "#dfe9f1", roof: "#3f6db3", pole: 0 },
  { p: [-1.9, 0, 7.2], r: 0.05, c: "#f3d9b1", roof: "#4f8a4a", pole: 0 },
  { p: [1.9, 0, 4.7], r: -0.15, c: "#efe0e8", roof: "#c9483b", pole: 1 },
  { p: [3.4, 0, 5.9], r: -0.3, c: "#f1e3c8", roof: "#7b5aa6", pole: 1 },
  { p: [1.7, 0, 7.5], r: -0.05, c: "#dfe9f1", roof: "#c9483b", pole: 1 },
];
export const POLES: V3[] = [
  [-1.3, 0, 3.7],
  [1.1, 0, 3.9],
];
const POLE_H = 1.6;

// ---- Story state, all keyed off words ----
// Lake level (y of the surface).
export const level = (f: number) => {
  if (f < w(40)) return lerp(f, w(28), w(33) + 20, 0.05, 0.32);
  if (f < w(49)) return lerp(f, w(40), w(42), 0.32, 0.05);
  if (f < w(56)) return lerp(f, w(49), w(54) + 30, 0.05, 1.05);
  if (f < w(91)) return lerp(f, w(56), w(66), 1.05, 1.2);
  if (f < w(105)) return lerp(f, w(93), w(96), 1.2, 1.48);
  return lerp(f, w(109), w(122), 1.48, 1.3);
};
// How much water runs on downstream.
const downstream = (f: number) => {
  if (f < w(40)) return lerp(f, w(25), w(28), 1, 0);
  if (f < w(47)) return lerp(f, w(40), w(41), 0, 1);
  if (f < w(96)) return lerp(f, w(46), w(47), 1, 0);
  return lerp(f, w(96) - 4, w(96) + 4, 0, 1);
};
export const storm = (f: number) => (f < w(105) ? lerp(f, w(90), w(93), 0, 1) : lerp(f, w(116), w(124), 1, 0));
const flood = (f: number) => (f < w(110) ? lerp(f, w(101) - 8, w(103) + 6, 0, 1) : lerp(f, w(118), w(124), 1, 0));
export const dusk = (f: number) => lerp(f, w(150), w(162), 0, 1);
export const wallBase = (f: number) => lerp(f, w(72), w(75) + 6, THIN, 0.9);
export const wallCurve = (f: number) => lerp(f, w(81), w(84) + 8, 0, 1);

export const Lights: React.FC<{ at: V3; span: number }> = ({ at, span }) => {
  const f = useCurrentFrame();
  const d = dusk(f);
  const s = storm(f);
  return (
    <CinemaLights
      center={at}
      span={span}
      sun={[5, 11, 7]}
      power={(3.0 - 1.3 * d) * (1 - 0.45 * s)}
      fill={0.55 - 0.1 * d + 0.1 * s}
      warm={mix(mix("#ffe2b8", "#ff9a5c", d), "#c9d2e0", s)}
      sky={mix("#9fc8ff", "#8a8fd0", d)}
      fog={[mix(mix("#c9dcec", "#3c4170", d), "#7d8796", s), 16, 75 - 25 * s]}
    />
  );
};

const Bank: React.FC<{ x: [number, number]; z: [number, number]; y?: number }> = ({ x, z, y = 0 }) => {
  const cx = (x[0] + x[1]) / 2;
  const cz = (z[0] + z[1]) / 2;
  const sx = x[1] - x[0];
  const sz = z[1] - z[0];
  return (
    <group position={[0, y, 0]}>
      <Block size={[sx, BANK_TOP - 0.06, sz]} color={ROCK} position={[cx, (BANK_TOP - 0.06) / 2 - 0.04, cz]} ink={0.02} />
      <Block size={[sx + 0.04, 0.1, sz + 0.04]} color={GRASS} position={[cx, BANK_TOP - 0.06, cz]} ink={0.015} />
    </group>
  );
};

const TREES = Array.from({ length: 70 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const onBank = i < 44;
  if (onBank) {
    const x = side * (2.2 + hash(i * 3.1) * 8);
    const z = -30 + hash(i * 7.7) * 30.5;
    if (Math.abs(x) < 2.9 && z < -1.8) return null; // keep off the lake edge
    if (x > 1.2 && x < 2.6 && z > -2.8) return null; // keep the spillway clear
    return { p: [x, BANK_TOP - 0.02, z] as V3, s: 0.55 + hash(i * 1.3) * 0.35 };
  }
  const x = side * (4.6 + hash(i * 3.1) * 7);
  const z = 1.6 + hash(i * 7.7) * 12;
  return { p: [x, 0, z] as V3, s: 0.55 + hash(i * 1.3) * 0.35 };
}).filter(Boolean) as { p: V3; s: number }[];

// Lake surface: the gorge strip ends exactly on the upstream face of the wall, then the lake widens.
const LakeSurface: React.FC<{ y: number; curve: number }> = ({ y, curve }) => {
  const c = Math.round(curve * 100) / 100;
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const N = 24;
    const edge = 1.2;
    // Shape lives in (x, −z): rotated −90° about x it lands on the ground plane.
    for (let i = 0; i <= N; i++) {
      const x = -edge + (2 * edge * i) / N;
      const z = damFaceZ(x, HALF, THIN, c) + 0.04;
      if (i === 0) s.moveTo(x, -z);
      else s.lineTo(x, -z);
    }
    s.lineTo(edge, 2);
    s.lineTo(2.5, 2);
    s.lineTo(2.5, 34);
    s.lineTo(-2.5, 34);
    s.lineTo(-2.5, 2);
    s.lineTo(-edge, 2);
    return new THREE.ShapeGeometry(s);
  }, [c]);
  const f = useCurrentFrame();
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <WaterMaterial color={LAKE} scale={2.6} flow={[0.03, 0.05]} />
      </mesh>
    </group>
  );
};

export const ValleySet: React.FC<{ at: V3; span?: number; cutaway?: boolean }> = ({ at, span = 6, cutaway = false }) => {
  const f = useCurrentFrame();
  const d = dusk(f);
  const s = storm(f);
  const L = level(f);
  const dw = downstream(f);
  const fl = flood(f);
  const sink = lerp(f, w(107) - 4, w(109) + 4, 0, 1);
  return (
    <group>
      <Lights at={at} span={span} />
      <SkyDome top="#1f6fd1" horizon="#ffe7b0" />
      {d < 0.6 && s < 0.5 && <Sun position={[18, 14, -40]} size={2.2} />}
      <Cloud position={[-8, 11, -34]} s={3.2} />
      <Cloud position={[9, 13, -40]} s={3.8} />
      <Cloud position={[-20, 9, -46]} s={2.6} />
      {d > 0 && (
        <mesh>
          <sphereGeometry args={[88, 32, 16]} />
          <meshBasicMaterial color="#232a55" side={THREE.BackSide} transparent opacity={0.6 * d} fog={false} depthWrite={false} />
        </mesh>
      )}
      {s > 0 && (
        <mesh>
          <sphereGeometry args={[87, 32, 16]} />
          <meshBasicMaterial color="#3a4250" side={THREE.BackSide} transparent opacity={0.65 * s} fog={false} depthWrite={false} />
        </mesh>
      )}
      <Rain center={[0, 3.5, 1]} size={[14, 8, 18]} amount={s} />

      {/* Ground, riverbed, distant hills */}
      <Block size={[200, 0.2, 200]} color="#5f8f3e" position={[0, -0.14, -40]} ink={0} />
      <Block size={[5, 0.02, 34]} color={BED} position={[0, -0.035, -17]} ink={0} />
      <Block size={[1.6, 0.02, 14]} color={BED} position={[0, -0.035, 7]} ink={0} />
      {[-40, -15, 12, 38].map((x, i) => (
        <mesh key={x} position={[x, -6, -72 - i * 4]} scale={[1.6, 0.6, 1]}>
          <sphereGeometry args={[16 + i * 2, 24, 12]} />
          <meshToonMaterial color="#6f9a6a" />
        </mesh>
      ))}

      {/* Banks: a gorge at the dam, the valley widening upstream into the lake basin */}
      <Bank x={[-12, -1]} z={[-2, 1]} />
      <Bank x={[-12, -2.5]} z={[-34, -2]} />
      <Bank x={[2.5, 12]} z={[-34, -2]} />
      {!cutaway && (
        <>
          <Bank x={[1, 1.35]} z={[-2, 1]} />
          {sink < 1 && <Bank x={[1.35, 1.95]} z={[-2, 1]} y={-1.7 * sink} />}
          <Bank x={[1.95, 12]} z={[-2, 1]} />
        </>
      )}

      {/* The stream: upstream it is just a trickle until the lake covers it */}
      <mesh position={[0, 0.02, -15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 30]} />
        <WaterMaterial color={LAKE} scale={4} flow={[0, 0.35]} />
      </mesh>
      {dw > 0 && (
        <mesh position={[0, 0.02, 7.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.35 + 0.65 * dw, 1, 1]}>
          <planeGeometry args={[1.2, 14]} />
          <WaterMaterial color={LAKE} scale={4} flow={[0, 0.45]} amount={dw} />
        </mesh>
      )}
      {dw > 0.5 && <FlowArrows points={[[0, 0.02, 1.2], [0, 0.02, 12]]} color="#d8f0ff" count={5} speed={0.006} size={0.1} lift={0.02} />}
      {L > 0.06 && <LakeSurface y={L} curve={wallCurve(f)} />}
      {cutaway && L > 0.06 && (
        <mesh position={[0.1, L / 2, -1.05]}>
          <boxGeometry args={[2.2, L, 1.9]} />
          <meshBasicMaterial color="#3d9be0" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      )}

      {/* Flood: the plain below goes under water, then drains */}
      {fl > 0 && (
        <mesh position={[0, 0.2 * fl, 1 + 6 * fl]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 12 * fl]} />
          <WaterMaterial color="#3a8fcf" scale={2.2} flow={[0.08, 0.3]} amount={fl} />
        </mesh>
      )}

      {TREES.map((t, i) => (
        <group key={i} position={t.p} scale={t.s}>
          <Cyl r={0.12} h={1.0} color="#6b4a2f" position={[0, 0.5, 0]} ink={0.01} />
          <mesh position={[0, 1.6, 0]} castShadow>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshToonMaterial color={i % 2 ? "#3f7a34" : "#4d8a3a"} />
          </mesh>
        </group>
      ))}
      {HOUSES.map((h, i) => (
        <House key={i} position={h.p} rotation={[0, h.r, 0]} color={h.c} roof={h.roof} lit={w(164) + i * 2} />
      ))}
    </group>
  );
};

// ---- The dam, one fix at a time ----
export const Diorama: React.FC = () => {
  const f = useCurrentFrame();
  const L = level(f);
  const base = wallBase(f);
  const curve = wallCurve(f);
  const red = f < w(72) ? lerp(f, w(59), w(66), 0, 0.55) : lerp(f, w(72), w(72) + 8, 0.55, 0);
  const spill = Math.min(1, Math.max(0, (L - H) / 0.04));
  const soft = lerp(f, w(38), w(41), 0, 1);
  const toe = damFaceZ(0, HALF, THIN, curve) + base + 0.1;
  return (
    <group>
      {/* 1. Stones, with water slipping through the gaps */}
      {f < w(46) && <StoneRow half={HALF} count={5} size={0.14} at={Math.max(3, w(3) - 14)} step={4} />}
      {f >= w(11) && f < w(25) && (
        <>
          {[-0.57, 0, 0.57].map((x) => (
            <FlowArrows key={x} points={[[x * 0.5 + x * 0.5, 0.05, -1.4], [x, 0.05, 1.4]]} color="#ffffff" count={3} speed={0.014} size={0.08} lift={0.05} />
          ))}
        </>
      )}

      {/* 2. Clay packed in; later it softens and washes downstream */}
      {f < w(46) && (
        <DropIn at={w(24)} position={[0, 0, 0]} height={2}>
          <ClayFill half={HALF} soft={soft} />
        </DropIn>
      )}
      {f >= w(38) && f < w(46) && <Puffs origin={[0, 0.1, 0.4]} dir={[0, 0, 1]} len={2.5} count={10} period={24} size={0.14} color="#7a5232" start={w(38)} opacity={0.9} />}

      {/* 3–6. The concrete wall: lands thin, cracks, thickens at the bottom, then curves into the lake */}
      <DropIn at={w(46) + 2} height={3}>
        <DamWall half={HALF} height={H} thin={THIN} base={base} curve={curve} red={red} crack={w(63)} fixed={w(72)} spill={spill} />
      </DropIn>
      {f >= w(59) && f < w(72) &&
        [0.35, 0.75].map((y) =>
          [-0.5, 0.5].map((x) => <FlowArrows key={`${x}${y}`} points={[[x, y, -2.2], [x, y, -0.15]]} color="#ffffff" count={3} speed={0.02} size={0.11} lift={0} />),
        )}
      {spill > 0 && <Puffs origin={[0, 0.08, toe]} dir={[0, 0.5, 1]} len={0.6} count={8} period={12} size={0.16} color="#eaf6ff" opacity={0.9 * spill} />}

      {/* 7. Spillway, cut down the side */}
      {f >= w(107) - 4 && <Chute points={CHUTE} width={0.42} wall={0.16} water={lerp(f, w(110), w(112), 0, 1)} />}

      {/* 8. Penstock through the wall, turbine, generator, wires to town */}
      <Pipe points={PENSTOCK} at={w(140)} draw={16} r={0.07} color="#4f6b86" />
      <DropIn at={w(146) + 2} position={TURB} scale={TS}>
        <Turbine spinAt={w(153)} speed={0.4} />
      </DropIn>
      {f >= w(151) && <FlowArrows points={PENSTOCK} color="#bfe6ff" count={5} speed={0.018} size={0.08} lift={0.09} />}
      {f >= w(153) && <FlowArrows points={TAILRACE} color="#d8f0ff" count={3} speed={0.012} size={0.08} lift={0.03} />}
      <Pipe points={SHAFT} at={w(157)} draw={8} r={0.035} color="#c9d2da" />
      <DropIn at={w(160) + 2} position={GEN} scale={TS}>
        <Generator shaft={false} spinAt={w(160) + 6} />
      </DropIn>
      {POLES.map((p, i) => (
        <Pole key={i} at={w(160) + i * 3} position={p} h={POLE_H} />
      ))}
      <Wire from={[GEN[0] + 0.25, 0.75, GEN[2]]} to={poleTip(POLES[0], POLE_H)} sag={0.15} at={w(161)} draw={8} />
      <Wire from={poleTip(POLES[0], POLE_H)} to={poleTip(POLES[1], POLE_H)} sag={0.2} at={w(162)} draw={8} />
      {HOUSES.map((h, i) => (
        <Wire key={i} from={poleTip(POLES[h.pole], POLE_H)} to={[h.p[0], 0.95, h.p[2]]} sag={0.12} at={w(162) + i * 2} draw={8} />
      ))}
    </group>
  );
};

export const World: React.FC<{ at: V3; span?: number; cutaway?: boolean }> = ({ at, span, cutaway }) => (
  <>
    <ValleySet at={at} span={span} cutaway={cutaway} />
    <Diorama />
  </>
);
