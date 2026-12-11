import { Audio, staticFile } from "remotion";
import { Grade, type Look } from "../../kit/Grade";
import { Tag } from "../../kit/Overlays";
import { Shots } from "../../kit/Shots";
import { Ambience, MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import { END, S, move, sh, w } from "./common";

export { END };

// Metres. Canal along x, lock chamber x -18..16, top gate at x=16, upper river y=10.
const shots = [
  // Drag the ship up the slope.
  S(0, 17, move(sh([-44, 15, 22], [-4, 7, 0], 44), sh([-37, 14, 19], [-3, 7.5, 0], 44))),
  // The hull cracks on the rocks.
  S(17, 24, move(sh([-11, 7.5, 15], [-4.5, 6.2, 2]), sh([-10, 7, 13.5], [-4.5, 6.2, 2])), undefined, [w(20)]),
  // Dig a canal.
  S(24, 30, move(sh([-178, 22, 12], [-80, 0, 0]), sh([-168, 20, 10], [-70, 0, 0])),
    <Tag text="CANAL" at={w(28)} until={w(30)} x={50} y={14} color="#7cc7ff" />),
  // The ship floats.
  S(30, 34, move(sh([-84, 8, 11], [-60, 1, 0]), sh([-82, 7, 9], [-60, 1, 0]))),
  // The river ahead is 10 metres higher.
  S(34, 42, move(sh([-80, 10, 20], [0, 6, 0]), sh([-72, 9, 18], [0, 6, 0])),
    <Tag text="10 METRES" at={w(39)} until={w(42)} x={50} y={14} color="#ffd23f" />),
  // A stone box with a gate at each end.
  S(42, 57, move(sh([-80, 42, 32], [0, 4, 0]), sh([-72, 38, 28], [0, 4, 0])),
    <Tag text="LOCK" at={w(47) + 4} until={w(57)} x={50} y={14} color="#ffffff" />),
  // The ship sails in and the gate closes behind it.
  S(57, 68, move(sh([-64, 20, 12], [-10, 2, 0]), sh([-58, 18, 10], [-10, 2, 0]))),
  // Lift the water.
  S(68, 75, move(sh([-38, 40, 7], [0, 0, 0]), sh([-34, 37, 6], [0, 0, 0]))),
  // Open a small valve in the top gate.
  S(75, 85, move(sh([-3, 17, 3], [16, 8, 0]), sh([-1, 16.5, 2.5], [16, 8, 0])),
    <Tag text="VALVE" at={w(80)} until={w(85)} x={50} y={14} color="#ffd23f" />),
  // Water pours in, the box fills.
  S(85, 96, move(sh([-36, 24, 8], [8, 3, 0]), sh([-32, 22, 7], [8, 4, 0])), undefined, [w(86)]),
  // The ship rises all the way up.
  S(96, 105, move(sh([32, 22, 16], [-2, 4, 0]), sh([30, 24, 15], [-2, 8, 0]))),
  // No pump, no engine. Just gravity.
  S(105, 114, move(sh([-60, 62, 72], [0, 5, 0]), sh([-56, 58, 66], [0, 5, 0]))),
  // But the top gate won't open while the water pushes on it.
  S(114, 129, move(sh([40, 15, 5], [16, 10, 0]), sh([37, 14.5, 4.5], [16, 10, 0]))),
  // Wait until both sides are level.
  S(129, 137, move(sh([8, 26, 19], [16, 10, 0]), sh([9, 25, 18], [16, 10, 0])), undefined, [w(136)]),
  // Then one person can swing it open by hand.
  S(137, 146, move(sh([-3, 18, 3], [16, 11, 0]), sh([-1, 17.5, 2.5], [16, 11, 0])),
    <Tag text="GATE" at={w(141)} until={w(146)} x={50} y={14} color="#ffffff" />),
  // The ship sails out, ten metres higher.
  S(146, 156, move(sh([-26, 21, 10], [10, 11, 0]), sh([28, 19, 16], [55, 11, 0]))),
  // Wanna go back down? Just let the water out.
  S(156, 165, move(sh([-58, 21, 12], [-20, 2, 0]), sh([-54, 20, 11], [-20, 2, 0]))),
  // You just built a canal lock.
  S(165, null, move(sh([-62, 30, 30], [5, 5, 0]), sh([-105, 58, 56], [5, 5, 0]))),
];

const CUES: Cue[] = [
  { at: w(20), name: "thud" }, { at: w(26), name: "whoosh" }, { at: w(46), name: "thud" },
  { at: w(67), name: "thud" }, { at: w(80), name: "tick" }, { at: w(85), name: "whoosh" },
  { at: w(121), name: "tick" }, { at: w(136), name: "ding" }, { at: w(141), name: "whoosh" }, { at: w(170), name: "bulb" },
];

const LOOKS: Look[] = [{ kind: "pulse", at: w(170), x: 50, y: 40 }];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={shots} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("canal-lock/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
