import { Tag, Burst } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { LightBulb, Phone, QuestionSign } from "../../../kit/props/Everyday";
import { MagnifyingGlass } from "../../../kit/props/Ideas";
import { Battery } from "../../../kit/props/Signals";
import { Gears } from "../../../kit/props/Tools";
import { Whiteboard } from "../../../kit/props/Outdoors";
import { TV, Wire } from "../../../kit/props/Power";
import { ENG_IN, ENG_YARD, Eng, KID_IN, KID_YARD, Kid, PLANT, S, Swap, TO_LEFT, TO_RIGHT, angle, chest, shot, w } from "../common";

// Intro: the everyday questions, then off to the power plant.
export const part1: ShotDef[] = [
  // Have you ever wondered where electricity comes from?
  S(0, 8, angle("medium", chest(-0.1), "push"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.2, 0, 0.3]} facing={0.15} startFace="thinking" poses={[{ at: beat(w(3)), value: "think" }]} faces={[{ word: w(5), face: "confused" }]} />
      <QuestionSign at={w(5)} position={[0.85, 1.9, 0]} scale={0.7} />
    </>,
    <Tag text="ELECTRICITY?" at={w(5)} x={50} y={16} />),
  // Every time you switch on a light…
  S(8, 15, angle("low", chest(-0.3), "drift"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.5, 0, 0.3]} facing={TO_RIGHT} poses={[{ at: beat(w(11)), value: "pointUp" }]} startFace="smile" faces={[{ word: w(14), face: "happy" }]} />
      <Swap at={w(14)} before={<LightBulb position={[0.55, 2.2, 0.1]} scale={0.9} />} after={<LightBulb lit position={[0.55, 2.2, 0.1]} scale={0.9} />} />
    </>,
    <Burst at={w(14)} x={62} y={30} />),
  // …charge your phone…
  S(15, 19, angle("close", chest(-0.1), "drift"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.1, 0, 0.3]} facing={0.1} poses={[{ at: beat(w(15)), value: "holdUp" }]} startFace="happy"
        hold={[{ node: <Phone screen="#3ddc84" text="⚡" />, side: 1, from: w(15) - 4 }]} />
      <Battery at={w(16)} position={[0.75, 1.75, 0]} scale={0.7} />
    </>),
  // …or turn on the television…
  S(19, 23, angle("medium", [0.2, 1.4, -0.4], "push"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.8, 0, 0.6]} facing={0.6} poses={[{ at: beat(w(21)), value: "point" }]} startFace="smile" faces={[{ word: w(22), face: "starstruck" }]} />
      <TV at={w(22)} position={[0.55, 0.9, -0.6]} scale={0.75} />
    </>),
  // …electricity is working for you.
  S(23, 28, angle("wide", chest(0), "drift"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.6, 0, 0.4]} facing={0.3} poses={[{ at: beat(w(24)), value: "armsUp" }]} startFace="happy" />
      <LightBulb lit position={[0.2, 2.3, -0.3]} scale={0.8} />
      <TV at={0} position={[1.1, 0.9, -0.8]} scale={0.6} />
    </>,
    <Tag text="ELECTRICITY" at={w(24)} x={50} y={14} color="#ffd23f" />),
  // But have you ever thought about how it's actually made?
  S(28, 39, angle("close", chest(0), "push"),
    <>
      <Place name="lab" />
      <Kid position={[0, 0, 0.3]} facing={0.2} startFace="thinking" poses={[{ at: beat(w(30)), value: "think" }]} faces={[{ word: w(38), face: "confused" }]} />
      <Whiteboard at={w(33)} position={[0.4, 0, -1.6]} title="?" lines={["HOW IS", "ELECTRICITY", "MADE?"]} />
    </>),
  // Does it simply come from the wires?
  S(39, 46, angle("side", [0.3, 1.6, 0], "truckR"),
    <>
      <Place name="lab" />
      <Wire from={[-2.4, 2.1, -0.4]} to={[2.6, 2.1, -0.4]} sag={0.25} flow at={w(39)} r={0.04} />
      <MagnifyingGlass at={w(43)} position={[0.4, 1.8, 0.2]} scale={0.7} />
      <Kid position={[-0.6, 0, 0.4]} facing={0.5} startFace="confused" poses={[{ at: beat(w(42)), value: "lookUp" }]} />
    </>,
    <Tag text="FROM THE WIRES?" at={w(42)} x={50} y={16} />),
  // Or is there some giant machine hidden somewhere?
  S(46, 55, angle("low", [0, 1.4, -0.3], "drift"),
    <>
      <Place name="lab" />
      <Gears at={w(50)} position={[0.3, 1.5, -0.6]} scale={1.3} />
      <Kid position={[-0.7, 0, 0.5]} facing={0.5} startFace="thinking" faces={[{ word: w(51), face: "shocked" }]} poses={[{ at: beat(w(51)), value: "armsUp" }]} />
    </>,
    <Tag text="A GIANT MACHINE?" at={w(51)} x={50} y={16} />),
  // Well, the answer is truly fascinating.
  S(55, 60, angle("medium", chest(0.1), "push"),
    <>
      <Place name="lab" />
      <Kid position={KID_IN} facing={TO_RIGHT} startFace="confused" faces={[{ word: w(59), face: "starstruck" }]} />
      <Eng position={ENG_IN} facing={TO_LEFT} poses={[{ at: beat(w(56)), value: "present" }]} startFace="smile" faces={[{ word: w(59), face: "happy" }]} />
    </>),
  // Electricity is produced in huge power plants.
  S(60, 69, PLANT("rise"),
    <Place name="powerPlant" />,
    <Tag text="POWER PLANT" at={w(67)} x={50} y={14} color="#ffd23f" />),
  // And today, we're going to discover how one of them works.
  S(69, 80, angle("wide", chest(0.2, 1.6), "drift"),
    <>
      <Place name="powerPlant" />
      <Kid position={KID_YARD} facing={-0.4} startFace="happy" poses={[{ at: beat(w(72)), value: "wave" }]} faces={[{ word: w(75), face: "starstruck" }]} />
      <Eng position={ENG_YARD} facing={0.4} startFace="smile" poses={[{ at: beat(w(75)), value: "present" }]} />
    </>),
  // Let's begin the journey.
  S(80, 84, { from: shot([2.4, 1.7, 5.4], [0, 1.4, 0]), to: shot([1.9, 1.8, 4.8], [-0.4, 1.6, -2]), ease: "inOut" },
    <>
      <Place name="powerPlant" />
      <Kid position={[0.6, 0, 0.6]} facing={Math.PI} walk={{ from: [0.9, 1.7], to: [0.4, -0.4], start: w(80), end: w(84) + 20 }} startFace="happy" />
      <Eng position={[-0.6, 0, 0.5]} facing={Math.PI} walk={{ from: [-0.5, 1.6], to: [-0.8, -0.5], start: w(80), end: w(84) + 20 }} startFace="smile" />
    </>),
];
