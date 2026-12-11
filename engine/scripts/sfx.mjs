// Writes the kit's sound effects and a music bed to public/sfx/ as WAV files.
// Everything is synthesised here from sine waves and seeded noise, so there are no licences
// and every run gives the same files.  Usage: node scripts/sfx.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const RATE = 44100;
const OUT = "public/sfx";
mkdirSync(OUT, { recursive: true });

// Seeded noise, so the files are identical on every run.
let seed = 1234567;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

const make = (sec, fn) => Float32Array.from({ length: Math.round(sec * RATE) }, (_, i) => fn(i / RATE, i));
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const TAU = Math.PI * 2;

const write = (name, data, peak = 0.89) => {
  let max = 0;
  for (const v of data) max = Math.max(max, Math.abs(v));
  const k = max > 0 ? peak / max : 1;
  const buf = Buffer.alloc(44 + data.length * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + data.length * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * k)) * 32767), 44 + i * 2));
  writeFileSync(`${OUT}/${name}.wav`, buf);
  console.log(`${OUT}/${name}.wav  ${(data.length / RATE).toFixed(2)} s`);
};

// One-pole low-pass, for softening noise.
const lowpass = (data, a) => { let y = 0; return data.map((x) => (y += a * (x - y))); };

// pop: a quick pitched blip, for props and labels appearing.
write("pop", make(0.12, (t) => Math.sin(TAU * (900 - 4000 * t) * t) * env(t, 0.002, 0.03)));

// whoosh: filtered noise that swells and falls, for shot changes.
{
  const n = make(0.45, () => rnd());
  let y = 0;
  write("whoosh", n.map((x, i) => {
    const t = i / RATE;
    const a = 0.02 + 0.25 * Math.sin((Math.PI * t) / 0.45); // the filter opens in the middle
    y += a * (x - y);
    return y * Math.sin((Math.PI * t) / 0.45) ** 2;
  }), 0.7);
}

// boing: a sine that wobbles in pitch, for comedy beats and hops.
write("boing", make(0.5, (t) => Math.sin(TAU * (180 * t + (60 / (TAU * 9)) * Math.sin(TAU * 9 * t) * Math.exp(-t * 4) * TAU)) * env(t, 0.005, 0.16)));

// ding: a bell with inharmonic partials, for good news and checkmarks.
write("ding", make(1.2, (t) => [1, 2.76, 5.4].reduce((s, m, j) => s + Math.sin(TAU * 1320 * m * t) * env(t, 0.002, 0.45 / (j + 1)) / (j + 1), 0)));

// thud: a low knock with a click on top, for impacts and stamps.
write("thud", make(0.35, (t) => Math.sin(TAU * (110 - 120 * t) * t) * env(t, 0.003, 0.08) + rnd() * env(t, 0.001, 0.006) * 0.5));

// tick: a short woody click, for counters and clocks.
write("tick", make(0.05, (t) => Math.sin(TAU * 2400 * t) * env(t, 0.0005, 0.006) + rnd() * env(t, 0.0005, 0.003) * 0.4));

// cash: two quick bright dings, for money.
write("cash", make(0.8, (t) => [0, 0.09].reduce((s, o) => (t < o ? s : s + [1, 2.4].reduce((q, m) => q + Math.sin(TAU * 2100 * m * (t - o)) * env(t - o, 0.001, 0.18) / m, 0)), 0)));

// ting: a small bright coin chime, for the gold coin.
write("ting", make(0.9, (t) => [1, 2.71, 5.18].reduce((s, m, j) => s + Math.sin(TAU * 2600 * m * t) * env(t, 0.001, 0.32 / (j + 1)) / (j + 1), 0) * (1 + 0.15 * Math.sin(TAU * 7 * t))));

// bulb: a switch click, then a tone that glides up, for an idea.
write("bulb", make(0.6, (t) => rnd() * env(t, 0.0005, 0.004) * 0.6 + (t < 0.03 ? 0 : Math.sin(TAU * (520 * (t - 0.03) + 900 * (t - 0.03) ** 2)) * env(t - 0.03, 0.01, 0.18))));

// bloop: a soft rising blob, for hearts and warm moments.
write("bloop", make(0.35, (t) => Math.sin(TAU * (280 * t + 900 * t * t)) * env(t, 0.008, 0.09)));

// croppop: a low woody pop with a puff of soil, for plants springing up.
write("croppop", make(0.18, (t) => Math.sin(TAU * (480 * t - 700 * t * t)) * env(t, 0.002, 0.04) + rnd() * env(t, 0.001, 0.015) * 0.35));

// birds: an 8 s seamless loop of sparse chirps over a faint breeze, for outdoor ambience.
{
  const len = 8;
  const out = new Float32Array(len * RATE);
  const breeze = lowpass(make(len, () => rnd()), 0.01);
  breeze.forEach((v, i) => (out[i] += v * 0.25));
  for (let k = 0; k < 14; k++) {
    const t0 = ((k * 0.57 + (rnd() + 1) * 0.3) % len);
    const f0 = 2800 + rnd() * 900;
    const notes = 2 + Math.floor((rnd() + 1) * 1.5);
    for (let n = 0; n < notes; n++) {
      const st = t0 + n * 0.09;
      for (let i = 0; i < 0.07 * RATE; i++) {
        const t = i / RATE;
        const f = f0 + 1600 * t / 0.07;
        out[(Math.round(st * RATE) + i) % out.length] += Math.sin(TAU * f * t + 3 * Math.sin(TAU * 40 * t)) * Math.sin(Math.PI * t / 0.07) * 0.35;
      }
    }
  }
  write("birds", out, 0.6);
}

// music bed: a warm, light loop at 100 bpm — plucked chords, a soft kick and shaker, a bass.
{
  const BPM = 100;
  const beat = 60 / BPM;
  const bars = 8;
  const len = bars * 4 * beat;
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);
  // I – vi – IV – V in C, two bars each.
  const chords = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]];
  const out = new Float32Array(Math.round(len * RATE));
  const add = (start, sec, fn) => {
    const i0 = Math.round(start * RATE);
    for (let i = 0; i < sec * RATE; i++) out[(i0 + i) % out.length] += fn(i / RATE); // the tail wraps to the start, so the loop is seamless
  };
  // Plucked tone: a few harmonics with a fast decay, a bit like a ukulele or marimba.
  const pluck = (f, vel) => (t) => [1, 2, 3].reduce((s, h) => s + Math.sin(TAU * f * h * t) * Math.exp(-t * (5 + h * 3)) / h, 0) * vel * Math.min(1, t / 0.004);
  const shaker = new Float32Array(Math.round(0.08 * RATE)).map(() => rnd());
  for (let bar = 0; bar < bars; bar++) {
    const ch = chords[Math.floor(bar / 2) % 4];
    for (let b = 0; b < 4; b++) {
      const t0 = (bar * 4 + b) * beat;
      // Chord pluck on beats 1 and 3, a broken note on 2 and 4.
      if (b % 2 === 0) ch.forEach((n) => add(t0, 1.2, pluck(midi(n), 0.16)));
      else add(t0 + beat / 2, 0.8, pluck(midi(ch[(bar + b) % 4] + 12), 0.12));
      // Soft kick on 1 and 3.
      if (b % 2 === 0) add(t0, 0.25, (t) => Math.sin(TAU * (90 - 140 * t) * t) * Math.exp(-t * 18) * 0.5);
      // Shaker on the off-beats.
      [0.5, 0.75].forEach((o) => add(t0 + beat * o, 0.08, (t) => shaker[Math.floor(t * RATE)] * Math.exp(-t * 60) * 0.06));
      // Bass: the chord root, one octave down, every beat.
      add(t0, beat * 0.9, (t) => Math.sin(TAU * midi(ch[0] - 24) * t) * Math.min(1, t / 0.01) * Math.exp(-t * 3) * 0.3);
    }
  }
  write("music-bed", lowpass(out, 0.5), 0.8);
}
