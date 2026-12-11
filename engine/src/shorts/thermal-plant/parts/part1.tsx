import { Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { POT_X, S, World, move, shot, w } from "../common";

// Hook → coal in a pile → heat lost → pot → boil → steam wasted → seal + pipe.
export const part1: ShotDef[] = [
  // If you want light in your village,
  S(0, 10, move(shot([2.2, 1.6, 6.2], [4.9, 1.15, -1.6], 40, 1.15), shot([2.6, 1.45, 5.2], [5.0, 1.1, -1.6], 40, 1.15)),
    <World at={[4.9, 0, -1.6]} span={6} />,
    <Tag text="LIGHT?" at={w(3)} x={50} y={14} color="#ffd23f" />),
  // you could just burn coal in a pile.
  S(10, 15, move(shot([-1.3, 0.95, 2.7], [POT_X, 0.3, 0], 40, 1.2), shot([-1.6, 0.8, 2.2], [POT_X, 0.35, 0], 40, 1.2)),
    <World at={[POT_X, 0, 0]} span={2.5} />),
  // But the heat just floats away into the sky.
  S(15, 24, move(shot([-1.2, 0.6, 3.2], [POT_X, 0.5, 0], 42, 1.3), shot([-1.5, 1.0, 3.6], [POT_X, 1.3, 0], 42, 1.45)),
    <World at={[POT_X, 0.5, 0]} span={3} />,
    <Tag text="HEAT LOST" at={w(19)} x={50} y={14} color="#e5484d" dark={false} />),
  // So you put a pot of water over the fire.
  S(24, 34, move(shot([-0.7, 1.6, 2.9], [POT_X, 0.6, 0], 40, 1.2), shot([-0.9, 1.8, 2.5], [POT_X, 0.9, 0], 40, 1.75)),
    <World at={[POT_X, 0.4, 0]} span={2.5} />),
  // Now the water boils into steam.
  S(34, 40, move(shot([-2.0, 2.3, 1.5], [POT_X, 0.95, 0], 40, 2.4), shot([-2.05, 2.1, 1.3], [POT_X, 1.05, 0], 40, 2.4)),
    <World at={[POT_X, 0.8, 0]} span={2} />,
    <Tag text="STEAM" at={w(39)} x={50} y={14} color="#ffffff" />),
  // But the steam just puffs out and does nothing.
  S(40, 49, move(shot([-3.6, 1.2, 3.0], [-2.3, 1.5, 0], 40), shot([-3.3, 1.3, 2.7], [-2.3, 1.5, 0], 40)),
    <World at={[POT_X, 1, 0]} span={2.5} />,
    <Tag text="WASTED" at={w(44)} x={68} y={30} color="#e5484d" dark={false} />),
  // So you seal the pot and add a pipe.
  S(49, 58, move(shot([-1.2, 3.3, 2.4], [-2.1, 1.45, 0], 40, 1.75), shot([-1.3, 3.1, 2.1], [-2.1, 1.5, 0], 40, 1.75)),
    <World at={[-2.0, 1, 0]} span={2.5} />),
];
