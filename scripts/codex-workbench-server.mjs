#!/usr/bin/env node
/**
 * Browser workbench for Codex CLI.
 * Keep the GitHub Codespaces forwarded port PRIVATE.
 *
 * The Codex child process deliberately does not inherit Xingchi secrets.
 */
import { createServer } from "node:http";
import { chmodSync, existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

const HOST = "0.0.0.0";
const PORT = Number(process.env.CODEX_WORKBENCH_PORT || 4173);
const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex");
const CODEX_BIN = join(homedir(), ".local", "bin", "codex");
const REGISTRY_PATH = join(CODEX_HOME, "xingchi-router-registry.json");
const CATALOG_PATH = join(CODEX_HOME, "xingchi-models.json");
const CONFIG_PATH = join(CODEX_HOME, "config.toml");
const AUDIT_PATH = join(CODEX_HOME, "xingchi-model-audit.json");
const HTML_PATH = join(process.cwd(), "web", "codex-workbench.html");
const WORKSPACE = process.cwd();
const MAX_BODY_BYTES = 64 * 1024;
let activeChild = null;
let auditActive = false;

function readRegistry() {
  try {
    const value = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
    return Array.isArray(value.models) ? value : { models: [] };
  } catch {
    return { models: [] };
  }
}

function json(res, status, value) {
  const data = Buffer.from(JSON.stringify(value));
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": data.length,
    "cache-control": "no-store"
  });
  res.end(data);
}

async function bodyJson(req) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) throw new Error("Request body is too large.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sse(res, event) {
  if (res.destroyed || res.writableEnded) return;
  res.write("data: " + JSON.stringify(event) + "\n\n");
}

function parseJsonLines(chunk, carry, callback) {
  const combined = carry + chunk;
  const lines = combined.split(/\r?\n/);
  const rest = lines.pop() || "";
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      callback(JSON.parse(line));
    } catch {
      callback({ type: "codex.output", text: line });
    }
  }
  return rest;
}


function safeDiagnostic(value) {
  return String(value || "")
    .replace(/sk-[A-Za-z0-9_-]{8,}/g, "[REDACTED]")
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .slice(0, 1200);
}

function runModelProbe(model) {
  return new Promise((resolve) => {
    const args = [
      "--ask-for-approval", "never",
      "exec",
      "--ephemeral",
      "--json",
      "--cd", WORKSPACE,
      "--model", model.slug,
      "--sandbox", "read-only",
      "--trust",
      "Reply with exactly OK. Do not use tools, run commands, or access project files."
    ];
    const childEnv = { ...process.env };
    delete childEnv.XINGCHI_API_KEY;
    delete childEnv.XINGCHI_API_KEY_2;
    delete childEnv.OPENAI_API_KEY;
    delete childEnv.CODEX_API_KEY;

    let carry = "";
    let stderr = "";
    let sawMessage = false;
    let sawCompleted = false;
    let eventError = "";
    let finished = false;
    let timedOut = false;
    let timer;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve(result);
    };

    const child = spawn(CODEX_BIN, args, {
      cwd: WORKSPACE,
      env: childEnv,
      stdio: ["ignore", "pipe", "pipe"]
    });

    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      carry = parseJsonLines(chunk, carry, (event) => {
        if (event.type === "item.completed" && event.item?.type === "agent_message" &&
            typeof event.item.text === "string" && event.item.text.trim()) {
          sawMessage = true;
        }
        if (event.type === "turn.completed") sawCompleted = true;
        if (event.type === "turn.failed" || event.type === "error" || event.type === "codex.error") {
          eventError = event.message || event.error?.message || eventError || event.type;
        }
      });
    });

    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk) => {
      stderr = (stderr + chunk).slice(-6000);
    });

    child.on("error", (error) => {
      finish({
        status: "inconclusive",
        permanent: false,
        reason: safeDiagnostic("Codex process error: " + (error.code || error.message))
      });
    });

    child.on("close", (code) => {
      if (carry.trim()) {
        try {
          const event = JSON.parse(carry);
          if (event.type === "turn.completed") sawCompleted = true;
          if (event.type === "item.completed" && event.item?.type === "agent_message" &&
              typeof event.item.text === "string" && event.item.text.trim()) sawMessage = true;
          if (event.type === "turn.failed" || event.type === "error") {
            eventError = event.message || event.error?.message || eventError || event.type;
          }
        } catch {}
      }
      const diagnostic = safeDiagnostic(eventError || stderr || (timedOut ? "Timed out after 35 seconds." : "Codex did not complete a response."));
      if (!timedOut && code === 0 && sawCompleted && sawMessage) {
        finish({ status: "passed", permanent: false, reason: "" });
        return;
      }
      const permanent = /(model_not_found|not supported by any configured account|unknown model|invalid model|model.{0,80}(retired|disabled|unavailable|unsupported|not supported|not found)|unsupported.{0,80}model)/i.test(diagnostic);
      finish({
        status: permanent ? "failed_permanent" : "inconclusive",
        permanent,
        reason: diagnostic || ("Codex exit code " + code)
      });
    });

    timer = setTimeout(() => {
      timedOut = true;
      try { child.kill("SIGTERM"); } catch {}
      setTimeout(() => {
        if (!finished) {
          try { child.kill("SIGKILL"); } catch {}
          finish({ status: "inconclusive", permanent: false, reason: "Timed out after 35 seconds." });
        }
      }, 1200);
    }, 35000);
  });
}

function makeCodexCatalogEntry(item, index) {
  return {
    slug: item.slug,
    display_name: item.displayName,
    description: "Xingchi API " + item.keyLabel + "; upstream model: " + item.upstreamModelId,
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
}

function writePrivateJson(path, value) {
  const temporaryPath = path + ".tmp";
  writeFileSync(temporaryPath, JSON.stringify(value, null, 2) + "\n", { mode: 0o600 });
  renameSync(temporaryPath, path);
  chmodSync(path, 0o600);
}

function applyAuditResults(registry, results) {
  const kept = [];
  const removed = [];
  const protectedGroups = [];
  const labels = [...new Set(registry.models.map((item) => item.keyLabel))];

  for (const label of labels) {
    const group = registry.models.filter((item) => item.keyLabel === label);
    const groupResults = results.filter((item) => item.keyLabel === label);
    const passCount = groupResults.filter((item) => item.status === "passed").length;

    // Never wipe a whole key group because a provider, key, or proxy is broken.
    if (passCount === 0) {
      kept.push(...group);
      protectedGroups.push(label);
      continue;
    }

    const removable = new Set(
      groupResults.filter((item) => item.status === "failed_permanent").map((item) => item.slug)
    );
    for (const item of group) {
      if (removable.has(item.slug)) removed.push(item);
      else kept.push(item);
    }
  }

  if (kept.length) {
    const preferred = kept.find((item) => item.keyLabel === "Key 1" && item.upstreamModelId === "gpt-6.1-sol") || kept[0];
    writePrivateJson(CATALOG_PATH, { models: kept.map(makeCodexCatalogEntry) });
    writePrivateJson(REGISTRY_PATH, { ...registry, models: kept });

    if (existsSync(CONFIG_PATH)) {
      let config = readFileSync(CONFIG_PATH, "utf8");
      const modelLine = "model = " + JSON.stringify(preferred.slug);
      if (/^model\s*=.*$/m.test(config)) config = config.replace(/^model\s*=.*$/m, modelLine);
      else config = modelLine + "\n" + config;
      const temporaryPath = CONFIG_PATH + ".tmp";
      writeFileSync(temporaryPath, config, { mode: 0o600 });
      renameSync(temporaryPath, CONFIG_PATH);
      chmodSync(CONFIG_PATH, 0o600);
    }
  }

  return { kept, removed, protectedGroups };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://" + HOST + ":" + PORT);

  if (req.method === "GET" && url.pathname === "/") {
    try {
      const html = readFileSync(HTML_PATH);
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "content-length": html.length,
        "cache-control": "no-store"
      });
      res.end(html);
    } catch {
      json(res, 500, { error: "Workbench page is missing." });
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    const registry = readRegistry();
    let routerReady = false;
    let configuredKeys = 0;
    try {
      const routerResponse = await fetch("http://127.0.0.1:48721/health", {
        signal: AbortSignal.timeout(900)
      });
      if (routerResponse.ok) {
        const routerHealth = await routerResponse.json();
        routerReady = routerHealth.service === "codex-xingchi-router";
        configuredKeys = Number.isInteger(routerHealth.configuredKeys) ? routerHealth.configuredKeys : 0;
      }
    } catch {}
    json(res, 200, {
      service: "codex-workbench",
      ok: registry.models.length > 0 && routerReady,
      provider: "Xingchi",
      models: registry.models.length,
      configuredKeys,
      routerReady,
      busy: Boolean(activeChild) || auditActive
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/models") {
    const registry = readRegistry();
    json(res, 200, {
      models: registry.models.map((item) => ({
        slug: item.slug,
        name: item.displayName,
        keyLabel: item.keyLabel,
        modelId: item.upstreamModelId
      }))
    });
    return;
  }


  if (req.method === "POST" && url.pathname === "/api/audit") {
    if (activeChild || auditActive) {
      json(res, 409, { error: "Wait until the current Codex operation finishes." });
      return;
    }

    const registry = readRegistry();
    if (!registry.models.length) {
      json(res, 409, { error: "There are no models to test." });
      return;
    }

    auditActive = true;
    res.writeHead(200, {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "connection": "keep-alive",
      "x-accel-buffering": "no"
    });
    res.flushHeaders?.();

    const results = new Array(registry.models.length);
    let nextIndex = 0;
    let completed = 0;
    const worker = async () => {
      while (true) {
        const index = nextIndex++;
        if (index >= registry.models.length) return;
        const model = registry.models[index];
        let result;
        try {
          result = await runModelProbe(model);
        } catch (error) {
          result = { status: "inconclusive", permanent: false, reason: safeDiagnostic(error.message) };
        }
        results[index] = {
          slug: model.slug,
          keyLabel: model.keyLabel,
          displayName: model.displayName,
          status: result.status,
          reason: result.reason
        };
        completed++;
        sse(res, {
          type: "audit.progress",
          completed,
          total: registry.models.length,
          model: model.displayName,
          keyLabel: model.keyLabel,
          status: result.status,
          reason: result.reason
        });
      }
    };

    try {
      await Promise.all(Array.from(
        { length: Math.min(3, registry.models.length) },
        () => worker()
      ));

      const applied = applyAuditResults(registry, results);
      const summary = {
        type: "audit.completed",
        total: registry.models.length,
        passed: results.filter((item) => item.status === "passed").length,
        removed: applied.removed.length,
        kept: applied.kept.length,
        inconclusive: results.filter((item) => item.status === "inconclusive").length,
        protectedGroups: applied.protectedGroups
      };
      writePrivateJson(AUDIT_PATH, { checkedAt: new Date().toISOString(), summary, results });
      sse(res, summary);
    } catch (error) {
      sse(res, { type: "audit.error", message: safeDiagnostic(error.message || error) });
    } finally {
      auditActive = false;
      res.end();
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (activeChild || auditActive) {
      json(res, 409, { error: "A Codex run is already active." });
      return;
    }

    let input;
    try {
      input = await bodyJson(req);
    } catch {
      json(res, 400, { error: "Invalid request body." });
      return;
    }

    const message = typeof input?.message === "string" ? input.message.trim() : "";
    const model = typeof input?.model === "string" ? input.model : "";
    const threadId = typeof input?.threadId === "string" ? input.threadId : "";

    if (!message || message.length > 20000) {
      json(res, 400, { error: "The prompt is empty or too long." });
      return;
    }

    const registry = readRegistry();
    if (!registry.models.some((item) => item.slug === model)) {
      json(res, 400, { error: "The selected model is not in the current catalog. Restart the Codespace." });
      return;
    }

    if (threadId && !/^[0-9a-f-]{36}$/i.test(threadId)) {
      json(res, 400, { error: "Invalid conversation ID." });
      return;
    }

    const sharedFlags = [
      "--json",
      "--cd", WORKSPACE,
      "--model", model,
      "--sandbox", "workspace-write",
      "--trust",
      "--config", "sandbox_workspace_write.network_access=true"
    ];
    // Codex treats --ask-for-approval as a global CLI option; place it before "exec".
    const args = threadId
      ? ["--ask-for-approval", "never", "exec", "resume", threadId, ...sharedFlags, message]
      : ["--ask-for-approval", "never", "exec", ...sharedFlags, message];

    res.writeHead(200, {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "connection": "keep-alive",
      "x-accel-buffering": "no"
    });
    res.flushHeaders?.();

    const childEnv = { ...process.env };
    delete childEnv.XINGCHI_API_KEY;
    delete childEnv.XINGCHI_API_KEY_2;
    delete childEnv.OPENAI_API_KEY;
    delete childEnv.CODEX_API_KEY;

    const child = spawn(CODEX_BIN, args, {
      cwd: WORKSPACE,
      env: childEnv,
      stdio: ["ignore", "pipe", "pipe"]
    });
    activeChild = child;

    let stdoutCarry = "";
    let stderrSeen = false;

    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdoutCarry = parseJsonLines(chunk, stdoutCarry, (event) => sse(res, event));
    });

    child.stderr.on("data", () => {
      // Do not forward raw diagnostics; they may contain sensitive process details.
      stderrSeen = true;
    });

    child.on("error", () => {
      sse(res, { type: "codex.error", message: "Codex could not be started. Check the CLI installation." });
      if (activeChild === child) activeChild = null;
      res.end();
    });

    child.on("close", (code) => {
      if (stdoutCarry.trim()) {
        try {
          sse(res, JSON.parse(stdoutCarry));
        } catch {
          sse(res, { type: "codex.output", text: stdoutCarry });
        }
      }
      sse(res, {
        type: "codex.process_exit",
        exit_code: code,
        diagnostics_available: stderrSeen
      });
      if (activeChild === child) activeChild = null;
      res.end();
    });

    return;
  }

  json(res, 404, { error: "Not found." });
});

server.on("error", (error) => {
  console.error("Codex Workbench failed to start: " + (error.code || "SERVER_ERROR"));
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log("Codex Workbench listening on port " + PORT);
});
