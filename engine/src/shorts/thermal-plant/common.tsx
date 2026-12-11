import * as THREE from "three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, type Ease, type Shot } from "../../kit/Camera";
import { AutoShadows, CinemaLights } from "../../kit/Cinema";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { Block, Cyl, hash } from "../../kit/shapes";
import { Cloud, SkyDome, Sun } from "../../kit/places/Sky";
import { LightBulb } from "../../kit/props/Everyday";
import { CoalPile, Condenser, Fan, Fire, Generator, Puffs, Turbine, Wire, Zap } from "../../kit/props/Power";
import { Alarm, DropIn, FlowArrows, HEARTH_TOP, Hearth, House, Pipe, Pole, Pot, Pump, SightGlass, poleTip } from "../../kit/props/BuildUp";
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

// Portrait frames are narrow (~23° across), so every camera sits ZOOM× farther from its target than it was written.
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

// ---- Layout: the machine is built left → right along z = 0; the village sits to the right. ----
export const POT_X = -2.4;
const HS = 1.2; // hearth + pot scale
export const POT_BASE = HEARTH_TOP * HS;
export const TURB_X = -0.6;
const TS = 0.75; // turbine / generator scale
export const AXLE_Y = 1.15 * TS;
export const GEN_X = 1.1;
export const BULB: V3 = [2.4, 0.6, 0.5];
export const GLASS: V3 = [-1.62, 0, 0.42];
export const COND: V3 = [-1.0, 0, -1.5];
export const PUMP: V3 = [-1.9, 0, -0.9];

const STEAM_PIPE: V3[] = [
  [POT_X, 1.3, 0],
  [POT_X, 1.62, 0],
  [-1.78, 1.62, 0],
  [-1.78, 1.0, 0],
  [-1.6, 1.0, 0],
];
const SHAFT: V3[] = [
  [TURB_X, AXLE_Y, -0.22],
  [GEN_X, AXLE_Y, -0.22],
];
const EXHAUST: V3[] = [
  [TURB_X + 0.15, AXLE_Y + 0.3, -0.3],
  [TURB_X + 0.15, 1.35, -0.3],
  [TURB_X + 0.15, 1.35, COND[2]],
  [COND[0] + 0.05, 1.35, COND[2]],
  [COND[0] + 0.05, 1.05, COND[2]],
];
const RETURN_A: V3[] = [
  [COND[0] + 0.24, 0.13, COND[2] + 0.05],
  [-1.45, 0.13, COND[2] + 0.05],
  [-1.45, 0.15, PUMP[2]],
  [PUMP[0] + 0.32, 0.15, PUMP[2]],
];
const RETURN_B: V3[] = [
  [PUMP[0] - 0.32, 0.15, PUMP[2]],
  [-2.62, 0.15, PUMP[2]],
  [-2.62, 0.85, PUMP[2]],
  [-2.62, 0.85, -0.5],
];

// The village: houses, and the poles that will carry the wires to them.
export const HOUSES: { p: V3; r: number; c: string; roof: string; pole: number }[] = [
  { p: [3.7, 0, -0.3], r: -0.25, c: "#f1e3c8", roof: "#c9483b", pole: 0 },
  { p: [5.0, 0, -1.0], r: -0.1, c: "#dfe9f1", roof: "#3f6db3", pole: 1 },
  { p: [4.0, 0, -2.9], r: 0.15, c: "#f3d9b1", roof: "#4f8a4a", pole: 1 },
  { p: [5.9, 0, -3.1], r: -0.2, c: "#efe0e8", roof: "#c9483b", pole: 2 },
  { p: [6.7, 0, -0.9], r: -0.35, c: "#f1e3c8", roof: "#7b5aa6", pole: 2 },
];
export const POLES: V3[] = [
  [2.9, 0, -0.9],
  [4.4, 0, -1.95],
  [6.0, 0, -1.95],
];
const POLE_H = 2;
const GEN_TAP: V3 = [GEN_X + 0.2, 1.45, -0.3];

// ---- Light: day, sliding into dusk while the wires go up, so the lit windows read. ----
export const dusk = (frame: number) => interpolate(frame, [w(128), w(137)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const mix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

export const Lights: React.FC<{ at: V3; span: number }> = ({ at, span }) => {
  const frame = useCurrentFrame();
  const d = dusk(frame);
  return (
    <CinemaLights
      center={at}
      span={span}
      sun={[7, 11, 6]}
      power={3.0 - 1.3 * d}
      fill={0.55 - 0.1 * d}
      warm={mix("#ffe2b8", "#ff9a5c", d)}
      sky={mix("#9fc8ff", "#8a8fd0", d)}
      fog={[mix("#c9dcec", "#3c4170", d), 16, 75]}
    />
  );
};

const TREES: V3[] = Array.from({ length: 26 }, (_, i) => {
  const a = hash(i * 3.1) * Math.PI * 2;
  const r = 7 + hash(i * 7.7) * 14;
  return [Math.cos(a) * r + 1.5, 0, Math.sin(a) * r * 0.6 - 6] as V3;
}).filter(([x, , z]) => !(x > -5 && x < 9 && z > -5));

export const VillageSet: React.FC<{ at: V3; span?: number }> = ({ at, span = 6 }) => {
  const frame = useCurrentFrame();
  const d = dusk(frame);
  return (
    <group>
      <Lights at={at} span={span} />
      <SkyDome top="#1f6fd1" horizon="#ffe7b0" />
      {d < 0.6 && <Sun position={[14, 16, -42]} size={2.2} />}
      <Cloud position={[-8, 11, -34]} s={3.2} />
      <Cloud position={[9, 13, -40]} s={3.8} />
      <Cloud position={[-20, 9, -46]} s={2.6} />
      {d > 0 && (
        <mesh>
          <sphereGeometry args={[88, 32, 16]} />
          <meshBasicMaterial color="#232a55" side={THREE.BackSide} transparent opacity={0.6 * d} fog={false} depthWrite={false} />
        </mesh>
      )}
      {/* Ground: grass, a dirt yard under the machine, a path to the village */}
      <Block size={[200, 0.2, 200]} color="#5f8f3e" position={[0, -0.14, -40]} ink={0} />
      <Cyl r={3.2} h={0.02} color="#b59a72" position={[-1.0, -0.03, -0.6]} seg={40} ink={0} />
      <Block size={[3.6, 0.02, 0.9]} color="#c2a87e" position={[3.6, -0.035, 0.9]} rotation={[0, 0.15, 0]} ink={0} />
      {[-40, -15, 12, 38].map((x, i) => (
        <mesh key={x} position={[x, -6, -70 - i * 4]} scale={[1.6, 0.55, 1]}>
          <sphereGeometry args={[16 + i * 2, 24, 12]} />
          <meshToonMaterial color="#6f9a6a" />
        </mesh>
      ))}
      {TREES.map((p, i) => (
        <group key={i} position={p} scale={0.9 + hash(i * 1.3) * 0.6}>
          <Cyl r={0.12} h={1.0} color="#6b4a2f" position={[0, 0.5, 0]} ink={0.01} />
          <mesh position={[0, 1.6, 0]} castShadow>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshToonMaterial color={i % 2 ? "#3f7a34" : "#4d8a3a"} />
          </mesh>
        </group>
      ))}
      {HOUSES.map((h, i) => (
        <House key={i} position={h.p} rotation={[0, h.r, 0]} color={h.c} roof={h.roof} lit={w(137) + i * 3} />
      ))}
    </group>
  );
};

// ---- The machine, assembled one fix at a time. Every part keys off its word. ----
const level = (frame: number) =>
  frame < w(124) ? interpolate(frame, [w(109), w(113)], [1, 0.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : interpolate(frame, [w(125), w(127) + 6], [0.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const Diorama: React.FC = () => {
  const frame = useCurrentFrame();
  const lv = level(frame);
  return (
    <group>
      {/* 1. Coal on the ground, set alight; the heat drifts off into the sky */}
      <CoalPile at={w(11)} position={[POT_X, 0, 0.05]} scale={0.75} />
      <Fire at={w(12)} position={[POT_X, 0, 0.08]} size={0.8} />
      {frame < w(26) && <Puffs origin={[POT_X, 0.55, 0.05]} dir={[0.1, 1, 0]} len={2.6} count={9} period={40} size={0.3} color="#ff7a3d" start={w(15)} opacity={0.9} />}

      {/* 2. A hearth and a pot of water on top */}
      <Hearth at={w(26)} position={[POT_X, 0, 0]} scale={HS} />
      <DropIn at={w(28)} position={[POT_X, POT_BASE, 0]} scale={HS}>
        <Pot boil={w(37)} steam={w(39)} lid={w(53)} />
      </DropIn>

      {/* 3. Sealed; a pipe carries the steam away */}
      <Pipe points={STEAM_PIPE} at={w(57)} draw={14} />
      <Puffs origin={[-1.6, 1.0, 0.04]} dir={[1, 0.02, 0]} len={0.85} count={9} period={12} size={0.16} start={w(61)} opacity={0.95} />

      {/* 4. A fan, then the turbine that replaces it */}
      {frame < w(71) && <Fan at={w(64)} spinAt={w(66)} position={[TURB_X, 0, 0]} rotation={[0, -0.35, 0]} scale={1.8} />}
      <DropIn at={w(73)} position={[TURB_X, 0, 0]} scale={TS}>
        <Turbine spinAt={w(75)} />
      </DropIn>

      {/* 5. A bulb that stays dark… */}
      <group>
        {frame >= w(84) - 6 && <Block size={[0.22, BULB[1], 0.22]} color="#6c7580" position={[BULB[0], BULB[1] / 2, BULB[2]]} ink={0.01} />}
        <LightBulb at={w(85)} lit={frame >= w(104)} position={BULB} scale={1.0} />
      </group>

      {/* 6. Shaft → generator; then a wire to the bulb */}
      <Pipe points={SHAFT} at={w(93)} draw={10} r={0.05} color="#c9d2da" />
      <DropIn at={w(96)} position={[GEN_X, AXLE_Y - 1.05 * TS, 0]} scale={TS}>
        <Generator shaft={false} spinAt={w(103)} />
      </DropIn>
      <Wire from={[GEN_X + 0.45, 0.5, 0.15]} to={[BULB[0], BULB[1] + 0.05, BULB[2]]} sag={0.15} at={w(104)} draw={10} r={0.02} color="#2f3445" />
      <Zap at={w(104)} position={[BULB[0] - 0.4, BULB[1] + 0.3, BULB[2] + 0.1]} scale={0.6} />

      {/* 7. Water runs low */}
      <SightGlass at={w(108)} level={lv} warn={lv < 0.4} position={GLASS} height={0.8} />
      <Alarm at={w(111)} until={w(126)} position={[GLASS[0], 0.82, GLASS[2]]} />

      {/* 8. Condenser + pump close the loop */}
      <Pipe points={EXHAUST} at={w(118)} draw={14} color="#e08a3a" />
      <Condenser at={w(116)} position={COND} scale={0.8} />
      <Pump at={w(124)} position={PUMP} />
      <Pipe points={RETURN_A} at={w(124)} draw={10} color="#3d8bfd" r={0.05} />
      <Pipe points={RETURN_B} at={w(125)} draw={10} color="#3d8bfd" r={0.05} />
      <FlowArrows points={RETURN_B} at={w(126)} color="#ffffff" />
      <FlowArrows points={EXHAUST} at={w(126)} color="#ffe2c4" />

      {/* 9. Poles and wires to every house */}
      {POLES.map((p, i) => (
        <Pole key={i} at={w(130) + i * 4} position={p} h={POLE_H} />
      ))}
      <Wire from={GEN_TAP} to={poleTip(POLES[0], POLE_H)} sag={0.2} at={w(131)} draw={10} />
      <Wire from={poleTip(POLES[0], POLE_H)} to={poleTip(POLES[1], POLE_H)} sag={0.25} at={w(132)} draw={10} />
      <Wire from={poleTip(POLES[1], POLE_H)} to={poleTip(POLES[2], POLE_H)} sag={0.25} at={w(133)} draw={10} />
      {HOUSES.map((h, i) => (
        <Wire key={i} from={poleTip(POLES[h.pole], POLE_H)} to={[h.p[0], 0.95, h.p[2]]} sag={0.12} at={w(134) + i * 3} draw={8} />
      ))}
    </group>
  );
};

// Shared world: set + machine.
export const World: React.FC<{ at: V3; span?: number }> = ({ at, span }) => (
  <>
    <VillageSet at={at} span={span} />
    <Diorama />
  </>
);
