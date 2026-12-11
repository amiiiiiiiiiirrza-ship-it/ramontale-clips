import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";

// Sunny town street. Characters stand on the pavement around z=0; shop fronts sit at z=-3.
// Same framing rule as the living room: dress the x -2.1..2.1 strip, spill past it for wide shots.
const WALL_Z = -3;

// One shop front: wall, windows on the upper floors, a shop window and door at street level.
const Shop: React.FC<{ x: number; w: number; h: number; color: string; trim: string; awning: string; seed: number }> = ({ x, w, h, color, trim, awning, seed }) => (
  <group position={[x, 0, WALL_Z]}>
    <Block size={[w, h, 0.4]} color={color} position={[0, h / 2, -0.2]} />
    <Block size={[w + 0.15, 0.18, 0.55]} color={trim} position={[0, h + 0.09, -0.2]} />
    {/* Upper windows, some lit */}
    {Array.from({ length: Math.floor((h - 2.2) / 1.0) }, (_, row) =>
      [-1, 1].map((side) => (
        <group key={`${row}${side}`} position={[side * w * 0.24, 2.85 + row * 1.0, 0.02]}>
          <Block size={[0.5, 0.62, 0.05]} color={trim} />
          <Block size={[0.4, 0.52, 0.02]} color={hash(seed + row * 3 + side) > 0.55 ? "#ffe9a8" : "#9fd8ff"} position={[0, 0, 0.03]} ink={0} />
          <Block size={[0.56, 0.06, 0.14]} color={trim} position={[0, -0.33, 0.05]} />
        </group>
      )),
    )}
    {/* Shop window and door */}
    <Block size={[w * 0.5, 1.1, 0.05]} color="#bfe8ff" position={[-w * 0.15, 1.05, 0.03]} />
    <Block size={[w * 0.5 + 0.1, 0.08, 0.12]} color={trim} position={[-w * 0.15, 0.46, 0.05]} />
    <Block size={[0.6, 1.5, 0.05]} color={trim} position={[w * 0.3, 0.75, 0.03]} />
    <Ball r={0.035} color={CLOTH.amber} position={[w * 0.3 - 0.18, 0.75, 0.08]} ink={0} />
    {/* Striped awning */}
    {Array.from({ length: 6 }, (_, i) => (
      <Block
        key={i}
        size={[w / 6, 0.05, 0.7]}
        color={i % 2 ? "#fff6e6" : awning}
        position={[-w / 2 + w / 12 + (i * w) / 6, 1.95, 0.3]}
        rotation={[0.35, 0, 0]}
        ink={0.012}
      />
    ))}
  </group>
);

export const Street: React.FC = () => (
  <group>
    <color attach="background" args={["#9fd8ff"]} />
    <ambientLight intensity={0.9} color="#fff8ea" />
    <directionalLight position={[4, 6, 5]} intensity={2.3} color="#fff1d6" />
    <directionalLight position={[-4, 3, 2]} intensity={0.45} color="#cfe3ff" />

    {/* Sky plane: the canvas background does not show through reliably, so paint it */}
    <mesh position={[0, 3, -8]}>
      <planeGeometry args={[40, 30]} />
      <meshBasicMaterial color="#9fd8ff" />
    </mesh>

    {/* Clouds above the rooftops */}
    {[
      [-1.6, 5.6, -6],
      [1.9, 6.1, -6],
      [0.3, 6.6, -7],
    ].map(([x, y, z], i) => (
      <group key={i} position={[x, y, z]}>
        <Ball r={0.45} color="#ffffff" scale={[1.4, 0.8, 0.6]} ink={0.02} />
        <Ball r={0.35} color="#ffffff" position={[0.45, -0.05, 0]} scale={[1.2, 0.8, 0.6]} ink={0.02} />
        <Ball r={0.3} color="#ffffff" position={[-0.45, -0.08, 0]} scale={[1.2, 0.8, 0.6]} ink={0.02} />
      </group>
    ))}

    {/* Shop fronts, back to back */}
    <Shop x={-3.3} w={2.4} h={4.6} color="#f2b8a0" trim="#fff3dc" awning={CLOTH.green} seed={1} />
    <Shop x={-1.0} w={2.2} h={5.3} color="#a8c8f0" trim="#f7f2e8" awning={CLOTH.red} seed={7} />
    <Shop x={1.25} w={2.3} h={4.4} color="#f5d27a" trim="#fff8ea" awning={CLOTH.violet} seed={13} />
    <Shop x={3.55} w={2.3} h={5.0} color="#b9e0c4" trim="#fff3dc" awning={CLOTH.blue} seed={21} />

    {/* Hanging sign on the middle shop */}
    <group position={[0.1, 2.55, WALL_Z + 0.25]}>
      <Block size={[0.04, 0.04, 0.5]} color="#3a3340" position={[0, 0.22, -0.05]} />
      <Cyl r={0.26} h={0.06} color={CLOTH.amber} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0.15]} />
    </group>

    {/* Pavement with paving lines, then kerb and road */}
    <Block size={[16, 0.12, 5]} color="#e3dccd" position={[0, -0.06, -0.5]} ink={0} />
    {Array.from({ length: 15 }, (_, i) => (
      <Block key={`px${i}`} size={[0.025, 0.01, 5]} color="#c9c0ad" position={[-7 + i, 0.002, -0.5]} ink={0} />
    ))}
    {Array.from({ length: 5 }, (_, i) => (
      <Block key={`pz${i}`} size={[16, 0.01, 0.025]} color="#c9c0ad" position={[0, 0.002, -2.5 + i]} ink={0} />
    ))}
    <Block size={[16, 0.14, 0.25]} color="#b8b0a0" position={[0, -0.05, 2.1]} ink={0} />
    <Block size={[16, 0.1, 8]} color="#5b5f6b" position={[0, -0.13, 6.2]} ink={0} />
    {Array.from({ length: 8 }, (_, i) => (
      <Block key={`lane${i}`} size={[0.9, 0.01, 0.12]} color="#fff3dc" position={[-7 + i * 2, -0.075, 4.8]} ink={0} />
    ))}

    {/* Street lamp, left */}
    <group position={[-2.2, 0, -1.6]}>
      <Cyl r={0.12} h={0.25} color="#2f3445" position={[0, 0.125, 0]} />
      <Cyl r={0.045} h={3.2} color="#2f3445" position={[0, 1.7, 0]} />
      <Cyl r={0.2} rTop={0.08} h={0.3} color="#2f3445" position={[0, 3.4, 0]} />
      <Ball r={0.14} color="#ffe9a8" position={[0, 3.2, 0]} />
    </group>

    {/* Tree in a planter, right */}
    <group position={[2.35, 0, -1.4]}>
      <Block size={[0.7, 0.4, 0.7]} color="#8a5a34" position={[0, 0.2, 0]} />
      <Cyl r={0.08} rTop={0.06} h={1.6} color="#6b4630" position={[0, 1.2, 0]} />
      <Ball r={0.55} color={CLOTH.green} position={[0, 2.2, 0]} />
      <Ball r={0.42} color="#3fa86a" position={[-0.4, 1.95, 0.1]} />
      <Ball r={0.42} color="#3fa86a" position={[0.42, 2.0, -0.05]} />
      <Ball r={0.35} color={CLOTH.green} position={[0.1, 2.6, 0.15]} />
    </group>

    {/* Bench against the shop window */}
    <group position={[-0.9, 0, WALL_Z + 0.55]}>
      <Block size={[1.4, 0.07, 0.4]} color="#a8703f" position={[0, 0.45, 0]} />
      <Block size={[1.4, 0.3, 0.06]} color="#a8703f" position={[0, 0.7, -0.18]} />
      <Block size={[0.06, 0.45, 0.35]} color="#2f3445" position={[-0.6, 0.22, 0]} />
      <Block size={[0.06, 0.45, 0.35]} color="#2f3445" position={[0.6, 0.22, 0]} />
    </group>

    {/* Postbox and fire hydrant on the pavement */}
    <group position={[0.75, 0, WALL_Z + 0.5]}>
      <Cyl r={0.22} h={1.0} color={CLOTH.red} position={[0, 0.5, 0]} />
      <Ball r={0.22} color={CLOTH.red} position={[0, 1.0, 0]} scale={[1, 0.5, 1]} />
      <Block size={[0.24, 0.04, 0.05]} color="#1d1a24" position={[0, 0.8, 0.21]} ink={0} />
    </group>
    <group position={[-2.6, 0, 1.3]}>
      <Cyl r={0.13} h={0.5} color={CLOTH.amber} position={[0, 0.25, 0]} />
      <Ball r={0.13} color={CLOTH.amber} position={[0, 0.5, 0]} />
      <Cyl r={0.05} h={0.36} color={CLOTH.amber} rotation={[0, 0, Math.PI / 2]} position={[0, 0.33, 0]} />
    </group>

    {/* Foreground, below the caption band: kept low so it never hides a character */}
    <group position={[0.4, 0, 3.4]}>
      {[-1.3, 1.5].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Cyl r={0.1} h={0.55} color="#2f3445" position={[0, 0.275, 0]} />
          <Ball r={0.1} color="#2f3445" position={[0, 0.55, 0]} />
          <Cyl r={0.105} h={0.07} color={CLOTH.amber} position={[0, 0.4, 0]} ink={0.01} />
        </group>
      ))}
      <group position={[0.4, 0, 0.2]}>
        <Block size={[0.5, 0.05, 0.5]} color={CLOTH.red} position={[0, 0.025, 0]} />
        <Cyl r={0.06} rTop={0.02} h={0.55} color={CLOTH.red} position={[0, 0.3, 0]} />
        <Cyl r={0.12} rTop={0.09} h={0.08} color="#ffffff" position={[0, 0.26, 0]} ink={0} />
      </group>
      <Cyl r={0.35} h={0.02} color="#3a3d46" position={[-0.5, -0.07, 0.6]} />
    </group>
  </group>
);
