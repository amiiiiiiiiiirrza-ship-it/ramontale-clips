import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl } from "../shapes";
import { toonGradient } from "../toon";
import { CLOTH, INK } from "../theme";
import { easeOut } from "../timeline";
import { Label } from "./NumberObjects";
import { Common, Pop } from "./Everyday";

// Batch: outdoor and "big physical event" props — the trucks, swarms, signs and boards that
// news-style explainers cut between. Same rules as the rest: deterministic, frame-driven, `at`
// lands the prop's moment. Instanced props (BallSwarm, BallPour) draw hundreds of balls cheaply.
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (n: number) => {
  const h = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return h - Math.floor(h);
};

const useInstancedPair = (count: number, r: number, color: string) => {
  const body = useMemo(() => new THREE.SphereGeometry(r, 14, 10), [r]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() }), [color]);
  const ink = useMemo(() => new THREE.MeshBasicMaterial({ color: "#1d1a24", side: THREE.BackSide }), []);
  const a = useRef<THREE.InstancedMesh>(null);
  const b = useRef<THREE.InstancedMesh>(null);
  return { body, mat, ink, a, b, count };
};

const write = (mesh: THREE.InstancedMesh | null, i: number, m: THREE.Matrix4) => {
  if (mesh) mesh.setMatrixAt(i, m);
};

// ---- BallSwarm: a floating carpet of balls spreading out from `origin` until the area is full ----
// Balls pack on a hex grid over a `size` [w, d] rectangle centred on `position` (put y on the
// water surface). They appear outward from `origin` (local x, z) between `from` and `at`, each with
// a tiny pop and a gentle bob. `fill` 0..1 lets a shot start part-way covered.
export const BallSwarm: React.FC<{
  position?: V3;
  size?: [number, number];
  r?: number;
  color?: string;
  origin?: [number, number];
  from?: number;
  at?: number;
  fill?: number;
  max?: number;
}> = ({ position = [0, 0, 0], size = [8, 8], r = 0.12, color = "#26262c", origin = [0, 0], from = 0, at = 60, fill = 0, max = 2600 }) => {
  const frame = useCurrentFrame();
  const spots = useMemo(() => {
    const out: { x: number; z: number; d: number; s: number }[] = [];
    const dx = r * 2.04;
    const dz = dx * 0.866;
    const cols = Math.floor(size[0] / dx);
    const rows = Math.floor(size[1] / dz);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = -size[0] / 2 + (i + (j % 2) * 0.5 + 0.5) * dx + (rnd(i * 31 + j) - 0.5) * r * 0.15;
        const z = -size[1] / 2 + (j + 0.5) * dz;
        out.push({ x, z, d: Math.hypot(x - origin[0], z - origin[1]), s: rnd(i + j * 977) });
      }
    out.sort((p, q) => p.d - q.d);
    return out.slice(0, max);
  }, [size, r, origin, max]);
  const maxD = spots.length ? spots[spots.length - 1].d : 1;
  const p = Math.max(fill, interpolate(frame, [from, at], [0, 1], { ...clamp, easing: easeOut }));
  const reach = p * (maxD + r * 6);
  const g = useInstancedPair(spots.length, r, color);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    spots.forEach((s, i) => {
      const k = Math.min(1, Math.max(0, (reach - s.d) / (r * 6)));
      const pop = k <= 0 ? 0 : k < 0.7 ? (k / 0.7) * 1.12 : 1.12 - ((k - 0.7) / 0.3) * 0.12;
      const bob = Math.sin(frame * 0.12 + s.s * 6.28) * r * 0.12;
      v.set(s.x, r * 0.55 + bob, s.z);
      sc.setScalar(Math.max(pop, 0.0001));
      m.compose(v, q, sc);
      write(g.a.current, i, m);
      sc.setScalar(Math.max(pop * 1.14, 0.0001));
      m.compose(v, q, sc);
      write(g.b.current, i, m);
    });
    if (g.a.current) g.a.current.instanceMatrix.needsUpdate = true;
    if (g.b.current) g.b.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={position}>
      <instancedMesh ref={g.a} args={[g.body, g.mat, spots.length]} frustumCulled={false} />
      <instancedMesh ref={g.b} args={[g.body, g.ink, spots.length]} frustumCulled={false} />
    </group>
  );
};

// ---- BallPour: a stream of balls tumbling from `from` to `to` (world points) while start..end ----
// Each ball rides a short arc; `rate` balls per frame. Pair with a DumpTruck's tipped bed.
export const BallPour: React.FC<{ from: V3; to: V3; start: number; end: number; r?: number; color?: string; count?: number; spread?: number }> = ({
  from,
  to,
  start,
  end,
  r = 0.12,
  color = "#26262c",
  count = 70,
  spread = 0.5,
}) => {
  const frame = useCurrentFrame();
  const g = useInstancedPair(count, r, color);
  const life = 14;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      // each ball loops the arc every `life` frames; it exists only if it left the bed inside start..end
      const raw = (frame - start) / life + i / count;
      const t = raw - Math.floor(raw);
      const born = frame - t * life;
      const alive = born >= start && born <= end;
      const jx = (rnd(i * 7.1) - 0.5) * spread;
      const jz = (rnd(i * 3.7) - 0.5) * spread;
      v.set(
        from[0] + (to[0] - from[0]) * t + jx,
        from[1] + (to[1] - from[1]) * t * t + Math.sin(t * Math.PI) * 0.4,
        from[2] + (to[2] - from[2]) * t + jz,
      );
      const s = alive ? 1 : 0.0001;
      sc.setScalar(s);
      m.compose(v, q, sc);
      write(g.a.current, i, m);
      sc.setScalar(s * 1.14);
      m.compose(v, q, sc);
      write(g.b.current, i, m);
    }
    if (g.a.current) g.a.current.instanceMatrix.needsUpdate = true;
    if (g.b.current) g.b.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={g.a} args={[g.body, g.mat, count]} frustumCulled={false} />
      <instancedMesh ref={g.b} args={[g.body, g.ink, count]} frustumCulled={false} />
    </group>
  );
};

// ---- DumpTruck: faces +x, ~3.4 long. The bed tips up over the 12 frames ending on `tipAt` ----
// `drive` slides it along x from drive.fromX to the group position over drive.start..drive.end.
// `load` shows a heap of balls in the bed. The bed's rear lip (pour point) sits at local [-1.75, 1.25, 0]
// once tipped — feed that (plus the truck position) into BallPour.from.
export const DumpTruck: React.FC<Common & { color?: string; tipAt?: number; load?: string; drive?: { fromX: number; start: number; end: number } }> = ({
  color = "#ff8a1f",
  tipAt,
  load = "#26262c",
  drive,
  at,
  position = [0, 0, 0],
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const tilt = tipAt === undefined ? 0 : interpolate(frame, [tipAt - 12, tipAt], [0, 0.75], { ...clamp, easing: easeOut });
  const dx = drive ? interpolate(frame, [drive.start, drive.end], [drive.fromX - position[0], 0], { ...clamp, easing: easeOut }) : 0;
  const roll = drive ? -dx / 0.42 : 0;
  const shake = drive && frame < drive.end ? Math.sin(frame * 1.7) * 0.012 : 0;
  return (
    <Pop at={at} position={[position[0] + dx, position[1] + shake, position[2]]} rotation={rotation} scale={scale}>
      {/* chassis */}
      <Block size={[3.4, 0.25, 1.3]} color="#3a3d48" position={[0, 0.55, 0]} />
      {/* cab */}
      <Block size={[1.0, 1.15, 1.35]} color={color} position={[1.15, 1.22, 0]} />
      <Block size={[0.05, 0.5, 1.1]} color="#bfe8ff" position={[1.66, 1.45, 0]} ink={0.012} />
      <Block size={[0.6, 0.45, 0.05]} color="#bfe8ff" position={[1.2, 1.45, 0.68]} ink={0.012} />
      <Block size={[0.12, 0.3, 1.2]} color="#e8e8e8" position={[1.7, 0.75, 0]} ink={0.012} />
      <Ball r={0.07} color="#fff3b0" position={[1.72, 0.85, 0.45]} ink={0.01} />
      <Ball r={0.07} color="#fff3b0" position={[1.72, 0.85, -0.45]} ink={0.01} />
      {/* wheels */}
      {[1.15, -0.55, -1.25].map((x) =>
        [0.62, -0.62].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.42, z]} rotation={[Math.PI / 2, roll, 0]}>
            <Cyl r={0.42} h={0.3} color="#25252b" />
            <Cyl r={0.2} h={0.32} color="#c9c9cf" ink={0.01} />
          </group>
        )),
      )}
      {/* bed, hinged at the rear */}
      <group position={[-1.75, 0.72, 0]} rotation={[0, 0, tilt]}>
        <group position={[1.15, 0, 0]}>
          <Block size={[2.3, 0.1, 1.35]} color={color} position={[0, 0.05, 0]} />
          <Block size={[2.3, 0.6, 0.08]} color={color} position={[0, 0.35, 0.66]} />
          <Block size={[2.3, 0.6, 0.08]} color={color} position={[0, 0.35, -0.66]} />
          <Block size={[0.08, 0.75, 1.35]} color={color} position={[1.13, 0.42, 0]} />
          {/* ribbing */}
          {[-0.7, 0, 0.7].map((x) => (
            <Block key={x} size={[0.06, 0.6, 0.02]} color="#d96f12" position={[x, 0.35, 0.71]} ink={0} />
          ))}
          {tilt < 0.6 &&
            [-0.75, -0.35, 0.05, 0.45, 0.85].map((x, i) =>
              [-0.4, 0, 0.4].map((z, j) => <Ball key={`${i}${j}`} r={0.15} color={load} position={[x + (j % 2) * 0.15, 0.62 + ((i + j) % 2) * 0.1, z]} ink={0.012} />),
            )}
        </group>
      </group>
    </Pop>
  );
};

// ---- Signboard: road sign, warning diamond, billboard or sticky note with up to two lines ----
export const Signboard: React.FC<Common & { kind?: "highway" | "warning" | "billboard" | "note"; text: string; sub?: string; accent?: string }> = ({
  kind = "billboard",
  text,
  sub,
  accent = CLOTH.red,
  ...c
}) => {
  if (kind === "warning")
    return (
      <Pop {...c}>
        <Cyl r={0.04} h={1.4} color="#9aa0aa" position={[0, 0.7, -0.05]} ink={0.012} />
        <group position={[0, 1.75, 0]} rotation={[0, 0, Math.PI / 4]}>
          <Block size={[0.9, 0.9, 0.05]} color="#1d1a24" ink={0} />
          <Block size={[0.82, 0.82, 0.06]} color="#ffd23f" ink={0} />
        </group>
        <Label text={text} w={0.85} h={0.26} color={INK} position={[0, 1.8, 0.05]} />
        {sub && <Label text={sub} w={0.6} h={0.16} color={INK} position={[0, 1.58, 0.05]} />}
      </Pop>
    );
  if (kind === "highway")
    return (
      <Pop {...c}>
        {[-0.8, 0.8].map((x) => (
          <Cyl key={x} r={0.05} h={2.2} color="#9aa0aa" position={[x, 1.1, -0.06]} ink={0.012} />
        ))}
        <Block size={[2.2, 1.0, 0.06]} color="#1f7a46" position={[0, 2.4, 0]} />
        <Block size={[2.08, 0.88, 0.065]} color="#ffffff" position={[0, 2.4, 0]} ink={0} />
        <Block size={[2.02, 0.82, 0.07]} color="#1f7a46" position={[0, 2.4, 0]} ink={0} />
        <Label text={text} w={1.9} h={sub ? 0.4 : 0.6} color="#ffffff" position={[0, sub ? 2.52 : 2.4, 0.04]} />
        {sub && <Label text={sub} w={1.6} h={0.26} color="#ffffff" weight={700} position={[0, 2.18, 0.04]} />}
      </Pop>
    );
  if (kind === "note")
    return (
      <Pop {...c}>
        <Block size={[1.0, 1.0, 0.02]} color="#ffe873" rotation={[0, 0, 0.04]} ink={0.012} />
        <Label text={text} w={0.9} h={0.32} color={INK} position={[0, sub ? 0.12 : 0, 0.02]} />
        {sub && <Label text={sub} w={0.8} h={0.2} color={accent} position={[0, -0.2, 0.02]} />}
      </Pop>
    );
  return (
    <Pop {...c}>
      {[-1.1, 1.1].map((x) => (
        <Block key={x} size={[0.12, 2.0, 0.12]} color="#6b6f7a" position={[x, 1.0, -0.1]} ink={0.015} />
      ))}
      <Block size={[3.0, 1.5, 0.1]} color={accent} position={[0, 2.6, 0]} />
      <Block size={[2.8, 1.3, 0.11]} color="#fffdf5" position={[0, 2.6, 0]} ink={0} />
      <Label text={text} w={2.6} h={sub ? 0.62 : 0.9} color={INK} position={[0, sub ? 2.8 : 2.6, 0.07]} />
      {sub && <Label text={sub} w={2.3} h={0.36} color={accent} position={[0, 2.25, 0.07]} />}
    </Pop>
  );
};

// ---- Whiteboard on an easel: lines of text; line `strike` gets a red line drawn through on `strikeAt` ----
// Line `circle` gets a red ring around it instead, drawn on `circleAt`.
export const Whiteboard: React.FC<Common & { lines: string[]; strike?: number; strikeAt?: number; circle?: number; circleAt?: number; title?: string }> = ({
  lines,
  strike,
  strikeAt,
  circle,
  circleAt,
  title,
  ...c
}) => {
  const frame = useCurrentFrame();
  const top = title ? 2.05 : 2.15;
  const step = Math.min(0.32, (title ? 1.05 : 1.25) / Math.max(1, lines.length));
  const y = (i: number) => top - (title ? 0.32 : 0) - i * step;
  const sw = strikeAt === undefined ? 1 : interpolate(frame, [strikeAt - 6, strikeAt], [0, 1], clamp);
  const cr = circleAt === undefined ? 1 : interpolate(frame, [circleAt - 8, circleAt], [0, 1], clamp);
  const ring = useMemo(() => new THREE.RingGeometry(0.98, 1.0, 48, 1, 0, Math.PI * 2 * Math.max(0.001, cr)), [cr]);
  return (
    <Pop {...c}>
      {[-0.7, 0.7].map((x) => (
        <Block key={x} size={[0.07, 2.4, 0.07]} color="#8a8f9a" position={[x, 1.2, -0.12]} rotation={[0.08, 0, 0]} ink={0.012} />
      ))}
      <Block size={[2.0, 1.45, 0.08]} color="#8a8f9a" position={[0, 1.7, 0]} />
      <Block size={[1.9, 1.35, 0.085]} color="#ffffff" position={[0, 1.7, 0]} ink={0} />
      <Block size={[1.9, 0.06, 0.16]} color="#8a8f9a" position={[0, 0.98, 0.06]} ink={0.01} />
      {title && <Label text={title} w={1.6} h={0.24} color={CLOTH.blue} position={[0, top, 0.05]} />}
      {lines.map((l, i) => (
        <Label key={i} text={l} w={1.7} h={step * 0.78} color={INK} weight={800} position={[0, y(i), 0.05]} />
      ))}
      {strike !== undefined && (
        <Block size={[1.75 * sw, 0.05, 0.01]} color="#e2433a" position={[-0.875 + (1.75 * sw) / 2, y(strike), 0.06]} rotation={[0, 0, -0.04]} ink={0} />
      )}
      {circle !== undefined && (
        <mesh geometry={ring} position={[0, y(circle), 0.06]} scale={[0.9, step * 0.75, 1]}>
          <meshBasicMaterial color="#e2433a" toneMapped={false} />
        </mesh>
      )}
    </Pop>
  );
};

// ---- Bottle of water with a label; `level` 0..1 is how full it is ----
export const Bottle: React.FC<Common & { text?: string; level?: number; color?: string }> = ({ text = "WATER", level = 0.85, color = "#7cc6f2", ...c }) => (
  <Pop {...c}>
    <Cyl r={0.17} h={0.75} color="#d9f1ff" position={[0, 0.375, 0]} ink={0.015} />
    <Cyl r={0.165} h={0.72 * level} color={color} position={[0, (0.72 * level) / 2 + 0.01, 0]} ink={0} />
    <Cyl r={0.17} rTop={0.06} h={0.18} color="#d9f1ff" position={[0, 0.84, 0]} ink={0.015} />
    <Cyl r={0.065} h={0.09} color={CLOTH.blue} position={[0, 0.97, 0]} ink={0.012} />
    <Cyl r={0.175} h={0.24} color="#ffffff" position={[0, 0.42, 0]} ink={0.01} />
    <Label text={text} w={0.3} h={0.1} color={CLOTH.blue} position={[0, 0.42, 0.18]} />
  </Pop>
);

// ---- Seagull: flaps its wings, glides along x at `speed` units per frame from its position ----
export const Seagull: React.FC<Common & { speed?: number }> = ({ speed = 0.03, at, position = [0, 3, -2], rotation, scale = 1 }) => {
  const frame = useCurrentFrame();
  const flap = Math.sin(frame * 0.5) * 0.6;
  const x = position[0] + frame * speed;
  const y = position[1] + Math.sin(frame * 0.08) * 0.15;
  return (
    <Pop at={at} position={[x, y, position[2]]} rotation={rotation} scale={scale}>
      <Ball r={0.14} color="#ffffff" scale={[1.8, 0.9, 0.9]} ink={0.015} />
      <Ball r={0.09} color="#ffffff" position={[0.24, 0.07, 0]} ink={0.015} />
      <Block size={[0.1, 0.03, 0.04]} color="#ffb020" position={[0.35, 0.06, 0]} ink={0.008} />
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0.04, 0.06 * s]} rotation={[s * flap, 0, 0]}>
          <Block size={[0.22, 0.02, 0.4]} color="#e9eef3" position={[0, 0, 0.2 * s]} ink={0.012} />
          <Block size={[0.1, 0.021, 0.12]} color="#2f3445" position={[-0.02, 0, 0.36 * s]} ink={0} />
        </group>
      ))}
    </Pop>
  );
};

// ---- Price tag: a big swinging tag with a price, for "it cost just $X" beats ----
export const PriceTag: React.FC<Common & { text: string; color?: string }> = ({ text, color = "#ffd23f", ...c }) => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame * 0.15) * 0.08;
  return (
    <Pop {...c}>
      <group rotation={[0, 0, swing]}>
        <Cyl r={0.012} h={0.5} color="#c9c9cf" position={[0, -0.25, 0]} ink={0.006} />
        <group position={[0, -0.85, 0]}>
          <Block size={[1.1, 0.7, 0.04]} color={color} />
          <Ball r={0.05} color="#ffffff" position={[0, 0.25, 0.03]} ink={0.008} />
          <Label text={text} w={0.95} h={0.4} color={INK} position={[0, -0.06, 0.03]} />
        </group>
      </group>
    </Pop>
  );
};
