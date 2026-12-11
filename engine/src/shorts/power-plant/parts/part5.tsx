import { Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { Gauge } from "../../../kit/props/NumberObjects";
import { Signboard } from "../../../kit/props/Outdoors";
import { Transformer, Wire } from "../../../kit/props/Power";
import { Eng, Kid, PLANT, S, Yard, angle, chest, shot, w } from "../common";

// Transmission: step up, towers and lines, step down, to every building.
export const part5: ShotDef[] = [
  // The electricity … needs to travel hundreds of kilometers to reach our homes.
  S(286, 303, PLANT("pull"),
    <Place name="powerPlant" />,
    <Tag text="100s OF KM" at={w(296)} x={50} y={14} color="#ffd23f" />),
  // First, it passes through special machines called transformers.
  S(303, 311, angle("medium", chest(0.1, 1.2), "push"),
    <Yard>
      <Transformer at={w(309)} text="STEP UP" up position={[0.5, 0, 0.6]} scale={1.1} />
      <Eng position={[-0.75, 0, 1.4]} facing={0.6} startFace="smile" poses={[{ at: beat(w(308)), value: "present" }]} />
    </Yard>,
    <Tag text="TRANSFORMER" at={w(310)} x={50} y={14} />),
  // These transformers increase the voltage…
  S(311, 324, angle("low", [0.4, 1.3, 0.6], "drift"),
    <Yard>
      <Transformer text="STEP UP" up position={[-0.3, 0, 0.6]} scale={1.1} />
      <Gauge at={w(315)} value={400} max={500} from={11} unit="kV" position={[0.85, 1.6, 0.9]} scale={0.6} />
    </Yard>,
    <Tag text="HIGH VOLTAGE" at={w(315)} x={50} y={14} color="#ff6b4a" />),
  // Then, electricity travels through enormous transmission towers and high-voltage power lines.
  S(324, 336, { from: shot([-1.6, 1.3, 3.2], [4.6, 3.8, -10], 44), to: shot([-1.4, 1.9, 2.8], [4.8, 4.4, -10], 44), ease: "inOut" },
    <Place name="powerPlant" />,
    <Tag text="TRANSMISSION TOWERS" at={w(329)} x={50} y={14} />),
  // When it reaches our cities and villages, other transformers reduce the voltage to safer levels.
  S(336, 351, angle("medium", [0.2, 1.4, 0], "drift"),
    <>
      <Place name="street" />
      <Transformer at={w(344)} text="STEP DOWN" up={false} position={[0.55, 0, -0.4]} scale={1.0} />
      <Kid position={[-0.5, 0, 0.6]} facing={0.6} startFace="happy" poses={[{ at: beat(w(345)), value: "point" }]} faces={[{ word: w(349), face: "proud" }]} />
    </>,
    <Tag text="SAFER" at={w(349)} x={50} y={14} color="#3ddc84" />),
  // Finally, electricity travels through smaller distribution lines…
  S(351, 359, angle("medium", [0, 2.7, -1.3], "truckR"),
    <>
      <Place name="street" />
      <Wire from={[-3, 3.1, -1.4]} to={[3, 3.1, -1.4]} sag={0.3} flow at={w(352)} r={0.03} />
      <Wire from={[-3, 2.8, -1.2]} to={[3, 2.8, -1.2]} sag={0.3} flow at={w(353)} r={0.03} />
    </>,
    <Tag text="DISTRIBUTION LINES" at={w(356)} x={50} y={14} />),
  // …and reaches our homes, schools, hospitals, and offices.
  S(359, 366, angle("wide", [0, 1.6, -0.5], "push"),
    <>
      <Place name="street" />
      <Signboard at={w(361)} kind="billboard" text="HOME" position={[-0.75, 1.9, -0.6]} scale={0.55} />
      <Signboard at={w(362)} kind="billboard" text="SCHOOL" position={[0.75, 1.9, -0.6]} scale={0.55} />
      <Signboard at={w(363)} kind="billboard" text="HOSPITAL" accent="#ff4d4d" position={[-0.75, 0.6, -0.4]} scale={0.55} />
      <Signboard at={w(365)} kind="billboard" text="OFFICE" position={[0.75, 0.6, -0.4]} scale={0.55} />
    </>),
];

