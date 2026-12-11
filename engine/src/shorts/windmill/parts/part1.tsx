import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// Grinding by hand on a stone → it takes all day → a round millstone → too heavy to push.
export const part1: ShotDef[] = [
  // If you want bread, you crush the wheat between two stones by hand.
  S(0, 12, move(shot([1.0, 0.85, 1.6], [-0.05, 0.12, 0]), shot([0.8, 0.7, 1.3], [-0.05, 0.12, 0])),
    <World at={[0, 0, 0]} span={2} />),
  // But it takes all day to make one loaf.
  S(12, 21, move(shot([1.6, 1.2, 2.4], [0.1, 0.15, 0]), shot([1.8, 1.4, 2.7], [0.1, 0.15, 0])),
    <World at={[0, 0, 0]} span={3} />),
  // So you carve a big round millstone, and spin it on top of another.
  S(21, 35, move(shot([1.8, 1.9, 2.6], [0, 0.7, 0]), shot([1.5, 1.6, 2.2], [0, 0.7, 0])),
    <World at={[0, 0.5, 0]} span={3} />,
    <Tag text="MILLSTONE" at={w(27) + 6} x={50} y={14} color="#ffd23f" />),
  // Now it grinds fast. But it's so heavy you can barely push it round.
  S(35, 49, move(shot([2.6, 2.2, 3.0], [0.3, 0.7, 0]), shot([2.3, 2.0, 2.7], [0.3, 0.7, 0])),
    <World at={[0, 0.5, 0]} span={3} />),
];
