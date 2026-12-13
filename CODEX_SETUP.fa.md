# راه‌اندازی Codex برای RamonTale-Clips

این پروژه اکنون یک ورودی اختصاصی برای Codex دارد. برای استفاده از آن، Codex CLI باید داخل محیط Codespaces نصب شود.

## ۱. کلیدها

کلیدها را داخل Git، فایل‌های پروژه یا این سند قرار ندهید.

در GitHub، از مسیر **Settings → Codespaces → Codespaces secrets** دو Secret بسازید:
- `OPENAI_API_KEY`: فقط اگر کلید اول واقعاً از OpenAI Platform صادر شده است.
- `XINGCHI_API_KEY`: کلید Xingchi.

برای هر دو Secret دسترسی مخزن `amiiiiiiiiiirrza-ship-it/ramontale-clips` را فعال کنید. بعد از ساخت یا تغییر Secret، Codespace را Stop و دوباره Start کنید تا متغیرها بارگذاری شوند.

اگر کلید اول متعلق به سرویس دیگری است، آن را با نام `OPENAI_API_KEY` ثبت نکنید؛ ابتدا باید ارائه‌دهنده و آدرس API آن مشخص شود.

## ۲. نصب Codex CLI در Codespaces

در ترمینال Codespace اجرا کنید:

```bash
npm install -g @openai/codex
codex --version
```

## ۳. ساخت پروفایل‌ها

از ریشه مخزن اجرا کنید:

```bash
node scripts/setup-codex-profiles.mjs
```

این اسکریپت فقط دو فایل پیکربندی بدون رمز در `~/.codex/` می‌سازد و فایل موجود را بازنویسی نمی‌کند.

## ۴. ورود به OpenAI و اجرای Codex

اگر `OPENAI_API_KEY` از OpenAI Platform است، آن را بدون نمایش در ترمینال به Codex معرفی کنید:

```bash
test -n "$OPENAI_API_KEY" && printf '%s' "$OPENAI_API_KEY" | codex login --with-api-key
codex --profile ramontale-openai
```

## ۵. اجرای پروفایل Xingchi

برای استفاده از کلید Xingchi:

```bash
test -n "$XINGCHI_API_KEY" && codex --profile ramontale-xingchi
```

پروفایل Xingchi از Responses API استفاده می‌کند و WebSocket را غیرفعال می‌کند. سازگاری واقعی سرویس باید با یک درخواست آزمایشی تأیید شود.

## نکته درباره فایل‌های تنظیمات

تنظیم ارائه‌دهنده و احراز هویت Codex در سطح کاربر و در `~/.codex/` قرار می‌گیرد. Codex این تنظیمات را از `.codex/config.toml` داخل مخزن نمی‌پذیرد. فایل‌های پروفایل این راهنما در فضای کاربر ذخیره می‌شوند، نه در Git.

## ۶. خطای نصب‌کننده

در نسخه فعلی، خطای نحوی مسیر `gemini-extension.json` در `scripts/init-workspace.mjs` اصلاح شده است. این اصلاح مستقل از Codex است و نصب موتور را نیز ممکن می‌کند.
