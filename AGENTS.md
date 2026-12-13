# Repository instructions for Codex

## Project purpose
This repository contains RamonTale-Clips: a Remotion + React Three Fiber engine and a staged skill for producing vertical 9:16 3D explainer shorts.

## Required workflow
- When asked to create a video or set up this project, use the repository skill at `.agents/skills/ramontale-clips/SKILL.md`.
- Treat `skills/ramontale-clips/SKILL.md` and its `references/` files as the canonical production specification. Read the relevant reference before each stage.
- For engine contracts, read `engine/GEMINI.md`; despite its filename, it contains the detailed Three.js/Remotion API contract.
- Inspect existing kit assets before creating new assets. Reuse tested components and never invent component names or props.
- Always create/update the storyboard before writing scene code. Verify TypeScript and create a contact sheet before rendering.
- Keep output at 1080x1920, 30 fps unless the user explicitly changes it.

## Execution and safety
- Check prerequisites with `node scripts/check-tools.mjs --work "$HOME/RamonTale-Clips"` before setup or rendering.
- Do not install dependencies, download Chromium/Whisper, or start a render until the user has asked for setup or a video.
- The intended work directory is `$HOME/RamonTale-Clips`; the extension/repository directory is the current Git checkout.
- Keep user work in existing shorts and assets. Never overwrite user-created files during setup.
- Do not put API keys, tokens, credentials, or secret values in source files, commits, logs, screenshots, or prompts. Read credentials only from environment variables or a secret manager.
- Never print environment variable values. A presence check is acceptable.
- Do not commit `.env`, auth files, Codex credentials, render output, downloaded models, or generated voice files.
- If an operation could consume paid API credits or substantial cloud compute, state that before running it.

## Git practice
- Make changes on a feature branch; do not push directly to `main` unless the user explicitly asks.
- Run relevant checks and report what was actually executed. Never claim a render or test passed unless it was run.
