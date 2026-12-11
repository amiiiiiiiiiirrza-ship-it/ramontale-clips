import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, hash } from "../shapes";
import { useInk, useToon } from "../toon";
import { burst } from "./Ideas";

// Batch 6: dam parts for "build it up" shorts. A dam spans a gorge along x (from -half to +half),
// with the lake on the -z side and the downstream valley on +z. Same `at` contract as the other props.
type V3 = [number, number, number];

export const CONCRETE = "#bdb7aa";
export const CLAY = "#9a6a42";
export const LAKE = "#2f8fd0";

// Upstream face of the wall at x: straight at z = -thin/2, bowed into the lake by `curve` (0..1).
// `bow` is how far the middle bulges upstream at curve = 1.
export const damFaceZ = (x: number, half: number, thin: number, curve: number, bow = 0.4) => -thin / 2 - curve * bow * Math.max(0, 1 - (x / half) ** 2);

type WallShape = { half: number; height: number; thin: number; base: number; curve: number; bow: number; over: number };

// Cross-section stations along x: upstream-bottom, downstream-bottom, downstream-top, upstream-top.
const stations = (s: WallShape, N: number) => {
  const xs = Array.from({ length: N + 1 }, (_, i) => -(s.half + s.over) + ((2 * (s.half + s.over)) * i) / N);
  return xs.map((x) => {
    const z = damFaceZ(x, s.half, s.thin, s.curve, s.bow);
    // Normal of the face in the xz plane (pointing downstream).
    const dz = (damFaceZ(x + 0.01, s.half, s.thin, s.curve, s.bow) - damFaceZ(x - 0.01, s.half, s.thin, s.curve, s.bow)) / 0.02;
    const len = Math.hypot(dz, 1);
    const nx = -dz / len;
    const nz = 1 / len;
    const at = (u: number, y: number): V3 => [x + nx * u, y, z + nz * u];
    return { at, x, z, nx, nz };
  });
};

const wallGeometry = (s: WallShape) => {
  const N = 24;
  const st = stations(s, N);
  const ring = st.map((p) => [p.at(0, 0), p.at(s.base, 0), p.at(s.thin, s.height), p.at(0, s.height)]);
  const pos: number[] = [];
  // Wound so faces point outwards (the ink hull is BackSide, so inward faces would render solid black).
  const quad = (a: V3, b: V3, c: V3, d: V3) => pos.push(...a, ...c, ...b, ...a, ...d, ...c);
  for (let i = 0; i < N; i++) {
    const A = ring[i];
    const B = ring[i + 1];
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      quad(A[k], A[k2], B[k2], B[k]);
    }
  }
  // End caps
  const [a0, a1, a2, a3] = ring[0];
  quad(a0, a3, a2, a1);
  const [b0, b1, b2, b3] = ring[N];
  quad(b0, b1, b2, b3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
};

// ---- DamWall: a concrete wall across the gorge. `base` is the bottom thickness (thin = top), so
// thin === base is a plain slab and a bigger base makes a gravity-dam wedge; `curve` 0..1 bows it into
// the lake. `crack` (frame) draws a zig-zag crack on the downstream face, tints the wall red and
// squirts water through it until `fixed`. `spill` (0..1) hangs an overflowing water sheet down the
// downstream face. ----
export const DamWall: React.FC<{
  half?: number;
  height?: number;
  thin?: number;
  base?: number;
  curve?: number;
  bow?: number;
  over?: number;
  color?: string;
  red?: number;
  crack?: number;
  fixed?: number;
  spill?: number;
}> = ({ half = 1, height = 1.4, thin = 0.18, base = 0.18, curve = 0, bow = 0.4, over = 0.2, color = CONCRETE, red = 0, crack, fixed, spill = 0 }) => {
  const frame = useCurrentFrame();
  const q = (n: number) => Math.round(n * 200) / 200;
  const shape: WallShape = { half, height, thin, base: q(base), curve: q(curve), bow, over };
  const geo = useMemo(() => wallGeometry(shape), [half, height, thin, shape.base, shape.curve, bow, over]);
  const tint = "#" + new THREE.Color(color).lerp(new THREE.Color("#d9483b"), red).getHexString();
  const mat = useToon(tint);
  const inkMat = useInk();
  // Outline: same geometry pushed a little outwards. A uniform scale about the centre is enough here.
  const k = 1.012;
  const cracked = crack !== undefined && frame >= crack && (fixed === undefined || frame < fixed);
  const grow = crack === undefined ? 0 : interpolate(frame, [crack, crack + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Crack: a jagged line down the middle of the downstream face (only for the plain slab).
  const crackPts: V3[] = [
    [0.05, height * 0.98, 0],
    [-0.12, height * 0.78, 0],
    [0.08, height * 0.6, 0],
    [-0.06, height * 0.42, 0],
    [0.1, height * 0.22, 0],
    [-0.02, height * 0.05, 0],
  ];
  const zDown = damFaceZ(0, half, thin, curve, bow) + thin + 0.006;
  const sheet = useMemo(() => {
    if (spill <= 0) return null;
    const N = 24;
    const st = stations({ ...shape, over: 0 }, N);
    const pos: number[] = [];
    const lift = 0.025;
    for (let i = 0; i < N; i++) {
      const p = st[i];
      const r = st[i + 1];
      const a = p.at(shape.thin + lift, height + 0.04);
      const b = r.at(shape.thin + lift, height + 0.04);
      const c = r.at(shape.base + lift, 0.02);
      const d = p.at(shape.base + lift, 0.02);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [spill > 0, shape.base, shape.curve, half, height]);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={geo} material={inkMat} scale={[k, k, k]} />
      {cracked &&
        crackPts.slice(1).map((p, i) => {
          if (i / (crackPts.length - 1) > grow) return null;
          const a = crackPts[i];
          const dx = p[0] - a[0];
          const dy = p[1] - a[1];
          const len = Math.hypot(dx, dy);
          return <Block key={i} size={[0.035, len + 0.03, 0.01]} color="#2a1d18" position={[(a[0] + p[0]) / 2, (a[1] + p[1]) / 2, zDown]} rotation={[0, 0, Math.atan2(-dx, dy)]} ink={0} />;
        })}
      {cracked &&
        [0.6, 0.42, 0.22].map((y, i) => {
          const t0 = (crack ?? 0) + 8 + i * 4;
          if (frame < t0) return null;
          return (
            <group key={i} position={[crackPts[i + 2][0], height * y, zDown]}>
              {Array.from({ length: 6 }, (_, j) => {
                const ph = ((frame - t0) / 14 + j / 6) % 1;
                return (
                  <mesh key={j} position={[0, -0.55 * ph * ph, 0.05 + 0.45 * ph]} scale={0.035 + 0.03 * ph}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial color="#8fd0ff" transparent opacity={0.9 * (1 - ph)} depthWrite={false} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      {sheet && (
        <mesh geometry={sheet}>
          <meshBasicMaterial color="#5fb4ee" transparent opacity={0.75 * spill} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ---- StoneRow: round stones in a line across the gorge, each landing in turn from `at`.
// Gaps between them on purpose: the water gets through. ----
export const StoneRow: React.FC<{ half?: number; count?: number; at?: number; step?: number; z?: number; size?: number }> = ({ half = 1, count = 7, at, step = 2, z = 0, size = 0.15 }) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const x = -half + ((i + 0.5) * 2 * half) / count;
        const t0 = at === undefined ? undefined : at + i * step;
        if (t0 !== undefined && frame < t0 - 8) return null;
        const t = t0 === undefined ? 1 : interpolate(frame, [t0 - 8, t0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const r = size * (0.85 + hash(i * 3.7) * 0.35);
        const sq = burst(frame, t0, 7) * 0.15;
        const y = r * 0.8 + (1 - t * t) * 2;
        return (
          <Ball
            key={i}
            r={r}
            color={i % 2 ? "#8d8a84" : "#a19d95"}
            position={[x, y, z + (hash(i * 9.1) - 0.5) * 0.08]}
            scale={[1.15 + sq, 0.9 - sq, 1.0 + sq]}
            ink={0.012}
          />
        );
      })}
    </group>
  );
};

// ---- ClayFill: a soft brown bank packed between the stones. `soft` (0..1) darkens it and slumps it
// down and downstream, as it washes away. ----
export const ClayFill: React.FC<{ half?: number; height?: number; z?: number; soft?: number }> = ({ half = 1, height = 0.42, z = 0, soft = 0 }) => {
  const h = height * (1 - 0.85 * soft);
  const color = "#" + new THREE.Color(CLAY).lerp(new THREE.Color("#5e3b22"), soft).getHexString();
  if (h < 0.01) return null;
  return (
    <group position={[0, 0, z + 0.25 * soft]}>
      <Block size={[2 * half + 0.1, h, 0.42 + 0.5 * soft]} color={color} position={[0, h / 2, 0]} ink={0.012} />
      {[-0.6, -0.15, 0.35, 0.75].map((x, i) => (
        <Ball key={i} r={0.13} color={color} position={[x * half, h, 0.05]} scale={[1.6, 0.5 * (1 - soft), 1.3]} ink={0.008} />
      ))}
    </group>
  );
};

// ---- Rain: streaks falling over a box (`center`, `size`) while `amount` > 0 ----
export const Rain: React.FC<{ center: V3; size: V3; amount: number; count?: number }> = ({ center, size, amount, count = 160 }) => {
  const frame = useCurrentFrame();
  if (amount <= 0) return null;
  return (
    <group position={center}>
      {Array.from({ length: count }, (_, i) => {
        if (i / count > amount) return null;
        const x = (hash(i * 1.7) - 0.5) * size[0];
        const z = (hash(i * 5.3) - 0.5) * size[2];
        const y = ((((hash(i * 2.9) * size[1] - frame * 0.22) % size[1]) + size[1]) % size[1]) - size[1] / 2;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.012, 0.32, 0.012]} />
            <meshBasicMaterial color="#d8e8ff" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- Chute: an open concrete channel along `points` (a spillway or a mill race), with water running
// down it once `water` (0..1) is above zero. `width` inside; walls `wall` high. ----
export const Chute: React.FC<{ points: V3[]; width?: number; wall?: number; water?: number; color?: string }> = ({ points, width = 0.5, wall = 0.18, water = 0, color = CONCRETE }) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {points.slice(1).map((q, i) => {
        const p = points[i];
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        const dz = q[2] - p[2];
        const flat = Math.hypot(dx, dz);
        const len = Math.hypot(flat, dy);
        const yaw = Math.atan2(dx, dz);
        const pitch = -Math.atan2(dy, flat);
        const mid: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
        return (
          <group key={i} position={mid} rotation={[0, yaw, 0]}>
            <group rotation={[pitch, 0, 0]}>
              <Block size={[width + 0.16, 0.08, len + 0.08]} color={color} position={[0, -0.04, 0]} ink={0.01} />
              {[-1, 1].map((s) => (
                <Block key={s} size={[0.08, wall, len + 0.08]} color={color} position={[s * (width / 2 + 0.04), wall / 2 - 0.04, 0]} ink={0.01} />
              ))}
              {water > 0 && (
                <group>
                  <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[width, len + 0.06]} />
                    <meshBasicMaterial color="#4aa6e6" transparent opacity={0.9 * water} depthWrite={false} />
                  </mesh>
                  {Array.from({ length: 5 }, (_, j) => {
                    const ph = ((frame * 0.03 + j / 5 + i * 0.37) % 1 + 1) % 1;
                    return (
                      <mesh key={j} position={[(hash(j * 4.1 + i) - 0.5) * width * 0.7, 0.035, -len / 2 + ph * len]} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[0.05, 0.22]} />
                        <meshBasicMaterial color="#d8f0ff" transparent opacity={0.8 * water * Math.sin(ph * Math.PI)} depthWrite={false} />
                      </mesh>
                    );
                  })}
                </group>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
};
