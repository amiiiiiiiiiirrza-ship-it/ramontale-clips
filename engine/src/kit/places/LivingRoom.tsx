import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";

// Cosy living room. Characters stand around z=0; the back wall sits at z=-3.
// The camera sees roughly x -2.1..2.1 at the wall, so the dressing is packed into that strip
// with spill past the edges for wide shots.
const WALL_Z = -3;
const BOOK_COLORS = [CLOTH.red, CLOTH.blue, CLOTH.green, CLOTH.amber, CLOTH.violet, CLOTH.teal, "#f2e6cf"];

export const LivingRoom: React.FC = () => (
  <group>
    <color attach="background" args={["#f3d9a4"]} />
    <ambientLight intensity={0.85} color="#fff4e0" />
    <directionalLight position={[3, 5, 4]} intensity={2.2} color="#fff1d6" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#cfe3ff" />

    {/* Floor: wooden planks running toward the camera */}
    <Block size={[14, 0.1, 12]} color="#c98f5a" position={[0, -0.05, 2]} ink={0} />
    {Array.from({ length: 13 }, (_, i) => (
      <Block key={i} size={[0.03, 0.01, 12]} color="#a8703f" position={[-6.5 + i * 1.08, 0.002, 2]} ink={0} />
    ))}

    {/* Back wall: paint above, panelled dado below, rail and skirting */}
    <Block size={[14, 7, 0.2]} color="#f3d9a4" position={[0, 3.5, WALL_Z - 0.1]} ink={0} />
    <Block size={[14, 1.1, 0.04]} color="#e0b973" position={[0, 0.55, WALL_Z + 0.02]} ink={0} />
    <Block size={[14, 0.08, 0.08]} color="#fff3dc" position={[0, 1.12, WALL_Z + 0.04]} />
    <Block size={[14, 0.16, 0.06]} color="#8a5a34" position={[0, 0.08, WALL_Z + 0.03]} ink={0} />

    {/* Window with curtains */}
    <group position={[1.05, 2.75, WALL_Z + 0.03]} scale={[0.8, 0.8, 1]}>
      <Block size={[1.6, 1.8, 0.04]} color="#9fd8ff" ink={0} />
      <Block size={[1.0, 0.35, 0.02]} color="#ffffff" position={[-0.25, 0.4, 0.03]} ink={0} />
      <Block size={[1.75, 0.1, 0.1]} color="#fff3dc" position={[0, 0.95, 0.03]} />
      <Block size={[1.75, 0.1, 0.1]} color="#fff3dc" position={[0, -0.95, 0.03]} />
      <Block size={[0.1, 1.9, 0.1]} color="#fff3dc" position={[-0.83, 0, 0.03]} />
      <Block size={[0.1, 1.9, 0.1]} color="#fff3dc" position={[0.83, 0, 0.03]} />
      <Block size={[0.06, 1.8, 0.06]} color="#fff3dc" position={[0, 0, 0.03]} />
      <Block size={[1.6, 0.06, 0.06]} color="#fff3dc" position={[0, 0, 0.03]} />
      <Block size={[1.85, 0.12, 0.2]} color="#fff3dc" position={[0, -1.02, 0.1]} />
      <Cyl r={0.03} h={2.4} color="#5b3a22" rotation={[0, 0, Math.PI / 2]} position={[0, 1.15, 0.15]} />
      <Block size={[0.45, 2.15, 0.08]} color={CLOTH.red} position={[-1.02, -0.05, 0.14]} />
      <Block size={[0.45, 2.15, 0.08]} color={CLOTH.red} position={[1.02, -0.05, 0.14]} />
    </group>

    {/* Wall clock and a small shelf fill the wall above head height */}
    <group position={[-0.2, 4.15, WALL_Z + 0.05]}>
      <Cyl r={0.32} h={0.08} color={CLOTH.amber} rotation={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.26} h={0.02} color="#fff9ec" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.045]} ink={0} />
      <Block size={[0.03, 0.18, 0.01]} color="#1d1a24" position={[0, 0.08, 0.06]} ink={0} />
      <Block size={[0.13, 0.03, 0.01]} color="#1d1a24" position={[0.06, 0, 0.06]} ink={0} />
    </group>
    <group position={[-1.6, 3.55, WALL_Z + 0.15]}>
      <Block size={[1.1, 0.06, 0.3]} color="#8a5a34" />
      <Cyl r={0.09} rTop={0.06} h={0.3} color={CLOTH.teal} position={[-0.3, 0.18, 0]} />
      <Block size={[0.25, 0.3, 0.2]} color={CLOTH.red} position={[0.05, 0.18, 0]} />
      <Ball r={0.12} color={CLOTH.green} position={[0.35, 0.15, 0]} />
    </group>

    {/* Sofa against the wall, left */}
    <group position={[-1.55, 0, WALL_Z + 0.55]}>
      <Block size={[2.2, 0.45, 0.85]} color={CLOTH.violet} position={[0, 0.32, 0]} />
      <Block size={[2.2, 0.75, 0.25]} color={CLOTH.violet} position={[0, 0.85, -0.32]} />
      <Block size={[0.25, 0.65, 0.85]} color="#6a4be0" position={[-1.12, 0.48, 0]} />
      <Block size={[0.25, 0.65, 0.85]} color="#6a4be0" position={[1.12, 0.48, 0]} />
      <Block size={[0.95, 0.14, 0.62]} color="#9a80ff" position={[-0.5, 0.61, 0.08]} />
      <Block size={[0.95, 0.14, 0.62]} color="#9a80ff" position={[0.5, 0.61, 0.08]} />
      <Block size={[0.42, 0.38, 0.14]} color={CLOTH.amber} position={[0.6, 0.85, -0.12]} rotation={[-0.2, 0, 0.15]} />
    </group>

    {/* Two framed pictures above the sofa */}
    <group position={[-1.85, 2.35, WALL_Z + 0.03]}>
      <Block size={[0.8, 0.6, 0.05]} color="#5b3a22" />
      <Block size={[0.66, 0.46, 0.02]} color="#bfe8c8" position={[0, 0, 0.03]} ink={0} />
      <Ball r={0.1} color={CLOTH.amber} position={[0.15, 0.08, 0.05]} scale={[1, 1, 0.2]} ink={0} />
      <Block size={[0.66, 0.14, 0.02]} color={CLOTH.green} position={[0, -0.16, 0.04]} ink={0} />
    </group>
    <group position={[-1.0, 2.65, WALL_Z + 0.03]}>
      <Block size={[0.5, 0.7, 0.05]} color="#5b3a22" />
      <Block size={[0.38, 0.58, 0.02]} color="#ffd9e0" position={[0, 0, 0.03]} ink={0} />
      <Ball r={0.11} color={CLOTH.red} position={[0, 0.06, 0.05]} scale={[1, 1, 0.2]} ink={0} />
    </group>

    {/* Floor lamp, far left */}
    <group position={[-2.95, 0, WALL_Z + 0.6]}>
      <Cyl r={0.22} h={0.05} color="#3a3340" position={[0, 0.025, 0]} />
      <Cyl r={0.03} h={1.9} color="#3a3340" position={[0, 0.98, 0]} />
      <Cyl r={0.2} rTop={0.13} h={0.4} color="#ffe6a8" position={[0, 2.05, 0]} />
    </group>

    {/* Bookshelf, right */}
    <group position={[2.55, 0, WALL_Z + 0.25]}>
      <Block size={[1.3, 2.6, 0.45]} color="#8a5a34" position={[0, 1.3, 0]} />
      <Block size={[1.16, 2.46, 0.05]} color="#5e3a1f" position={[0, 1.3, 0.2]} ink={0} />
      {[0.5, 1.15, 1.8].map((y, s) => (
        <group key={s}>
          <Block size={[1.16, 0.05, 0.4]} color="#a8703f" position={[0, y - 0.3, 0.02]} ink={0} />
          {Array.from({ length: 7 }, (_, b) => {
            const h = 0.32 + hash(s * 10 + b) * 0.2;
            const w = 0.1 + hash(s * 10 + b + 50) * 0.05;
            return (
              <Block
                key={b}
                size={[w, h, 0.3]}
                color={BOOK_COLORS[Math.floor(hash(s * 7 + b * 3) * BOOK_COLORS.length)]}
                position={[-0.48 + b * 0.155, y - 0.275 + h / 2, 0.05]}
                rotation={b === 6 ? [0, 0, 0.25] : undefined}
                ink={0.012}
              />
            );
          })}
        </group>
      ))}
      <Ball r={0.13} color={CLOTH.teal} position={[0.3, 2.73, 0]} />
    </group>

    {/* Potted plant between window and shelf */}
    <group position={[1.6, 0, WALL_Z + 0.55]}>
      <Cyl r={0.2} rTop={0.26} h={0.45} color="#d26a3c" position={[0, 0.225, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Ball key={i} r={0.17} color={i % 2 ? "#3fa86a" : CLOTH.green} position={[Math.sin(i * 1.3) * 0.15, 0.6 + i * 0.13, Math.cos(i * 1.3) * 0.1]} scale={[1, 1.6, 0.6]} />
      ))}
    </group>

    {/* Side table with a mug */}
    <group position={[0.2, 0, WALL_Z + 0.5]}>
      <Cyl r={0.26} h={0.04} color="#a8703f" position={[0, 0.62, 0]} />
      <Cyl r={0.04} h={0.6} color="#5b3a22" position={[0, 0.3, 0]} />
      <Cyl r={0.07} h={0.13} color="#ffffff" position={[0.05, 0.705, 0]} />
    </group>

    {/* Foreground, below the caption band: coffee table edge with a book and a bowl */}
    <group position={[0.4, 0, 3.6]}>
      <Block size={[2.4, 0.08, 1.0]} color="#a8703f" position={[0, 0.42, 0]} />
      <Block size={[0.08, 0.38, 0.08]} color="#5b3a22" position={[-1.05, 0.19, -0.4]} />
      <Block size={[0.08, 0.38, 0.08]} color="#5b3a22" position={[1.05, 0.19, -0.4]} />
      <Block size={[0.5, 0.07, 0.36]} color={CLOTH.blue} position={[-0.5, 0.5, 0]} rotation={[0, 0.3, 0]} />
      <Cyl r={0.22} rTop={0.28} h={0.12} color={CLOTH.teal} position={[0.45, 0.52, -0.05]} />
      <Ball r={0.08} color={CLOTH.red} position={[0.4, 0.6, -0.05]} />
      <Ball r={0.08} color={CLOTH.amber} position={[0.53, 0.6, 0]} />
    </group>

    {/* Rug under the characters */}
    <mesh position={[0, 0.003, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}>
      <circleGeometry args={[1.9, 48]} />
      <meshToonMaterial color={CLOTH.amber} />
    </mesh>
    <mesh position={[0, 0.0035, 0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]}>
      <ringGeometry args={[1.55, 1.68, 48]} />
      <meshToonMaterial color="#fff3dc" />
    </mesh>
  </group>
);
