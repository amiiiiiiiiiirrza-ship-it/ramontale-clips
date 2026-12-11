import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { Ball } from "../shapes";

type V3 = [number, number, number];

// High-noon outdoor sky: a dome around the whole set, deep blue overhead fading to pale yellow at
// the horizon, so high, low, side and overhead shots never show black. Unlit, so toon shading
// never greys it.
export const SkyDome: React.FC<{ top?: string; horizon?: string; radius?: number }> = ({ top = "#2f8fe8", horizon = "#fff3c4", radius = 90 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(radius, 48, 24);
    const a = new THREE.Color(top);
    const b = new THREE.Color(horizon);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      // 0 at (and below) the horizon, 1 straight up; the curve keeps the pale band thin.
      const t = Math.pow(Math.max(0, pos.getY(i) / radius), 0.55);
      const c = b.clone().lerp(a, t);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [top, horizon, radius]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  );
};

// Hard high-noon light: a strong warm key from above casting real shadows, a blue sky fill.
// Pair with <ThreeCanvas shadows> only if you want cast shadows; the places also lay ContactShadows.
export const NoonLights: React.FC<{ strength?: number }> = ({ strength: k = 2.6 }) => (
  <>
    <ambientLight intensity={0.85} color="#fff8ea" />
    <hemisphereLight args={["#bfe0ff", "#d9c79a", 0.55]} />
    <directionalLight position={[3, 9, 4]} intensity={k} color="#fff1d6" />
    <directionalLight position={[-4, 3, 2]} intensity={0.35} color="#cfe3ff" />
  </>
);

// A warm cartoon sun: a big soft glow, a ring of rays turning very slowly, and a golden disc.
// Reads as a sun, never a moon. Faces +z, so place it in the sky behind the set.
export const Sun: React.FC<{ position?: V3; size?: number; rays?: number }> = ({ position = [4.5, 14, -40], size = 2.4, rays = 12 }) => {
  const frame = useCurrentFrame();
  const spin = frame * 0.0025;
  return (
    <group position={position}>
      <mesh>
        <circleGeometry args={[size * 2.6, 48]} />
        <meshBasicMaterial color="#ffe9a8" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <circleGeometry args={[size * 1.65, 48]} />
        <meshBasicMaterial color="#ffd978" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.04]} rotation={[0, 0, spin]}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2;
          const long = i % 2 ? 1.0 : 1.3;
          const r = size * (1.25 + 0.45 * long);
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a - Math.PI / 2]}>
              <circleGeometry args={[size * 0.32 * long, 3]} />
              <meshBasicMaterial color="#ffc23a" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[0, 0, 0.06]}>
        <circleGeometry args={[size * 1.08, 48]} />
        <meshBasicMaterial color="#ffb703" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <circleGeometry args={[size, 48]} />
        <meshBasicMaterial color="#ffd23f" toneMapped={false} />
      </mesh>
      <mesh position={[-size * 0.3, size * 0.3, 0.1]}>
        <circleGeometry args={[size * 0.35, 32]} />
        <meshBasicMaterial color="#ffe98a" toneMapped={false} />
      </mesh>
    </group>
  );
};

// Puffy cloud. `speed` drifts it along +x by that many units per frame (frames are global, so keep
// it tiny: 0.001–0.004). It wraps round within ±`span`/2 of its start x, off-frame on both sides.
export const Cloud: React.FC<{ position: V3; s?: number; speed?: number; span?: number }> = ({ position, s = 1, speed = 0, span = 20 }) => {
  const frame = useCurrentFrame();
  const x = position[0] - span / 2 + ((((frame * speed + span / 2) % span) + span) % span);
  return (
    <group position={[speed ? x : position[0], position[1], position[2]]} scale={s}>
      <Ball r={0.45} color="#ffffff" scale={[1.4, 0.8, 0.6]} ink={0.02} />
      <Ball r={0.35} color="#ffffff" position={[0.45, -0.05, 0]} scale={[1.2, 0.8, 0.6]} ink={0.02} />
      <Ball r={0.3} color="#ffffff" position={[-0.45, -0.08, 0]} scale={[1.2, 0.8, 0.6]} ink={0.02} />
      <Ball r={0.28} color="#ffffff" position={[0.1, 0.28, 0]} scale={[1.2, 0.8, 0.6]} ink={0.02} />
    </group>
  );
};

// Flat unlit water sheet with a few pale ripple lines. `y` is the surface height.
export const Water: React.FC<{ size: [number, number]; position: V3; color?: string; ripples?: number; seed?: number }> = ({ size, position, color = "#2a86c9", ripples = 14, seed = 3 }) => {
  const lines = useMemo(
    () =>
      Array.from({ length: ripples }, (_, i) => {
        const h = Math.sin((i + seed) * 91.7) * 43758.5;
        const r = h - Math.floor(h);
        const h2 = Math.sin((i + seed) * 17.3) * 9631.1;
        const r2 = h2 - Math.floor(h2);
        return [(r - 0.5) * size[0] * 0.8, (r2 - 0.5) * size[1] * 0.9, 0.4 + r * 0.9] as const;
      }),
    [ripples, seed, size],
  );
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={size} />
        <meshToonMaterial color={color} />
      </mesh>
      {lines.map(([x, z, w], i) => (
        <mesh key={i} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, 0.05]} />
          <meshBasicMaterial color="#9fd6ff" transparent opacity={0.7} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
