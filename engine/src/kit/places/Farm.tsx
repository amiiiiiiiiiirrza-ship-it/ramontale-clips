import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH, SKIN } from "../theme";
import { Cloud, SkyDome, Sun } from "./Sky";
import { Birds, Butterflies, Chicken, FallingLeaves, Foreground, Goat, Motes, Villager } from "./Life";

// Small village farm on a sunny day. Characters stand on the tilled field around z=0.
// Left and centre (x -2.6..1.0) is the field: dirt rows with a few thin sprouts — a poor farm,
// so crop props can fill it later. A low side fence at x 1.15 parts it from the dirt road on the
// right (x 1.4..2.8), where a passer-by walks. A hut, haystack and trees sit behind the back fence.
// Same framing rule as the other sets: dress the x -2.1..2.1 strip, spill past it for wide shots.
const SOIL = "#9a6a43";
const SOIL_DARK = "#7c5233";
const GRASS = "#8fcf6a";
const GRASS_DARK = "#6fb552";
const ROAD = "#e2c58f";
const WOOD = "#a8703f";
const WOOD_DARK = "#7f522c";

// Round-topped tree; `fruit` adds a few coloured dots.
const Tree: React.FC<{ position: [number, number, number]; s?: number; fruit?: string }> = ({ position, s = 1, fruit }) => (
  <group position={position} scale={s}>
    <Cyl r={0.13} rTop={0.09} h={1.5} color="#6b4630" position={[0, 0.75, 0]} />
    <Ball r={0.75} color={CLOTH.green} position={[0, 1.95, 0]} />
    <Ball r={0.55} color="#3fa86a" position={[-0.55, 1.65, 0.1]} />
    <Ball r={0.55} color="#3fa86a" position={[0.58, 1.7, -0.05]} />
    <Ball r={0.45} color={CLOTH.green} position={[0.1, 2.5, 0.15]} />
    {fruit &&
      [[-0.35, 2.0, 0.62], [0.3, 1.75, 0.66], [0.55, 2.2, 0.4], [-0.1, 2.45, 0.5], [-0.65, 1.6, 0.5]].map(([x, y, z], i) => (
        <Ball key={i} r={0.08} color={fruit} position={[x, y, z]} ink={0.01} />
      ))}
  </group>
);

// Fence run along x (back fence) or z (side fence): posts plus two rails.
const Fence: React.FC<{ from: number; to: number; at: number; along: "x" | "z"; h?: number }> = ({ from, to, at, along, h = 0.75 }) => {
  const n = Math.max(2, Math.round(Math.abs(to - from) / 0.7) + 1);
  const len = Math.abs(to - from);
  const mid = (from + to) / 2;
  const p = (v: number, y: number): [number, number, number] => (along === "x" ? [v, y, at] : [at, y, v]);
  const railSize = (t: number): [number, number, number] => (along === "x" ? [len, t, 0.05] : [0.05, t, len]);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const v = from + ((to - from) * i) / (n - 1);
        return <Block key={i} size={[0.09, h + 0.1, 0.09]} color={WOOD_DARK} position={p(v, (h + 0.1) / 2)} rotation={[0, 0, (hash(i * 7 + at) - 0.5) * 0.08]} ink={0.012} />;
      })}
      <Block size={railSize(0.07)} color={WOOD} position={p(mid, h * 0.78)} ink={0.012} />
      <Block size={railSize(0.07)} color={WOOD} position={p(mid, h * 0.38)} ink={0.012} />
    </group>
  );
};

// Village hut: mud walls, a door, a small window and a thatched roof.
const Hut: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <Block size={[2.2, 1.7, 1.8]} color="#e6c79a" position={[0, 0.85, 0]} />
    <Block size={[2.25, 0.18, 1.85]} color="#c9a273" position={[0, 0.09, 0]} />
    <Cyl r={1.75} rTop={0.06} h={1.3} seg={4} color="#d9a441" position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]} />
    <Cyl r={1.78} rTop={1.72} h={0.08} seg={4} color="#b98a2f" position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]} ink={0.01} />
    {/* Door and window on the front face */}
    <Block size={[0.55, 1.05, 0.05]} color={WOOD_DARK} position={[0.45, 0.6, 0.91]} />
    <Block size={[0.45, 0.4, 0.05]} color="#3a2a1e" position={[-0.5, 1.05, 0.91]} ink={0.01} />
    <Block size={[0.04, 0.4, 0.07]} color={WOOD} position={[-0.5, 1.05, 0.93]} ink={0} />
    <Block size={[0.45, 0.04, 0.07]} color={WOOD} position={[-0.5, 1.05, 0.93]} ink={0} />
  </group>
);

const Haystack: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <Ball r={0.7} color="#e8c25a" position={[0, 0.35, 0]} scale={[1, 0.85, 1]} />
    <Ball r={0.4} color="#f0cf6e" position={[0.05, 0.85, 0]} scale={[1, 0.8, 1]} />
    <Block size={[1.3, 0.05, 0.05]} color="#c79a35" position={[0, 0.45, 0.66]} rotation={[0, 0, 0.15]} ink={0} />
  </group>
);

// A thin sprout: two little leaves on a short stem — the field before anything grows.
const Sprout: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <Cyl r={0.012} h={0.12} color="#2f9a63" position={[0, 0.06, 0]} ink={0.005} />
    <Ball r={0.05} scale={[1, 0.35, 0.5]} color="#4cbf7a" position={[0.05, 0.12, 0]} rotation={[0, 0, 0.4]} ink={0.006} />
    <Ball r={0.05} scale={[1, 0.35, 0.5]} color="#4cbf7a" position={[-0.05, 0.12, 0]} rotation={[0, 0, -0.4]} ink={0.006} />
  </group>
);

const FIELD_X0 = -2.7;
const FIELD_X1 = 0.95;
const ROWS = [-1.9, -1.45, -1.0, -0.55, -0.1, 0.35, 0.8, 1.25];

export const Farm: React.FC = () => (
  <group>
    <color attach="background" args={["#a6dcff"]} />
    <ambientLight intensity={0.9} color="#fff8ea" />
    <directionalLight position={[4, 6, 5]} intensity={2.3} color="#fff1d6" />
    <directionalLight position={[-4, 3, 2]} intensity={0.45} color="#cfe3ff" />

    {/* Sky dome, sun and slow-drifting clouds */}
    <SkyDome top="#3a8ee6" />
    <Sun position={[2.8, 6.2, -9]} size={0.5} />
    <Cloud position={[-1.8, 5.5, -6.8]} s={0.95} speed={0.0025} span={18} />
    <Cloud position={[0.6, 6.4, -7.2]} s={1.1} speed={0.002} span={18} />
    <Cloud position={[4.2, 5.0, -7]} s={0.85} speed={0.003} span={18} />
    <Birds position={[0, 4.6, -6]} n={3} />
    <Birds position={[2, 5.3, -7.5]} n={2} speed={0.005} phase={300} s={0.8} />

    {/* Rolling hills on the horizon */}
    <Ball r={4} color="#9bd477" position={[-5, -1.6, -7]} scale={[1.6, 0.8, 0.5]} ink={0} />
    <Ball r={4} color="#86c765" position={[3.5, -1.9, -7.2]} scale={[1.8, 0.75, 0.5]} ink={0} />
    <Ball r={3} color="#a7da84" position={[-0.5, -1.6, -6.6]} scale={[1.6, 0.75, 0.5]} ink={0} />

    {/* Grass everywhere */}
    <Block size={[70, 0.1, 50]} color={GRASS} position={[0, -0.06, 0]} ink={0} />
    {Array.from({ length: 26 }, (_, i) => {
      const x = (hash(i * 3 + 1) - 0.5) * 14;
      const z = -5 + hash(i * 5 + 2) * 9.5;
      if (x > FIELD_X0 - 0.2 && x < 2.9 && z > -2.3 && z < 1.6) return null;
      return <Ball key={i} r={0.12} color={GRASS_DARK} position={[x, 0, z]} scale={[1.3, 0.5, 1]} ink={0} />;
    })}

    {/* The field: dirt bed and ridged rows running across */}
    <Block size={[FIELD_X1 - FIELD_X0, 0.06, 3.7]} color={SOIL} position={[(FIELD_X0 + FIELD_X1) / 2, -0.02, -0.3]} ink={0} />
    {ROWS.map((z) => (
      <Block key={z} size={[FIELD_X1 - FIELD_X0 - 0.1, 0.07, 0.2]} color={SOIL_DARK} position={[(FIELD_X0 + FIELD_X1) / 2, 0.03, z]} ink={0.008} />
    ))}
    {/* A few thin sprouts on the back rows only — the farm is poor */}
    {[-2.3, -1.6, -0.7, 0.4].map((x, i) => (
      <Sprout key={`a${i}`} position={[x, 0.06, -1.9]} s={0.9 + hash(i) * 0.3} />
    ))}
    {[-2.0, -1.1, 0.1].map((x, i) => (
      <Sprout key={`b${i}`} position={[x, 0.06, -1.45]} s={0.8 + hash(i + 9) * 0.3} />
    ))}

    {/* Dirt road on the right, running towards the camera */}
    <Block size={[1.4, 0.04, 22]} color={ROAD} position={[2.1, -0.005, 2.5]} ink={0} />
    {Array.from({ length: 10 }, (_, i) => (
      <Ball key={`st${i}`} r={0.05} color="#c9a978" position={[1.6 + hash(i * 11) * 1.0, 0.01, -5 + i * 1.1]} scale={[1.2, 0.4, 1]} ink={0} />
    ))}

    {/* Fences: back of the field, and a low side fence between field and road */}
    <Fence along="x" at={-2.3} from={-3.4} to={1.15} />
    <Fence along="z" at={1.15} from={-2.3} to={1.2} h={0.6} />

    {/* Behind the field: hut, haystack, trees */}
    <Hut position={[-2.7, 0, -4.0]} />
    <Haystack position={[-0.6, 0, -3.3]} />
    <Tree position={[0.9, 0, -4.2]} s={0.95} fruit={CLOTH.red} />
    <Tree position={[3.9, 0, -3.0]} s={1.1} />
    <Tree position={[-5.2, 0, -3.4]} s={1.0} />
    <Tree position={[5.6, 0, -5.0]} s={0.9} fruit={CLOTH.amber} />

    {/* Wooden cart parked by the road, right */}
    <group position={[3.5, 0, -1.0]} rotation={[0, -0.4, 0]}>
      <Block size={[1.0, 0.3, 0.7]} color={WOOD} position={[0, 0.55, 0]} />
      {[-0.4, 0.4].map((z) => (
        <Cyl key={z} r={0.3} h={0.06} color={WOOD_DARK} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.3, z]} />
      ))}
      <Block size={[0.8, 0.05, 0.05]} color={WOOD_DARK} position={[-0.8, 0.45, 0.15]} rotation={[0, 0, 0.2]} />
      <Block size={[0.8, 0.05, 0.05]} color={WOOD_DARK} position={[-0.8, 0.45, -0.15]} rotation={[0, 0, 0.2]} />
    </group>

    {/* Background life, all slow: hens by the hut, a goat behind the fence, villagers on the road */}
    <Chicken position={[-1.6, 0, -3.0]} facing={0.6} />
    <Chicken position={[-2.3, 0, -2.75]} facing={-0.8} phase={37} color="#c8743a" />
    <Chicken position={[-3.6, 0, -2.9]} facing={1.6} phase={61} />
    <Goat position={[0.35, 0, -2.95]} facing={-1.3} />
    <Villager from={[2.0, -7]} to={[2.3, -3.4]} speed={0.003} cloth={CLOTH.red} skin={SKIN.brown} load />
    <Villager from={[-6.5, -5.2]} to={[-3.8, -5.6]} speed={0.0035} phase={0.5} cloth={CLOTH.blue} skin={SKIN.tan} />
    <Butterflies center={[-1.2, 0.9, -1.2]} n={2} />
    <Motes center={[0, 1.5, 0]} />
    <FallingLeaves from={[0.9, 2.2, -4.2]} color="#5fae4a" />

    {/* Foreground, below the caption band: kept low so it never hides a character */}
    <Foreground grass={GRASS_DARK} wood={WOOD_DARK} bale={-1.9} posts={2.6} />
  </group>
);
