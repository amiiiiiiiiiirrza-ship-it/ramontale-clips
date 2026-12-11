import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";

// Retro diner. Characters stand around z=0 on a checkerboard floor; the back wall sits at z=-3.
// A counter with stools runs across the back, a menu board and a pie case sit above it,
// and pendant lamps hang in the visible strip.
const WALL_Z = -3;
const CHROME = "#d6dde4";

const Stool: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, WALL_Z + 1.25]}>
    <Cyl r={0.2} h={0.04} color={CHROME} position={[0, 0.02, 0]} />
    <Cyl r={0.04} h={0.6} color={CHROME} position={[0, 0.32, 0]} />
    <Cyl r={0.2} h={0.12} color={CLOTH.red} position={[0, 0.66, 0]} />
  </group>
);

const Lamp: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 4.0, WALL_Z + 1.2]}>
    <Cyl r={0.015} h={1.6} color="#2f3445" position={[0, 0.8, 0]} ink={0} />
    <Cyl r={0.28} rTop={0.06} h={0.25} color={CLOTH.teal} />
    <Ball r={0.09} color="#fff3c4" position={[0, -0.13, 0]} ink={0.01} />
  </group>
);

export const Diner: React.FC = () => (
  <group>
    <color attach="background" args={["#fff3dd"]} />
    <ambientLight intensity={0.85} color="#fff6ea" />
    <directionalLight position={[3, 5, 4]} intensity={2.2} color="#ffffff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#ffe2c4" />

    {/* Floor: black and white checkerboard */}
    <Block size={[14, 0.1, 12]} color="#f7f2e8" position={[0, -0.05, 2]} ink={0} />
    {Array.from({ length: 14 }, (_, c) =>
      Array.from({ length: 12 }, (_, r) =>
        (c + r) % 2 ? (
          <Block key={`${c}-${r}`} size={[0.6, 0.01, 0.6]} color="#2f3445" position={[-4.2 + c * 0.6 + 0.3, 0.002, WALL_Z + r * 0.6 + 0.3]} ink={0} />
        ) : null,
      ),
    )}

    {/* Back wall: cream above, teal below, a chrome stripe and a red stripe between */}
    <Block size={[14, 7, 0.2]} color="#fff3dd" position={[0, 3.5, WALL_Z - 0.1]} ink={0} />
    <Block size={[14, 1.6, 0.04]} color={CLOTH.teal} position={[0, 0.8, WALL_Z + 0.02]} ink={0} />
    <Block size={[14, 0.1, 0.06]} color={CHROME} position={[0, 1.62, WALL_Z + 0.04]} />
    <Block size={[14, 0.1, 0.06]} color={CLOTH.red} position={[0, 1.75, WALL_Z + 0.04]} />

    {/* Menu board, high centre: dark board with coloured rows and price dots */}
    <group position={[-0.5, 3.55, WALL_Z + 0.04]}>
      <Block size={[1.9, 1.05, 0.05]} color="#2f3445" />
      <Block size={[1.4, 0.16, 0.02]} color={CLOTH.amber} position={[0, 0.36, 0.03]} ink={0} />
      {[0.12, -0.08, -0.28].map((y, i) => (
        <group key={y}>
          <Block size={[0.9 - i * 0.12, 0.05, 0.01]} color="#f7f2e8" position={[-0.35 - i * 0.06, y, 0.035]} ink={0} />
          <Ball r={0.06} color={[CLOTH.red, CLOTH.green, CLOTH.violet][i]} position={[0.65, y, 0.035]} scale={[1, 1, 0.2]} ink={0} />
        </group>
      ))}
    </group>

    {/* Round wall clock and a neon star, right */}
    <group position={[1.35, 3.75, WALL_Z + 0.05]}>
      <Cyl r={0.32} h={0.08} color={CLOTH.red} rotation={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.26} h={0.02} color="#ffffff" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.045]} ink={0} />
      <Block size={[0.03, 0.18, 0.01]} color="#1d1a24" position={[0, 0.07, 0.06]} ink={0} />
      <Block size={[0.13, 0.03, 0.01]} color="#1d1a24" position={[0.05, 0, 0.06]} ink={0} />
    </group>
    <group position={[1.4, 2.7, WALL_Z + 0.05]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Block key={i} size={[0.07, 0.3, 0.03]} color="#ff8fa3" rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[Math.sin((i / 5) * Math.PI * 2) * -0.13, Math.cos((i / 5) * Math.PI * 2) * 0.13, 0]} ink={0.01} />
      ))}
    </group>

    {/* Shelf behind the counter: mugs and a pie case */}
    <group position={[-0.4, 2.3, WALL_Z + 0.15]}>
      <Block size={[2.4, 0.06, 0.3]} color={CHROME} />
      {[0, 1, 2, 3].map((i) => (
        <Cyl key={i} r={0.08} h={0.16} color={[CLOTH.red, "#ffffff", CLOTH.amber, "#ffffff"][i]} position={[-1.0 + i * 0.22, 0.11, 0]} />
      ))}
      <group position={[0.65, 0.03, 0]}>
        <Block size={[0.9, 0.5, 0.3]} color="#dff3ff" position={[0, 0.25, 0]} ink={0.015} />
        <Cyl r={0.17} h={0.08} color="#d99a52" position={[-0.2, 0.08, 0]} />
        <Cyl r={0.17} h={0.08} color="#ff8fa3" position={[0.2, 0.08, 0]} />
        <Cyl r={0.17} h={0.08} color="#d99a52" position={[0, 0.3, 0]} />
      </group>
    </group>

    {/* Counter across the back, with things on top */}
    <group position={[0, 0, WALL_Z + 0.7]}>
      <Block size={[4.8, 0.1, 0.75]} color="#f7f2e8" position={[0, 1.05, 0]} />
      <Block size={[4.8, 0.06, 0.78]} color={CHROME} position={[0, 0.98, 0]} />
      <Block size={[4.7, 0.95, 0.65]} color={CLOTH.red} position={[0, 0.48, -0.02]} />
      <Block size={[4.7, 0.08, 0.02]} color={CHROME} position={[0, 0.6, 0.32]} ink={0} />
      {/* Coffee machine */}
      <group position={[-1.75, 1.1, -0.1]}>
        <Block size={[0.45, 0.55, 0.35]} color={CHROME} position={[0, 0.28, 0]} />
        <Cyl r={0.1} h={0.18} color="#5b3a23" position={[0, 0.1, 0.12]} />
      </group>
      {/* Milkshake with a straw and cherry */}
      <group position={[-0.9, 1.1, 0.1]}>
        <Cyl r={0.08} rTop={0.13} h={0.35} color="#ffd9e0" position={[0, 0.18, 0]} />
        <Ball r={0.13} color="#ffffff" position={[0, 0.37, 0]} scale={[1, 0.6, 1]} />
        <Ball r={0.045} color={CLOTH.red} position={[0, 0.47, 0]} />
        <Cyl r={0.015} h={0.35} color={CLOTH.red} position={[0.05, 0.5, 0]} rotation={[0, 0, -0.25]} ink={0.008} />
      </group>
      {/* Cake stand under a dome */}
      <group position={[0.75, 1.1, 0]}>
        <Cyl r={0.04} h={0.12} color={CHROME} position={[0, 0.06, 0]} />
        <Cyl r={0.22} h={0.03} color={CHROME} position={[0, 0.13, 0]} />
        <Cyl r={0.15} h={0.16} color="#ffd9e0" position={[0, 0.23, 0]} />
        <Ball r={0.04} color={CLOTH.red} position={[0, 0.33, 0]} />
      </group>
      {/* Ketchup, mustard and a napkin box */}
      <Cyl r={0.05} h={0.22} color={CLOTH.red} position={[1.5, 1.21, 0.05]} />
      <Cyl r={0.05} h={0.22} color={CLOTH.amber} position={[1.62, 1.21, 0.05]} />
      <Block size={[0.2, 0.14, 0.12]} color={CHROME} position={[1.85, 1.17, 0.05]} />
    </group>
    {[-1.9, -1.1, 0.1, 0.9, 1.75].map((x) => (
      <Stool key={x} x={x} />
    ))}

    <Lamp x={-1.3} />
    <Lamp x={1.0} />

    {/* Wide-shot edges: a red booth left, a jukebox right */}
    <group position={[-3.1, 0, WALL_Z + 1.2]}>
      <Block size={[1.0, 0.45, 1.4]} color={CLOTH.red} position={[0, 0.25, 0]} />
      <Block size={[0.25, 1.2, 1.4]} color={CLOTH.red} position={[-0.45, 0.6, 0]} />
      <Block size={[0.8, 0.06, 0.9]} color="#f7f2e8" position={[0.6, 0.78, 0]} />
    </group>
    <group position={[3.15, 0, WALL_Z + 0.7]}>
      <Block size={[0.9, 1.4, 0.6]} color={CLOTH.violet} position={[0, 0.7, 0]} />
      <Ball r={0.45} color={CLOTH.violet} position={[0, 1.4, 0]} scale={[1, 0.8, 0.66]} />
      <Block size={[0.6, 0.45, 0.03]} color={CLOTH.amber} position={[0, 1.0, 0.31]} ink={0.012} />
      {[-0.2, 0, 0.2].map((x) => (
        <Block key={x} size={[0.08, 0.5, 0.03]} color="#ff8fa3" position={[x, 0.45, 0.31]} ink={0.01} />
      ))}
    </group>

    {/* Foreground, below the caption band: the edge of a table with a burger, fries and a soda */}
    <group position={[0.4, 0, 3.6]} scale={0.6}>
      <Block size={[2.2, 0.06, 0.9]} color="#f7f2e8" position={[0, 0.32, 0]} />
      <Block size={[2.22, 0.05, 0.92]} color={CHROME} position={[0, 0.28, 0]} ink={0} />
      <Cyl r={0.05} h={0.28} color={CHROME} position={[0, 0.14, -0.2]} />
      <group position={[-0.55, 0.35, 0]}>
        <Cyl r={0.2} h={0.02} color="#ffffff" position={[0, 0.01, 0]} />
        <Ball r={0.13} color="#d99a52" position={[0, 0.07, 0]} scale={[1, 0.4, 1]} ink={0.012} />
        <Cyl r={0.135} h={0.035} color="#6b3d24" position={[0, 0.06, 0]} ink={0.01} />
        <Cyl r={0.14} h={0.012} color={CLOTH.green} position={[0, 0.085, 0]} ink={0} />
        <Ball r={0.13} color="#d99a52" position={[0, 0.1, 0]} scale={[1, 0.55, 1]} ink={0.012} />
      </group>
      <group position={[0.15, 0.35, 0.05]}>
        <Block size={[0.18, 0.14, 0.12]} color={CLOTH.red} position={[0, 0.07, 0]} />
        {[-0.05, 0, 0.05].map((x, i) => (
          <Block key={x} size={[0.025, 0.1, 0.025]} color="#ffd75e" position={[x, 0.17 + i * 0.01, 0]} rotation={[0, 0, (i - 1) * 0.15]} ink={0.006} />
        ))}
      </group>
      <group position={[0.7, 0.35, -0.05]}>
        <Cyl r={0.08} rTop={0.09} h={0.24} color="#9fd8ff" position={[0, 0.12, 0]} />
        <Cyl r={0.012} h={0.2} color={CLOTH.red} position={[0.02, 0.3, 0]} ink={0.006} />
      </group>
    </group>
  </group>
);
