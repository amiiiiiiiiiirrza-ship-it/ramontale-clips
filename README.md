<div align="center">

# 🎬 RamonTale-Clips

**End-to-end 9:16 vertical 3D explainer shorts generator for Gemini CLI, Antigravity, and Gemini Web**  
*Powered by Remotion + React Three Fiber (Three.js) — every frame rendered in code.*

[![Website](https://img.shields.io/badge/Website-ramontale.com-DC2626?style=for-the-badge&logo=googlechrome&logoColor=white)](https://ramontale.com/)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.186-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)

</div>

---

## ✨ Overview

**RamonTale-Clips** is a Gemini extension & agent skill created by **[Ramon Tale (رامون طالع)](https://github.com/ramon-tale)** that directs and renders complete **1080×1920 (9:16)** 3D explainer shorts from a topic or a voiceover file — **without calling any AI image or video generation model**.

Every scene, character, prop, camera move, lighting rig, sound effect, and word-synced caption is built programmatically using **Remotion**, **Three.js**, and **React Three Fiber**.

### Two Visual Styles
1. **Normal 3D (Toon / Stickman):** 3D stickman characters (ball head, bean body, stick limbs), toon shading with ink outlines, expressive swap-faces, built-in places, and props.
2. **Semi-Realistic (PBR):** Real-scale PBR environments with textures, sky light, soft shadows, ambient occlusion, and bloom — focused on machines, engineering, and architecture.

---

## 🚀 Prerequisites

* **Node.js 20+** (with `npm`)
* **~1.5 GB free disk space** for initial setup (+ ~1 GB working space while rendering)
* **Gemini CLI** (or an agent environment supporting `SKILL.md` / Gemini extensions)

> **Note:** No Python or system FFmpeg installation is required — Remotion bundles its own FFmpeg and headless Chrome shell during setup.

---

## 📦 Installation & Setup

### Option 1: Install as a Gemini CLI Extension (Recommended)

```bash
gemini extensions install https://github.com/ramon-tale/ramontale-clips
```

### Option 2: Clone Locally

```bash
git clone https://github.com/ramon-tale/ramontale-clips.git
cd ramontale-clips
```

### Initialize the Local Video Engine

Check what is installed on your machine first:

```bash
node scripts/check-tools.mjs
```

If any dependencies are missing, initialize your workspace (`~/RamonTale-Clips/.engine`) step-by-step:

```bash
node scripts/init-workspace.mjs folders
node scripts/init-workspace.mjs npm
node scripts/init-workspace.mjs browser
node scripts/init-workspace.mjs speech
```

Re-run `node scripts/check-tools.mjs` to confirm `"ok": true`.

---

## 🎯 How to Use

Once installed, start a chat in Gemini CLI / Antigravity and say any of the following:

* `"make a short"` / `"make a clip"` / `"ramontale-clips"`
* `"یه شورت ویدیو بساز"` (supports Persian & English!)
* Or **drop a voiceover file** directly and ask for a video.

### Production Flow

| Step | What Happens |
| :--- | :--- |
| **0. Style & Language** | Pick **1) Normal 3D** or **2) Semi-Realistic**, and choose your script/caption language. |
| **1. Topic** | Pick from 3 fresh suggested topics (checked against `data/made-topics.json`) or type your own. |
| **2. Script** | Generates a ~165-word (~50s) 2nd-person script with a twist at 70–85% and a loopable ending. |
| **3. Voice** | Drop your recorded or generated voiceover audio file. |
| **3b. Assets** | Lists all required places, props, and characters and builds any missing ones into `engine/src/kit/`. |
| **4. Build** | Runs word-level timing (`whisper-small.en`), writes storyboard & TSX scenes, and generates a still contact sheet. |
| **5. Render** | Renders **1080×1920 @ 30fps** via Remotion (`npx remotion render`) and runs a visual self-check. |
| **6. Deliver** | Outputs the final MP4 path and logs the topic in `scripts/topics.mjs`. |

> **Gemini Web (No Local Shell):** If you use this skill in a web-only environment without shell access, the skill guides you through steps 0–4b and outputs the complete `.tsx` scene files (`Short.tsx`, `parts/partN.tsx`, `Root.tsx`) to drop into `~/RamonTale-Clips/.engine/src/shorts/<slug>/` for local rendering.

---

## 📂 Repository Structure

```text
ramontale-clips/
├── gemini-extension.json       # Gemini CLI extension manifest
├── GEMINI.md                   # Extension entry context
├── skills/ramontale-clips/     # Skill definition (SKILL.md) & step-by-step reference guides
├── scripts/                    # Workspace setup, tool checker & topic history tracker
├── data/                       # Made-topics tracking JSON
└── engine/                     # Remotion + React Three Fiber 3D rendering engine
    ├── src/kit/                # Reusable 3D characters, places, props, camera, captions & FX
    ├── src/shorts/             # Example & generated short compositions
    ├── scripts/                # Transcribe (Whisper), SFX mixer, mastering & contact sheet scripts
    └── public/sfx/             # Built-in sound effects & audio beds
```

---

## 🌐 معرفی کوتاه (فارسی)

**RamonTale-Clips** یک اکستنشن و اسکیل اختصاصی برای ساخت خودکار ویدیوهای کوتاه عمودی (**9:16**) به صورت **سه‌بعدی با کد** (با استفاده از **Remotion** و **Three.js**) است که توسط **[رامون طالع](https://ramontale.com/)** ساخته شده است.

* بدون نیاز به مدل‌های تولید تصویر یا ویدیوی هوش مصنوعی (تمام صحنه‌ها، کاراکترها، دوربین، نورپردازی، افکت صوتی و زیرنویس هماهنگ با کلمه، در کد رندر می‌شوند).
* دارای **۲ سبک بصری**: سه‌بعدی کارتونی (`Normal 3D` با کاراکتر استیکمن) و شبه‌واقعی (`Semi-Realistic PBR`).
* **نحوه استفاده:** کافیست پس از نصب در Gemini CLI یا محیط اسکیل، بگویید `"make a short"` یا `"یه ویدیو کوتاه بساز"` یا فایل صدای خود را بدهید تا اسکیل مرحله‌به‌مرحله سناریو، صحنه‌های سه‌بعدی و خروجی نهایی `1080×1920` را بسازد.

---

<div align="center">
Built by <a href="https://ramontale.com/">Ramontale.com</a> • <a href="https://www.youtube.com/@RamonTale">YouTube</a> • <a href="https://ble.ir/Ramontaleco">Bale</a>
</div>
