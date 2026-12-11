import { Burst, Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Ball } from "../../../kit/shapes";
import { LightBulb } from "../../../kit/props/Everyday";
import { ThoughtBubble } from "../../../kit/props/Market";
import { Fan } from "../../../kit/props/Power";
import { ENG_YARD, Eng, KID_IN, KID_YARD, Kid, PLANT, S, Swap, TO_RIGHT, Yard, angle, chest, w } from "../common";

// Ending: back home, the bulb, the teaser, goodbye.
export const part8: ShotDef[] = [
  // Isn't that incredible?
  S(463, 466, angle("close", chest(0.9, 1.7), "push"),
    <Yard>
      <Kid position={KID_YARD} facing={-0.3} startFace="starstruck" poses={[{ at: beat(w(464)), value: "armsUp" }]} />
    </Yard>),
  // The next time you switch on a light…
  S(466, 474, angle("low", chest(-0.3), "drift"),
    <>
      <Place name="livingRoom" />
      <Kid position={[-0.5, 0, 0.3]} facing={TO_RIGHT} startFace="smile" poses={[{ at: beat(w(471)), value: "pointUp" }]} faces={[{ word: w(473), face: "happy" }]} />
      <Swap at={w(473)} before={<LightBulb position={[0.55, 2.2, 0.1]} scale={0.9} />} after={<LightBulb lit position={[0.55, 2.2, 0.1]} scale={0.9} />} />
    </>,
    <Burst at={w(473)} x={62} y={30} />),
  // …remember that behind that tiny glowing bulb…
  S(474, 481, angle("close", [0.1, 1.75, 0.1], "push"),
    <>
      <Place name="livingRoom" />
      <LightBulb lit position={[0.1, 2.0, 0.1]} scale={1.1} />
    </>),
  // …there is an enormous journey of science, engineering, and technology.
  S(481, 491, PLANT("rise"),
    <Place name="powerPlant" />,
    <>
      <Tag text="SCIENCE" at={w(487)} x={30} y={12} color="#7cc6f2" />
      <Tag text="ENGINEERING" at={w(488)} x={66} y={20} color="#ffd23f" />
      <Tag text="TECHNOLOGY" at={w(490)} x={38} y={28} color="#3ddc84" />
    </>),
  // And here's a question for you. Can you guess how we can generate electricity without burning coal?
  S(491, 508, angle("medium", chest(-0.2, 0), "drift"),
    <>
      <Place name="lab" />
      <Kid position={KID_IN} facing={0.35} startFace="thinking" poses={[{ at: beat(w(494)), value: "think" }]} faces={[{ word: w(505), face: "starstruck" }]} />
      <ThoughtBubble at={w(499)} position={[0.45, 2.45, 0.2]} scale={0.9}>
        <Ball r={0.18} color="#ffc94a" position={[-0.25, 0, 0]} />
        <Fan position={[0.28, -0.25, 0]} scale={0.35} />
      </ThoughtBubble>
    </>,
    <Tag text="WITHOUT COAL?" at={w(505)} x={50} y={14} color="#ff6b4a" />),
  // Well, that's another fascinating story.
  S(508, 513, angle("medium", chest(0.05, 1.75), "drift"),
    <Yard>
      <Kid position={KID_YARD} facing={-0.55} startFace="happy" faces={[{ word: w(511), face: "smile" }]} />
      <Eng position={ENG_YARD} facing={0.55} startFace="smile" poses={[{ at: beat(w(510)), value: "point" }]} />
    </Yard>),
  // See you in our next adventure. Keep learning, keep exploring, and stay curious.
  S(513, null, angle("wide", chest(0.2, 1.6), "pull"),
    <Yard>
      <Kid position={KID_YARD} facing={-0.35} startFace="happy" poses={[{ at: beat(w(514)), value: "wave" }, { at: beat(w(524)), value: "celebrate" }]} faces={[{ word: w(524), face: "starstruck" }]} />
      <Eng position={ENG_YARD} facing={0.35} startFace="smile" poses={[{ at: beat(w(515)), value: "wave" }]} />
    </Yard>,
    <Tag text="STAY CURIOUS!" at={w(524)} x={50} y={14} color="#ffd23f" />),
];
