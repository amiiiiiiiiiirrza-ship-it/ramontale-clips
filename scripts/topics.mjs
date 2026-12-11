#!/usr/bin/env node
// Log of topics that already have a finished video, so new suggestions never repeat one.
// Stored in the plugin folder: EXTENSION/data/made-topics.json. A backup copy is kept in
// WORK/made-topics.json, because a plugin update can replace the plugin folder. Reads merge both.
//
//   node topics.mjs list                      every made topic, newest first
//   node topics.mjs recent [n]                the last n (default 3): what we are working on now
//   node topics.mjs check "<topic idea>"      is this idea already made? prints the close matches
//   node topics.mjs add --slug s --title "t" --category c --style normal|real --keywords "a,b,c"
// Options: --work <dir> (default ~/RamonTale-Clips)
// Prints JSON. `check` exits 0 with {"repeat":false} or {"repeat":true,"matches":[...]}.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXTENSION = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const WORK = opt("work") ?? join(homedir(), "RamonTale-Clips");
const FILES = [join(EXTENSION, "data", "made-topics.json"), join(WORK, "made-topics.json")];

const readOne = (f) => { try { return JSON.parse(readFileSync(f, "utf8")).topics ?? []; } catch { return []; } };
const load = () => {
  const bySlug = new Map();
  for (const f of FILES) for (const t of readOne(f)) if (!bySlug.has(t.slug)) bySlug.set(t.slug, t);
  return [...bySlug.values()].sort((a, b) => (b.made ?? "").localeCompare(a.made ?? ""));
};
const save = (topics) => {
  const body = JSON.stringify({ note: "Topics that already have a finished video. Written by scripts/topics.mjs.", topics }, null, 2) + "\n";
  const wrote = [];
  for (const f of FILES) {
    if (f.startsWith(WORK) && !existsSync(WORK)) continue;
    try { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, body); wrote.push(f); } catch { /* read-only copy: skip */ }
  }
  return wrote;
};
const out = (o, code = 0) => { console.log(JSON.stringify(o, null, 2)); process.exit(code); };

// Words that say nothing about the topic.
const STOP = new Set("a an the of to and or in on for with how why what is are does do you your it its works work made make build built from into by at this that".split(" "));
const words = (s) => (s ?? "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ")
  .map((w) => w.replace(/(ies)$/, "y").replace(/(s)$/, "")).filter((w) => w.length > 2 && !STOP.has(w));

const cmd = args[0];
const topics = load();

if (cmd === "list") out({ count: topics.length, topics });

if (cmd === "recent") {
  const n = Number(args[1]) || 3;
  out({ recent: topics.slice(0, n) });
}

if (cmd === "check") {
  const idea = args.slice(1).filter((a) => !a.startsWith("--")).join(" ");
  if (!idea) out({ error: "usage: check \"<topic idea>\"" }, 1);
  const q = new Set(words(idea));
  const matches = topics.map((t) => {
    const own = new Set([...words(t.title), ...words(t.slug.replace(/-/g, " ")), ...(t.keywords ?? []).flatMap(words)]);
    const shared = [...q].filter((w) => own.has(w));
    return { slug: t.slug, title: t.title, shared };
  }).filter((m) => m.shared.length > 0).sort((a, b) => b.shared.length - a.shared.length);
  out({ idea, repeat: matches.length > 0, matches });
}

if (cmd === "add") {
  const slug = opt("slug"), title = opt("title");
  if (!slug || !title) out({ error: "add needs --slug and --title" }, 1);
  const entry = {
    slug, title,
    category: opt("category") ?? "general",
    style: opt("style") ?? "normal",
    keywords: (opt("keywords") ?? "").split(",").map((k) => k.trim()).filter(Boolean),
    made: opt("made") ?? new Date().toISOString().slice(0, 16),
  };
  const rest = topics.filter((t) => t.slug !== slug);
  const wrote = save([entry, ...rest]);
  out({ added: entry, count: rest.length + 1, wrote });
}

out({ error: "commands: list | recent [n] | check \"<idea>\" | add --slug --title --category --style --keywords" }, 1);
