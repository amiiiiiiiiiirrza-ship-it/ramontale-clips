import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";

// Sea floor. Characters stand around z=0 on sand; deep water is a painted plane at z=-8.
// Life comes from bubbles rising and fish drifting, both pure functions of the frame.
const WATER_Z = -8;
const CORAL = [CLOTH.red, "#ff8fa3", CLOTH.amber, CLOTH.violet];

const Seaweed: React.FC<{ position: [number, number, number]; h: number; seed: number }> = ({ position, h, seed }) => {
  const frame = useCurrentFrame();
  const n = Math.round(h / 0.22);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => (
        <Ball
          key={i}
          r={0.12}
          color={i % 2 ? "#2f9e6a" : CLOTH.green}
          position={[Math.sin(frame / 22 + i * 0.6 + seed) * 0.05 * i, 0.12 + i * 0.2, 0]}
          scale={[0.8, 1.4, 0.5]}
          ink={0.015}
        />
      ))}
    </group>
  );
};

const Fish: React.FC<{ y: number; z: number; speed: number; color: string; seed: number; r?: number }> = ({ y, z, speed, color, seed, r = 0.16 }) => {
  const frame = useCurrentFrame();
  const span = 9;
  // Wraps around so a fish that swims off one side comes back on the other.
  const x = ((hash(seed) * span + frame * speed) % span) - span / 2;
  return (
    <group position={[x, y + Math.sin(frame / 15 + seed) * 0.06, z]} rotation={[0, speed > 0 ? 0 : Math.PI, 0]}>
      <Ball r={r} color={color} scale={[1.5, 1, 0.6]} ink={0.015} />
      <Cyl r={r * 0.7} rTop={0.01} h={r * 0.9} color={color} rotation={[0, 0, Math.PI / 2]} position={[-r * 1.7, 0, 0]} ink={0.015} />
      <Ball r={r * 0.18} color="#1d1a24" position={[r * 0.8, r * 0.25, r * 0.4]} ink={0} />
    </group>
  );
};

const Bubbles: React.FC<{ x: number; z: number; seed: number }> = ({ x, z, seed }) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {[0, 1, 2, 3].map((i) => {
        const y = ((frame * 0.03 + i * 1.4 + hash(seed) * 5) % 5.6) + 0.2;
        return <Ball key={i} r={0.05 + hash(seed + i) * 0.05} color="#d9fbff" position={[x + Math.sin(frame / 10 + i) * 0.06, y, z]} ink={0.01} />;
      })}
    </group>
  );
};

export const DeepSea: React.FC = () => (
  <group>
    <color attach="background" args={["#0f4c6e"]} />
    <ambientLight intensity={0.85} color="#cfefff" />
    <directionalLight position={[2, 7, 3]} intensity={2.0} color="#e6fbff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#7fd6ff" />

    {/* Water: deep blue at the top, lighter teal near the floor */}
    <mesh position={[0, 3, WATER_Z - 0.5]}>
      <planeGeometry args={[40, 30]} />
      <meshBasicMaterial color="#0f4c6e" />
    </mesh>
    <mesh position={[0, 0.6, WATER_Z - 0.4]}>
      <planeGeometry args={[40, 3]} />
      <meshBasicMaterial color="#1f7a8c" />
    </mesh>
    {/* Light shafts from the surface */}
    {[-1.6, 0.4, 2.0].map((x, i) => (
      <mesh key={i} position={[x, 4.2, WATER_Z - 0.3]} rotation={[0, 0, 0.25]}>
        <planeGeometry args={[0.5 + i * 0.15, 9]} />
        <meshBasicMaterial color="#5fb6c9" transparent opacity={0.35} />
      </mesh>
    ))}

    {/* Sand floor with ripples, and dunes on the far edge */}
    <Block size={[20, 0.1, 16]} color="#e8d29a" position={[0, -0.05, 1]} ink={0} />
    {Array.from({ length: 10 }, (_, i) => (
      <Block key={i} size={[3 + hash(i + 5) * 3, 0.01, 0.03]} color="#d4bb7c" position={[-5 + hash(i + 9) * 10, 0.002, -4 + i * 0.9]} rotation={[0, 0.1, 0]} ink={0} />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <Ball key={i} r={1} color={i % 2 ? "#d4bb7c" : "#c9ad6a"} position={[-6 + i * 1.7, 0, -6.4]} scale={[1.6, 0.5 + hash(i + 30) * 0.4, 0.8]} ink={0.02} />
    ))}

    {/* Sunken submarine at the back, centred between the characters */}
    <group position={[0.15, 0.9, -4.2]} rotation={[0, 0, 0.12]}>
      <Ball r={0.9} color={CLOTH.amber} scale={[1.9, 0.75, 0.8]} />
      <Block size={[0.6, 0.55, 0.45]} color={CLOTH.amber} position={[0.2, 0.75, 0]} />
      <Cyl r={0.04} h={0.5} color="#2f3445" position={[0.35, 1.25, 0]} />
      {[-0.7, 0, 0.7].map((x) => (
        <group key={x} position={[x, 0.05, 0.62]}>
          <Cyl r={0.17} h={0.06} color="#2f3445" rotation={[Math.PI / 2, 0, 0]} />
          <Cyl r={0.12} h={0.02} color="#9fe7ff" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} ink={0} />
        </group>
      ))}
      <Block size={[0.08, 0.6, 0.5]} color="#c9862a" position={[-1.75, 0.05, 0]} />
    </group>
    <Bubbles x={0.55} z={-4} seed={11} />

    {/* Coral and rocks along the back */}
    {[
      [-1.7, -2.6],
      [1.6, -2.8],
      [-0.9, -3.4],
    ].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <Ball r={0.35} color="#7d8aa0" position={[0, 0.15, 0]} scale={[1.4, 0.8, 1]} />
        {[0, 1, 2].map((b) => (
          <Cyl key={b} r={0.07} rTop={0.09} h={0.5 + hash(i * 3 + b) * 0.4} color={CORAL[(i + b) % CORAL.length]} position={[-0.2 + b * 0.2, 0.5, 0]} rotation={[0, 0, -0.4 + b * 0.4]} />
        ))}
        <Ball r={0.13} color={CORAL[(i + 1) % CORAL.length]} position={[0.15, 0.4, 0.2]} />
      </group>
    ))}

    {/* Treasure chest, back right */}
    <group position={[1.05, 0, -2.1]} rotation={[0, -0.3, 0]}>
      <Block size={[0.6, 0.35, 0.4]} color="#8a5a34" position={[0, 0.18, 0]} />
      <Block size={[0.6, 0.06, 0.4]} color={CLOTH.amber} position={[0, 0.25, 0]} />
      <Block size={[0.6, 0.2, 0.4]} color="#8a5a34" position={[0, 0.5, -0.12]} rotation={[-0.6, 0, 0]} />
      <Ball r={0.07} color="#ffd75e" position={[-0.1, 0.4, 0.05]} />
      <Ball r={0.07} color="#ffd75e" position={[0.1, 0.38, 0.1]} />
    </group>

    {/* Seaweed groves */}
    <Seaweed position={[-2.2, 0, -2.2]} h={2.2} seed={1} />
    <Seaweed position={[-1.95, 0, -2.0]} h={1.6} seed={2} />
    <Seaweed position={[2.15, 0, -2.3]} h={2.0} seed={3} />
    <Seaweed position={[-0.3, 0, -3.0]} h={1.2} seed={4} />
    <Bubbles x={-2.0} z={-2.2} seed={21} />

    {/* Fish drifting across, kept above head height or behind the characters */}
    <Fish y={3.9} z={-3.5} speed={0.02} color={CLOTH.amber} seed={1} />
    <Fish y={4.5} z={-4} speed={-0.015} color={CLOTH.teal} seed={2} r={0.13} />
    <Fish y={3.4} z={-5} speed={0.012} color={CLOTH.red} seed={3} r={0.2} />
    <Fish y={4.9} z={-5.5} speed={-0.01} color={CLOTH.violet} seed={4} r={0.12} />

    {/* Jellyfish, high right */}
    <group position={[1.5, 4.6, -4]}>
      <Ball r={0.3} color="#ffb3d1" scale={[1, 0.7, 1]} ink={0.02} />
      {[-0.15, 0, 0.15].map((x) => (
        <Cyl key={x} r={0.02} h={0.5} color="#ffb3d1" position={[x, -0.35, 0]} ink={0.01} />
      ))}
    </group>

    {/* Foreground, below the caption band: low coral, a starfish and shells */}
    <group position={[0.4, 0, 3.6]}>
      <Ball r={0.2} color="#7d8aa0" position={[-1.0, 0.02, 0]} scale={[1.4, 0.5, 1]} />
      <Cyl r={0.04} rTop={0.055} h={0.22} color={CLOTH.red} position={[-1.08, 0.18, 0]} rotation={[0, 0, 0.3]} />
      <Cyl r={0.04} rTop={0.055} h={0.19} color="#ff8fa3" position={[-0.92, 0.17, 0.05]} rotation={[0, 0, -0.3]} />
      <group position={[0.2, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Block key={i} size={[0.06, 0.2, 0.04]} color={CLOTH.amber} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[Math.sin((i / 5) * Math.PI * 2) * -0.09, Math.cos((i / 5) * Math.PI * 2) * 0.09, 0]} ink={0.012} />
        ))}
      </group>
      <Ball r={0.1} color="#f7efe0" position={[0.95, 0.03, 0]} scale={[1.2, 0.6, 1]} />
      <Ball r={0.07} color="#ffd9e0" position={[1.2, 0.02, 0.2]} scale={[1.2, 0.6, 1]} />
    </group>
  </group>
);
