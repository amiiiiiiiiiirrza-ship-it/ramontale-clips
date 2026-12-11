import * as THREE from "three";
import { useMemo } from "react";
import { useInk, useToon } from "./toon";

type V3 = [number, number, number];

// Ink-outlined mesh: the shape, plus a slightly bigger back-face copy in ink.
// Uniform scale suits round shapes; flat ones use Block/Cyl, which grow the hull per axis.
export const Inked: React.FC<{ geometry: THREE.BufferGeometry; color: string; ink?: number; position?: V3; rotation?: V3; scale?: V3 }> = ({ geometry, color, ink = 0.035, position, rotation, scale = [1, 1, 1] }) => {
  const mat = useToon(color);
  const inkMat = useInk();
  geometry.computeBoundingSphere();
  const r = geometry.boundingSphere!.radius;
  const k = 1 + ink / Math.max(r, 0.05);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry} material={mat} />
      {ink > 0 && <mesh geometry={geometry} material={inkMat} scale={[k, k, k]} />}
    </group>
  );
};

type Placed = { color: string; position?: V3; rotation?: V3; ink?: number };

// Box with an even outline on every edge. ink={0} for walls and floors.
export const Block: React.FC<Placed & { size: V3 }> = ({ size, color, position, rotation, ink = 0.025 }) => {
  const [w, h, d] = size;
  const geo = useMemo(() => new THREE.BoxGeometry(w, h, d), [w, h, d]);
  const mat = useToon(color);
  const inkMat = useInk();
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} />
      {ink > 0 && <mesh geometry={geo} material={inkMat} scale={[(w + 2 * ink) / w, (h + 2 * ink) / h, (d + 2 * ink) / d]} />}
    </group>
  );
};

// Cylinder or cone (rTop differs). Lie it down with rotation.
export const Cyl: React.FC<Placed & { r: number; h: number; rTop?: number; seg?: number }> = ({ r, h, rTop = r, seg = 24, color, position, rotation, ink = 0.025 }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(rTop, r, h, seg), [rTop, r, h, seg]);
  const mat = useToon(color);
  const inkMat = useInk();
  const k = (Math.max(r, rTop) + ink) / Math.max(r, rTop);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} />
      {ink > 0 && <mesh geometry={geo} material={inkMat} scale={[k, (h + 2 * ink) / h, k]} />}
    </group>
  );
};

export const Ball: React.FC<Placed & { r: number; scale?: V3 }> = ({ r, color, position, rotation, scale, ink = 0.025 }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(r, 24, 16), [r]);
  return <Inked geometry={geo} color={color} ink={ink} position={position} rotation={rotation} scale={scale} />;
};

// Soft dark patch under anything that stands on the floor, so nothing looks like it floats.
export const ContactShadow: React.FC<{ r: number; position?: V3; opacity?: number }> = ({ r, position = [0, 0, 0], opacity = 0.22 }) => (
  <mesh position={[position[0], position[1] + 0.004, position[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
    <circleGeometry args={[r, 32]} />
    <meshBasicMaterial color="#000000" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// Same input, same output: varied sizes and colours without Math.random.
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
