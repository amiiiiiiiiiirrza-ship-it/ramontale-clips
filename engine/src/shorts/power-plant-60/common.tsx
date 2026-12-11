import { useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, angle as kitAngle, type AngleName, type Ease, type Move, type Shot } from "../../kit/Camera";
import { AutoShadows, CinemaLights } from "../../kit/Cinema";
import { Character, type CharacterProps } from "../../kit/Character";
import { Place } from "../../kit/Place";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { Block, Cyl, hash } from "../../kit/shapes";
import { Cloud, SkyDome, Sun } from "../../kit/places/Sky";
import { Beam, Boiler, Chimney, CoolingTower, Generator, Pylon, Turbine, Wire, pylonTips } from "../../kit/props/Power";
import WORDS from "./words.json";

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };

// Real cast shadows: every shot renders with a shadow-mapped sun (see kit/Cinema).
export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <AutoShadows />
      {children}
    </ThreeCanvas>
  );
};

export const FRAME: Record<AngleName, number> = { wide: 1.2, medium: 1.45, close: 1.75, high: 1.3, overhead: 1.0, low: 1.55, side: 1.35 };
export const angle = (name: AngleName, focus: V3, move?: Move, ease?: Ease, k?: number): Cam => kitAngle(name, focus, k ?? FRAME[name], move, ease);
export const shot = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });
// A hand-placed move: from one camera to another.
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

type Who = Omit<CharacterProps, "who">;
export const Kid: React.FC<Who> = (p) => <Character who="kid" {...p} />;
export const Eng: React.FC<Who> = (p) => <Character who="engineer" {...p} />;

// ---- The plant yard. Machines stand in a line at z 0, the big buildings behind. ----
export const BOILER_X = -2.3;
export const TURBINE_X = -0.4;
export const GEN_X = 1.6;

const CONCRETE = "#a59d90";
const CONCRETE_DARK = "#867e72";
const GRASS = "#5f8f3e";
const HALL = "#4f6f93";
const HALL_DARK = "#3d5677";
const ROOF = "#2f3a4a";
const FOG = "#c9dcec";

const PYLONS: V3[] = [
  [3.4, 0, -4],
  [6.2, 0, -11],
  [9.2, 0, -18],
  [12.4, 0, -25],
];
const FACE = -0.38;

export const PlantSet: React.FC<{ hall?: boolean }> = ({ hall = true }) => {
  const tips = PYLONS.map((p) => pylonTips(p, 1, FACE));
  return (
    <group>
      <SkyDome top="#1f6fd1" horizon="#ffe7b0" />
      <Sun position={[14, 16, -42]} size={2.2} />
      <Cloud position={[-8, 11, -34]} s={3.2} />
      <Cloud position={[9, 13, -40]} s={3.8} />
      <Cloud position={[-20, 9, -46]} s={2.6} />

      {/* Ground: concrete pad with expansion joints, grass beyond */}
      <Block size={[26, 0.2, 26]} color={CONCRETE} position={[0, -0.1, -6]} ink={0} />
      {Array.from({ length: 9 }, (_, i) => (
        <Block key={`j${i}`} size={[26, 0.01, 0.04]} color={CONCRETE_DARK} position={[0, 0.002, 6 - i * 3]} ink={0} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Block key={`k${i}`} size={[0.04, 0.01, 26]} color={CONCRETE_DARK} position={[-12 + i * 3, 0.002, -6]} ink={0} />
      ))}
      {[-1.3, 2.4].map((z) => (
        <Block key={z} size={[26, 0.012, 0.1]} color="#f2b632" position={[0, 0.006, z]} ink={0} />
      ))}
      <Block size={[200, 0.2, 200]} color={GRASS} position={[0, -0.14, -40]} ink={0} />
      {/* Distant hills to close off the horizon */}
      {[-40, -15, 12, 38].map((x, i) => (
        <mesh key={x} position={[x, -6, -70 - i * 4]} scale={[1.6, 0.55, 1]}>
          <sphereGeometry args={[16 + i * 2, 24, 12]} />
          <meshToonMaterial color="#6f9a6a" />
        </mesh>
      ))}

      {/* Turbine hall */}
      {hall && (
        <group position={[-1.0, 0, -6.5]}>
          <Block size={[5.2, 3.6, 3.0]} color={HALL} position={[0, 1.8, 0]} ink={0.02} />
          <Block size={[5.4, 0.3, 3.2]} color={ROOF} position={[0, 3.75, 0]} ink={0.015} />
          <Block size={[2.4, 1.4, 2.2]} color={HALL_DARK} position={[-1.1, 4.6, -0.2]} ink={0.015} />
          {[-1.8, -0.6, 0.6, 1.8].map((x) => (
            <Block key={x} size={[0.8, 1.1, 0.02]} color="#9fd0f5" position={[x, 2.4, 1.51]} ink={0.008} />
          ))}
          <Block size={[1.2, 1.6, 0.02]} color="#2f3445" position={[1.6, 0.8, 1.51]} ink={0.008} />
          <Cyl r={0.2} h={5.4} color="#c9d2da" position={[0, 0.55, 1.75]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />
          <Cyl r={0.13} h={5.4} color="#d8823a" position={[0, 1.05, 1.7]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />
        </group>
      )}
      <Chimney position={[1.6, 0, -10]} height={9} />
      <CoolingTower position={[-4.2, 0, -14]} scale={2.1} />
      <CoolingTower position={[-0.6, 0, -18]} scale={2.3} />

      {/* Pylon line marching away */}
      {PYLONS.map((p, i) => (
        <Pylon key={i} position={p} rotation={[0, FACE, 0]} />
      ))}
      {tips.slice(0, -1).flatMap((t, i) => t.map((a, k) => <Wire key={`${i}${k}`} from={a} to={tips[i + 1][k]} sag={0.4} speed={0.02} />))}

      {/* Tanks and a fence give the yard scale */}
      {[[-6, -3], [-7.4, -4.2]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl r={0.9} h={1.8} color="#e6e1d6" position={[0, 0.9, 0]} ink={0.015} />
          <Cyl r={0.92} h={0.12} color="#c94f3a" position={[0, 1.4, 0]} ink={0} />
        </group>
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <Cyl key={`f${i}`} r={0.03} h={1.3} color="#6f7a86" position={[-13 + i, 0.65, -19]} ink={0} />
      ))}
      {/* Trees along the edge of the site */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = -16 + i * 2.6 + hash(i) * 0.8;
        const z = -21 - hash(i + 9) * 3;
        const s = 0.8 + hash(i + 3) * 0.6;
        return (
          <group key={`t${i}`} position={[x, 0, z]} scale={[s, s, s]}>
            <Cyl r={0.12} h={1.0} color="#6b4a2f" position={[0, 0.5, 0]} ink={0.01} />
            <mesh position={[0, 1.6, 0]}>
              <icosahedronGeometry args={[0.8, 0]} />
              <meshToonMaterial color={hash(i + 5) > 0.5 ? "#3f7a34" : "#4d8a3a"} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// Daylight over the yard. `at` aims the sun's shadow map where the camera looks.
export const Day: React.FC<{ at?: V3; span?: number }> = ({ at = [0, 0, 0], span = 7 }) => (
  <CinemaLights center={at} span={span} sun={[7, 11, 6]} power={3.0} fill={0.55} fog={[FOG, 16, 75]} />
);

export const Yard: React.FC<{ at?: V3; span?: number; hall?: boolean; children?: React.ReactNode }> = ({ at, span, hall, children }) => (
  <>
    <Day at={at} span={span} />
    <PlantSet hall={hall} />
    {children}
  </>
);

// The machine line: boiler → steam pipe → turbine → shaft → generator.
export const Machines: React.FC<{ boil?: number; spin?: number; gen?: number; speed?: number; generator?: boolean }> = ({ boil, spin, gen, speed = 0.35, generator = true }) => (
  <>
    <Boiler at={boil} position={[BOILER_X, 0, 0]} steam={boil !== undefined} />
    <Beam p={[-1.78, 2.35, 0]} q={[-1.78, 1.35, 0.12]} r={0.07} />
    <Beam p={[-1.78, 1.35, 0.12]} q={[-1.12, 1.35, 0.12]} r={0.07} />
    <Turbine at={spin} speed={speed} position={[TURBINE_X, 0, 0]} steam={spin !== undefined} />
    {generator && (
      <>
        <Beam p={[TURBINE_X, 1.1, -0.25]} q={[GEN_X - 0.9, 1.05, -0.2]} r={0.06} color="#9aa3ad" />
        <Generator at={gen} speed={speed} position={[GEN_X, 0, 0]} />
      </>
    )}
  </>
);

// Indoors: a warm late-afternoon sun through the window, no fog.
export const Home: React.FC<{ children?: React.ReactNode; at?: V3 }> = ({ children, at = [0, 1, 0] }) => (
  <>
    <CinemaLights center={at} span={4} sun={[5, 6, 7]} power={2.6} fill={0.6} warm="#ffd7a0" sky="#ffe8c8" ground="#8a5a34" rim={0.8} fog={null} />
    <Place name="livingRoom" />
    {children}
  </>
);

export const Town: React.FC<{ children?: React.ReactNode; at?: V3 }> = ({ children, at = [0, 1, -1] }) => (
  <>
    <CinemaLights center={at} span={6} sun={[6, 9, 6]} power={2.9} fill={0.55} fog={[FOG, 14, 60]} />
    <Place name="street" />
    {children}
  </>
);

export const Swap: React.FC<{ at: number; before: React.ReactNode; after: React.ReactNode }> = ({ at, before, after }) => {
  const frame = useCurrentFrame();
  return <>{frame < at ? before : after}</>;
};
