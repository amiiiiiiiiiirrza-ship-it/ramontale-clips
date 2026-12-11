# Step 3b: Assets — build what the story needs, before every video

`ENGINE` = `WORK/.engine`. Run every command with `cd "ENGINE" && …`.

Run this step **every time**, before the storyboard. Run it as soon as the script is approved
(or the voice file arrives first) — it can run while you wait for the voice.
Read `ENGINE/GEMINI.md` first; its kit reference is the list of what already exists.

## 1. List what the story needs
Go through the script beat by beat. Write a short list in `src/shorts/<slug>/assets.md`:

| Beat | Place | Props | Characters | Poses |
|---|---|---|---|---|

Name the real thing the story is about ("gold coin", "watering can", "farm"), not the closest
kit piece. Characters: map people to the built-in cast (`adult`, `kid`, `grandma`, …).

## 2. Compare with the kit
Mark each item **have** (in GEMINI.md) or **missing**. A piece only counts as "have" if a viewer
would read it as that thing — a box is not a treasure chest, a street is not a forest.

Nothing missing → say "All assets are in the kit" in one line and go to the storyboard.

## 3. Build each missing asset
Make it reusable — good for any future story, not only this one. Never hand-build a
character; new looks come from the cast's colour and outfit options.

**Place** → `src/kit/places/<Name>.tsx`, register it in `src/kit/Place.tsx` `PLACES`.
- Same shape as the other places: its own floor, walls or scenery, background colour and lights.
- Open sets need a painted sky plane far back (`meshBasicMaterial`), so high, low and side
  angles never show black.
- Keep the walkable area near the origin, clear of big scenery.
- Outdoor places reuse `src/kit/places/Sky.tsx` (`SkyDome`, `NoonLights`, `Sun`, `Cloud`, `Water`)
  instead of a flat sky plane; see `Reservoir.tsx`, `Beach.tsx`, `Desert.tsx`.

**Cast member** → a new role the story names (an engineer, a tourist) is a new entry in `CAST`
in `src/kit/Character.tsx`, built from the existing colour and outfit options, then listed in
the `who=` comment in GEMINI.md.

**Prop** → `src/kit/props/<Group>.tsx` (new group file per theme). Follow the prop contract in
GEMINI.md ("Prop-building traps"): `Common & {...}` props, wrapped in `<Pop {...c}>`, the moment
lands ON `at` then holds, saturated colour plus a glow disc, hinged parts pivot at the hinge,
small details turned side-on, snapped parts touch exactly, never `Cyl r={0}`.

**Pose** → add it to `src/kit/poses.ts` only if two or more shots need it; else keep it in the short.

## 4. Test it
```
cd "ENGINE" && npx tsc --noEmit -p .
```
- **Place:** add it to the `PLACES` list in `src/AngleTest.tsx`, then sheet all 7 angles
  (wide, medium, close, high, overhead, low, side) and Read the image:
  ```
  cd "ENGINE" && npm run sheet -- AngleTest <frames of the new place> out/<name>_angles.png
  ```
  Fail if: any black sky or empty edge, the floor ends inside the frame, scenery blocks the centre.
- **Props:** add `src/<Name>PropsTest.tsx` with every new prop in one readable framing
  (camera high enough that no prop hides another), register it in `src/Root.tsx`
  (id without underscores), sheet frames before and after each `at`, Read the image.
  Fail if: a prop is unreadable at phone size, looks like another prop, pops at the wrong
  frame, floats, or clips through the ground.

Fix and re-sheet. At most 3 rounds per asset; anything left goes in the report.

## 5. Register and keep it
1. In `ENGINE/GEMINI.md`: update the counts line ("N places, N props"), the `<Place name>`
   list, and add a props-table row with a one-line usage note (sizes, what lands on `at`,
   where to stand things in the new place).
2. If a plugin engine folder is writable (`EXTENSION/engine`), copy every new or changed file
   there too (kit files, `Place.tsx`, `AngleTest.tsx`, the test comp, `Root.tsx` test entries,
   `GEMINI.md`), so the asset ships with the plugin.
3. `npx tsc --noEmit -p .` once more.

## 6. Report
One short two-column table, then go on to the storyboard:

| Asset | Status |
|---|---|
| farm (place) | built, 7 angles OK |
| GoldCoin (prop) | built |
| Hoe (prop) | already in kit |
