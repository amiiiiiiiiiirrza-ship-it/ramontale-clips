import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { tex } from "./textures";

// Atmosphere for the flat-character style. Everything is driven by the frame number (no
// randomness at render time), so renders are repeatable and every still matches the video.

type V3 = [number, number, number];
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Rising steam / smoke: soft puffs born at `position`, rising `height` metres while they grow and fade.
export const Steam: React.FC<{ position: V3; count?: number; life?: number; height?: number; size?: number; spread?: number; color?: string; opacity?: number; wind?: number; start?: number; seed?: number }> = ({ position, count = 14, life = 60, height = 1.6, size = 0.5, spread = 0.12, color = "#f2efe8", opacity = 0.5, wind = 0.25, start = -999, seed = 1 }) => {
  const frame = useCurrentFrame();
  const map = tex.puff();
  if (frame < start) return null;
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, i) => {
        const age = (((frame - Math.max(start, -life)) + (i * life) / count) % life) / life;
        const r = hash(i + seed * 17);
        const x = (r - 0.5) * spread + wind * age * age;
        const y = height * (1 - Math.pow(1 - age, 1.6));
        const s = size * (0.4 + age * 1.6) * (0.8 + r * 0.4);
        const o = opacity * Math.min(1, age * 6) * (1 - age) * (1 - age);
        return (
          <sprite key={i} position={[x, y, (hash(i + 3) - 0.5) * spread]} scale={[s, s, s]}>
            <spriteMaterial map={map} color={color} transparent opacity={o} depthWrite={false} rotation={r * 6} />
          </sprite>
        );
      })}
    </group>
  );
};

// Glowing sparks drifting up out of a fire. Bright enough to bloom.
export const Embers: React.FC<{ position: V3; count?: number; life?: number; height?: number; spread?: number; size?: number; heat?: number; seed?: number }> = ({ position, count = 18, life = 50, height = 1.2, spread = 0.5, size = 0.035, heat = 6, seed = 2 }) => {
  const frame = useCurrentFrame();
  const map = tex.puff();
  const col = useMemo(() => new THREE.Color(1, 0.42, 0.12).multiplyScalar(heat), [heat]);
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, i) => {
        const l = life * (0.7 + hash(i + seed) * 0.6);
        const age = ((frame + i * 13.7) % l) / l;
        const r1 = hash(i * 3 + seed), r2 = hash(i * 7 + seed);
        const x = (r1 - 0.5) * spread + Math.sin(age * 9 + i) * 0.06;
        const z = (r2 - 0.5) * spread * 0.5;
        const y = age * height;
        const s = size * (1 - age * 0.6);
        return (
          <sprite key={i} position={[x, y, z]} scale={[s, s, s]}>
            <spriteMaterial map={map} color={col} transparent opacity={Math.min(1, (1 - age) * 2)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// A beam of light through a window: two crossed additive planes, bright at the top.
// `from` is the window, `to` where the light lands on the floor.
export const LightShaft: React.FC<{ from: V3; to: V3; width?: number; color?: string; strength?: number }> = ({ from, to, width = 1.2, color = "#ffd9a0", strength = 0.22 }) => {
  const map = tex.shaft();
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group position={mid.toArray()} rotation={e}>
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} rotation={[0, r, 0]} userData={{ noDepth: true }}>
          <planeGeometry args={[width, len]} />
          <meshBasicMaterial map={map} color={color} transparent opacity={strength} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </group>
  );
};

// Dust floating in a lit volume (inside a light shaft reads as "air").
export const Dust: React.FC<{ center: V3; size?: V3; count?: number; color?: string; seed?: number }> = ({ center, size = [2, 2, 2], count = 40, color = "#ffe6c0", seed = 3 }) => {
  const frame = useCurrentFrame();
  const map = tex.puff();
  return (
    <group position={center}>
      {Array.from({ length: count }, (_, i) => {
        const p = [0, 1, 2].map((k) => hash(i * 3 + k + seed * 31) - 0.5);
        const t = frame / 30;
        const x = p[0] * size[0] + Math.sin(t * 0.4 + i) * 0.08;
        const y = ((p[1] + 0.5 + t * 0.015 * (1 + hash(i))) % 1 - 0.5) * size[1];
        const z = p[2] * size[2] + Math.cos(t * 0.3 + i) * 0.08;
        const s = 0.012 + hash(i + 9) * 0.014;
        return (
          <sprite key={i} position={[x, y, z]} scale={[s, s, s]}>
            <spriteMaterial map={map} color={color} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

// Flicker for fire light: a smooth deterministic wobble around 1.
export const flicker = (frame: number, seed = 0, amount = 0.18) =>
  1 + amount * (0.6 * Math.sin(frame * 0.71 + seed) + 0.3 * Math.sin(frame * 1.93 + seed * 2) + 0.1 * Math.sin(frame * 4.1 + seed * 3));
