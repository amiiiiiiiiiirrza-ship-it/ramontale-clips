import * as THREE from "three";
import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Water } from "three/examples/jsm/objects/Water.js";
import { real } from "./textures";

type V3 = [number, number, number];

// ---- Realistic outdoor look (semi-real, like Blender/C4D explainer shorts) ----
// <RealStage/>  physical sky as background AND image-based light (everything picks up sky colour
//               in its shadows and reflections), plus one soft-shadow sun. Needs <ThreeCanvas shadows>.
// <RealWater/>  reflective water (mirrors the scene and sky) with moving procedural ripples.
// <RealPost/>   (in Post.tsx) ambient occlusion, bloom, ACES, grade. Put it last in the canvas.
// Use meshStandardMaterial / meshPhysicalMaterial with textures from ./textures and ../flat/textures.
// No toon materials or ink hulls in this look.

export const sunDir = (elevation: number, azimuth: number) =>
  new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - elevation), THREE.MathUtils.degToRad(azimuth));

// Gradient sky (zenith -> horizon) with a sun glow, in linear HDR values. Three's physical Sky is
// pale near the horizon, and a vertical frame is mostly horizon, so it reads as white haze.
const skyFor = (dir: THREE.Vector3, zenith: string, horizon: string, bright: number) => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new THREE.Color(zenith) },
      horizon: { value: new THREE.Color(horizon) },
      sun: { value: dir.clone().normalize() },
      bright: { value: bright },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 zenith; uniform vec3 horizon; uniform vec3 sun; uniform float bright; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(horizon, zenith, pow(h, 0.55));
        if (d.y < 0.0) c = horizon * mix(1.0, 0.55, clamp(-d.y * 4.0, 0.0, 1.0));
        float s = max(dot(d, sun), 0.0);
        c += vec3(1.0, 0.92, 0.8) * (pow(s, 6.0) * 0.25 + pow(s, 900.0) * 40.0);
        gl_FragColor = vec4(c * bright, 1.0);
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), m);
};

export const RealStage: React.FC<{
  elevation?: number; // sun height above the horizon, degrees (15 = golden, 45 = midday)
  azimuth?: number; // sun compass direction, degrees (0 = from +z, 90 = from +x)
  center?: V3; // where the shadow map is aimed
  span?: number; // half size of the shadowed area, metres
  sun?: number; // sun light strength
  env?: number; // sky light strength
  zenith?: string; // sky colour straight up
  horizon?: string; // sky colour at the horizon (fog defaults to this)
  skyBright?: number; // sky brightness (HDR multiplier)
  fog?: [string, number, number] | null;
  far?: number; // camera far plane; CameraRig sets 200, too short for open landscapes
}> = ({ elevation = 32, azimuth = 140, center = [0, 0, 0], span = 40, sun = 3.2, env = 0.4, zenith = "#2f6fc0", horizon = "#bcd6ea", skyBright = 2.2, fog, far = 1200 }) => {
  const { gl, scene, camera } = useThree();
  const dir = useMemo(() => sunDir(elevation, azimuth), [elevation, azimuth]);
  // Render the sky once into a cube map used as the background (HDR, so the sun stays bright),
  // and a blurred copy as the environment light: the "HDRI" every PBR material uses.
  const { background, envMap } = useMemo(() => {
    const s = new THREE.Scene();
    const k = skyFor(dir, zenith, horizon, skyBright);
    k.scale.setScalar(50);
    s.add(k);
    const cubeRT = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    new THREE.CubeCamera(0.1, 100, cubeRT).update(gl, s);
    // Ground bounce for the light probe: a dark warm lower hemisphere, so undersides are not lit by sky.
    s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#4a4636").multiplyScalar(0.6), side: THREE.BackSide })));
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.02);
    pm.dispose();
    return { background: cubeRT.texture, envMap: rt.texture };
  }, [gl, dir, zenith, horizon, skyBright]);
  const fogArgs: [string, number, number] | null = fog === undefined ? [horizon, 250, 1100] : fog;
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.far !== far) {
      cam.far = far;
      cam.updateProjectionMatrix();
    }
    scene.background = background;
    scene.environment = envMap;
    scene.environmentIntensity = env;
    // Every lit mesh casts and receives shadows unless it opts out with userData.noShadow.
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.userData.noShadow) return;
      m.castShadow = true;
      m.receiveShadow = true;
    });
  }, -10);
  const pos: V3 = [center[0] + dir.x * 80, center[1] + dir.y * 80, center[2] + dir.z * 80];
  return (
    <>
      {fogArgs && <fog attach="fog" args={fogArgs} />}
      <primitive object={target} position={center} />
      <directionalLight
        position={pos}
        target={target}
        intensity={sun}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0008}
        shadow-normalBias={0.08}
        shadow-camera-left={-span}
        shadow-camera-right={span}
        shadow-camera-top={span}
        shadow-camera-bottom={-span}
        shadow-camera-near={1}
        shadow-camera-far={200}
      />
    </>
  );
};

// Reflective water. Mirrors the scene and the sky, with procedural ripples that drift with `flow`.
// Never a flat colour. `size` is ripple scale (higher = smaller ripples), `distortion` how wobbly
// the reflection is.
export const RealWater: React.FC<{
  at?: V3;
  width?: number;
  depth?: number;
  color?: string;
  elevation?: number;
  azimuth?: number;
  size?: number;
  distortion?: number;
  speed?: number;
}> = ({ at = [0, 0, 0], width = 400, depth = 400, color = "#0f3a4a", elevation = 32, azimuth = 140, size = 4, distortion = 0.8, speed = 0.6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const water = useMemo(() => {
    const w = new Water(new THREE.PlaneGeometry(width, depth), {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: real.waterNormals(),
      sunDirection: sunDir(elevation, azimuth),
      sunColor: 0xfff1dc,
      waterColor: new THREE.Color(color).getHex(),
      distortionScale: distortion,
      fog: true,
    });
    w.rotation.x = -Math.PI / 2;
    w.material.uniforms.size.value = size;
    w.receiveShadow = false;
    w.userData.noShadow = true;
    return w;
  }, [width, depth, color, elevation, azimuth, size, distortion]);
  // Driven by the Remotion frame so every render of a frame is identical.
  water.material.uniforms.time.value = (frame / fps) * speed;
  return <primitive object={water} position={at} />;
};
