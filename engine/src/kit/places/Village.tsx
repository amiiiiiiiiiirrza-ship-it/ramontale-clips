import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH, SKIN } from "../theme";
import { Birds, Butterflies, Chicken, FallingLeaves, Foreground, Motes, Villager } from "./Life";
import { Cloud, NoonLights, SkyDome, Sun } from "./Sky";

// A small, cheerful village square: packed-dirt ground, a ring of colourful thatched cottages behind,
// a stone well on the left, leafy trees, bunting between the houses, a lane leading off to the right.
// Characters stand around z=0, x within ±1.4. The well sits at x -2.1, z -0.6 — keep faces clear of it.
const DIRT = "#e3c08a";
const PATH = "#cfa56a";
const THATCH = "#d9a74a";
const THATCH_DARK = "#b9822f";

const Cottage: React.FC<{ position: [number, number, number]; wall: string; door?: string; ry?: number; s?: number }> = ({ position, wall, door = "#7a4b2a", ry = 0, s = 1 }) => (
  <group position={position} rotation={[0, ry, 0]} scale={s}>
    <Cyl r={1.1} h={1.5} color={wall} position={[0, 0.75, 0]} seg={20} />
    <Cyl r={1.45} rTop={0.06} h={1.3} color={THATCH} position={[0, 2.12, 0]} seg={20} />
    <Cyl r={1.47} rTop={1.3} h={0.14} color={THATCH_DARK} position={[0, 1.52, 0]} seg={20} ink={0.012} />
    <Block size={[0.5, 0.95, 0.06]} color={door} position={[0, 0.48, 1.08]} />
    <Block size={[0.36, 0.32, 0.06]} color="#bfe8ff" position={[-0.6, 0.95, 0.92]} rotation={[0, -0.55, 0]} />
    <Block size={[0.36, 0.32, 0.06]} color="#bfe8ff" position={[0.6, 0.95, 0.92]} rotation={[0, 0.55, 0]} />
  </group>
);

const Tree: React.FC<{ position: [number, number, number]; s?: number; leaf?: string }> = ({ position, s = 1, leaf = "#4cbf7a" }) => (
  <group position={position} scale={s}>
    <Cyl r={0.14} rTop={0.1} h={1.4} color="#8a5a34" position={[0, 0.7, 0]} />
    <Ball r={0.75} color={leaf} position={[0, 1.8, 0]} />
    <Ball r={0.55} color={leaf} position={[0.5, 1.5, 0.15]} />
    <Ball r={0.5} color={leaf} position={[-0.48, 1.55, 0.1]} />
  </group>
);

const Well: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <Cyl r={0.55} h={0.6} color="#a9a3a0" position={[0, 0.3, 0]} seg={16} />
    <Cyl r={0.45} h={0.02} color="#3d6f9e" position={[0, 0.6, 0]} seg={16} ink={0} />
    {/* stones */}
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <Block key={i} size={[0.22, 0.12, 0.08]} color="#8d8682" position={[Math.cos(a) * 0.56, 0.18 + (i % 2) * 0.22, Math.sin(a) * 0.56]} rotation={[0, -a + Math.PI / 2, 0]} ink={0.008} />;
    })}
    <Block size={[0.08, 1.1, 0.08]} color="#7a4b2a" position={[-0.5, 1.1, 0]} />
    <Block size={[0.08, 1.1, 0.08]} color="#7a4b2a" position={[0.5, 1.1, 0]} />
    <Block size={[1.4, 0.1, 0.9]} color={CLOTH.red} position={[0, 1.72, 0]} rotation={[0, 0, 0]} />
    <Cyl r={0.05} h={1.0} color="#7a4b2a" position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]} />
    <Cyl r={0.12} rTop={0.1} h={0.18} color="#8a5a34" position={[0.05, 1.05, 0]} />
  </group>
);

const FLAGS = [CLOTH.red, "#f2c14e", CLOTH.green, CLOTH.blue, CLOTH.violet, CLOTH.amber];

const Bunting: React.FC<{ from: [number, number, number]; to: [number, number, number]; n?: number }> = ({ from, to, n = 9 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      const sag = Math.sin(t * Math.PI) * 0.35;
      const p: [number, number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag, from[2] + (to[2] - from[2]) * t];
      return <Cyl key={i} r={0.13} rTop={0.01} h={0.26} seg={3} color={FLAGS[i % FLAGS.length]} position={[p[0], p[1] - 0.13, p[2]]} rotation={[Math.PI, 0, 0]} ink={0.006} />;
    })}
  </group>
);

export const Village: React.FC = () => (
  <group>
    <SkyDome top="#3a8ee6" horizon="#fff1c9" />
    <NoonLights strength={3} />
    <Sun position={[-6, 16, -40]} size={2.6} />
    <Cloud position={[6, 11, -34]} s={2.2} speed={0.003} span={40} />
    <Cloud position={[-9, 13, -38]} s={1.6} speed={0.0022} span={40} />
    <Cloud position={[-1, 15, -42]} s={1.9} speed={0.0026} span={40} />

    {/* Ground: grass far, dirt square near */}
    <Block size={[60, 0.2, 50]} color="#8fd06a" position={[0, -0.11, -10]} ink={0} />
    <Cyl r={4.6} h={0.02} color={DIRT} position={[0, 0.0, -0.6]} seg={40} ink={0} />
    {/* Lane leading off to the right */}
    <Block size={[1.6, 0.02, 14]} color={PATH} position={[3.6, 0.002, -3]} rotation={[0, -0.55, 0]} ink={0} />
    {/* pebbles */}
    {Array.from({ length: 22 }, (_, i) => (
      <Ball key={i} r={0.05} color="#bda07a" position={[(hash(i) - 0.5) * 7, 0.02, -0.6 + (hash(i * 5) - 0.5) * 5]} scale={[1, 0.5, 1]} ink={0.004} />
    ))}

    {/* Cottages around the back of the square */}
    <Cottage position={[-3.1, 0, -4.2]} wall="#f6d9a8" door={CLOTH.blue} ry={0.35} />
    <Cottage position={[0.1, 0, -5.4]} wall="#f4c7c3" door="#2f9a63" s={1.1} />
    <Cottage position={[3.3, 0, -4.4]} wall="#cfe8f7" door={CLOTH.red} ry={-0.35} />
    <Cottage position={[-6.4, 0, -6.5]} wall="#e9e0f8" ry={0.5} s={0.95} />
    <Cottage position={[6.6, 0, -7.2]} wall="#fbe7a8" ry={-0.5} />

    <Bunting from={[-3.1, 2.4, -3.3]} to={[0.1, 2.6, -4.4]} />
    <Bunting from={[0.1, 2.6, -4.4]} to={[3.3, 2.4, -3.5]} />

    <Well position={[-2.1, 0, -0.6]} />

    <Tree position={[2.5, 0, -1.9]} s={0.9} />
    <Tree position={[-4.8, 0, -2.2]} s={1.1} leaf="#3fae6a" />
    <Tree position={[5.2, 0, -3]} s={1.2} />
    <Tree position={[-1.6, 0, -8.5]} s={1.4} leaf="#3fae6a" />

    {/* Flower pots by the doors */}
    {[[-2.4, -3.1], [0.9, -4.1], [2.5, -3.3]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <Cyl r={0.16} rTop={0.2} h={0.25} color="#c9774a" position={[0, 0.12, 0]} />
        <Ball r={0.16} color={[CLOTH.red, CLOTH.violet, CLOTH.amber][i]} position={[0, 0.34, 0]} />
      </group>
    ))}

    {/* Hills on the horizon */}
    {[[-16, -34, 9], [0, -38, 12], [15, -33, 8]].map(([x, z, r], i) => (
      <Ball key={i} r={r} color={i % 2 ? "#6fbf5a" : "#7cc864"} position={[x, -r * 0.55, z]} ink={0.04} />
    ))}

    {/* Background life, all slow */}
    <Chicken position={[1.6, 0, -3.2]} facing={-0.5} />
    <Chicken position={[1.15, 0, -3.5]} facing={0.9} phase={41} color="#c8743a" />
    <Chicken position={[-4.0, 0, -3.3]} facing={0.3} phase={23} />
    <Villager from={[-1.8, -3.7]} to={[1.9, -3.9]} speed={0.003} cloth={CLOTH.amber} skin={SKIN.brown} load />
    <Villager from={[4.4, -6.5]} to={[3.0, -3.8]} speed={0.0035} phase={0.6} cloth={CLOTH.teal} skin={SKIN.tan} />
    <Birds position={[0, 7, -12]} n={3} s={1.4} />
    <Butterflies center={[0.9, 0.8, -3.4]} n={2} radius={0.8} />
    <Motes center={[0, 1.5, 0]} />
    <FallingLeaves from={[2.5, 2.0, -1.9]} color="#4fae5a" />

    {/* Foreground, below the caption band */}
    <Foreground grass="#6fb552" bale={-1.8} seed={9} />
  </group>
);
