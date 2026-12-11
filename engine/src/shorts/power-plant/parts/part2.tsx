import { Burst, Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Gauge } from "../../../kit/props/NumberObjects";
import { Bottle } from "../../../kit/props/Outdoors";
import { Thermometer } from "../../../kit/props/Tools";
import { CoalPile, Fire, Puffs } from "../../../kit/props/Power";
import { BOILER_X, ENG_YARD, Eng, KID_YARD, Kid, LINE, Machines, S, Yard, angle, chest, w } from "../common";

const B = BOILER_X;

// The boiler: water, coal, heat, steam.
export const part2: ShotDef[] = [
  // Inside a thermal power plant, everything begins with something very simple…
  S(84, 93, LINE("push", 1.1),
    <Yard><Machines /></Yard>,
    <Tag text="THERMAL POWER PLANT" at={w(86)} x={50} y={14} color="#ffd23f" />),
  // …water.
  S(93, 97, angle("close", [0.2, 0.8, 1.4], "push"),
    <Yard>
      <Machines />
      <Bottle at={w(95)} position={[0.2, 0, 1.4]} scale={1.6} />
    </Yard>,
    <Tag text="WATER" at={w(96)} x={50} y={18} color="#7cc6f2" />),
  // But before this water can produce electricity, it must become extremely hot.
  S(97, 110, angle("medium", chest(0.7, 1.7), "drift"),
    <Yard>
      <Machines />
      <Kid position={[0.4, 0, 1.7]} facing={0.3} startFace="thinking" poses={[{ at: beat(w(100)), value: "think" }]} faces={[{ word: w(108), face: "shocked" }]} />
      <Thermometer at={w(107)} position={[1.2, 1.1, 1.7]} scale={1.1} />
    </Yard>,
    <Tag text="HOT!" at={w(109)} x={64} y={20} color="#ff6b4a" />),
  // So the power plant burns fuel, usually coal, to produce…
  S(110, 121, angle("medium", [B + 0.5, 0.8, 0.9], "drift"),
    <Yard>
      <Machines />
      <CoalPile at={w(117)} position={[B + 1.0, 0, 1.2]} scale={0.8} />
    </Yard>,
    <Tag text="COAL" at={w(118)} x={60} y={18} color="#555" dark={false} />),
  // …enormous amounts of heat.
  S(121, 125, angle("close", [B, 0.5, 0.6], "push"),
    <Yard>
      <Machines />
      <Fire at={w(121) - 4} position={[B, 0, 0.75]} size={1.4} />
    </Yard>,
    <Burst at={w(124)} x={50} y={40} color="#ff8a3d" />),
  // This heat is used to boil water inside a giant boiler.
  S(125, 136, angle("low", [B, 1.4, 0], "rise"),
    <Yard><Machines boil={w(129)} generator={false} /></Yard>,
    <Tag text="BOILER" at={w(135)} x={50} y={14} />),
  // As the water gets hotter and hotter…
  S(136, 145, angle("medium", [B + 0.5, 1.3, 0.4], "drift"),
    <Yard>
      <Machines boil={0} generator={false} />
      <Gauge at={w(137)} value={540} max={600} from={20} unit="°C" position={[B + 1.05, 1.5, 0.7]} scale={0.6} />
    </Yard>),
  // …it turns into high-pressure steam.
  S(145, 150, angle("close", [B + 0.4, 2.2, 0], "rise"),
    <Yard>
      <Machines boil={0} generator={false} />
      <Puffs origin={[B, 2.6, 0]} dir={[0.3, 1, 0.2]} len={1.4} count={8} period={20} size={0.22} start={w(145)} />
    </Yard>,
    <Tag text="STEAM" at={w(149)} x={50} y={14} color="#e8eef5" dark />),
  // And this steam is incredibly powerful.
  S(150, 156, angle("medium", chest(0.2, 1.65), "push"),
    <Yard>
      <Machines boil={0} generator={false} />
      <Kid position={KID_YARD} facing={-0.5} startFace="smile" faces={[{ word: w(154), face: "shocked" }]} poses={[{ at: beat(w(154)), value: "armsUp" }]} />
      <Eng position={ENG_YARD} facing={0.5} startFace="proud" poses={[{ at: beat(w(155)), value: "pointUp" }]} />
    </Yard>),
  // Now comes the exciting part.
  S(156, 161, angle("close", chest(0.9, 1.7), "drift"),
    <Yard>
      <Machines boil={0} generator={false} />
      <Kid position={KID_YARD} facing={-0.3} startFace="starstruck" poses={[{ at: beat(w(159)), value: "celebrate" }]} />
    </Yard>),
];
