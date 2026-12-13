#!/usr/bin/env node
/**
 * Browser workbench for Codex CLI.
 * Keep the GitHub Codespaces forwarded port PRIVATE.
 *
 * The Codex child process deliberately does not inherit Xingchi secrets.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

const HOST = "0.0.0.0";
const PORT = Number(process.env.CODEX_WORKBENCH_PORT || 4173);
const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex");
const CODEX_BIN = join(homedir(), ".local", "bin", "codex");
const REGISTRY_PATH = join(CODEX_HOME, "xingchi-router-registry.json");
const HTML_PATH = join(process.cwd(), "web", "codex-workbench.html");
const WORKSPACE = process.cwd();
const MAX_BODY_BYTES = 64 * 1024;
let activeChild = null;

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
      busy: Boolean(activeChild)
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

  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (activeChild) {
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
