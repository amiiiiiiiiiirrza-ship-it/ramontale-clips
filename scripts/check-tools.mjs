#!/usr/bin/env node
// RamonTale-Clips setup check. Prints one JSON object; never installs anything.
// Usage: node check-tools.mjs [--work <dir>]
import { execSync } from "node:child_process";
import { existsSync, statfsSync, readdirSync } from "node:fs";
import { homedir, platform, totalmem, cpus, arch } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const wi = args.indexOf("--work");
const WORK = wi >= 0 ? args[wi + 1] : join(homedir(), "RamonTale-Clips");
const ENGINE = join(WORK, ".engine");
const NODE_MIN = 20;

const run = (cmd) => {
  try {
    return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"], timeout: 20000 }).toString().trim();
  } catch {
    return null;
  }
};

const os = platform() === "darwin" ? "macos" : platform() === "win32" ? "windows" : "linux";
const tools = {};
const missing = [];

// Node (this process is Node, so it exists; check the version)
const nodeMajor = Number(process.versions.node.split(".")[0]);
tools.node = { ok: nodeMajor >= NODE_MIN, version: process.versions.node, need: `${NODE_MIN}+` };
if (!tools.node.ok) {
  missing.push({
    name: "node",
    why: "Runs the video engine and scripts",
    size: "~100 MB",
    install:
      os === "macos" ? "brew install node" :
      os === "windows" ? "winget install --id OpenJS.NodeJS.LTS -e" :
      "nvm install --lts",
  });
}

const npmV = run("npm --version");
tools.npm = { ok: !!npmV, version: npmV };
if (!npmV) missing.push({ name: "npm", why: "Installs the engine", size: "comes with Node", install: "reinstall Node" });

// Engine: the work folder holds a copy of the engine with node_modules
const pkg = (name) => join(ENGINE, "node_modules", name, "package.json");
const engineOk = existsSync(join(ENGINE, "package.json")) && existsSync(pkg("remotion")) && existsSync(pkg("three"));
tools.engine = { ok: engineOk, path: ENGINE };
if (!engineOk) missing.push({ name: "engine", why: "Draws and renders the 3D scenes (Remotion, three.js, React, FFmpeg)", size: "~350 MB" });

// Render browser: Remotion keeps its headless shell under node_modules/.remotion
const shellDir = join(ENGINE, "node_modules", ".remotion");
const browserOk = existsSync(shellDir) && readdirSync(shellDir).some((d) => d.includes("chrome"));
tools.browser = { ok: browserOk };
if (!browserOk) missing.push({ name: "browser", why: "Remotion's headless Chrome for rendering", size: "~190 MB" });

// Speech model: transformers.js cache inside the engine
const modelDir = join(ENGINE, "whisper", "onnx-community", "whisper-small.en_timestamped");
const speechOk = existsSync(modelDir);
tools.speech = { ok: speechOk, model: "whisper-small.en (q8)" };
if (!speechOk) missing.push({ name: "speech", why: "Word timings for captions and scene timing", size: "~240 MB" });

// Machine
let freeGB = null;
try {
  const target = existsSync(WORK) ? WORK : homedir();
  const s = statfsSync(target);
  freeGB = Math.round(((s.bavail * s.bsize) / 1e9) * 10) / 10;
} catch {}
const machine = {
  os,
  arch: arch(),
  cpus: cpus().length,
  ram_gb: Math.round(totalmem() / 1e9),
  free_disk_gb: freeGB,
  work: WORK,
  work_exists: existsSync(WORK),
};
const diskOk = freeGB === null || freeGB >= 3;
if (!diskOk) missing.push({ name: "disk", why: "Need about 3 GB free", size: `${freeGB} GB free` });

console.log(JSON.stringify({ ok: missing.length === 0, os, tools, missing, machine }, null, 2));
