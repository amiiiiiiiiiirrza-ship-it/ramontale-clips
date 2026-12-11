import { CameraRig, angle as kitAngle } from "../../../kit/Camera";
import { Character, handWorld } from "../../../kit/Character";
import { Arrow, Tag } from "../../../kit/Overlays";
import { Place } from "../../../kit/Place";
import type { ShotDef } from "../../../kit/Shots";
import { beat } from "../../../kit/timeline";
import { CoinStack, LightBulb } from "../../../kit/props/Everyday";
import { GoldCoin } from "../../../kit/props/Farm";
import { Heart } from "../../../kit/props/Ideas";
import { BalanceScale, Globe } from "../../../kit/props/Tools";
import { Arc, Canvas, roadside, GRAN_ROAD, RAJU_ROAD, TO_LEFT, TO_RIGHT, chest, w, angle } from "../common";

const [rx, , rz] = RAJU_ROAD;
const [gx, , gz] = GRAN_ROAD;
// The handover in shot 31: Raju stops 1.15 m from grandma, offers, the coin arcs into her hand.
const GIVE_AT: [number, number, number] = [1.3, 0, 0.5];
const GIVE_FROM = handWorld("farmer", GIVE_AT, TO_RIGHT, "offer", 1);
const GIVE_TO = handWorld("grandma", GRAN_ROAD, TO_LEFT, "present", -1);
const coin = (scale = 0.8, at?: number) => <GoldCoin at={at} scale={scale} />;

// Shots 27–38: Raju realises, gives the coin back, grandma's thanks, the honesty cutaway.
export const part3: ShotDef[] = [
  // 27 Raju looked at the coin
  {
    start: w(85),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", [rx + 0.25, 1.35, rz], "drift")} start={w(85) - 6} end={w(92)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={0.3} poses={[{ at: beat(w(86)), value: "holdUp" }]} startFace="confused" faces={[{ word: w(89), face: "thinking" }]}
          hold={[{ node: coin(0.9, w(89)) }]} />
      </Canvas>
    ),
  },
  // 28 in his hand
  {
    start: w(92),
    render: () => (
      <Canvas>
        <CameraRig {...roadside("push")} start={w(92) - 6} end={w(94)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={0.5} poses={[{ at: beat(w(92)), value: "offer" }]} startFace="thinking" hold={[{ node: coin() }]} />
        <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: 0, value: "lookDown" }]} startFace="sad" />
      </Canvas>
    ),
  },
  // 29 realized that it belonged
  {
    start: w(94),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(rx, rz), "zoom")} start={w(94) - 6} end={w(98)} punches={[w(94)]} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={0.2} poses={[{ at: beat(w(94)), value: "pointUp" }]} startFace="thinking"
          faces={[{ word: w(94), face: "shocked" }, { word: w(96), face: "embarrassed" }]} />
        <LightBulb lit at={w(94)} position={[rx - 0.55, 2.0, rz - 0.2]} scale={0.7} />
      </Canvas>
    ),
  },
  // 30 to her
  {
    start: w(98),
    render: () => (
      <>
        <Canvas>
          <CameraRig {...roadside("push", 1.35)} start={w(98) - 6} end={w(99)} />
          <Place name="farm" />
          <Character who="farmer" position={RAJU_ROAD} facing={TO_RIGHT} poses={[{ at: beat(w(98)), value: "point" }]} startFace="embarrassed" />
          <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} startFace="sad" />
        </Canvas>
        <Arrow at={w(98)} x={38} y={56} toX={62} toY={56} bend={-0.2} />
      </>
    ),
  },
  // 31 He immediately gave
  {
    start: w(99),
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(1.6, 0.45), "drift")} start={w(99) - 6} end={w(103)} />
        <Place name="farm" />
        <Character who="farmer" position={GIVE_AT} facing={TO_RIGHT} walk={{ from: [rx - 0.35, rz], to: [GIVE_AT[0], GIVE_AT[2]], start: w(99), end: w(101) - 4 }}
          poses={[{ at: beat(w(101)), value: "offer" }]} startFace="determined" faces={[{ word: w(101), face: "smile" }]}
          hold={[{ node: coin(), to: w(101) + 2 }]} />
        <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: w(101), value: "present" }]} startFace="sad" faces={[{ word: w(103) - 2, face: "shocked" }]}
          hold={[{ node: coin(), side: -1, from: w(103) - 3 }]} />
        <Arc from={GIVE_FROM} to={GIVE_TO} start={w(101) + 2} end={w(103) - 3} height={0.4}>{coin()}</Arc>
      </Canvas>
    ),
  },
  // 32 it back
  {
    start: w(103),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(gx - 0.2, gz), "push")} start={w(103) - 6} end={w(104)} />
        <Place name="farm" />
        <Character who="grandma" position={GRAN_ROAD} facing={-0.4} poses={[{ at: 0, value: "present" }]} startFace="shocked" faces={[{ word: w(103) + 10, face: "happy" }]}
          hold={[{ node: coin(0.9, w(103) + 2), side: -1 }]} />
      </Canvas>
    ),
  },
  // 33 The old woman smiled
  {
    start: w(104),
    render: () => (
      <Canvas>
        <CameraRig {...angle("low", chest(gx - 0.2, gz), "rise")} start={w(104) - 6} end={w(109)} />
        <Place name="farm" />
        <Character who="grandma" position={GRAN_ROAD} facing={-0.3} poses={[{ at: beat(w(107)), value: "armsUp" }]} startFace="shocked" faces={[{ word: w(107), face: "happy" }]} />
        <Heart at={w(107)} position={[gx - 0.1, 2.35, gz]} scale={0.8} />
      </Canvas>
    ),
  },
  // 34 with tears
  {
    start: w(109),
    render: () => (
      <Canvas>
        <CameraRig {...angle("close", chest(gx, gz), "drift")} start={w(109) - 6} end={w(115)} />
        <Place name="farm" />
        <Character who="grandma" position={GRAN_ROAD} facing={-0.3} poses={[{ at: 0, value: "present" }, { at: beat(w(109)) + 6, value: "lookUp" }]} startFace="happy" faces={[{ word: w(109), face: "crying" }]}
          hold={[{ node: coin(0.9), side: -1 }]} />
      </Canvas>
    ),
  },
  // 35 thank you, my child
  {
    start: w(115),
    render: () => (
      <Canvas>
        <CameraRig {...angle("medium", chest(1.6, 0.45), "pull")} start={w(115) - 6} end={w(119)} />
        <Place name="farm" />
        <Character who="farmer" position={RAJU_ROAD} facing={TO_RIGHT} startFace="embarrassed" />
        <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: beat(w(115)), value: "wave" }]} startFace="crying" faces={[{ word: w(115), face: "happy" }]} />
        <Heart at={w(115)} position={[1.6, 2.4, 0.3]} scale={0.7} />
      </Canvas>
    ),
  },
  // 36 Your honesty
  {
    start: w(119),
    render: () => (
      <>
        <Canvas>
          <CameraRig {...angle("side", chest(1.6, 0.45), "push")} start={w(119) - 6} end={w(122)} punches={[w(120)]} />
          <Place name="farm" />
          <Character who="farmer" position={RAJU_ROAD} facing={TO_RIGHT} startFace="embarrassed" faces={[{ word: w(120) + 8, face: "smile" }]} />
          <Character who="grandma" position={GRAN_ROAD} facing={TO_LEFT} poses={[{ at: beat(w(120)), value: "point" }]} startFace="happy" faces={[{ word: w(120), face: "proud" }]} />
        </Canvas>
        <Tag text="HONESTY" at={w(120)} x={50} y={18} size={1.8} />
      </>
    ),
  },
  // 37 is worth more
  {
    start: w(122),
    render: () => (
      <Canvas>
        <CameraRig {...angle("wide", chest(0.3, 0), "truckL")} start={w(122) - 6} end={w(125)} />
        <Place name="museum" />
        <Character who="grandma" position={[-0.6, 0, 0.3]} facing={0.6} poses={[{ at: beat(w(123)), value: "present" }]} startFace="happy" faces={[{ word: w(123), face: "smug" }]} />
        <BalanceScale heavy="left" at={w(123)} position={[0.7, 0, 0.2]} scale={1.3} />
        <Heart at={w(123)} position={[0.15, 2.4, 0.2]} scale={0.6} />
        <CoinStack coins={3} at={w(123) + 4} position={[1.3, 1.9, 0.2]} scale={0.7} />
      </Canvas>
    ),
  },
  // 38 than all the gold in the world
  {
    start: w(125),
    render: () => (
      <Canvas>
        <CameraRig {...kitAngle("low", chest(0, 0), 1.2, "rise")} start={w(125) - 6} end={w(131)} />
        <Place name="museum" />
        <Character who="grandma" position={[-0.3, 0, 0.2]} facing={0.3} poses={[{ at: beat(w(127)), value: "armsUp" }]} startFace="smug" faces={[{ word: w(127), face: "starstruck" }]} />
        <CoinStack coins={12} at={w(127)} position={[0.6, 0, 0.5]} />
        <Globe at={w(130)} position={[-0.9, 2.1, -0.3]} scale={0.6} />
      </Canvas>
    ),
  },
];
