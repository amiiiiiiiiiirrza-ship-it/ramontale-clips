import * as THREE from "three";
import { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../../kit/Camera";
import { RealPost } from "../../kit/real/Post";
import { RealStage, RealWater } from "../../kit/real/Stage";
import { real } from "../../kit/real/textures";
import { tex } from "../../kit/flat/textures";

// 5 s look test for the realistic kit: a concrete arch road bridge over a river.
// No characters, no captions. One calm camera move.

const SUN = { elevation: 30, azimuth: 35 };
const DECK_Y = 8;
const ARCH_PEAK = 7.1;
const SPRING = 0.6; // where the arch meets the abutment
const HALF = 17; // half span of the arch
const archY = (x: number) => SPRING + (ARCH_PEAK - SPRING) * (1 - (x / HALF) ** 2);

const Concrete: React.FC<{ repeat?: [number, number] }> = ({ repeat = [2, 2] }) => (
  <meshStandardMaterial color="#dcdad4" map={tex.concrete(repeat, "#c4c1ba")} bumpMap={tex.bump(tex.concrete(repeat, "#c4c1ba"))} bumpScale={0.4} roughness={0.85} />
);

const ArchRib: React.FC<{ z: number }> = ({ z }) => {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const x = -HALF + (i / 40) * HALF * 2;
      return new THREE.Vector3(x, archY(x), z);
    });
    // Rectangular-ish rib: a box section swept along the arch.
    const shape = new THREE.Shape();
    shape.moveTo(-0.45, -0.7);
    shape.lineTo(0.45, -0.7);
    shape.lineTo(0.45, 0.7);
    shape.lineTo(-0.45, 0.7);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { steps: 120, bevelEnabled: false, extrudePath: new THREE.CatmullRomCurve3(pts) });
  }, [z]);
  return (
    <mesh geometry={geo}>
      <Concrete repeat={[0.25, 0.25]} />
    </mesh>
  );
};

const Bridge: React.FC = () => {
  const cols: number[] = [];
  for (let x = -15; x <= 15.01; x += 2.5) if (Math.abs(x) > 0.5) cols.push(x);
  const piers = [-30, -23, 23, 30];
  const dashes = Array.from({ length: 36 }, (_, i) => -52 + i * 3);
  const posts = Array.from({ length: 53 }, (_, i) => -52 + i * 2);
  return (
    <group>
      {/* deck slab */}
      <mesh position={[0, DECK_Y - 0.45, 0]}>
        <boxGeometry args={[106, 0.9, 11]} />
        <Concrete repeat={[20, 2]} />
      </mesh>
      {/* road surface */}
      <mesh position={[0, DECK_Y + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[106, 8.4]} />
        <meshStandardMaterial map={real.asphalt([26, 2])} bumpMap={real.asphalt([26, 2])} bumpScale={0.4} roughness={0.92} />
      </mesh>
      {/* kerbs / footways */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, DECK_Y + 0.12, s * 4.85]}>
          <boxGeometry args={[106, 0.24, 1.3]} />
          <Concrete repeat={[30, 1]} />
        </mesh>
      ))}
      {/* lane markings */}
      {dashes.map((x) => (
        <mesh key={x} position={[x, DECK_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 0.16]} />
          <meshStandardMaterial color="#e8e6dc" roughness={0.6} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, DECK_Y + 0.02, s * 4.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[106, 0.14]} />
          <meshStandardMaterial color="#e8e6dc" roughness={0.6} />
        </mesh>
      ))}
      {/* railings: posts + two rails each side */}
      {[-1, 1].map((s) => (
        <group key={s}>
          {posts.map((x) => (
            <mesh key={x} position={[x, DECK_Y + 0.75, s * 5.4]}>
              <boxGeometry args={[0.12, 1.1, 0.12]} />
              <meshStandardMaterial color="#5f6a70" metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          {[0.75, 1.25].map((h) => (
            <mesh key={h} position={[0, DECK_Y + h, s * 5.4]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 106, 8]} />
              <meshStandardMaterial color="#6d787e" metalness={0.85} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
      {/* arch ribs + spandrel columns */}
      {[-3.6, 3.6].map((z) => (
        <group key={z}>
          <ArchRib z={z} />
          {cols.map((x) => {
            const bottom = archY(x) + 0.5;
            const h = DECK_Y - 0.9 - bottom;
            return h > 0.2 ? (
              <mesh key={x} position={[x, bottom + h / 2, z]}>
                <boxGeometry args={[0.55, h, 0.7]} />
                <Concrete repeat={[1, 2]} />
              </mesh>
            ) : null;
          })}
        </group>
      ))}
      {/* abutments where the arch lands */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (HALF + 1.8), 2.2, 0]}>
          <boxGeometry args={[4.4, 5.2, 10]} />
          <Concrete repeat={[2, 2]} />
        </mesh>
      ))}
      {/* approach piers */}
      {piers.map((x) => (
        <mesh key={x} position={[x, DECK_Y / 2 - 0.4, 0]}>
          <boxGeometry args={[1.4, DECK_Y - 0.8, 8]} />
          <Concrete repeat={[1, 3]} />
        </mesh>
      ))}
    </group>
  );
};

const PAINTS = ["#b3241f", "#e8e8e4", "#1f3d6b", "#2b2b2e", "#c9a227"];
const Car: React.FC<{ x: number; z: number; dir: 1 | -1; paint: string }> = ({ x, z, dir, paint }) => (
  <group position={[x, DECK_Y, z]} rotation={[0, dir === 1 ? 0 : Math.PI, 0]}>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[4.2, 0.7, 1.8]} />
      <meshPhysicalMaterial color={paint} metalness={0.4} roughness={0.35} clearcoat={1} clearcoatRoughness={0.08} />
    </mesh>
    <mesh position={[-0.2, 1.15, 0]}>
      <boxGeometry args={[2.3, 0.6, 1.6]} />
      <meshPhysicalMaterial color="#10161b" metalness={0.5} roughness={0.12} />
    </mesh>
    {[-1.35, 1.35].flatMap((wx) => [-0.85, 0.85].map((wz) => (
      <mesh key={`${wx}${wz}`} position={[wx, 0.35, wz]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
        <meshStandardMaterial color="#151515" roughness={0.8} />
      </mesh>
    )))}
  </group>
);

const Traffic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cars = [
    { x0: -40, z: -2.1, dir: 1 as const, v: 9, paint: PAINTS[0] },
    { x0: -14, z: -2.1, dir: 1 as const, v: 9, paint: PAINTS[1] },
    { x0: 30, z: 2.1, dir: -1 as const, v: 10, paint: PAINTS[2] },
    { x0: 6, z: 2.1, dir: -1 as const, v: 10, paint: PAINTS[3] },
    { x0: 52, z: 2.1, dir: -1 as const, v: 10, paint: PAINTS[4] },
  ];
  return (
    <>
      {cars.map((c, i) => (
        <Car key={i} x={c.x0 + c.dir * c.v * t} z={c.z} dir={c.dir} paint={c.paint} />
      ))}
    </>
  );
};

// River banks: flat grass on top, an earth slope extruded along the river down into the water.
const slopeGeo = (side: 1 | -1) => {
  const pts: [number, number][] = [[25.5, 1.2], [21, -0.3], [18, -2.5], [25.5, -2.5]];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * side, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: 300, bevelEnabled: false });
  g.translate(0, 0, -150);
  return g;
};
const Banks: React.FC = () => {
  const slopes = useMemo(() => [slopeGeo(-1), slopeGeo(1)], []);
  return (
    <>
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <mesh position={[s * 625, 1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1200, 2400]} />
            <meshStandardMaterial map={real.grass([140, 272])} roughness={0.95} />
          </mesh>
          <mesh geometry={slopes[i]}>
            <meshStandardMaterial map={real.earth([0.15, 0.15])} bumpMap={real.earth([0.15, 0.15])} bumpScale={1} roughness={0.95} />
          </mesh>
        </group>
      ))}
      {/* river bed under the water, so shallow edges are not see-through to nothing */}
      <mesh position={[0, -2.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 2400]} />
        <meshStandardMaterial color="#3d3a2e" roughness={1} />
      </mesh>
    </>
  );
};

const TREES: [number, number, number][] = [
  [-34, 14, 1.2], [-38, 9, 1], [-42, 20, 1.4], [-30, -16, 1.1], [-46, -10, 1.3], [-36, 30, 1],
  [33, 16, 1.2], [40, 10, 1.4], [36, -14, 1], [44, -22, 1.3], [48, 26, 1.1], [30, 34, 1],
  [-55, 4, 1.5], [58, -4, 1.4], [-60, -28, 1.3], [62, 40, 1.5],
];
const Trees: React.FC = () => (
  <>
    {TREES.map(([x, z, k], i) => (
      <group key={i} position={[x, 1.2, z]} scale={k}>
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

export const ArchBridge: React.FC<{ ao?: number; bloom?: number; exposure?: number; env?: number }> = ({ ao = 1, bloom = 0.15, exposure = 0.6, env = 0.5 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#9fb6c9" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <RealStage {...SUN} center={[0, 4, 0]} span={50} env={env} skyBright={1.7} />
        <CameraRig
          from={{ pos: [-27, 17, 34], look: [3, 5, 0], fov: 40 }}
          to={{ pos: [-20, 15, 31], look: [5, 5, 0], fov: 40 }}
          end={150}
        />
        <RealWater at={[0, 0, 0]} width={60} depth={2400} size={7} {...SUN} />
        <Banks />
        <Bridge />
        <Traffic />
        <Trees />
        <RealPost ao={ao} aoRadius={2} bloom={bloom} exposure={exposure} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
