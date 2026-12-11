import * as THREE from "three";
import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";

type V3 = [number, number, number];
const CIN = { cinema: true };

// Film lighting for a set: one shadow-casting sun, a cool sky fill, a warm bounce and a rim from
// behind, plus distance fog for depth. Needs <ThreeCanvas shadows>. Put <AutoShadows/> in the
// scene too so every toon mesh casts and catches shadows without touching each prop.
// `center` is where the shadow map is aimed (the middle of what the camera sees), `span` its half
// size in metres: small span = crisp shadows close up, big span = the whole yard.
export const CinemaLights: React.FC<{
  center?: V3;
  span?: number;
  sun?: V3; // direction the sun comes FROM, relative to center
  power?: number;
  fill?: number;
  warm?: string;
  sky?: string;
  ground?: string;
  rim?: number;
  fog?: [string, number, number] | null;
}> = ({ center = [0, 0, 0], span = 8, sun = [6, 10, 5], power = 3.1, fill = 0.5, warm = "#ffe2b8", sky = "#9fc8ff", ground = "#6b5a44", rim = 1.1, fog = ["#cfe0f0", 18, 70] }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  const pos: V3 = [center[0] + sun[0], center[1] + sun[1], center[2] + sun[2]];
  const rimPos: V3 = [center[0] - sun[0] * 0.8, center[1] + sun[1] * 0.5, center[2] - Math.abs(sun[2]) - 6];
  return (
    <>
      {fog && <fog attach="fog" args={fog} />}
      <primitive object={target} position={center} />
      <ambientLight userData={CIN} intensity={0.22} color="#fff6ea" />
      <hemisphereLight userData={CIN} args={[sky, ground, fill]} />
      <directionalLight
        userData={CIN}
        position={pos}
        target={target}
        intensity={power}
        color={warm}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
      />
      {/* Rim: a cool kick from behind that separates silhouettes from the background */}
      <directionalLight userData={CIN} position={rimPos} target={target} intensity={rim} color="#cfe6ff" />
    </>
  );
};

// Turns on cast + receive shadows for every lit mesh in the scene. Skips unlit things (sky, glows,
// ink hulls, overlays) so they neither block the sun nor get darkened. Also switches off the flat
// lights a kit Place brings (anything not from CinemaLights), so any place can be relit.
export const AutoShadows: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useFrame(() => {
    scene.traverse((o) => {
      if ((o as THREE.Light).isLight && !o.userData.cinema && !o.userData.keep) o.visible = false;
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.Material;
      const lit = mat && !(mat as THREE.MeshBasicMaterial).isMeshBasicMaterial && mat.side !== THREE.BackSide && !mat.transparent;
      // Cut-out cards (FlatPerson) are unlit but still cast a person-shaped shadow (userData.castShadow).
      m.castShadow = !!lit || !!m.userData.castShadow;
      m.receiveShadow = !!lit && !m.userData.noShadow;
    });
  });
  return null;
};
