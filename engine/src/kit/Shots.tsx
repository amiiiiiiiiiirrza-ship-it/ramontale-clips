import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DISSOLVE } from "./timeline";

// One shot of the short. `start` is the frame of the word the shot belongs to (usually the first
// word of a sentence). Frames inside a shot stay GLOBAL, so word timings from the transcript can
// be used as they are.
export type ShotDef = { start: number; render: () => React.ReactNode; dissolve?: boolean; cut?: boolean };

// Plays shots back to back with hard cuts: each shot appears ON its word. `dissolve: true` mixes
// that one shot in over DISSOLVE (6) frames instead (rare: a time jump or a dream); the outgoing
// shot stays opaque underneath, so the mix never shows through to a blank frame.
// `cut` is accepted for old shorts and does nothing (cuts are the default).
// A shot is only mounted while it is on screen, so at most two 3D canvases exist at once.
export const Shots: React.FC<{ shots: ShotDef[]; end: number }> = ({ shots, end }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {shots.map((s, i) => {
        const fade = i > 0 && s.dissolve ? DISSOLVE : 0;
        const from = s.start - fade;
        const until = i + 1 < shots.length ? shots[i + 1].start : end;
        if (frame < from || frame >= until) return null;
        const opacity = fade ? interpolate(frame, [from, s.start], [0, 1], { extrapolateRight: "clamp" }) : 1;
        return (
          <AbsoluteFill key={i} style={{ opacity }}>
            {s.render()}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
