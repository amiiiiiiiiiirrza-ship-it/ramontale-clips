// Word timings from a voiceover, written as src/shorts/<slug>/words.json:
// [{ "text": "You", "startMs": 140, "endMs": 340 }, ...], the shape Captions takes.
//
//   node scripts/transcribe.mjs <slug>                 uses public/<slug>/voice.*
//   node scripts/transcribe.mjs <slug> ~/Downloads/vo.mp3   copies the file to public/<slug>/ first
//   --lang=hi   the voice's language (ISO code: hi, ur, es, ar, fr, ...). Default en.
//               Any language but English switches to the multilingual model (another ~240 MB, first time only).
//   --model=<hf id>   override the model
//
// Runs Whisper inside Node (transformers.js), so nothing has to be compiled. The model
// (~240 MB) downloads into whisper/ on the first run only. The audio is decoded with the
// ffmpeg that ships with Remotion, so no system ffmpeg is needed either.
import { pipeline, env } from "@huggingface/transformers";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const EXTS = [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".webm"];
const args = process.argv.slice(2);
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const [slug, source] = args.filter((a) => !a.startsWith("--"));
const lang = (flag("lang") ?? "en").toLowerCase();
const model = flag("model") ?? (lang === "en" ? "onnx-community/whisper-small.en_timestamped" : "onnx-community/whisper-small_timestamped");
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error("usage: npm run transcribe -- <slug> [audio file]   (slug: lowercase words joined by dashes)");
  process.exit(1);
}

// 1. Find the voice, copying it in from elsewhere if a file was given.
const dir = path.join("public", slug);
mkdirSync(dir, { recursive: true });
// Skip the copy when the file given is already the voice in place (copying it onto itself after
// clearing old voice files would delete it).
if (source && path.resolve(source) !== path.resolve(dir, `voice${path.extname(source).toLowerCase()}`)) {
  const ext = path.extname(source).toLowerCase();
  if (!EXTS.includes(ext)) throw new Error(`Can't read ${ext} audio. Use one of: ${EXTS.join(" ")}`);
  for (const f of readdirSync(dir)) if (f.startsWith("voice.")) rmSync(path.join(dir, f));
  copyFileSync(source, path.join(dir, `voice${ext}`));
}
const voice = readdirSync(dir).find((f) => f.startsWith("voice.") && EXTS.includes(path.extname(f).toLowerCase()));
if (!voice) {
  console.error(`No voice file in ${dir}/. Put the voiceover there as voice.mp3 (or .wav, .m4a, ...).`);
  process.exit(1);
}

// 2. Decode to 16 kHz mono 16-bit wav with Remotion's ffmpeg, then to floats.
mkdirSync("out", { recursive: true });
const wav = path.join("out", `${slug}_16k.wav`);
execFileSync("npx", ["remotion", "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path.join(dir, voice), "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
const buf = readFileSync(wav);
let o = 12;
while (buf.toString("ascii", o, o + 4) !== "data") o += 8 + buf.readUInt32LE(o + 4);
const samples = new Float32Array(buf.readUInt32LE(o + 4) / 2);
for (let i = 0; i < samples.length; i++) samples[i] = buf.readInt16LE(o + 8 + i * 2) / 32768;
rmSync(wav);

// 3. Whisper with word timestamps.
env.cacheDir = "whisper";
const fresh = !existsSync(path.join("whisper", model));
if (fresh) console.log(`Downloading the speech model (~240 MB, first time only)...`);
let shown = 0;
const asr = await pipeline("automatic-speech-recognition", model, {
  dtype: "q8",
  progress_callback: (p) => {
    // One line per 10% of the big files, so the user can see it moving
    if (p.status === "progress" && p.total > 50e6 && p.progress >= shown + 10) {
      shown = Math.floor(p.progress / 10) * 10;
      console.log(`  ${path.basename(p.file)} ${shown}%`);
    }
  },
});
console.log(`Transcribing ${voice} (${(samples.length / 16000).toFixed(1)} s)...`);
const multi = !model.includes(".en");
const { chunks } = await asr(samples, {
  return_timestamps: "word", chunk_length_s: 30, stride_length_s: 5,
  ...(multi ? { language: lang, task: "transcribe" } : {}),
});

// 4. Clean up: trim text, drop empties, keep times rising and every word at least 40 ms long.
const words = [];
for (const c of chunks) {
  const text = c.text.trim();
  if (!text) continue;
  const prev = words[words.length - 1];
  const startMs = Math.max(Math.round(c.timestamp[0] * 1000), prev ? prev.endMs : 0);
  const endMs = Math.max(Math.round((c.timestamp[1] ?? c.timestamp[0]) * 1000), startMs + 40);
  words.push({ text, startMs, endMs });
}
if (!words.length) throw new Error("Whisper heard no words. Is the file silent, or not speech?");

const outDir = path.join("src", "shorts", slug);
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, "words.json"), JSON.stringify(words, null, 1) + "\n");

// 5. The numbers the storyboard needs: pace and the longest pause.
const secs = words[words.length - 1].endMs / 1000;
let gap = { ms: 0, after: "" };
words.forEach((w, i) => {
  const g = i ? w.startMs - words[i - 1].endMs : 0;
  if (g > gap.ms) gap = { ms: g, after: words[i - 1].text };
});
console.log(`words.json: ${words.length} words, ${secs.toFixed(1)} s, ${Math.round((words.length / secs) * 50)} words per 50 s`);
console.log(`longest pause: ${(gap.ms / 1000).toFixed(2)} s after "${gap.after}"`);
console.log(`→ ${path.join(outDir, "words.json")}`);
