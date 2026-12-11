import { CameraRig } from "../../../kit/Camera";
import { Character } from "../../../kit/Character";
import { Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { CoinStack } from "../../../kit/props/Everyday";
import { DigSpot, GoldCoin, Hoe } from "../../../kit/props/Farm";
import { ThoughtBubble } from "../../../kit/props/Market";
import { Plant } from "../../../kit/props/Tools";
import { Calendar, Clock } from "../../../kit/props/NumberObjects";
import { Canvas, RAJU_FIELD, chest, hand, w, angle, SWEATY } from "../common";

const [fx, , fz] = RAJU_FIELD;

// Shots 1–13: the village, Raju's morning work, the coin, the daydream begins.
export const part1: ShotDef[] = [
  // 1 Once upon a time
  {
    start: 0,
    render: () => (
      <>
        <Canvas>
          <CameraRig {...angle("wide", chest(0), "rise")} start={-6} end={w(6)} />
          <Place name="village" />
          <Character who="kid" position={[0.3, 0, 0.5]} facing={0.2} walk={{ from: [-1.4, 1.3], to: [0.3, 0.5], start: 0, end: w(3) }}
            poses={[{ at: beat(w(3)), value: "wave" }]} startFace="happy" />
          <Character who="adult" position={[1.2, 0, -0.5]} facing={-0.4} poses={[{ at: beat(w(3)) + 4, value: "wave" }]} startFace="smile" />
        </Canvas>
        <Tag text="ONCE UPON A TIME" at={w(1)} x={50} y={16} />
      </>
    ),
  },
  // 2 beautiful little village
  {
    start: w(6),
    render: () => (
      <Canvas>
        <CameraRig {...angle("high", chest(-0.6), "drift")} start={w(6) - 6} end={w(12)} />
        <Place name="village" />
        <Character who="adult" position={[-0.6, 0, 0.2]} facing={0.4} walk={{ from: [-1.4, 0.9], to: [-0.6, 0.2], start: w(6) - 6, end: w(8) - 6 }}
          poses={[{ at: beat(w(8)), value: "present" }]} startFace="smile" faces={[{ word: w(8), face: "happy" }]} />
        <Plant at={w(7)} position={[0.4, 0, 0.6]} scale={1.1} />
      </Canvas>
    ),
  },
  // 3 a poor farmer
  {
    start: w(12),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(0, 0.2), "push")} start={w(12) - 6} end={w(15)} />
        <Place name="village" />
        <Character who="farmer" position={[0, 0, 0.2]} facing={0.1} poses={[{ at: beat(w(12)), value: "lookDown" }]} startFace="neutral" faces={[{ word: w(12), face: "sad" }]} />
        <CoinStack coins={1} at={w(12)} position={hand(0, 0.2)} scale={0.9} />
      </Canvas>
    ),
  },
  // 4 named Raju
  {
    start: w(15),
    render: () => (
      <>
        <Canvas>
          <CameraRig {...angle("low", chest(0.2, 0.2), "drift")} start={w(15) - 6} end={w(16)} />
          <Place name="village" />
          <Character who="farmer" position={[0.2, 0, 0.2]} facing={-0.1} poses={[{ at: beat(w(15)), value: "wave" }]} startFace="neutral" faces={[{ word: w(15), face: "smile" }]} />
        </Canvas>
        <Tag text="RAJU" at={w(15)} x={50} y={18} size={1.3} />
      </>
    ),
  },
  // 5 Every morning
  {
    start: w(16),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(0, 0.3), "drift")} start={w(16) - 6} end={w(19)} />
        <Place name="village" />
        <Character who="farmer" position={[0.2, 0, 0.3]} facing={0.4} walk={{ from: [-1.3, 0.4], to: [0.2, 0.3], start: w(16) - 6, end: w(17) + 4 }} startFace="determined" />
        <Hoe at={w(16)} position={[0.65, 0, 0.35]} />
        <Clock at={w(17)} from={5} to={6} position={[0.9, 2.1, -0.4]} scale={0.5} />
      </Canvas>
    ),
  },
  // 6 worked hard
  {
    start: w(19),
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(fx + 0.6, fz), "push")} start={w(19) - 6} end={w(23)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.5}
          poses={[{ at: beat(w(20)), value: "armsUp" }, { at: beat(w(20)) + 9, value: "lookDown" }, { at: beat(w(20)) + 18, value: "armsUp" }]} startFace={SWEATY} />
        <Hoe at={w(20)} position={[fx + 0.45, 0, fz + 0.2]} />
      </Canvas>
    ),
  },
  // 7 in his small farm
  {
    start: w(23),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(fx + 0.3, fz), "pull")} start={w(23) - 6} end={w(25)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.5} poses={[{ at: beat(w(23)), value: "lookDown" }]} startFace="determined" />
        <Hoe at={w(24)} position={[fx + 0.45, 0, fz + 0.2]} />
      </Canvas>
    ),
  },
  // 8 One day
  {
    start: w(25),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(fx, fz), "drift")} start={w(25) - 6} end={w(28)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.3} poses={[{ at: beat(w(25)), value: "think" }]} startFace="neutral" faces={[{ word: w(25), face: "thinking" }]} />
        <Hoe position={[fx + 0.45, 0, fz + 0.2]} />
        <Calendar at={w(25)} value={1} from={1} unit="DAY" position={[fx + 1.0, 2.05, fz - 0.5]} scale={0.63} />
      </Canvas>
    ),
  },
  // 9 while digging the soil
  {
    start: w(28),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(fx + 0.2, fz), "drift")} start={w(28) - 6} end={w(31)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.4}
          poses={[{ at: beat(w(28)), value: "armsUp" }, { at: beat(w(30)), value: "lookDown" }]} startFace={SWEATY} />
        <Hoe at={w(28)} position={[fx + 0.45, 0, fz + 0.2]} />
        <DigSpot at={w(30)} position={[fx + 0.4, 0.01, fz + 0.55]} />
      </Canvas>
    ),
  },
  // 10 he found
  {
    start: w(31),
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(fx + 0.2, fz), "push")} start={w(31) - 6} end={w(35)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.4}
          poses={[{ at: beat(w(31)), value: "lookDown" }, { at: beat(w(32)), value: "armsUp" }]} startFace="neutral" faces={[{ word: w(32), face: "shocked" }]} />
        <DigSpot position={[fx + 0.4, 0.01, fz + 0.55]} />
        <GoldCoin at={w(32)} position={[fx + 0.4, 0.15, fz + 0.75]} scale={1.3} />
      </Canvas>
    ),
  },
  // 11 a shiny golden coin
  {
    start: w(35),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(fx + 0.2, fz), "drift")} start={w(35) - 6} end={w(37)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.2} poses={[{ at: beat(w(35)), value: "holdUp" }]} startFace="shocked" faces={[{ word: w(36), face: "starstruck" }]}
          hold={[{ node: <GoldCoin at={w(35)} scale={1.1} />, from: beat(w(35)) - 3 }]} />
      </Canvas>
    ),
  },
  // 12 He was very happy
  {
    start: w(37),
    render: () => (
      <Canvas>
        <CameraRig {...angle("low", chest(fx, fz), "rise")} start={w(37) - 6} end={w(42)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.1} poses={[{ at: beat(w(40)), value: "celebrate" }]} startFace="starstruck" faces={[{ word: w(40), face: "happy" }]} />
        <GoldCoin at={w(37)} position={[fx + 0.1, 2.35, fz]} scale={1.3} />
      </Canvas>
    ),
  },
  // 13 and thought
  {
    start: w(42),
    render: () => (
      <Canvas>
        <CameraRig {...angle("high", chest(fx + 0.4, fz), "drift")} start={w(42) - 6} end={w(43)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.3} poses={[{ at: beat(w(42)), value: "think" }]} startFace="happy" faces={[{ word: w(42), face: "thinking" }]} />
        <ThoughtBubble at={w(42)} position={[fx + 0.9, 2.3, fz]} scale={0.9}>
          <GoldCoin scale={0.9} />
        </ThoughtBubble>
      </Canvas>
    ),
  },
];
