import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";
import { Cloud, NoonLights, SkyDome, Sun } from "./Sky";

// A busy open-air bazaar: striped-awning stalls behind the characters, crates of fruit and veg on the
// counters, bolts of cloth hanging, bunting criss-crossing overhead. Characters stand around z=0,
// x within ±1.4; the stall counters are at z -2.2 (0.9 tall), so props can sit on them.
const GROUND = "#e6c896";

const Stall: React.FC<{ position: [number, number, number]; a: string; b: string; goods: "fruit" | "veg" | "cloth"; ry?: number }> = ({ position, a, b, goods, ry = 0 }) => (
  <group position={position} rotation={[0, ry, 0]}>
    {/* posts */}
    {[-1.1, 1.1].map((x) => (
      <Block key={x} size={[0.1, 2.3, 0.1]} color="#7a4b2a" position={[x, 1.15, 0.55]} />
    ))}
    {[-1.1, 1.1].map((x) => (
      <Block key={`b${x}`} size={[0.1, 2.5, 0.1]} color="#7a4b2a" position={[x, 1.25, -0.55]} />
    ))}
    {/* striped awning */}
    {Array.from({ length: 6 }, (_, i) => (
      <Block key={i} size={[0.4, 0.06, 1.5]} color={i % 2 ? a : b} position={[-1.0 + i * 0.4, 2.42, 0]} rotation={[0.22, 0, 0]} ink={0.008} />
    ))}
    {/* scalloped edge */}
    {Array.from({ length: 6 }, (_, i) => (
      <Ball key={`s${i}`} r={0.13} color={i % 2 ? a : b} position={[-1.0 + i * 0.4, 2.22, 0.76]} scale={[1, 0.8, 0.4]} ink={0.006} />
    ))}
    {/* counter */}
    <Block size={[2.3, 0.9, 0.9]} color="#a8703f" position={[0, 0.45, 0]} />
    <Block size={[2.4, 0.08, 1.0]} color="#8a5a34" position={[0, 0.92, 0]} />
    {goods !== "cloth" &&
      [-0.7, 0, 0.7].map((x, j) => (
        <group key={j} position={[x, 0.96, 0.05]}>
          <Block size={[0.6, 0.2, 0.55]} color="#d9a868" position={[0, 0.1, 0]} ink={0.01} />
          {Array.from({ length: 7 }, (_, k) => {
            const fruit = goods === "fruit" ? [CLOTH.red, "#f28c28", "#f2c14e"][j] : ["#4cbf7a", CLOTH.red, "#f28c28"][j];
            return <Ball key={k} r={0.09} color={fruit} position={[-0.2 + (k % 4) * 0.13 + (k > 3 ? 0.06 : 0), 0.26 + (k > 3 ? 0.08 : 0), (hash(k + j * 9) - 0.5) * 0.3]} ink={0.008} />;
          })}
        </group>
      ))}
    {goods === "cloth" &&
      [CLOTH.violet, CLOTH.teal, CLOTH.red, "#f2c14e", CLOTH.green].map((c, j) => (
        <Block key={j} size={[0.36, 1.25, 0.03]} color={c} position={[-0.85 + j * 0.42, 1.55, -0.5]} ink={0.008} />
      ))}
    {goods === "cloth" &&
      [CLOTH.blue, CLOTH.amber, CLOTH.violet].map((c, j) => (
        <Block key={`f${j}`} size={[0.55, 0.14, 0.45]} color={c} position={[-0.6 + j * 0.6, 1.03, 0.05]} ink={0.008} />
      ))}
  </group>
);

const FLAGS = [CLOTH.red, "#f2c14e", CLOTH.green, CLOTH.blue, CLOTH.violet, CLOTH.amber];
const Bunting: React.FC<{ from: [number, number, number]; to: [number, number, number]; n?: number }> = ({ from, to, n = 11 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      const sag = Math.sin(t * Math.PI) * 0.4;
      return (
        <Cyl key={i} r={0.13} rTop={0.01} h={0.26} seg={3} color={FLAGS[i % FLAGS.length]} ink={0.006} rotation={[Math.PI, 0, 0]}
          position={[from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag - 0.13, from[2] + (to[2] - from[2]) * t]} />
      );
    })}
  </group>
);

export const Market: React.FC = () => (
  <group>
    <SkyDome top="#3f9be8" horizon="#ffe3b8" />
    <NoonLights strength={3} />
    <Sun position={[5, 17, -40]} size={2.6} />
    <Cloud position={[-6, 11, -34]} s={2} />

    <Block size={[60, 0.2, 50]} color={GROUND} position={[0, -0.1, -10]} ink={0} />
    {/* flagstone path through the middle */}
    {Array.from({ length: 18 }, (_, i) => (
      <Block key={i} size={[0.7, 0.02, 0.5]} color="#d2b07c" position={[((i % 3) - 1) * 0.8 + (hash(i) - 0.5) * 0.15, 0.005, 1.5 - Math.floor(i / 3) * 0.65]} rotation={[0, (hash(i * 3) - 0.5) * 0.3, 0]} ink={0.004} />
    ))}

    <Stall position={[-2.6, 0, -2.4]} a={CLOTH.red} b="#fbf7ee" goods="fruit" ry={0.3} />
    <Stall position={[0, 0, -2.9]} a={CLOTH.blue} b="#fbf7ee" goods="cloth" />
    <Stall position={[2.6, 0, -2.4]} a={CLOTH.green} b="#f2c14e" goods="veg" ry={-0.3} />
    <Stall position={[-5.4, 0, -4.2]} a={CLOTH.violet} b="#fbf7ee" goods="veg" ry={0.5} />
    <Stall position={[5.4, 0, -4.2]} a={CLOTH.amber} b="#fbf7ee" goods="fruit" ry={-0.5} />

    <Bunting from={[-3.7, 2.9, -1.6]} to={[3.7, 2.9, -1.6]} />
    <Bunting from={[-3.2, 3.3, -3.6]} to={[3.2, 3.3, -3.6]} n={9} />

    {/* Crates and sacks on the ground */}
    {[[-3.6, -0.6], [3.5, -0.4], [-1.7, -1.3]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <Block size={[0.6, 0.4, 0.5]} color="#c99a5a" position={[0, 0.2, 0]} />
        {Array.from({ length: 5 }, (_, k) => (
          <Ball key={k} r={0.09} color={[CLOTH.red, "#4cbf7a", "#f28c28"][i]} position={[-0.18 + k * 0.09, 0.45, (hash(k + i) - 0.5) * 0.2]} ink={0.006} />
        ))}
      </group>
    ))}
    <Ball r={0.3} color="#e8d5ad" position={[2.2, 0.3, -1.1]} scale={[1, 1.2, 1]} />
    <Ball r={0.26} color="#dcc597" position={[2.6, 0.26, -0.9]} scale={[1, 1.2, 1]} />

    {/* Buildings behind */}
    {[[-7, -9, "#f4c7c3"], [-2.4, -10, "#f6d9a8"], [2.6, -10, "#cfe8f7"], [7.2, -9, "#e9e0f8"]].map(([x, z, c], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <Block size={[4, 3.4, 2]} color={c as string} position={[0, 1.7, 0]} />
        <Block size={[4.3, 0.25, 2.3]} color={CLOTH.red} position={[0, 3.45, 0]} />
        <Block size={[0.7, 0.6, 0.05]} color="#bfe8ff" position={[-0.9, 2.3, 1.01]} />
        <Block size={[0.7, 0.6, 0.05]} color="#bfe8ff" position={[0.9, 2.3, 1.01]} />
      </group>
    ))}
  </group>
);
