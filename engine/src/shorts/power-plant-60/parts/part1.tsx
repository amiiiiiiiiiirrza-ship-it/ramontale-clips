import { Burst, Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Gauge } from "../../../kit/props/NumberObjects";
import { CoalPile, Fire, Puffs, Wire } from "../../../kit/props/Power";
import { BOILER_X, Eng, Home, Kid, Machines, S, Town, Yard, angle, move, shot, w } from "../common";

const B = BOILER_X;

// Hook and the fire: where does it come from → the plant → coal, boiler, steam.
export const part1: ShotDef[] = [
  // Have you ever wondered where electricity comes from?
  S(0, 8, angle("medium", [0, 1.25, 0.3], "push"),
    <Home>
      <Kid position={[0, 0, 0.3]} facing={0.25} startFace="thinking" poses={[{ at: beat(w(3)), value: "think" }]} faces={[{ word: w(5), face: "confused" }]} />
    </Home>,
    <Tag text="ELECTRICITY?" at={w(5)} x={50} y={14} color="#ffd23f" />),
  // It isn't hiding inside the wires.
  S(8, 14, move(shot([-1.0, 0.8, 5.2], [0.0, 2.7, -1.3], 46), shot([-0.9, 0.9, 4.8], [0.0, 2.9, -1.3], 46)),
    <Town>
      <Wire from={[-3, 3.1, -1.4]} to={[3, 3.1, -1.4]} sag={0.3} flow at={w(8)} r={0.03} />
      <Wire from={[-3, 2.8, -1.2]} to={[3, 2.8, -1.2]} sag={0.3} flow at={w(9)} r={0.03} />
      <Kid position={[1.0, 0, -1.0]} facing={2.5} startFace="confused" poses={[{ at: beat(w(10)), value: "lookUp" }]} />
    </Town>),
  // It's made in giant factories called power plants.
  S(14, 22, move(shot([2.4, 0.8, 7.5], [0.2, 2.2, -6], 42), shot([-1.5, 8.5, 19], [-0.8, 3.0, -9], 46)),
    <Yard at={[0, 0, -6]} span={16}><Machines /></Yard>,
    <Tag text="POWER PLANT" at={w(20)} x={50} y={14} color="#ffd23f" />),
  // Here's how.
  S(22, 24, angle("medium", [-0.4, 1.25, 1.6], "drift"),
    <Yard at={[-0.4, 0, 1.4]} span={4}>
      <Machines />
      <Eng position={[-0.4, 0, 1.6]} facing={0.3} startFace="smile" poses={[{ at: beat(w(22)), value: "present" }]} />
    </Yard>),
  // First, coal is burned…
  S(24, 30, angle("medium", [B + 0.5, 0.7, 0.9], "truckR"),
    <Yard at={[B + 0.5, 0, 0.9]} span={3.5}>
      <Machines boil={w(27)} />
      <CoalPile at={w(25)} position={[B + 1.0, 0, 1.2]} scale={0.8} />
      <Fire at={w(27) - 4} position={[B, 0, 0.75]} size={1.4} />
    </Yard>,
    <Tag text="COAL" at={w(25)} x={62} y={14} />),
  // …in a huge furnace.
  S(30, 32, angle("close", [B, 0.75, 0.75], "push"),
    <Yard at={[B, 0, 0.75]} span={2.5}>
      <Machines boil={0} />
      <Fire position={[B, 0, 0.75]} size={1.7} />
    </Yard>,
    <Burst at={w(31)} x={50} y={52} color="#ff8a3d" />),
  // The fire heats water inside a boiler…
  S(32, 41, angle("low", [B + 0.25, 1.4, 0.3], "rise", undefined, 1.9),
    <Yard at={[B, 0, 0]} span={4}>
      <Machines boil={0} />
      <Fire position={[B, 0, 0.75]} size={1.3} />
      <Gauge at={w(34)} value={540} max={600} from={20} unit="°C" position={[B + 0.75, 1.9, 0.8]} scale={0.5} />
    </Yard>,
    <Tag text="BOILER" at={w(38)} x={50} y={14} />),
  // …until it turns into steam.
  S(41, 44, move(shot([B + 1.6, 0.9, 3.6], [B + 0.2, 3.0, 0], 44), shot([B + 1.4, 1.0, 3.2], [B + 0.3, 3.3, 0], 44)),
    <Yard at={[B, 1, 0]} span={3}>
      <Machines boil={0} />
      <Puffs origin={[B, 2.6, 0]} dir={[0.3, 1, 0.2]} len={1.6} count={10} period={18} size={0.3} start={w(41)} />
    </Yard>,
    <Tag text="STEAM" at={w(43)} x={50} y={14} color="#7cc6f2" />, [w(43)]),
];
