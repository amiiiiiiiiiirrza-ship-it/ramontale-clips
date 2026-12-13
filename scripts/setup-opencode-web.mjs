#!/usr/bin/env node
/**
 * Fetches the public model IDs available to each Xingchi key and writes a local
 * OpenCode configuration with two separate providers.
 *
 * Required environment variables:
 *   XINGCHI_API_KEY   - first Xingchi key
 *   XINGCHI_API_KEY_2 - second Xingchi key
 *
 * Secret values are only sent as Bearer headers. They are never printed or written.
 */
import {
  chmodSync,
  copyFileSync,
  existsSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";

const baseURL = "https://api.xingchiapi.com/v1";
const outputPath = join(process.cwd(), "opencode.json");
const tempPath = `${outputPath}.tmp`;

const keySlots = [
  {
    providerID: "xingchi-key1",
    providerName: "Xingchi — Key 1",
    envName: "XINGCHI_API_KEY",
  },
  {
    providerID: "xingchi-key2",
    providerName: "Xingchi — Key 2",
    envName: "XINGCHI_API_KEY_2",
  },
];

function extractModels(payload) {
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

    unique.set(id, { id, name });
  }

  return [...unique.values()].sort((a, b) => a.id.localeCompare(b.id));
}

async function fetchModels(slot, apiKey) {
  const response = await fetch(`${baseURL}/models`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(20000),
  });

  console.log(`${slot.providerName}: HTTP ${response.status}`);

  if (!response.ok) {
    // Do not display a provider response body; it could contain sensitive data.
    throw new Error(`${slot.envName} could not read the model catalog (HTTP ${response.status}).`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`${slot.envName} returned invalid JSON from /models.`);
  }

  const models = extractModels(payload);
  if (!models.length) {
    throw new Error(`${slot.envName} returned no model IDs in the expected OpenAI-compatible format.`);
  }

  console.log(`  Found ${models.length} model(s).`);
  return models;
}

const configuredSlots = [];
for (const slot of keySlots) {
  const apiKey = process.env[slot.envName];

  if (!apiKey) {
    console.log(`${slot.providerName}: missing environment variable; this provider will be skipped.`);
    continue;
  }

  const models = await fetchModels(slot, apiKey);

  const modelMap = {};
  for (const model of models) {
    modelMap[model.id] = {
      name: model.name,
      modelID: model.id,
    };
  }

  configuredSlots.push({
    slot,
    models,
    config: {
      name: slot.providerName,
      env: [slot.envName],
      package: "@opencode/ai/providers/openai-compatible/responses",
      settings: {
        baseURL,
        transport: "http",
      },
      models: modelMap,
    },
  });
}

if (!configuredSlots.length) {
  console.error("No Xingchi keys were found. Add Codespaces secrets and restart the Codespace.");
  process.exit(1);
}

const defaultSlot = configuredSlots.find(({ slot }) => slot.providerID === "xingchi-key1")
  ?? configuredSlots[0];
const preferredDefaultModel = defaultSlot.models.find(({ id }) => id === "gpt-6.1-sol")
  ?? defaultSlot.models[0];

const config = {
  "$schema": "https://opencode.ai/config.json",
  model: `${defaultSlot.slot.providerID}/${preferredDefaultModel.id}`,
  providers: Object.fromEntries(
    configuredSlots.map(({ slot, config: providerConfig }) => [slot.providerID, providerConfig]),
  ),
};

if (existsSync(outputPath)) {
  const backupPath = join(dirname(outputPath), `${basename(outputPath)}.backup`);
  if (!existsSync(backupPath)) {
    copyFileSync(outputPath, backupPath);
    chmodSync(backupPath, 0o600);
    console.log("Existing opencode.json backed up to opencode.json.backup.");
  } else {
    console.log("Existing opencode.json.backup was preserved.");
  }
}

writeFileSync(tempPath, `${JSON.stringify(config, null, 2)}\n`, {
  encoding: "utf8",
  mode: 0o600,
});
chmodSync(tempPath, 0o600);
renameSync(tempPath, outputPath);
chmodSync(outputPath, 0o600);

console.log("");
console.log(`Wrote local OpenCode configuration: ${outputPath}`);
console.log(`Default model: ${config.model}`);
console.log("Available model prefixes:");
for (const { slot, models } of configuredSlots) {
  console.log(`  ${slot.providerID}/  (${slot.providerName}; ${models.length} models)`);
}
if (configuredSlots.length < keySlots.length) {
  console.log("");
  console.log("One key is missing. Add its Codespaces secret and rerun this script to include it.");
}
console.log("No API key was printed or written to opencode.json.");
