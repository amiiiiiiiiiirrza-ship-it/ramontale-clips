import * as THREE from "three";
import { useMemo } from "react";
import { INK } from "./theme";

// A face is drawn in 2D and wrapped onto the front of the head, like a sticker.
// Faces SWAP (never morph): see faceAt() in timeline.ts for the blink between them.

export type Eyes = "open" | "wide" | "happy" | "half" | "closed" | "angry" | "sad" | "dizzy" | "star" | "x" | "side";
export type Mouth = "smile" | "grin" | "o" | "flat" | "frown" | "wavy" | "smirk" | "shout" | "teeth" | "small";
export type Extra = "sweat" | "tear" | "vein" | "blush";

export type Expression = {
  eyes: Eyes;
  mouth: Mouth;
  brows?: "none" | "up" | "down" | "worried" | "flat" | "raised1";
  look?: [number, number]; // pupil offset, -1..1
  extras?: Extra[];
};

export const FACES = {
  neutral: { eyes: "open", mouth: "small", brows: "flat" },
  happy: { eyes: "happy", mouth: "grin", brows: "up" },
  smile: { eyes: "open", mouth: "smile", brows: "flat" },
  smug: { eyes: "half", mouth: "smirk", brows: "raised1" },
  shocked: { eyes: "wide", mouth: "o", brows: "up" },
  panic: { eyes: "wide", mouth: "shout", brows: "worried", extras: ["sweat"] },
  scared: { eyes: "wide", mouth: "wavy", brows: "worried", extras: ["sweat"] },
  confused: { eyes: "open", mouth: "wavy", brows: "raised1", look: [0.4, 0.3] },
  thinking: { eyes: "side", mouth: "flat", brows: "raised1", look: [0.6, 0.6] },
  dizzy: { eyes: "dizzy", mouth: "wavy", brows: "none" },
  starstruck: { eyes: "star", mouth: "grin", brows: "up" },
  sad: { eyes: "sad", mouth: "frown", brows: "worried" },
  crying: { eyes: "sad", mouth: "frown", brows: "worried", extras: ["tear"] },
  angry: { eyes: "angry", mouth: "teeth", brows: "down", extras: ["vein"] },
  annoyed: { eyes: "half", mouth: "flat", brows: "down" },
  proud: { eyes: "happy", mouth: "smile", brows: "up", extras: ["blush"] },
  embarrassed: { eyes: "happy", mouth: "wavy", brows: "worried", extras: ["blush", "sweat"] },
  sleepy: { eyes: "half", mouth: "small", brows: "flat" },
  knockedOut: { eyes: "x", mouth: "o", brows: "none" },
  determined: { eyes: "open", mouth: "flat", brows: "down" },
} satisfies Record<string, Expression>;

export type FaceName = keyof typeof FACES;

const S = 512;

const drawFace = (ctx: CanvasRenderingContext2D, e: Expression, blink: number) => {
  ctx.clearRect(0, 0, S, S);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const [lx, ly] = e.look ?? [0, 0];
  const eyeY = 230;
  const eyeX = [176, 336];
  const eyes: Eyes = blink >= 1 ? "closed" : blink > 0 ? "half" : e.eyes;

  eyeX.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
    ctx.lineWidth = 14;
    ctx.beginPath();
    switch (eyes) {
      case "open":
      case "side":
        ctx.ellipse(x + lx * 12, eyeY + ly * 10, 26, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "wide":
        ctx.fillStyle = "#ffffff";
        ctx.ellipse(x, eyeY, 44, 52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(x + lx * 14, eyeY + ly * 14, 13, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "happy":
        ctx.arc(x, eyeY + 14, 30, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        break;
      case "half":
        ctx.ellipse(x, eyeY + 10, 28, 16, 0, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 34, eyeY + 8);
        ctx.lineTo(x + 34, eyeY + 8);
        ctx.stroke();
        break;
      case "closed":
        ctx.arc(x, eyeY - 6, 30, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        break;
      case "angry":
        ctx.moveTo(x - 30, eyeY - 16 + (side < 0 ? -10 : 10));
        ctx.lineTo(x + 30, eyeY - 16 + (side < 0 ? 10 : -10));
        ctx.lineTo(x + 18 * side, eyeY + 26);
        ctx.lineTo(x - 18 * side, eyeY + 26);
        ctx.closePath();
        ctx.fill();
        break;
      case "sad":
        ctx.ellipse(x, eyeY + 8, 24, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x + 8, eyeY - 2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK;
        break;
      case "dizzy": {
        ctx.lineWidth = 9;
        for (let a = 0; a < Math.PI * 5; a += 0.15) {
          const r = 3 + a * 2.6;
          const px = x + Math.cos(a * side) * r;
          const py = eyeY + Math.sin(a * side) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        break;
      }
      case "star": {
        ctx.fillStyle = "#f4c430";
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? 46 : 20;
          const a = -Math.PI / 2 + (k * Math.PI) / 5;
          const px = x + Math.cos(a) * r;
          const py = eyeY + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.fillStyle = INK;
        break;
      }
      case "x":
        ctx.moveTo(x - 26, eyeY - 26);
        ctx.lineTo(x + 26, eyeY + 26);
        ctx.moveTo(x + 26, eyeY - 26);
        ctx.lineTo(x - 26, eyeY + 26);
        ctx.stroke();
        break;
    }

    // Brows
    const b = e.brows ?? "flat";
    if (b !== "none") {
      ctx.lineWidth = 13;
      ctx.beginPath();
      const by = eyeY - 70;
      const tilt =
        b === "down" ? 16 : b === "worried" ? -16 : b === "raised1" && i === 1 ? 0 : 0;
      const lift = b === "up" ? -16 : b === "raised1" && i === 1 ? -22 : 0;
      ctx.moveTo(x - 32, by + lift - tilt * side * -1);
      ctx.lineTo(x + 32, by + lift + tilt * side * -1);
      ctx.stroke();
    }
  });

  // Mouth
  const mx = 256;
  const my = 360;
  ctx.lineWidth = 14;
  ctx.beginPath();
  switch (e.mouth) {
    case "smile":
      ctx.arc(mx, my - 30, 50, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
      break;
    case "grin":
      ctx.moveTo(mx - 62, my - 10);
      ctx.quadraticCurveTo(mx, my + 80, mx + 62, my - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#e86a6a";
      ctx.beginPath();
      ctx.ellipse(mx, my + 22, 26, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      break;
    case "o":
      ctx.ellipse(mx, my + 6, 22, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "flat":
      ctx.moveTo(mx - 40, my);
      ctx.lineTo(mx + 40, my);
      ctx.stroke();
      break;
    case "small":
      ctx.arc(mx, my - 18, 24, Math.PI * 0.25, Math.PI * 0.75);
      ctx.stroke();
      break;
    case "frown":
      ctx.arc(mx, my + 40, 44, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      break;
    case "wavy":
      ctx.moveTo(mx - 50, my);
      for (let k = 1; k <= 4; k++) ctx.quadraticCurveTo(mx - 50 + k * 25 - 12.5, my + (k % 2 ? -14 : 14), mx - 50 + k * 25, my);
      ctx.stroke();
      break;
    case "smirk":
      ctx.moveTo(mx - 36, my + 6);
      ctx.quadraticCurveTo(mx + 10, my + 14, mx + 44, my - 16);
      ctx.stroke();
      break;
    case "shout":
      ctx.ellipse(mx, my + 14, 46, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e86a6a";
      ctx.beginPath();
      ctx.ellipse(mx, my + 38, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      break;
    case "teeth":
      ctx.fillStyle = "#ffffff";
      ctx.rect(mx - 50, my - 16, 100, 34);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.lineWidth = 6;
      ctx.moveTo(mx - 50, my + 1);
      ctx.lineTo(mx + 50, my + 1);
      ctx.stroke();
      ctx.fillStyle = INK;
      break;
  }

  // Extras
  for (const x of e.extras ?? []) {
    if (x === "blush") {
      ctx.fillStyle = "rgba(240,110,120,0.45)";
      ctx.beginPath();
      ctx.ellipse(120, 300, 34, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(392, 300, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (x === "sweat") {
      ctx.fillStyle = "#7cc7ff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(420, 110);
      ctx.quadraticCurveTo(450, 170, 420, 180);
      ctx.quadraticCurveTo(390, 170, 420, 110);
      ctx.fill();
      ctx.stroke();
    }
    if (x === "tear") {
      ctx.fillStyle = "#7cc7ff";
      ctx.beginPath();
      ctx.ellipse(176, 300, 12, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(336, 300, 12, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (x === "vein") {
      ctx.strokeStyle = "#d33";
      ctx.lineWidth = 8;
      ctx.beginPath();
      [[400, 70], [440, 110]].forEach(([cx, cy]) => {
        ctx.moveTo(cx - 14, cy - 4);
        ctx.quadraticCurveTo(cx, cy, cx - 4, cy - 14);
        ctx.moveTo(cx + 14, cy + 4);
        ctx.quadraticCurveTo(cx, cy, cx + 4, cy + 14);
      });
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
  }
};

const cache = new Map<string, THREE.CanvasTexture>();

export const faceTexture = (e: Expression, blink: number) => {
  const key = JSON.stringify(e) + blink;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  drawFace(canvas.getContext("2d")!, e, blink);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
};

// The face sticker: a slice of a sphere just outside the head, covering the front.
export const FaceDecal: React.FC<{ radius: number; expression: Expression; blink: number }> = ({
  radius,
  expression,
  blink,
}) => {
  const tex = faceTexture(expression, blink);
  const geo = useMemo(() => {
    const w = Math.PI * 0.62;
    const h = Math.PI * 0.62;
    return new THREE.SphereGeometry(radius * 1.004, 48, 32, Math.PI / 2 - w / 2, w, Math.PI / 2 - h / 2 + 0.05, h);
  }, [radius]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
