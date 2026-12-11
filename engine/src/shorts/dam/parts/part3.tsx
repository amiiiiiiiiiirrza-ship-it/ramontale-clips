import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// Idle lake → penstock + turbine → generator → town lights up → reveal.
export const part3: ShotDef[] = [
  // But the whole lake is just sitting there, doing nothing.
  S(125, 135, move(shot([-1.2, 5.2, 2.6], [0, 0.6, -5]), shot([-1.0, 5.6, 2.0], [0, 0.6, -7])),
    <World at={[0, 0.8, -5]} span={10} />,
    <Tag text="DOING NOTHING" at={w(131)} x={50} y={14} color="#ffffff" />),
  // So you drill a pipe through the wall and put a turbine at the bottom.
  S(135, 150, move(shot([0.2, 2.6, 3.4], [-1.0, 0.5, 0.6]), shot([-0.4, 2.2, 3.4], [-1.8, 0.4, 1.4])),
    <World at={[-1.2, 0.4, 1]} span={4} />,
    <Tag text="TURBINE" at={w(146)} x={50} y={14} color="#ffd23f" />),
  // Now falling water spins the turbine, the turbine spins a generator,
  S(150, 163, move(shot([-2.6, 1.3, 3.0], [-1.65, 0.4, 2.0], 40, 2.6), shot([-2.5, 1.2, 2.9], [-1.6, 0.4, 2.0], 40, 2.5)),
    <World at={[-1.7, 0.4, 2]} span={3} />,
    <Tag text="GENERATOR" at={w(160)} x={50} y={14} color="#ffd23f" />),
  // and the town lights up.
  S(163, 166, move(shot([0.5, 2.8, 11], [0, 0.4, 4]), shot([0.4, 2.6, 10.4], [0, 0.4, 4.2])),
    <World at={[0, 0.3, 5]} span={8} />, undefined, [w(164)]),
  // You just built a dam.
  S(166, null, move(shot([0.5, 3, 10], [0, 0.5, 2]), shot([1, 7, 14], [0, 0.6, -2])),
    <World at={[0, 0.5, 0]} span={10} />),
];
