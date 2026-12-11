import * as THREE from "three";
import { getInputProps, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, type Ease, type Shot } from "../../kit/Camera";
import { AutoShadows, CinemaLights } from "../../kit/Cinema";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { Ball, Block, Cyl, hash } from "../../kit/shapes";
import { Cloud, SkyDome, Sun } from "../../kit/places/Sky";
import { Beam, Puffs } from "../../kit/props/Power";
import { DropIn } from "../../kit/props/BuildUp";
import { WaterMaterial } from "../../kit/Water";
import { RealPost } from "../../kit/real/Post";
import WORDS from "./words.json";

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };

// HQ: draw at 2x and let the browser shrink it (clean thin struts), plus contact shadows.
// `--props='{"lq":true}'` gives the old fast look for quick checks.
const LQ = Boolean((getInputProps() as { lq?: boolean }).lq);

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows dpr={LQ ? 1 : 2}>
      <AutoShadows />
      {children}
      {!LQ && <RealPost aoSkipSeeThrough aoDoubleSided ao={0.9} aoRadius={0.5} bloom={0} exposure={1} saturation={1.06} contrast={1.03} vignette={0.18} />}
    </ThreeCanvas>
  );
};

// Absolute camera positions (k = 1): every shot here is placed by hand.
export const shot = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });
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

// ---- Layout: the mill stands at the origin. Its wall is cut away on the +z side so the
// stones, shaft and gears show. The sails start facing +x, into a wind from +x. ----
const WOOD = "#7a4b2a";
const WOOD_LIGHT = "#a06a3c";
const STONE = "#b3aca6";
const WALL = "#e9dcc4";
const WHEAT = "#e7b84a";
const FLOUR = "#fbf7ee";
export const H = 3.2; // tower height
const R_BOT = 1.18;
const R_TOP = 0.86;
const OPEN = 0.95; // half-width of the cutaway, radians
const DECK = 0.55; // the stones' platform
const BED_H = 0.16;
const RUN_H = 0.18;
const STONE_R = 0.55;
const RUN_TOP = DECK + BED_H + RUN_H;
const AXLE_Y = 0.62; // windshaft height above the tower top
const WHEEL_R = 0.42;
const WALLOWER_R = 0.2;
const WALLOWER_Y = H + AXLE_Y - WHEEL_R - 0.06;
const SAIL_R = 1.75;
const HUB_Z = 1.2;
const HOPPER: V3 = [0.32, 1.22, 0.12];
const SACK: V3 = [0.6, 0, 0.55];
const SPOUT: V3 = [0.5, DECK + 0.06, 0.4];

// ---- Story state, all keyed off words ----
// Dusk while the hand grinding drags on, then a fresh day.
export const dusk = (f: number) => (f < w(21) ? lerp(f, w(13), w(20), 0, 1) : 0);
export const towerUp = (f: number) => lerp(f, w(50), w(54) + 4, 0, 1);
const SAIL_SPEED = 0.07;
const sailRate = (f: number) => {
  if (f < w(63)) return 0;
  if (f < w(112)) return lerp(f, w(63), w(65), 0, SAIL_SPEED);
  if (f < w(136)) return lerp(f, w(115), w(117) + 3, SAIL_SPEED, 0); // wind swings round: they stop dead
  return lerp(f, w(139), w(142), 0, SAIL_SPEED);
};
const GEAR = WHEEL_R / WALLOWER_R;
const stoneRate = (f: number) => {
  if (f < w(29)) return 0;
  if (f < w(39)) return lerp(f, w(29), w(30) + 4, 0, 0.13); // pushed by hand: fast
  if (f < w(50)) return lerp(f, w(39), w(44), 0.13, 0.012) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.15))); // heavy: a crawl
  if (f < w(100)) return 0;
  return sailRate(f) * GEAR * lerp(f, w(100), w(102), 0, 1);
};
// Wind comes FROM this yaw (0 = +z, π/2 = +x). The cap's yaw is where the sails face.
const BASE = Math.PI / 2;
export const windYaw = (f: number) => BASE + lerp(f, w(112), w(114) + 4, 0, 1.1) + lerp(f, w(146), w(148), 0, -1.4);
export const capYaw = (f: number) => BASE + lerp(f, w(136), w(141), 0, 1.1) + lerp(f, w(147), w(151), 0, -1.4);

// Running angles, integrated once.
const N = END + 2;
const SAIL_A = new Float32Array(N);
const STONE_A = new Float32Array(N);
for (let f = 1; f < N; f++) {
  SAIL_A[f] = SAIL_A[f - 1] + sailRate(f);
  STONE_A[f] = STONE_A[f - 1] + stoneRate(f);
}
const at = (a: Float32Array, f: number) => a[Math.max(0, Math.min(N - 1, Math.round(f)))];
export const sailAngle = (f: number) => at(SAIL_A, f);
export const stoneAngle = (f: number) => at(STONE_A, f);

export const Lights: React.FC<{ at: V3; span: number }> = ({ at: c, span }) => {
  const f = useCurrentFrame();
  const d = dusk(f);
  return (
    <CinemaLights
      center={c}
      span={span}
      sun={[6 + 4 * d, 11 - 7 * d, 7]}
      power={3.0 - 0.9 * d}
      fill={0.55 - 0.2 * d}
      warm={mix("#ffe2b8", "#ff9a5a", d)}
      sky={mix("#9fc8ff", "#ffb48a", d)}
      fog={[mix("#cfe0ee", "#f1b892", d), 18, 75]}
    />
  );
};

// ---- Little helpers ----
// Grains or flour falling in a loop from `a` to `b`.
const Pour: React.FC<{ a: V3; b: V3; from: number; color: string; count?: number; size?: number; period?: number }> = ({ a, b, from, color, count = 10, size = 0.03, period = 14 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const t = ((f - from) / period + i / count) % 1;
        if (f - from < (i / count) * period) return null;
        const e = t * t;
        const j = (hash(i * 4.1) - 0.5) * 0.05;
        return <Ball key={i} r={size} color={color} position={[a[0] + (b[0] - a[0]) * t + j, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * t + j]} ink={0} />;
      })}
    </group>
  );
};

// A cut-open shell of a tapered cylinder, open on the +z side (or wherever `open` points).
const Shell: React.FC<{ rTop: number; rBot: number; h: number; color: string; inner: string; y?: number; open?: number }> = ({ rTop, rBot, h, color, inner, y = 0, open = 0 }) => (
  <group position={[0, y + h / 2, 0]}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[rTop, rBot, h, 40, 1, true, open + OPEN, Math.PI * 2 - OPEN * 2]} />
      <meshToonMaterial color={color} side={THREE.FrontSide} />
    </mesh>
    <mesh>
      <cylinderGeometry args={[rTop - 0.005, rBot - 0.005, h, 40, 1, true, open + OPEN, Math.PI * 2 - OPEN * 2]} />
      <meshToonMaterial color={inner} side={THREE.BackSide} />
    </mesh>
  </group>
);

// ---- The hand quern: a flat stone and a rubbing stone, wheat on top, a little flour ----
const Quern: React.FC = () => {
  const f = useCurrentFrame();
  const slow = 1 - 0.5 * dusk(f);
  const x = 0.17 * Math.sin(f * 0.22 * slow);
  const flour = lerp(f, 20, w(20), 0.02, 0.09);
  return (
    <group>
      <Block size={[0.8, 0.12, 0.42]} color={STONE} position={[0, 0.06, 0]} ink={0.01} />
      <Block size={[0.72, 0.02, 0.34]} color="#cbc4bd" position={[0, 0.125, 0]} ink={0} />
      <group position={[x, 0.18, 0]}>
        <Ball r={0.1} scale={[1.5, 0.55, 1.1]} color="#8f8984" ink={0.008} />
      </group>
      {Array.from({ length: 26 }, (_, i) => (
        <Ball key={i} r={0.018} scale={[1.4, 0.8, 0.8]} color={WHEAT} position={[(hash(i * 2.3) - 0.5) * 0.66, 0.14, (hash(i * 5.9) - 0.5) * 0.28]} ink={0} />
      ))}
      {/* A small heap of wheat beside it */}
      {Array.from({ length: 30 }, (_, i) => (
        <Ball key={i} r={0.03} color={i % 3 ? WHEAT : "#d9a23c"} position={[-0.62 + (hash(i * 1.7) - 0.5) * 0.24, 0.02 + hash(i * 3.3) * 0.08, 0.1 + (hash(i * 8.1) - 0.5) * 0.24]} ink={0} />
      ))}
      {/* The flour, barely growing */}
      <Cyl r={0.12} rTop={0.005} h={flour} color={FLOUR} position={[0.55, flour / 2, 0.05]} ink={0} />
      {f >= w(19) && (
        <DropIn at={w(19) + 4} height={0.8} position={[0.4, 0, 0.38]}>
          <Ball r={0.13} scale={[1.5, 0.8, 1]} color="#c98a45" position={[0, 0.09, 0]} ink={0.008} />
          <Block size={[0.03, 0.01, 0.16]} color="#8a5a2a" position={[-0.06, 0.18, 0]} rotation={[0, 0.5, 0]} ink={0} />
          <Block size={[0.03, 0.01, 0.16]} color="#8a5a2a" position={[0.06, 0.18, 0]} rotation={[0, 0.5, 0]} ink={0} />
        </DropIn>
      )}
    </group>
  );
};

// ---- The millstones on their wooden platform ----
const Stones: React.FC = () => {
  const f = useCurrentFrame();
  const a = stoneAngle(f);
  const grinding = stoneRate(f) > 0.02;
  const bar = f >= w(35) && f < w(50);
  return (
    <group>
      {/* Platform */}
      {[-1, 1].map((x) => [-1, 1].map((z) => <Block key={`${x}${z}`} size={[0.08, DECK, 0.08]} color={WOOD} position={[x * 0.55, DECK / 2, z * 0.55]} ink={0.006} />))}
      <Block size={[1.4, 0.06, 1.4]} color={WOOD_LIGHT} position={[0, DECK - 0.03, 0]} ink={0.008} />
      {/* Bed stone */}
      <Cyl r={STONE_R} h={BED_H} color={STONE} position={[0, DECK + BED_H / 2, 0]} seg={36} ink={0.01} />
      {/* Runner stone, with grooves and an eye in the middle */}
      <DropIn at={w(27)} height={1.6} position={[0, DECK + BED_H, 0]}>
        <group rotation={[0, a, 0]}>
          <Cyl r={STONE_R} h={RUN_H} color="#c2bbb4" position={[0, RUN_H / 2, 0]} seg={36} ink={0.01} />
          {Array.from({ length: 8 }, (_, i) => (
            <Block key={i} size={[0.03, 0.012, STONE_R * 0.75]} color="#8a837d" position={[Math.sin((i / 8) * Math.PI * 2) * 0.3, RUN_H + 0.002, Math.cos((i / 8) * Math.PI * 2) * 0.3]} rotation={[0, (i / 8) * Math.PI * 2 + 0.35, 0]} ink={0} />
          ))}
          <Cyl r={0.09} h={0.02} color="#3b3532" position={[0, RUN_H + 0.004, 0]} seg={20} ink={0} />
          {/* The push bar (hand power) */}
          {bar && <Beam p={[0.4, RUN_H * 0.6, 0]} q={[1.25, RUN_H * 0.6 + 0.1, 0]} r={0.035} color={WOOD} />}
        </group>
      </DropIn>
      {/* Flour puffing out at the rim while it grinds */}
      {grinding && (
        <>
          <Puffs origin={[STONE_R * 0.8, DECK + BED_H, STONE_R * 0.6]} dir={[0.6, 0.3, 0.5]} len={0.3} count={5} period={18} size={0.06} color={FLOUR} />
          <Puffs origin={[-STONE_R * 0.9, DECK + BED_H, STONE_R * 0.3]} dir={[-0.6, 0.3, 0.4]} len={0.3} count={4} period={22} size={0.05} color={FLOUR} />
        </>
      )}
    </group>
  );
};

// ---- The tower: a tapered wall, cut open at the front, that grows up around the stones ----
const Tower: React.FC<{ up: number }> = ({ up }) => {
  if (up <= 0) return null;
  const h = H * up;
  const rTop = R_BOT + (R_TOP - R_BOT) * up;
  const edge = (s: number): [V3, V3] => [
    [Math.sin(s * OPEN) * R_BOT, 0, Math.cos(s * OPEN) * R_BOT],
    [Math.sin(s * OPEN) * rTop, h, Math.cos(s * OPEN) * rTop],
  ];
  return (
    <group>
      <Shell rTop={rTop} rBot={R_BOT} h={h} color={WALL} inner="#b9a98d" />
      {/* Trim on the cut edges and a band at the top */}
      {[-1, 1].map((s) => {
        const [p, q] = edge(s);
        return <Beam key={s} p={p} q={q} r={0.045} color={WOOD} />;
      })}
      {up >= 1 && (
        <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R_TOP, 0.05, 8, 40, Math.PI * 2 - OPEN * 2]} />
          <meshToonMaterial color={WOOD} />
        </mesh>
      )}
      {/* Windows and a door on the closed side */}
      {up > 0.6 &&
        [
          [Math.PI, 0.45, 0.55, 0.32],
          [Math.PI * 0.7, 1.7, 0.28, 0.22],
          [Math.PI * 1.3, 2.4, 0.28, 0.22],
        ].map(([t, y, hh, ww], i) => {
          const r = R_BOT + (R_TOP - R_BOT) * (y / H) + 0.01;
          return <Block key={i} size={[ww, hh, 0.04]} color={i ? "#4a5a7a" : WOOD} position={[Math.sin(t) * r, y, Math.cos(t) * r]} rotation={[0, t, 0]} ink={0.006} />;
        })}
      {/* Upper floor joists (leave the middle open for the shaft) */}
      {up >= 1 && [-0.55, 0.55].map((x) => <Block key={x} size={[0.08, 0.08, 1.4]} color={WOOD} position={[x, 2.6, -0.1]} ink={0.006} />)}
    </group>
  );
};

// A cog wheel: a disc with square teeth round the rim, axis along local y.
const Cog: React.FC<{ r: number; teeth: number; color: string; angle: number; t?: number }> = ({ r, teeth, color, angle, t = 0.07 }) => (
  <group rotation={[0, angle, 0]}>
    <Cyl r={r} h={t} color={color} seg={32} ink={0.008} />
    <Cyl r={r * 0.25} h={t + 0.02} color="#4a3a2a" seg={16} ink={0} />
    {Array.from({ length: 4 }, (_, i) => (
      <Block key={i} size={[r * 1.6, t + 0.012, 0.04]} color="#5b3a22" rotation={[0, (i / 4) * Math.PI, 0]} ink={0} />
    ))}
    {Array.from({ length: teeth }, (_, i) => {
      const a = (i / teeth) * Math.PI * 2;
      return <Block key={i} size={[0.05, t + 0.03, 0.06]} color="#5b3a22" position={[Math.sin(a) * (r + 0.025), 0, Math.cos(a) * (r + 0.025)]} rotation={[0, a, 0]} ink={0.004} />;
    })}
  </group>
);

// One sail: a stock out to the tip, and a cloth-covered lattice on one side.
const Sail: React.FC<{ a: number; cloth: string }> = ({ a, cloth }) => (
  <group rotation={[0, 0, a]}>
    <Block size={[0.08, SAIL_R, 0.06]} color={WOOD} position={[0, SAIL_R / 2, 0]} ink={0.006} />
    <Block size={[0.46, SAIL_R * 0.74, 0.025]} color={cloth} position={[0.27, SAIL_R * 0.6, 0.02]} ink={0.006} />
    {Array.from({ length: 6 }, (_, i) => (
      <Block key={i} size={[0.5, 0.02, 0.035]} color={WOOD} position={[0.27, SAIL_R * (0.26 + i * 0.135), 0.04]} ink={0} />
    ))}
    <Block size={[0.025, SAIL_R * 0.74, 0.035]} color={WOOD} position={[0.5, SAIL_R * 0.6, 0.04]} ink={0} />
  </group>
);

// ---- The cap: a turning roof that carries the windshaft, sails, big gear wheel and fantail ----
const Cap: React.FC = () => {
  const f = useCurrentFrame();
  const yaw = capYaw(f);
  const s = sailAngle(f);
  const turning = Math.abs(capYaw(f + 1) - capYaw(f)) > 0.0005;
  const fan = f * (turning ? 0.5 : 0.02);
  return (
    <group position={[0, H, 0]} rotation={[0, yaw, 0]}>
      <DropIn at={w(56)} height={2.2}>
        {/* Roof, cut open on its left side (toward the camera while it faces +x) */}
        <group position={[0, 0.02, 0]}>
          <mesh position={[0, 0.65, -0.05]} castShadow>
            <cylinderGeometry args={[0.12, R_TOP + 0.12, 1.3, 36, 1, true, Math.PI * 1.5 + 1.25, Math.PI * 2 - 2.5]} />
            <meshToonMaterial color="#5a6f8f" side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* Cap floor: a ring, so the small gear below shows through the middle */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[0.32, R_TOP + 0.1, 40]} />
          <meshToonMaterial color={WOOD} side={THREE.DoubleSide} />
        </mesh>
        {/* Windshaft, tipped up a little at the front */}
        <Cyl r={0.06} h={1.5} color="#6b4a2f" position={[0, AXLE_Y, 0.42]} rotation={[Math.PI / 2, 0, 0]} ink={0.006} />
        {/* Big gear wheel on the windshaft */}
        {f >= w(87) && (
          <DropIn at={w(88) + 2} height={1.2} position={[0, AXLE_Y, WALLOWER_R]}>
            <group rotation={[Math.PI / 2, 0, 0]}>
              <Cog r={WHEEL_R} teeth={20} color={WOOD_LIGHT} angle={-s} />
            </group>
          </DropIn>
        )}
        {/* Hub and sails */}
        <group position={[0, AXLE_Y, HUB_Z]}>
          <Cyl r={0.13} h={0.18} color="#4a3a2a" rotation={[Math.PI / 2, 0, 0]} ink={0.006} />
          <DropIn at={w(57) + 6} height={1.8}>
            <group rotation={[0, 0, -s]}>
              {[0, 1, 2, 3].map((i) => (
                <Sail key={i} a={(i * Math.PI) / 2} cloth={i % 2 ? "#f2e8d0" : "#efe2c6"} />
              ))}
            </group>
          </DropIn>
        </group>
        {/* Fantail on the back, its blades square to the sails */}
        {f >= w(130) && (
          <DropIn at={w(131) + 2} height={1.2}>
            <Beam p={[0, 0.1, -0.75]} q={[0, 0.8, -1.2]} r={0.03} color={WOOD} />
            <Beam p={[0, 0.95, -0.3]} q={[0, 0.8, -1.2]} r={0.03} color={WOOD} />
            <group position={[0, 0.8, -1.2]}>
              <Cyl r={0.05} h={0.12} color="#4a3a2a" rotation={[0, 0, Math.PI / 2]} ink={0.004} />
              <group rotation={[fan, 0, 0]}>
                {Array.from({ length: 6 }, (_, i) => (
                  <group key={i} rotation={[(i / 6) * Math.PI * 2, 0, 0]}>
                    <Block size={[0.02, 0.3, 0.1]} color={i % 2 ? "#e5484d" : "#f2e8d0"} position={[0, 0.19, 0]} rotation={[0, 0.4, 0]} ink={0.004} />
                  </group>
                ))}
              </group>
            </group>
          </DropIn>
        )}
      </DropIn>
    </group>
  );
};

// The turntable ring the cap sits on, with rollers. It glows when named.
const Turntable: React.FC = () => {
  const f = useCurrentFrame();
  const g = f < w(126) ? 0 : lerp(f, w(126), w(126) + 6, 0, 1) * lerp(f, w(129), w(135), 1, 0);
  return (
    <group position={[0, H + 0.01, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R_TOP + 0.16, 0.045 + 0.03 * g, 8, 48]} />
        <meshBasicMaterial color={mix("#3b3532", "#ffd23f", g)} toneMapped={false} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + capYaw(f) * 0.5;
        return <Ball key={i} r={0.04} color="#6c7580" position={[Math.sin(a) * (R_TOP + 0.16), 0.0, Math.cos(a) * (R_TOP + 0.16)]} ink={0} />;
      })}
    </group>
  );
};

// ---- The drive: small gear on the vertical shaft, the shaft down to the runner, hopper and spout ----
const Drive: React.FC = () => {
  const f = useCurrentFrame();
  const st = stoneAngle(f);
  const grow = lerp(f, w(96), w(100), 0, 1);
  const len = WALLOWER_Y - RUN_TOP;
  return (
    <group>
      {f >= w(91) && (
        <DropIn at={w(92) + 2} height={1.2} position={[0, WALLOWER_Y, 0]}>
          <Cog r={WALLOWER_R} teeth={10} color="#c08a4a" angle={sailAngle(f) * GEAR} t={0.09} />
        </DropIn>
      )}
      {grow > 0 && (
        <group position={[0, WALLOWER_Y - (len * grow) / 2, 0]} rotation={[0, st, 0]}>
          <Cyl r={0.05} h={len * grow} color="#6b4a2f" seg={10} ink={0.006} />
          <Block size={[0.04, len * grow, 0.11]} color="#5b3a22" ink={0} />
        </group>
      )}
      {/* Hopper over the eye of the stone */}
      {f >= w(100) && (
        <group>
          <Cyl r={0.06} rTop={0.24} h={0.3} color={WOOD_LIGHT} position={HOPPER} seg={4} ink={0.006} />
          <Beam p={[HOPPER[0], HOPPER[1] - 0.15, HOPPER[2]]} q={[0.08, RUN_TOP + 0.02, 0.04]} r={0.025} color={WOOD} />
          {/* Flour spout and the sack it fills */}
          <Beam p={[STONE_R * 0.8, DECK + 0.08, STONE_R * 0.65]} q={SPOUT} r={0.04} color={WOOD} />
        </group>
      )}
    </group>
  );
};

// Wheat in at the top, flour out at the bottom.
const Flow: React.FC = () => {
  const f = useCurrentFrame();
  const fill = lerp(f, w(159), END, 0.28, 0.42);
  return (
    <group>
      {f >= w(151) && (
        <>
          <DropIn at={w(152)} height={0.8} position={[0.42, 2.35, 0.2]}>
            <Cyl r={0.16} rTop={0.11} h={0.32} color="#c9a46a" rotation={[0, 0, 2.3]} ink={0.008} />
          </DropIn>
          <Pour a={[0.32, 2.3, 0.18]} b={[HOPPER[0], HOPPER[1] + 0.14, HOPPER[2]]} from={w(152) + 4} color={WHEAT} count={14} size={0.03} period={16} />
          <Pour a={[0.3, HOPPER[1] - 0.15, 0.12]} b={[0.1, RUN_TOP + 0.02, 0.04]} from={w(152) + 12} color={WHEAT} count={5} size={0.022} period={10} />
        </>
      )}
      {f >= w(100) && (
        <group>
          <Cyl r={0.2} rTop={0.17} h={fill} color="#a8875a" position={[SACK[0], fill / 2, SACK[2]]} seg={16} ink={0.008} />
          <Cyl r={0.165} h={0.012} color={FLOUR} position={[SACK[0], fill + 0.001, SACK[2]]} seg={16} ink={0} />
          <Pour a={SPOUT} b={[SACK[0], fill + 0.02, SACK[2]]} from={f >= w(159) ? w(159) : w(103)} color={FLOUR} count={f >= w(159) ? 14 : 5} size={f >= w(159) ? 0.035 : 0.022} period={12} />
        </group>
      )}
    </group>
  );
};

// White streaks blowing past, along the wind.
const Wind: React.FC<{ from?: number }> = ({ from = w(60) }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const y = windYaw(f);
  const dx = -Math.sin(y);
  const dz = -Math.cos(y);
  const fade = lerp(f, from, from + 10, 0, 1);
  return (
    <group>
      {Array.from({ length: 18 }, (_, i) => {
        const t = (((f - from) * 0.012 + hash(i * 2.7)) % 1) * 2 - 1; // −1 upwind … 1 downwind
        const side = (hash(i * 5.3) - 0.5) * 6;
        const h = 1.6 + hash(i * 9.1) * 3.6;
        const along = t * 7;
        const p: V3 = [dx * along - dz * side, h, dz * along + dx * side];
        return (
          <mesh key={i} position={p} rotation={[0, Math.atan2(dx, dz), 0]}>
            <boxGeometry args={[0.05, 0.05, 1.0 + hash(i) * 0.8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6 * fade * Math.sin(((t + 1) / 2) * Math.PI)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const TREES = Array.from({ length: 40 }, (_, i) => {
  const a = hash(i * 3.1) * Math.PI * 2;
  const rad = 7 + hash(i * 7.7) * 8;
  return { p: [Math.cos(a) * rad, 0, Math.sin(a) * rad - 3] as V3, s: 0.5 + hash(i * 1.3) * 0.4 };
}).filter((t) => !(t.p[0] > 2 && t.p[2] > 2)); // keep the hero camera's view clear
const FIELDS: { p: V3; s: [number, number]; r: number }[] = [
  { p: [3.6, 0, 2.6], s: [3, 2.4], r: 0.2 },
  { p: [-3.4, 0, 2.2], s: [2.6, 2.8], r: -0.15 },
  { p: [-3.8, 0, -3.2], s: [3.4, 2.4], r: 0.1 },
  { p: [3.8, 0, -3.4], s: [3.2, 2.6], r: -0.2 },
];

// ---- The countryside ----
export const Land: React.FC<{ at: V3; span?: number }> = ({ at: c, span = 6 }) => {
  const f = useCurrentFrame();
  const d = dusk(f);
  return (
    <group>
      <Lights at={c} span={span} />
      <SkyDome top={mix("#1f6fd1", "#5a4f9a", d)} horizon={mix("#ffe7b0", "#ff9d6a", d)} />
      <Sun position={[18 - 6 * d, 15 - 12 * d, -40]} size={2.2} />
      <Cloud position={[-8, 11, -34]} s={3.2} speed={0.01} />
      <Cloud position={[9, 13, -40]} s={3.8} speed={0.008} />
      <Block size={[200, 0.2, 200]} color="#76a44c" position={[0, -0.1, -40]} ink={0} />
      {[-40, -15, 12, 38].map((x, i) => (
        <mesh key={x} position={[x, -6, -60 - i * 4]} scale={[1.6, 0.6, 1]}>
          <sphereGeometry args={[16 + i * 2, 24, 12]} />
          <meshToonMaterial color="#6f9a6a" />
        </mesh>
      ))}
      {/* A pond, so the land isn't all fields */}
      <mesh position={[-6.5, 0.015, 5.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}>
        <circleGeometry args={[1.4, 32]} />
        <WaterMaterial color="#2f8fd0" scale={6} flow={[0.03, 0.02]} />
      </mesh>
      {/* Wheat fields, in rows */}
      {FIELDS.map((fl, i) => (
        <group key={i} position={fl.p} rotation={[0, fl.r, 0]}>
          <Block size={[fl.s[0], 0.06, fl.s[1]]} color="#d8a943" position={[0, 0.03, 0]} ink={0} />
          {Array.from({ length: Math.floor(fl.s[1] / 0.3) }, (_, k) => (
            <Block key={k} size={[fl.s[0] - 0.1, 0.12, 0.12]} color={k % 2 ? WHEAT : "#f0c75a"} position={[0, 0.1, -fl.s[1] / 2 + 0.15 + k * 0.3]} ink={0} />
          ))}
        </group>
      ))}
      {/* Dirt yard round the mill, and a path */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.9, 40]} />
        <meshToonMaterial color="#c9ad7c" />
      </mesh>
      <Block size={[0.6, 0.012, 6]} color="#c9ad7c" position={[0, 0.003, 4.6]} ink={0} />
      {TREES.map((t, i) => (
        <group key={i} position={t.p} scale={t.s}>
          <Cyl r={0.12} h={1.0} color="#6b4a2f" position={[0, 0.5, 0]} ink={0.01} />
          <mesh position={[0, 1.6, 0]} castShadow>
            <icosahedronGeometry args={[0.8, 0]} />
            <meshToonMaterial color={i % 2 ? "#3f7a34" : "#4d8a3a"} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---- The mill, one fix at a time ----
export const Mill: React.FC = () => {
  const f = useCurrentFrame();
  const up = towerUp(f);
  if (f < w(21)) return <Quern />;
  return (
    <group>
      <Stones />
      <Tower up={up} />
      {up >= 1 && f >= w(55) && (
        <>
          <Turntable />
          <Cap />
        </>
      )}
      <Drive />
      <Flow />
      <Wind />
    </group>
  );
};

export const World: React.FC<{ at: V3; span?: number }> = ({ at: c, span }) => (
  <>
    <Land at={c} span={span} />
    <Mill />
  </>
);
