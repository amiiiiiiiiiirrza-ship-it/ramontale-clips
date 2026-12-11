// Contact sheet: render many stills of one composition from a single bundle, then stitch
// them into one image to read. Much faster than one `remotion still` per frame.
//
//   node scripts/sheet.mjs <CompositionId> <frames> [out.png] [--cols=6] [--scale=0.25]
//   node scripts/sheet.mjs Short-phone-checks 0,3,40,43,77 out/phone-checks_sheet.png
//
// Each tile is labelled with its frame. Stitching is plain Node, so nothing else is needed.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { deflateSync, inflateSync } from "node:zlib";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, dflt) => Number(args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? dflt);
const [id, frameList, outArg] = args.filter((a) => !a.startsWith("--"));
if (!id || !frameList) {
  console.error("usage: node scripts/sheet.mjs <CompositionId> <f1,f2,...> [out.png] [--cols=6] [--scale=0.25]");
  process.exit(1);
}
const cols = opt("cols", 6);
const scale = opt("scale", 0.25);
const out = outArg ?? `out/${id}_sheet.png`;
const dir = `out/${id}_stills`;
mkdirSync(dir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, chromiumOptions });
const frames = frameList
  .split(",")
  .map(Number)
  .filter((f) => Number.isInteger(f) && f >= 0 && f < composition.durationInFrames);

const files = [];
for (const frame of frames) {
  const file = path.join(dir, `f${String(frame).padStart(5, "0")}.png`);
  await renderStill({ composition, serveUrl, output: file, frame, scale, imageFormat: "png", puppeteerInstance: browser, chromiumOptions });
  files.push(file);
  process.stdout.write(`\rstill ${files.length}/${frames.length}`);
}
await browser.close({ silent: true });
console.log("");

// Stitch in plain Node (zlib), so no Python or image library is needed.
const PAETH = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
const readPng = (file) => {
  const buf = readFileSync(file);
  let o = 8, w = 0, h = 0, ct = 0, idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString("ascii", o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0) throw new Error("unsupported png"); }
    if (type === "IDAT") idat.push(d);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : (() => { throw new Error("unsupported png colour type " + ct); })();
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 3);
  let prev = Buffer.alloc(stride), cur = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      cur[i] = (line[i] + (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : PAETH(a, b, c))) & 255;
    }
    for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = cur[x * bpp + k];
    [prev, cur] = [cur, prev];
  }
  return { w, h, px };
};
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const t = Buffer.from(type, "ascii"), len = Buffer.alloc(4), c = Buffer.alloc(4); len.writeUInt32BE(data.length); c.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, c]); };
const writePng = (file, w, h, px) => {
  const raw = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
};
// 3x5 digits for the frame labels, drawn at 3x.
const DIGITS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];
const label = (px, W, x0, y0, text) => {
  const S = 3, bw = (text.length * 4 + 1) * S + 4, bh = 5 * S + 6;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) px.fill(0, ((y0 + y) * W + x0 + x) * 3, ((y0 + y) * W + x0 + x) * 3 + 3);
  [...text].forEach((ch, i) => {
    const g = DIGITS[Number(ch)];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (g[r * 3 + c] === "1")
      for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) px.fill(255, ((y0 + 3 + r * S + dy) * W + x0 + 2 + (i * 4 + c + 1) * S + dx) * 3, ((y0 + 3 + r * S + dy) * W + x0 + 2 + (i * 4 + c + 1) * S + dx) * 3 + 3);
  });
};

const ims = files.map(readPng);
const { w, h } = ims[0];
const rows = Math.ceil(ims.length / cols), W = cols * w, H = rows * h, sheet = Buffer.alloc(W * H * 3, 255);
ims.forEach((im, i) => {
  const x0 = (i % cols) * w, y0 = Math.floor(i / cols) * h;
  for (let y = 0; y < Math.min(h, im.h); y++) im.px.copy(sheet, ((y0 + y) * W + x0) * 3, y * im.w * 3, y * im.w * 3 + Math.min(w, im.w) * 3);
  label(sheet, W, x0, y0, String(frames[i]));
});
writePng(out, W, H, sheet);
console.log(`sheet: ${out} (${files.length} frames, labelled with their frame numbers)`);
