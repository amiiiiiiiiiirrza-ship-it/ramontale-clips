import { Audio, staticFile } from "remotion";
import { Captions } from "../../kit/Captions";
import { Grade, type Look } from "../../kit/Grade";
import { Shots } from "../../kit/Shots";
import { Ambience, MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import WORDS from "./words.json";
import { END, w } from "./common";
import { part1 } from "./parts/part1";
import { part2 } from "./parts/part2";
import { part3 } from "./parts/part3";
import { part4 } from "./parts/part4";

export { END };

// 20 cues in ~60 s: a whoosh on every change of place, a ting on the coin, the idea, the hearts, the crops.
const CUES: Cue[] = [
  { at: w(19), name: "whoosh" },
  { at: w(32), name: "ting" },
  { at: w(35), name: "ting" },
  { at: w(43), name: "whoosh" },
  { at: w(55), name: "whoosh" },
  { at: w(74), name: "whoosh" },
  { at: w(84), name: "thud" },
  { at: w(85), name: "whoosh" },
  { at: w(94), name: "bulb" },
  { at: w(101), name: "cash" },
  { at: w(107), name: "bloop" },
  { at: w(115), name: "bloop" },
  { at: w(122), name: "whoosh" },
  { at: w(131), name: "whoosh" },
  { at: w(143), name: "whoosh" },
  { at: w(153), name: "croppop" },
  { at: w(155) - 4, name: "croppop" },
  { at: w(157), name: "boing" },
  { at: w(161), name: "whoosh" },
  { at: w(166), name: "ting" },
];

// The living-room memory and the museum cutaway are indoors: no birds there.
const INDOORS: [number, number][] = [[w(74), w(85)], [w(122), w(131)]];

// The memory is sepia, the realisation flashes, the ending turns golden.
const LOOKS: Look[] = [
  { kind: "memory", from: w(74), to: w(85), fade: 6 },
  { kind: "pulse", at: w(94), x: 38, y: 34 },
  { kind: "golden", from: w(161), to: END + 60, fade: 18 },
];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3, ...part4]} />
    <Grade looks={LOOKS} />
    <Captions words={WORDS} />
    <Audio src={staticFile("honest-farmer/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={INDOORS} />
    <SfxTrack cues={CUES} />
  </>
);
