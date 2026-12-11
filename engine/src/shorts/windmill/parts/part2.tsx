import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// A tower with sails → the wind spins them → but they turn the wrong way → gears and a shaft.
export const part2: ShotDef[] = [
  // So you build a tall tower and put four huge sails on top.
  S(49, 62, move(shot([5.5, 2.4, 7.5], [0, 2.2, 0]), shot([6.5, 3.0, 9.0], [0.4, 2.8, 0])),
    <World at={[0, 2, 0]} span={8} />),
  // Now the wind spins the sails.
  S(62, 68, move(shot([5.5, 3.2, 3.0], [0.8, 3.4, 0]), shot([5.0, 3.3, 2.6], [0.8, 3.5, 0])),
    <World at={[1, 3.4, 0]} span={6} />, undefined, [w(63)]),
  // But they turn sideways, high up, and the stone lies flat on the floor below.
  S(68, 83, move(shot([5.0, 2.8, 6.2], [0.4, 2.6, 0]), shot([4.6, 2.5, 5.7], [0.3, 2.4, 0])),
    <World at={[0, 2, 0]} span={6} />),
  // So you add gears: a big wheel turns a small one…
  S(83, 94, move(shot([2.1, 4.2, 2.6], [0.1, 3.55, 0]), shot([1.85, 4.1, 2.3], [0.1, 3.55, 0])),
    <World at={[0, 3.3, 0]} span={3} />,
    <Tag text="GEARS" at={w(86) + 4} x={50} y={14} color="#ffd23f" />),
  // …and a shaft runs straight down to the stone.
  S(94, 103, move(shot([1.6, 3.0, 3.6], [0, 3.0, 0]), shot([1.6, 1.4, 3.4], [0, 1.0, 0])),
    <World at={[0, 2, 0]} span={4} />),
];
