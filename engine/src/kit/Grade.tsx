import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// A timed mood laid over a stretch of shots. Each fades in and out over `fade` frames.
//   memory  a flashback: sepia tint, a soft warm glow, blurred dreamy edges
//   golden  late-afternoon light: a warm orange wash and a low glow from the upper right
//   pulse   a short burst of light (an idea, a realisation) centred at x/y (% of frame)
export type Look =
  | { kind: "memory"; from: number; to: number; fade?: number }
  | { kind: "golden"; from: number; to: number; fade?: number }
  | { kind: "pulse"; at: number; x?: number; y?: number; length?: number };

const amount = (f: number, from: number, to: number, fade: number) =>
  interpolate(f, [from - fade, from, to - fade, to], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const LookLayer: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  if (look.kind === "pulse") {
    const len = look.length ?? 12;
    if (f < look.at - 1 || f > look.at + len) return null;
    const a = interpolate(f, [look.at - 1, look.at + 2, look.at + len], [0, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return <AbsoluteFill style={{ opacity: a, mixBlendMode: "screen", background: `radial-gradient(circle at ${look.x ?? 50}% ${look.y ?? 40}%, #fff8d6 0%, rgba(255,236,160,0.6) 22%, rgba(255,220,120,0) 60%)` }} />;
  }
  const a = amount(f, look.from, look.to, look.fade ?? 8);
  if (a <= 0) return null;
  if (look.kind === "memory") {
    const edge = "radial-gradient(ellipse 70% 62% at 50% 46%, transparent 55%, black 100%)";
    return (
      <AbsoluteFill style={{ opacity: a }}>
        <AbsoluteFill style={{ backdropFilter: "blur(9px)", WebkitBackdropFilter: "blur(9px)", maskImage: edge, WebkitMaskImage: edge }} />
        <AbsoluteFill style={{ background: "#b0854f", mixBlendMode: "color", opacity: 0.62 }} />
        <AbsoluteFill style={{ background: "#ffd9a0", mixBlendMode: "soft-light", opacity: 0.55 }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 64% at 50% 46%, rgba(255,240,210,0) 52%, rgba(255,232,190,0.85) 100%)" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <AbsoluteFill style={{ background: "linear-gradient(200deg, #ffb24d 0%, #ff8a3d 55%, #7a3d6b 100%)", mixBlendMode: "soft-light", opacity: 0.75 }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 88% 12%, rgba(255,214,140,0.7) 0%, rgba(255,170,80,0.25) 30%, rgba(255,150,60,0) 60%)", mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

// The finishing look, drawn over the shots and under the captions: a soft vignette that pulls the
// eye to the middle, fine film grain that changes every frame (seeded by the frame, so renders
// repeat), and any timed `looks` (a flashback, an idea, a golden ending).
export const Grade: React.FC<{ vignette?: number; grain?: number; looks?: Look[] }> = ({ vignette = 0.2, grain = 0.07, looks = [] }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {looks.map((l, i) => <LookLayer key={i} look={l} />)}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 88% at 50% 45%, rgba(0,0,0,0) 68%, rgba(20,10,30,${vignette}) 100%)` }} />
      {grain > 0 && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay" }}>
          <filter id={`grain-${frame}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 97} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#grain-${frame})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
