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

// "Why stone arches stand": one gorge, one world. Every state of the bridge is a function of the
// global frame and the word timings, so every shot shows the same place at the same moment.
//   A  (< w36)   flat slab across the gorge; truck sags it, bottom stretches, it cracks and falls
//   B  (w36-70)  arch drops in stone by stone, deck lands, truck crosses, squeeze runs to the banks
//   C  (w70-87)  half an arch on its own, then it falls
//   D  (w87-147) wooden centering, stones, keystone, frame out, feet slide, abutments, hero
//   E  (>= w147) the flat slab again (loops into the first frame)

export const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 1900);

export type V3 = [number, number, number];
export type Cam = { from: Shot; to: Shot; ease: Ease };
export const move = (from: Shot, to: Shot, ease: Ease = "inOut"): Cam => ({ from, to, ease });
export const sh = (pos: V3, look: V3, fov = 40): Shot => ({ pos, look, fov });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const smooth = (t: number) => t * t * (3 - 2 * t);

const SUN = { elevation: 30, azimuth: 35 };

// ---- Gorge dimensions ----
const SPRING_Y = 1.2; // arch springs from the rock ledge
const RI = 10; // intrados radius
const RO = 11.2; // extrados radius
const N = 17; // voussoirs (8 = keystone)
const KEY = 8;
const DEPTH = 6; // arch barrel width (z)
const BANK_Y = 12.6; // grass level
const DECK_Y = 13.3; // road level on the finished bridge
const SLAB_TOP = 13.6;

// ---- Materials ----
const Limestone: React.FC<{ tint?: string; glow?: number; glowColor?: string }> = ({ tint = "#efe4cf", glow = 0, glowColor = "#ffb347" }) => (
  <meshStandardMaterial
    color={tint}
    map={tex.concrete([0.35, 0.35], "#b9a888")}
    bumpMap={tex.bump(tex.concrete([0.35, 0.35], "#b9a888"))}
    bumpScale={0.5}
    roughness={0.88}
    emissive={glowColor}
    emissiveIntensity={glow}
  />
);
const Ashlar: React.FC<{ repeat?: [number, number] }> = ({ repeat = [0.22, 0.32] }) => (
  <meshStandardMaterial color="#e2d6bd" map={tex.brick(repeat, "#a89472")} bumpMap={tex.bump(tex.brick(repeat, "#a89472"))} bumpScale={0.6} roughness={0.9} />
);
const Earth: React.FC = () => (
  <meshStandardMaterial map={real.earth([0.12, 0.12])} bumpMap={real.earth([0.12, 0.12])} bumpScale={1.2} roughness={0.96} color="#cfc2b0" />
);

// ---- Gorge: rock walls, ledges, grass tops, river bed ----
const BANK_FRONT = 8;
const BANK_LEN = 300;
const bankGeo = (s: 1 | -1) => {
  const pts: [number, number][] = [[9.6, -3], [9.6, 1.2], [11.6, 1.2], [12.1, 5], [12.5, 9], [13, BANK_Y], [220, BANK_Y], [220, -3]];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * s, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: BANK_LEN, bevelEnabled: false });
  g.translate(0, 0, BANK_FRONT - BANK_LEN);
  return g;
};
const Gorge: React.FC = () => {
  const banks = useMemo(() => [bankGeo(-1), bankGeo(1)], []);
  return (
    <>
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <mesh geometry={banks[i]}>
            <Earth />
          </mesh>
          <mesh position={[s * 116.5, BANK_Y + 0.02, BANK_FRONT - BANK_LEN / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[207, BANK_LEN]} />
            <meshStandardMaterial map={real.grass([24, 35])} roughness={0.95} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -2.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#3d3a2e" roughness={1} />
      </mesh>
    </>
  );
};

const TREES: [number, number, number][] = [
  [-20, -14, 1.2], [-26, -24, 1.4], [-34, -8, 1.1], [-18, -36, 1.3], [-42, -28, 1.5], [-22, 0, 1.0],
  [21, -12, 1.3], [28, -26, 1.1], [37, -10, 1.4], [19, -38, 1.2], [46, -32, 1.5], [24, 1, 1.0],
  [-56, -52, 1.6], [58, -54, 1.6], [-70, -20, 1.4], [72, -16, 1.4],
];
const Trees: React.FC = () => (
  <>
    {TREES.map(([x, z, k], i) => (
      <group key={i} position={[x, BANK_Y, z]} scale={k}>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.18, 0.28, 2.8, 8]} />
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

// ---- Truck (faces +x) ----
const Truck: React.FC<{ pos: V3; tilt?: number }> = ({ pos, tilt = 0 }) => (
  <group position={pos} rotation={[0, 0, tilt]}>
    <mesh position={[-0.7, 1.75, 0]}>
      <boxGeometry args={[4.6, 2.3, 2.3]} />
      <meshStandardMaterial color="#e9e7e1" roughness={0.6} />
    </mesh>
    <mesh position={[2.5, 1.35, 0]}>
      <boxGeometry args={[1.7, 1.6, 2.2]} />
      <meshPhysicalMaterial color="#c0392b" metalness={0.4} roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} />
    </mesh>
    <mesh position={[3.1, 1.7, 0]}>
      <boxGeometry args={[0.6, 0.7, 2.0]} />
      <meshPhysicalMaterial color="#10161b" metalness={0.5} roughness={0.12} />
    </mesh>
    <mesh position={[0.4, 0.55, 0]}>
      <boxGeometry args={[6.6, 0.35, 1.9]} />
      <meshStandardMaterial color="#2a2a2c" roughness={0.7} />
    </mesh>
    {[-2.2, -1.1, 2.4].flatMap((wx) =>
      [-0.95, 0.95].map((wz) => (
        <mesh key={`${wx}${wz}`} position={[wx, 0.45, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.35, 18]} />
          <meshStandardMaterial color="#151515" roughness={0.8} />
        </mesh>
      )),
    )}
  </group>
);

// ---- Phase A/E: the flat slab, in two halves that meet in the middle ----
const SLAB_HALF = 16;
const sagAt = (x: number, sag: number) => (Math.abs(x) < 13 ? -sag * (1 - (x / 13) ** 2) : 0);

const SlabHalf: React.FC<{ s: 1 | -1; sag: number; red: number; fall: number }> = ({ s, sag, red, fall }) => {
  const { geo, base } = useMemo(() => {
    const g = new THREE.BoxGeometry(SLAB_HALF, 1, DEPTH, 48, 2, 1);
    g.translate((s * SLAB_HALF) / 2, SLAB_TOP - 0.5, 0);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
    return { geo: g, base: (g.attributes.position.array as Float32Array).slice() };
  }, [s]);
  const p = geo.attributes.position.array as Float32Array;
  const c = geo.attributes.color.array as Float32Array;
  for (let i = 0; i < p.length; i += 3) {
    const x = base[i], y = base[i + 1];
    p[i + 1] = y + sagAt(x, sag);
    // Tension shows as red on the underside, strongest in the middle.
    const k = y < SLAB_TOP - 0.75 ? red * Math.max(0, 1 - (x / 13) ** 2) : 0;
    c[i] = 1;
    c[i + 1] = 1 - 0.78 * k;
    c[i + 2] = 1 - 0.8 * k;
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  geo.computeVertexNormals();
  // Falling: hinge about the bank edge, then drop.
  const th = Math.min(1.25, 0.0035 * fall * fall);
  const dy = -(Math.max(0, fall - 14) ** 2) * 0.045;
  return (
    <group position={[s * 13, SLAB_TOP + Math.max(dy, -30), 0]} rotation={[0, 0, s * th]}>
      <mesh geometry={geo} position={[-s * 13, -SLAB_TOP, 0]}>
        <meshStandardMaterial vertexColors color="#efe4cf" map={tex.concrete([5, 1.2], "#b9a888")} bumpMap={tex.bump(tex.concrete([5, 1.2], "#b9a888"))} bumpScale={0.5} roughness={0.88} />
      </mesh>
    </group>
  );
};

const SlabWorld: React.FC<{ frame: number; loop: boolean }> = ({ frame: f, loop }) => {
  if (loop) {
    return (
      <>
        <SlabHalf s={-1} sag={0} red={0} fall={0} />
        <SlabHalf s={1} sag={0} red={0} fall={0} />
      </>
    );
  }
  const drive = smooth(lin(f, w(10) - 4, w(17)));
  const sag = 0.95 * smooth(lin(f, w(17) - 6, w(18) + 10));
  const red = smooth(lin(f, w(22) - 4, w(22) + 14));
  const crack = lin(f, w(29) - 4, w(29) + 6);
  const fall = Math.max(0, f - (w(29) + 10));
  const tx = -30 + 30 * drive;
  const th = Math.min(1.25, 0.0035 * fall * fall);
  const fdy = -(fall ** 2) * 0.05;
  return (
    <>
      <SlabHalf s={-1} sag={sag} red={red} fall={fall} />
      <SlabHalf s={1} sag={sag} red={red} fall={fall} />
      {crack > 0 && fall < 4 && (
        <mesh position={[0, SLAB_TOP - 1 + sagAt(0, sag) + 0.45 * crack, 0]}>
          <boxGeometry args={[0.08 + 0.25 * crack, 0.9 * crack, DEPTH + 0.02]} />
          <meshStandardMaterial color="#1b1712" roughness={1} />
        </mesh>
      )}
      {f >= w(10) - 6 && fdy > -40 && <Truck pos={[tx - fall * 0.02, SLAB_TOP + sagAt(tx, sag) + fdy, -0.4]} tilt={-th * 0.6} />}
    </>
  );
};

// ---- The arch: 17 voussoirs ----
const DA = Math.PI / N;
const stoneMid = (i: number) => Math.PI - (i + 0.5) * DA;
const stoneCenter = (i: number): [number, number] => {
  const a = stoneMid(i), r = (RI + RO) / 2;
  return [r * Math.cos(a), SPRING_Y + r * Math.sin(a)];
};
const stoneGeo = (i: number) => {
  const g = 0.012, b = 0.07;
  const a0 = Math.PI - i * DA - g, a1 = Math.PI - (i + 1) * DA + g;
  const ri = RI + b, ro = RO - b;
  const sp = new THREE.Shape();
  sp.moveTo(ri * Math.cos(a0), ri * Math.sin(a0));
  sp.lineTo(ro * Math.cos(a0), ro * Math.sin(a0));
  sp.absarc(0, 0, ro, a0, a1, true);
  sp.lineTo(ri * Math.cos(a1), ri * Math.sin(a1));
  sp.absarc(0, 0, ri, a1, a0, false);
  const geo = new THREE.ExtrudeGeometry(sp, { depth: DEPTH - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6 });
  const [cx, cy] = stoneCenter(i);
  geo.translate(-cx, -(cy - SPRING_Y), -(DEPTH - 2 * b) / 2);
  return geo;
};
const TINTS = ["#efe4cf", "#e8dcc4", "#f3e9d6", "#e4d6bb", "#ece0c8"];

type Pose = { x: number; y: number; z?: number; rz?: number; rx?: number; glow?: number; show: boolean };

// Order stones land in: from both feet inward, the keystone last.
const ORDER = [0, 16, 1, 15, 2, 14, 3, 13, 4, 12, 5, 11, 6, 10, 7, 9];
const dropY = (f: number, land: number, dur = 8, h = 16) => {
  if (f < land - dur) return null;
  const t = Math.min(1, (f - (land - dur)) / dur);
  const bounce = f > land ? Math.max(0, Math.sin(((f - land) / 5) * Math.PI) * 0.18 * Math.max(0, 1 - (f - land) / 10)) : 0;
  return h * (1 - t * t) + bounce;
};

// Stone land frames for each build.
const landB = (i: number) => {
  if (i === KEY) return w(42) - 2;
  const k = ORDER.indexOf(i);
  return w(37) + Math.round((k * (w(42) - 8 - w(37))) / 15);
};
const landD = (i: number) => {
  if (i === KEY) return w(106);
  const k = ORDER.indexOf(i);
  return w(97) - 4 + Math.round((k * (w(101) + 6 - w(97))) / 15);
};

// Feet slide outward under the squeeze, then the abutments push them back.
const slideAt = (f: number, s: number) => {
  const out = smooth(lin(f, w(122), w(125) + 8)) * 0.55;
  const back = smooth(lin(f, s < 0 ? w(131) : w(135), (s < 0 ? w(131) : w(135)) + 5));
  return out * (1 - back);
};

const stonePose = (i: number, f: number): Pose => {
  const [cx, cy] = stoneCenter(i);
  if (f < w(36)) return { x: cx, y: cy, show: false };
  if (f < w(70)) {
    const d = dropY(f, landB(i), i === KEY ? 10 : 8, i === KEY ? 20 : 16);
    if (d === null) return { x: cx, y: cy, show: false };
    // "loves being squeezed": a warm pulse through the ring
    const glow = 0.1 * Math.max(0, Math.sin(lin(f, w(67) - 4, w(69) + 14) * Math.PI));
    return { x: cx, y: cy + d, show: true, glow };
  }
  if (f < w(87)) {
    if (i > 7) return { x: cx, y: cy, show: false };
    const wob = f > w(82) ? Math.sin((f - w(82)) * 0.9) * 0.012 * lin(f, w(82), w(86)) : 0;
    const t = Math.max(0, f - (w(86) - 6 + (7 - i) * 1.5));
    if (t <= 0) return { x: cx + wob * (i + 1) * 2, y: cy, rz: -wob * i, show: true };
    return { x: cx + 0.09 * t * (1 + i * 0.08), y: Math.max(-8, cy - 0.022 * t * t), rz: -0.045 * t * (1 + (i % 3) * 0.4), rx: 0.01 * t * (i % 2 ? 1 : -1), show: true };
  }
  if (f < w(147)) {
    const d = dropY(f, landD(i), i === KEY ? 12 : 7, i === KEY ? 18 : 14);
    if (d === null) return { x: cx, y: cy, show: false };
    const s = Math.sign(cx);
    const sl = s === 0 ? Math.max(slideAt(f, -1), slideAt(f, 1)) : slideAt(f, s);
    const a = stoneMid(i);
    const glow = i === KEY ? 0.6 * Math.max(0, 1 - Math.abs(f - (w(106) + 6)) / 14) : 0;
    return { x: cx + s * sl, y: cy + d - sl * 2.2 * Math.sin(a) ** 2, show: true, glow };
  }
  return { x: cx, y: cy, show: false };
};

const Arch: React.FC<{ frame: number }> = ({ frame }) => {
  const geos = useMemo(() => Array.from({ length: N }, (_, i) => stoneGeo(i)), []);
  return (
    <>
      {geos.map((g, i) => {
        const p = stonePose(i, frame);
        if (!p.show) return null;
        return (
          <mesh key={i} geometry={g} position={[p.x, p.y, p.z ?? 0]} rotation={[p.rx ?? 0, 0, p.rz ?? 0]}>
            <Limestone tint={i === KEY && frame > w(87) ? "#f6ead2" : TINTS[(i * 7) % TINTS.length]} glow={p.glow ?? 0} />
          </mesh>
        );
      })}
    </>
  );
};

// ---- Spandrel walls + road deck + parapets (drops in as one piece) ----
const spandrelGeo = () => {
  const sp = new THREE.Shape();
  sp.moveTo(-13.4, SPRING_Y);
  sp.lineTo(-RO - 0.02, SPRING_Y);
  sp.absarc(0, SPRING_Y, RO + 0.02, Math.PI, 0, true);
  sp.lineTo(13.4, SPRING_Y);
  sp.lineTo(13.4, DECK_Y - 0.7);
  sp.lineTo(-13.4, DECK_Y - 0.7);
  sp.closePath();
  const g = new THREE.ExtrudeGeometry(sp, { depth: DEPTH - 0.5, bevelEnabled: false, curveSegments: 48 });
  g.translate(0, 0, -(DEPTH - 0.5) / 2);
  return g;
};
const Deck: React.FC<{ dy: number }> = ({ dy }) => {
  const geo = useMemo(spandrelGeo, []);
  return (
    <group position={[0, dy, 0]}>
      <mesh geometry={geo}>
        <Ashlar />
      </mesh>
      <mesh position={[0, DECK_Y - 0.35, 0]}>
        <boxGeometry args={[34, 0.7, DEPTH + 0.6]} />
        <Ashlar repeat={[10, 0.5]} />
      </mesh>
      <mesh position={[0, DECK_Y + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, DEPTH - 1.2]} />
        <meshStandardMaterial color="#b9ad98" map={real.earth([8, 1.4])} bumpMap={real.earth([8, 1.4])} bumpScale={0.6} roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, DECK_Y + 0.5, s * (DEPTH / 2 + 0.05)]}>
          <boxGeometry args={[34, 1.0, 0.5]} />
          <Ashlar repeat={[10, 0.6]} />
        </mesh>
      ))}
    </group>
  );
};

// ---- Wooden centering frame ----
const Centering: React.FC<{ dy: number; dz: number }> = ({ dy, dz }) => {
  const rib = useMemo(() => {
    const pts = Array.from({ length: 49 }, (_, i) => {
      const a = Math.PI - (i / 48) * Math.PI;
      return new THREE.Vector3((RI - 0.3) * Math.cos(a), SPRING_Y + (RI - 0.3) * Math.sin(a), 0);
    });
    const sq = new THREE.Shape();
    sq.moveTo(-0.3, -0.3); sq.lineTo(0.3, -0.3); sq.lineTo(0.3, 0.3); sq.lineTo(-0.3, 0.3); sq.closePath();
    return new THREE.ExtrudeGeometry(sq, { steps: 96, bevelEnabled: false, extrudePath: new THREE.CatmullRomCurve3(pts) });
  }, []);
  const posts = [-8, -5, -2, 2, 5, 8];
  const wood = <meshStandardMaterial map={tex.wood("#8a5a36", [1, 1])} bumpMap={tex.bump(tex.wood("#8a5a36", [1, 1]))} bumpScale={0.4} roughness={0.85} />;
  return (
    <group position={[0, dy, dz]}>
      {[-2.2, 2.2].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh geometry={rib}>{wood}</mesh>
          {posts.map((x) => {
            const top = SPRING_Y + Math.sqrt((RI - 0.6) ** 2 - x * x);
            const h = top - (SPRING_Y - 1.2);
            return (
              <mesh key={x} position={[x, SPRING_Y - 1.2 + h / 2, 0]}>
                <boxGeometry args={[0.4, h, 0.4]} />
                {wood}
              </mesh>
            );
          })}
          <mesh position={[0, SPRING_Y + 2.4, 0]}>
            <boxGeometry args={[19.2, 0.35, 0.35]} />
            {wood}
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 4.6, SPRING_Y + 5.2, 0]} rotation={[0, 0, s * 0.62]}>
              <boxGeometry args={[0.3, 8.6, 0.3]} />
              {wood}
            </mesh>
          ))}
        </group>
      ))}
      {/* lagging: planks across the top that the stones sit on */}
      {Array.from({ length: 15 }, (_, k) => {
        const a = Math.PI - ((k + 0.5) / 15) * Math.PI;
        const r = RI - 0.05;
        return (
          <mesh key={k} position={[r * Math.cos(a), SPRING_Y + r * Math.sin(a) - 0.1, 0]} rotation={[0, 0, a - Math.PI / 2]}>
            <boxGeometry args={[1.2, 0.12, 5.2]} />
            {wood}
          </mesh>
        );
      })}
    </group>
  );
};

// ---- Abutments: big blocks set into the rock at each foot ----
const Abutment: React.FC<{ s: 1 | -1; dy: number }> = ({ s, dy }) => (
  <mesh position={[s * 12.9, SPRING_Y + 2 + dy, 0]}>
    <boxGeometry args={[3.4, 4, DEPTH + 1]} />
    <Ashlar repeat={[1.4, 1.6]} />
  </mesh>
);

// ---- Squeeze chevrons running from the crown down to the banks ----
const Chevrons: React.FC<{ frame: number }> = ({ frame: f }) => {
  const vis = lin(f, w(51) - 4, w(51) + 4) * (1 - lin(f, w(65) - 4, w(65)));
  if (vis <= 0) return null;
  const rm = (RI + RO) / 2;
  const items: React.ReactNode[] = [];
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const u = (((f - w(51)) / 36 + k / 6) % 1 + 1) % 1;
      const a = Math.PI / 2 - s * u * (Math.PI / 2) * 0.98;
      const dir = Math.atan2(-Math.cos(a) * 1, Math.sin(a) * s) ;
      const scale = vis * Math.min(1, u * 6) * Math.min(1, (1 - u) * 8);
      items.push(
        <mesh key={`${s}${k}`} position={[rm * Math.cos(a), SPRING_Y + rm * Math.sin(a), DEPTH / 2 + 0.45]} rotation={[0, 0, dir - Math.PI / 2]} scale={scale}>
          <coneGeometry args={[0.42, 1.0, 3]} />
          <meshStandardMaterial color="#ffb02e" emissive="#ff9a1a" emissiveIntensity={2.2} roughness={0.4} />
        </mesh>,
      );
    }
    // Glow where the push goes into the bank.
    const g = vis * lin(f, w(61) - 6, w(64));
    if (g > 0)
      items.push(
        <mesh key={`foot${s}`} position={[s * 10.6, SPRING_Y + 0.2, DEPTH / 2 + 0.3]} scale={0.6 + g * 0.8}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#ffb02e" emissive="#ff9a1a" emissiveIntensity={2.5 * g} transparent opacity={0.55 * g} depthWrite={false} />
        </mesh>,
      );
  }
  return <>{items}</>;
};

// ---- Splash rings on the water ----
const Ripples: React.FC<{ frame: number; events: [number, number, number][] }> = ({ frame, events }) => (
  <>
    {events.flatMap(([x, z, at], i) =>
      [0, 6, 12].map((d) => {
        const t = frame - at - d;
        if (t < 0 || t > 40) return null;
        const r = 0.5 + t * 0.12;
        return (
          <mesh key={`${i}-${d}`} position={[x, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
            <ringGeometry args={[r, r + 0.18, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * (1 - t / 40)} depthWrite={false} />
          </mesh>
        );
      }),
    )}
  </>
);

// ---- The whole world at a frame ----
const World: React.FC = () => {
  const f = useCurrentFrame();
  const inA = f < w(36);
  const inE = f >= w(147);
  // deck: phase B (lands on "Now") and phase D hero (lands on "That's")
  const deckLand = f < w(70) ? w(43) + 2 : w(136) + 2;
  const deckShow = (f >= w(43) - 8 && f < w(70)) || (f >= w(136) - 8 && f < w(147));
  const deckDy = deckShow ? 18 * (1 - smooth(lin(f, deckLand - 8, deckLand))) : 0;
  // trucks on the deck
  const truckB = f >= w(45) - 4 && f < w(70) ? -30 + 30 * smooth(lin(f, w(45) - 4, w(50))) : null;
  const truckD = f >= w(140) && f < w(147) ? -30 + 60 * lin(f, w(140), w(147) + 20) : null;
  // centering frame
  const inD = f >= w(87) && f < w(147);
  const cUp = smooth(lin(f, w(87) + 2, w(95)));
  const cDown = smooth(lin(f, w(109) - 4, w(110) + 8));
  const cAway = smooth(lin(f, w(110) + 8, w(117)));
  const abL = smooth(lin(f, w(131) - 7, w(131)));
  const abR = smooth(lin(f, w(135) - 7, w(135)));
  const ripples: [number, number, number][] = [
    [-5, 0, w(29) + 36], [5, 0.5, w(29) + 38], [-4, 0, w(86) + 22], [-7, 1, w(86) + 18],
  ];
  return (
    <>
      <Gorge />
      <Trees />
      {inA && <SlabWorld frame={f} loop={false} />}
      {inE && <SlabWorld frame={f} loop />}
      <Arch frame={f} />
      {deckShow && <Deck dy={deckDy} />}
      {truckB !== null && <Truck pos={[truckB, DECK_Y, -0.4]} />}
      {truckD !== null && <Truck pos={[truckD, DECK_Y, -0.4]} />}
      {inD && f < w(118) && <Centering dy={-14 * (1 - cUp) - 2.6 * cDown} dz={-26 * cAway} />}
      {inD && f >= w(131) - 8 && <Abutment s={-1} dy={16 * (1 - abL)} />}
      {inD && f >= w(135) - 8 && <Abutment s={1} dy={16 * (1 - abR)} />}
      <Chevrons frame={f} />
      <Ripples frame={f} events={ripples} />
    </>
  );
};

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
  return {
    start,
    render: () => (
      <>
        <Canvas>
          <RealStage {...SUN} center={[0, 6, 0]} span={45} env={1.1} skyBright={1.7} />
          <CameraRig {...cam} start={Math.max(0, start - 6)} end={end} punches={punches} />
          <RealWater at={[0, 0, 0]} width={30} depth={400} size={7} {...SUN} />
          <World />
          <RealPost ao={1} aoRadius={2} bloom={0.15} exposure={0.6} />
        </Canvas>
        {over}
      </>
    ),
  };
};
