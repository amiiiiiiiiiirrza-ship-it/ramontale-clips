#!/usr/bin/env node
/**
 * Local Codex -> Xingchi Responses API router.
 *
 * The registry contains only model IDs and environment-variable names.
 * Actual API keys are read from process.env on each request and are never
 * written to disk or logged.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";

const HOST = "127.0.0.1";
const PORT = Number(process.env.XINGCHI_ROUTER_PORT || 48721);
const UPSTREAM_BASE = "https://api.xingchiapi.com/v1";
const CODEX_HOME = process.env.CODEX_HOME || join(homedir(), ".codex");
const REGISTRY_PATH = process.env.ROUTER_REGISTRY_PATH || join(CODEX_HOME, "xingchi-router-registry.json");
const MAX_BODY_BYTES = 64 * 1024 * 1024;

async function readKeyMaterial() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return {
      key1: typeof value.key1 === "string" ? value.key1 : "",
      key2: typeof value.key2 === "string" ? value.key2 : ""
    };
  } catch {
    return { key1: "", key2: "" };
  }
}

const keyMaterial = await readKeyMaterial();

function readRegistry() {
  try {
    const value = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
    return Array.isArray(value.models) ? value : { models: [] };
  } catch {
    return { models: [] };
  }
}

function sendJson(res, status, value) {
  const data = Buffer.from(JSON.stringify(value));
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": data.length,
    "cache-control": "no-store",
    "access-control-allow-origin": "*"
  });
  res.end(data);
}

async function readBody(req) {
  const chunks = [];
  let length = 0;

  for await (const chunk of req) {
    length += chunk.length;
    if (length > MAX_BODY_BYTES) {
      const error = new Error("Request body exceeds the configured limit.");
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

function safeUpstreamHeaders(upstreamHeaders) {
  const headers = {};
  for (const name of [
    "content-type",
    "cache-control",
    "x-request-id",
    "openai-processing-ms",
    "retry-after"
  ]) {
    const value = upstreamHeaders.get(name);
    if (value) headers[name] = value;
  }
  headers["cache-control"] ??= "no-store";
  headers["access-control-allow-origin"] = "*";
  return headers;
}

const server = createServer(async (req, res) => {
  const requestUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = requestUrl.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type, openai-beta, x-client-request-id"
    });
    res.end();
    return;
  }

  if (req.method === "GET" && pathname === "/health") {
    const registry = readRegistry();
    sendJson(res, 200, {
      service: "codex-xingchi-router",
      ok: registry.models.length > 0,
      models: registry.models.length,
      configuredKeys: [keyMaterial.key1, keyMaterial.key2].filter(Boolean).length
    });
    return;
  }

  if (req.method === "GET" && pathname === "/v1/models") {
    const registry = readRegistry();
    sendJson(res, 200, {
      object: "list",
      data: registry.models.map((item) => ({
        id: item.slug,
        object: "model",
        created: 0,
        owned_by: item.keyLabel
      }))
    });
    return;
  }

  if (req.method !== "POST" || !pathname.startsWith("/v1/")) {
    sendJson(res, 404, { error: { message: "Route not found." } });
    return;
  }

  let payload;
  try {
    const raw = await readBody(req);
    payload = JSON.parse(raw);
  } catch (error) {
    sendJson(res, error.statusCode || 400, {
      error: { message: error.statusCode === 413 ? error.message : "Request body must be valid JSON." }
    });
    return;
  }

  if (!payload || typeof payload !== "object" || typeof payload.model !== "string") {
    sendJson(res, 400, { error: { message: "A model slug is required." } });
    return;
  }

  const registry = readRegistry();
  const route = registry.models.find((item) => item.slug === payload.model);

  if (!route) {
    sendJson(res, 400, {
      error: { message: "The selected model is not in the current Xingchi catalog. Refresh the catalog and restart Codex." }
    });
    return;
  }

  const apiKey = route.envName === "XINGCHI_API_KEY" ? keyMaterial.key1 : keyMaterial.key2;
  if (!apiKey) {
    sendJson(res, 503, {
      error: { message: `The Codespaces secret ${route.envName} is missing. Add it and restart the Codespace.` }
    });
    return;
  }

  payload.model = route.upstreamModelId;

  const upstreamPath = pathname.slice(3); // Strip "/v1"; the upstream base already ends in "/v1".
  const upstreamUrl = `${UPSTREAM_BASE}${upstreamPath}${requestUrl.search}`;
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const headers = {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
      accept: req.headers.accept || "text/event-stream, application/json"
    };
    if (typeof req.headers["x-openai-actor-authorization"] === "string") {
      headers["x-openai-actor-authorization"] = req.headers["x-openai-actor-authorization"];
    }
    if (typeof req.headers["user-agent"] === "string") {
      headers["user-agent"] = req.headers["user-agent"];
    }
    if (typeof req.headers["openai-beta"] === "string") {
      headers["openai-beta"] = req.headers["openai-beta"];
    }
    if (typeof req.headers["x-client-request-id"] === "string") {
      headers["x-client-request-id"] = req.headers["x-client-request-id"];
    }

    const upstream = await fetch(upstreamUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      redirect: "manual",
      signal: controller.signal
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      sendJson(res, 502, { error: { message: "Xingchi returned an unexpected redirect; it was blocked for credential safety." } });
      return;
    }

    res.writeHead(upstream.status, safeUpstreamHeaders(upstream.headers));
    if (!upstream.body) {
      res.end();
      return;
    }

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    if (res.destroyed) return;
    sendJson(res, 502, {
      error: {
        message: controller.signal.aborted
          ? "The request was cancelled."
          : "Could not reach the Xingchi Responses API."
      }
    });
  }
});

server.on("error", (error) => {
  // Avoid logging request data or environment values.
  console.error(`Codex Xingchi router failed to start: ${error.code || "SERVER_ERROR"}`);
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`Codex Xingchi router ready on ${HOST}:${PORT}`);
});
