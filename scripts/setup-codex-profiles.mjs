#!/usr/bin/env node
/**
 * Creates two user-level Codex profiles for Xingchi.
 * It writes configuration only; it never reads, prints, or stores API keys.
 *
 * Required environment variables:
 *   XINGCHI_API_KEY   - first Xingchi key
 *   XINGCHI_API_KEY_2 - second Xingchi key
 */
import { mkdirSync, existsSync, writeFileSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
mkdirSync(codexHome, { recursive: true, mode: 0o700 });

const profiles = new Map([
  ["ramontale-xingchi.config.toml", `model = "gpt-6.1-sol"
model_provider = "xingchi"
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[model_providers.xingchi]
name = "Xingchi API (Key 1)"
base_url = "https://api.xingchiapi.com/v1"
env_key = "XINGCHI_API_KEY"
wire_api = "responses"
requires_openai_auth = false
supports_websockets = false
`],
  ["ramontale-xingchi-2.config.toml", `model = "gpt-6.1-sol"
model_provider = "xingchi-2"
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[model_providers.xingchi-2]
name = "Xingchi API (Key 2)"
base_url = "https://api.xingchiapi.com/v1"
env_key = "XINGCHI_API_KEY_2"
wire_api = "responses"
requires_openai_auth = false
supports_websockets = false
`]
]);

for (const [file, content] of profiles) {
  const path = join(codexHome, file);
  if (existsSync(path)) {
    console.log(`PRESERVED ${path} (already exists; not overwritten)`);
    continue;
  }
  writeFileSync(path, content, { encoding: "utf8", mode: 0o600, flag: "wx" });
  chmodSync(path, 0o600);
  console.log(`CREATED ${path}`);
}

console.log("");
console.log("Two Xingchi profiles created. No API key was read or stored.");
console.log("Key 1: codex --profile ramontale-xingchi");
console.log("Key 2: codex --profile ramontale-xingchi-2");
