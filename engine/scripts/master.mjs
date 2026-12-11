// Loudness-master a rendered short to -14 LUFS (BS.1770, gated) with a -1.5 dBFS lookahead limiter.
// The bundled ffmpeg has no ebur128/alimiter, so measurement and limiting run here in Node.
// Usage: node scripts/master.mjs out/<slug>.mp4 [target=-14]   (rewrites the file in place; video stream is copied)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, renameSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
const [, , file, target = "-14"] = process.argv; if (!file) { console.error("usage: node scripts/master.mjs <video.mp4> [lufs]"); process.exit(1); }
const tmp = mkdtempSync(join(tmpdir(), "master-")), ff = (...a) => execFileSync("npx", ["remotion", "ffmpeg", "-hide_banner", "-loglevel", "error", ...a], { stdio: "inherit" });
const R = 48000, readWav = (p) => { const f = readFileSync(p); let o = 12; while (f.toString("ascii", o, o + 4) !== "data") o += 8 + f.readUInt32LE(o + 4);
  const d = f.subarray(o + 8), n = Math.floor(d.length / 4), x = new Float32Array(2 * n); for (let i = 0; i < 2 * n; i++) x[i] = d.readInt16LE(2 * i) / 32768; return { head: Buffer.from(f.subarray(0, o + 8)), o, n, x }; };
const lufs = (x, n) => { const bq = (c) => { let a=0,b=0,p=0,q=0; return (v) => { const y=c[0]*v+c[1]*a+c[2]*b-c[3]*p-c[4]*q; b=a;a=v;q=p;p=y; return y; }; };
  const ch = [0, 1].map(() => [bq([1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,0.73248077421585]), bq([1,-2,1,-1.99004745483398,0.99007225036621])]);
  const sq = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < 2; c++) { const y = ch[c][1](ch[c][0](x[2*i+c])); s += y*y; } sq[i] = s; }
  const L = []; for (let s = 0; s + 0.4*R <= n; s += 0.1*R) { let m = 0; for (let i = s; i < s + 0.4*R; i++) m += sq[i]; L.push(m / (0.4*R)); }
  const lk = (m) => -0.691 + 10 * Math.log10(m), avg = (a) => a.reduce((p, q) => p + q, 0) / a.length;
  let g = L.filter((m) => lk(m) > -70); const rel = lk(avg(g)) - 10; g = g.filter((m) => lk(m) > rel); return lk(avg(g)); };
ff("-i", file, "-vn", "-ac", "2", "-ar", String(R), "-c:a", "pcm_s16le", "-y", join(tmp, "a.wav"));
const w = readWav(join(tmp, "a.wav")), before = lufs(w.x, w.n);
const ceil = 10 ** (-1.5 / 20), LA = 240, relK = Math.exp(-1 / (0.08 * R));
const limit = (gain) => { const y = new Float32Array(w.x.length); for (let i = 0; i < y.length; i++) y[i] = w.x[i] * gain;
  const need = new Float32Array(w.n); for (let i = 0; i < w.n; i++) { const p = Math.max(Math.abs(y[2*i]), Math.abs(y[2*i+1])); need[i] = p > ceil ? ceil / p : 1; }
  const gm = new Float32Array(w.n), dq = []; let h = 0; for (let i = w.n - 1; i >= 0; i--) { while (dq.length > h && need[dq[dq.length-1]] >= need[i]) dq.pop(); dq.push(i); while (dq[h] > i + LA) h++; gm[i] = need[dq[h]]; }
  let cur = 1; for (let i = 0; i < w.n; i++) { cur = gm[i] < cur ? gm[i] : gm[i] + (cur - gm[i]) * relK; y[2*i] *= cur; y[2*i+1] *= cur; } return y; };
// Limiting eats a little loudness, so nudge the gain until we land within 0.3 LU.
let gainDb = +target - before, y, after; for (let k = 0; k < 4; k++) { y = limit(10 ** (gainDb / 20)); after = lufs(y, w.n); if (Math.abs(after - +target) < 0.3) break; gainDb += +target - after; }
const buf = Buffer.alloc(4 * w.n); for (let i = 0; i < 2 * w.n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, y[i])) * 32767), 2 * i);
w.head.writeUInt32LE(buf.length, w.o + 4); w.head.writeUInt32LE(36 + buf.length, 4); writeFileSync(join(tmp, "m.wav"), Buffer.concat([w.head, buf]));
ff("-i", file, "-i", join(tmp, "m.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-y", join(tmp, "o.mp4"));
renameSync(join(tmp, "o.mp4"), file); rmSync(tmp, { recursive: true });
console.log(`mastered ${file}: ${before.toFixed(1)} -> ${after.toFixed(1)} LUFS (gain ${gainDb.toFixed(1)} dB, ceiling -1.5 dBFS)`);
