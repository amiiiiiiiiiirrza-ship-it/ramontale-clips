#!/usr/bin/env node
/**
 * Codespaces startup:
 *  1. Read the model catalog from each available Xingchi key.
 *  2. Create one Codex model catalog with distinct entries for both keys.
 *  3. Configure one local Codex provider that routes by the selected model slug.
 *  4. Start the loopback-only router.
 *
 * Secret values are never written to files or printed.
 */
import { spawn } from "node:child_process";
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

const PORT = Number(process.env.XINGCHI_ROUTER_PORT || 48721);
const HOST = "127.0.0.1";
const UPSTREAM_BASE = "https://api.xingchiapi.com/v1";
const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex");
const CONFIG_PATH = join(CODEX_HOME, "config.toml");
const CATALOG_PATH = join(CODEX_HOME, "xingchi-models.json");
const REGISTRY_PATH = join(CODEX_HOME, "xingchi-router-registry.json");
const ROUTER_PATH = join(process.cwd(), "scripts", "codex-xingchi-router.mjs");

const keySlots = [
  { keyIndex: 1, envName: "XINGCHI_API_KEY", keyLabel: "Key 1" },
  { keyIndex: 2, envName: "XINGCHI_API_KEY_2", keyLabel: "Key 2" }
];

function extractModelRows(payload) {
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.models)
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
    console.log(`${slot.keyLabel}: secret ${slot.envName} not set; skipped.`);
    return [];
  }

  try {
    const response = await fetch(`${UPSTREAM_BASE}/models`, {
      method: "GET",
      headers: {
        authorization: `Bearer ${key}`,
        accept: "application/json"
      },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      console.log(`${slot.keyLabel}: model catalog request returned HTTP ${response.status}; skipped.`);
      return [];
    }

    const payload = await response.json();
    const models = extractModelRows(payload);
    console.log(`${slot.keyLabel}: found ${models.length} model(s).`);
    return models.map((model) => ({ ...model, ...slot }));
  } catch {
    console.log(`${slot.keyLabel}: could not read the model catalog (network or response error); skipped.`);
    return [];
  }
}

function toCodexModelInfo(item, index) {
  const title = item.name === item.id ? item.id : `${item.name} (${item.id})`;
  return {
    slug: item.slug,
    display_name: `[${item.keyLabel}] ${title}`,
    description: `Xingchi API ${item.keyLabel}; upstream model: ${item.id}`,
    default_reasoning_level: null,
    supported_reasoning_levels: [],
    shell_type: "unified_exec",
    visibility: "list",
    supported_in_api: true,
    priority: index,
    additional_speed_tiers: [],
    service_tiers: [],
    availability_nux: null,
    upgrade: null,
    include_skills_usage_instructions: true,
    include_plugin_usage_instructions: true,
    include_apps_usage_instructions: true,
    supports_reasoning_summary_parameter: false,
    default_reasoning_summary: "none",
    support_verbosity: false,
    default_verbosity: null,
    apply_patch_tool_type: null,
    web_search_tool_type: "text",
    truncation_policy: { mode: "tokens", limit: 12000 },
    supports_image_detail_original: false,
    context_window: item.contextWindow,
    effective_context_window_percent: 95,
    experimental_supported_tools: [],
    input_modalities: ["text"],
    supports_search_tool: false
  };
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
    `model = ${tomlString(defaultModel)}`,
    'model_provider = "xingchi-router"',
    `model_catalog_json = ${tomlString(CATALOG_PATH)}`,
    ""
  ].join("\n");

  const provider = [
    "",
    "[model_providers.xingchi-router]",
    'name = "Xingchi (both API keys)"',
    `base_url = ${tomlString(`http://${HOST}:${PORT}/v1`)}`,
    'wire_api = "responses"',
    "requires_openai_auth = false",
    "supports_websockets = false",
    "request_max_retries = 2",
    "stream_max_retries = 3",
    ""
  ].join("\n");

  const preserved = kept.join("\n").trim();
  return `${root}${preserved ? `\n${preserved}\n` : ""}${provider}`;
}

async function waitForRouter() {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const response = await fetch(`http://${HOST}:${PORT}/health`, {
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        const health = await response.json();
        if (health.service === "codex-xingchi-router" && health.ok) return health;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return null;
}

mkdirSync(CODEX_HOME, { recursive: true, mode: 0o700 });

const discovered = [];
for (const slot of keySlots) {
  const models = await fetchModels(slot);
  for (const model of models) {
    const alias = `xc-key${slot.keyIndex}-${Buffer.from(model.id).toString("base64url")}`;
    discovered.push({
      ...model,
      slug: alias,
      upstreamModelId: model.id,
      envName: slot.envName
    });
  }
}

if (!discovered.length) {
  console.log("");
  console.log("Codex router not configured: no usable Xingchi model catalog was found.");
  console.log("Add Codespaces secrets XINGCHI_API_KEY and/or XINGCHI_API_KEY_2, then restart the Codespace.");
  process.exit(0);
}

const catalog = {
  models: discovered.map(toCodexModelInfo)
};
const registry = {
  provider: "xingchi-router",
  upstream: UPSTREAM_BASE,
  models: discovered.map(({ slug, upstreamModelId, envName, keyLabel }) => ({
    slug,
    upstreamModelId,
    envName,
    keyLabel
  }))
};

const preferred = discovered.find((item) => item.keyIndex === 1 && item.id === "gpt-6.1-sol")
  ?? discovered[0];

const catalogTemp = `${CATALOG_PATH}.tmp`;
const registryTemp = `${REGISTRY_PATH}.tmp`;
writeFileSync(catalogTemp, `${JSON.stringify(catalog, null, 2)}\n`, { mode: 0o600 });
writeFileSync(registryTemp, `${JSON.stringify(registry, null, 2)}\n`, { mode: 0o600 });
renameSync(catalogTemp, CATALOG_PATH);
renameSync(registryTemp, REGISTRY_PATH);
chmodSync(CATALOG_PATH, 0o600);
chmodSync(REGISTRY_PATH, 0o600);

const existingConfig = existsSync(CONFIG_PATH) ? readFileSync(CONFIG_PATH, "utf8") : "";
const mergedConfig = mergeCodexConfig(existingConfig, preferred.slug);
const configTemp = `${CONFIG_PATH}.tmp`;
writeFileSync(configTemp, mergedConfig, { mode: 0o600 });
renameSync(configTemp, CONFIG_PATH);
chmodSync(CONFIG_PATH, 0o600);

const current = await waitForRouter();
if (!current) {
  const child = spawn(process.execPath, [ROUTER_PATH], {
    cwd: process.cwd(),
    env: process.env,
    detached: true,
    stdio: "ignore"
  });
  child.unref();
}

const health = await waitForRouter();
console.log("");
if (!health) {
  console.log("Model catalog and Codex config were written, but the local router did not start.");
  console.log("Check the Codespaces creation/start log for the router process error.");
  process.exitCode = 1;
} else {
  console.log(`Codex model catalog ready: ${discovered.length} entries.`);
  console.log(`Providers merged: ${[...new Set(discovered.map((item) => item.keyLabel))].join(", ")}.`);
  console.log(`Codex default model: ${preferred.slug}`);
  console.log("Codex configuration is ready. API key values were not saved or printed.");
}
