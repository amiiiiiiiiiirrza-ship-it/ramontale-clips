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

// "Why towns build water towers", semi-real look. One town, one world, metres.
// Every state is a function of the global frame and the word timings, so every shot shows the
// same place at the same moment:
//   < w26     a handcart hauls buckets from the river          (takes all day)
//   w26-50    the well drops in; carts haul from the well
//   w51-85    pipes to every house, taps stay dry, then a pump
//   w85-108   taps run; morning rush, pressure falls to a trickle
//   w116-141  tower drops in, legs push the tank above the roofs, gravity feeds the taps
//   w141-end  dusk, power cut, pump stops, tank keeps the taps running all night

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };
export const move = (from: Shot, to: Shot, ease: Ease = "inOut"): Cam => ({ from, to, ease });

// The town was laid out on a small grid first; K turns those numbers into metres.
const K = 4;
const sc = (p: V3): V3 => [p[0] * K, p[1] * K, p[2] * K];
// Camera in layout units: `k` pushes the camera back along its line of sight.
export const sh = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });
export const shot = (pos: V3, look: V3, fov = 40, k = 1.9): Shot => {
  const L = sc(look);
  const P = sc(pos);
  return { pos: [0, 1, 2].map((i) => L[i] + (P[i] - L[i]) * k) as V3, look: L, fov };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], clamp);

// ---- Layout (metres). Well at the origin, river along x behind the town (−z). ----
const RIVER_Z = -27;
const RIVER_W = 9;
export const PUMP: V3 = [3.4, 0, 0.4];
export const TOWER: V3 = [5.2, 0, -8.4];
const LEG_H = 11;
const TANK_R = 2.5;
const TANK_H = 3.4;
const HOUSE_SPOTS: { p: V3; c: string; roof: string }[] = [
  { p: [-10, 0, 2.8], c: "#efe2c8", roof: "#a4483a" },
  { p: [10.4, 0, 4], c: "#e3e6e2", roof: "#4c5f7a" },
  { p: [-6.4, 0, 11.6], c: "#ecd5b0", roof: "#5f6e4a" },
  { p: [5.2, 0, 12], c: "#efe0dc", roof: "#a4483a" },
  { p: [-12, 0, -6.4], c: "#efe2c8", roof: "#7a5848" },
  { p: [14.4, 0, -4.8], c: "#e3e6e2", roof: "#a4483a" },
];
// Each house faces the well; its tap stands on the well side of the door.
export const HOUSES = HOUSE_SPOTS.map((h) => {
  const d = Math.hypot(h.p[0], h.p[2]);
  const ux = -h.p[0] / d;
  const uz = -h.p[2] / d;
  const r = Math.atan2(ux, uz);
  const tap: V3 = [h.p[0] + ux * 3.2 + uz * 1.1, 0, h.p[2] + uz * 3.2 - ux * 1.1];
  const start: V3 = [ux * -1.4, 0.14, uz * -1.4];
  return { ...h, r, tap, pipe: [start, [tap[0], 0.14, tap[2]], [tap[0], 1.15, tap[2]]] as V3[] };
});
const RISER: V3[] = [
  [PUMP[0] + 0.6, 0.18, PUMP[2] - 0.4],
  [TOWER[0] + 0.3, 0.18, TOWER[2] + TANK_R + 0.5],
  [TOWER[0] + 0.3, LEG_H + TANK_H + 0.6, TOWER[2] + TANK_R + 0.5],
  [TOWER[0] + 0.3, LEG_H + TANK_H + 0.6, TOWER[2] + 1],
];
const DOWNPIPE: V3[] = [
  [TOWER[0] - 0.6, LEG_H, TOWER[2]],
  [TOWER[0] - 0.6, 0.18, TOWER[2]],
  [1.0, 0.18, -1.8],
];

// ---- Story state, all keyed off words ----
export const morning = (f: number) => (f < w(108) ? lerp(f, w(91), w(95), 0, 1) : lerp(f, w(108), w(113), 1, 0));
export const night = (f: number) => lerp(f, w(140), w(146), 0, 1);
// How hard each tap runs (0 dry … 1 full).
export const stream = (f: number, i: number) => {
  if (f < w(90)) return lerp(f, w(85) + 2, w(87), 0, 1);
  if (f < w(96)) return lerp(f, w(90), w(91), 1, 0);
  if (f < w(103)) return lerp(f, w(97) + i * 2, w(97) + i * 2 + 3, 0, 1);
  if (f < w(132)) return lerp(f, w(103), w(107), 1, 0.12);
  return lerp(f, w(132), w(135), 0.12, 1);
};
export const pressure = (f: number) => {
  if (f < w(103)) return lerp(f, w(85), w(86) + 4, 0, 1);
  if (f < w(132)) return lerp(f, w(103), w(107), 1, 0.15);
  return lerp(f, w(132), w(135), 0.15, 1);
};
export const towerUp = (f: number) => lerp(f, w(119), w(124) + 4, 0, 1);
export const tankLevel = (f: number) => (f < w(150) ? lerp(f, w(126), w(132), 0, 0.9) : lerp(f, w(150), END, 0.9, 0.78));
const pumpStop = () => w(150);
const lightsOut = () => w(146);

// ---- Materials ----
const Plaster: React.FC<{ c: string; rep?: [number, number] }> = ({ c, rep = [1.2, 0.9] }) => (
  <meshStandardMaterial map={tex.concrete(rep, c)} bumpMap={tex.bump(tex.concrete(rep, c))} bumpScale={0.25} roughness={0.92} />
);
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
const WaterSurf: React.FC<{ c?: string; o?: number }> = ({ c = "#4b7d92", o = 0.92 }) => (
  <meshPhysicalMaterial color={c} roughness={0.08} metalness={0} clearcoat={1} clearcoatRoughness={0.06} transparent opacity={o} envMapIntensity={0.6} />
);

// ---- Ground: grass town, dirt square around the well, a river cut behind ----
const Ground: React.FC = () => {
  const bankGeo = useMemo(() => {
    // Cross-section in (z, y), extruded along x: town bank, river bed, far bank.
    const a = RIVER_Z + RIVER_W / 2;
    const b = RIVER_Z - RIVER_W / 2;
    const pts: [number, number][] = [[a + 2, 0], [a, -0.7], [a - 1.2, -2.2], [b + 1.2, -2.2], [b, -0.7], [b - 2, 0], [b - 2, -3], [a + 2, -3]];
    // rotateY(+90°) sends shape x to world −z, so feed −z.
    const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 600, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    g.translate(-300, 0, 0);
    return g;
  }, []);
  return (
    <>
      {/* town side */}
      <mesh position={[0, 0, (RIVER_Z + RIVER_W / 2 + 2 + 300) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 300 - (RIVER_Z + RIVER_W / 2 + 2)]} />
        <meshStandardMaterial map={real.grass([60, 30])} roughness={0.95} />
      </mesh>
      {/* far side */}
      <mesh position={[0, 0, (RIVER_Z - RIVER_W / 2 - 2 - 400) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 400 + (RIVER_Z - RIVER_W / 2 - 2)]} />
        <meshStandardMaterial map={real.grass([60, 40])} roughness={0.95} />
      </mesh>
      <mesh geometry={bankGeo}>
        <meshStandardMaterial map={real.earth([0.25, 0.25])} bumpMap={real.earth([0.25, 0.25])} bumpScale={1} roughness={0.96} color="#cbbba4" />
      </mesh>
      {/* dirt square around the well */}
      <mesh position={[0, 0.02, 1]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: false }}>
        <circleGeometry args={[7.5, 48]} />
        <meshStandardMaterial map={real.earth([1.4, 1.4])} bumpMap={real.earth([1.4, 1.4])} bumpScale={0.6} roughness={0.97} color="#d8c7ac" />
      </mesh>
    </>
  );
};

const Path: React.FC<{ a: V3; b: V3; wd?: number }> = ({ a, b, wd = 1.8 }) => {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return (
    <mesh position={[(a[0] + b[0]) / 2, 0.015, (a[2] + b[2]) / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(b[0] - a[0], b[2] - a[2])]}>
      <planeGeometry args={[wd, len]} />
      <meshStandardMaterial map={real.earth([0.3, len / 6])} roughness={0.97} color="#d8c7ac" />
    </mesh>
  );
};

const TREES: [number, number, number][] = [
  [-22, -14, 1.3], [-28, 6, 1.5], [-24, 20, 1.2], [-6, -18, 1.0], [12, -17, 1.1], [24, -12, 1.4],
  [26, 10, 1.3], [20, 24, 1.5], [-16, 28, 1.4], [4, 30, 1.2], [-36, -6, 1.6], [36, -2, 1.6],
  [-30, -42, 1.7], [-12, -44, 1.5], [6, -40, 1.6], [24, -46, 1.8], [40, -38, 1.6], [-46, -36, 1.8],
];
const Trees: React.FC = () => (
  <>
    {TREES.map(([x, z, k], i) => (
      <group key={i} position={[x, 0, z]} scale={k} rotation={[0, i * 1.7, 0]}>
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

// ---- House: plaster box, tiled gable roof, wooden door, glass windows that light up at dusk ----
const HW = 4.2, HD = 4.4, HH = 3;
const roofGeo = () => {
  const s = new THREE.Shape([new THREE.Vector2(-HW / 2 - 0.4, 0), new THREE.Vector2(HW / 2 + 0.4, 0), new THREE.Vector2(0, 1.9)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: HD + 0.7, bevelEnabled: false });
  g.translate(0, 0, -(HD + 0.7) / 2);
  return g;
};
const Window: React.FC<{ p: V3; ry?: number; lit: number }> = ({ p, ry = 0, lit }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh>
      <boxGeometry args={[0.95, 1.05, 0.08]} />
      <meshStandardMaterial color="#efe7d8" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0, 0.03]}>
      <boxGeometry args={[0.78, 0.88, 0.04]} />
      <meshPhysicalMaterial color={lit > 0 ? "#3a2a14" : "#1d2a33"} roughness={0.05} metalness={0.2} clearcoat={1} emissive="#ffb35c" emissiveIntensity={lit * 2.2} />
    </mesh>
    <mesh position={[0, 0, 0.07]}>
      <boxGeometry args={[0.05, 0.88, 0.03]} />
      <meshStandardMaterial color="#efe7d8" />
    </mesh>
  </group>
);
const House: React.FC<{ i: number; p: V3; r: number; c: string; roof: string }> = ({ i, p, r, c, roof }) => {
  const f = useCurrentFrame();
  const geo = useMemo(roofGeo, []);
  const lit = f >= w(141) + i * 2 && f < lightsOut() + (i % 3) ? lerp(f, w(141) + i * 2, w(141) + i * 2 + 4, 0, 1) : 0;
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[HW + 0.2, 0.5, HD + 0.2]} />
        <Stone rep={[2, 0.25]} />
      </mesh>
      <mesh position={[0, HH / 2, 0]}>
        <boxGeometry args={[HW, HH, HD]} />
        <Plaster c={c} />
      </mesh>
      {/* gable ends */}
      <mesh geometry={geo} position={[0, HH, 0]}>
        <meshStandardMaterial map={tex.brick([0.9, 1.6], roof)} bumpMap={tex.bump(tex.brick([0.9, 1.6], roof))} bumpScale={0.7} roughness={0.8} />
      </mesh>
      <mesh position={[1.1, HH + 1.5, -0.8]}>
        <boxGeometry args={[0.55, 1.6, 0.55]} />
        <Stone rep={[0.4, 0.8]} />
      </mesh>
      {/* door faces the well (+z) */}
      <mesh position={[-0.6, 1.05, HD / 2 + 0.03]}>
        <boxGeometry args={[0.95, 2.0, 0.08]} />
        <Wood c="#6b4128" rep={[0.5, 1]} />
      </mesh>
      <mesh position={[-0.6, 2.12, HD / 2 + 0.06]}>
        <boxGeometry args={[1.2, 0.14, 0.14]} />
        <Wood c="#5a3a24" />
      </mesh>
      <Window p={[1.05, 1.75, HD / 2 + 0.02]} lit={lit} />
      <Window p={[HW / 2 + 0.02, 1.75, 0.6]} ry={Math.PI / 2} lit={lit} />
      <Window p={[-HW / 2 - 0.02, 1.75, 0.6]} ry={-Math.PI / 2} lit={lit} />
    </group>
  );
};

// ---- Well: stone ring, dark water inside, timber frame with a little roof, rope and bucket ----
const Well: React.FC = () => {
  const ring = useMemo(() => {
    const prof = [new THREE.Vector2(0.95, 0), new THREE.Vector2(1.25, 0), new THREE.Vector2(1.25, 1.0), new THREE.Vector2(1.3, 1.0), new THREE.Vector2(1.3, 1.15), new THREE.Vector2(0.9, 1.15), new THREE.Vector2(0.9, 1.0), new THREE.Vector2(0.95, 1.0), new THREE.Vector2(0.95, 0)];
    return new THREE.LatheGeometry(prof, 40);
  }, []);
  const roof = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(-1.4, 0), new THREE.Vector2(1.4, 0), new THREE.Vector2(0, 0.9)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false });
    g.translate(0, 0, -0.5);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={ring}>
        <Stone rep={[7, 2.2]} />
      </mesh>
      <mesh position={[0, 0.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 32]} />
        <WaterSurf c="#14303c" o={1} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, 1.6, 0]}>
          <boxGeometry args={[0.14, 2.3, 0.14]} />
          <Wood rep={[0.2, 1]} />
        </mesh>
      ))}
      <mesh position={[0, 2.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 2.3, 10]} />
        <Wood rep={[0.2, 1]} />
      </mesh>
      <mesh geometry={roof} position={[0, 2.75, 0]}>
        <meshStandardMaterial map={tex.wood("#6b4a30", [0.6, 0.6])} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.8, 4]} />
        <meshStandardMaterial color="#c9b48a" />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.2, 0.16, 0.32, 14]} />
        <Steel c="#7c8792" />
      </mesh>
    </group>
  );
};

// ---- Handcart with two buckets (no driver; it just rolls) ----
const Cart: React.FC<{ p: V3; r: number; full: boolean; roll: number }> = ({ p, r, full, roll }) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh position={[0, 0.62, 0]}>
      <boxGeometry args={[1.3, 0.14, 1.9]} />
      <Wood rep={[1, 1]} />
    </mesh>
    {[-0.75, 0.75].map((x) => (
      <group key={x} position={[x, 0.45, 0.3]} rotation={[roll, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.4, 0.06, 8, 20]} />
          <Wood c="#5b3a22" />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} rotation={[(k * Math.PI) / 4, 0, 0]}>
            <boxGeometry args={[0.05, 0.8, 0.05]} />
            <Wood c="#4a2f1c" />
          </mesh>
        ))}
      </group>
    ))}
    {[-0.45, 0.45].map((x) => (
      <mesh key={x} position={[x, 0.7, -1.6]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.08, 0.08, 1.6]} />
        <Wood />
      </mesh>
    ))}
    {[-0.33, 0.33].map((x, i) => (
      <group key={x} position={[x, 0.69, i ? 0.4 : -0.3]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.36, 0.3, 0.6, 18, 1, true]} />
          <meshStandardMaterial color="#9aa4ae" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3, 18]} />
          <meshStandardMaterial color="#6f7780" metalness={0.8} roughness={0.4} />
        </mesh>
        {full && (
          <mesh position={[0, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.35, 18]} />
            <WaterSurf />
          </mesh>
        )}
      </group>
    ))}
  </group>
);
const Shuttle: React.FC<{ a: V3; b: V3; trip: number; phase?: number; from?: number }> = ({ a, b, trip, phase = 0, from = 0 }) => {
  const f = useCurrentFrame();
  const u = ((f - from) / trip + phase) % 2;
  const out = u < 1;
  const k = out ? u : 2 - u;
  const e = k * k * (3 - 2 * k);
  const p: V3 = [a[0] + (b[0] - a[0]) * e, Math.abs(Math.sin(f * 0.5)) * 0.04, a[2] + (b[2] - a[2]) * e];
  const dir = Math.atan2(b[0] - a[0], b[2] - a[2]);
  // Handles trail behind: the cart's local −z leads.
  return <Cart p={p} r={out ? dir + Math.PI : dir} full={out} roll={(out ? 1 : -1) * f * 0.12} />;
};

// ---- Pipes that draw themselves in, and glowing flow beads that run along them ----
const lengths = (pts: V3[]) => {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + new THREE.Vector3(...pts[i]).distanceTo(new THREE.Vector3(...pts[i - 1])));
  return out;
};
const along = (pts: V3[], acc: number[], d: number): V3 => {
  const total = acc[acc.length - 1];
  const dd = Math.max(0, Math.min(total, d));
  for (let i = 1; i < pts.length; i++) {
    if (dd <= acc[i] || i === pts.length - 1) {
      const k = (dd - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
      const a = pts[i - 1], b = pts[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  return pts[pts.length - 1];
};
const Segment: React.FC<{ a: V3; b: V3; r: number; c: string }> = ({ a, b, r, c }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  if (len < 0.01) return null;
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 14]} />
      <Steel c={c} rough={0.35} />
    </mesh>
  );
};
const Pipe: React.FC<{ points: V3[]; at: number; draw?: number; r?: number; c?: string }> = ({ points, at, draw = 12, r = 0.14, c = "#9aa4ad" }) => {
  const f = useCurrentFrame();
  const acc = useMemo(() => lengths(points), [points]);
  if (f < at) return null;
  const d = lerp(f, at, at + draw, 0, 1) * acc[acc.length - 1];
  const segs: React.ReactNode[] = [];
  for (let i = 1; i < points.length; i++) {
    if (d <= acc[i - 1]) break;
    const end = d >= acc[i] ? points[i] : along(points, acc, d);
    segs.push(<Segment key={i} a={points[i - 1]} b={end} r={r} c={c} />);
    if (d >= acc[i]) segs.push(
      <mesh key={`j${i}`} position={points[i]}>
        <sphereGeometry args={[r * 1.35, 14, 10]} />
        <Steel c={c} rough={0.35} />
      </mesh>,
    );
  }
  return <>{segs}</>;
};
const Flow: React.FC<{ points: V3[]; color: string; count?: number; speed?: number; size?: number; lift?: number; glow?: number }> = ({ points, color, count = 4, speed = 6, size = 0.16, lift = 0.22, glow = 1.6 }) => {
  const f = useCurrentFrame();
  const acc = useMemo(() => lengths(points), [points]);
  const total = acc[acc.length - 1];
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const d = ((f / 30) * speed + (i * total) / count) % total;
        const p = along(points, acc, d);
        return (
          <mesh key={i} position={[p[0], p[1] + lift, p[2]]} userData={{ noShadow: true }}>
            <sphereGeometry args={[size, 12, 8]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.3} />
          </mesh>
        );
      })}
    </>
  );
};

// ---- Tap: steel standpipe with a spout over a stone basin. Water is a glassy column + splash ----
const Tap: React.FC<{ p: V3; r: number; s: number; drip?: number }> = ({ p, r, s, drip }) => {
  const f = useCurrentFrame();
  const spoutY = 1.15;
  const basinY = 0.42;
  const fall = spoutY - 0.05 - basinY;
  const dripT = drip !== undefined && f >= drip ? ((f - drip) % 24) / 24 : -1;
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, spoutY / 2 + 0.1, -0.35]}>
        <cylinderGeometry args={[0.08, 0.1, spoutY + 0.2, 12]} />
        <Steel c="#7d8894" />
      </mesh>
      <mesh position={[0, spoutY + 0.05, -0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.38, 10]} />
        <Steel c="#7d8894" />
      </mesh>
      <mesh position={[0, spoutY + 0.2, -0.35]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
        <meshStandardMaterial color="#b0342b" roughness={0.5} />
      </mesh>
      {/* basin */}
      <mesh position={[0, basinY / 2, 0]}>
        <boxGeometry args={[0.9, basinY, 0.7]} />
        <Stone rep={[0.6, 0.3]} />
      </mesh>
      <mesh position={[0, basinY + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.72, 0.52]} />
        <WaterSurf c={s > 0.05 || f > w(86) ? "#3f86b5" : "#2f5466"} />
      </mesh>
      {s > 0.02 && (
        <>
          <mesh position={[0, basinY + fall / 2, 0.02]} userData={{ noShadow: true }}>
            <cylinderGeometry args={[0.05 * Math.sqrt(s) + 0.012, 0.035 * Math.sqrt(s) + 0.01, fall, 12, 1, true]} />
            <meshPhysicalMaterial color="#cfe9ff" roughness={0.02} transparent opacity={0.55 + 0.3 * s} clearcoat={1} emissive="#9fd3ff" emissiveIntensity={0.25} side={THREE.DoubleSide} />
          </mesh>
          {[0, 1, 2].map((k) => {
            const t = ((f / 12 + k / 3) % 1);
            return (
              <mesh key={k} position={[0, basinY + 0.012, 0.02]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
                <ringGeometry args={[0.05 + t * 0.22 * s, 0.07 + t * 0.24 * s, 20]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={(1 - t) * 0.6 * s} />
              </mesh>
            );
          })}
        </>
      )}
      {dripT >= 0 && (
        <mesh position={[0, spoutY - 0.04 - dripT * dripT * fall, 0.02]} userData={{ noShadow: true }}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshPhysicalMaterial color="#cfe9ff" roughness={0.02} transparent opacity={0.8} clearcoat={1} />
        </mesh>
      )}
    </group>
  );
};

// ---- Pump: concrete pad, painted housing, motor, spinning flywheel, pressure gauge facing +z ----
const dialTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, 256, 256);
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    const arc = (from: number, to: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = 26;
      g.beginPath();
      g.arc(128, 128, 92, a0 + (a1 - a0) * from, a0 + (a1 - a0) * to);
      g.stroke();
    };
    arc(0, 0.3, "#d8473d");
    arc(0.3, 0.55, "#e9b23a");
    arc(0.55, 1, "#4aa25a");
    g.strokeStyle = "#222";
    g.lineWidth = 4;
    for (let i = 0; i <= 10; i++) {
      const a = a0 + ((a1 - a0) * i) / 10;
      g.beginPath();
      g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70);
      g.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
      g.stroke();
    }
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
const Gauge: React.FC<{ p: number; position: V3 }> = ({ p, position }) => {
  // 0 → lower-left (red), 1 → lower-right (green), sweeping clockwise across the top.
  const a = Math.PI * 0.75 + Math.PI * 1.5 * p;
  return (
    <group position={position}>
      <mesh position={[0, -0.5, -0.05]}>
        <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
        <Steel />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.14, 32]} />
        <Steel c="#3b4148" rough={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <circleGeometry args={[0.36, 40]} />
        <meshStandardMaterial map={dialTex()} roughness={0.4} />
      </mesh>
      {/* canvas y runs down: angle a on canvas → (cos a, −sin a) in 3D */}
      <mesh position={[0, 0, 0.09]} rotation={[0, 0, -a]}>
        <mesh position={[0.13, 0, 0]}>
          <boxGeometry args={[0.28, 0.025, 0.01]} />
          <meshStandardMaterial color="#c0221a" emissive="#c0221a" emissiveIntensity={0.3} />
        </mesh>
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <circleGeometry args={[0.035, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <circleGeometry args={[0.37, 40]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.12} roughness={0} clearcoat={1} />
      </mesh>
    </group>
  );
};
const Pump: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const run = f < pumpStop() ? lerp(f, at, at + 8, 0, 1) : lerp(f, pumpStop(), pumpStop() + 20, 1, 0);
  // Angle integrates speed so the wheel coasts to a stop rather than snapping.
  const spin = f < pumpStop() ? Math.max(0, f - at) * 0.35 : Math.max(0, pumpStop() - at) * 0.35 + 0.35 * (20 - (Math.max(0, 20 - (f - pumpStop())) ** 2) / 20);
  const buzz = run > 0.5 ? Math.sin(f * 2.3) * 0.006 : 0;
  return (
    <group position={PUMP}>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[2.0, 0.3, 1.6]} />
        <meshStandardMaterial map={tex.concrete([1, 0.8], "#a7a39b")} roughness={0.95} />
      </mesh>
      <group position={[0, buzz, 0]}>
        <mesh position={[-0.2, 0.8, 0]}>
          <boxGeometry args={[1.0, 1.0, 0.9]} />
          <Paint c="#2f5f9e" />
        </mesh>
        <mesh position={[0.6, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.7, 20]} />
          <Paint c="#2c3946" />
        </mesh>
        <group position={[-0.78, 0.8, 0]} rotation={[spin, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.5, 0.06, 8, 28]} />
            <Steel c="#5c636b" />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} rotation={[(k * Math.PI) / 3, 0, 0]}>
              <boxGeometry args={[0.05, 1.0, 0.07]} />
              <Steel c="#5c636b" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

// ---- Tower: four steel legs that extend, cross braces, a riveted tank with a glass level strip ----
const Tower: React.FC<{ up: number; level: number }> = ({ up, level }) => {
  const h = 0.6 + (LEG_H - 0.6) * up;
  const face = Math.atan2(-TOWER[0], -TOWER[2]); // strip faces the town square
  const legs: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const foot = 2.4, head = 1.7;
  return (
    <group position={TOWER}>
      {legs.map(([sx, sz], i) => (
        <group key={i}>
          <Segment a={[sx * foot, 0, sz * foot]} b={[sx * (foot + (head - foot) * up), h, sz * (foot + (head - foot) * up)]} r={0.17} c="#9aa6b0" />
          <mesh position={[sx * foot, 0.2, sz * foot]}>
            <boxGeometry args={[0.8, 0.4, 0.8]} />
            <meshStandardMaterial map={tex.concrete([0.5, 0.3], "#a7a39b")} roughness={0.95} />
          </mesh>
        </group>
      ))}
      {up > 0.35 &&
        [0.33, 0.66].map((t) => {
          const y = h * t;
          const r = foot + (head - foot) * up * t;
          return legs.map(([sx, sz], i) => {
            const [nx, nz] = legs[(i + 1) % 4];
            return <Segment key={`${t}${i}`} a={[sx * r, y, sz * r]} b={[nx * r, y, nz * r]} r={0.07} c="#8b97a1" />;
          });
        })}
      <group position={[0, h, 0]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[TANK_R + 0.35, TANK_R + 0.35, 0.12, 40]} />
          <Steel c="#7e8a95" />
        </mesh>
        <mesh position={[0, TANK_H / 2 + 0.2, 0]}>
          <cylinderGeometry args={[TANK_R, TANK_R, TANK_H, 48]} />
          <meshStandardMaterial map={tex.paint("#cfd8de", [3, 1])} bumpMap={tex.bump(tex.metal("#cfd8de", [6, 2]))} bumpScale={0.2} metalness={0.45} roughness={0.42} />
        </mesh>
        <mesh position={[0, TANK_H + 0.2 + 0.6, 0]}>
          <coneGeometry args={[TANK_R + 0.2, 1.2, 48]} />
          <meshStandardMaterial map={tex.paint("#b9c4cb", [3, 1])} metalness={0.45} roughness={0.45} />
        </mesh>
        <mesh position={[0, TANK_H + 1.45, 0]}>
          <sphereGeometry args={[0.18, 12, 8]} />
          <Steel />
        </mesh>
        {/* level strip */}
        <group rotation={[0, face, 0]}>
          <mesh position={[0, TANK_H / 2 + 0.2, TANK_R + 0.03]}>
            <boxGeometry args={[0.62, TANK_H - 0.4, 0.06]} />
            <meshPhysicalMaterial color="#0c1a24" roughness={0.05} clearcoat={1} />
          </mesh>
          {level > 0.01 && (
            <mesh position={[0, 0.4 + ((TANK_H - 0.4) * level) / 2, TANK_R + 0.07]}>
              <boxGeometry args={[0.5, (TANK_H - 0.4) * level, 0.03]} />
              <meshStandardMaterial color="#2c8fd6" emissive="#3aa0ff" emissiveIntensity={0.9} roughness={0.2} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

// ---- The whole town ----
const DropIn: React.FC<{ at: number; height: number; children: React.ReactNode }> = ({ at, height, children }) => {
  const f = useCurrentFrame();
  if (f < at - 10) return null;
  const t = lerp(f, at - 10, at, 0, 1);
  return <group position={[0, (1 - t * t) * height, 0]}>{children}</group>;
};

export const World: React.FC = () => {
  const f = useCurrentFrame();
  const up = towerUp(f);
  const lvl = tankLevel(f);
  const riverEnd: V3 = [-8.8, 0, RIVER_Z + RIVER_W / 2 + 2.4];
  return (
    <>
      <Ground />
      <Trees />
      <Path a={riverEnd} b={HOUSES[4].tap} />
      {HOUSES.map((h, i) => (
        <Path key={i} a={[h.pipe[0][0] * 3, 0, h.pipe[0][2] * 3]} b={h.tap} wd={1.4} />
      ))}
      {HOUSES.map((h, i) => (
        <House key={i} i={i} p={h.p} r={h.r} c={h.c} roof={h.roof} />
      ))}

      {f < w(26) && <Shuttle a={riverEnd} b={HOUSES[4].tap} trip={220} phase={0.25} />}
      {f >= w(26) && f < w(50) &&
        [4, 0, 1].map((h, i) => <Shuttle key={h} a={[HOUSES[h].pipe[0][0] * 1.6, 0, HOUSES[h].pipe[0][2] * 1.6]} b={HOUSES[h].tap} trip={34} phase={i * 0.6} from={w(26)} />)}

      <DropIn at={w(26)} height={10}>
        <Well />
      </DropIn>

      {HOUSES.map((h, i) => (
        <group key={i}>
          <Pipe points={h.pipe} at={w(51) + 4 + i * 3} />
          {f >= w(51) + 4 + i * 3 && <Tap p={h.tap} r={h.r} s={stream(f, i)} drip={f >= w(70) && f < w(85) ? w(70) + i * 5 : undefined} />}
          {stream(f, i) > 0.5 && <Flow points={h.pipe} color="#bfe6ff" count={3} speed={6 * stream(f, i)} size={0.1} />}
        </group>
      ))}
      {f >= w(58) && f < w(85) && HOUSES.map((h, i) => <Flow key={i} points={h.pipe.slice(0, 2)} color="#9fd3ff" count={2} speed={0.9} size={0.09} glow={0.8} />)}

      {f >= w(80) && (
        <>
          <DropIn at={w(81)} height={6}>
            <Pump at={w(81)} />
          </DropIn>
          <Pipe points={[[1.3, 0.6, 0.2], [1.3, 0.18, 0.2], [PUMP[0] - 0.9, 0.18, PUMP[2]]]} at={w(81) + 2} draw={6} />
          {f >= w(81) && <Gauge p={pressure(f)} position={[PUMP[0] + 0.35, 1.95, PUMP[2] + 0.55]} />}
        </>
      )}

      {f >= w(116) && (
        <DropIn at={w(117)} height={12}>
          <Tower up={up} level={lvl} />
        </DropIn>
      )}
      {up >= 1 && <Pipe points={RISER} at={w(124) + 14} draw={12} r={0.2} c="#8d99a4" />}
      {up >= 1 && <Pipe points={DOWNPIPE} at={w(126) + 6} draw={10} r={0.24} c="#8d99a4" />}
      {f >= w(124) + 14 && f < pumpStop() + 10 && <Flow points={RISER} color="#bfe6ff" count={6} speed={9} size={0.2} lift={0.3} />}
      {f >= w(126) + 6 && <Flow points={DOWNPIPE} color="#ffd23f" count={6} speed={10} size={0.24} lift={0.36} />}

      <RealWater at={[0, -0.9, RIVER_Z]} width={600} depth={RIVER_W + 2} size={3} {...sunFor(0)} />
    </>
  );
};

// ---- Light by time of day. Each shot is its own canvas, so the stage is picked per shot. ----
type Sky = { elevation: number; azimuth: number; sun: number; env: number; zenith: string; horizon: string; skyBright: number; exposure: number };
const DAY: Sky = { elevation: 32, azimuth: 40, sun: 3.2, env: 1.1, zenith: "#2f6fc0", horizon: "#bcd6ea", skyBright: 1.7, exposure: 0.6 };
const MORNING: Sky = { elevation: 13, azimuth: 70, sun: 3.4, env: 0.9, zenith: "#3f78c4", horizon: "#f2d2a6", skyBright: 1.6, exposure: 0.62 };
const DUSK: Sky = { elevation: 4, azimuth: -60, sun: 2.4, env: 0.55, zenith: "#2c3f78", horizon: "#f0a46a", skyBright: 1.2, exposure: 0.62 };
const NIGHT: Sky = { elevation: 38, azimuth: -30, sun: 0.9, env: 0.32, zenith: "#0c1636", horizon: "#33456e", skyBright: 0.55, exposure: 0.75 };
export const skyAt = (f: number): Sky => (f >= w(150) ? NIGHT : f >= w(141) ? DUSK : f >= w(91) && f < w(108) ? MORNING : DAY);
const sunFor = (f: number) => ({ elevation: skyAt(f).elevation, azimuth: skyAt(f).azimuth });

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

export const S = (n: number, next: number | null, cam: Cam, over?: React.ReactNode, punches?: number[]): ShotDef => {
  const start = n === 0 ? 0 : w(n);
  const end = next === null ? END : w(next);
  const k = skyAt(start);
  return {
    start,
    render: () => (
      <>
        <Canvas>
          <RealStage elevation={k.elevation} azimuth={k.azimuth} sun={k.sun} env={k.env} zenith={k.zenith} horizon={k.horizon} skyBright={k.skyBright} center={[0, 4, -4]} span={30} />
          <CameraRig {...cam} start={Math.max(0, start - 6)} end={end} punches={punches} />
          <World />
          <RealPost ao={1} aoRadius={1.5} bloom={0.15} exposure={k.exposure} />
        </Canvas>
        {over}
      </>
    ),
  };
};
