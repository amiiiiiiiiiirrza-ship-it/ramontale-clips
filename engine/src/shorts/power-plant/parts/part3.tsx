import { Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Fan, Puffs } from "../../../kit/props/Power";
import { ENG_YARD, Eng, GEN_X, KID_YARD, Kid, LINE, Machines, S, TURBINE_X, Yard, angle, chest, shot, w } from "../common";

const T = TURBINE_X;

// The turbine: steam through pipes, hits the blades, spins.
export const part3: ShotDef[] = [
  // The high-pressure steam travels through large pipes and…
  S(161, 170, { from: shot([-0.6, 2.3, 3.4], [-2.0, 1.8, 0]), to: shot([0.2, 2.0, 3.4], [-1.2, 1.4, 0]), ease: "inOut" },
    <Yard><Machines boil={0} spin={w(168)} generator={false} /></Yard>,
    <Tag text="PIPES" at={w(168)} x={50} y={14} />),
  // …rushes toward a giant turbine.
  S(170, 178, LINE("pull"),
    <Yard><Machines boil={0} spin={w(168)} generator={false} /></Yard>,
    <Tag text="TURBINE" at={w(177)} x={50} y={14} color="#ffd23f" />),
  // Inside the turbine are hundreds of special blades.
  S(178, 187, angle("close", [T, 1.15, 0.2], "push"),
    <Yard><Machines boil={0} spin={w(168)} speed={0.2} generator={false} /></Yard>,
    <Tag text="BLADES" at={w(186)} x={50} y={14} />),
  // When the steam hits these blades, they start spinning at incredible speed.
  S(187, 200, angle("medium", [T - 0.3, 1.2, 0.2], "drift"),
    <Yard><Machines boil={0} spin={w(190)} speed={0.9} generator={false} /></Yard>,
    <Tag text="SPIN!" at={w(196)} x={58} y={18} color="#ff6b4a" />, [w(196)]),
  // Imagine a fan, but instead of air pushing it, it's pushed by steam.
  S(200, 216, angle("medium", chest(0.1), "drift"),
    <>
      <Place name="lab" />
      <Fan at={w(203)} position={[0.55, 1.3, 0]} scale={1.1} />
      <Puffs origin={[-0.6, 1.5, 0.1]} dir={[1, 0.05, 0]} len={1.0} count={6} period={16} size={0.18} start={w(212)} />
      <Kid position={[-0.9, 0, 0.6]} facing={0.6} startFace="happy" poses={[{ at: beat(w(203)), value: "point" }]} faces={[{ word: w(212), face: "starstruck" }]} />
    </>,
    <>
      <Tag text="NOT AIR…" at={w(206)} x={50} y={14} until={w(212)} />
      <Tag text="STEAM!" at={w(214)} x={50} y={14} color="#e8eef5" />
    </>),
  // But how does spinning create electricity?
  S(216, 224, angle("close", chest(0.9, 1.7), "push"),
    <Yard>
      <Machines boil={0} spin={0} generator={false} />
      <Kid position={KID_YARD} facing={-0.3} startFace="confused" poses={[{ at: beat(w(218)), value: "shrug" }]} />
    </Yard>),
  // That's where the amazing machine comes in:
  S(224, 231, angle("medium", chest(-0.2, 1.6), "drift"),
    <Yard>
      <Machines boil={0} spin={0} generator={false} />
      <Kid position={KID_YARD} facing={-0.5} startFace="confused" faces={[{ word: w(227), face: "happy" }]} />
      <Eng position={ENG_YARD} facing={0.5} startFace="smile" poses={[{ at: beat(w(226)), value: "present" }]} />
    </Yard>),
  // …the generator.
  S(231, 233, angle("medium", [GEN_X, 1.1, 0], "push"),
    <Yard><Machines boil={0} spin={0} gen={w(232)} /></Yard>,
    <Tag text="GENERATOR" at={w(232)} x={50} y={14} color="#ffd23f" />),
];
