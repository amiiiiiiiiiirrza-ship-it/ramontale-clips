import { Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Magnet } from "../../../kit/props/Actions";
import { Ring } from "../../../kit/props/Ideas";
import { Whiteboard } from "../../../kit/props/Outdoors";
import { Wire, Zap } from "../../../kit/props/Power";
import { ENG_YARD, Eng, GEN_X, KID_IN, KID_YARD, Kid, LINE, Machines, S, Swap, Yard, angle, chest, shot, w } from "../common";

const COPPER = "#d8823a";

// The generator: shaft, magnets and copper, induction.
export const part4: ShotDef[] = [
  // The turbine is connected to a generator…
  S(233, 239, LINE("push", 1.05),
    <Yard><Machines boil={0} spin={0} gen={w(236)} /></Yard>),
  // …through a rotating shaft.
  S(239, 244, { from: shot([0.9, 1.9, 2.4], [0.4, 1.05, -0.2]), to: shot([0.5, 1.8, 2.2], [0.5, 1.05, -0.2]), ease: "inOut" },
    <Yard><Machines boil={0} spin={0} gen={0} /></Yard>,
    <Tag text="SHAFT" at={w(242)} x={50} y={16} />),
  // Inside the generator,
  S(244, 247, angle("close", [GEN_X, 1.05, 0.3], "push"),
    <Yard><Machines boil={0} spin={0} gen={0} /></Yard>),
  // …powerful magnets spin near coils of copper wire.
  S(247, 255, angle("medium", [0, 1.4, 0], "drift"),
    <>
      <Place name="lab" />
      <group position={[0, 1.4, 0]}>
        {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => (
          <Ring key={x} r={0.75} tube={0.045} color={COPPER} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        ))}
      </group>
      <Magnet at={w(248)} position={[0, 1.4, 0]} scale={0.9} />
    </>,
    <>
      <Tag text="MAGNETS" at={w(248)} x={30} y={14} color="#ff6b4a" />
      <Tag text="COPPER COILS" at={w(253)} x={64} y={22} color={COPPER} />
    </>),
  // This movement creates an electric current.
  S(255, 263, angle("side", [0.3, 1.5, 0], "truckR"),
    <>
      <Place name="lab" />
      <Wire from={[-2.2, 1.5, 0]} to={[2.6, 1.5, 0]} sag={0.1} flow at={w(256)} r={0.05} color={COPPER} />
      <Zap at={w(260)} position={[0.4, 2.0, 0]} />
    </>,
    <Tag text="ELECTRIC CURRENT" at={w(260)} x={50} y={14} color="#ffd23f" />),
  // This scientific principle is called electromagnetic induction.
  S(263, 272, angle("medium", chest(0.1, -0.2), "push"),
    <>
      <Place name="lab" />
      <Whiteboard at={w(264)} position={[0.4, 0, -1.6]} title="SCIENCE" lines={["ELECTROMAGNETIC", "INDUCTION"]} circle={1} circleAt={w(267)} />
      <Kid position={KID_IN} facing={0.35} startFace="thinking" faces={[{ word: w(267), face: "starstruck" }]} poses={[{ at: beat(w(266)), value: "lookUp" }]} />
    </>),
  // And that's how mechanical energy is converted into electrical energy.
  S(272, 279, LINE("pull", 1.1),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Swap at={w(277)} before={null} after={<Zap at={w(277)} position={[GEN_X, 2.3, 0]} />} />
    </Yard>,
    <>
      <Tag text="MOTION" at={w(272)} x={36} y={12} />
      <Tag text="ELECTRICITY" at={w(277)} x={62} y={22} color="#ffd23f" />
    </>),
  // But wait — the journey isn't finished yet!
  S(279, 286, angle("medium", chest(0.2, 1.65), "drift"),
    <Yard>
      <Machines boil={0} spin={0} gen={0} />
      <Kid position={KID_YARD} facing={-0.5} startFace="happy" faces={[{ word: w(280), face: "shocked" }]} />
      <Eng position={ENG_YARD} facing={0.5} startFace="smug" poses={[{ at: beat(w(280)), value: "pointUp" }]} />
    </Yard>),
];

