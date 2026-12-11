import { Audio, interpolate, Sequence, staticFile } from "remotion";

// Sound effects and a music bed from public/sfx/ (made by `node scripts/sfx.mjs`).
// Levels follow the style rules against a voice at full volume: impacts about −10 dB,
// whooshes about −15 dB, music about −18 dB with no ducking.

export type SfxName = "pop" | "whoosh" | "boing" | "ding" | "thud" | "tick" | "cash" | "ting" | "bulb" | "bloop" | "croppop";

const LEVEL: Record<SfxName, number> = { pop: 0.32, whoosh: 0.18, boing: 0.28, ding: 0.3, thud: 0.34, tick: 0.25, cash: 0.3, ting: 0.3, bulb: 0.3, bloop: 0.3, croppop: 0.32 };
// Some sounds have a run-up; start them early so their hit lands ON `at`.
const LEAD: Partial<Record<SfxName, number>> = { whoosh: 7 };

export type Cue = { at: number; name: SfxName; volume?: number };

export const Sfx: React.FC<Cue> = ({ at, name, volume }) => {
  const from = Math.max(0, at - (LEAD[name] ?? 0));
  return (
    <Sequence from={from} durationInFrames={45} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume ?? LEVEL[name]} />
    </Sequence>
  );
};

// A whole list of cues at once.
export const SfxTrack: React.FC<{ cues: Cue[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => (
      <Sfx key={i} {...c} />
    ))}
  </>
);

// The looping music bed, faded in at the start and out over the last second.
export const MusicBed: React.FC<{ end: number; volume?: number }> = ({ end, volume = 0.12 }) => (
  <Audio
    src={staticFile("sfx/music-bed.wav")}
    loop
    volume={(f) => volume * interpolate(f, [0, 15, end - 30, end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
  />
);

// Outdoor bird ambience, looped very low under everything; silent (with a short fade) inside `quiet` frame ranges.
export const Ambience: React.FC<{ end: number; quiet?: [number, number][]; volume?: number }> = ({ end, quiet = [], volume = 0.05 }) => (
  <Audio
    src={staticFile("sfx/birds.wav")}
    loop
    volume={(f) => {
      const inside = quiet.reduce((m, [a, b]) => Math.max(m, interpolate(f, [a - 6, a, b - 6, b], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 0);
      return volume * (1 - inside) * interpolate(f, [0, 15, end - 30, end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    }}
  />
);
