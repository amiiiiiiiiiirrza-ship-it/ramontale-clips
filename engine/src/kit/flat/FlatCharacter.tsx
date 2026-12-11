import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";

// A flat 2D cartoon person (pill head, thin limbs, bold black outlines, dot eyes) drawn on a
// canvas and shown on a camera-facing card standing in the 3D set — the look of pro explainer
// shorts. It casts a real shadow (alpha-cut silhouette) and sits on a soft contact shadow.
//
// Rules that keep it from looking cheap:
//  - It NEVER hops or bounces. The feet stay on `position` for the whole shot (a fixed mark).
//    Changes of pose snap over `snap` frames with an ease-in-out — no overshoot, no squash.
//  - Use the SAME mark for a character in every shot of a scene (continuity), and keep the camera
//    on one side of the line between the characters.
//  - Size is real: kid ≈ 1.3 m, adult ≈ 1.75 m. Build props at real size around them.
//
// <FlatPerson who="kid" position={[0.9,0,0.2]} facing="left"
//   poses={[{ at: 30, pose: "point" }]} faces={[{ at: 60, face: "wow" }]} talk={[[60, 100]]} />

export type PoseName = "idle" | "point" | "pointUp" | "wave" | "think" | "armsUp" | "shrug" | "hips" | "present" | "reach" | "scared" | "cheer";
export type FaceName = "neutral" | "smile" | "happy" | "wow" | "thinking" | "worried" | "proud";

// Arm angles in degrees: 0 = hanging down, 90 = straight forward (toward where they face),
// 180 = straight up, negatives swing back. `fl`/`bl` = front/back upper arm, `fe`/`be` = elbow bend.
type Pose = { fl: number; fe: number; bl: number; be: number; lean: number; head: number; step: number };
const P = (fl: number, fe: number, bl: number, be: number, lean = 0, head = 0, step = 0): Pose => ({ fl, fe, bl, be, lean, head, step });
export const POSES: Record<PoseName, Pose> = {
  idle: P(8, 10, -6, 8),
  point: P(98, 4, -10, 12, 3, 4),
  pointUp: P(145, 0, -8, 12, -2, -8),
  wave: P(150, 35, -6, 8, 0, 3),
  think: P(25, 135, 22, 95, 0, 8),
  armsUp: P(160, 10, 165, 10, -3, -6),
  shrug: P(35, -95, 25, -95, 0, 6),
  hips: P(30, -120, -30, 120, 0, 0),
  present: P(70, 20, 30, 20, 0, -2),
  reach: P(80, 10, 60, 15, 8, 0, 1),
  scared: P(55, 110, 50, 110, -6, -4),
  cheer: P(155, 20, 20, 120, -2, -6),
};

export type Look = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes: string;
  height: number; // metres
  hat?: string; // hard hat colour
  shorts?: boolean;
  hairStyle?: "tuft" | "short" | "bun";
};
export const LOOKS: Record<string, Look> = {
  kid: { skin: "#f1c19a", hair: "#3b2416", shirt: "#f08a24", pants: "#2e5ea8", shoes: "#2b2b30", height: 1.3, shorts: true, hairStyle: "tuft" },
  girl: { skin: "#d9a07a", hair: "#1f1410", shirt: "#e8496b", pants: "#3a3f8f", shoes: "#2b2b30", height: 1.28, hairStyle: "bun" },
  engineer: { skin: "#c98b62", hair: "#1e1611", shirt: "#3d7fc4", pants: "#27466e", shoes: "#3a2a1e", height: 1.78, hat: "#f6c21c", hairStyle: "short" },
};

const INK = "#141218";
const CW = 768, CH = 1536; // canvas px
const W = 1.0, H = 2.0; // card size in metres at height 2.0 m (scaled by look.height / 1.3)
const PX = CW / W; // px per metre
const FOOT = CH - 40; // y px of the soles

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (o[k] = a[k] + (b[k] - a[k]) * t));
  return o;
};

type Key<T> = { at: number; pose?: T; face?: T };
const at = <T,>(keys: { at: number; v: T }[], start: T, frame: number) => {
  let cur = start;
  for (const k of keys) if (frame >= k.at) cur = k.v;
  return cur;
};

const deg = (d: number) => (d * Math.PI) / 180;

// Draw a limb as a thick outlined stroke through points.
const limb = (g: CanvasRenderingContext2D, pts: [number, number][], color: string, w: number) => {
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const [c, lw] of [[INK, w + 14], [color, w]] as [string, number][]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => g.lineTo(...p));
    g.stroke();
  }
};
const blob = (g: CanvasRenderingContext2D, path: () => void, fill: string, ink = 7) => {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = ink * 2;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();
};
const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

// Draws the whole person facing +x (right). Units: px, origin at the feet, y down.
const drawPerson = (g: CanvasRenderingContext2D, L: Look, p: Pose, face: FaceName, blink: boolean, mouthOpen: number, breathe: number) => {
  const s = PX * (L.height / 1.3) * 1.3 / 1.3; // px per metre of this person (card is scaled in 3D instead)
  void s;
  // Proportions in px for a 1.3 m kid on the 2 m card; adults get the same drawing on a bigger card
  // but a smaller head ratio.
  const adult = L.height > 1.5;
  const headH = adult ? 250 : 300, headW = adult ? 200 : 236;
  const hipY = -(adult ? 470 : 380);
  const shY = hipY - (adult ? 300 : 230) * breathe;
  const legLen = -hipY;
  const lean = deg(p.lean);
  g.save();
  g.translate(CW / 2, FOOT);

  // Legs (back then front), slight stance; `step` puts one foot forward.
  const legW = adult ? 34 : 30;
  const hipBX = -22, hipFX = 26;
  const footB: [number, number] = [hipBX - 6, -12], footF: [number, number] = [hipFX + 8 + p.step * 60, -12];
  const pants = L.pants;
  limb(g, [[hipBX, hipY + 20], [footB[0], -legLen * 0.48], footB], L.shorts ? L.skin : pants, legW);
  limb(g, [[hipFX, hipY + 20], [footF[0] - 4, -legLen * 0.48], footF], L.shorts ? L.skin : pants, legW);
  // Shoes
  for (const [fx, fy] of [footB, footF]) blob(g, () => g.ellipse(fx + 18, fy + 2, 44, 24, 0, 0, Math.PI * 2), L.shoes, 6);
  if (L.shorts) {
    blob(g, () => rrect(g, hipBX - 30, hipY - 10, 64, 120, 18), pants, 6);
    blob(g, () => rrect(g, hipFX - 34, hipY - 10, 66, 120, 18), pants, 6);
  }

  // Upper body leans from the hips.
  g.save();
  g.translate(0, hipY);
  g.rotate(lean);
  const sh = shY - hipY;
  const shB: [number, number] = [-48, sh + 26], shF: [number, number] = [52, sh + 26];
  const upper = adult ? 150 : 118, fore = adult ? 135 : 108, armW = adult ? 28 : 24;
  const arm = (o: [number, number], a: number, e: number, color: string) => {
    const a1 = deg(a), a2 = deg(a + e);
    const el: [number, number] = [o[0] + Math.sin(a1) * upper, o[1] + Math.cos(a1) * upper];
    const hd: [number, number] = [el[0] + Math.sin(a2) * fore, el[1] + Math.cos(a2) * fore];
    limb(g, [o, el], color, armW + 10);
    limb(g, [el, hd], L.skin, armW);
    blob(g, () => g.arc(hd[0], hd[1], armW * 0.85, 0, Math.PI * 2), L.skin, 6);
  };
  // Back arm behind the body
  arm(shB, p.bl, p.be, new THREE.Color(L.shirt).multiplyScalar(0.82).getStyle());
  // Torso: rounded trapezoid shirt
  const tw = adult ? 170 : 150;
  blob(g, () => {
    g.moveTo(-tw / 2 + 6, sh + 20);
    g.quadraticCurveTo(-tw / 2 - 8, sh, -tw / 2 + 24, sh);
    g.lineTo(tw / 2 - 24, sh);
    g.quadraticCurveTo(tw / 2 + 8, sh, tw / 2 - 2, sh + 20);
    g.lineTo(tw / 2 - 4, 30);
    g.quadraticCurveTo(tw / 2 - 4, 46, tw / 2 - 20, 46);
    g.lineTo(-tw / 2 + 20, 46);
    g.quadraticCurveTo(-tw / 2 + 4, 46, -tw / 2 + 4, 30);
    g.closePath();
  }, L.shirt);
  // Shirt details: shading on the back half, collar
  g.save();
  g.beginPath();
  g.rect(-tw / 2, sh, tw * 0.28, -sh + 46);
  g.fillStyle = "rgba(0,0,0,0.12)";
  g.fill();
  g.restore();
  if (adult) {
    // overall straps / bib
    blob(g, () => rrect(g, -tw / 2 + 22, sh + 90, tw - 44, -sh - 40, 14), L.pants, 5);
    blob(g, () => g.arc(-30, sh + 100, 9, 0, Math.PI * 2), "#d9d2c0", 3);
    blob(g, () => g.arc(34, sh + 100, 9, 0, Math.PI * 2), "#d9d2c0", 3);
  }

  // Head
  g.save();
  g.translate(8, sh - 6);
  g.rotate(deg(p.head));
  const hy = -headH + 18;
  // neck
  blob(g, () => rrect(g, -18, -30, 40, 44, 12), L.skin, 6);
  // ear (back side)
  blob(g, () => g.ellipse(-headW / 2 + 22, hy + headH * 0.55, 24, 30, 0, 0, Math.PI * 2), L.skin, 6);
  // pill head
  blob(g, () => rrect(g, -headW / 2, hy, headW, headH, headW / 2), L.skin, 8);
  // hair
  g.save();
  g.beginPath();
  rrect(g, -headW / 2, hy, headW, headH, headW / 2);
  g.clip();
  g.fillStyle = L.hair;
  g.beginPath();
  if (L.hairStyle === "short") {
    g.rect(-headW, hy - 10, headW * 2, headH * 0.22);
    g.rect(-headW, hy, headW * 0.42, headH * 0.5);
  } else {
    g.moveTo(-headW, hy - 10);
    g.lineTo(headW, hy - 10);
    g.lineTo(headW, hy + headH * 0.22);
    g.quadraticCurveTo(headW * 0.1, hy + headH * 0.34, -headW * 0.1, hy + headH * 0.26);
    g.lineTo(-headW * 0.25, hy + headH * 0.55);
    g.lineTo(-headW, hy + headH * 0.6);
    g.closePath();
  }
  g.fill();
  g.restore();
  // re-ink the head outline over the hair
  g.beginPath();
  rrect(g, -headW / 2, hy, headW, headH, headW / 2);
  g.lineWidth = 16;
  g.strokeStyle = INK;
  g.stroke();
  if (L.hairStyle === "tuft") blob(g, () => { g.moveTo(-10, hy + 6); g.quadraticCurveTo(10, hy - 46, 46, hy - 30); g.quadraticCurveTo(26, hy - 10, 30, hy + 8); g.closePath(); }, L.hair, 6);
  if (L.hairStyle === "bun") blob(g, () => g.arc(-headW * 0.32, hy + 8, 44, 0, Math.PI * 2), L.hair, 6);
  if (L.hat) {
    blob(g, () => { g.moveTo(-headW / 2 - 6, hy + 70); g.quadraticCurveTo(-headW / 2, hy - 48, 10, hy - 50); g.quadraticCurveTo(headW / 2 + 10, hy - 48, headW / 2 + 8, hy + 70); g.closePath(); }, L.hat, 8);
    blob(g, () => rrect(g, -headW / 2 - 18, hy + 58, headW + 70, 24, 12), L.hat, 7);
  }

  // Face sits on the facing side (3/4 view)
  const fx = headW * 0.16, ey = hy + headH * 0.5;
  const eyeR = face === "wow" ? 17 : 14;
  const eyes: [number, number][] = [[fx - 22, ey], [fx + 52, ey]];
  // brows
  g.strokeStyle = INK;
  g.lineCap = "round";
  g.lineWidth = 9;
  const browUp = face === "wow" ? -16 : face === "worried" ? -6 : face === "thinking" ? -4 : 0;
  const browTilt = face === "worried" ? -10 : face === "proud" ? 6 : 0;
  eyes.forEach(([x, y], i) => {
    g.beginPath();
    const t = face === "thinking" && i === 1 ? -12 : 0;
    g.moveTo(x - 18, y - 44 + browUp + (i ? browTilt : -browTilt) + t);
    g.lineTo(x + 18, y - 44 + browUp - (i ? browTilt : -browTilt) + t);
    g.stroke();
  });
  // eyes
  eyes.forEach(([x, y]) => {
    if (blink || face === "happy" || face === "proud") {
      g.beginPath();
      g.lineWidth = 9;
      if (blink) { g.moveTo(x - 14, y); g.lineTo(x + 14, y); }
      else g.arc(x, y + 6, 14, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    } else {
      g.beginPath();
      g.fillStyle = INK;
      g.ellipse(x, y, eyeR * 0.85, eyeR * 1.15, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.fillStyle = "#fff";
      g.arc(x + 4, y - 6, eyeR * 0.32, 0, Math.PI * 2);
      g.fill();
    }
  });
  // cheeks
  g.fillStyle = "rgba(235,110,100,0.35)";
  g.beginPath();
  g.ellipse(fx + 86, ey + 44, 20, 12, 0, 0, Math.PI * 2);
  g.fill();
  // nose: a small bump on the facing edge
  g.beginPath();
  g.lineWidth = 8;
  g.moveTo(fx + 92, ey + 4);
  g.quadraticCurveTo(fx + 112, ey + 26, fx + 88, ey + 32);
  g.stroke();
  // mouth
  const mx = fx + 34, my = ey + 66;
  g.lineWidth = 9;
  const open = Math.max(mouthOpen, face === "wow" ? 1 : face === "happy" ? 0.7 : 0);
  if (open > 0.05) {
    const mh = 10 + 30 * open, mw = face === "wow" ? 22 : 40;
    blob(g, () => {
      if (face === "wow") g.ellipse(mx, my + 4, mw, mh * 0.8, 0, 0, Math.PI * 2);
      else { g.moveTo(mx - mw, my - 4); g.quadraticCurveTo(mx, my - 4 + mh * 0.2, mx + mw, my - 4); g.quadraticCurveTo(mx + mw * 0.6, my + mh, mx, my + mh); g.quadraticCurveTo(mx - mw * 0.6, my + mh, mx - mw, my - 4); }
    }, "#7a1f2b", 4);
  } else {
    g.beginPath();
    if (face === "worried") { g.moveTo(mx - 22, my + 8); g.quadraticCurveTo(mx, my - 8, mx + 22, my + 8); }
    else if (face === "thinking" || face === "neutral") { g.moveTo(mx - 18, my); g.lineTo(mx + 20, my - 4); }
    else { g.moveTo(mx - 28, my - 4); g.quadraticCurveTo(mx, my + 22, mx + 28, my - 4); }
    g.stroke();
  }
  g.restore(); // head

  // Front arm over the body
  arm(shF, p.fl, p.fe, L.shirt);
  g.restore(); // upper body
  g.restore();
};

export type FlatPersonProps = {
  who?: keyof typeof LOOKS | Look;
  position: [number, number, number];
  facing?: "left" | "right";
  startPose?: PoseName;
  poses?: { at: number; pose: PoseName }[];
  startFace?: FaceName;
  faces?: { at: number; face: FaceName }[];
  talk?: [number, number][]; // frame ranges where the mouth moves
  lookAt?: "camera" | [number, number, number]; // what the card turns toward (default: camera)
  snap?: number; // frames a pose change takes
  tint?: string; // multiply colour to sit the flat character into the scene's light
  shadow?: number; // contact shadow strength
  seed?: number;
};

export const FlatPerson: React.FC<FlatPersonProps> = ({ who = "kid", position, facing = "right", startPose = "idle", poses = [], startFace = "smile", faces = [], talk = [], snap = 7, tint = "#ffffff", shadow = 0.55, seed = 1 }) => {
  const frame = useCurrentFrame();
  const L = typeof who === "string" ? LOOKS[who] : who;
  const { canvas, texture, depthMat } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = CW;
    c.height = CH;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    return { canvas: c, texture: t, depthMat: d };
  }, []);

  // Pose: hold the last key, blend from the previous one over `snap` frames (no overshoot).
  const keys = poses.slice().sort((a, b) => a.at - b.at);
  let prev: Pose = POSES[startPose], cur: Pose = POSES[startPose], t0 = -999;
  for (const k of keys) if (frame >= k.at) { prev = cur; cur = POSES[k.pose]; t0 = k.at; }
  const pose = lerpPose(prev, cur, ease(Math.min(1, Math.max(0, (frame - t0) / snap))));
  // Gentle life: a breath and tiny arm sway — never moves the feet.
  const breathe = 1 + 0.008 * Math.sin((frame + seed * 13) / 22);
  pose.fl += 1.2 * Math.sin((frame + seed * 7) / 26);
  pose.bl += 1.2 * Math.sin((frame + seed * 5) / 31);
  pose.head += 0.8 * Math.sin((frame + seed * 3) / 37);
  const face = at(faces.map((f) => ({ at: f.at, v: f.face })), startFace, frame);
  const bl = (frame + seed * 41) % 97;
  const blink = bl < 3;
  const talking = talk.some(([a, b]) => frame >= a && frame < b);
  const mouthOpen = talking ? 0.35 + 0.45 * Math.abs(Math.sin(frame * 0.9 + seed)) * (Math.floor(frame / 3) % 4 === 3 ? 0.2 : 1) : 0;

  useLayoutEffect(() => {
    const g = canvas.getContext("2d")!;
    g.clearRect(0, 0, CW, CH);
    g.save();
    if (facing === "left") {
      g.translate(CW, 0);
      g.scale(-1, 1);
    }
    drawPerson(g, L, pose, face, blink, mouthOpen, breathe);
    g.restore();
    texture.needsUpdate = true;
  });

  // Card size: the drawing is laid out for a 2 m card; adults are drawn on the same card and the
  // whole card is scaled so the feet stay exactly at `position`.
  const k = L.height > 1.5 ? L.height / 1.62 : L.height / 1.3 * 1.0;
  const cardH = H * k, cardW = W * k;
  const footOff = ((CH - FOOT) / CH) * cardH;
  const card = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = card.current;
    if (!m) return;
    const cam = state.camera.position;
    m.rotation.set(0, Math.atan2(cam.x - position[0], cam.z - position[2]), 0);
  });

  return (
    <group position={position}>
      <mesh ref={card} position={[0, cardH / 2 - footOff, 0]} castShadow userData={{ castShadow: true, depthMat }} customDepthMaterial={depthMat}>
        <planeGeometry args={[cardW, cardH]} />
        <meshBasicMaterial map={texture} alphaTest={0.5} side={THREE.DoubleSide} color={tint} />
      </mesh>
      <ContactShadow radius={0.32 * k} strength={shadow} />
    </group>
  );
};

// Soft dark disc on the floor under feet / prop bases. Grounds anything.
export const ContactShadow: React.FC<{ radius?: number; strength?: number; position?: [number, number, number]; stretch?: number }> = ({ radius = 0.4, strength = 0.5, position = [0, 0.004, 0], stretch = 1 }) => {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,1)");
    grd.addColorStop(0.45, "rgba(0,0,0,0.6)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[stretch, 1, 1]} renderOrder={1}>
      <planeGeometry args={[radius * 2, radius * 2 * 0.7]} />
      <meshBasicMaterial map={map} transparent opacity={strength} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};
