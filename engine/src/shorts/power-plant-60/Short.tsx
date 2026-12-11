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

export { END };

const CUES: Cue[] = [
  { at: w(14), name: "whoosh" },
  { at: w(25), name: "thud" },
  { at: w(31), name: "whoosh" },
  { at: w(43), name: "pop" },
  { at: w(58), name: "whoosh" },
  { at: w(81), name: "bulb" },
  { at: w(92), name: "whoosh" },
  { at: w(108), name: "ding" },
  { at: w(123), name: "bulb" },
  { at: w(126), name: "tick" },
  { at: w(128), name: "tick" },
  { at: w(132), name: "tick" },
  { at: w(135), name: "whoosh" },
];

// Living-room shots are indoors: no birds.
const INDOORS: [number, number][] = [[0, w(8)], [w(116), w(124)]];

const LOOKS: Look[] = [
  { kind: "pulse", at: w(81), x: 50, y: 40 },
  { kind: "pulse", at: w(123), x: 50, y: 38 },
  { kind: "golden", from: w(135), to: END + 60, fade: 18 },
];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3]} />
    <Grade looks={LOOKS} />
    <Captions words={WORDS} />
    <Audio src={staticFile("power-plant-60/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={INDOORS} />
    <SfxTrack cues={CUES} />
  </>
);
