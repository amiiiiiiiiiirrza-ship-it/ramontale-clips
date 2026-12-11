import { Audio, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, angle } from "../../kit/Camera";
import { Captions } from "../../kit/Captions";
import { Character } from "../../kit/Character";
import { Place } from "../../kit/Place";
import { Shots } from "../../kit/Shots";
import { beat, msToFrame } from "../../kit/timeline";
import { POSES, type Pose } from "../../kit/poses";
import { Calendar, Clock, LedCounter } from "../../kit/props/NumberObjects";
import { CoffeeCup, QuestionSign } from "../../kit/props/Everyday";
import { Heart, MagnifyingGlass } from "../../kit/props/Ideas";
import WORDS from "./words.json";

const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 500);

const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};

type V3 = [number, number, number];
const chest = (x: number, z = 0): V3 => [x, 1.2, z];
// Right hand flat on the chest.
const HAND_ON_CHEST: Pose = { ...POSES.idle, rSwing: -0.75, rShoulder: 0.15, rElbow: 1.9, headX: 0.2 };
// Cup raised to the mouth.
const DRINK: Pose = { ...POSES.idle, rSwing: -0.6, rShoulder: 0.3, rElbow: 2.25, headX: -0.1 };
// Heart showing through the chest, x-ray style.
const ChestHeart: React.FC<{ x: number; z?: number; at?: number; scale?: number }> = ({ x, z = 0, at, scale = 0.32 }) => (
  <Heart at={at} position={[x, 1.25, z + 0.38]} scale={scale} />
);

// Opening / closing pair (shots 1–2 and 15–16 loop).
const rightNow = (s: number, e: number, stress: number) => (
  <Canvas>
    <CameraRig {...angle("wide", chest(0.3))} start={s - 6} end={e} />
    <Place name="livingRoom" />
    <Character who="adult" position={[0.4, 0, 0]} facing={-0.15} walk={{ from: [1.8, 0.4], to: [0.4, 0], start: s - 6, end: stress - 2 }}
      poses={[{ at: beat(stress), value: "lookDown" }]} startFace="smile" faces={[{ word: stress, face: "shocked" }]} />
    <ChestHeart x={0.4} at={stress} />
  </Canvas>
);
const yourHeart = (s: number, e: number, beatAt: number) => (
  <Canvas>
    <CameraRig {...angle("close", chest(-0.2))} start={s - 6} end={e} />
    <Place name="livingRoom" />
    <Character who="adult" position={[-0.2, 0, 0]} facing={0.2} poses={[{ at: s + 2, value: HAND_ON_CHEST }]} startFace="thinking" faces={[{ word: beatAt, face: "starstruck" }]} />
    <ChestHeart x={-0.2} at={beatAt} />
  </Canvas>
);

export const Short: React.FC = () => (
  <>
    <Shots
      end={END}
      shots={[
        // 1 Right now, — wide, walks in and stops
        { start: 0, render: () => rightNow(0, w(2), w(1)) },
        // 2 your heart is beating. — close, hand on chest
        { start: w(2), render: () => yourHeart(w(2), w(6), w(5)) },
        // 3 You didn't ask it to. — high, shrugs up at us
        {
          start: w(6),
          render: () => (
            <Canvas>
              <CameraRig {...angle("high", chest(0.6))} start={w(6) - 6} end={w(11)} />
              <Place name="livingRoom" />
              <Character who="adult" position={[0.6, 0, 0]} facing={-0.3} poses={[{ at: beat(w(8)), value: "shrug" }]} startFace="neutral" faces={[{ word: w(8), face: "confused" }]} />
              <ChestHeart x={0.6} at={w(9)} scale={0.28} />
            </Canvas>
          ),
        },
        // 4 It just does. — low, hands on hips
        {
          start: w(11),
          render: () => (
            <Canvas>
              <CameraRig {...angle("low", chest(0))} start={w(11) - 6} end={w(14)} />
              <Place name="livingRoom" />
              <Character who="adult" position={[0, 0, 0]} facing={0} poses={[{ at: beat(w(12)), value: "handsOnHips" }]} startFace="confused" faces={[{ word: w(12), face: "smug" }]} />
              <ChestHeart x={0} at={w(13)} />
            </Canvas>
          ),
        },
        // 5 About seventy times a minute. — lab, medium, scientist presents the counter
        {
          start: w(14),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(0.1))} start={w(14) - 6} end={w(19)} />
              <Place name="lab" />
              <Character who="scientist" position={[0.75, 0, 0]} facing={-0.35} poses={[{ at: beat(w(15)), value: "present" }]} startFace="smile" faces={[{ word: w(15), face: "proud" }]} />
              <LedCounter at={w(15)} value={70} caption="PER MIN" position={[-0.55, 1.75, 0.2]} scale={0.5} />
            </Canvas>
          ),
        },
        // 6 That's 100,000 beats — low, arms up under a big counter
        {
          start: w(19),
          render: () => (
            <Canvas>
              <CameraRig {...angle("low", chest(-0.1))} start={w(19) - 6} end={w(22)} />
              <Place name="lab" />
              <Character who="scientist" position={[-0.1, 0, 0]} facing={0} poses={[{ at: beat(w(20)), value: "armsUp" }]} startFace="proud" faces={[{ word: w(20), face: "shocked" }]} />
              <LedCounter at={w(20)} value={100000} caption="BEATS" position={[-0.1, 2.75, -0.3]} scale={0.5} />
            </Canvas>
          ),
        },
        // 7 every single day. — high, points at the clock
        {
          start: w(22),
          render: () => (
            <Canvas>
              <CameraRig {...angle("high", chest(-0.3))} start={w(22) - 6} end={w(25)} />
              <Place name="lab" />
              <Character who="scientist" position={[-0.7, 0, 0]} facing={0.5} poses={[{ at: beat(w(23)), value: "point" }]} startFace="shocked" faces={[{ word: w(23), face: "starstruck" }]} />
              <Clock at={w(24)} from={12} to={24} position={[0.55, 1.6, 0.2]} scale={0.5} />
            </Canvas>
          ),
        },
        // 8 It never takes a day off. — office, side, worker walks to the calendar
        {
          start: w(25),
          render: () => (
            <Canvas>
              <CameraRig {...angle("side", chest(-0.2))} start={w(25) - 6} end={w(31)} />
              <Place name="office" />
              <Character who="worker" position={[-0.4, 0, 0]} facing={0.6} walk={{ from: [-1.8, 0], to: [-0.4, 0], start: w(25), end: w(28) }}
                poses={[{ at: beat(w(29)), value: "think" }]} startFace="neutral" faces={[{ word: w(26), face: "annoyed" }]} />
              <Calendar at={w(29)} value={31} from={25} position={[0.55, 1.55, 0.2]} scale={0.45} />
            </Canvas>
          ),
        },
        // 9 It never stops for lunch. — diner, medium, drinking coffee
        {
          start: w(31),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(0.3))} start={w(31) - 6} end={w(36)} />
              <Place name="diner" />
              <Character who="bigGuy" position={[0.3, 0, 0]} facing={-0.2} poses={[{ at: w(31), value: DRINK }, { at: beat(w(33)), value: "shrug" }]} startFace="sleepy" faces={[{ word: w(33), face: "determined" }]} />
              <CoffeeCup at={w(31)} position={[0.05, 1.75, 0.45]} scale={0.45} />
              <ChestHeart x={0.3} z={0.1} at={w(35)} />
            </Canvas>
          ),
        },
        // 10 But here's the strange part. — museum, wide, walks up to the sign
        {
          start: w(36),
          render: () => (
            <Canvas>
              <CameraRig {...angle("wide", chest(0))} start={w(36) - 6} end={w(41)} />
              <Place name="museum" />
              <Character who="scientist" position={[-0.7, 0, 0]} facing={0.4} walk={{ from: [-2.2, 0.3], to: [-0.7, 0], start: w(36), end: w(39) - 2 }}
                poses={[{ at: beat(w(39)), value: "pointUp" }]} startFace="smile" faces={[{ word: w(39), face: "thinking" }]} />
              <QuestionSign at={w(39)} position={[0.8, 0, 0.2]} scale={0.7} />
            </Canvas>
          ),
        },
        // 11 You only notice it — close, kid peers through the glass
        {
          start: w(41),
          render: () => (
            <Canvas>
              <CameraRig {...angle("close", chest(0.4))} start={w(41) - 6} end={w(45)} />
              <Place name="museum" />
              <Character who="kid" position={[0.4, 0, 0]} facing={-0.3} poses={[{ at: beat(w(43)), value: "lookDown" }]} startFace="neutral" faces={[{ word: w(43), face: "confused" }]} />
              <MagnifyingGlass at={w(43)} position={[0.15, 1.1, 0.6]} scale={0.5} />
            </Canvas>
          ),
        },
        // 12 when it races. — street, side, kid runs in a panic
        {
          start: w(45),
          render: () => (
            <Canvas>
              <CameraRig {...angle("side", chest(0))} start={w(45) - 6} end={w(48)} />
              <Place name="street" />
              <Character who="kid" position={[1.2, 0, 0]} facing={1.2} walk={{ from: [-2.0, 0], to: [1.2, 0], start: w(45) - 4, end: w(48) }}
                poses={[{ at: beat(w(47)), value: "cower" }]} startFace="scared" faces={[{ word: w(47), face: "panic" }]} />
            </Canvas>
          ),
        },
        // 13 So put a hand on your chest — back home, medium, the hand goes to the chest
        {
          start: w(48),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(-0.5))} start={w(48) - 6} end={w(55)} />
              <Place name="livingRoom" />
              <Character who="adult" position={[-0.5, 0, 0]} facing={0.3} poses={[{ at: beat(w(51)), value: HAND_ON_CHEST }]} startFace="smile" faces={[{ word: w(51), face: "happy" }]} />
              <ChestHeart x={-0.5} at={w(54)} />
            </Canvas>
          ),
        },
        // 14 and listen. — close, eyes half shut, listening
        {
          start: w(55),
          render: () => (
            <Canvas>
              <CameraRig {...angle("close", chest(0.3))} start={w(55) - 6} end={w(57)} />
              <Place name="livingRoom" />
              <Character who="adult" position={[0.3, 0, 0]} facing={-0.2} poses={[{ at: w(55), value: HAND_ON_CHEST }]} startFace="happy" faces={[{ word: w(56), face: "sleepy" }]} />
              <ChestHeart x={0.3} at={w(56)} />
            </Canvas>
          ),
        },
        // 15 Right now, (loop)
        { start: w(57), render: () => rightNow(w(57), w(59), w(58)) },
        // 16 your heart is beating.
        { start: w(59), render: () => yourHeart(w(59), END, w(62)) },
      ]}
    />
    <Captions words={WORDS} />
    <Audio src={staticFile("heart-beats/voice.m4a")} />
  </>
);
