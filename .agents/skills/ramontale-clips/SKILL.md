---
name: ramontale-clips
description: Create and render vertical 9:16 3D explainer shorts using the RamonTale-Clips Remotion and React Three Fiber engine. Use when the user asks to make a short, make a clip, create a 3D explainer, process a voiceover, or set up this repository.
---

# RamonTale-Clips for Codex

This is the Codex entry point for the original RamonTale-Clips workflow.

## Canonical instructions
Before acting, read:
1. skills/ramontale-clips/SKILL.md — full staged workflow and user approval points.
2. skills/ramontale-clips/references/style.md — style choices.
3. The relevant step-specific reference under skills/ramontale-clips/references/ (read only when reaching that step).
4. engine/GEMINI.md — the engine's full component, timing, camera, asset, storyboard, and rendering contract. The filename is historical; this file is the engine specification for Codex too.

## Codex environment
- Work in GitHub Codespaces using the official Codex VS Code extension. The Codespaces dev-container installs the extension and Codex CLI.
- The project has one Codex provider, xingchi-router. It connects to a loopback-only local router, not directly to Xingchi.
- The router reads two secrets from the Codespaces environment: XINGCHI_API_KEY and XINGCHI_API_KEY_2.
- Model aliases in the Codex picker identify the key, e.g. [Key 1] model-id and [Key 2] model-id. The router replaces the alias with the real upstream model ID and selects the corresponding key.
- The local catalog and provider configuration are generated in ~/.codex/. Never commit them.

## Production workflow
- Read skills/ramontale-clips/SKILL.md and the relevant reference before each stage.
- The default work folder remains $HOME/RamonTale-Clips; the setup script copies the engine there as .engine.
- On first setup, run the read-only check:
  node scripts/check-tools.mjs --work "$HOME/RamonTale-Clips"
- If setup is needed, explain the downloads and ask before running the relevant setup steps. The installer steps are folders, npm, browser, and speech; run one at a time and verify each result.
- Preserve the original approval gates: user chooses style/language, approves the script, supplies voiceover, then the agent prepares assets, word timings, storyboard, scenes, contact sheet, render, and delivery.
- Never guess word timings. Use the transcription script.
- Never render before checking the contact sheet.
- Use only existing engine components/props unless a missing reusable asset has been designed, added to the kit, tested, and documented.
- Never invent an output path or claim success without checking that the file exists.

## Credentials and safety
- Never ask the user to paste a key into chat or a terminal command.
- Store credentials only as GitHub Codespaces secrets named XINGCHI_API_KEY and XINGCHI_API_KEY_2.
- Never print environment variables, API headers, or key values.
- The proxy must remain bound to 127.0.0.1; do not expose or forward its port publicly.
- A model appearing in /v1/models does not prove Responses API or Codex tool compatibility. Report this clearly and test models before relying on them.
