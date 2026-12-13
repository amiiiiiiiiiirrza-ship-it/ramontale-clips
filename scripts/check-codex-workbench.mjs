#!/usr/bin/env node
/**
 * Preflight checks run during Codespaces container creation.
 * This is a static validation only: it never reads API key values or calls Xingchi.
 */
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import vm from "node:vm";

const scripts = [
  "scripts/codex-router-start.mjs",
  "scripts/codex-xingchi-router.mjs",
  "scripts/codex-workbench-server.mjs",
  "scripts/init-workspace.mjs"
];

for (const path of scripts) {
  const result = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || ("Syntax check failed: " + path + "\n"));
    process.exit(1);
  }
  console.log("OK JavaScript: " + path);
}

const devcontainer = JSON.parse(readFileSync(".devcontainer/devcontainer.json", "utf8"));
const installCommand = String(devcontainer.postCreateCommand || "");
if (installCommand.includes("sudo npm") ||
    !installCommand.includes('npm config set prefix "$HOME/.local"') ||
    !installCommand.includes('"$HOME/.local/bin/codex" --version')) {
  throw new Error("Codex must be installed as the non-root Codespaces user in $HOME/.local.");
}
if (!Array.isArray(devcontainer.forwardPorts) || !devcontainer.forwardPorts.includes(4173)) {
  throw new Error("Codespaces must forward Workbench port 4173.");
}
if (devcontainer.portsAttributes?.["4173"]?.visibility !== "private") {
  throw new Error("Codex Workbench port 4173 must remain Private.");
}
if (devcontainer.postStartCommand !== "node scripts/codex-router-start.mjs" ||
    devcontainer.postAttachCommand !== "node scripts/codex-router-start.mjs") {
  throw new Error("Codespaces must start the router and Workbench at container start and attach.");
}
console.log("OK Codespaces configuration and private port.");

const html = readFileSync("web/codex-workbench.html", "utf8");
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (inlineScripts.length !== 1) {
  throw new Error("Expected exactly one inline script in the Workbench HTML.");
}
new vm.Script(inlineScripts[0][1], { filename: "codex-workbench-inline.js" });
console.log("OK browser Workbench JavaScript.");

const router = readFileSync("scripts/codex-xingchi-router.mjs", "utf8");
const start = readFileSync("scripts/codex-router-start.mjs", "utf8");
if (!router.includes('const HOST = "127.0.0.1"')) {
  throw new Error("Xingchi router must bind to loopback only.");
}
if (!start.includes('http_headers = { "x-openai-actor-authorization" = "local-image-extension" }')) {
  throw new Error("Codex provider must supply Xingchi's coding-client actor header.");
}
if (!router.includes('req.headers["x-openai-actor-authorization"]')) {
  throw new Error("Xingchi router must forward the coding-client actor header.");
}
if (!router.includes("await readKeyMaterial()")) {
  throw new Error("Xingchi router must receive credentials through its private startup pipe.");
}

const workbenchServer = readFileSync("scripts/codex-workbench-server.mjs", "utf8");
if (!workbenchServer.includes('const CODEX_BIN = join(homedir(), ".local", "bin", "codex")') ||
    !workbenchServer.includes("spawn(CODEX_BIN, args")) {
  throw new Error("Workbench must launch the user-local Codex binary directly.");
}
if (!workbenchServer.includes("delete childEnv.XINGCHI_API_KEY") ||
    !workbenchServer.includes("delete childEnv.XINGCHI_API_KEY_2")) {
  throw new Error("Codex subprocess must not inherit Xingchi API keys.");
}
if (!workbenchServer.includes('url.pathname === "/api/audit"') ||
    !workbenchServer.includes("function runModelProbe(model)") ||
    !workbenchServer.includes("Never wipe a whole key group")) {
  throw new Error("The Workbench must provide an end-to-end model audit with a key-group safety guard.");
}
if (!html.includes('id="audit"') || !inlineScripts[0][1].includes("async function auditModels()")) {
  throw new Error("The browser Workbench must expose the model audit control.");
}
console.log("OK router and credential-isolation checks.");
console.log("Codespaces preflight passed. No API credentials were read.");
