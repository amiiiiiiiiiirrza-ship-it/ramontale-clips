import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Gauge } from "../../../kit/props/NumberObjects";
import { Puffs, Transformer, Wire, Zap } from "../../../kit/props/Power";
import { BOILER_X, GEN_X, Kid, Machines, S, TURBINE_X, Town, Yard, angle, move, shot, w } from "../common";

const T = TURBINE_X;

// Steam → turbine → generator → out along the lines → stepped down in town.
export const part2: ShotDef[] = [
  // That steam rushes out with incredible force…
  S(44, 52, move(shot([T + 1.4, 1.5, 2.6], [BOILER_X + 0.6, 1.35, 0], 42), shot([T + 1.0, 1.4, 2.2], [T - 0.6, 1.3, 0], 42), "linear"),
    <Yard at={[(BOILER_X + T) / 2, 0, 0]} span={3.5}>
      <Machines boil={0} spin={w(52)} speed={0.6} generator={false} />
      <Puffs origin={[-1.78, 1.35, 0.25]} dir={[1, 0, 0]} len={0.75} count={10} period={8} size={0.2} start={w(44)} />
    </Yard>,
    <Tag text="FORCE" at={w(50)} x={50} y={14} color="#ff6b4a" />),
  // …and hits the blades of a turbine…
  S(52, 58, angle("close", [T, 1.15, 0.2], "push"),
    <Yard at={[T, 1, 0]} span={2.5}>
      <Machines boil={0} spin={w(52)} speed={0.6} generator={false} />
    </Yard>,
    <Tag text="TURBINE" at={w(57)} x={50} y={14} />),
  // …spinning it like a giant fan.
  S(58, 64, angle("side", [T, 1.15, 0], "orbitL"),
    <Yard at={[T, 1, 0]} span={3}>
      <Machines boil={0} spin={0} speed={1.1} />
    </Yard>,
    <Tag text="SPIN!" at={w(58)} x={50} y={14} color="#ffd23f" />),
  // The turbine turns a generator.
  S(64, 69, move(shot([T + 2.4, 2.4, 5.4], [T + 0.2, 1.1, 0]), shot([GEN_X + 2.0, 2.2, 5.2], [GEN_X - 0.3, 1.05, 0]), "inOut"),
    <Yard at={[(T + GEN_X) / 2, 0, 0]} span={3.5}>
      <Machines boil={0} spin={0} gen={w(67)} speed={0.9} />
    </Yard>,
    <Tag text="GENERATOR" at={w(68)} x={50} y={14} />),
  // Inside, magnets spin past coils of copper wire…
  S(69, 77, move(shot([GEN_X + 0.2, 1.2, 5.0], [GEN_X, 1.0, 0], 36), shot([GEN_X + 0.1, 1.15, 4.2], [GEN_X, 1.0, 0], 36)),
    <Yard at={[GEN_X, 1, 0]} span={2}>
      <Machines boil={0} spin={0} gen={0} speed={0.9} />
    </Yard>,
    <>
      <Tag text="MAGNETS" at={w(70)} x={30} y={16} color="#ff6b4a" />
      <Tag text="COPPER COILS" at={w(75)} x={66} y={24} color="#e89b4a" />
    </>),
  // …and that motion pushes electricity into the wires.
  S(77, 85, angle("high", [GEN_X + 0.6, 1.2, 0], "drift", undefined, 0.85),
    <Yard at={[GEN_X + 1, 0, -1]} span={4}>
      <Machines boil={0} spin={0} gen={0} speed={0.9} />
      <Zap at={w(80)} position={[GEN_X, 2.3, 0.2]} />
      <Wire from={[GEN_X + 0.6, 1.4, 0]} to={[3.4, 3.4, -4]} sag={0.3} flow at={w(81)} r={0.035} />
    </Yard>,
    <Tag text="ELECTRICITY!" at={w(81)} x={50} y={14} color="#ffd23f" />, [w(81)]),
  // Transformers boost the voltage…
  S(85, 92, angle("low", [0.4, 1.3, 0.6], "push"),
    <Yard at={[0.2, 0, 0.6]} span={3}>
      <Transformer at={w(85)} text="STEP UP" up position={[-0.3, 0, 0.6]} scale={1.1} />
      <Gauge at={w(88)} value={400} max={500} from={11} unit="kV" position={[0.85, 1.6, 0.9]} scale={0.6} />
    </Yard>,
    <Tag text="STEP UP" at={w(86)} x={50} y={14} color="#ff6b4a" />),
  // …so it can travel hundreds of kilometers along tall towers.
  S(92, 99, move(shot([-1.6, 1.3, 3.2], [4.6, 3.8, -10], 44), shot([-1.2, 2.2, 2.6], [5.0, 4.6, -10], 44)),
    <Yard at={[5, 0, -10]} span={14} hall={false} />,
    <Tag text="100s OF KM" at={w(93)} x={50} y={14} color="#ffd23f" />),
  // Near your town, it's stepped back down to a safe level…
  S(99, 110, angle("medium", [0.2, 1.4, 0], "truckL"),
    <Town>
      <Transformer at={w(103)} text="STEP DOWN" up={false} position={[0.55, 0, -0.4]} scale={1.0} />
      <Kid position={[-0.15, 0, 0.6]} facing={0.6} startFace="happy" poses={[{ at: beat(w(104)), value: "point" }]} faces={[{ word: w(108), face: "proud" }]} />
    </Town>,
    <Tag text="SAFE" at={w(108)} x={50} y={14} color="#3ddc84" />),
];
