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
  { at: w(27) + 2, name: "thud" },
  { at: w(51) + 4, name: "whoosh" },
  { at: w(56) + 2, name: "thud" },
  { at: w(63), name: "whoosh" },
  { at: w(88) + 2, name: "thud" },
  { at: w(112), name: "whoosh" },
  { at: w(117), name: "tick" },
  { at: w(126) + 2, name: "ding" },
  { at: w(131) + 2, name: "thud" },
  { at: w(152) + 4, name: "ding" },
  { at: w(167), name: "bulb" },
];

const LOOKS: Look[] = [{ kind: "pulse", at: w(167), x: 50, y: 40 }];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={[...part1, ...part2, ...part3]} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("windmill/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
