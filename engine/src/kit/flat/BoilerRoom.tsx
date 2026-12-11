import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { tex } from "./textures";
import { Steam, Embers, LightShaft, Dust, flicker } from "./FX";

// A textured, lit boiler room for the flat-character style (kit/flat/FlatCharacter).
// Real-size metres: the boiler is 3.6 m tall, a kid is ~1.25 m. Floor at y 0.
//   back wall z −3, left wall x −5, window high on the back wall at x 2.2
//   BOILER_POS: the boiler's footprint centre. Stand people around x 0.5..1.5, z 0..1.
//   GAUGE_POS: world centre of the pressure gauge face (for close-ups / focus).
// `pressure` 0..1 drives the gauge needle; `fire` 0..1 the firebox glow; `steam` turns on the valve plume.

type V3 = [number, number, number];
export const BOILER_POS: V3 = [-1.2, 0, -1.2];
export const GAUGE_POS: V3 = [-1.2 + 0.0, 2.0, -1.2 + 0.78];
const CIN = { cinema: true };

const Std: React.FC<{ map?: THREE.Texture; color?: string; rough?: number; metal?: number; bump?: number; emissive?: string; emissiveIntensity?: number }> = ({ map, color = "#ffffff", rough = 0.8, metal = 0, bump = 0, emissive, emissiveIntensity }) => (
  <meshStandardMaterial
    map={map}
    color={color}
    roughness={rough}
    metalness={metal}
    bumpMap={bump && map ? tex.bump(map as THREE.CanvasTexture) : undefined}
    bumpScale={bump}
    emissive={emissive}
    emissiveIntensity={emissiveIntensity}
  />
);

const GaugeFace: React.FC<{ value: number }> = ({ value }) => {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f3ead6";
    g.beginPath();
    g.arc(256, 256, 250, 0, Math.PI * 2);
    g.fill();
    // red zone
    g.strokeStyle = "#c8372d";
    g.lineWidth = 34;
    g.beginPath();
    g.arc(256, 256, 190, Math.PI * 0.25 - 0.55, Math.PI * 0.25);
    g.stroke();
    g.strokeStyle = "#2a2622";
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5;
      const r0 = i % 5 ? 200 : 180;
      g.lineWidth = i % 5 ? 4 : 9;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      g.lineTo(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225);
      g.stroke();
    }
    g.fillStyle = "#2a2622";
    g.font = "bold 54px sans-serif";
    g.textAlign = "center";
    g.fillText("PSI", 256, 360);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const a = -(Math.PI * 0.75 + value * Math.PI * 1.5) + Math.PI * 2; // canvas angle → mesh rotation
  return (
    <group>
      <mesh>
        <circleGeometry args={[0.2, 48]} />
        <meshStandardMaterial map={map} roughness={0.5} />
      </mesh>
      <mesh rotation={[0, 0, a]} position={[0, 0, 0.012]}>
        <group>
          <mesh position={[0.075, 0, 0]}>
            <boxGeometry args={[0.16, 0.014, 0.006]} />
            <meshStandardMaterial color="#b3261e" roughness={0.4} />
          </mesh>
        </group>
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <cylinderGeometry args={[0.018, 0.018, 0.02, 16]} />
        <meshStandardMaterial color="#222" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* brass bezel */}
      <mesh position={[0, 0, 0.0]}>
        <torusGeometry args={[0.205, 0.025, 12, 48]} />
        <meshStandardMaterial color="#b8892e" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
};

const Pipe: React.FC<{ from: V3; to: V3; r?: number; color?: string }> = ({ from, to, r = 0.09, color = "#6d6a64" }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={mid.toArray()} quaternion={q}>
      <cylinderGeometry args={[r, r, a.distanceTo(b), 20]} />
      <Std map={tex.metal(color, [1, 4])} rough={0.55} metal={0.5} />
    </mesh>
  );
};

export const Boiler: React.FC<{ position?: V3; pressure?: number; fire?: number; steam?: boolean; steamFrom?: number }> = ({ position = BOILER_POS, pressure = 0.2, fire = 1, steam = false, steamFrom = 0 }) => {
  const frame = useCurrentFrame();
  const fl = flicker(frame, 1.3);
  const green = tex.paint("#35624f", [2, 1]);
  return (
    <group position={position}>
      {/* brick firebox */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.6, 1.0, 1.4]} />
        <Std map={tex.brick([1.2, 0.8], "#8a3f2c")} rough={0.95} bump={0.02} />
      </mesh>
      {/* fire door: glowing opening with an iron frame */}
      <FireMouth fire={fire} fl={fl} />
      {[[-0.31, 0.48, 0.04, 0.52], [0.31, 0.48, 0.04, 0.52]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.72]}>
          <boxGeometry args={[w, h, 0.04]} />
          <meshStandardMaterial color="#26241f" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {[0.72, 0.24].map((y) => (
        <mesh key={y} position={[0, y, 0.72]}>
          <boxGeometry args={[0.66, 0.05, 0.04]} />
          <meshStandardMaterial color="#26241f" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {/* the green tank */}
      <mesh position={[0, 2.1, 0]}>
        <cylinderGeometry args={[0.75, 0.75, 2.2, 48]} />
        <Std map={green} rough={0.6} metal={0.2} bump={0.01} />
      </mesh>
      <mesh position={[0, 3.2, 0]} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[0.75, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Std map={green} rough={0.6} metal={0.2} />
      </mesh>
      {/* rivet bands */}
      {[1.12, 2.1, 3.08].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0]}>
            <cylinderGeometry args={[0.775, 0.775, 0.07, 48]} />
            <Std map={tex.metal("#3c3a36")} rough={0.5} metal={0.7} />
          </mesh>
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.sin(a) * 0.79, y, Math.cos(a) * 0.79]}>
                <sphereGeometry args={[0.018, 8, 6]} />
                <meshStandardMaterial color="#2c2a27" metalness={0.7} roughness={0.4} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* flue up to the ceiling */}
      <mesh position={[0.25, 4.6, -0.2]}>
        <cylinderGeometry args={[0.18, 0.18, 2.6, 24]} />
        <Std map={tex.metal("#4a4743", [1, 3])} rough={0.6} metal={0.5} />
      </mesh>
      {/* steam valve on top */}
      <mesh position={[-0.35, 3.45, 0.2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.3, 16]} />
        <meshStandardMaterial color="#b8892e" metalness={0.9} roughness={0.3} />
      </mesh>
      {steam && <Steam position={[-0.35, 3.62, 0.2]} start={steamFrom} size={0.55} height={1.4} opacity={0.55} />}
      {/* gauge on a short stem, facing +z */}
      <mesh position={[0, 2.0, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.06, 12]} />
        <meshStandardMaterial color="#b8892e" metalness={0.9} roughness={0.3} />
      </mesh>
      <group position={[0, 2.0, 0.8]}>
        <GaugeFace value={pressure} />
      </group>
      {/* fire light + embers spilling from the door */}
      <pointLight userData={CIN} position={[0, 0.5, 1.1]} color="#ff7a2a" intensity={6 * fire * fl} distance={6} decay={1.6} />
      {fire > 0 && <Embers position={[0, 0.3, 0.85]} spread={0.4} height={1.4} />}
    </group>
  );
};

// Inside of the fire door: a dark mouth, a bed of glowing coals and soft flames licking up.
// Deterministic from the frame. Only the hottest bits are HDR so bloom stays on the fire.
const FireMouth: React.FC<{ fire: number; fl: number }> = ({ fire, fl }) => {
  const frame = useCurrentFrame();
  const puff = tex.puff();
  const coals = Array.from({ length: 11 }, (_, i) => {
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const r = a - Math.floor(a);
    return { x: -0.22 + (i / 10) * 0.44 + (r - 0.5) * 0.04, y: 0.31 + r * 0.05, s: 0.045 + r * 0.03, heat: 0.6 + 0.4 * Math.sin(frame * 0.2 + i * 1.7) };
  });
  return (
    <group position={[0, 0, 0.66]}>
      {/* back of the firebox: deep red, darker at the top */}
      <mesh position={[0, 0.48, 0]}>
        <planeGeometry args={[0.55, 0.42]} />
        <meshBasicMaterial color={new THREE.Color(0.35, 0.08, 0.03).multiplyScalar(0.8 + 0.4 * fire)} />
      </mesh>
      {coals.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, 0.02 + (i % 3) * 0.012]}>
          <dodecahedronGeometry args={[c.s, 0]} />
          <meshBasicMaterial color={new THREE.Color(1, 0.38, 0.08).multiplyScalar((0.5 + 1.6 * c.heat) * fire)} toneMapped={false} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((frame * 0.045 + i * 0.21) % 1);
        const x = -0.16 + i * 0.08 + Math.sin(frame * 0.3 + i) * 0.015;
        const h = 0.16 + 0.08 * Math.sin(frame * 0.4 + i * 2);
        return (
          <sprite key={i} position={[x, 0.36 + t * 0.14, 0.05]} scale={[0.14 * (1 - t * 0.5), h, 1]}>
            <spriteMaterial map={puff} color={new THREE.Color(1, 0.55, 0.15).multiplyScalar(1.8 * fire * fl)} transparent opacity={(1 - t) * 0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

// The room around the boiler.
export const BoilerRoom: React.FC<{ pressure?: number; fire?: number; steam?: boolean; steamFrom?: number; shaft?: boolean }> = ({ pressure, fire, steam, steamFrom, shaft = true }) => {
  const frame = useCurrentFrame();
  const keyTarget = useMemo(() => new THREE.Object3D(), []);
  return (
    <group>
      <fog attach="fog" args={["#3a3029", 7, 22]} />
      <color attach="background" args={["#241d18"]} />
      {/* lights */}
      <primitive object={keyTarget} position={[0, 0, 0]} />
      <ambientLight userData={CIN} intensity={0.18} color="#ffe2c4" />
      <hemisphereLight userData={CIN} args={["#cfd8e0", "#4a3424", 0.35]} />
      <directionalLight
        userData={CIN}
        position={[4, 8, -6]}
        target={keyTarget}
        intensity={2.4}
        color="#ffdcb0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {/* soft front fill so faces of props facing camera are not black */}
      <directionalLight userData={CIN} position={[2, 3, 8]} intensity={0.55} color="#c9d6ff" />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[14, 14]} />
        <Std map={tex.concrete([3, 3])} rough={0.92} bump={0.015} />
      </mesh>
      {/* back wall with the window hole: three panels around a 1.4 × 1.6 opening */}
      <group position={[0, 0, -3]}>
        <mesh position={[-2.95, 3, 0]}>
          <planeGeometry args={[8.9, 6]} />
          <Std map={tex.brick([4.4, 3], "#9c4a33")} rough={0.95} bump={0.02} />
        </mesh>
        <mesh position={[5.25, 3, 0]}>
          <planeGeometry args={[6.1, 6]} />
          <Std map={tex.brick([3, 3], "#9c4a33")} rough={0.95} bump={0.02} />
        </mesh>
        <mesh position={[2.2, 1.6, 0]}>
          <planeGeometry args={[1.4, 3.2]} />
          <Std map={tex.brick([0.7, 1.6], "#9c4a33")} rough={0.95} bump={0.02} />
        </mesh>
        <mesh position={[2.2, 5.6, 0]}>
          <planeGeometry args={[1.4, 0.8]} />
          <Std map={tex.brick([0.7, 0.4], "#9c4a33")} rough={0.95} bump={0.02} />
        </mesh>
        {/* window glow + mullions */}
        <mesh position={[2.2, 4.0, -0.05]}>
          <planeGeometry args={[1.4, 1.6]} />
          <meshBasicMaterial color={new THREE.Color("#ffe1b0").multiplyScalar(1.8)} toneMapped={false} fog={false} />
        </mesh>
        {[-0.35, 0.35].map((x) => (
          <mesh key={x} position={[2.2 + x, 4.0, 0.02]}>
            <boxGeometry args={[0.05, 1.6, 0.05]} />
            <meshStandardMaterial color="#2a2420" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[2.2, 4.0, 0.02]}>
          <boxGeometry args={[1.4, 0.05, 0.05]} />
          <meshStandardMaterial color="#2a2420" roughness={0.8} />
        </mesh>
        <mesh position={[2.2, 3.17, 0.08]}>
          <boxGeometry args={[1.6, 0.08, 0.2]} />
          <meshStandardMaterial color="#6e655b" roughness={0.9} />
        </mesh>
      </group>
      {/* left wall */}
      <mesh position={[-5, 3, 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[14, 6]} />
        <Std map={tex.brick([7, 3], "#8f4532")} rough={0.95} bump={0.02} />
      </mesh>
      {/* skirting soot along the walls */}
      <mesh position={[0, 0.3, -2.98]}>
        <planeGeometry args={[18, 0.6]} />
        <meshBasicMaterial color="#000" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      {/* ceiling beams */}
      {[-2, 0, 2, 4].map((z) => (
        <mesh key={z} position={[0, 5.9, z]}>
          <boxGeometry args={[14, 0.3, 0.25]} />
          <Std map={tex.metal("#3b3936", [6, 1])} rough={0.7} metal={0.4} />
        </mesh>
      ))}
      {/* pipe runs on the back wall, with a red valve wheel */}
      <Pipe from={[-5, 3.2, -2.75]} to={[6, 3.2, -2.75]} r={0.09} />
      <Pipe from={[-5, 3.55, -2.7]} to={[6, 3.55, -2.7]} r={0.07} color="#8a5b3a" />
      <Pipe from={[0.6, 0, -2.75]} to={[0.6, 3.2, -2.75]} r={0.07} />
      <group position={[0.6, 1.5, -2.6]}>
        <mesh>
          <torusGeometry args={[0.18, 0.025, 10, 32]} />
          <meshStandardMaterial color="#b3261e" roughness={0.45} metalness={0.2} />
        </mesh>
        {[0, Math.PI / 2].map((r) => (
          <mesh key={r} rotation={[0, 0, r]}>
            <boxGeometry args={[0.36, 0.025, 0.025]} />
            <meshStandardMaterial color="#b3261e" roughness={0.45} />
          </mesh>
        ))}
      </group>
      {/* pipe from boiler top to the wall run */}
      <Pipe from={[-1.55, 3.3, -1.2]} to={[-1.55, 3.3, -2.75]} r={0.08} />
      {/* clutter: coal heap and a shovel by the firebox */}
      <group position={[-2.6, 0, 0.1]}>
        {Array.from({ length: 40 }, (_, i) => {
          const a = i * 2.39, rr = Math.sqrt(i / 40) * 0.55;
          const y = Math.max(0.04, 0.35 - rr * 0.6);
          return (
            <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr * 0.8]} rotation={[a, i, 0]}>
              <dodecahedronGeometry args={[0.07 + (i % 3) * 0.02, 0]} />
              <meshStandardMaterial color="#1c1b1a" roughness={0.45} metalness={0.2} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[3.2, 0.45, -1.8]}>
        <boxGeometry args={[0.9, 0.9, 0.7]} />
        <Std map={tex.wood("#7a5232")} rough={0.9} />
      </mesh>
      <mesh position={[3.35, 1.15, -1.85]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.6, 0.5, 0.5]} />
        <Std map={tex.wood("#8a5f3a")} rough={0.9} />
      </mesh>

      <Boiler pressure={pressure} fire={fire} steam={steam} steamFrom={steamFrom} />

      {shaft && (
        <>
          <LightShaft from={[2.2, 4.0, -2.9]} to={[0.6, 0, 0.6]} width={1.3} strength={0.16 + 0.02 * Math.sin(frame * 0.05)} />
          <Dust center={[1.4, 2.0, -1.1]} size={[1.4, 3.6, 1.6]} count={50} />
        </>
      )}
    </group>
  );
};
