# Steps 4–6: Build, render, deliver

`ENGINE` = `WORK/.engine`. Run every command with `cd "ENGINE" && …`.

**Before you write any code, read `ENGINE/GEMINI.md` in full.** It is the rulebook: the kit
(characters, poses, faces, places, props), the style numbers, the framing traps and the QA
checklist. Use only what it lists.

**Style:** read the `Style:` line at the top of `src/shorts/<slug>/storyboard.md` (see `style.md`).
If it is `real`, the semi-realistic rules in `style.md` replace the character, face, caption and
`angle()` rules below.

Do the steps in order. Don't start a step until the one before it passes.

**Step 3b (`assets.md`) must be done first.** If it was not run for this story, run it now,
before 4b — every place and prop the story needs must be in the kit before the storyboard.

## 4a. Word timing
```
cd "ENGINE" && npm run transcribe -- <slug> "<voice file path>" --lang=<code>
```
Use the language code from step 0 (`Language:` line). For English, `--lang=en` can be left out.
Any other language uses the multilingual Whisper model. The first time, it downloads another
~240 MB: ask the user before that first run, and wait for a yes.
This copies the voice to `public/<slug>/voice.<ext>` and writes `src/shorts/<slug>/words.json`.
Report one line: words, length, words per 50 s. Warn, but go on, if the pace is under 130 or
over 190, or if any pause is longer than 0.6 s (suggest trimming pauses to ~0.2 s next time).

## 4b. Storyboard
Write `src/shorts/<slug>/storyboard.md` with the table from GEMINI.md. Rules:
- One clause = one shot, ~4 words / ~1.1 s. No shot over ~2.5 s; split long clauses on the stressed word.
- A shot starts on its first word: `w(n)`. Write the word index in the table.
- Change place at least every ~4 shots. Use at least 4 places in a 50 s short (3 for under 25 s).
- Every spoken number gets a number object on that word's frame.
- Every shot: a pose on `beat()` of its stressed word, a face (change faces ~every 1.2 s), and an angle
  (`wide · medium · close · high · overhead · low · side`).
- Never the same angle twice in a row; use at least 5 angles across the short.
- Every shot shows an action — someone doing something with the prop or the place. A character
  standing beside a floating prop is not a shot. Move the character around the frame too.
- Shots hard-cut. Mark `dissolve` only for a jump in time or a dream.
- Kit pieces only. Anything missing should already have been built in step 3b. If you still
  find a gap, go back to `assets.md` and build it — don't swap in a look-alike piece.

Under the table: props used, and counts of shots, places, angles and number objects.

Show the user a short summary (shots, places, angles, number objects, kit gaps) and **wait for OK**,
unless they said "auto" or "don't ask".

## 4c. Build
Write `src/shorts/<slug>/Short.tsx` like the example in GEMINI.md:
- `WORDS` from `./words.json`; `w(n)` gives a word's frame; export `END` = last word + 0.5 s.
- One `<Shots>`, one entry per storyboard row. Each shot has its own `CameraRig {...angle(name, focus)}`
  (start ~6 frames before the shot), `Place`, characters and props.
- After `<Shots>`: `<Captions words={WORDS} />` and `<Audio src={staticFile("<slug>/voice.<ext>")} />`
  with the voice's real extension.
- More than ~20 shots: put shots in `parts/partN.tsx`, each exporting its shot array, joined in
  `Short.tsx`. You may give each part to a sub-agent with its storyboard rows; each edits only its own file.

Register it in `src/Root.tsx` (import `Short` and `END` from the short's folder):
```
<Composition id="Short-<slug>" component={Short_x} durationInFrames={END_x} fps={FPS} width={WIDTH} height={HEIGHT} />
```
Then `npx tsc --noEmit -p .` and fix every error.

## 4d. Self-check
Frames = each shot's start, and start + 8.
```
cd "ENGINE" && npm run sheet -- Short-<slug> <f1,f2,...> out/<slug>_sheet.png
```
Read the image. Check it against the QA checklist in GEMINI.md, most of all:
- faces in the caption band (64–78% of the height)
- props off the visible strip
- arms through bodies
- the same angle twice in a row, or a shot with no action
- black sky at the edge of a high, low or side shot
- two props that look alike

Fix, re-make the sheet. For a bad gesture, sheet 4 frames 1 apart around it. At most 3 rounds;
anything left goes in the report.

## 5. Render
```
cd "ENGINE" && npx remotion render Short-<slug> out/<slug>.mp4 --crf 23
```
Tell the user it takes a few minutes. Run it in the background and wait for it to finish.

## 6. Deliver
Copy `ENGINE/out/<slug>.mp4` to `WORK/videos/<slug>.mp4` and open the folder
(`open` on macOS, `explorer` on Windows, `xdg-open` on Linux).

Then log the topic, so it is never suggested again:
```
node "EXTENSION/scripts/topics.mjs" add --slug <slug> --title "<topic in a few words>" --category <engineering|body|money|space|animals|history|story|...> --style <normal|real> --keywords "<4-7 subject words>"
```
Keywords are the subject words someone might use for the same idea (e.g. `dam,river,spillway,reservoir`).
This writes `EXTENSION/data/made-topics.json` and a backup `WORK/made-topics.json`.

Reply with a two-column table:

| Item | Value |
|---|---|
| File | `WORK/videos/<slug>.mp4` |
| Length | … s |
| Shots | … |
| Places | … |
| Number objects | … |
| Open issues | … or "none" |

No music or sound effects unless the user gives the files.

Last line: "Want a title and description for it?" (step 7, only on a yes).
