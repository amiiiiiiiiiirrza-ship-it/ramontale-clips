import { Ball, Block, Cyl } from "../shapes";
import { Cloud, NoonLights, SkyDome, Sun, Water } from "./Sky";

// City reservoir at high noon. Characters stand on the concrete walkway around z=0 (z -0.4..2.4).
// Behind them a sloped concrete bank drops to the water, which spreads from z -1.6 back to z -16
// at y -0.7, with a far bank of dry hills and a city skyline. A low rail runs along the edge.
// Water props (BallSwarm) go on the surface: y -0.7, x -6..6, z -2..-12.
// For the water itself use angle("overhead", [0, -0.7, -4]) or angle("high", [0, -0.2, -3]).
export const WATER_Y = -0.7;
const CONCRETE = "#d8d2c4";
const CONCRETE_DARK = "#bdb5a3";

export const Reservoir: React.FC = () => (
  <group>
    <SkyDome />
    <NoonLights />
    <Sun />
    <Cloud position={[-5, 9, -30]} s={3} />
    <Cloud position={[7, 11, -34]} s={3.4} />

    {/* Walkway the characters stand on */}
    <Block size={[30, 0.2, 3.2]} color={CONCRETE} position={[0, -0.1, 0.9]} ink={0} />
    {Array.from({ length: 15 }, (_, i) => (
      <Block key={i} size={[0.03, 0.01, 3.2]} color={CONCRETE_DARK} position={[-14 + i * 2, 0.003, 0.9]} ink={0} />
    ))}
    {/* Front edge, so low shots see a kerb rather than nothing */}
    <Block size={[30, 1.2, 0.3]} color={CONCRETE_DARK} position={[0, -0.6, 2.55]} ink={0} />
    <Block size={[30, 0.1, 20]} color="#c9b98f" position={[0, -1.2, 12]} ink={0} />

    {/* Sloped bank down to the water */}
    <Block size={[30, 0.16, 1.9]} color={CONCRETE_DARK} position={[0, -0.36, -1.05]} rotation={[-0.42, 0, 0]} ink={0} />

    {/* Rail along the edge: posts and two tubes */}
    {Array.from({ length: 11 }, (_, i) => (
      <Cyl key={i} r={0.03} h={0.8} color="#4a6b8a" position={[-10 + i * 2, 0.4, -0.3]} ink={0.012} />
    ))}
    <Cyl r={0.025} h={30} color="#4a6b8a" position={[0, 0.78, -0.3]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />
    <Cyl r={0.02} h={30} color="#4a6b8a" position={[0, 0.45, -0.3]} rotation={[0, 0, Math.PI / 2]} ink={0.012} />

    {/* The water */}
    <Water size={[60, 16]} position={[0, WATER_Y, -9.6]} />

    {/* Far bank: dry hills and a little skyline */}
    <Block size={[60, 1.4, 2]} color="#d6c08a" position={[0, -0.2, -17.5]} ink={0} />
    {[
      [-12, -24, 7, "#c7ad74"],
      [-3, -26, 9, "#b89c66"],
      [8, -25, 8, "#c7ad74"],
      [17, -27, 10, "#b89c66"],
    ].map(([x, z, r, c], i) => (
      <Ball key={i} r={r as number} color={c as string} position={[x as number, -(r as number) * 0.62, z as number]} scale={[1.6, 0.7, 0.6]} ink={0} />
    ))}
    {[
      [-6, 2.4, "#9fb3c8"],
      [-4.6, 3.6, "#b4c4d6"],
      [-3.4, 2.0, "#8fa4ba"],
      [3.8, 3.0, "#b4c4d6"],
      [5.1, 4.4, "#9fb3c8"],
      [6.4, 2.6, "#8fa4ba"],
    ].map(([x, h, c], i) => (
      <Block key={`b${i}`} size={[1.1, h as number, 0.8]} color={c as string} position={[x as number, 0.5 + (h as number) / 2, -19]} ink={0.02} />
    ))}

    {/* Intake tower out in the water */}
    <group position={[3.2, WATER_Y, -7]}>
      <Cyl r={0.45} h={2.2} color={CONCRETE} position={[0, 1.1, 0]} />
      <Cyl r={0.55} rTop={0.2} h={0.5} color="#a85a3c" position={[0, 2.45, 0]} />
    </group>
  </group>
);
