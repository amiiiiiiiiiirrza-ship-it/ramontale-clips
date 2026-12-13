<div align="center">

# 🎬 رامون‌طالع کلیپس (RamonTale-Clips)

**ساخت خودکار شورت‌ ویدیوهای عمودی ۹:۱۶ سه‌بعدی از صفر تا صد در Gemini CLI، Antigravity و Gemini Web**  
*مبتنی بر Remotion و React Three Fiber (Three.js) — تمام فریم‌ها با کد رندر می‌شوند.*

[![وب‌سایت](https://img.shields.io/badge/وب‌سایت-ramontale.com-DC2626?style=for-the-badge&logo=googlechrome&logoColor=white)](https://ramontale.com/)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=for-the-badge&logo=react&logoColor=white)](https://www.remotion.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.186-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)

</div>

---

## ✨ معرفی

**RamonTale-Clips** یک اکستنشن و اسکیل اختصاصی برای Gemini است که توسط **[رامون طالع](https://github.com/ramon-tale)** ساخته شده تا ویدیوهای کوتاه توضیحی عمودی با کیفیت **1080×1920 (۹:۱۶)** را از روی یک موضوع یا فایل صدای شما بسازد — **بدون اینکه هیچ مدل هوش مصنوعی تولید تصویر یا ویدیو فراخوانی شود**.

تمام صحنه‌ها، کاراکترها، آبجکت‌ها، حرکت دوربین، نورپردازی، افکت‌های صوتی و زیرنویسِ هماهنگ با کلمه، مستقیماً در کد با **Remotion**، **Three.js** و **React Three Fiber** ساخته و رندر می‌شوند.

### دو سبک بصری قابل انتخاب
1. **سه‌بعدی کارتونی (`Normal 3D`):** کاراکترهای استیکمن سه‌بعدی، سایه‌زنی کارتونی (`Toon Shading`) با خطوط دور مشکی، تغییر حالت چهره و محیط‌ها و آبجکت‌های آماده.
2. **شبه‌واقعی (`Semi-Realistic PBR`):** دنیای سه‌بعدی با مقیاس واقعی، بافت‌های PBR، نور آسمان، سایه نرم، Ambient Occlusion و Bloom — مناسب نمایش ماشین‌آلات، سازه‌ها و فضاهای فنی (بدون کاراکتر).

---

## 🚀 پیش‌نیازها

* **Node.js نسخه ۲۰ یا بالاتر** (به همراه `npm`)
* **حدود ۱.۵ گیگابایت فضای خالی** برای راه‌اندازی اولیه (به علاوه حدود ۱ گیگابایت فضای موقت هنگام رندر)
* **Gemini CLI** یا محیط ایجنتی که از `SKILL.md` و اکستنشن‌های Gemini پشتیبانی کند

> **نکته:** نیازی به نصب جداگانه Python یا FFmpeg نیست؛ موتور Remotion به‌صورت خودکار FFmpeg و مرورگر بدون رابط کاربری (Headless Chrome) خود را نصب می‌کند.

---

## 🖥️ رابط گرافیکی در GitHub Codespaces

برای استفاده از Codex در رابط VS Code مرورگر و انتخاب مدل از هر دو کلید Xingchi، راهنمای [`CODEX_SETUP.fa.md`](./CODEX_SETUP.fa.md) را دنبال کنید.

---

## 🖥️ رابط گرافیکی Codex در GitHub Codespaces

برای اجرای Codex در نوار کناری VS Code و انتخاب مدل‌ها از هر دو کلید Xingchi، راهنمای [CODEX_SETUP.fa.md](./CODEX_SETUP.fa.md) را دنبال کنید.

---

## 📦 نصب و راه‌اندازی

### روش ۱: نصب به‌عنوان اکستنشن Gemini CLI (پیشنهادی)

```bash
gemini extensions install https://github.com/ramon-tale/ramontale-clips
```

### روش ۲: کلون دستی مخزن

```bash
git clone https://github.com/ramon-tale/ramontale-clips.git
cd ramontale-clips
```

### راه‌اندازی موتور رندر روی سیستم

ابتدا ابزارهای نصب‌شده روی سیستم را بررسی کنید:

```bash
node scripts/check-tools.mjs
```

اگر بخشی از پیش‌نیازها نصب نباشد، محیط کاری (`~/RamonTale-Clips/.engine`) را مرحله‌به‌مرحله بسازید:

```bash
node scripts/init-workspace.mjs folders
node scripts/init-workspace.mjs npm
node scripts/init-workspace.mjs browser
node scripts/init-workspace.mjs speech
```

پس از پایان، دوباره `node scripts/check-tools.mjs` را اجرا کنید تا مقدار `"ok": true` را ببینید.

---

## 🎯 روش استفاده

پس از نصب، در چت Gemini CLI یا Antigravity کافیست یکی از این جملات را بنویسید:

* `"یه شورت ویدیو بساز"` / `"یه کلیپ بساز"`
* `"make a short"` / `"make a clip"` / `"ramontale-clips"`
* یا **فایل صدای (Voiceover) خودتان را بفرستید** و بخواهید ویدیویش را بسازد.

### مراحل تولید ویدیو در اسکیل

| مرحله | چه اتفاقی می‌افتد؟ |
| :--- | :--- |
| **۰. سبک و زبان** | انتخاب بین **۱) Normal 3D** یا **۲) Semi-Realistic** و انتخاب زبان سناریو و زیرنویس (پیش‌فرض فارسی در صورت مکالمه فارسی). |
| **۱. موضوع** | پیشنهاد ۳ موضوع تازه (با بررسی `data/made-topics.json` برای جلوگیری از تکرار) یا نوشتن موضوع دلخواه شما. |
| **۲. سناریو** | نوشتن متن حدود ۱۶۵ کلمه‌ای (~۵۰ ثانیه)، لحن دوم‌شخص، چرخش داستانی در ۷۰ تا ۸۵٪ ویدیو و پایان لوپ‌پذیر. |
| **۳. صدا** | ارسال فایل صوتی ضبط‌شده یا ساخته‌شده توسط شما. |
| **۳ب. دارایی‌ها (Assets)** | لیست کردن تمام مکان‌ها، آبجکت‌ها و کاراکترهای مورد نیاز و ساخت موارد جدید داخل `engine/src/kit/`. |
| **۴. ساخت صحنه‌ها** | استخراج تایمینگ دقیق کلمات با Whisper، طراحی استوری‌بورد، کدنویسی صحنه‌های TSX و ساخت شیت پیش‌نمایش. |
| **۵. رندر** | خروجی گرفتن با ابعاد **1080×1920 و ۳۰ فریم‌برثانیه** با Remotion (`npx remotion render`) و بررسی کیفیت خروجی. |
| **۶. تحویل** | ارائه مسیر فایل MP4 نهایی و ثبت موضوع در `scripts/topics.mjs`. |

> **استفاده در Gemini Web (بدون دسترسی به ترمینال):** در محیط وب، اسکیل شما را از مرحله ۰ تا ۴ب راهنمایی می‌کند و فایل‌های آماده TSX (`Short.tsx`، `parts/partN.tsx`، `Root.tsx`) را تحویل می‌دهد تا در مسیر `~/RamonTale-Clips/.engine/src/shorts/<slug>/` قرار دهید و روی سیستم خود رندر بگیرید.

---

## 📂 ساختار مخزن

```text
ramontale-clips/
├── gemini-extension.json       # فایل معرفی اکستنشن Gemini CLI
├── GEMINI.md                   # فایل ورودی کانتکست اکستنشن
├── skills/ramontale-clips/     # تعریف اسکیل (SKILL.md) و راهنماهای هر مرحله
├── scripts/                    # اسکریپت‌های بررسی ابزار، ساخت ورک‌اسپیس و ثبت موضوعات
├── data/                       # فایل JSON تاریخچه موضوعات ساخته‌شده
└── engine/                     # موتور سه‌بعدی Remotion + React Three Fiber
    ├── src/kit/                # کامپوننت‌های آماده کاراکتر، مکان‌ها، آبجکت‌ها، دوربین، زیرنویس و افکت‌ها
    ├── src/shorts/             # نمونه‌ها و پروژه‌های شورت‌ ویدیوها
    ├── scripts/                # اسکریپت‌های Whisper، میکس صدا، مسترینگ و Contact Sheet
    └── public/sfx/             # افکت‌های صوتی و موزیک پس‌زمینه آماده
```

---

<div align="center">
ساخته‌شده توسط <a href="https://ramontale.com/">Ramontale.com</a> • <a href="https://www.youtube.com/@RamonTale">یوتیوب</a> • <a href="https://ble.ir/Ramontaleco">بله</a>
</div>
