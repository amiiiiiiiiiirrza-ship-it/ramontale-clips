import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLOTH, INK } from "./theme";
import { easeOut } from "./timeline";

// 2D graphics drawn over the 3D shot: labels, step cards, arrows, bursts and stamps.
// Put them outside the ThreeCanvas, after it. Positions are % of the frame (x from the left,
// y from the top); sizes scale with the short side, so 9:16 and 16:9 both read.
// Keep y out of the caption band (64–78%). Each pops in with a spring that lands ON `at`,
// then holds; `until` (optional) fades it out.

type Place = { at: number; x: number; y: number; until?: number };

const POP_LEAD = 4; // the spring starts this many frames before `at`, so it has landed on the word

const useIn = (at: number, until?: number) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame: frame - (at - POP_LEAD), fps, config: { damping: 11, stiffness: 180, mass: 0.6 } });
  const out = until === undefined ? 1 : interpolate(frame, [until - 5, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { frame, s, out, u: Math.min(width, height) / 1080, visible: frame >= at - POP_LEAD && out > 0 };
};

const Pin: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}>{children}</div>
  </AbsoluteFill>
);

const FONT = "'Arial Black', 'Arial Bold', Arial, 'Kohinoor Devanagari', 'Devanagari Sangam MN', 'Noto Nastaliq Urdu', 'Geeza Pro', 'Hiragino Sans', 'PingFang SC', 'Apple SD Gothic Neo', sans-serif";

// A rounded label. `tilt` in degrees; `color` is the fill, text is ink or white to suit it.
export const Tag: React.FC<Place & { text: string; color?: string; dark?: boolean; tilt?: number; size?: number }> = ({ at, x, y, until, text, color = CLOTH.amber, dark = true, tilt = -4, size = 1 }) => {
  const { s, out, u, visible } = useIn(at, until);
  if (!visible) return null;
  return (
    <Pin x={x} y={y}>
      <div
        style={{
          transform: `scale(${s}) rotate(${tilt}deg)`,
          opacity: out,
          background: color,
          color: dark ? INK : "#fff",
          fontFamily: FONT,
          fontSize: 58 * u * size,
          padding: `${14 * u * size}px ${34 * u * size}px`,
          borderRadius: 999,
          border: `${7 * u}px solid ${INK}`,
          boxShadow: `0 ${10 * u}px 0 ${INK}`,
          whiteSpace: "nowrap",
          letterSpacing: 1,
        }}
      >
        {text}
      </div>
    </Pin>
  );
};

// A numbered gold card: "1  SAVE FIRST". For lists of steps or rules.
export const StepCard: React.FC<Place & { n: number | string; text: string; color?: string }> = ({ at, x, y, until, n, text, color = "#ffd23f" }) => {
  const { s, out, u, visible } = useIn(at, until);
  if (!visible) return null;
  const slide = (1 - s) * 140 * u;
  return (
    <Pin x={x} y={y}>
      <div
        style={{
          transform: `translateX(${-slide}px) rotate(${-2 * s}deg)`,
          opacity: Math.min(1, s * 1.5) * out,
          display: "flex",
          alignItems: "center",
          gap: 22 * u,
          background: "#fff",
          border: `${7 * u}px solid ${INK}`,
          borderRadius: 26 * u,
          boxShadow: `${10 * u}px ${12 * u}px 0 ${INK}`,
          padding: `${14 * u}px ${34 * u}px ${14 * u}px ${14 * u}px`,
          fontFamily: FONT,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ width: 92 * u, height: 92 * u, borderRadius: 999, background: color, border: `${6 * u}px solid ${INK}`, display: "grid", placeItems: "center", fontSize: 54 * u }}>{n}</div>
        <div style={{ fontSize: 54 * u }}>{text}</div>
      </div>
    </Pin>
  );
};

// A hand-drawn arrow from (x, y) to (toX, toY), both in %. It draws itself in over 6 frames ending on `at`.
export const Arrow: React.FC<Place & { toX: number; toY: number; color?: string; bend?: number }> = ({ at, x, y, until, toX, toY, color = "#fff", bend = 0.25 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const t = interpolate(frame, [at - 6, at], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const out = until === undefined ? 1 : interpolate(frame, [until - 5, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t <= 0 || out <= 0) return null;
  const [ax, ay, bx, by] = [(x / 100) * width, (y / 100) * height, (toX / 100) * width, (toY / 100) * height];
  const [dx, dy] = [bx - ax, by - ay];
  const [cx, cy] = [(ax + bx) / 2 - dy * bend, (ay + by) / 2 + dx * bend];
  const d = `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
  const ang = Math.atan2(by - cy, bx - cx);
  const head = 46 * u;
  const tip = `M ${bx - head * Math.cos(ang - 0.5)} ${by - head * Math.sin(ang - 0.5)} L ${bx} ${by} L ${bx - head * Math.cos(ang + 0.5)} ${by - head * Math.sin(ang + 0.5)}`;
  const len = Math.hypot(dx, dy) * 1.3;
  const stroke = (w: number, c: string) => ({ fill: "none", stroke: c, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
  return (
    <AbsoluteFill style={{ opacity: out, pointerEvents: "none" }}>
      <svg width={width} height={height}>
        <path d={d} {...stroke(26 * u, INK)} strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
        <path d={d} {...stroke(13 * u, color)} strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
        {t > 0.85 && (
          <>
            <path d={tip} {...stroke(26 * u, INK)} />
            <path d={tip} {...stroke(13 * u, color)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// Comic impact lines around a point: they shoot out ON `at` and fade over ~10 frames.
export const Burst: React.FC<Omit<Place, "until"> & { color?: string; size?: number; rays?: number }> = ({ at, x, y, color = "#ffd23f", size = 1, rays = 10 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const d = frame - (at - 2);
  if (d < 0 || d > 12) return null;
  const t = easeOut(Math.min(1, d / 8));
  const fade = interpolate(d, [6, 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [cx, cy] = [(x / 100) * width, (y / 100) * height];
  const r0 = (60 + 90 * t) * u * size;
  const r1 = (110 + 150 * t) * u * size;
  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {Array.from({ length: rays }, (_, i) => {
          const a = (i / rays) * Math.PI * 2 + 0.2;
          const p = { x1: cx + r0 * Math.cos(a), y1: cy + r0 * Math.sin(a), x2: cx + r1 * Math.cos(a), y2: cy + r1 * Math.sin(a) };
          return (
            <g key={i}>
              <line {...p} stroke={INK} strokeWidth={20 * u * size} strokeLinecap="round" />
              <line {...p} stroke={color} strokeWidth={10 * u * size} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// A rubber stamp that slams down from big to size ON `at`: "PAID", "BROKE", "+$50".
export const Stamp: React.FC<Place & { text: string; color?: string; tilt?: number }> = ({ at, x, y, until, text, color = CLOTH.red, tilt = -10 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const k = interpolate(frame, [at - 4, at], [2.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const fadeIn = interpolate(frame, [at - 4, at - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = until === undefined ? 1 : interpolate(frame, [until - 5, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < at - 4 || out <= 0) return null;
  return (
    <Pin x={x} y={y}>
      <div
        style={{
          transform: `scale(${k}) rotate(${tilt}deg)`,
          opacity: fadeIn * out,
          color,
          border: `${10 * u}px solid ${color}`,
          borderRadius: 18 * u,
          padding: `${6 * u}px ${30 * u}px`,
          fontFamily: FONT,
          fontSize: 120 * u,
          letterSpacing: 4,
          background: "rgba(255,255,255,0.85)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </Pin>
  );
};
