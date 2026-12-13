---
name: ramontale-clips
description: Create and render vertical 9:16 3D explainer shorts using the RamonTale-Clips Remotion and React Three Fiber engine. Use when the user asks to make a short, make a clip, create a 3D explainer, process a voiceover, or set up this repository.
---

# RamonTale-Clips for Codex

This is the Codex entry point for the original RamonTale-Clips workflow.

## Canonical instructions
Before acting, read:
1. `skills/ramontale-clips/SKILL.md` — full staged workflow and user approval points.
2. `skills/ramontale-clips/references/style.md` — style choices.
3. The relevant step-specific reference under `skills/ramontale-clips/references/` (read only when reaching that step).
4. `engine/GEMINI.md` — the engine's full component, timing, camera, asset, storyboard, and rendering contract. The filename is historical; this file is the engine specification for Codex too.

## Codex execution adaptation
- The repository root is the extension root. Use the actual checkout path rather than assuming a Gemini extension directory.
- The default work folder remains `$HOME/RamonTale-Clips`; the setup script copies the engine there as `.engine`.
- Shell access is available in Codex CLI. Use the Node scripts in `scripts/` and commands in `engine/GEMINI.md`.
- Do not follow the Gemini Web-only handoff path when a shell is available.
- On first setup, run the read-only check first:
  `node scripts/check-tools.mjs --work "$HOME/RamonTale-Clips"`
- If setup is needed, explain the downloads and ask before running the relevant setup steps. The installer steps are `folders`, `npm`, `browser`, and `speech`; run one at a time and verify each result.
- For each video, preserve the original workflow's approval gates: user chooses style/language, approves the script, supplies voiceover, then the agent prepares assets, word timings, storyboard, scenes, contact sheet, render, and delivery.
- Never guess word timings. Use the transcription script.
- Never render before checking the contact sheet.
- Use only existing engine components/props unless a missing reusable asset has been designed, added to the kit, tested, and documented.
- Never invent an output path or claim success without checking that the file exists.

## Credentials
- This project uses two Xingchi keys, not an OpenAI Platform key.
- Use environment variables only: `XINGCHI_API_KEY` and `XINGCHI_API_KEY_2`.
- Select the first key with `codex --profile ramontale-xingchi`; select the second with `codex --profile ramontale-xingchi-2`.
- Both profiles use the Xingchi Responses API over ordinary HTTP; WebSockets are disabled.
- Codex discovers the provider model catalog through the provider's `/models` endpoint. Do not hardcode a model list unless the user explicitly requests a pinned catalog.
- Never place secret values in project files or Git. Do not echo, print, or inspect key values.
- Provider configuration lives in the user's `~/.codex/` directory, not in this repository's `.codex/config.toml`.
