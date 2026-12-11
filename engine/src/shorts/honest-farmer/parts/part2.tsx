import { CameraRig } from "../../../kit/Camera";
import { Character } from "../../../kit/Character";
import { Stamp, Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { MoneyBag, QuestionSign } from "../../../kit/props/Everyday";
import { MagnifyingGlass, WarningSign } from "../../../kit/props/Ideas";
import { Basket, FoodBowl, Shirt } from "../../../kit/props/Market";
import { LedCounter } from "../../../kit/props/NumberObjects";
import { Canvas, GRAN_ROAD, RAJU_ROAD, TO_LEFT, TO_RIGHT, chest, hand, w, angle } from "../common";

const [rx, , rz] = RAJU_ROAD;
const [gx, , gz] = GRAN_ROAD;

// Shots 14–26: the market daydream, grandma on the road, her memory of the lost coin.
export const part2: ShotDef[] = [
  // 14 now I can buy
  {
    start: w(43),
    dissolve: true,
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(0), "truckR")} start={w(43) - 6} end={w(47)} />
        <Place name="market" />
        <Character who="farmer" position={[0.2, 0, 0.2]} facing={0} walk={{ from: [-1.3, 0.9], to: [0.2, 0.2], start: w(43) - 6, end: w(46) - 4 }} startFace="happy" />
        <Basket at={w(46)} position={[0.75, 0, 0.45]} />
      </Canvas>
    ),
  },
  // 15 delicious food
  {
    start: w(47),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(0.3, 0.2), "push")} start={w(47) - 6} end={w(50)} />
        <Place name="market" />
        <Character who="farmer" position={[0.2, 0, 0.2]} facing={0.1} poses={[{ at: beat(w(48)), value: "present" }]} startFace="happy" faces={[{ word: w(48), face: "starstruck" }]} />
        <FoodBowl at={w(48)} position={hand(0.2, 0.2)} scale={1.1} />
      </Canvas>
    ),
  },
  // 16 and new clothes
  {
    start: w(50),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(0.4, 0), "drift")} start={w(50) - 6} end={w(52)} />
        <Place name="market" />
        <Character who="farmer" position={[0, 0, 0.2]} facing={0.6} poses={[{ at: beat(w(51)), value: "point" }]} startFace="happy" faces={[{ word: w(51), face: "starstruck" }]} />
        <Shirt at={w(51)} position={[0.95, 1.4, -0.3]} />
      </Canvas>
    ),
  },
  // 17 But suddenly
  {
    start: w(52),
    render: () => (
      <Canvas>
        <CameraRig {...angle("high", chest(0.2, 0.2), "push")} start={w(52) - 6} end={w(55)} />
        <Place name="market" />
        <Character who="farmer" position={[0.2, 0, 0.2]} facing={0.2} poses={[{ at: beat(w(53)), value: "lookUp" }]} startFace="happy" faces={[{ word: w(53), face: "confused" }]} />
        <WarningSign at={w(53)} position={[1.0, 1.9, -0.3]} scale={0.9} />
      </Canvas>
    ),
  },
  // 18 he saw an old woman
  {
    start: w(55),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(1.4, 0.3), "pull")} start={w(55) - 6} end={w(59)} />
        <Place name="farm" />
        <Character who="farmer" position={[0.5, 0, 0.3]} facing={TO_RIGHT} poses={[{ at: beat(w(55)), value: "lookUp" }]} startFace="confused" />
        <Character who="grandma" position={GRAN_ROAD} facing={-0.3} poses={[{ at: beat(w(55)), value: "lookDown" }]} startFace="sad" />
      </Canvas>
    ),
  },
  // 19 searching for something
  {
    start: w(59),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(gx - 0.2, gz), "drift")} start={w(59) - 6} end={w(62)} />
        <Place name="farm" />
        <Character who="grandma" position={GRAN_ROAD} facing={-0.3} poses={[{ at: beat(w(59)), value: "lookDown" }]} startFace="sad" faces={[{ word: w(60), face: "crying" }]} />
        <MagnifyingGlass at={w(59)} position={hand(gx, gz, -1)} scale={0.9} />
      </Canvas>
    ),
  },
  // 20 near the road
  {
    start: w(62),
    render: () => (
      <>
        <Canvas>
          <CameraRig {...angle("high", [1.4, 1.0, 0.3], "drift")} start={w(62) - 6} end={w(65)} />
          <Place name="farm" />
          <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} walk={{ from: [gx, -1.2], to: [gx, gz], start: w(62) - 6, end: w(64) }} startFace="sad" />
          <Character who="farmer" position={[0.6, 0, 0.3]} facing={TO_RIGHT} walk={{ from: [-0.4, 0.2], to: [0.6, 0.3], start: w(63), end: w(65) }} startFace="confused" />
        </Canvas>
        <Tag text="THE ROAD" at={w(64)} x={70} y={20} />
      </>
    ),
  },
  // 21 Grandmother
  {
    start: w(65),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(1.6, 0.45), "push")} start={w(65) - 6} end={w(67)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={TO_RIGHT} walk={{ from: [0.0, 0.3], to: [rx, rz], start: w(65) - 6, end: w(66) }}
          poses={[{ at: beat(w(66)), value: "wave" }]} startFace="smile" />
        <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: beat(w(66)) + 6, value: "lookUp" }]} startFace="sad" />
      </Canvas>
    ),
  },
  // 22 what happened?
  {
    start: w(67),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(rx, rz), "drift")} start={w(67) - 6} end={w(70)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={0.5} poses={[{ at: beat(w(67)), value: "shrug" }]} startFace="smile" faces={[{ word: w(67), face: "confused" }]} />
        <QuestionSign at={w(67)} position={[rx - 0.6, 2.05, rz - 0.2]} scale={0.7} />
      </Canvas>
    ),
  },
  // 23 The old woman replied
  {
    start: w(70),
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(1.6, 0.45), "drift")} start={w(70) - 6} end={w(74)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={TO_RIGHT} startFace="confused" />
        <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: beat(w(73)), value: "present" }]} startFace="sad" faces={[{ word: w(73), face: "crying" }]} />
      </Canvas>
    ),
  },
  // 24 I lost my
  {
    start: w(74),
    dissolve: true,
    render: () => (
      <Canvas>
        <CameraRig {...angle("high", chest(0, 0.2), "push")} start={w(74) - 6} end={w(77)} />
        <Place name="livingRoom" />
        <Character who="grandma" position={[0, 0, 0.2]} facing={0.2} poses={[{ at: beat(w(75)), value: "cower" }]} startFace="sad" faces={[{ word: w(75), face: "panic" }]} />
        <QuestionSign at={w(75)} position={[0.8, 2.0, -0.2]} scale={0.7} />
      </Canvas>
    ),
  },
  // 25 only gold coin
  {
    start: w(77),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(0.2, 0.2), "drift")} start={w(77) - 6} end={w(80)} />
        <Place name="livingRoom" />
        <Character who="grandma" position={[0, 0, 0.2]} facing={0.1} poses={[{ at: beat(w(77)), value: "lookDown" }]} startFace="panic" faces={[{ word: w(77), face: "sad" }]} />
        <LedCounter at={w(77)} value={1} from={0} digits={1} caption="GOLD COIN" position={[0.65, 1.95, -0.4]} scale={0.45} />
      </Canvas>
    ),
  },
  // 26 It was all my savings
  {
    start: w(80),
    render: () => (
      <>
        <Canvas>
          <CameraRig {...angle("high", chest(0.1, 0.2), "pull")} start={w(80) - 6} end={w(85)} />
          <Place name="livingRoom" />
          <Character who="grandma" position={[0, 0, 0.2]} facing={0.1} poses={[{ at: beat(w(84)), value: "facepalm" }]} startFace="sad" faces={[{ word: w(84), face: "crying" }]} />
          <MoneyBag symbol="₹" at={w(82)} position={[0.75, 0, 0.5]} />
        </Canvas>
        <Stamp text="GONE" at={w(84)} x={50} y={54} />
      </>
    ),
  },
];
