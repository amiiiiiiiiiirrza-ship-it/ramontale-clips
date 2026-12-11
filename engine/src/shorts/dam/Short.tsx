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
  { at: w(3) + 4, name: "thud" },
  { at: w(24) + 8, name: "thud" },
  { at: w(40), name: "whoosh" },
  { at: w(46) + 12, name: "thud" },
  { at: w(66), name: "whoosh" },
  { at: w(101), name: "whoosh" },
  { at: w(117), name: "ding" },
  { at: w(140), name: "tick" },
  { at: w(146) + 12, name: "thud" },
  { at: w(160) + 12, name: "thud" },
  { at: w(162), name: "tick" },
  { at: w(164), name: "bulb" },
];

const LOOKS: Look[] = [{ kind: "pulse", at: w(164), x: 50, y: 45 }];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3]} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("dam/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
