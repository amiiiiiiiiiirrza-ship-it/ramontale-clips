import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";

// Gallery hall. Characters stand around z=0 on a polished floor; the back wall sits at z=-3.
// A golden trophy on a pedestal under a glass case is the hero in the centre gap,
// framed paintings hang high, and marble columns stand at the wide-shot edges.
const WALL_Z = -3;
const GOLD = "#e8b84a";
const MARBLE = "#f3efe8";
const FRAME = "#c99a3e";

const Painting: React.FC<{ x: number; y: number; w: number; h: number; sky: string; hill: string; sun: string }> = ({ x, y, w, h, sky, hill, sun }) => (
  <group position={[x, y, WALL_Z + 0.04]}>
    <Block size={[w + 0.14, h + 0.14, 0.06]} color={FRAME} />
    <Block size={[w, h, 0.02]} color={sky} position={[0, 0, 0.035]} ink={0} />
    <Block size={[w, h * 0.3, 0.01]} color={hill} position={[0, -h * 0.35, 0.045]} ink={0} />
    <Ball r={w * 0.2} color={hill} position={[-w * 0.15, -h * 0.2, 0.045]} scale={[1.2, 0.7, 0.05]} ink={0} />
    <Cyl r={w * 0.09} h={0.01} color={sun} rotation={[Math.PI / 2, 0, 0]} position={[w * 0.25, h * 0.22, 0.05]} ink={0} />
  </group>
);

const Stanchion: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <Cyl r={0.14} h={0.04} color={GOLD} position={[0, 0.02, 0]} />
    <Cyl r={0.03} h={0.75} color={GOLD} position={[0, 0.4, 0]} />
    <Ball r={0.06} color={GOLD} position={[0, 0.8, 0]} />
  </group>
);

const Column: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, WALL_Z + 0.5]}>
    <Block size={[0.75, 0.25, 0.75]} color={MARBLE} position={[0, 0.12, 0]} />
    <Cyl r={0.28} h={4.6} color={MARBLE} position={[0, 2.55, 0]} seg={12} />
    <Block size={[0.75, 0.25, 0.75]} color={MARBLE} position={[0, 4.95, 0]} />
  </group>
);

export const Museum: React.FC = () => (
  <group>
    <color attach="background" args={["#7a2e3a"]} />
    <ambientLight intensity={0.85} color="#fff4ea" />
    <directionalLight position={[3, 7, 4]} intensity={2.1} color="#ffffff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#ffe6cc" />

    {/* Polished wooden floor with board lines */}
    <Block size={[14, 0.1, 12]} color="#d7a874" position={[0, -0.05, 2]} ink={0} />
    {Array.from({ length: 16 }, (_, i) => (
      <Block key={i} size={[0.02, 0.01, 12]} color="#c3925f" position={[-4.5 + i * 0.6, 0.002, 2]} ink={0} />
    ))}

    {/* Back wall: deep red above a cream dado, with a gold rail between */}
    <Block size={[14, 7, 0.2]} color="#9b3b4a" position={[0, 3.5, WALL_Z - 0.1]} ink={0} />
    <Block size={[14, 1.2, 0.04]} color="#f1e4cf" position={[0, 0.6, WALL_Z + 0.02]} ink={0} />
    <Block size={[14, 0.08, 0.06]} color={GOLD} position={[0, 1.22, WALL_Z + 0.04]} />

    {/* Paintings, high in the visible strip */}
    <Painting x={-1.35} y={3.95} w={0.95} h={0.6} sky="#9fd8ff" hill={CLOTH.green} sun="#ffd75e" />
    <Painting x={0.15} y={4.05} w={0.65} h={0.8} sky="#ffd2b0" hill={CLOTH.violet} sun={CLOTH.red} />
    <Painting x={1.55} y={3.95} w={0.85} h={0.6} sky="#cfe9ff" hill={CLOTH.teal} sun="#ffffff" />
    {/* Small brass picture lamps over each */}
    {[
      [-1.35, 4.35],
      [0.15, 4.55],
      [1.55, 4.35],
    ].map(([x, y]) => (
      <Block key={x} size={[0.4, 0.06, 0.12]} color={GOLD} position={[x, y, WALL_Z + 0.12]} ink={0.01} />
    ))}

    {/* Hero: a golden trophy on a pedestal under a glass case, in the centre gap */}
    <group position={[0.05, 0, WALL_Z + 1.3]}>
      <Block size={[0.6, 1.1, 0.6]} color={MARBLE} position={[0, 0.55, 0]} />
      <Block size={[0.7, 0.08, 0.7]} color={MARBLE} position={[0, 1.13, 0]} />
      <group position={[0, 1.17, 0]} scale={1.5}>
        <Cyl r={0.12} h={0.06} color={GOLD} position={[0, 0.03, 0]} />
        <Cyl r={0.03} h={0.18} color={GOLD} position={[0, 0.15, 0]} />
        <Cyl r={0.16} rTop={0.06} h={0.25} color={GOLD} position={[0, 0.36, 0]} rotation={[Math.PI, 0, 0]} />
        <Ball r={0.06} color="#ff8fa3" position={[0, 0.38, 0.14]} ink={0.01} />
      </group>
      {[-0.29, 0.29].flatMap((x) => [-0.29, 0.29].map((z) => (
        <Block key={`${x}${z}`} size={[0.03, 0.75, 0.03]} color={GOLD} position={[x, 1.55, z]} ink={0.006} />
      )))}
      <Block size={[0.64, 0.05, 0.64]} color={GOLD} position={[0, 1.94, 0]} />
      {/* Name plaque */}
      <Block size={[0.32, 0.12, 0.02]} color={GOLD} position={[0, 0.85, 0.31]} ink={0.008} />
    </group>

    {/* Velvet rope in front of the wall art */}
    <Stanchion x={-0.55} z={WALL_Z + 2.0} />
    <Stanchion x={0.65} z={WALL_Z + 2.0} />
    <Cyl r={0.03} h={1.2} color={CLOTH.red} rotation={[0, 0, Math.PI / 2]} position={[0.05, 0.7, WALL_Z + 2.0]} ink={0.01} />

    {/* A bust on a plinth behind the adult, a vase on a plinth behind the kid */}
    <group position={[-1.75, 0, WALL_Z + 0.6]}>
      <Block size={[0.5, 1.3, 0.5]} color={MARBLE} position={[0, 0.65, 0]} />
      <Block size={[0.45, 0.2, 0.3]} color="#d9d4cc" position={[0, 1.4, 0]} />
      <Ball r={0.2} color="#d9d4cc" position={[0, 1.68, 0]} scale={[0.9, 1.1, 1]} />
    </group>
    <group position={[1.8, 0, WALL_Z + 0.6]}>
      <Block size={[0.5, 1.1, 0.5]} color={MARBLE} position={[0, 0.55, 0]} />
      <Ball r={0.22} color={CLOTH.teal} position={[0, 1.33, 0]} scale={[1, 1.2, 1]} />
      <Cyl r={0.09} rTop={0.13} h={0.22} color={CLOTH.teal} position={[0, 1.65, 0]} />
      <Block size={[0.3, 0.04, 0.02]} color={GOLD} position={[0, 1.33, 0.22]} ink={0} />
    </group>

    {/* Wide-shot edges: marble columns, with a bench by the left one */}
    <Column x={-3.1} />
    <Column x={3.1} />
    <group position={[-2.6, 0, WALL_Z + 1.8]}>
      <Block size={[1.0, 0.08, 0.4]} color="#8a5a34" position={[0, 0.45, 0]} />
      <Block size={[0.08, 0.42, 0.35]} color="#2f3445" position={[-0.4, 0.21, 0]} />
      <Block size={[0.08, 0.42, 0.35]} color="#2f3445" position={[0.4, 0.21, 0]} />
    </group>

    {/* Foreground, below the caption band: a low rope barrier and a floor sign */}
    <group position={[0.4, 0, 3.6]} scale={0.6}>
      <Stanchion x={-1.0} z={0} />
      <Stanchion x={0.8} z={0} />
      <Cyl r={0.03} h={1.8} color={CLOTH.red} rotation={[0, 0, Math.PI / 2]} position={[-0.1, 0.62, 0]} ink={0.01} />
      <group position={[1.4, 0, 0.1]} rotation={[0, -0.3, 0]}>
        <Block size={[0.5, 0.35, 0.04]} color="#2f3445" position={[0, 0.45, 0]} rotation={[-0.3, 0, 0]} />
        <Block size={[0.3, 0.04, 0.01]} color={GOLD} position={[0, 0.5, 0.03]} rotation={[-0.3, 0, 0]} ink={0} />
        <Block size={[0.04, 0.3, 0.04]} color="#2f3445" position={[0, 0.15, 0]} />
      </group>
    </group>
  </group>
);
