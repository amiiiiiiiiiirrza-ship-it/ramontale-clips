import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// Stones leak → clay → water rises → clay washes away → concrete → lake fills.
export const part1: ShotDef[] = [
  // If you put stones across a stream, the water should stop…
  S(0, 11, move(shot([1.0, 1.5, 2.4], [0, 0.2, -0.1]), shot([0.8, 1.35, 2.2], [0, 0.2, 0])),
    <World at={[0, 0, 0]} span={4} />),
  // but it just runs through the gaps.
  S(11, 18, move(shot([0.9, 0.7, 2.1], [0, 0.15, 0.3]), shot([0.7, 0.6, 1.9], [0, 0.15, 0.4])),
    <World at={[0, 0, 0.3]} span={2.5} />,
    <Tag text="LEAKS" at={w(15)} x={50} y={14} color="#e5484d" dark={false} />),
  // So you pack the gaps with clay.
  S(18, 25, move(shot([-1.3, 2.0, 2.5], [0, 0.2, 0]), shot([-1.1, 1.8, 2.3], [0, 0.2, 0])),
    <World at={[0, 0, 0]} span={2.5} />),
  // Now the water stops, and it starts to rise.
  S(25, 34, move(shot([1.0, 1.9, 3.1], [0, 0.2, -1.4]), shot([0.8, 1.7, 2.8], [0, 0.2, -1.6])),
    <World at={[0, 0, -1]} span={4} />,
    <Tag text="RISING" at={w(32)} x={50} y={14} color="#7cc7ff" />),
  // But the clay goes soft and washes away.
  S(34, 42, move(shot([-0.35, 2.1, 2.3], [0, 0.15, 0.4]), shot([-0.45, 2.0, 2.5], [0, 0.15, 0.9])),
    <World at={[0, 0, 0.4]} span={2.5} />,
    <Tag text="WASHED AWAY" at={w(40)} x={50} y={14} color="#e5484d" dark={false} />),
  // So you build a wall of concrete.
  S(42, 49, move(shot([1.0, 3.2, 3.0], [0, 0.6, -0.4]), shot([0.9, 2.9, 2.8], [0, 0.6, -0.3])),
    <World at={[0, 0.5, 0]} span={4} />,
    <Tag text="CONCRETE" at={w(48)} x={50} y={14} color="#ffffff" />),
  // Now the lake gets deeper every day.
  S(49, 56, move(shot([-0.8, 4.6, 2.8], [0, 0.8, -4]), shot([-0.9, 5.0, 2.4], [0, 0.8, -5])),
    <World at={[0, 0.8, -4]} span={8} />),
];
