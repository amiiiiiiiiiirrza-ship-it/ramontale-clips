#!/usr/bin/env node
// RamonTale-Clips installer. Run one step at a time, after the user has said yes.
//   node init-workspace.mjs folders   make the work folder and copy the engine into WORK/.engine
//   node init-workspace.mjs npm       install the engine's packages (exact versions from package-lock)
//   node init-workspace.mjs browser   download Remotion's headless Chrome
//   node init-workspace.mjs speech    download the Whisper model and self-test it
// Options: --work <dir> (default ~/RamonTale-Clips)
// Prints one JSON line: {step, ok, detail}. Exit code 1 on failure.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const EXTENSION = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(EXTENSION, "engine");
const args = process.argv.slice(2);
const step = args[0];
const wi = args.indexOf("--work");
const WORK = wi >= 0 ? args[wi + 1] : join(homedir(), "RamonTale-Clips");
const ENGINE = join(WORK, ".engine");
const WIN = process.platform === "win32";

const done = (ok, detail) => {
  console.log(JSON.stringify({ step, ok, detail }));
  process.exit(ok ? 0 : 1);
};

const sh = (cmd, cmdArgs, opts = {}) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: ENGINE, stdio: ["ignore", "inherit", "pipe"], shell: WIN, ...opts });
  const err = r.stderr ? r.stderr.toString().trim().split("\n").slice(-6).join("\n") : "";
  return { ok: r.status === 0, err: err || (r.error ? String(r.error) : "") };
};

const needEngine = () => {
  if (!existsSync(join(ENGINE, "package.json"))) done(false, "Engine folder missing. Run the 'folders' step first.");
};

if (step === "folders") {
  mkdirSync(join(WORK, "videos"), { recursive: true });
  // Copy engine code. Never overwrite the user's own shorts or downloaded parts.
  const keep = ["node_modules", "whisper", "out", join("src", "shorts")];
  cpSync(SRC, ENGINE, {
    recursive: true,
    force: true,
    filter: (src) => {
      const rel = relative(SRC, src);
      const dest = join(ENGINE, rel);
      if (!existsSync(dest)) return true;
      if (keep.some((k) => rel === k || rel.startsWith(k + sep))) return false;
      // A file changed in the work folder after this plugin copy (new kit assets, GEMINI.md
      // tables, Root.tsx entries) is the user's work: keep it.
      const s = statSync(src), d = statSync(dest);
      return s.isDirectory() || d.mtimeMs <= s.mtimeMs;
    },
  });
  mkdirSync(join(ENGINE, "src", "shorts"), { recursive: true });
  const version = JSON.parse(readFileSync(join(EXTENSION, ""gemini-extension.json"), "utf8")).version;
  writeFileSync(join(ENGINE, ".plugin-version"), version + "\n");
  done(true, `Work folder ready at ${WORK} (engine ${version}).`);
}

if (step === "npm") {
  needEngine();
  const r = sh("npm", ["ci", "--no-audit", "--no-fund", "--loglevel=error"]);
  if (!r.ok) done(false, `npm install failed: ${r.err}`);
  done(true, "Engine packages installed.");
}

if (step === "browser") {
  needEngine();
  const r = sh("npx", ["remotion", "browser", "ensure"]);
  if (!r.ok) done(false, `Browser download failed: ${r.err}`);
  done(true, "Render browser ready.");
}

if (step === "speech") {
  needEngine();
  // Same model and cache folder as engine/scripts/transcribe.mjs.
  const code = `
    import { pipeline, env } from "@huggingface/transformers";
    env.cacheDir = "whisper";
    const asr = await pipeline("automatic-speech-recognition", "onnx-community/whisper-small.en_timestamped", { dtype: "q8" });
    const out = await asr(new Float32Array(16000), { return_timestamps: "word" });
    if (!out || typeof out.text !== "string") throw new Error("model gave no text field");
    console.error("SELFTEST_OK");
  `;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: ENGINE, stdio: ["ignore", "inherit", "pipe"] });
  const err = r.stderr ? r.stderr.toString() : "";
  if (r.status !== 0 || !err.includes("SELFTEST_OK")) done(false, `Speech model failed: ${err.trim().split("\n").slice(-4).join(" ")}`);
  done(true, "Speech model ready. self_test ok.");
}

console.log("Usage: node init-workspace.mjs <folders|npm|browser|speech> [--work <dir>]");
process.exit(2);
