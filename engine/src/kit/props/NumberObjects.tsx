import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { Ball, Block, Cyl } from "../shapes";
import { CLOTH, INK } from "../theme";
import { easeInOut, easeOut } from "../timeline";

// Every spoken number is a physical object event that lands ON its word's frame.
// Each object takes `at` (the frame of the number word) and rolls into the value just before it,
// then gives one small pop so the eye catches the moment. Before and after, it holds still.
type V3 = [number, number, number];
type Common = { at: number; position?: V3; rotation?: V3; scale?: number };

const ROLL = 14; // frames the number takes to roll up to its value, ending on `at`
const DARK = "#2f3445";

// 0 → 1 over the roll, finishing on `at`.
const rollIn = (frame: number, at: number, dur = ROLL) =>
  interpolate(frame, [at - dur, at], [0, 1], { easing: easeInOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// A short overshoot right after the number lands: 1 → 1.12 → 1.
const pop = (frame: number, at: number) => {
  const t = frame - at;
  if (t < 0 || t > 8) return 1;
  return 1 + 0.12 * Math.sin((t / 8) * Math.PI) * (1 - t / 10);
};

// ---- Text on a flat card, drawn once per string to a canvas and cached ----

const cache = new Map<string, THREE.CanvasTexture>();
const FONT = '"Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif';

const textTexture = (text: string, color: string, aspect: number, weight: number) => {
  const key = `${text}|${color}|${aspect}|${weight}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const h = 256;
  const w = Math.round(h * aspect);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let px = h * 0.86;
  ctx.font = `${weight} ${px}px ${FONT}`;
  // Shrink long strings to fit the card instead of clipping them.
  const fit = ctx.measureText(text).width;
  if (fit > w * 0.94) {
    px *= (w * 0.94) / fit;
    ctx.font = `${weight} ${px}px ${FONT}`;
  }
  ctx.fillText(text, w / 2, h * 0.54);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
};

export const Label: React.FC<{ text: string; w: number; h: number; color?: string; position?: V3; rotation?: V3; weight?: number }> = ({
  text,
  w,
  h,
  color = INK,
  position,
  rotation,
  weight = 900,
}) => (
  <mesh position={position} rotation={rotation}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={textTexture(text, color, w / h, weight)} transparent depthWrite={false} toneMapped={false} />
  </mesh>
);

// ---- Seven-segment digits for the LED counter (no font needed) ----

const SEGS: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg",
  "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "",
};

const ledTexture = (text: string, lit: string) => {
  const key = `led|${text}|${lit}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const dw = 120;
  const dh = 220;
  const gap = 26;
  const canvas = document.createElement("canvas");
  canvas.width = text.length * (dw + gap) + gap;
  canvas.height = dh + 2 * gap;
  const ctx = canvas.getContext("2d")!;
  const t = 22; // segment thickness
  [...text].forEach((ch, i) => {
    const x = gap + i * (dw + gap);
    const y = gap;
    const on = SEGS[ch] ?? "";
    const seg: Record<string, [number, number, number, number]> = {
      a: [x + t, y, dw - 2 * t, t],
      b: [x + dw - t, y + t, t, dh / 2 - 1.5 * t],
      c: [x + dw - t, y + dh / 2 + t / 2, t, dh / 2 - 1.5 * t],
      d: [x + t, y + dh - t, dw - 2 * t, t],
      e: [x, y + dh / 2 + t / 2, t, dh / 2 - 1.5 * t],
      f: [x, y + t, t, dh / 2 - 1.5 * t],
      g: [x + t, y + dh / 2 - t / 2, dw - 2 * t, t],
    };
    for (const [name, [sx, sy, sw, sh]] of Object.entries(seg)) {
      // Unlit segments stay faintly visible, like a real display.
      ctx.fillStyle = on.includes(name) ? lit : "rgba(255,255,255,0.07)";
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, t / 2);
      ctx.fill();
    }
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
};

// ---- LED counter: a boxy display whose digits count up to the value ----

export const LedCounter: React.FC<Common & { value: number; from?: number; digits?: number; color?: string; caption?: string }> = ({
  at,
  value,
  from = 0,
  digits = String(Math.round(value)).length,
  color = CLOTH.red,
  caption,
  position,
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const n = Math.round(from + (value - from) * rollIn(frame, at));
  const text = String(n).padStart(digits, " ");
  const w = 0.36 * digits + 0.2;
  const s = scale * pop(frame, at);
  const tex = ledTexture(text, color);
  return (
    <group position={position} rotation={rotation} scale={s}>
      <Block size={[w + 0.16, 0.66, 0.24]} color={DARK} position={[0, 0.33, 0]} />
      <Block size={[w, 0.5, 0.02]} color="#11131a" position={[0, 0.33, 0.12]} ink={0} />
      <mesh position={[0, 0.33, 0.135]}>
        <planeGeometry args={[w - 0.04, 0.46]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      {/* Two little feet and a caption plate */}
      <Block size={[0.1, 0.06, 0.18]} color={DARK} position={[-w / 2 + 0.05, -0.03, 0]} />
      <Block size={[0.1, 0.06, 0.18]} color={DARK} position={[w / 2 - 0.05, -0.03, 0]} />
      {caption && (
        <group position={[0, 0.78, 0]}>
          <Block size={[w * 0.8, 0.18, 0.04]} color={CLOTH.amber} />
          <Label text={caption} w={w * 0.75} h={0.15} position={[0, 0, 0.025]} />
        </group>
      )}
    </group>
  );
};

// ---- Gauge: a half-dial whose needle swings from the left stop to value/max ----

const gaugeTexture = (bands: string[]) => {
  const key = `gauge|${bands.join()}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const S = 512;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  const c = S / 2;
  ctx.fillStyle = "#fbf7ee";
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();
  // Coloured bands round the top half, left (low) to right (high).
  bands.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.arc(c, c, c * 0.78, Math.PI + (i / bands.length) * Math.PI, Math.PI + ((i + 1) / bands.length) * Math.PI);
    ctx.stroke();
  });
  ctx.strokeStyle = INK;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.lineWidth = i % 5 === 0 ? 10 : 5;
    const r0 = i % 5 === 0 ? 0.52 : 0.58;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * c * r0, c + Math.sin(a) * c * r0);
    ctx.lineTo(c + Math.cos(a) * c * 0.66, c + Math.sin(a) * c * 0.66);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
};

export const Gauge: React.FC<Common & { value: number; max?: number; from?: number; unit?: string; bands?: string[] }> = ({
  at,
  value,
  max = 100,
  from = 0,
  unit = "",
  bands = [CLOTH.green, CLOTH.amber, CLOTH.red],
  position,
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const t = rollIn(frame, at);
  const v = from + (value - from) * t;
  // Needle overshoots a touch on landing, then settles: it reads as a real spring-loaded dial.
  const wobble = frame >= at && frame < at + 10 ? Math.sin((frame - at) * 1.3) * 0.06 * (1 - (frame - at) / 10) : 0;
  const angle = Math.PI / 2 - Math.min(Math.max(v / max, 0), 1) * Math.PI - wobble;
  const R = 0.62;
  return (
    <group position={position} rotation={rotation} scale={scale * pop(frame, at)}>
      {/* Body: a round dial on a short stand */}
      <Cyl r={R + 0.08} h={0.14} color={DARK} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.85, 0]} seg={40} />
      <mesh position={[0, 0.85, 0.075]}>
        <circleGeometry args={[R, 48]} />
        <meshBasicMaterial map={gaugeTexture(bands)} toneMapped={false} />
      </mesh>
      {/* Needle pivots at the dial centre */}
      <group position={[0, 0.85, 0.1]} rotation={[0, 0, angle]}>
        <Block size={[0.035, R * 0.75, 0.02]} color={CLOTH.red} position={[0, R * 0.36, 0]} ink={0.01} />
      </group>
      <Ball r={0.06} color={DARK} position={[0, 0.85, 0.11]} ink={0.01} />
      <Label text={`${Math.round(v)}${unit}`} w={0.7} h={0.24} position={[0, 0.58, 0.08]} />
      <Block size={[0.14, 0.2, 0.1]} color={DARK} position={[0, 0.1, 0]} />
      <Block size={[0.6, 0.06, 0.3]} color={DARK} position={[0, 0.03, 0]} />
    </group>
  );
};

// ---- Calendar: a tear-off desk pad. Pages fly off one by one until the day number lands ----

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const Calendar: React.FC<Common & { value: number; from?: number; month?: number; unit?: string }> = ({
  at,
  value,
  from = Math.max(1, value - 5),
  month,
  unit,
  position,
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const steps = Math.max(0, value - from);
  const t = rollIn(frame, at);
  const shown = Math.min(value, from + Math.floor(t * steps + 1e-6));
  // The page being torn off: progress 0..1 through the current step.
  const tearing = t < 1 && steps > 0 ? (t * steps) % 1 : 0;
  const top = unit ?? (month !== undefined ? MONTHS[(month - 1 + 12) % 12] : "DAY");
  const W = 0.8;
  const H = 0.9;
  const Page: React.FC<{ n: number; z: number }> = ({ n, z }) => (
    <group position={[0, 0, z]}>
      <Block size={[W, H, 0.02]} color="#ffffff" ink={0.012} />
      <Block size={[W, 0.24, 0.025]} color={CLOTH.red} position={[0, H / 2 - 0.12, 0.002]} ink={0} />
      <Label text={top} w={W * 0.8} h={0.17} color="#ffffff" position={[0, H / 2 - 0.12, 0.02]} />
      <Label text={String(n)} w={W * 0.9} h={0.5} position={[0, -0.1, 0.015]} />
    </group>
  );
  return (
    <group position={position} rotation={rotation} scale={scale * pop(frame, at)}>
      <group position={[0, 0.6, 0]} rotation={[-0.12, 0, 0]}>
        {/* Stand behind the pad */}
        <Block size={[W + 0.1, H + 0.1, 0.12]} color={DARK} position={[0, -0.02, -0.08]} />
        <Page n={tearing > 0 ? shown + 1 : shown} z={0} />
        {tearing > 0 && (
          // The old page lifts from its top edge, swings up and away, and fades out of the way.
          <group position={[0, H / 2, 0.03 + tearing * 0.3]} rotation={[-tearing * 1.9, 0, tearing * 0.5]}>
            <group position={[tearing * 0.4, -H / 2 + tearing * 0.3, 0]}>
              <Page n={shown} z={0} />
            </group>
          </group>
        )}
        {/* Binder rings */}
        {[-0.22, 0.22].map((x) => (
          <Cyl key={x} r={0.035} h={0.12} color={CLOTH.grey} position={[x, H / 2, 0.02]} rotation={[Math.PI / 2, 0, 0]} ink={0.008} />
        ))}
      </group>
    </group>
  );
};

// ---- Clock: hands sweep forward from one time to another (for "3 hours", "at 7 o'clock") ----

const clockTexture = () => {
  const key = "clock";
  const hit = cache.get(key);
  if (hit) return hit;
  const S = 512;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  const c = S / 2;
  ctx.fillStyle = "#fbf7ee";
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 64px ${FONT}`;
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    if (h % 3 === 0) ctx.fillText(String(h), c + Math.cos(a) * c * 0.76, c + Math.sin(a) * c * 0.76 + 4);
    else {
      ctx.beginPath();
      ctx.arc(c + Math.cos(a) * c * 0.78, c + Math.sin(a) * c * 0.78, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
};

// Times are in hours on a 12-hour face: 3.5 = half past three. `to` may pass 12 (14 = 2 o'clock, a lap later).
export const Clock: React.FC<Common & { to: number; from?: number; color?: string; dur?: number }> = ({
  at,
  to,
  from = 12,
  color = CLOTH.blue,
  dur = 20,
  position,
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const hours = from + (to - from) * rollIn(frame, at, dur);
  const hourA = -(hours / 12) * Math.PI * 2;
  const minA = -(hours % 1) * Math.PI * 2 - Math.floor(hours - from) * Math.PI * 2;
  const R = 0.5;
  return (
    <group position={position} rotation={rotation} scale={scale * pop(frame, at)}>
      <group position={[0, 0.85, 0]}>
        {/* Alarm-clock body: rim, bells and feet */}
        <Cyl r={R + 0.08} h={0.22} color={color} rotation={[Math.PI / 2, 0, 0]} seg={40} />
        <mesh position={[0, 0, 0.115]}>
          <circleGeometry args={[R, 48]} />
          <meshBasicMaterial map={clockTexture()} toneMapped={false} />
        </mesh>
        {[-1, 1].map((sx) => (
          <Ball key={sx} r={0.15} color={CLOTH.amber} position={[sx * 0.4, 0.5, -0.02]} scale={[1, 0.7, 1]} />
        ))}
        <Block size={[0.06, 0.12, 0.06]} color={DARK} position={[0, 0.62, -0.02]} />
        {[-1, 1].map((sx) => (
          <Block key={sx} size={[0.06, 0.24, 0.06]} color={DARK} position={[sx * 0.33, -0.6, 0]} rotation={[0, 0, sx * 0.5]} />
        ))}
        {/* Hands */}
        <group position={[0, 0, 0.13]} rotation={[0, 0, hourA]}>
          <Block size={[0.05, R * 0.5, 0.015]} color={INK} position={[0, R * 0.22, 0]} ink={0} />
        </group>
        <group position={[0, 0, 0.14]} rotation={[0, 0, minA]}>
          <Block size={[0.03, R * 0.78, 0.015]} color={CLOTH.red} position={[0, R * 0.36, 0]} ink={0} />
        </group>
        <Ball r={0.04} color={INK} position={[0, 0, 0.15]} ink={0} />
      </group>
    </group>
  );
};

// ---- Stacked bars: a little chart whose bars grow one after another, the last one landing on `at` ----

export const StackedBars: React.FC<Common & { values: number[]; colors?: string[]; unit?: string; maxHeight?: number }> = ({
  at,
  values,
  colors = [CLOTH.violet, CLOTH.teal, CLOTH.amber, CLOTH.green, CLOTH.blue, CLOTH.red],
  unit = "",
  maxHeight = 1.3,
  position,
  rotation,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const top = Math.max(...values);
  const bw = 0.28;
  const gap = 0.12;
  const total = values.length * bw + (values.length - 1) * gap;
  const stagger = 5;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Base plate */}
      <Block size={[total + 0.3, 0.06, 0.45]} color={DARK} position={[0, 0.03, 0]} />
      {values.map((v, i) => {
        const last = i === values.length - 1;
        const end = at - (values.length - 1 - i) * stagger;
        const g = interpolate(frame, [end - 10, end], [0, 1], { easing: easeOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const h = Math.max(0.02, (v / top) * maxHeight * g);
        const x = -total / 2 + bw / 2 + i * (bw + gap);
        const s = last ? pop(frame, at) : 1;
        return (
          <group key={i} position={[x, 0.06, 0]} scale={[s, 1, s]}>
            <Block size={[bw, h, bw]} color={colors[i % colors.length]} position={[0, h / 2, 0]} />
            {g > 0.6 && <Label text={`${Math.round(v * g)}${unit}`} w={0.5} h={0.16} position={[0, h + 0.12, 0.05]} />}
          </group>
        );
      })}
    </group>
  );
};
