#!/usr/bin/env node
/**
 * Read-only model-catalog check for two Xingchi keys.
 * Prints only model IDs and HTTP status; never prints keys or raw response bodies.
 */
const baseUrl = "https://api.xingchiapi.com/v1";
const credentials = [
  ["Key 1", "XINGCHI_API_KEY"],
  ["Key 2", "XINGCHI_API_KEY_2"],
];

const allIds = new Set();

for (const [label, envName] of credentials) {
  const key = process.env[envName];
  console.log(`\n${label} (${envName})`);

  if (!key) {
    console.log("  MISSING: set this Codespaces secret and restart the Codespace.");
    continue;
  }

  try {
    const response = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });

    console.log(`  HTTP ${response.status}`);
    if (!response.ok) {
      // Do not print the provider's raw error body: it may contain sensitive diagnostics.
      console.log("  Could not read the model catalog. Check the key and provider access.");
      continue;
    }

    const payload = await response.json();
    const rows = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.models)
        ? payload.models
        : [];

    const ids = [...new Set(rows.map((item) => item?.id ?? item?.name).filter((value) => typeof value === "string" && value.length))].sort();

    if (!ids.length) {
      console.log("  No model IDs were returned in the expected OpenAI-compatible format.");
      continue;
    }

    for (const id of ids) {
      console.log(`  - ${id}`);
      allIds.add(id);
    }
    console.log(`  Total for this key: ${ids.length}`);
  } catch {
    console.log("  NETWORK ERROR: request failed or timed out.");
  }
}

console.log(`\nUnique model IDs across available keys: ${allIds.size}`);
