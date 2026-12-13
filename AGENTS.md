# Repository instructions for Codex

## Project purpose
This repository contains RamonTale-Clips: a Remotion + React Three Fiber engine and a staged skill for producing vertical 9:16 3D explainer shorts.

## Required workflow
- When asked to create a video or set up this project, use the repository skill at .agents/skills/ramontale-clips/SKILL.md.
- Treat skills/ramontale-clips/SKILL.md and its references/ files as the canonical production specification. Read the relevant reference before each stage.
- For engine contracts, read engine/GEMINI.md; despite its filename, it contains the detailed Three.js/Remotion API contract.
- Inspect existing kit assets before creating new assets. Reuse tested components and never invent component names or props.
- Always create/update the storyboard before writing scene code. Verify TypeScript and create a contact sheet before rendering.
- Keep output at 1080x1920, 30 fps unless the user explicitly changes it.

## Execution environment
- GitHub Codespaces runs Codex CLI and the browser-based Codex Workbench.
- The private forwarded port is 4173. Never change its visibility to Public.
- The Codespaces startup script discovers models from XINGCHI_API_KEY and XINGCHI_API_KEY_2, builds one Codex model catalog, and starts the local Xingchi router.
- The browser Workbench sends requests to Codex CLI. The router runs under the dedicated system account xingchi-proxy; API keys are passed to it through a one-time stdin pipe and remain in its memory.
- Codex CLI and its shell subprocesses do not receive either Xingchi API key in their environment.
- The router listens only on 127.0.0.1:48721 and must never be forwarded to the public internet.
- The generated model catalog and router registry live under ~/.codex/ and /run/xingchi-router/, not in Git. They contain model IDs and environment-variable names only, never key values.

## Production workflow
- The default work folder for Codex is the current repository. Keep generated content inside the repository or a dedicated ignored work folder.
- Before engine setup or rendering, run the read-only check:
  node scripts/check-tools.mjs --work .work/RamonTale-Clips
- If setup is needed, explain the downloads and ask before running the relevant setup steps. The installer steps are folders, npm, browser, and speech; run one at a time and verify each result with --work .work/RamonTale-Clips.
- Preserve the original approval gates: user chooses style/language, approves the script, supplies voiceover, then the agent prepares assets, word timings, storyboard, scenes, contact sheet, render, and delivery.
- Never guess word timings. Use the transcription script.
- Never render before checking the contact sheet.
- Use only existing engine components/props unless a missing reusable asset has been designed, added to the kit, tested, and documented.
- Never invent an output path or claim success without checking that the file exists.

## Credentials and safety
- Never ask the user to paste a key into chat or a terminal command.
- Store credentials only as GitHub Codespaces secrets named XINGCHI_API_KEY and XINGCHI_API_KEY_2.
- Never print environment variables, API headers, or key values.
- Do not expose the router port or run the router under the Codespaces user account.
- Do not commit .env files, Codex credentials, model catalog, render output, downloaded models, generated voice files, or temporary uploads.
- If an operation could consume paid API credits or substantial cloud compute, state that before running it.

## Git practice
- Make changes on a feature branch; do not push directly to main unless the user explicitly asks.
- Run relevant checks and report what was actually executed. Never claim a render or test passed unless it was run.
