import { Block, Cyl } from "../shapes";
import { Chimney, CoolingTower, Pylon, Wire, pylonTips } from "../props/Power";
import { Cloud, NoonLights, SkyDome, Sun } from "./Sky";

// A thermal power plant at noon. Characters stand on the concrete yard around z=0 (z -1..3).
// Laid out in depth for 9:16. Behind them: the turbine hall (x -3.1..1.1, z -6), a striped chimney
// rising behind it (x 0.9, z -9), cooling towers steaming at left-back (x -2.8, z -12) and right-back
// (x 3.2, z -15), and a pylon line marching from x 2.9 z -3.5 away into the distance, wires pulsing.
// For the whole plant use angle("wide", [0.6, 3.2, -9], 2.5).
const YARD = "#cfc8b9";
const HALL = "#5d7fa3";
const HALL_DARK = "#4a6687";
const ROOF = "#3e4a5c";

const PYLONS: [number, number, number][] = [
  [2.9, 0, -3.5],
  [5.5, 0, -10],
  [8.3, 0, -17],
];

const FACE = -0.38;

export const PowerPlant: React.FC = () => {
  const tips = PYLONS.map((p) => pylonTips(p, 1, FACE));
  return (
    <group>
      <SkyDome />
      <NoonLights />
      <Sun />
      <Cloud position={[-6, 10, -32]} s={3} />
      <Cloud position={[8, 12, -36]} s={3.6} />

      {/* Yard */}
      <Block size={[40, 0.2, 40]} color={YARD} position={[0, -0.1, -8]} ink={0} />
      {[-1.2, 2.2].map((z) => (
        <Block key={z} size={[40, 0.012, 0.08]} color="#f2c14e" position={[0, 0.005, z]} ink={0} />
      ))}
      <Block size={[60, 0.2, 30]} color="#a9c27a" position={[0, -0.12, -36]} ink={0} />

      {/* Turbine hall */}
      <group position={[-1.0, 0, -6]}>
        <Block size={[4.2, 3.0, 2.6]} color={HALL} position={[0, 1.5, 0]} ink={0.02} />
        <Block size={[4.4, 0.25, 2.8]} color={ROOF} position={[0, 3.12, 0]} ink={0.015} />
        <Block size={[2.0, 1.2, 2.0]} color={HALL_DARK} position={[-0.9, 3.85, -0.2]} ink={0.015} />
        {[-1.5, -0.5, 0.5, 1.5].map((x) => (
          <Block key={x} size={[0.6, 0.9, 0.02]} color="#bfe3ff" position={[x, 2.0, 1.31]} ink={0.008} />
        ))}
        <Block size={[1.0, 1.3, 0.02]} color="#2f3445" position={[1.2, 0.65, 1.31]} ink={0.008} />
        <Block size={[3.0, 0.3, 0.03]} color="#f6d84a" position={[-0.4, 2.75, 1.32]} ink={0.006} />
        {/* Big pipes along the side */}
        <Cyl r={0.18} h={4.4} color="#c9d2da" position={[0, 0.5, 1.5]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />
        <Cyl r={0.12} h={4.4} color="#d8823a" position={[0, 0.95, 1.45]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />
      </group>

      <Chimney position={[0.9, 0, -9]} height={7.5} />
      <CoolingTower position={[-2.8, 0, -12]} scale={1.7} />
      <CoolingTower position={[3.2, 0, -15]} scale={1.8} />

      {/* Pylon line leaving the plant */}
      {PYLONS.map((p, i) => (
        <Pylon key={i} position={p} rotation={[0, FACE, 0]} />
      ))}
      {tips.slice(0, -1).flatMap((t, i) => t.map((a, k) => <Wire key={`${i}${k}`} from={a} to={tips[i + 1][k]} sag={0.4} speed={0.02} />))}

      {/* Fence along the far side */}
      {Array.from({ length: 20 }, (_, i) => (
        <Cyl key={i} r={0.03} h={1.2} color="#7f8a96" position={[-18 + i * 2, 0.6, -18]} ink={0} />
      ))}
    </group>
  );
};
