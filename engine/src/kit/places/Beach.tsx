import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";
import { Cloud, NoonLights, SkyDome, Sun, Water } from "./Sky";

// Sunny beach. Characters stand on the sand around z=0. The sea starts at z -2.5 and runs to the
// horizon; small waves break along the shore. A striped umbrella and towel sit on the right,
// a lifeguard tower far left, palm on the left edge. Same strip rule: dress x -2.1..2.1.
const SAND = "#f1d79b";
const SAND_DARK = "#e2c27f";

const Palm: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Cyl key={i} r={0.13 - i * 0.012} h={0.62} color={i % 2 ? "#9c6b47" : "#b07d52"} position={[i * 0.06, 0.3 + i * 0.6, 0]} rotation={[0, 0, -0.08]} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <group key={`l${i}`} position={[0.3, 3.1, 0]} rotation={[0, a, 0]}>
          <Block size={[1.3, 0.05, 0.32]} color={i % 2 ? CLOTH.green : "#3fa86a"} position={[0.6, -0.2, 0]} rotation={[0, 0, -0.38]} ink={0.015} />
        </group>
      );
    })}
  </group>
);

export const Beach: React.FC = () => (
  <group>
    <SkyDome top="#3a9cf0" horizon="#fff6d6" />
    <NoonLights />
    <Sun position={[-6, 16, -42]} />
    <Cloud position={[4, 8, -28]} s={2.6} />
    <Cloud position={[-8, 10, -32]} s={3} />

    {/* Sand */}
    <Block size={[40, 0.2, 14]} color={SAND} position={[0, -0.1, 4.5]} ink={0} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = Math.sin(i * 12.9898) * 7;
      const z = 0.5 + Math.abs(Math.sin(i * 78.233)) * 5;
      return <Block key={i} size={[0.25, 0.01, 0.06]} color={SAND_DARK} position={[x, 0.003, z]} ink={0} />;
    })}
    {/* Wet sand and foam line */}
    <Block size={[40, 0.2, 1.2]} color="#d9bd80" position={[0, -0.14, -1.9]} ink={0} />
    <Block size={[40, 0.03, 0.18]} color="#ffffff" position={[0, -0.03, -2.45]} ink={0} />

    {/* Sea */}
    <Water size={[90, 40]} position={[0, -0.06, -22.5]} color="#2a9ad6" ripples={20} />

    {/* Umbrella and towel, right */}
    <group position={[2.2, 0, -0.9]}>
      <Cyl r={0.03} h={2.3} color="#f4f1ea" position={[0, 1.15, 0]} rotation={[0, 0, 0.12]} ink={0.012} />
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-0.14, 2.3, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0.12]}>
          <mesh position={[0.45, -0.18, 0]} rotation={[0, 0, -0.38]}>
            <boxGeometry args={[0.95, 0.02, 0.38]} />
            <meshToonMaterial color={i % 2 ? "#ffffff" : CLOTH.red} />
          </mesh>
        </group>
      ))}
      <Block size={[0.7, 0.02, 1.5]} color={CLOTH.blue} position={[-0.6, 0.01, 0.7]} ink={0.01} />
      <Block size={[0.7, 0.021, 0.2]} color="#ffffff" position={[-0.6, 0.012, 0.3]} ink={0} />
    </group>

    {/* Lifeguard tower, far left */}
    <group position={[-4.2, 0, -1.5]}>
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z], i) => (
        <Cyl key={i} r={0.04} h={1.6} color="#f4f1ea" position={[x, 0.8, z]} ink={0.012} />
      ))}
      <Block size={[1.1, 0.8, 1.1]} color={CLOTH.red} position={[0, 2.0, 0]} />
      <Block size={[1.3, 0.1, 1.3]} color="#f4f1ea" position={[0, 2.45, 0]} />
    </group>

    <Palm position={[-2.6, 0, -1.0]} s={0.95} />
    <Ball r={0.18} color={CLOTH.amber} position={[0.9, 0.18, 1.6]} ink={0.015} />
  </group>
);
