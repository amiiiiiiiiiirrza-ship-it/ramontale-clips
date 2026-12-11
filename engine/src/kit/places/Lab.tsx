import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";

// Bright science lab. Characters stand around z=0; the back wall sits at z=-3.
// Tiled lower wall, a whiteboard and a chart grid above head height, a bench of glassware across the back.
const WALL_Z = -3;
const LIQUIDS = [CLOTH.green, CLOTH.violet, CLOTH.amber, CLOTH.blue, CLOTH.red, CLOTH.teal];

// A flask: a glass bulb and neck, with the liquid as a slightly wider squashed ball so it shows through the bottom half.
const Flask: React.FC<{ position: [number, number, number]; r?: number; liquid: string }> = ({ position, r = 0.16, liquid }) => (
  <group position={position}>
    <Ball r={r} color="#e8f6ff" position={[0, r, 0]} />
    <Ball r={r * 1.03} color={liquid} position={[0, r * 0.62, 0]} scale={[1, 0.62, 1]} ink={0.02} />
    <Cyl r={r * 0.32} h={r * 1.4} color="#e8f6ff" position={[0, r * 2.4, 0]} />
  </group>
);

const Beaker: React.FC<{ position: [number, number, number]; h?: number; liquid: string }> = ({ position, h = 0.32, liquid }) => (
  <group position={position}>
    <Cyl r={0.11} h={h} color="#e8f6ff" position={[0, h / 2, 0]} />
    <Cyl r={0.113} h={h * 0.55} color={liquid} position={[0, h * 0.275, 0]} ink={0.02} />
  </group>
);

export const Lab: React.FC = () => (
  <group>
    <color attach="background" args={["#9fdcc8"]} />
    <ambientLight intensity={0.9} color="#f4fbff" />
    <directionalLight position={[3, 6, 4]} intensity={2.1} color="#ffffff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#d6fff0" />

    {/* Floor: big pale tiles */}
    <Block size={[14, 0.1, 12]} color="#cfd8de" position={[0, -0.05, 2]} ink={0} />
    {Array.from({ length: 15 }, (_, i) => (
      <Block key={`x${i}`} size={[0.025, 0.01, 12]} color="#aeb9c2" position={[-7 + i, 0.002, 2]} ink={0} />
    ))}
    {Array.from({ length: 12 }, (_, i) => (
      <Block key={`z${i}`} size={[14, 0.01, 0.025]} color="#aeb9c2" position={[0, 0.002, -3 + i]} ink={0} />
    ))}

    {/* Back wall: mint paint above, white tiles below, a steel rail between */}
    <Block size={[14, 7, 0.2]} color="#9fdcc8" position={[0, 3.5, WALL_Z - 0.1]} ink={0} />
    <Block size={[14, 1.5, 0.04]} color="#f7fbfc" position={[0, 0.75, WALL_Z + 0.02]} ink={0} />
    {Array.from({ length: 29 }, (_, i) => (
      <Block key={`t${i}`} size={[0.02, 1.5, 0.01]} color="#cfe0e6" position={[-7 + i * 0.5, 0.75, WALL_Z + 0.05]} ink={0} />
    ))}
    {[0.5, 1.0].map((y) => (
      <Block key={y} size={[14, 0.02, 0.01]} color="#cfe0e6" position={[0, y, WALL_Z + 0.05]} ink={0} />
    ))}
    <Block size={[14, 0.08, 0.08]} color="#9aa7b2" position={[0, 1.52, WALL_Z + 0.04]} />

    {/* Whiteboard with scribbled working, left of centre */}
    <group position={[-0.75, 3.0, WALL_Z + 0.04]}>
      <Block size={[2.0, 1.25, 0.05]} color="#9aa7b2" />
      <Block size={[1.88, 1.13, 0.02]} color="#ffffff" position={[0, 0, 0.03]} ink={0} />
      {[0.35, 0.12, -0.11].map((y, i) => (
        <Block key={i} size={[0.7 + hash(i + 3) * 0.6, 0.035, 0.01]} color={i === 1 ? CLOTH.red : "#2f3445"} position={[-0.75 + (0.35 + hash(i + 3) * 0.3), y, 0.045]} ink={0} />
      ))}
      {/* A rising line chart in the corner */}
      {[0, 1, 2, 3].map((i) => (
        <Block key={`c${i}`} size={[0.24, 0.035, 0.01]} color={CLOTH.blue} position={[0.35 + i * 0.17, -0.32 + i * 0.08, 0.045]} rotation={[0, 0, 0.45]} ink={0} />
      ))}
      <Ball r={0.11} color={CLOTH.green} position={[-0.55, -0.32, 0.045]} scale={[1, 1, 0.15]} ink={0.015} />
      <Block size={[1.9, 0.06, 0.12]} color="#9aa7b2" position={[0, -0.62, 0.06]} />
      <Block size={[0.14, 0.04, 0.04]} color={CLOTH.red} position={[0.5, -0.57, 0.08]} />
    </group>

    {/* Chart grid (elements style) to the right: coloured squares */}
    <group position={[1.25, 3.25, WALL_Z + 0.04]}>
      <Block size={[1.15, 0.95, 0.04]} color="#ffffff" />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => (
          <Block
            key={`${r}-${c}`}
            size={[0.17, 0.17, 0.02]}
            color={LIQUIDS[Math.floor(hash(r * 5 + c + 20) * LIQUIDS.length)]}
            position={[-0.42 + c * 0.21, 0.32 - r * 0.21, 0.03]}
            ink={0.008}
          />
        )),
      )}
    </group>

    {/* Wall clock, high left */}
    <group position={[-2.1, 4.3, WALL_Z + 0.05]}>
      <Cyl r={0.3} h={0.08} color="#2f3445" rotation={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.25} h={0.02} color="#ffffff" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.045]} ink={0} />
      <Block size={[0.03, 0.17, 0.01]} color="#1d1a24" position={[0, 0.07, 0.06]} ink={0} />
      <Block size={[0.12, 0.03, 0.01]} color={CLOTH.red} position={[0.05, 0, 0.06]} ink={0} />
    </group>

    {/* Shelf of jars above the bench, right */}
    <group position={[1.3, 2.25, WALL_Z + 0.15]}>
      <Block size={[1.4, 0.06, 0.3]} color="#9aa7b2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[-0.55 + i * 0.27, 0.03, 0]}>
          <Cyl r={0.09} h={0.26 + hash(i + 40) * 0.1} color={LIQUIDS[(i + 2) % LIQUIDS.length]} position={[0, 0.15, 0]} />
          <Cyl r={0.095} h={0.05} color="#2f3445" position={[0, 0.3 + hash(i + 40) * 0.1, 0]} />
        </group>
      ))}
    </group>

    {/* Lab bench across the back with glassware */}
    <group position={[0, 0, WALL_Z + 0.45]}>
      <Block size={[4.6, 0.1, 0.8]} color="#2f3445" position={[0, 0.95, 0]} />
      <Block size={[4.5, 0.85, 0.7]} color="#f7fbfc" position={[0, 0.45, -0.02]} />
      {[-1.7, -0.6, 0.6, 1.7].map((x) => (
        <group key={x}>
          <Block size={[1.0, 0.7, 0.02]} color="#e3edf2" position={[x, 0.47, 0.34]} ink={0.01} />
          <Block size={[0.22, 0.04, 0.04]} color="#9aa7b2" position={[x, 0.72, 0.37]} />
        </group>
      ))}
      <Flask position={[-1.9, 1.0, 0.05]} liquid={CLOTH.green} r={0.2} />
      <Beaker position={[-1.45, 1.0, 0.1]} liquid={CLOTH.violet} />
      <Beaker position={[-1.2, 1.0, -0.12]} liquid={CLOTH.amber} h={0.24} />
      {/* Test-tube rack */}
      <group position={[-0.4, 1.0, 0.05]}>
        <Block size={[0.6, 0.06, 0.18]} color="#c98f5a" position={[0, 0.2, 0]} />
        <Block size={[0.6, 0.04, 0.18]} color="#c98f5a" position={[0, 0.02, 0]} />
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[-0.21 + i * 0.14, 0.22, 0]}>
            <Cyl r={0.035} h={0.36} color="#e8f6ff" />
            <Cyl r={0.037} h={0.16} color={LIQUIDS[i]} position={[0, -0.09, 0]} ink={0.012} />
          </group>
        ))}
      </group>
      {/* Microscope */}
      <group position={[0.55, 1.0, 0]}>
        <Block size={[0.4, 0.06, 0.3]} color="#2f3445" position={[0, 0.03, 0]} />
        <Block size={[0.08, 0.5, 0.08]} color="#2f3445" position={[-0.1, 0.3, -0.08]} rotation={[0, 0, -0.2]} />
        <Block size={[0.26, 0.04, 0.22]} color="#9aa7b2" position={[0.04, 0.2, 0]} />
        <Cyl r={0.06} h={0.42} color="#ffffff" position={[0.04, 0.48, 0]} rotation={[0, 0, 0.35]} />
        <Cyl r={0.04} h={0.1} color="#2f3445" position={[-0.04, 0.72, 0]} rotation={[0, 0, 0.35]} />
      </group>
      <Flask position={[1.25, 1.0, 0.1]} liquid={CLOTH.blue} />
      <Beaker position={[1.6, 1.0, -0.1]} liquid={CLOTH.red} h={0.38} />
      <Flask position={[1.95, 1.0, 0.05]} liquid={CLOTH.amber} r={0.13} />
    </group>

    {/* Tall plant in the far-left corner and a fume hood edge on the right, for wide shots */}
    <group position={[-2.9, 0, WALL_Z + 0.7]}>
      <Cyl r={0.2} rTop={0.25} h={0.45} color="#ffffff" position={[0, 0.225, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Ball key={i} r={0.17} color={i % 2 ? "#3fa86a" : CLOTH.green} position={[Math.sin(i * 1.3) * 0.15, 0.6 + i * 0.14, Math.cos(i * 1.3) * 0.1]} scale={[1, 1.6, 0.6]} />
      ))}
    </group>
    <group position={[3.2, 0, WALL_Z + 0.5]}>
      <Block size={[1.2, 2.8, 0.9]} color="#e3edf2" position={[0, 1.4, 0]} />
      <Block size={[1.0, 1.0, 0.04]} color="#bfe6ff" position={[0, 1.65, 0.46]} ink={0.01} />
      <Block size={[1.1, 0.06, 0.1]} color={CLOTH.amber} position={[0, 2.2, 0.5]} />
    </group>

    {/* Foreground, below the caption band: the edge of a low trolley with a notebook and a big round flask */}
    <group position={[0.4, 0, 3.6]}>
      <Block size={[2.4, 0.08, 1.0]} color="#9aa7b2" position={[0, 0.38, 0]} />
      <Block size={[0.06, 0.36, 0.06]} color="#2f3445" position={[-1.1, 0.18, -0.42]} />
      <Block size={[0.06, 0.36, 0.06]} color="#2f3445" position={[1.1, 0.18, -0.42]} />
      <Block size={[0.5, 0.05, 0.36]} color={CLOTH.amber} position={[-0.6, 0.445, 0]} rotation={[0, -0.25, 0]} />
      <Block size={[0.4, 0.01, 0.02]} color="#2f3445" position={[-0.6, 0.475, 0.05]} rotation={[0, -0.25, 0]} ink={0} />
      <Flask position={[0.5, 0.42, -0.1]} liquid={CLOTH.violet} r={0.11} />
      <Beaker position={[0.85, 0.42, 0.05]} liquid={CLOTH.green} h={0.18} />
    </group>
  </group>
);
