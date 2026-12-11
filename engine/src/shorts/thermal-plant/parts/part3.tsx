import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// Runs dry → condenser + pump → wires to the village → lights → payoff.
export const part3: ShotDef[] = [
  // But soon the pot runs dry,
  S(108, 114, move(shot([-1.0, 1.5, 2.4], [-2.0, 1.0, 0.3], 40, 2.1), shot([-1.15, 1.45, 2.15], [-2.0, 1.0, 0.3], 40, 2.1)),
    <World at={[-2.0, 0.5, 0.2]} span={2.5} />,
    <Tag text="RUNNING DRY" at={w(112)} x={50} y={14} color="#e5484d" dark={false} />),
  // so you cool the used steam back into water and pump it in again.
  S(114, 128, move(shot([-4.8, 4.6, -0.1], [-1.3, 0.5, -0.7], 42, 1.25), shot([-5.1, 5.0, 0.1], [-1.3, 0.5, -0.7], 42, 1.25)),
    <World at={[-1.4, 0.5, -0.9]} span={3.5} />,
    <>
      <Tag text="COOL" at={w(116)} x={50} y={14} color="#7cc4ff" until={w(124)} />
      <Tag text="PUMP" at={w(124)} x={50} y={14} color="#7cc4ff" />
    </>),
  // Then you stretch wires to every house
  S(128, 135, move(shot([1.6, 3.0, 4.0], [4.2, 0.9, -1.5], 42, 1.4), shot([2.2, 3.1, 4.4], [4.4, 0.9, -1.6], 42, 1.4)),
    <World at={[3.5, 0.5, -1.4]} span={5} />),
  // And the lights come on.
  S(135, 140, move(shot([4.9, 1.3, 3.4], [5.0, 0.8, -1.6], 42, 1.15), shot([4.9, 1.35, 3.0], [5.0, 0.85, -1.6], 42, 1.15)),
    <World at={[5.0, 0.5, -1.6]} span={4.5} />),
  // You just built a thermal power plant.
  S(140, null, move(shot([10.5, 3.6, 3.0], [-0.45, 1.0, -1.0], 42, 0.76), shot([11.0, 5.0, 3.6], [0.2, 0.9, -1.0], 42, 0.86), "out"),
    <World at={[1.5, 0.5, -1.2]} span={9} />,
    <Tag text="THERMAL POWER PLANT" at={w(144)} x={50} y={14} color="#ffd23f" />),
];
