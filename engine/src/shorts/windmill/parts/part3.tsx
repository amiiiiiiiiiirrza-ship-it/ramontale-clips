import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { S, World, move, shot, w } from "../common";

// It grinds by itself → the wind shifts and it stops → a turning cap and fantail → wheat in, flour out.
export const part3: ShotDef[] = [
  // Now the stone spins all by itself…
  S(103, 109, move(shot([1.4, 1.5, 2.0], [0, 0.85, 0]), shot([1.2, 1.4, 1.7], [0, 0.85, 0])),
    <World at={[0, 0.8, 0]} span={3} />),
  // but when the wind changes direction, the sails stop dead.
  S(109, 119, move(shot([5.0, 3.0, 6.0], [0.3, 3.0, 0]), shot([5.5, 3.2, 6.6], [0.3, 3.0, 0])),
    <World at={[0, 2.5, 0]} span={8} />),
  // So you put the roof on a turntable…
  S(119, 127, move(shot([-2.4, 4.4, 3.4], [0, 3.4, 0]), shot([-2.2, 4.3, 3.1], [0, 3.4, 0])),
    <World at={[0, 3.3, 0]} span={4} />),
  // and add a little fan on the back that turns it to face the wind.
  S(127, 142, move(shot([-3.2, 4.2, 2.4], [-0.6, 3.6, 0]), shot([-4.5, 4.6, 4.5], [-0.3, 3.4, 0])),
    <World at={[-0.5, 3.5, 0]} span={6} />,
    <Tag text="FANTAIL" at={w(131) + 4} x={50} y={14} color="#ffd23f" />),
  // Now it grinds all day, whichever way the wind blows.
  S(142, 152, move(shot([6.0, 2.8, 7.0], [0, 2.6, 0]), shot([3.0, 3.0, 8.5], [0, 2.6, 0])),
    <World at={[0, 2.5, 0]} span={8} />),
  // Wheat pours in at the top…
  S(152, 159, move(shot([1.3, 2.3, 2.3], [0.3, 1.8, 0]), shot([1.2, 2.1, 2.0], [0.3, 1.7, 0])),
    <World at={[0.3, 1.5, 0]} span={3} />),
  // …and flour comes out at the bottom.
  S(159, 165, move(shot([2.3, 1.2, 3.1], [0.4, 0.5, 0.3]), shot([2.0, 1.05, 2.7], [0.4, 0.5, 0.3])),
    <World at={[0.5, 0.3, 0.4]} span={2} />),
  // You just built a windmill.
  S(165, null, move(shot([7.0, 2.2, 9.0], [0.3, 2.6, 0]), shot([8.2, 2.8, 10.6], [0.3, 2.7, 0])),
    <World at={[0, 2.5, 0]} span={10} />, undefined, [w(167)]),
];
