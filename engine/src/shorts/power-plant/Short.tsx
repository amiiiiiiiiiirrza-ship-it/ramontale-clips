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
import { part5 } from "./parts/part5";
import { part6 } from "./parts/part6";
import { part7 } from "./parts/part7";
import { part8 } from "./parts/part8";

export { END };

// A whoosh on every change of place, a bulb on each light, dings on the recap steps.
const CUES: Cue[] = [
  { at: w(14), name: "bulb" },
  { at: w(84), name: "whoosh" },
  { at: w(110), name: "thud" },
  { at: w(196), name: "whoosh" },
  { at: w(247), name: "whoosh" },
  { at: w(260), name: "pop" },
  { at: w(272), name: "whoosh" },
  { at: w(286), name: "whoosh" },
  { at: w(315), name: "tick" },
  { at: w(336), name: "whoosh" },
  { at: w(361), name: "pop" },
  { at: w(362), name: "pop" },
  { at: w(363), name: "pop" },
  { at: w(365), name: "pop" },
  { at: w(366), name: "whoosh" },
  { at: w(393), name: "ding" },
  { at: w(432), name: "ding" },
  { at: w(436), name: "ding" },
  { at: w(442), name: "ding" },
  { at: w(447), name: "ding" },
  { at: w(458), name: "ting" },
  { at: w(466), name: "whoosh" },
  { at: w(473), name: "bulb" },
  { at: w(481), name: "whoosh" },
  { at: w(491), name: "whoosh" },
  { at: w(505), name: "boing" },
  { at: w(508), name: "whoosh" },
];

// Lab and living-room shots are indoors: no birds there.
const INDOORS: [number, number][] = [[w(247), w(272)], [w(466), w(481)], [w(491), w(508)]];

const LOOKS: Look[] = [
  { kind: "pulse", at: w(232), x: 50, y: 40 },
  { kind: "pulse", at: w(458), x: 50, y: 38 },
  { kind: "golden", from: w(463), to: END + 60, fade: 18 },
];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...part8]} />
    <Grade looks={LOOKS} />
    <Captions words={WORDS} />
    <Audio src={staticFile("power-plant/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={INDOORS} />
    <SfxTrack cues={CUES} />
  </>
);
