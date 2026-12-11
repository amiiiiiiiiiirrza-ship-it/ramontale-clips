import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// Pressure cracks it → thick base + curve → holds → storm floods town → spillway.
export const part2: ShotDef[] = [
  // But the water pushes so hard the wall starts to crack.
  S(56, 67, move(shot([0.9, 1.1, 2.5], [0, 0.7, -0.2]), shot([0.7, 1.0, 2.2], [0, 0.7, -0.2])),
    <World at={[0, 0.7, 0]} span={3} />,
    <Tag text="CRACK" at={w(66)} x={50} y={14} color="#e5484d" dark={false} />, [w(66)]),
  // So you make the wall thick at the bottom, thin at the top,
  S(67, 81, move(shot([3.0, 1.2, 0.3], [0, 0.7, -0.2], 38, 1.6), shot([2.8, 1.1, 0.2], [0, 0.7, -0.2], 38, 1.6)),
    <World at={[0, 0.7, 0]} span={3} cutaway />,
    <>
      <Tag text="THICK" at={w(73)} x={50} y={78} color="#ffd23f" />
      <Tag text="THIN" at={w(77)} x={50} y={18} color="#ffd23f" />
    </>),
  // and curve it into the water.
  S(81, 86, move(shot([0.3, 3.6, 1.9], [0, 0.6, -0.4]), shot([0.3, 4.2, 1.4], [0, 0.6, -0.4])),
    <World at={[0, 0.6, -0.4]} span={4} />,
    <Tag text="CURVE" at={w(83)} x={50} y={14} color="#ffd23f" />),
  // Now it holds.
  S(86, 89, move(shot([1.6, 4.4, 3.2], [0, 0.7, -1]), shot([1.5, 4.2, 3.0], [0, 0.7, -1])),
    <World at={[0, 0.7, -1]} span={5} />),
  // But after a big storm, the lake spills over the top
  S(89, 99, move(shot([-1.8, 2.2, 3.4], [0, 1.0, -1]), shot([-1.4, 1.8, 2.8], [0, 1.0, -0.4])),
    <World at={[0, 1, -1]} span={5} />),
  // and floods the town below.
  S(99, 105, move(shot([-0.5, 1.6, 9.5], [0, 0.8, 1]), shot([-0.4, 1.3, 9], [0, 0.6, 3])),
    <World at={[0, 0.4, 4]} span={8} />,
    <Tag text="FLOOD" at={w(101)} x={50} y={14} color="#e5484d" dark={false} />, [w(101)]),
  // So you cut a channel down the side.
  S(105, 113, move(shot([2.6, 3.4, 1.8], [1.65, 0.8, -0.4]), shot([2.5, 3.2, 1.7], [1.65, 0.7, -0.2])),
    <World at={[1.6, 0.7, -0.4]} span={4} />),
  // This is called a spillway. Now the extra water runs safely around.
  S(113, 125, move(shot([-0.5, 2.6, 4.4], [1.1, 0.5, 0.2]), shot([-0.3, 2.4, 4.2], [1.0, 0.45, 0.4])),
    <World at={[1.2, 0.5, 0.5]} span={5} />,
    <Tag text="SPILLWAY" at={w(117)} x={50} y={14} color="#ffffff" />),
];
