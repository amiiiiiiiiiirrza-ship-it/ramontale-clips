#!/usr/bin/env node
/**
 * Codespaces startup:
 *  1. Read the model catalog from each available Xingchi key.
 *  2. Create unique model aliases for both keys in one Codex picker.
 *  3. Configure one local Codex Responses provider.
 *  4. Start the private-port browser workbench.
 *
 * API key values are used in memory only. They are never written or printed.
 */
import { spawn, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ROUTER_PORT = Number(process.env.XINGCHI_ROUTER_PORT || 48721);
const WORKBENCH_PORT = Number(process.env.CODEX_WORKBENCH_PORT || 4173);
const HOST = "127.0.0.1";
const UPSTREAM_BASE = "https://api.xingchiapi.com/v1";
const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex");
const CONFIG_PATH = join(CODEX_HOME, "config.toml");
const CATALOG_PATH = join(CODEX_HOME, "xingchi-models.json");
const REGISTRY_PATH = join(CODEX_HOME, "xingchi-router-registry.json");
const ROUTER_RUNTIME_DIR = "/run/xingchi-router";
const ROUTER_RUNTIME_REGISTRY = join(ROUTER_RUNTIME_DIR, "registry.json");
const ROUTER_PATH = join(process.cwd(), "scripts", "codex-xingchi-router.mjs");
const WORKBENCH_PATH = join(process.cwd(), "scripts", "codex-workbench-server.mjs");

const keySlots = [
  { keyIndex: 1, envName: "XINGCHI_API_KEY", keyLabel: "Key 1" },
  { keyIndex: 2, envName: "XINGCHI_API_KEY_2", keyLabel: "Key 2" }
];

function extractModelRows(payload) {
  const rows = Array.isArray(payload && payload.data)
    ? payload.data
    : Array.isArray(payload && payload.models)
      ? payload.models
      : [];

  const unique = new Map();
  for (const item of rows) {
    const id = typeof item?.id === "string"
      ? item.id.trim()
      : typeof item?.name === "string"
        ? item.name.trim()
        : "";
    if (!id) continue;

    const name = typeof item?.name === "string" && item.name.trim()
      ? item.name.trim()
      : id;

    unique.set(id, {
      id,
      name,
      contextWindow: Number.isSafeInteger(item?.context_window) && item.context_window > 0
        ? item.context_window
        : null
    });
  }
  return [...unique.values()].sort((a, b) => a.id.localeCompare(b.id));
}

async function fetchModels(slot) {
  const key = process.env[slot.envName];
  if (!key) {
    console.log(slot.keyLabel + ": Codespaces secret " + slot.envName + " is not set; skipped.");
    return [];
  }

  try {
    const response = await fetch(UPSTREAM_BASE + "/models", {
      method: "GET",
      headers: {
        authorization: "Bearer " + key,
        accept: "application/json"
      },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      console.log(slot.keyLabel + ": model catalog returned HTTP " + response.status + "; skipped.");
      return [];
    }

    const payload = await response.json();
    const models = extractModelRows(payload);
    console.log(slot.keyLabel + ": found " + models.length + " model(s).");
    return models.map((model) => ({ ...model, ...slot }));
  } catch {
    console.log(slot.keyLabel + ": could not read the model catalog (network or response error); skipped.");
    return [];
  }
}

function toCodexModelInfo(item, index) {
  const displayName = item.name === item.id ? item.id : item.name + " (" + item.id + ")";
  const info = {
    slug: item.slug,
    display_name: "[" + item.keyLabel + "] " + displayName,
    description: "Xingchi API " + item.keyLabel + "; upstream model: " + item.id,
    base_instructions: "You are a coding assistant working in the user's repository. Use available tools carefully and preserve existing project instructions.",
    supported_reasoning_levels: [],
    shell_type: "shell_command",
    visibility: "list",
    supported_in_api: true,
    priority: index,
    support_verbosity: false,
    truncation_policy: { mode: "tokens", limit: 12000 },
    experimental_supported_tools: []
  };
  if (item.contextWindow) info.context_window = item.contextWindow;
  return info;
}

function tomlString(value) {
  return JSON.stringify(value);
}

function mergeCodexConfig(existing, defaultModel) {
  const lines = (existing || "").split(/\r?\n/);
  const kept = [];
  let currentSection = "";
  let skippingRouterSection = false;

  for (const line of lines) {
    const section = line.match(/^\s*\[([^\]]+)\]\s*$/);
    if (section) {
      currentSection = section[1];
      skippingRouterSection = currentSection === "model_providers.xingchi-router";
      if (skippingRouterSection) continue;
      kept.push(line);
      continue;
    }

    if (skippingRouterSection) continue;

    if (!currentSection && /^\s*(model|model_provider|model_catalog_json)\s*=/.test(line)) {
      continue;
    }
    kept.push(line);
  }

  const root = [
    "model = " + tomlString(defaultModel),
    'model_provider = "xingchi-router"',
    "model_catalog_json = " + tomlString(CATALOG_PATH),
    ""
  ].join("\n");

  const provider = [
    "",
    "[model_providers.xingchi-router]",
    'name = "Xingchi (both API keys)"',
    "base_url = " + tomlString("http://" + HOST + ":" + ROUTER_PORT + "/v1"),
    'wire_api = "responses"',
    "requires_openai_auth = false",
    "supports_websockets = false",
    "request_max_retries = 2",
    "stream_max_retries = 3",
    ""
  ].join("\n");

  const preserved = kept.join("\n").trim();
  return root + (preserved ? "\n" + preserved + "\n" : "") + provider;
}

async function waitForService(url, expectedName) {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      if (response.ok) {
        const health = await response.json();
        if (health.service === expectedName) return health;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return null;
}

function startRouterWithSecrets() {
  const setup = spawnSync("sudo", [
    "-n", "install", "-d",
    "-o", "xingchi-proxy",
    "-g", "xingchi-proxy",
    "-m", "700",
    ROUTER_RUNTIME_DIR
  ], { stdio: "ignore" });

  if (setup.status !== 0) {
    console.error("The dedicated Xingchi router account is missing. Rebuild the Codespace after applying the repository devcontainer configuration.");
    return false;
  }

  const registryCopy = spawnSync("sudo", [
    "-n", "install",
    "-o", "xingchi-proxy",
    "-g", "xingchi-proxy",
    "-m", "600",
    REGISTRY_PATH,
    ROUTER_RUNTIME_REGISTRY
  ], { stdio: "ignore" });

  if (registryCopy.status !== 0) {
    console.error("Could not prepare the isolated Xingchi router registry.");
    return false;
  }

  // sudo intentionally sanitizes most environment variables. Pass the two
  // non-secret router settings as explicit env assignments to /usr/bin/env,
  // so the isolated process can always find its private registry after sudo.
  const child = spawn("sudo", [
    "-n", "-u", "xingchi-proxy", "--",
    "/usr/bin/env",
    "ROUTER_REGISTRY_PATH=" + ROUTER_RUNTIME_REGISTRY,
    "XINGCHI_ROUTER_PORT=" + String(ROUTER_PORT),
    process.execPath,
    ROUTER_PATH
  ], {
    cwd: process.cwd(),
    detached: true,
    stdio: ["pipe", "ignore", "ignore"]
  });

  child.on("error", (error) => {
    console.error("Could not start the isolated Xingchi router: " + (error.code || "PROCESS_ERROR"));
  });

  const keyMaterial = JSON.stringify({
    key1: process.env.XINGCHI_API_KEY || "",
    key2: process.env.XINGCHI_API_KEY_2 || ""
  });

  child.stdin.end(keyMaterial);
  child.unref();
  return true;
}

function startDetached(scriptPath, env) {
  const child = spawn(process.execPath, [scriptPath], {
    cwd: process.cwd(),
    env,
    detached: true,
    stdio: "ignore"
  });
  child.on("error", (error) => {
    console.error("Could not start " + scriptPath.split("/").pop() + ": " + (error.code || "PROCESS_ERROR"));
  });
  child.unref();
}

mkdirSync(CODEX_HOME, { recursive: true, mode: 0o700 });

const discovered = [];
for (const slot of keySlots) {
  const models = await fetchModels(slot);
  for (const model of models) {
    const alias = "xc-key" + slot.keyIndex + "-" + Buffer.from(model.id).toString("base64url");
    discovered.push({
      ...model,
      slug: alias,
      upstreamModelId: model.id,
      envName: slot.envName
    });
  }
}

const catalog = {
  models: discovered.map(toCodexModelInfo)
};
const registry = {
  provider: "xingchi-router",
  upstream: UPSTREAM_BASE,
  models: discovered.map((item) => ({
    slug: item.slug,
    upstreamModelId: item.upstreamModelId,
    envName: item.envName,
    keyLabel: item.keyLabel,
    displayName: "[" + item.keyLabel + "] " + item.name,
    id: item.id
  }))
};

const catalogTemp = CATALOG_PATH + ".tmp";
const registryTemp = REGISTRY_PATH + ".tmp";
writeFileSync(catalogTemp, JSON.stringify(catalog, null, 2) + "\n", { mode: 0o600 });
writeFileSync(registryTemp, JSON.stringify(registry, null, 2) + "\n", { mode: 0o600 });
renameSync(catalogTemp, CATALOG_PATH);
renameSync(registryTemp, REGISTRY_PATH);
chmodSync(CATALOG_PATH, 0o600);
chmodSync(REGISTRY_PATH, 0o600);

if (discovered.length) {
  const preferred = discovered.find((item) => item.keyIndex === 1 && item.id === "gpt-6.1-sol")
    || discovered[0];
  const existingConfig = existsSync(CONFIG_PATH) ? readFileSync(CONFIG_PATH, "utf8") : "";
  const mergedConfig = mergeCodexConfig(existingConfig, preferred.slug);
  const configTemp = CONFIG_PATH + ".tmp";
  writeFileSync(configTemp, mergedConfig, { mode: 0o600 });
  renameSync(configTemp, CONFIG_PATH);
  chmodSync(CONFIG_PATH, 0o600);
  console.log("Codex catalog ready: " + discovered.length + " selectable model(s).");
  console.log("Default: " + preferred.slug);
} else {
  console.log("No Xingchi models found. The browser workbench will still start so the setup can be diagnosed.");
  console.log("Add Codespaces secrets XINGCHI_API_KEY and/or XINGCHI_API_KEY_2, then rebuild the Codespace.");
}

const routerHealthUrl = "http://" + HOST + ":" + ROUTER_PORT + "/health";
if (!(await waitForService(routerHealthUrl, "codex-xingchi-router"))) {
  startRouterWithSecrets();
}
const routerHealth = await waitForService(routerHealthUrl, "codex-xingchi-router");

const workbenchHealthUrl = "http://127.0.0.1:" + WORKBENCH_PORT + "/api/health";
if (!(await waitForService(workbenchHealthUrl, "codex-workbench"))) {
  const safeEnv = { ...process.env };
  delete safeEnv.XINGCHI_API_KEY;
  delete safeEnv.XINGCHI_API_KEY_2;
  safeEnv.CODEX_WORKBENCH_PORT = String(WORKBENCH_PORT);
  startDetached(WORKBENCH_PATH, safeEnv);
}
const workbenchHealth = await waitForService(workbenchHealthUrl, "codex-workbench");

console.log("");
console.log("Xingchi router: " + (routerHealth ? "ready" : "not responding"));
console.log("Codex Workbench: " + (workbenchHealth ? "ready on private Codespaces port " + WORKBENCH_PORT : "not responding"));
console.log("Secret values were not written to any files or passed to Codex shell commands.");
if (!workbenchHealth) process.exitCode = 1;
