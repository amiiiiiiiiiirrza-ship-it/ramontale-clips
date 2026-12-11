import { Audio, staticFile } from "remotion";
import { Grade, type Look } from "../../kit/Grade";
import { Tag } from "../../kit/Overlays";
import { Shots } from "../../kit/Shots";
import { Ambience, MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import { END, S, move, sh, w } from "./common";

export { END };

// Metre-space cameras, each aimed at its subject. Well at origin, pump [3.4,0,0.4], tower [5.2,0,-8.4].
const TAP: [number, number, number] = [7.0, 0.85, 3.9];
const PUMP_L: [number, number, number] = [3.4, 0.9, 0.4];
const TOWER_L: [number, number, number] = [5.2, 8, -8.4];

const shots = [
  // Walk to the river and carry it back in buckets.
  S(0, 17, move(sh([-1, 3.2, -12], [-8.7, 0.8, -17]), sh([-2, 3, -4.5], [-8.7, 0.8, -8.5]))),
  // It takes all day.
  S(17, 22, move(sh([-4, 22, 28], [-2, 0, -5]), sh([-3.5, 21, 26], [-2, 0, -5]))),
  // So you dig a well right in the middle of town.
  S(22, 33, move(sh([1.2, 2.6, 7.5], [0, 0.9, 0]), sh([1, 2.3, 6.4], [0, 0.9, 0])),
    <Tag text="WELL" at={w(26) + 6} until={w(33)} x={50} y={14} color="#7cc7ff" />),
  // Everyone still has to haul it home by hand.
  S(33, 48, move(sh([-1, 17, 17], [-2, 0, -1]), sh([-1, 15.5, 15.5], [-2, 0, -1]))),
  // So you lay pipes from the well to every house.
  S(48, 58, move(sh([15, 15, 19], [0, 0, 2]), sh([13, 16, 17], [0, 0, 2]))),
  // Nothing comes out of the taps.
  S(58, 77, move(sh([4.4, 2.0, 7.2], TAP), sh([4.9, 1.8, 6.6], TAP))),
  // So you put a pump on the well.
  S(77, 85, move(sh([-0.6, 2.4, 6.2], PUMP_L), sh([0, 2.2, 5.4], PUMP_L)),
    <Tag text="PUMP" at={w(81) + 6} until={w(85)} x={50} y={14} color="#ffffff" />),
  // Water rushes into every house.
  S(85, 91, move(sh([0, 21, 25], [0, 0, 2]), sh([0, 19, 23], [0, 0, 2])), undefined, [w(87)]),
  // In the morning everyone opens their tap at once.
  S(91, 101, move(sh([19, 10, 17], [2, 1, 2]), sh([17, 9, 15.5], [2, 1, 2]))),
  // The pressure drops to a trickle.
  S(101, 108, move(sh([2.3, 2.3, 3.2], [3.75, 1.9, 0.95]), sh([2.5, 2.2, 2.9], [3.75, 1.9, 0.95])),
    <Tag text="PRESSURE" at={w(104)} until={w(108)} x={50} y={14} color="#e5484d" dark={false} />),
  // So you pump the water up into a big tank on tall legs.
  S(108, 117, move(sh([-2, 2.5, 9], [3, 1.5, 0]), sh([-2.5, 3, 9.5], [5.2, 3.5, -8.4]))),
  // Higher than every roof.
  S(117, 125, move(sh([-11, 4, 11], TOWER_L, 44), sh([-10, 3.5, 9.5], [5.2, 9, -8.4], 44)),
    <Tag text="TANK" at={w(117) + 6} until={w(125)} x={50} y={14} color="#7cc7ff" />),
  // Gravity pushes it down the pipes.
  S(125, 133, move(sh([24, 11, 6], [5.5, 9, -5.4]), sh([23, 7, 7], [5.5, 4, -5.4]))),
  // Every tap runs strong, even at rush hour.
  S(133, 141, move(sh([-21, 8, 19], [0, 1, 2]), sh([-19, 7.5, 17.5], [0, 1, 2])), undefined, [w(136)]),
  // The power goes out and the pump stops.
  S(141, 150, move(sh([-1.2, 3.2, -3.4], PUMP_L), sh([-0.6, 2.9, -2.8], PUMP_L))),
  // The tank is still full and the water keeps flowing all night.
  S(150, 163, move(sh([26, 7, 8], TOWER_L), sh([25, 6, 9.5], TOWER_L))),
  // You just built a water tower.
  S(163, null, move(sh([-2, 7, 24], [3, 6, -4]), sh([-4, 11, 32], [3, 6, -4])), undefined, [w(166)]),
];

const CUES: Cue[] = [
  { at: w(26) + 8, name: "thud" }, { at: w(51) + 4, name: "whoosh" }, { at: w(81) + 2, name: "thud" },
  { at: w(85) + 2, name: "whoosh" }, { at: w(104), name: "tick" }, { at: w(117), name: "thud" },
  { at: w(121), name: "whoosh" }, { at: w(126) + 6, name: "ding" }, { at: w(146), name: "tick" }, { at: w(168), name: "bulb" },
];

const LOOKS: Look[] = [{ kind: "pulse", at: w(168), x: 50, y: 40 }];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={shots} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("water-tower/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
