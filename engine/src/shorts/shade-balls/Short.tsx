import { Audio, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, angle } from "../../kit/Camera";
import { Captions } from "../../kit/Captions";
import { Character } from "../../kit/Character";
import { Grade } from "../../kit/Grade";
import { Stamp, Tag } from "../../kit/Overlays";
import { Place } from "../../kit/Place";
import { Shots } from "../../kit/Shots";
import { MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import { beat, msToFrame } from "../../kit/timeline";
import { WATER_Y } from "../../kit/places/Reservoir";
import { LedCounter } from "../../kit/props/NumberObjects";
import { CoinStack, QuestionSign } from "../../kit/props/Everyday";
import { WarningSign } from "../../kit/props/Ideas";
import { BalanceScale, Thermometer } from "../../kit/props/Tools";
import { BallPour, BallSwarm, Bottle, DumpTruck, PriceTag, Signboard, Whiteboard } from "../../kit/props/Outdoors";
import WORDS from "./words.json";

const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 500);

const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};

type V3 = [number, number, number];
const chest = (x: number, z = 0): V3 => [x, 1.2, z];
const FULL = <BallSwarm position={[0, WATER_Y, -6]} size={[16, 9]} fill={1} />;

// Shots 1 and 23: "In 2015 Los Angeles…" — engineer walks to the rail, the year counts up.
const opening = (s: number, e: number, year: number) => (
  <Canvas>
    <CameraRig {...angle("wide", chest(-0.3))} start={s - 6} end={e} />
    <Place name="reservoir" />
    <Character who="engineer" position={[-0.7, 0, 0.2]} facing={0.3} walk={{ from: [-1.6, 1.6], to: [-0.7, 0.2], start: s - 6, end: year - 6 }}
      poses={[{ at: beat(year), value: "point" }]} startFace="smile" faces={[{ word: year, face: "proud" }]} />
    <LedCounter value={2015} from={1990} digits={4} caption="YEAR" at={year} position={[0.8, 2.1, -0.4]} scale={0.9} />
  </Canvas>
);

// Shots 6 and 24: the verified truck-pour recipe (see OutdoorTest).
const truckTip = (s: number, e: number, tip: number) => (
  <Canvas>
    <CameraRig from={{ pos: [-6.4, 3.4, 1.6], look: [0.3, 0.6, -0.3], fov: 50 }} to={{ pos: [-5.6, 3.1, 1.1], look: [0.3, 0.6, -0.3], fov: 50 }} start={s - 4} end={e} />
    <Place name="reservoir" />
    <BallSwarm position={[0, WATER_Y, -6]} size={[10, 8]} origin={[0, 4]} fill={0.25} from={tip} at={e + 20} />
    <DumpTruck position={[0, 0, 1.4]} rotation={[0, -Math.PI / 2, 0]} tipAt={tip} />
    <BallPour from={[0, 1.25, -0.4]} to={[0, WATER_Y, -2.6]} start={tip} end={e} />
  </Canvas>
);

const CUES: Cue[] = [
  { at: w(1), name: "tick" },
  { at: w(5), name: "pop" },
  { at: w(10), name: "whoosh" },
  { at: w(15), name: "thud" },
  { at: w(20), name: "thud" },
  { at: w(22), name: "boing" },
  { at: w(34), name: "thud" },
  { at: w(39), name: "tick" },
  { at: w(43), name: "pop" },
  { at: w(49), name: "whoosh" },
  { at: w(53), name: "ding" },
  { at: w(55), name: "cash" },
  { at: w(59), name: "boing" },
  { at: w(65), name: "thud" },
  { at: w(69), name: "pop" },
  { at: w(75), name: "pop" },
  { at: w(81), name: "tick" },
  { at: w(85), name: "thud" },
];

export const Short: React.FC = () => (
  <>
    <Shots
      end={END}
      shots={[
        // 1 In 2015
        { start: 0, render: () => opening(0, w(2), w(1)) },
        // 2 Los Angeles
        {
          start: w(2),
          render: () => (
            <Canvas>
              <CameraRig from={{ pos: [0.2, 1.7, 6.4], look: [0.25, 1.55, -1], fov: 46 }} to={{ pos: [0.2, 1.65, 5.9], look: [0.25, 1.55, -1], fov: 46 }} start={w(2) - 6} end={w(4)} />
              <Place name="reservoir" />
              <Signboard kind="highway" text="LOS ANGELES" sub="Reservoir" position={[-0.6, 0, -2.6]} at={w(3)} />
              <Character who="tourist" position={[0.95, 0, 0.6]} facing={-0.3} poses={[{ at: beat(w(3)), value: "point" }]} startFace="neutral" faces={[{ word: w(3), face: "starstruck" }]} />
            </Canvas>
          ),
        },
        // 3 dumped 96 million
        {
          start: w(4),
          render: () => (
            <Canvas>
              <CameraRig from={{ pos: [0.1, 0.45, 4.6], look: [0, 1.7, -1], fov: 52 }} to={{ pos: [0.1, 0.4, 4.1], look: [0, 1.75, -1], fov: 52 }} start={w(4) - 6} end={w(7)} />
              <Place name="reservoir" />
              <Character who="engineer" position={[0.5, 0, -0.9]} facing={-0.2} poses={[{ at: beat(w(5)), value: "armsUp" }]} startFace="determined" faces={[{ word: w(5), face: "shocked" }]} />
              <LedCounter value={96000000} digits={8} caption="BALLS" at={w(5)} position={[-0.5, 2.5, -1.6]} scale={0.6} />
            </Canvas>
          ),
        },
        // 4 black plastic balls
        {
          start: w(7),
          render: () => (
            <Canvas>
              <CameraRig {...angle("close", chest(-0.3))} start={w(7) - 6} end={w(10)} />
              <Place name="reservoir" />
              {FULL}
              <Character who="tourist" position={[-0.3, 0, 0]} facing={0.2} poses={[{ at: beat(w(9)), value: "cower" }]} startFace="confused" faces={[{ word: w(9), face: "scared" }]} />
            </Canvas>
          ),
        },
        // 5 into a reservoir.
        {
          start: w(10),
          render: () => (
            <Canvas>
              <CameraRig from={{ pos: [0.2, 11, -1.2], look: [0, WATER_Y, -4.8], fov: 55 }} to={{ pos: [0.2, 10.2, -1.6], look: [0, WATER_Y, -4.8], fov: 55 }} start={w(10) - 6} end={w(13)} />
              <Place name="reservoir" />
              <BallSwarm position={[0, WATER_Y, -5]} size={[12, 8]} origin={[-5, -3]} from={w(10)} at={w(13) + 24} />
            </Canvas>
          ),
        },
        // 6 Trucks just tipped them in
        { start: w(13), render: () => truckTip(w(13), w(18), w(15)) },
        // 7 one load after another.
        {
          start: w(18),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(0))} start={w(18) - 6} end={w(22)} />
              <Place name="reservoir" />
              <BallSwarm position={[0, WATER_Y, -6]} size={[16, 9]} fill={0.6} from={w(20)} at={w(22) + 10} />
              <DumpTruck position={[1.1, 0, -0.6]} rotation={[0, Math.PI, 0]} scale={0.6} drive={{ fromX: 4, start: w(18) - 4, end: w(20) - 8 }} tipAt={w(20)} />
              <Character who="engineer" position={[-0.8, 0, 0.6]} facing={0.4} poses={[{ at: beat(w(19)), value: "point" }]} startFace="smile" faces={[{ word: w(20), face: "determined" }]} />
            </Canvas>
          ),
        },
        // 8 Why?
        {
          start: w(22),
          render: () => (
            <Canvas>
              <CameraRig {...angle("close", chest(0.3))} start={w(22) - 6} end={w(23)} />
              <Place name="reservoir" />
              {FULL}
              <Character who="tourist" position={[0.3, 0, 0]} facing={-0.2} poses={[{ at: beat(w(22)), value: "shrug" }]} faces={[{ word: w(22), face: "confused" }]} />
              <QuestionSign at={w(22)} position={[-0.35, 1.85, 0.2]} scale={0.4} />
            </Canvas>
          ),
        },
        // 9 The sun—
        {
          start: w(23),
          render: () => (
            <Canvas>
              <CameraRig {...angle("low", chest(0))} start={w(23) - 6} end={w(25)} />
              <Place name="beach" />
              <Character who="scientist" position={[0, 0, 0]} poses={[{ at: beat(w(24)), value: "lookUp" }]} startFace="neutral" faces={[{ word: w(24), face: "annoyed" }]} />
            </Canvas>
          ),
        },
        // 10 Sunlight on the water was turning
        {
          start: w(25),
          render: () => (
            <Canvas>
              <CameraRig {...angle("wide", chest(0.4))} start={w(25) - 6} end={w(31)} />
              <Place name="beach" />
              <Character who="scientist" position={[0.7, 0, 0.3]} facing={-0.5} poses={[{ at: beat(w(26)), value: "point" }]} startFace="thinking" faces={[{ word: w(30), face: "scared" }]} />
              <WarningSign at={w(30)} position={[-0.7, 1.6, -1.2]} scale={0.7} />
            </Canvas>
          ),
        },
        // 11 safe tap water toxic,
        {
          start: w(31),
          render: () => (
            <>
              <Canvas>
                <CameraRig {...angle("close", chest(0.1))} start={w(31) - 6} end={w(35)} />
                <Place name="office" />
                <Character who="worker" position={[0.25, 0, 0]} facing={-0.2} poses={[{ at: beat(w(32)), value: "present" }]} startFace="smile" faces={[{ word: w(34), face: "panic" }]} />
                <Bottle text="TAP" at={w(31)} position={[-0.2, 0.9, 0.45]} scale={1.1} />
              </Canvas>
              <Stamp text="TOXIC" at={w(34)} x={50} y={24} />
            </>
          ),
        },
        // 12 and the water was evaporating fast
        {
          start: w(35),
          render: () => (
            <Canvas>
              <CameraRig {...angle("wide", chest(-0.3))} start={w(35) - 6} end={w(41)} />
              <Place name="desert" />
              <Character who="adult" position={[-0.4, 0, 0.4]} facing={0.3} poses={[{ at: beat(w(39)), value: "cower" }]} startFace="annoyed" faces={[{ word: w(39), face: "sad" }]} />
              <Thermometer level={0.95} at={w(39)} position={[0.9, 1.4, 0.2]} scale={0.9} />
            </Canvas>
          ),
        },
        // 13 in the drought.
        {
          start: w(41),
          render: () => (
            <Canvas>
              <CameraRig {...angle("high", chest(0.5))} start={w(41) - 6} end={w(44)} />
              <Place name="desert" />
              <Signboard kind="highway" text="DROUGHT" sub="California 2015" position={[-0.9, 0, -0.5]} at={w(43)} />
              <Character who="adult" position={[0.6, 0, 0.4]} facing={-0.3} poses={[{ at: beat(w(43)), value: "handsOnHips" }]} startFace="sad" faces={[{ word: w(43), face: "angry" }]} />
            </Canvas>
          ),
        },
        // 14 So the balls became a
        {
          start: w(44),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(0.4))} start={w(44) - 6} end={w(49)} />
              <Place name="reservoir" />
              {FULL}
              <Character who="engineer" position={[0.4, 0, 0.2]} facing={-0.3} poses={[{ at: beat(w(46)), value: "present" }]} startFace="smile" faces={[{ word: w(47), face: "proud" }]} />
            </Canvas>
          ),
        },
        // 15 floating shade.
        {
          start: w(49),
          render: () => (
            <>
              <Canvas>
                <CameraRig from={{ pos: [0, 7.5, 3.2], look: [0, WATER_Y, -4.5], fov: 55 }} to={{ pos: [0, 7.0, 2.6], look: [0, WATER_Y, -4.5], fov: 55 }} start={w(49) - 6} end={w(51)} />
                <Place name="reservoir" />
                {FULL}
              </Canvas>
              <Tag text="SHADE" at={w(50)} x={50} y={30} size={1.3} />
            </>
          ),
        },
        // 16 Each one cost just
        {
          start: w(51),
          render: () => (
            <Canvas>
              <CameraRig {...angle("medium", chest(-0.2))} start={w(51) - 6} end={w(55)} />
              <Place name="office" />
              <Character who="worker" position={[-0.4, 0, 0]} facing={0.3} poses={[{ at: beat(w(52)), value: "think" }]} startFace="neutral" faces={[{ word: w(53), face: "thinking" }]} />
              <CoinStack coins={3} at={w(53)} position={[0.6, 0.9, 0.3]} scale={0.9} />
            </Canvas>
          ),
        },
        // 17 36 cents.
        {
          start: w(55),
          render: () => (
            <Canvas>
              <CameraRig {...angle("low", chest(0.3))} start={w(55) - 6} end={w(57)} />
              <Place name="office" />
              <Character who="worker" position={[0.7, 0, 0.3]} facing={-0.3} poses={[{ at: beat(w(55)), value: "present" }]} faces={[{ word: w(55), face: "smug" }]} />
              <LedCounter value={36} digits={2} caption="CENTS" at={w(55)} position={[-0.4, 2.75, -1.2]} scale={0.6} />
              <PriceTag text="36¢" at={w(56)} position={[-0.6, 1.1, 0.4]} scale={0.6} />
            </Canvas>
          ),
        },
        // 18 Here's the weird part:
        {
          start: w(57),
          render: () => (
            <>
              <Canvas>
                <CameraRig {...angle("wide", chest(0))} start={w(57) - 6} end={w(61)} />
                <Place name="beach" />
                <Whiteboard title="SHADE BALLS" lines={["water SAVED", "water USED"]} position={[-0.5, 0, -0.4]} scale={0.8} />
                <Character who="scientist" position={[0.8, 0, 0.4]} facing={-0.4} poses={[{ at: beat(w(58)), value: "handsOnHips" }]} startFace="smug" faces={[{ word: w(59), face: "confused" }]} />
              </Canvas>
              <Stamp text="WEIRD" at={w(59)} x={50} y={22} color="#7a4dd8" />
            </>
          ),
        },
        // 19 making the balls used more water
        {
          start: w(61),
          render: () => (
            <Canvas>
              <CameraRig {...angle("high", chest(0.3))} start={w(61) - 6} end={w(67)} />
              <Place name="lab" />
              <Character who="scientist" position={[0.6, 0, 0.2]} facing={-0.4} poses={[{ at: beat(w(63)), value: "present" }]} startFace="thinking" faces={[{ word: w(65), face: "shocked" }]} />
              <BalanceScale heavy="right" at={w(65)} position={[-0.6, 0.9, 0.3]} scale={0.9} />
            </Canvas>
          ),
        },
        // 20 than they saved.
        {
          start: w(67),
          render: () => (
            <Canvas>
              <CameraRig {...angle("close", chest(0.2))} start={w(67) - 6} end={w(70)} />
              <Place name="beach" />
              <Whiteboard title="SHADE BALLS" lines={["water SAVED", "water USED"]} strike={0} strikeAt={w(69)} position={[-0.6, 0, -0.6]} scale={0.8} />
              <Character who="scientist" position={[0.45, 0, 0.2]} facing={-0.3} poses={[{ at: beat(w(69)), value: "facepalm" }]} startFace="confused" faces={[{ word: w(69), face: "embarrassed" }]} />
            </Canvas>
          ),
        },
        // 21 So next time you see
        {
          start: w(70),
          render: () => (
            <Canvas>
              <CameraRig {...angle("side", chest(0))} start={w(70) - 6} end={w(75)} />
              <Place name="street" />
              <Character who="kid" position={[0, 0, 0]} facing={0.6} walk={{ from: [-1.6, 0.3], to: [0, 0], start: w(70) - 6, end: w(73) }}
                poses={[{ at: beat(w(74)), value: "lookUp" }]} startFace="smile" faces={[{ word: w(74), face: "thinking" }]} />
            </Canvas>
          ),
        },
        // 22 96 million black balls,
        {
          start: w(75),
          render: () => (
            <Canvas>
              <CameraRig from={{ pos: [0, 7.5, 3.2], look: [0, WATER_Y, -4.5], fov: 55 }} to={{ pos: [0, 6.8, 2.4], look: [0, WATER_Y, -4.5], fov: 55 }} start={w(75) - 6} end={w(79)} />
              <Place name="reservoir" />
              {FULL}
              <LedCounter value={96000000} digits={8} caption="BALLS" at={w(75)} position={[0, 1.4, -2.2]} rotation={[-0.9, 0, 0]} scale={0.6} />
            </Canvas>
          ),
        },
        // 23 remember: in 2015 Los Angeles  (loops back to shot 1)
        { start: w(79), render: () => opening(w(79), w(84), w(81)) },
        // 24 dumped them into a reservoir.  (loops back to shot 6)
        { start: w(84), render: () => truckTip(w(84), END, w(85)) },
      ]}
    />
    <Grade />
    <Captions words={WORDS} />
    <Audio src={staticFile("shade-balls/voice.wav")} />
    <MusicBed end={END} />
    <SfxTrack cues={CUES} />
  </>
);
