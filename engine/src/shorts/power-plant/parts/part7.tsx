import { StepCard } from "../../../kit/Overlays";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { LightBulb } from "../../../kit/props/Everyday";
import { Fire, Puffs, Zap } from "../../../kit/props/Power";
import { BOILER_X, ENG_YARD, Eng, GEN_X, KID_YARD, Kid, LINE, Machines, S, TURBINE_X, Yard, angle, chest, w } from "../common";

const CARD_Y = 13;

// Recap: five steps, one card per shot.
export const part7: ShotDef[] = [
  // So, let's quickly understand this amazing journey.
  S(425, 432, angle("medium", chest(0.2, 1.65), "push"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Kid position={KID_YARD} facing={-0.5} startFace="happy" poses={[{ at: beat(w(430)), value: "celebrate" }]} faces={[{ word: w(430), face: "starstruck" }]} />
      <Eng position={ENG_YARD} facing={0.5} startFace="smile" poses={[{ at: beat(w(427)), value: "present" }]} />
    </Yard>),
  // First, fuel produces heat.
  S(432, 436, angle("close", [BOILER_X, 0.6, 0.6], "push"),
    <Yard>
      <Machines boil={0} />
      <Fire position={[BOILER_X, 0, 0.75]} size={1.3} />
    </Yard>,
    <StepCard n={1} text="FUEL MAKES HEAT" at={w(432)} x={50} y={CARD_Y} />),
  // Second, heat turns water into steam.
  S(436, 442, angle("low", [BOILER_X + 0.3, 2.0, 0], "rise"),
    <Yard>
      <Machines boil={0} generator={false} />
      <Puffs origin={[BOILER_X, 2.6, 0]} dir={[0.3, 1, 0.2]} len={1.4} count={8} period={20} size={0.22} start={w(436)} />
    </Yard>,
    <StepCard n={2} text="WATER BECOMES STEAM" at={w(436)} x={50} y={CARD_Y} />),
  // Third, steam spins a turbine.
  S(442, 447, angle("side", [TURBINE_X, 1.15, 0], "drift"),
    <Yard><Machines boil={0} spin={0} speed={0.9} /></Yard>,
    <StepCard n={3} text="STEAM SPINS TURBINE" at={w(442)} x={50} y={CARD_Y} />),
  // Fourth, the turbine drives a generator.
  S(447, 453, LINE("truckR", 1.05),
    <Yard><Machines boil={0} spin={0} gen={0} speed={0.9} /></Yard>,
    <StepCard n={4} text="TURBINE DRIVES GENERATOR" at={w(447)} x={50} y={CARD_Y} />),
  // And finally, the generator produces electricity that powers our world.
  S(453, 463, angle("medium", [GEN_X, 1.3, 0], "push"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} speed={0.9} />
      <Zap at={w(458)} position={[GEN_X, 2.3, 0.2]} />
      <LightBulb at={w(460)} lit position={[GEN_X + 0.8, 2.1, 0.4]} scale={0.6} />
    </Yard>,
    <StepCard n={5} text="ELECTRICITY!" at={w(453)} x={50} y={CARD_Y} color="#ffd23f" />, [w(458)]),
];
