#!/usr/bin/env node
/**
 * Creates user-level Codex profiles for the official OpenAI API and Xingchi.
 * It writes configuration only; it never reads, prints, or stores API keys.
 *
 * Required environment variables at runtime:
 *   OPENAI_API_KEY  - OpenAI Platform key (used with "codex login --with-api-key")
 *   XINGCHI_API_KEY - Xingchi key (read directly by the Xingchi provider profile)
 */
import { mkdirSync, existsSync, writeFileSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
mkdirSync(codexHome, { recursive: true, mode: 0o700 });

const profiles = new Map([
  ["ramontale-openai.config.toml", `model = "gpt-6.1-sol"
model_provider = "openai"
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "workspace-write"
`],
  ["ramontale-xingchi.config.toml", `model = "gpt-6.1-sol"
model_provider = "xingchi"
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[model_providers.xingchi]
name = "Xingchi API"
base_url = "https://api.xingchiapi.com/v1"
env_key = "XINGCHI_API_KEY"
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
console.log("Profiles created without storing any API keys.");
console.log("OpenAI profile: codex --profile ramontale-openai");
console.log("Xingchi profile: codex --profile ramontale-xingchi");
