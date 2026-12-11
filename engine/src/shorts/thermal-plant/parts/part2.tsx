import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { AXLE_Y, GEN_X, S, TURB_X, World, move, shot, w } from "../common";

// Steam spins a fan → turbine → no light → shaft + generator → electricity.
export const part2: ShotDef[] = [
  // Now the steam rushes out, hard enough to spin a fan.
  S(58, 69, move(shot([-1.95, 1.5, 3.4], [-2.0, 0.95, 0], 40), shot([-0.95, 1.4, 3.1], [-1.0, 0.95, 0], 40)),
    <World at={[-1.2, 0.8, 0]} span={2.5} />, undefined, [w(66)]),
  // So you put a wheel with blades in its path.
  S(69, 79, move(shot([-2.1, 0.5, 2.6], [TURB_X, 0.9, 0], 40), shot([-1.9, 0.6, 2.3], [TURB_X, 0.9, 0], 40)),
    <World at={[TURB_X, 0.8, 0]} span={2.5} />),
  // This is called a turbine.
  S(79, 84, move(shot([0.3, 1.1, 2.1], [TURB_X, AXLE_Y, 0], 40), shot([0.15, 1.05, 1.85], [TURB_X, AXLE_Y, 0], 40)),
    <World at={[TURB_X, 0.8, 0]} span={2} />,
    <Tag text="TURBINE" at={w(83)} x={50} y={14} color="#ffd23f" />, [w(83)]),
  // But a spinning wheel isn't light,
  S(84, 90, move(shot([2.2, 1.4, 3.4], [2.35, 0.95, 0], 40, 1.4), shot([2.3, 1.35, 3.1], [2.35, 0.95, 0], 40, 1.4)),
    <World at={[0.9, 0.7, 0]} span={3} />,
    <Tag text="NO LIGHT" at={w(87)} x={50} y={14} color="#e5484d" dark={false} />),
  // so you join it to a magnet inside coils of wire.
  S(90, 101, move(shot([1.5, 1.6, 2.9], [0.2, 0.85, 0], 40), shot([1.7, 1.45, 2.55], [0.8, 0.85, 0], 40)),
    <World at={[0.5, 0.8, 0]} span={2.5} />,
    <Tag text="MAGNET + COILS" at={w(98)} x={50} y={14} color="#ffd23f" />),
  // Now it makes electricity. That's the generator.
  S(101, 108, move(shot([2.5, 2.9, 2.7], [1.65, 1.3, 0.2], 40, 2.2), shot([2.4, 2.7, 2.4], [1.7, 1.35, 0.2], 40, 2.35)),
    <World at={[GEN_X + 0.5, 0.8, 0]} span={2.5} />,
    <Tag text="GENERATOR" at={w(107)} x={50} y={14} color="#ffd23f" />, [w(104)]),
];
