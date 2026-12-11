import { Burst, Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { LightBulb } from "../../../kit/props/Everyday";
import { Fire, Puffs, Wire } from "../../../kit/props/Power";
import { BOILER_X, GEN_X, Eng, Home, Kid, Machines, S, Swap, Town, Yard, angle, move, shot, w } from "../common";
import { WallSwitch } from "../props";

const BULB: [number, number, number] = [-0.2, 2.35, -1.6];

// Home, the switch, the callback, the plant at golden hour.
export const part3: ShotDef[] = [
  // …and then it reaches your home.
  S(110, 116, angle("wide", [0, 1.6, -0.6], "push"),
    <Town>
      <Wire from={[-3, 3.1, -1.4]} to={[3, 3.1, -1.4]} sag={0.3} flow at={w(110)} r={0.03} />
      <Wire from={[-3, 2.8, -1.2]} to={[3, 2.8, -1.2]} sag={0.3} flow at={w(111)} r={0.03} />
    </Town>,
    <Tag text="HOME" at={w(115)} x={50} y={14} color="#3ddc84" />),
  // So the next time you flip a switch…
  S(116, 124, move(shot([1.7, 1.5, 1.8], [-0.05, 1.45, -2.6], 46), shot([1.5, 1.5, 1.4], [0.0, 1.45, -2.6], 46)),
    <Home>
      <WallSwitch flip={w(123)} position={[0.45, 1.25, -2.78]} scale={1.3} />
      <Kid position={[-0.35, 0, -2.0]} facing={1.1} startFace="smile" poses={[{ at: beat(w(121)), value: "point" }]} faces={[{ word: w(123), face: "happy" }]} />
      <Swap at={w(123)} before={<LightBulb position={BULB} scale={0.9} />} after={<LightBulb lit position={BULB} scale={0.9} />} />
    </Home>,
    <Burst at={w(123)} x={40} y={22} />),
  // …remember the fire…
  S(124, 128, angle("close", [BOILER_X, 0.75, 0.75], "drift"),
    <Yard at={[BOILER_X, 0, 0.75]} span={2.5}>
      <Machines boil={0} />
      <Fire position={[BOILER_X, 0, 0.75]} size={1.6} />
    </Yard>,
    <Tag text="FIRE" at={w(126)} x={50} y={14} color="#ff8a3d" />),
  // …the steam…
  S(128, 131, angle("low", [BOILER_X + 0.2, 2.2, 0], "rise"),
    <Yard at={[BOILER_X, 1, 0]} span={3}>
      <Machines boil={0} />
      <Puffs origin={[BOILER_X, 2.6, 0]} dir={[0.3, 1, 0.2]} len={1.6} count={10} period={18} size={0.24} start={w(127)} />
    </Yard>,
    <Tag text="STEAM" at={w(128)} x={50} y={14} color="#7cc6f2" />),
  // …and the spinning magnets behind it.
  S(131, 135, angle("medium", [GEN_X, 1.05, 0], "push", undefined, 1.0),
    <Yard at={[GEN_X, 1, 0]} span={2.5}>
      <Machines boil={0} spin={0} gen={0} speed={0.9} />
    </Yard>,
    <Tag text="MAGNETS" at={w(132)} x={50} y={14} color="#ff6b4a" />, [w(132)]),
  // Now you know where electricity comes from.
  S(135, null, move(shot([0.2, 2.0, 9.5], [-0.3, 1.3, 1.6], 40), shot([1.0, 3.6, 13.0], [0.2, 2.6, -4], 44)),
    <Yard at={[0, 0, -2]} span={12}>
      <Machines boil={0} spin={0} gen={0} />
      <Kid position={[0.1, 0, 2.2]} facing={-0.2} startFace="happy" poses={[{ at: beat(w(136)), value: "wave" }]} faces={[{ word: w(139), face: "starstruck" }]} />
      <Eng position={[-1.25, 0, 2.0]} facing={0.2} startFace="smile" poses={[{ at: beat(w(137)), value: "wave" }]} />
    </Yard>),
];
