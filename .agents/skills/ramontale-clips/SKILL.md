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
- The user interacts through the private browser-based Codex Workbench on Codespaces port 4173.
- Codex CLI runs in the current repository. Use the current repo as the workspace root; keep writes inside it unless a documented setup step requires an ignored subfolder.
- The Workbench model picker groups catalog entries by [Key 1] and [Key 2]. Both lists come from the actual Xingchi /v1/models endpoint.
- The Codex provider is xingchi-router. It sends Requests to a loopback-only proxy which maps the selected model alias to the correct upstream model and key.
- The router is a dedicated system user. The Codex process and its shell tools do not receive the API keys.
- Model aliases in the picker are distinct even when both keys expose the same upstream model ID.

## Production workflow
- Read skills/ramontale-clips/SKILL.md and the relevant reference before each stage.
- Before setup, run the read-only check:
  node scripts/check-tools.mjs --work .work/RamonTale-Clips
- If setup is needed, explain the downloads and ask before running the relevant setup steps. Use:
  node scripts/init-workspace.mjs folders --work .work/RamonTale-Clips
  node scripts/init-workspace.mjs npm --work .work/RamonTale-Clips
  node scripts/init-workspace.mjs browser --work .work/RamonTale-Clips
  node scripts/init-workspace.mjs speech --work .work/RamonTale-Clips
- Preserve the original approval gates: user chooses style/language, approves the script, supplies voiceover, then the agent prepares assets, word timings, storyboard, scenes, contact sheet, render, and delivery.
- Never guess word timings. Use the transcription script.
- Never render before checking the contact sheet.
- Use only existing engine components/props unless a missing reusable asset has been designed, added to the kit, tested, and documented.
- Never invent an output path or claim success without checking that the file exists.

## Credentials and safety
- Never ask the user to paste a key into chat or a terminal command.
- Store credentials only as GitHub Codespaces secrets named XINGCHI_API_KEY and XINGCHI_API_KEY_2.
- Never print environment variables, API headers, or key values.
- The router listener stays on 127.0.0.1:48721. Never expose or forward this port.
- The browser Workbench port 4173 must stay Private.
- A model appearing in /v1/models does not prove Responses API or Codex tool compatibility. Report this clearly and test models before relying on them.
