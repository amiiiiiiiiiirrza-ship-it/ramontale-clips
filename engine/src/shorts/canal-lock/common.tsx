import * as THREE from "three";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, type Ease, type Shot } from "../../kit/Camera";
import type { ShotDef } from "../../kit/Shots";
import { msToFrame } from "../../kit/timeline";
import { RealPost } from "../../kit/real/Post";
import { RealStage, RealWater } from "../../kit/real/Stage";
import { real } from "../../kit/real/textures";
import { tex } from "../../kit/flat/textures";
import WORDS from "./words.json";

// "How a canal lock lifts a ship", semi-real look. One valley, metres. The canal runs along x,
// the ship travels +x. Lower land y=2 (water 0) for x<-20, upper land y=12 (river 10) for x>20.
// Every state is a function of the global frame and the word timings:
//   < w24     the ship is dragged up the slope on rollers; at w20 the hull cracks on the rocks
//   w26-31    the canal is dug toward the hill and fills; the ship floats
//   w44-47    the slope sinks away and the stone lock drops in; gates at w53 / w56
//   w59-67    the ship sails in, the bottom gate closes
//   w80-136   the valve opens, water pours in, the chamber fills, the ship rises
//   w121-145  the top gate won't open until both sides are level, then swings open
//   w148-155  the ship sails out; w156+ top gate closes, the chamber drains, bottom gate opens

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };
export const move = (from: Shot, to: Shot, ease: Ease = "inOut"): Cam => ({ from, to, ease });
export const sh = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], clamp);
const ease = (t: number) => t * t * (3 - 2 * t);
const elerp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * ease(lerp(f, a, b, 0, 1));

// ---- Layout ----
const LOW = 2; // lower ground
const HIGH = 12; // upper ground
const BOT_X = -18; // bottom gate line
const TOP_X = 16; // top gate line
const WALL_TOP = 12.5;
export const groundY = (x: number) => (x < -20 ? LOW : x > 20 ? HIGH : LOW + ((x + 20) / 40) * (HIGH - LOW));
const PITCH = Math.atan2(HIGH - LOW, 40);
export const CAPSTAN: V3 = [19, groundY(19), 9];

// ---- Story state ----
export const digFront = (f: number) => elerp(f, w(26), w(29), -150, -20);
export const lowWater = (f: number) => lerp(f, w(28), w(31), -2.9, 0);
export const slopeSink = (f: number) => elerp(f, w(44), w(47), 0, 18);
const LOCK_AT = () => w(47);
// Chamber water height (0 = lower canal, 10 = upper river).
export const level = (f: number) => {
  if (f < w(86)) return 0;
  if (f < w(161)) {
    const t = lerp(f, w(86), w(136), 0, 1);
    return 10 * (1 - Math.pow(1 - t, 1.6));
  }
  return elerp(f, w(161), w(165) + 20, 10, 0);
};
// Gate angle, degrees: 72 closed (mitred), 0 open (flat against the wall).
export const botGate = (f: number) => {
  if (f < w(165)) return elerp(f, w(63) + 4, w(67) + 6, 0, 72);
  return elerp(f, w(165) + 24, w(165) + 44, 72, 0);
};
export const topGate = (f: number) => {
  let b = 72;
  if (f >= w(121) && f < w(121) + 24) b -= 2.5 * Math.sin(((f - w(121)) / 24) * Math.PI * 4) * (1 - (f - w(121)) / 24);
  if (f >= w(141) + 4) b = elerp(f, w(141) + 4, w(145) + 8, 72, 0);
  if (f >= w(156)) b = elerp(f, w(156), w(159), 0, 72);
  return b;
};
export const valve = (f: number) => (f < w(136) ? lerp(f, w(80), w(80) + 12, 0, 1) : lerp(f, w(136), w(136) + 15, 1, 0));
// Ship: x of its middle, y of its waterline, pitch.
export const ship = (f: number) => {
  if (f < w(24)) {
    let x = lerp(f, 0, w(17), -14, -4);
    const jolt = f >= w(20) ? Math.exp(-(f - w(20)) / 6) * Math.sin((f - w(20)) * 0.9) : 0;
    if (f >= w(20)) x -= lerp(f, w(20), w(20) + 6, 0, 0.6);
    const y = groundY(x) + (1.2 + 0.55) / Math.cos(PITCH);
    return { x, y: y + jolt * 0.15, pitch: PITCH + jolt * 0.02, bob: 0, slope: true };
  }
  let x = Math.min(-60, digFront(f) - 14);
  if (f >= w(59)) x = elerp(f, w(59), w(63), -60, -1);
  if (f >= w(148)) x = elerp(f, w(148), w(155), -1, 70) + lerp(f, w(155), END, 0, 40);
  let y = Math.max(lowWater(f), -1.8);
  if (f >= w(59) && x > -18) y = x > TOP_X ? 10 : level(f);
  if (f >= w(148)) y = 10;
  return { x, y, pitch: 0, bob: f >= w(31) ? 1 : 0, slope: false };
};

// ---- Materials ----
const Stone: React.FC<{ rep: [number, number] }> = ({ rep }) => (
  <meshStandardMaterial color="#e6dccb" map={tex.brick(rep, "#9a8f80")} bumpMap={tex.bump(tex.brick(rep, "#9a8f80"))} bumpScale={0.6} roughness={0.92} />
);
const Wood: React.FC<{ c?: string; rep?: [number, number] }> = ({ c = "#7a5232", rep = [1, 1] }) => (
  <meshStandardMaterial map={tex.wood(c, rep)} bumpMap={tex.bump(tex.wood(c, rep))} bumpScale={0.3} roughness={0.85} />
);
const Steel: React.FC<{ c?: string; rough?: number }> = ({ c = "#a3acb4", rough = 0.45 }) => (
  <meshStandardMaterial map={tex.metal(c, [1, 1])} metalness={0.2} roughness={rough + 0.1} envMapIntensity={0.5} />
);
const Paint: React.FC<{ c: string; rep?: [number, number] }> = ({ c, rep = [1, 1] }) => (
  <meshStandardMaterial map={tex.paint(c, rep)} bumpMap={tex.bump(tex.paint(c, rep))} bumpScale={0.15} roughness={0.55} metalness={0.25} />
);
const Earth: React.FC<{ rep?: [number, number] }> = ({ rep = [0.12, 0.12] }) => (
  <meshStandardMaterial map={real.earth(rep)} bumpMap={real.earth(rep)} bumpScale={1.2} roughness={0.96} color="#cfc2b0" />
);
const Grass: React.FC<{ rep?: [number, number] }> = ({ rep = [0.08, 0.08] }) => <meshStandardMaterial map={real.grass(rep)} roughness={0.95} />;

// Cross-section in (z, y) extruded along x from x0 to x1 (template trick: rotateY(+90°) sends shape x to −z).
const extrudeX = (pts: [number, number][], x0: number, x1: number) => {
  const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false });
  g.rotateY(Math.PI / 2);
  g.translate(x0, 0, 0);
  return g;
};
// Profile in (x, y) extruded along z from z0 to z1.
const extrudeZ = (pts: [number, number][], z0: number, z1: number) => {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false });
  g.translate(0, 0, z0);
  return g;
};
const trench = (ground: number, bed: number): [number, number][] => [[-6, ground], [-4, bed], [4, bed], [6, ground], [6, -4], [-6, -4]];
const SLOPE: [number, number][] = [[-20, LOW], [20, HIGH], [20, -4], [-20, -4]];

// Deterministic scatter.
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const TREES: [number, number, number][] = [];
for (let i = 0; TREES.length < 70 && i < 400; i++) {
  const x = -220 + rnd(i) * 440;
  const z = (rnd(i + 50) > 0.5 ? 1 : -1) * (16 + rnd(i + 99) * 160);
  if (Math.abs(x) < 34 && Math.abs(z) < 26) continue;
  TREES.push([x, z, 0.9 + rnd(i + 7) * 0.8]);
}
const ROCKS: [number, number, number][] = Array.from({ length: 22 }, (_, i) => [-17 + rnd(i + 300) * 34, (rnd(i + 400) - 0.5) * 12, 0.25 + rnd(i + 500) * 0.55]);

// ---- Ground ----
const Ground: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(
    () => ({
      lowTrench: extrudeX(trench(LOW, -3), -600, -20),
      highTrench: extrudeX(trench(HIGH, 7), 20, 600),
      sideA: extrudeZ(SLOPE, 7.5, 400),
      sideB: extrudeZ(SLOPE, -400, -7.5),
      centre: extrudeZ(SLOPE, -7.5, 7.5),
    }),
    [],
  );
  const front = digFront(f);
  const sink = slopeSink(f);
  // The undug canal is a grass lid in 5 m strips; each strip vanishes once the dig front passes it.
  const lids: number[] = [];
  for (let x = -150; x < -20; x += 5) if (x + 5 > front + 0.01) lids.push(x);
  return (
    <>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[-310, -1, s * 203]}>
            <boxGeometry args={[580, 6, 394]} />
            <Grass rep={[58, 40]} />
          </mesh>
          <mesh position={[310, 4, s * 203]}>
            <boxGeometry args={[580, 16, 394]} />
            <Grass rep={[58, 40]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={geo.lowTrench}>
        <Earth />
      </mesh>
      <mesh geometry={geo.highTrench}>
        <Earth />
      </mesh>
      <mesh geometry={geo.sideA}>
        <Grass />
      </mesh>
      <mesh geometry={geo.sideB}>
        <Grass />
      </mesh>
      {f < LOCK_AT() && (
        <group position={[0, -sink, 0]}>
          <mesh geometry={geo.centre}>
            <Earth />
          </mesh>
          {ROCKS.map(([x, z, r], i) => (
            <mesh key={i} position={[x, groundY(x) + r * 0.3, z]} rotation={[i, i * 2.3, 0]} scale={[1, 0.6, 1.2]}>
              <dodecahedronGeometry args={[r, 0]} />
              <meshStandardMaterial color="#8d8a84" roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      )}
      {/* earth dam that closes the river end until the top gate arrives */}
      {f < w(56) && (
        <mesh position={[21, 9.5, 0]}>
          <boxGeometry args={[2, 5, 12]} />
          <Earth />
        </mesh>
      )}
      {lids.map((x) => (
        <mesh key={x} position={[x + 2.5, -0.6, 0]}>
          <boxGeometry args={[5, 5.2, 12]} />
          <Grass rep={[1, 2]} />
        </mesh>
      ))}
      {f >= w(26) - 4 && f < w(29) + 10 && (
        <mesh position={[front - 1, LOW + 0.2, 0]} scale={[3.2, 1.4 * lerp(f, w(29), w(29) + 10, 1, 0.01), 6.5]}>
          <sphereGeometry args={[1, 18, 10]} />
          <Earth rep={[0.5, 0.5]} />
        </mesh>
      )}
    </>
  );
};

const Trees: React.FC = () => (
  <>
    {TREES.map(([x, z, k], i) => (
      <group key={i} position={[x, groundY(x), z]} scale={k * 1.6} rotation={[0, i * 1.7, 0]}>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.18, 0.3, 2.8, 8]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
        </mesh>
        {[[0, 3.6, 0, 1.9], [0.8, 3.0, 0.5, 1.4], [-0.7, 3.2, -0.4, 1.5], [0.1, 4.6, 0.2, 1.3]].map(([fx, fy, fz, r], j) => (
          <mesh key={j} position={[fx, fy, fz]}>
            <icosahedronGeometry args={[r, 2]} />
            <meshStandardMaterial color={j % 2 ? "#3f6b2a" : "#4f7d30"} roughness={0.9} flatShading />
          </mesh>
        ))}
      </group>
    ))}
  </>
);

const Segment: React.FC<{ a: V3; b: V3; r: number; c: string; rope?: boolean }> = ({ a, b, r, c, rope }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  if (len < 0.01) return null;
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 10]} />
      {rope ? <meshStandardMaterial color={c} roughness={0.95} /> : <Steel c={c} rough={0.35} />}
    </mesh>
  );
};

const DropIn: React.FC<{ at: number; height: number; children: React.ReactNode }> = ({ at, height, children }) => {
  const f = useCurrentFrame();
  if (f < at - 10) return null;
  const t = lerp(f, at - 10, at, 0, 1);
  return <group position={[0, (1 - t * t) * height, 0]}>{children}</group>;
};

// ---- The ship: no people. Red below, green above, wooden deck, cream cabin, funnel, crates. ----
const hullShape = (k: number) =>
  new THREE.Shape(
    ([[-9, -1.8], [-8.4, -2.25], [4.5, -2.25], [9, 0], [4.5, 2.25], [-8.4, 2.25], [-9, 1.8]] as [number, number][]).map(
      ([x, z]) => new THREE.Vector2(x * k, z * k),
    ),
  );
const slab = (k: number, y0: number, h: number) => {
  const g = new THREE.ExtrudeGeometry(hullShape(k), { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return g;
};
const Ship: React.FC<{ cracked: number; slope: boolean }> = ({ cracked, slope }) => {
  const g = useMemo(() => ({ red: slab(1, -1.2, 1.4), green: slab(1.003, 0.2, 0.75), rim: slab(1.012, 0.92, 0.12), deck: slab(0.95, 0.9, 0.12) }), []);
  return (
    <group>
      <mesh geometry={g.red}>
        <Paint c="#a8342b" rep={[0.3, 0.3]} />
      </mesh>
      <mesh geometry={g.green}>
        <Paint c="#2f5a3e" rep={[0.3, 0.3]} />
      </mesh>
      <mesh geometry={g.rim}>
        <Paint c="#e9e2cf" rep={[0.3, 0.3]} />
      </mesh>
      <mesh geometry={g.deck}>
        <Wood c="#9a6a3e" rep={[0.25, 0.25]} />
      </mesh>
      {/* cabin */}
      <mesh position={[-5, 2.1, 0]}>
        <boxGeometry args={[4.4, 2.2, 3.4]} />
        <Paint c="#efe6cf" rep={[1, 1]} />
      </mesh>
      <mesh position={[-5, 3.28, 0]}>
        <boxGeometry args={[4.9, 0.18, 3.9]} />
        <Paint c="#2f5a3e" />
      </mesh>
      {[-6.3, -4.9, -3.5].map((x) =>
        [1, -1].map((s) => (
          <mesh key={`${x}${s}`} position={[x, 2.3, s * 1.71]}>
            <boxGeometry args={[0.8, 0.7, 0.04]} />
            <meshPhysicalMaterial color="#1a2a33" roughness={0.05} clearcoat={1} envMapIntensity={1} />
          </mesh>
        )),
      )}
      <mesh position={[-2.79, 2.3, 0]}>
        <boxGeometry args={[0.04, 0.7, 2.2]} />
        <meshPhysicalMaterial color="#1a2a33" roughness={0.05} clearcoat={1} envMapIntensity={1} />
      </mesh>
      {/* funnel */}
      <mesh position={[-5.6, 4.1, 0]}>
        <cylinderGeometry args={[0.42, 0.48, 1.6, 20]} />
        <Paint c="#1f2326" />
      </mesh>
      <mesh position={[-5.6, 4.55, 0]}>
        <cylinderGeometry args={[0.435, 0.435, 0.35, 20]} />
        <Paint c="#a8342b" />
      </mesh>
      {/* crates */}
      {[[0.5, 0.9, 0.7], [2.2, 0.9, -0.6], [1.2, 0.9, -0.9], [3.6, 0.9, 0.4], [1.4, 2.0, 0.2]].map(([x, s, z], i) => (
        <mesh key={i} position={[x, 1 + s / 2 + (i === 4 ? 0.9 : 0), z]} rotation={[0, i * 0.4, 0]}>
          <boxGeometry args={[s * 1.4, s, s * 1.2]} />
          <Wood c={i % 2 ? "#b88a52" : "#a77a45"} rep={[1, 1]} />
        </mesh>
      ))}
      {/* bow post */}
      <mesh position={[8.4, 1.3, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.8, 10]} />
        <Steel c="#5b6168" />
      </mesh>
      {/* rollers when on land */}
      {slope &&
        [-6, -3, 0, 3, 6].map((x) => (
          <mesh key={x} position={[x, -1.47, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 5.4, 12]} />
            <Wood c="#8a6440" rep={[1, 1]} />
          </mesh>
        ))}
      {/* cracks in the hull */}
      {cracked > 0 &&
        [1, -1].map((s) =>
          [[-1, -0.8, 0.5], [-0.2, -0.5, -0.6], [0.6, -0.95, 0.9], [2.5, -0.7, -0.4], [3.2, -0.5, 0.7]].map(([x, y, r], i) => (
            <mesh key={`${s}${i}`} position={[x, y, s * 2.262]} rotation={[0, 0, r]} scale={[cracked, 1, 1]} userData={{ noShadow: true }}>
              <boxGeometry args={[1.1, 0.06, 0.02]} />
              <meshStandardMaterial color="#120c0a" roughness={1} />
            </mesh>
          )),
        )}
    </group>
  );
};

const ShipNow: React.FC = () => {
  const f = useCurrentFrame();
  const s = ship(f);
  if (!s.slope && s.x < -175) return null;
  const bob = s.bob ? Math.sin(f / 22) * 0.06 : 0;
  const roll = s.bob ? Math.sin(f / 31) * 0.012 : 0;
  const cracked = f >= w(20) ? lerp(f, w(20), w(20) + 4, 0.2, 1) : 0;
  // Rope from the bow to the capstan at the top of the slope.
  const p = s.pitch;
  const bow: V3 = [s.x + 8.4 * Math.cos(p) - 1.6 * Math.sin(p), s.y + 8.4 * Math.sin(p) + 1.6 * Math.cos(p), 0];
  return (
    <>
      <group position={[s.x, s.y + bob, 0]} rotation={[roll, 0, s.pitch]}>
        <Ship cracked={cracked} slope={s.slope} />
      </group>
      {s.slope && <Segment a={bow} b={[CAPSTAN[0], CAPSTAN[1] + 0.9, CAPSTAN[2]]} r={0.07} c="#c9b48a" rope />}
      {s.slope && f >= w(20) && f < w(20) + 30 &&
        Array.from({ length: 9 }, (_, i) => {
          const t = (f - w(20)) / 30;
          const x0 = s.x + 1 + (i - 4) * 0.8;
          const vx = (rnd(i + 900) - 0.5) * 6, vz = (rnd(i + 950) - 0.5) * 9, vy = 3 + rnd(i + 990) * 4;
          const y0 = groundY(x0) + 0.3;
          return (
            <mesh key={i} position={[x0 + vx * t, Math.max(groundY(x0 + vx * t), y0 + vy * t - 9 * t * t), vz * t]} rotation={[i + t * 6, i, 0]}>
              <dodecahedronGeometry args={[0.18 + rnd(i) * 0.15, 0]} />
              <meshStandardMaterial color={i % 3 ? "#8d8a84" : "#2f5a3e"} roughness={0.9} flatShading />
            </mesh>
          );
        })}
    </>
  );
};

const Capstan: React.FC = () => (
  <group position={CAPSTAN}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.55, 0.7, 1.4, 16]} />
      <Wood c="#6b4a2c" rep={[1, 1]} />
    </mesh>
    {[0, 1].map((i) => (
      <mesh key={i} position={[0, 1.2, 0]} rotation={[0, i * Math.PI / 2 + 0.3, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 4, 8]} />
        <Wood c="#8a6440" rep={[1, 1]} />
      </mesh>
    ))}
  </group>
);

// ---- The lock: two stone walls, a floor, a head wall (sill) under the top gate ----
const Lock: React.FC = () => (
  <>
    {[1, -1].map((s) => (
      <group key={s}>
        <mesh position={[0, (WALL_TOP - 3) / 2, s * 6.25]}>
          <boxGeometry args={[44, WALL_TOP + 3, 2.5]} />
          <Stone rep={[11, 4]} />
        </mesh>
        <mesh position={[0, WALL_TOP + 0.12, s * 6.25]}>
          <boxGeometry args={[44.4, 0.25, 2.8]} />
          <meshStandardMaterial map={tex.concrete([8, 1], "#cfc6b6")} roughness={0.9} />
        </mesh>
        {/* bollards */}
        {[-14, -4, 6].map((x) => (
          <mesh key={x} position={[x, WALL_TOP + 0.55, s * 5.6]}>
            <cylinderGeometry args={[0.22, 0.28, 0.6, 12]} />
            <Paint c="#1f2326" />
          </mesh>
        ))}
      </group>
    ))}
    <mesh position={[0, -3.25, 0]}>
      <boxGeometry args={[44, 0.5, 10]} />
      <Stone rep={[11, 3]} />
    </mesh>
    <mesh position={[19, 2, 0]}>
      <boxGeometry args={[6, 10, 10]} />
      <Stone rep={[2, 3]} />
    </mesh>
  </>
);

// One mitre-gate leaf. Hinge at (gx, y0, s*4.6); beta 72 = closed, 0 = open (flat to the wall).
const L = 4.84;
const Leaf: React.FC<{ gx: number; y0: number; y1: number; s: number; beta: number; paddle?: number }> = ({ gx, y0, y1, s, beta, paddle }) => {
  const b = THREE.MathUtils.degToRad(beta);
  const dx = Math.cos(b), dz = -s * Math.sin(b);
  const rot = Math.atan2(dx, dz);
  const h = y1 - y0;
  const down = s; // local +x points downstream for s=+1, upstream for s=-1
  return (
    <group position={[gx, y0, s * 4.6]} rotation={[0, rot, 0]}>
      <mesh position={[0, h / 2, L / 2]}>
        <boxGeometry args={[0.7, h, L]} />
        <Wood c="#5e4128" rep={[1, Math.max(1, h / 3)]} />
      </mesh>
      {/* steel straps */}
      {Array.from({ length: Math.max(2, Math.floor(h / 4)) }, (_, i) => (
        <mesh key={i} position={[0, 1 + i * 4, L / 2]}>
          <boxGeometry args={[0.74, 0.12, L]} />
          <Steel c="#3c4248" />
        </mesh>
      ))}
      {/* walkway rail + balance beam */}
      <mesh position={[0, h + 0.5, -3]}>
        <boxGeometry args={[0.4, 0.4, 6]} />
        <Wood c="#e8e1d0" rep={[1, 1]} />
      </mesh>
      <mesh position={[0, h + 0.05, L / 2]}>
        <boxGeometry args={[0.9, 0.1, L]} />
        <Wood c="#8a6440" rep={[1, 1]} />
      </mesh>
      {paddle !== undefined && (
        <>
          <mesh position={[down * 0.37, 8.2 - y0 + paddle * 0.9, 2.31]}>
            <boxGeometry args={[0.06, 1.0, 1.2]} />
            <Steel c="#2a2f34" />
          </mesh>
          <mesh position={[down * 0.42, h + 0.6 + paddle * 0.9, 2.31]}>
            <boxGeometry args={[0.12, 1.6, 0.12]} />
            <Steel c="#b8902f" />
          </mesh>
        </>
      )}
    </group>
  );
};

// Water pouring through the open paddles: a glassy arcing tube from the gate down to the surface.
const Jet: React.FC<{ z: number; lvl: number; k: number }> = ({ z, lvl, k }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const strength = Math.sqrt(Math.max(0, (10 - lvl) / 10));
    const vx = 7 * strength + 0.5;
    const drop = Math.max(0.2, 8.2 - lvl);
    const T = Math.sqrt(drop / 4.9);
    const pts = Array.from({ length: 10 }, (_, i) => {
      const t = (i / 9) * T;
      return new THREE.Vector3(TOP_X + 0.2 - vx * t, 8.2 - 4.9 * t * t, z);
    });
    return { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.42 * k, 10, false), land: pts[9] };
  }, [z, lvl, k]);
  return (
    <>
      <mesh geometry={geo.g} userData={{ noShadow: true }}>
        <meshPhysicalMaterial color="#d8eefc" roughness={0.05} transparent opacity={0.55} emissive="#7fb8e0" emissiveIntensity={0.12} clearcoat={1} side={THREE.DoubleSide} />
      </mesh>
      <Splash at={[geo.land.x, lvl + 0.05, z]} k={k} f={f} />
    </>
  );
};
const Splash: React.FC<{ at: V3; k: number; f: number }> = ({ at, k, f }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 10) % 30) / 30;
      return (
        <mesh key={i} position={at} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
          <ringGeometry args={[0.6 + t * 2.6 * k, 0.8 + t * 2.6 * k, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={(1 - t) * 0.7 * k} />
        </mesh>
      );
    })}
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={`b${i}`} scale={[1.5, 0.35, 1.5]} position={[at[0] + (rnd(i + 70) - 0.5) * 1.6, at[1] + 0.1 + Math.abs(Math.sin(f / 5 + i)) * 0.35 * k, at[2] + (rnd(i + 80) - 0.5) * 1.6]} userData={{ noShadow: true }}>
        <sphereGeometry args={[0.32 + rnd(i) * 0.25, 10, 8]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.6} />
      </mesh>
    ))}
  </>
);

// ---- Explainer overlays in the world ----
const Glow: React.FC<{ c?: string; i?: number; o?: number }> = ({ c = "#ffd23f", i = 1.6, o = 1 }) => (
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} roughness={0.4} transparent={o < 1} opacity={o} />
);
const Measure: React.FC = () => {
  const f = useCurrentFrame();
  if (f < w(38) || f > w(43) + 10) return null;
  const grow = lerp(f, w(38), w(39) + 6, 0.01, 1);
  const out = lerp(f, w(43), w(43) + 10, 1, 0);
  return (
    <group position={[-21, 0, 6.5]} scale={[1, 1, 1]} userData={{ noShadow: true }}>
      <mesh position={[0, (10 * grow) / 2, 0]} userData={{ noShadow: true }}>
        <boxGeometry args={[0.35, 10 * grow, 0.35]} />
        <Glow o={out} />
      </mesh>
      {[0, 10].map((y) => (
        <mesh key={y} position={[0, y * grow, 0]} userData={{ noShadow: true }}>
          <boxGeometry args={[0.35, 0.25, 4]} />
          <Glow o={out} />
        </mesh>
      ))}
    </group>
  );
};
const PushArrows: React.FC = () => {
  const f = useCurrentFrame();
  if (f < w(125) || f > w(131) + 8) return null;
  const o = Math.min(lerp(f, w(125), w(125) + 6, 0, 1), lerp(f, w(131), w(131) + 8, 1, 0));
  return (
    <>
      {[-2.4, 0, 2.4].map((z, i) => {
        const x = 22 - ((f / 2 + i * 4) % 6);
        return (
          <group key={z} position={[x, 11, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh userData={{ noShadow: true }}>
              <coneGeometry args={[0.7, 1.4, 16]} />
              <Glow o={o} c="#ffb020" />
            </mesh>
            <mesh position={[0, -1.3, 0]} userData={{ noShadow: true }}>
              <cylinderGeometry args={[0.22, 0.22, 1.6, 10]} />
              <Glow o={o} c="#ffb020" />
            </mesh>
          </group>
        );
      })}
    </>
  );
};
const LevelLine: React.FC = () => {
  const f = useCurrentFrame();
  if (f < w(133) || f > w(140) + 8) return null;
  const o = Math.min(lerp(f, w(133), w(133) + 8, 0, 1), lerp(f, w(140), w(140) + 8, 1, 0));
  return (
    <>
      {[-4.92, 4.92].map((z) => (
        <mesh key={z} position={[TOP_X, 10.05, z]} userData={{ noShadow: true }}>
          <boxGeometry args={[16, 0.22, 0.12]} />
          <Glow o={o} c="#7cf0ff" i={2} />
        </mesh>
      ))}
    </>
  );
};
// Drain: white water boiling out below the bottom gate.
const Boil: React.FC = () => {
  const f = useCurrentFrame();
  if (f < w(161) + 4 || f > w(165) + 30) return null;
  const k = Math.min(lerp(f, w(161) + 4, w(161) + 14, 0, 1), lerp(f, w(165) + 10, w(165) + 30, 1, 0));
  return (
    <group>
      {Array.from({ length: 26 }, (_, i) => (
        <mesh key={i} scale={[1.2 + rnd(i + 5) * 1.4, 0.25, 0.8 + rnd(i + 6) * 1.2]} position={[BOT_X - 2 - rnd(i + 10) * 9, 0.05 + Math.abs(Math.sin(f / 4 + i * 1.3)) * 0.12 * k, (rnd(i + 20) - 0.5) * 8]} userData={{ noShadow: true }}>
          <sphereGeometry args={[(0.35 + rnd(i) * 0.4) * k, 10, 8]} />
          <meshStandardMaterial color="#e8f4fa" roughness={0.8} transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ))}
      <Splash at={[BOT_X - 4, 0.06, 0]} k={k * 1.4} f={f} />
    </group>
  );
};

// ---- The whole valley ----
export const World: React.FC = () => {
  const f = useCurrentFrame();
  const lvl = level(f);
  const lockIn = f >= LOCK_AT();
  const lowEnd = lockIn ? BOT_X : -20;
  const highStart = f >= w(56) ? TOP_X : 22;
  const k = sunFor();
  const v = valve(f);
  const jetK = v * lerp(lvl, 7.2, 8.2, 1, 0);
  return (
    <>
      <Ground />
      <Trees />
      {f < w(24) && <Capstan />}
      <ShipNow />

      {f >= LOCK_AT() - 10 && (
        <DropIn at={LOCK_AT()} height={26}>
          <Lock />
        </DropIn>
      )}
      {f >= w(53) - 10 && (
        <DropIn at={w(53)} height={18}>
          {[1, -1].map((s) => (
            <Leaf key={s} gx={BOT_X} y0={-3} y1={12.6} s={s} beta={botGate(f)} />
          ))}
        </DropIn>
      )}
      {f >= w(56) - 10 && (
        <DropIn at={w(56)} height={18}>
          {[1, -1].map((s) => (
            <Leaf key={s} gx={TOP_X} y0={7} y1={12.6} s={s} beta={topGate(f)} paddle={v} />
          ))}
        </DropIn>
      )}
      {f >= w(80) + 4 && jetK > 0.02 && [2.4, -2.4].map((z) => <Jet key={z} z={z} lvl={lvl} k={jetK} />)}
      {f >= w(80) + 4 && v > 0.05 && lvl >= 7.2 && lvl < 9.9 && <Splash at={[TOP_X - 2.5, lvl + 0.05, 0]} k={v * lerp(lvl, 9, 9.9, 1, 0.2)} f={f} />}

      <Measure />
      <PushArrows />
      <LevelLine />
      <Boil />

      {f >= w(28) && <RealWater at={[lowEnd - 300, lowWater(f), 0]} width={600} depth={10.6} size={3} {...k} />}
      <RealWater at={[highStart + 300, 10, 0]} width={600} depth={10.6} size={3} {...k} />
      {lockIn && <RealWater at={[(BOT_X + TOP_X) / 2, lvl, 0]} width={TOP_X - BOT_X + 0.2} depth={10.2} size={3} {...k} />}
    </>
  );
};

// ---- Light: one sunny day, sun from the camera side (+z, a little +x) ----
type Sky = { elevation: number; azimuth: number; sun: number; env: number; zenith: string; horizon: string; skyBright: number; exposure: number };
const DAY: Sky = { elevation: 34, azimuth: 25, sun: 3.2, env: 1.1, zenith: "#2f6fc0", horizon: "#bcd6ea", skyBright: 1.7, exposure: 0.6 };
export const skyAt = (_f: number): Sky => DAY;
const sunFor = () => ({ elevation: DAY.elevation, azimuth: DAY.azimuth });

export const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#9fb6c9" }}>
      <ThreeCanvas width={width} height={height} shadows>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const S = (n: number, next: number | null, cam: Cam, over?: React.ReactNode, punches?: number[], center: V3 = [0, 4, 0], span = 45): ShotDef => {
  const start = n === 0 ? 0 : w(n);
  const end = next === null ? END : w(next);
  const k = skyAt(start);
  return {
    start,
    render: () => (
      <>
        <Canvas>
          <RealStage elevation={k.elevation} azimuth={k.azimuth} sun={k.sun} env={k.env} zenith={k.zenith} horizon={k.horizon} skyBright={k.skyBright} center={center} span={span} far={1200} />
          <CameraRig {...cam} start={Math.max(0, start - 6)} end={end} punches={punches} />
          <World />
          <RealPost ao={1} aoRadius={1.5} bloom={0.15} exposure={k.exposure} />
        </Canvas>
        {over}
      </>
    ),
  };
};
