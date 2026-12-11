import { Audio, staticFile } from "remotion";
import { Grade, type Look } from "../../kit/Grade";
import { Arrow, Tag } from "../../kit/Overlays";
import { Shots } from "../../kit/Shots";
import { Ambience, MusicBed, SfxTrack, type Cue } from "../../kit/Sound";
import { END, S, move, sh, w } from "./common";

export { END };

// One shot per spoken beat. Calm moves, three punches (crack, keystone, 2,000 years).
const OPEN = move(sh([24, 18, 36], [0, 11, 0]), sh([20, 16.5, 31], [0, 11, 0]));

const shots = [
  // Try building a bridge from one flat slab of stone.
  S(0, 10, OPEN),
  // Drive a heavy truck on it, and the middle sags.
  S(10, 19, move(sh([15, 5, 30], [-3, 11, 0]), sh([11, 4.5, 25], [-1, 11.5, 0]))),
  // The bottom gets stretched, and stone hates being stretched.
  S(19, 28, move(sh([7, 7, 17], [0, 12.4, 0]), sh([5, 6.5, 15], [0, 12.6, 0])),
    <>
      <Arrow at={w(22)} until={w(28)} x={42} y={47} toX={18} toY={47} color="#ff5a4f" bend={0} />
      <Arrow at={w(22)} until={w(28)} x={58} y={47} toX={82} toY={47} color="#ff5a4f" bend={0} />
      <Tag text="STRETCHED" at={w(22) + 4} until={w(28)} x={50} y={16} color="#e5484d" dark={false} />
    </>),
  // It cracks.
  S(28, 30, move(sh([0, 9, 32], [0, 10, 0]), sh([0, 9, 30], [0, 9.5, 0])), undefined, [w(29)]),
  // So stop asking stone to bend.
  S(30, 36, move(sh([22, 27, 30], [0, 5, 0]), sh([19, 25, 28], [0, 5, 0]))),
  // You curve it into an arch.
  S(36, 43, move(sh([14, 9, 54], [0, 7, 0], 46), sh([10, 9, 50], [0, 7, 0], 46))),
  // Now the weight doesn't bend it. It squeezes it.
  S(43, 51, move(sh([-32, 22, 36], [0, 9, 0]), sh([-28, 19, 33], [0, 9, 0]))),
  // Every stone pushes on the next one, all the way down into the banks.
  S(51, 65, move(sh([-4, 9, 30], [-3, 9, 0]), sh([-9, 5, 28], [-8, 4, 0])),
    <Tag text="SQUEEZE" at={w(53)} until={w(65)} x={50} y={16} color="#ffb02e" />),
  // And stone loves being squeezed.
  S(65, 70, move(sh([9, 1.6, 26], [0, 9, 0]), sh([7, 1.8, 24], [0, 9.5, 0]))),
  // Here's the weird part. An arch is at its weakest while you're building it.
  S(70, 82, move(sh([24, 12, 34], [-3, 6, 0]), sh([20, 11, 32], [-4, 6, 0]))),
  // Half an arch just falls.
  S(82, 87, move(sh([-18, 8, 27], [-6, 5, 0]), sh([-16, 7, 25], [-5, 4, 0]))),
  // So builders hold it up on a wooden frame,
  S(87, 96, move(sh([17, 14, 31], [0, 6, 0]), sh([15, 13, 29], [0, 6, 0])),
    <Tag text="WOODEN FRAME" at={w(95)} until={w(96)} x={50} y={16} color="#c98a4b" />),
  // and drop in the last stone at the top: the keystone.
  S(96, 107, move(sh([7, 19, 23], [0, 11, 0]), sh([5, 17.5, 21], [0, 11, 0])),
    <Tag text="KEYSTONE" at={w(106) + 2} until={w(107)} x={50} y={16} color="#ffd23f" />, [w(106)]),
  // Pull the frame away, and the arch locks itself in place.
  S(107, 118, move(sh([-21, 4, 31], [0, 6, 0]), sh([-18, 4.5, 29], [0, 6.5, 0]))),
  // But all that squeezing pushes its feet outward.
  S(118, 126, move(sh([0, 6, 42], [0, 6, 0], 50), sh([0, 6, 40], [0, 6, 0], 50)),
    <>
      <Arrow at={w(124)} until={w(126)} x={22} y={57} toX={6} toY={57} color="#ff5a4f" bend={0} />
      <Arrow at={w(124)} until={w(126)} x={78} y={57} toX={94} toY={57} color="#ff5a4f" bend={0} />
    </>),
  // So you bury its feet in solid rock, or a heavy bank.
  S(126, 136, move(sh([5, 7, 22], [12, 4, 0]), sh([4, 6.5, 20], [12, 4, 0])),
    <Tag text="ABUTMENT" at={w(135)} until={w(136)} x={50} y={16} color="#ffffff" />),
  // That's why Roman arches have stood for two thousand years.
  S(136, 147, move(sh([42, 18, 42], [0, 8, 0]), sh([31, 10, 47], [0, 8, 0])),
    <Tag text="2,000 YEARS" at={w(144)} until={w(147)} x={50} y={16} color="#ffd23f" />, [w(145)]),
  // Try that with a flat slab of stone.
  S(147, null, OPEN),
];

const CUES: Cue[] = [
  { at: w(10), name: "whoosh" },
  { at: w(18), name: "tick" },
  { at: w(29), name: "thud" },
  { at: w(29) + 38, name: "bloop" },
  ...[0, 4, 8, 12].map((k) => ({ at: w(37) + k * 4, name: "thud" as const, volume: 0.35 })),
  { at: w(42) - 2, name: "thud" },
  { at: w(43) + 2, name: "thud" },
  { at: w(51), name: "whoosh" },
  { at: w(67), name: "ting" },
  { at: w(86) + 18, name: "bloop" },
  { at: w(95), name: "thud", volume: 0.4 },
  { at: w(106), name: "ding" },
  { at: w(117), name: "whoosh" },
  { at: w(131), name: "thud" },
  { at: w(135), name: "thud" },
  { at: w(136) + 2, name: "thud" },
  { at: w(145), name: "bulb" },
];

const LOOKS: Look[] = [{ kind: "pulse", at: w(106), x: 50, y: 40 }];

export const Short: React.FC = () => (
  <>
    <Shots end={END} shots={shots} />
    <Grade looks={LOOKS} />
    <Audio src={staticFile("arch-bridge/voice.mp3")} />
    <MusicBed end={END} />
    <Ambience end={END} quiet={[]} />
    <SfxTrack cues={CUES} />
  </>
);
