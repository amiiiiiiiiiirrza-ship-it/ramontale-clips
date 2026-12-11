# Setup

Run this when `check-tools.mjs` returns `ok: false`. Never install without a clear "yes".

## 1. Say what is needed
In one message, two lists from the JSON:
- **Installed** — name and version.
- **Missing** — name, what it is for, size.
End with: "If you approve, I will install the missing ones now. Do you approve?" If no, install nothing and stop.

What each tool is:
| Tool | Why | Size |
|---|---|---|
| Node.js 20 or newer (with npm) | Runs the video engine and scripts | ~100 MB |
| Video engine (Remotion, three.js, React) | Draws and renders the 3D scenes; includes its own FFmpeg | ~350 MB |
| Render browser | Remotion's headless Chrome | ~190 MB |
| Speech model (Whisper small.en) | Word timings for captions and timing | ~240 MB |
| Multilingual speech model (Whisper small), only for a non-English voice | Same, for other languages. Downloaded on first use, after a yes | ~240 MB |

No Python and no system FFmpeg are needed.
Disk: about 1.5 GB for setup, plus ~1 GB per short while rendering.

## 2. Install (after the yes)
- **Node missing or below 20:** macOS → give `brew install node` (or the nodejs.org installer) in a code block for the user's own terminal. Windows → `winget install --id OpenJS.NodeJS.LTS -e`, then restart Gemini. Linux → nvm.
- Then the local parts, in this order, one message each (show the command first):
```
node "EXTENSION/scripts/init-workspace.mjs" folders
node "EXTENSION/scripts/init-workspace.mjs" npm
node "EXTENSION/scripts/init-workspace.mjs" browser
node "EXTENSION/scripts/init-workspace.mjs" speech
```
Each prints one JSON line `{step, ok, detail}`. If `ok` is false, tell the user the `detail` and stop.
`speech` must end with "self_test ok". Re-running any step is safe; `folders` never touches the user's own shorts.

Stop with one clear line (cause, then fix) if a step fails. After two failed tries on the same step, stop and explain.

## 3. Finish
Run the check again. When `ok` is true, say: "Everything is installed. To make your first video, just say: make a short."
