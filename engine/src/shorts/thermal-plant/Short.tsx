import { Audio, staticFile } from "remotion";
import { Grade, type Look } from "../../kit/Grade";
import { Shots } from "../../kit/Shots";
import { Ambience, MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import { END, w } from "./common";
import { part1 } from "./parts/part1";
import { part2 } from "./parts/part2";
import { part3 } from "./parts/part3";

export { END };

const CUES: Cue[] = [
  { at: w(11), name: "whoosh" },
  { at: w(26), name: "thud" },
  { at: w(28) + 2, name: "thud" },
  { at: w(53), name: "pop" },
  { at: w(57), name: "whoosh" },
  { at: w(66), name: "whoosh" },
  { at: w(73) + 2, name: "thud" },
  { at: w(96) + 2, name: "thud" },
  { at: w(104), name: "bulb" },
  { at: w(111), name: "ding" },
  { at: w(124), name: "tick" },
  { at: w(131), name: "tick" },
  { at: w(133), name: "tick" },
  { at: w(138), name: "bulb" },
  { at: w(144), name: "whoosh" },
];

const LOOKS: Look[] = [
  { kind: "pulse", at: w(104), x: 50, y: 40 },
];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3]} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("thermal-plant/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
