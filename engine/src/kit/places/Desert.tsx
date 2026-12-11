import { Ball, Block, Cyl } from "../shapes";
import { CLOTH } from "../theme";
import { Cloud, NoonLights, SkyDome, Sun } from "./Sky";

// Dry, sun-baked roadside: cracked dirt, a white picket fence behind the characters, a dead lawn,
// cacti and mesas on the horizon, a two-lane road in front (z 2.4..5). Drought, heat, "no water".
// Characters stand around z=0. The fence runs along z -1.6, 0.9 tall — keep signs above it.
const DIRT = "#e0b878";
const DIRT_DARK = "#c99a5a";

const Cactus: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <Cyl r={0.2} h={1.6} color="#4f9a55" position={[0, 0.8, 0]} />
    <Ball r={0.2} color="#4f9a55" position={[0, 1.6, 0]} />
    <Cyl r={0.12} h={0.55} color="#4f9a55" position={[0.36, 1.05, 0]} />
    <Block size={[0.32, 0.18, 0.18]} color="#4f9a55" position={[0.22, 0.8, 0]} ink={0.02} />
    <Cyl r={0.11} h={0.45} color="#4f9a55" position={[-0.32, 0.9, 0]} />
    <Block size={[0.26, 0.16, 0.16]} color="#4f9a55" position={[-0.2, 0.7, 0]} ink={0.02} />
  </group>
);

export const Desert: React.FC = () => (
  <group>
    <SkyDome top="#3d95e6" horizon="#ffe9b0" />
    <NoonLights strength={3} />
    <Sun position={[2, 18, -40]} size={3} />
    <Cloud position={[-7, 10, -34]} s={2.4} />

    {/* Ground with cracks */}
    <Block size={[50, 0.2, 40]} color={DIRT} position={[0, -0.1, -8]} ink={0} />
    {Array.from({ length: 26 }, (_, i) => {
      const x = Math.sin(i * 12.9898) * 6;
      const z = -1 + Math.sin(i * 78.233) * 2.2;
      return <Block key={i} size={[0.5, 0.008, 0.03]} color={DIRT_DARK} position={[x, 0.004, z]} rotation={[0, i * 0.7, 0]} ink={0} />;
    })}
    {/* Dead yellow lawn behind the fence */}
    <Block size={[20, 0.02, 3]} color="#d9c36a" position={[0, 0.01, -3.2]} ink={0} />

    {/* White picket fence */}
    {Array.from({ length: 23 }, (_, i) => (
      <group key={i} position={[-5.5 + i * 0.5, 0, -1.6]}>
        <Block size={[0.12, 0.8, 0.05]} color="#fbf7ee" position={[0, 0.4, 0]} ink={0.012} />
        <Block size={[0.085, 0.085, 0.05]} color="#fbf7ee" position={[0, 0.8, 0]} rotation={[0, 0, Math.PI / 4]} ink={0.012} />
      </group>
    ))}
    <Block size={[11.5, 0.08, 0.04]} color="#fbf7ee" position={[0, 0.25, -1.63]} ink={0.012} />
    <Block size={[11.5, 0.08, 0.04]} color="#fbf7ee" position={[0, 0.6, -1.63]} ink={0.012} />

    {/* A small house behind */}
    <group position={[-1.2, 0, -5]}>
      <Block size={[3.2, 1.8, 2]} color="#f2d6b0" position={[0, 0.9, 0]} />
      <Block size={[3.5, 0.15, 2.3]} color={CLOTH.red} position={[0, 1.95, 0]} />
      <Block size={[0.6, 1.1, 0.05]} color="#8a5a34" position={[0.6, 0.55, 1.01]} />
      <Block size={[0.7, 0.55, 0.05]} color="#bfe8ff" position={[-0.7, 1.05, 1.01]} />
    </group>

    {/* Road in front */}
    <Block size={[50, 0.04, 2.6]} color="#5b5f6b" position={[0, 0.0, 3.7]} ink={0} />
    {Array.from({ length: 12 }, (_, i) => (
      <Block key={`l${i}`} size={[0.9, 0.01, 0.1]} color="#ffd23f" position={[-11 + i * 2, 0.025, 3.7]} ink={0} />
    ))}

    <Cactus position={[2.6, 0, -2.6]} />
    <Cactus position={[-3.4, 0, -3.4]} s={1.2} />
    <Cactus position={[5.5, 0, -7]} s={1.4} />

    {/* Mesas on the horizon */}
    {[
      [-14, -32, 8, 3.2],
      [-2, -36, 6, 2.4],
      [12, -33, 10, 4],
    ].map(([x, z, w, h], i) => (
      <group key={i} position={[x, 0, z]}>
        <Block size={[w, h, 3]} color="#c9774a" position={[0, h / 2, 0]} ink={0.04} />
        <Block size={[w + 0.6, 0.4, 3.2]} color="#b35f37" position={[0, h, 0]} ink={0.04} />
      </group>
    ))}
  </group>
);
