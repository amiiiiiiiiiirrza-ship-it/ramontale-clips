import { CameraRig } from "../../../kit/Camera";
import { Character } from "../../../kit/Character";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { CropRow, FruitTree, GoldCoin, SeedPouch, WateringCan } from "../../../kit/props/Farm";
import { Heart } from "../../../kit/props/Ideas";
import { Basket } from "../../../kit/props/Market";
import { Calendar } from "../../../kit/props/NumberObjects";
import { Plant } from "../../../kit/props/Tools";
import { END, LOOP, Canvas, RAJU_FIELD, chest, hand, w, angle } from "../common";

const [fx, , fz] = RAJU_FIELD;

// The finished field: rows that have already grown (at long before the shot) or grow on a word.
const Rows: React.FC<{ at?: [number, number, number, number] }> = ({ at = [0, 0, 0, 0] }) => (
  <>
    <CropRow kind="tomato" at={at[0]} position={[-0.8, 0.01, -0.2]} n={4} gap={0.4} />
    <CropRow kind="carrot" at={at[1]} position={[-0.8, 0.01, 0.9]} n={4} gap={0.4} />
    <CropRow kind="cabbage" at={at[2]} position={[-0.8, 0.01, -0.65]} n={4} gap={0.4} />
    <CropRow kind="pumpkin" at={at[3]} position={[-0.8, 0.01, -1.1]} n={3} gap={0.5} />
  </>
);

// Shots 39–49: the blessing, the seeds, the harvest, the ending.
export const part4: ShotDef[] = [
  // 39 She blessed Raju
  {
    start: w(131),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(0, 0.25), "drift")} start={w(131) - 6} end={w(135)} />
        <Place name="village" />
        <Character who="farmer" position={[-0.8, 0, 0.35]} facing={0.55} poses={[{ at: beat(w(132)), value: "lookDown" }]} startFace="embarrassed" faces={[{ word: w(132), face: "smile" }]} />
        <Character who="grandma" position={[0.8, 0, 0.3]} facing={-0.55} poses={[{ at: beat(w(132)), value: "pointUp" }]} startFace="happy" />
        <Heart at={w(132)} position={[-0.8, 2.4, 0.35]} scale={0.6} />
      </Canvas>
    ),
  },
  // 40 and gave him some seeds
  {
    start: w(135),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(0.3, 0.2), "drift")} start={w(135) - 6} end={w(141)} />
        <Place name="village" />
        <Character who="grandma" position={[0.5, 0, 0.2]} facing={-0.4} poses={[{ at: beat(w(135)), value: "present" }]} startFace="happy" faces={[{ word: w(138), face: "smile" }]} />
        <SeedPouch at={w(138)} position={hand(0.5, 0.2, -1)} scale={1.1} />
      </Canvas>
    ),
  },
  // 41 from her garden
  {
    start: w(141),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(0.2, 0.4), "push")} start={w(141) - 6} end={w(143)} />
        <Place name="village" />
        <Plant at={w(141)} position={[-1.0, 0, 0.7]} />
        <Plant at={w(141) + 3} position={[-1.35, 0, 0.4]} pot="#b5603a" scale={0.85} />
        <Character who="farmer" position={[1.0, 0, 0.5]} facing={0.4} walk={{ from: [-0.3, 0.3], to: [1.0, 0.5], start: w(141) - 6, end: w(143) }} startFace="smile" />
      </Canvas>
    ),
  },
  // 42 Raju planted those seeds
  {
    start: w(143),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(fx + 0.2, fz), "drift")} start={w(143) - 6} end={w(146)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.4} poses={[{ at: beat(w(143)), value: "lookDown" }]} startFace="determined" />
        <SeedPouch at={w(145)} position={[fx + 0.42, 0.02, fz + 0.5]} />
      </Canvas>
    ),
  },
  // 43 and watered them
  {
    start: w(146),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(fx + 0.3, fz), "drift")} start={w(146) - 6} end={w(148)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_FIELD} facing={0.6} poses={[{ at: beat(w(146)), value: "water" }]} startFace="determined" faces={[{ word: w(146), face: "smile" }]}
          hold={[{ node: <WateringCan at={w(146) + 2} scale={0.75} />, rotation: [0, -Math.PI / 2, 0], offset: [0, -0.15, 0] }]} />
        <SeedPouch position={[fx + 0.42, 0.02, fz + 0.5]} />
      </Canvas>
    ),
  },
  // 44 every day
  {
    start: w(148),
    dissolve: true,
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(-0.9, 0.45), "push")} start={w(148) - 6} end={w(151)} />
        <Place name="farm" />
        {/* Walks along the carrot row (left hand on the row side, toward camera), pouring as he goes. */}
        <Character who="farmer" position={[-0.9, 0, 0.6]} facing={0.6} walk={{ from: [-2.0, -0.1], to: [-0.9, 0.6], start: w(148) - 6, end: w(151) - 2 }}
          poses={[{ at: 0, value: "water" }]} startFace="smile"
          hold={[{ node: <WateringCan at={w(148) - 6} scale={0.75} />, side: -1, rotation: [0, Math.PI, 0], offset: [0, -0.15, 0] }]} />
        <CropRow kind="carrot" at={w(149)} position={[-0.8, 0.01, 0.9]} n={4} gap={0.4} />
        <Calendar at={w(149)} value={7} from={1} unit="DAYS" position={[0.2, 2.15, -0.6]} scale={0.63} />
      </Canvas>
    ),
  },
  // 45 Soon his farm became full
  {
    start: w(151),
    render: () => (
      <Canvas>
        <CameraRig {...angle("side", chest(-0.4, 0), "drift")} start={w(151) - 6} end={w(155)} />
        <Place name="farm" />
        <Rows at={[w(151), 0, w(153), w(155) - 4]} />
        <Character who="farmer" position={[0.6, 0, 0.3]} facing={-0.6} walk={{ from: [-1.9, 0.5], to: [0.6, 0.3], start: w(151) - 6, end: w(155) }} startFace="happy" />
      </Canvas>
    ),
  },
  // 46 of beautiful fruits
  {
    start: w(155),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(-0.3, 0), "rise")} start={w(155) - 6} end={w(158)} />
        <Place name="farm" />
        <Rows />
        <FruitTree at={w(155) + 6} position={[0.4, 0, -1.7]} />
        <Character who="farmer" position={[0.5, 0, 0.6]} facing={-0.3} poses={[{ at: beat(w(157)), value: "celebrate" }]} startFace="happy" faces={[{ word: w(157), face: "starstruck" }]} />
      </Canvas>
    ),
  },
  // 47 and vegetables
  {
    start: w(158),
    render: () => (
      <Canvas>
        <CameraRig {...angle("low", chest(0.3, 0.6), "drift")} start={w(158) - 6} end={w(161)} />
        <Place name="farm" />
        <Rows />
        <FruitTree position={[0.4, 0, -1.7]} />
        <Character who="farmer" position={[0.5, 0, 0.6]} facing={-0.2} poses={[{ at: beat(w(160)), value: "present" }]} startFace="happy" faces={[{ word: w(160), face: "proud" }]} />
        <Basket at={w(160)} position={[-0.05, 0, 0.95]} />
      </Canvas>
    ),
  },
  // 48 He lived happily
  {
    start: w(161),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(0, 0.3), "pull")} start={w(161) - 6} end={w(165)} />
        <Place name="village" />
        <Character who="farmer" position={[0.1, 0, 0.3]} facing={0.2} walk={{ from: [1.4, 0.9], to: [0.1, 0.3], start: w(161) - 6, end: w(163) }}
          poses={[{ at: beat(w(163)) + 4, value: "wave" }]} startFace="happy" />
        <Basket position={[0.5, 0, 0.55]} at={w(163)} />
        <Character who="kid" position={[-1.0, 0, 0.6]} facing={0.7} poses={[{ at: beat(w(163)), value: "wave" }]} startFace="happy" />
        <Character who="grandma" position={[-0.4, 0, -0.6]} facing={0.4} poses={[{ at: beat(w(163)) + 8, value: "wave" }]} startFace="smile" />
      </Canvas>
    ),
  },
  // 49 but never forgot that day
  {
    start: w(165),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(0.1, 0.3), "push")} start={w(165) - 6} end={LOOP} punches={[w(166)]} />
        <Place name="village" />
        <Character who="farmer" position={[0.1, 0, 0.3]} facing={0.1} poses={[{ at: beat(w(166)), value: "pointUp" }]} startFace="smile" faces={[{ word: w(166), face: "proud" }]} />
        <GoldCoin at={w(166)} position={[0.6, 1.95, 0.2]} scale={0.9} />
      </Canvas>
    ),
  },
  // 50 coda: back to the opening village, a kid looks up at Raju (mirrors "Once upon a time")
  {
    start: LOOP,
    dissolve: true,
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(0), "drift")} start={LOOP - 6} end={END} />
        <Place name="village" />
        <Character who="farmer" position={[0.55, 0, 0.3]} facing={-0.5} poses={[{ at: LOOP + 8, value: "wave" }]} startFace="smile" />
        <Character who="kid" position={[-0.45, 0, 0.55]} facing={0.7} poses={[{ at: 0, value: "lookUp" }]} startFace="starstruck" />
        <Character who="adult" position={[2.0, 0, -0.9]} facing={-0.5} startFace="smile" />
      </Canvas>
    ),
  },
];
