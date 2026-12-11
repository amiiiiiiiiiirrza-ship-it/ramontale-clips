import { Arrow, Tag } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Puffs } from "../../../kit/props/Power";
import { BOILER_X, ENG_YARD, Eng, GEN_X, KID_YARD, Kid, LINE, Machines, S, TURBINE_X, Yard, angle, chest, shot, w } from "../common";

// The condenser: steam cooled back into water, back to the boiler.
export const part6: ShotDef[] = [
  // But what happens to all that steam after it passes through the turbine?
  S(366, 379, angle("medium", chest(0.4, 1.4), "drift"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Kid position={KID_YARD} facing={-0.6} startFace="thinking" poses={[{ at: beat(w(369)), value: "think" }]} faces={[{ word: w(377), face: "confused" }]} />
    </Yard>),
  // Does it simply disappear?
  S(379, 383, angle("close", chest(0.9, 1.7), "push"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Kid position={KID_YARD} facing={-0.3} startFace="confused" poses={[{ at: beat(w(381)), value: "shrug" }]} />
    </Yard>),
  // Not at all.
  S(383, 386, angle("medium", chest(-0.5, 1.6), "drift"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Eng position={ENG_YARD} facing={0.4} startFace="smug" poses={[{ at: beat(w(384)), value: "handsOnHips" }]} />
    </Yard>),
  // The steam enters a machine called a condenser, where it is cooled down…
  S(386, 397, LINE("push", 1.05),
    <Yard><Machines boil={0} spin={0} generator={false} condenser={w(390)} /></Yard>,
    <>
      <Tag text="CONDENSER" at={w(393)} x={62} y={14} color="#7cc6f2" />
    </>),
  // …and converted back into water.
  S(397, 404, angle("close", [GEN_X, 0.8, 0.2], "drift"),
    <Yard>
      <Machines boil={0} spin={0} generator={false} condenser={0} />
      <Puffs origin={[GEN_X, 1.9, 0]} dir={[0, -1, 0]} len={1.2} count={6} period={18} size={0.08} color="#3d8bfd" start={w(398)} />
    </Yard>,
    <>
      <Tag text="COOLED" at={w(397)} x={50} y={14} />
      <Tag text="WATER AGAIN" at={w(401)} x={50} y={24} color="#7cc6f2" />
    </>),
  // This water can then be sent back to the boiler and heated again.
  S(404, 417, { from: shot([GEN_X + 0.6, 2.3, 6.6], [GEN_X - 0.8, 0.8, 0.2]), to: shot([BOILER_X + 1.2, 2.3, 6.6], [BOILER_X + 0.2, 0.9, 0.2]), ease: "inOut" },
    <Yard><Machines boil={w(415)} spin={0} generator={false} condenser={0} /></Yard>,
    <>
      <Arrow at={w(409)} x={70} y={48} toX={30} toY={48} color="#3d8bfd" until={w(414)} />
      <Tag text="BACK TO THE BOILER" at={w(411)} x={50} y={14} color="#7cc6f2" />
    </>),
  // And the entire process starts all over again.
  S(417, 425, angle("high", [TURBINE_X, 1.0, 0.2], "drift"),
    <Yard><Machines boil={0} spin={0} generator={false} condenser={0} /></Yard>,
    <Tag text="THE CYCLE" at={w(420)} x={50} y={14} color="#ffd23f" />),
];
