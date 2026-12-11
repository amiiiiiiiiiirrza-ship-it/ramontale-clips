import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";

// Open-plan office. Characters stand around z=0 on carpet; the back wall sits at z=-3.
// A whiteboard with a bar chart fills the centre strip, with a city window above it,
// and desks with monitors sit behind each character.
const WALL_Z = -3;
const DESK = "#e9dcc6";
const METAL = "#c9ced8";

const Desk: React.FC<{ x: number; screen: string }> = ({ x, screen }) => (
  <group position={[x, 0, WALL_Z + 0.9]}>
    <Block size={[1.3, 0.06, 0.6]} color={DESK} position={[0, 0.75, 0]} />
    <Block size={[0.06, 0.72, 0.55]} color={METAL} position={[-0.6, 0.36, 0]} />
    <Block size={[0.06, 0.72, 0.55]} color={METAL} position={[0.6, 0.36, 0]} />
    {/* Monitor */}
    <Block size={[0.06, 0.25, 0.06]} color="#2f3445" position={[0, 0.9, -0.1]} />
    <Block size={[0.7, 0.42, 0.04]} color="#2f3445" position={[0, 1.2, -0.1]} />
    <Block size={[0.62, 0.34, 0.01]} color={screen} position={[0, 1.2, -0.075]} ink={0} />
    <Block size={[0.5, 0.02, 0.16]} color="#f7f7f7" position={[0, 0.79, 0.12]} />
    <Cyl r={0.05} h={0.1} color={CLOTH.red} position={[0.45, 0.83, 0.1]} />
  </group>
);

export const Office: React.FC = () => (
  <group>
    <color attach="background" args={["#e8eef6"]} />
    <ambientLight intensity={0.85} color="#f4f7ff" />
    <directionalLight position={[3, 6, 4]} intensity={2.1} color="#ffffff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.5} color="#dfe8ff" />

    {/* Carpet */}
    <Block size={[14, 0.1, 12]} color="#9aa6bd" position={[0, -0.05, 2]} ink={0} />

    {/* Back wall with a skirting board */}
    <Block size={[14, 7, 0.2]} color="#e3ebf7" position={[0, 3.5, WALL_Z - 0.1]} ink={0} />
    <Block size={[14, 0.15, 0.05]} color="#ffffff" position={[0, 0.08, WALL_Z + 0.02]} ink={0} />

    {/* Window with a city skyline, high centre */}
    <group position={[0, 4.1, WALL_Z + 0.03]}>
      <Block size={[2.6, 1.1, 0.06]} color="#ffffff" />
      <Block size={[2.45, 0.95, 0.02]} color="#bfe3ff" position={[0, 0, 0.03]} ink={0} />
      {/* Sun, then buildings packed edge to edge with rows of lit windows */}
      <Cyl r={0.14} h={0.01} color="#ffd75e" rotation={[Math.PI / 2, 0, 0]} position={[0.75, 0.22, 0.04]} ink={0} />
      {[
        [-1.05, 0.34, 0.45, "#7489ad"],
        [-0.74, 0.3, 0.7, "#8fa3c4"],
        [-0.44, 0.32, 0.38, "#6a7fa3"],
        [-0.13, 0.32, 0.62, "#7f94b8"],
        [0.18, 0.3, 0.3, "#6a7fa3"],
        [0.47, 0.3, 0.5, "#8fa3c4"],
        [0.8, 0.38, 0.34, "#7489ad"],
        [1.08, 0.2, 0.55, "#6a7fa3"],
      ].map(([x, w, h, c]) => (
        <group key={x as number} position={[x as number, -0.47 + (h as number) / 2, 0.045]}>
          <Block size={[w as number, h as number, 0.01]} color={c as string} ink={0} />
          {Array.from({ length: Math.floor((h as number) / 0.12) }, (_, r) => (
            <Block key={r} size={[(w as number) * 0.6, 0.03, 0.005]} color="#fff3c4" position={[0, (h as number) / 2 - 0.08 - r * 0.12, 0.008]} ink={0} />
          ))}
        </group>
      ))}
      <Block size={[0.04, 0.95, 0.03]} color="#ffffff" position={[0, 0, 0.05]} ink={0} />
    </group>

    {/* Whiteboard with a rising bar chart and an arrow, the hero of the centre strip */}
    <group position={[0, 2.35, WALL_Z + 0.05]}>
      <Block size={[1.7, 1.05, 0.05]} color="#ffffff" />
      <Block size={[1.76, 0.05, 0.08]} color={METAL} position={[0, -0.55, 0.03]} />
      {[CLOTH.violet, CLOTH.amber, CLOTH.teal, CLOTH.green].map((c, i) => (
        <Block key={c} size={[0.22, 0.2 + i * 0.17, 0.02]} color={c} position={[-0.5 + i * 0.32, -0.38 + (0.2 + i * 0.17) / 2, 0.035]} ink={0.01} />
      ))}
      <Block size={[1.2, 0.03, 0.01]} color="#2f3445" position={[-0.02, -0.39, 0.03]} ink={0} />
      <Block size={[0.9, 0.035, 0.01]} color={CLOTH.red} position={[0, 0.12, 0.05]} rotation={[0, 0, 0.5]} ink={0} />
      <Block size={[0.16, 0.035, 0.01]} color={CLOTH.red} position={[0.38, 0.33, 0.05]} rotation={[0, 0, 1.6]} ink={0} />
      <Block size={[0.16, 0.035, 0.01]} color={CLOTH.red} position={[0.33, 0.37, 0.05]} rotation={[0, 0, 0.1]} ink={0} />
      {/* Markers on the tray */}
      {[CLOTH.red, CLOTH.blue, CLOTH.green].map((c, i) => (
        <Cyl key={c} r={0.02} h={0.16} color={c} rotation={[0, 0, Math.PI / 2]} position={[0.45 + i * 0.18, -0.5, 0.06]} ink={0.006} />
      ))}
    </group>

    {/* Wall clock, high right */}
    <group position={[1.6, 3.2, WALL_Z + 0.05]}>
      <Cyl r={0.26} h={0.06} color="#2f3445" rotation={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.21} h={0.02} color="#ffffff" rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.035]} ink={0} />
      <Block size={[0.025, 0.14, 0.01]} color="#1d1a24" position={[0, 0.06, 0.05]} ink={0} />
      <Block size={[0.1, 0.025, 0.01]} color="#1d1a24" position={[0.04, 0, 0.05]} ink={0} />
    </group>

    {/* Sticky notes, high left */}
    <group position={[-1.55, 3.0, WALL_Z + 0.03]}>
      <Block size={[0.7, 0.55, 0.03]} color="#d9b98c" />
      {[
        [-0.17, 0.12, CLOTH.amber],
        [0.12, 0.14, "#ff8fa3"],
        [-0.12, -0.12, CLOTH.green],
        [0.17, -0.1, "#9fd8ff"],
      ].map(([x, y, c]) => (
        <Block key={c as string} size={[0.18, 0.18, 0.01]} color={c as string} position={[x as number, y as number, 0.025]} rotation={[0, 0, (x as number) * 0.6]} ink={0.008} />
      ))}
    </group>

    {/* Desks behind each character */}
    <Desk x={-1.45} screen="#b9a6ff" />
    <Desk x={1.5} screen="#9fe3c8" />
    {/* Office chair at the right desk */}
    <group position={[1.5, 0, WALL_Z + 1.5]}>
      <Cyl r={0.25} h={0.04} color="#2f3445" position={[0, 0.05, 0]} />
      <Cyl r={0.03} h={0.4} color={METAL} position={[0, 0.25, 0]} />
      <Block size={[0.5, 0.08, 0.45]} color={CLOTH.blue} position={[0, 0.48, 0]} />
      <Block size={[0.5, 0.5, 0.07]} color={CLOTH.blue} position={[0, 0.78, 0.22]} />
    </group>

    {/* Potted plant in the centre gap, tucked in front of the wall */}
    <group position={[0.15, 0, WALL_Z + 0.45]}>
      <Cyl r={0.17} rTop={0.21} h={0.4} color={CLOTH.amber} position={[0, 0.2, 0]} />
      <Ball r={0.22} color={CLOTH.green} position={[0, 0.6, 0]} />
      <Ball r={0.17} color="#2f9e6a" position={[-0.15, 0.72, 0.05]} />
      <Ball r={0.15} color={CLOTH.green} position={[0.14, 0.78, -0.02]} />
    </group>

    {/* Wide-shot edges: a water cooler left, a filing cabinet with a printer right */}
    <group position={[-2.9, 0, WALL_Z + 0.6]}>
      <Block size={[0.45, 0.9, 0.45]} color="#f7f7f7" position={[0, 0.45, 0]} />
      <Cyl r={0.2} h={0.5} color="#9fd8ff" position={[0, 1.15, 0]} />
      <Block size={[0.06, 0.06, 0.06]} color={CLOTH.blue} position={[0, 0.7, 0.24]} ink={0.008} />
    </group>
    <group position={[3.0, 0, WALL_Z + 0.6]}>
      <Block size={[0.6, 1.3, 0.55]} color={METAL} position={[0, 0.65, 0]} />
      {[0.3, 0.7, 1.1].map((y) => (
        <Block key={y} size={[0.25, 0.04, 0.02]} color="#2f3445" position={[0, y, 0.28]} ink={0} />
      ))}
      <Block size={[0.55, 0.25, 0.45]} color="#f7f7f7" position={[0, 1.43, 0]} />
      <Block size={[0.35, 0.02, 0.2]} color="#ffffff" position={[0, 1.57, 0.05]} ink={0.008} />
    </group>

    {/* Foreground, below the caption band: the edge of a desk with a mug, a notepad and a pen */}
    <group position={[0.4, 0, 3.6]} scale={0.6}>
      <Block size={[2.2, 0.06, 0.9]} color={DESK} position={[0, 0.32, 0]} />
      <Block size={[0.06, 0.3, 0.8]} color={METAL} position={[-1.0, 0.15, 0]} />
      <group position={[-0.5, 0.35, 0]}>
        <Cyl r={0.1} h={0.18} color={CLOTH.violet} position={[0, 0.09, 0]} />
        <Cyl r={0.08} h={0.01} color="#5b3a23" position={[0, 0.18, 0]} ink={0} />
      </group>
      <Block size={[0.4, 0.02, 0.5]} color={CLOTH.amber} position={[0.2, 0.36, 0]} rotation={[0, 0.15, 0]} />
      <Cyl r={0.015} h={0.35} color={CLOTH.blue} rotation={[Math.PI / 2, 0, 1.2]} position={[0.7, 0.37, 0.05]} ink={0.006} />
    </group>
  </group>
);
