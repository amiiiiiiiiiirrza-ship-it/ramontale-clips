import { useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, angle as kitAngle, type AngleName, type Ease, type Move, type Shot } from "../../kit/Camera";
import { Character, type CharacterProps } from "../../kit/Character";
import { Place } from "../../kit/Place";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { Beam, Boiler, Condenser, Generator, Turbine } from "../../kit/props/Power";
import WORDS from "./words.json";

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };
export const chest = (x: number, z = 0): V3 => [x, 1.2, z];

// How far each angle backs off so people and props sit smaller in the 9:16 frame.
export const FRAME: Record<AngleName, number> = { wide: 1.2, medium: 1.45, close: 1.75, high: 1.3, overhead: 1.0, low: 1.55, side: 1.35 };
export const angle = (name: AngleName, focus: V3, move?: Move, ease?: Ease): Cam => kitAngle(name, focus, FRAME[name], move, ease);
export const shot = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });

// The whole plant from the yard.
export const PLANT = (move: Move = "drift") => kitAngle("wide", [0.6, 3.2, -9], 2.5, move);

// One shot: starts on word n, runs to word `next` (or the end). The camera eases in 6 frames early.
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

// Cast: the kid is the curious viewer, the engineer is the guide.
type Who = Omit<CharacterProps, "who">;
export const Kid: React.FC<Who> = (p) => <Character who="kid" {...p} />;
export const Eng: React.FC<Who> = (p) => <Character who="engineer" {...p} />;

// Indoors they stand side by side; in the yard they stand in front of the machine line.
export const KID_IN: V3 = [-0.55, 0, 0.3];
export const ENG_IN: V3 = [0.6, 0, 0.2];
export const KID_YARD: V3 = [0.9, 0, 1.7];
export const ENG_YARD: V3 = [-0.5, 0, 1.6];
export const TO_RIGHT = 0.55;
export const TO_LEFT = -0.55;

// ---- The machine line in the yard (z 0): boiler → pipe → turbine → shaft → generator ----
// Boiler x -2.3 (fire + window at y 1.15), turbine x -0.4 (rotor at y 1.15), generator x 1.6 (y 1.05).
export const BOILER_X = -2.3;
export const TURBINE_X = -0.4;
export const GEN_X = 1.6;
export const Machines: React.FC<{ boil?: number; spin?: number; gen?: number; speed?: number; generator?: boolean; condenser?: number }> = ({ boil, spin, gen, speed = 0.35, generator = true, condenser }) => (
  <>
    <Boiler at={boil} position={[BOILER_X, 0, 0]} steam={boil !== undefined} />
    {/* Steam pipe: down from the boiler's outlet and across into the turbine */}
    <Beam p={[-1.78, 2.35, 0]} q={[-1.78, 1.35, 0.12]} r={0.07} />
    <Beam p={[-1.78, 1.35, 0.12]} q={[-1.12, 1.35, 0.12]} r={0.07} />
    <Turbine at={spin} speed={speed} position={[TURBINE_X, 0, 0]} steam={spin !== undefined} />
    {generator && (
      <>
        <Beam p={[TURBINE_X, 1.1, -0.25]} q={[GEN_X - 0.9, 1.05, -0.2]} r={0.06} color="#9aa3ad" />
        <Generator at={gen} position={[GEN_X, 0, 0]} />
      </>
    )}
    {condenser !== undefined && (
      <>
        <Condenser at={condenser} position={[GEN_X, 0, -0.2]} />
        {/* Return pipe: water back along the ground to the boiler */}
        <Beam p={[GEN_X + 0.3, 0.16, 0.5]} q={[BOILER_X, 0.16, 0.5]} r={0.06} color="#3d8bfd" />
        <Beam p={[BOILER_X, 0.16, 0.5]} q={[BOILER_X, 0.5, 0.45]} r={0.06} color="#3d8bfd" />
      </>
    )}
  </>
);

// The machine line from front-right, so all three fit the tall frame. k > 1 backs off.
const LINE_LOOK: V3 = [-0.35, 1.2, 0];
const LINE_OFF: V3 = [3.3, 1.5, 6.6];
export const LINE = (move: "push" | "pull" | "truckL" | "truckR" = "push", k = 1): Cam => {
  const at = (s: number, dx = 0): V3 => [LINE_LOOK[0] + LINE_OFF[0] * s * k + dx, LINE_LOOK[1] + LINE_OFF[1] * s * k, LINE_LOOK[2] + LINE_OFF[2] * s * k];
  const look = (dx = 0): V3 => [LINE_LOOK[0] + dx, LINE_LOOK[1], LINE_LOOK[2]];
  switch (move) {
    case "push": return { from: shot(at(1.05), look()), to: shot(at(0.95), look()), ease: "inOut" };
    case "pull": return { from: shot(at(0.95), look()), to: shot(at(1.05), look()), ease: "inOut" };
    case "truckL": return { from: shot(at(1, 0.6), look(0.6)), to: shot(at(1, -0.6), look(-0.6)), ease: "linear" };
    case "truckR": return { from: shot(at(1, -0.6), look(-0.6)), to: shot(at(1, 0.6), look(0.6)), ease: "linear" };
  }
};

export const Yard: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <Place name="powerPlant" />
    {children}
  </>
);

// Shows `before` until frame `at`, then `after` (for props with an on/off state like the bulb).
import { useCurrentFrame } from "remotion";
export const Swap: React.FC<{ at: number; before: React.ReactNode; after: React.ReactNode }> = ({ at, before, after }) => {
  const frame = useCurrentFrame();
  return <>{frame < at ? before : after}</>;
};
