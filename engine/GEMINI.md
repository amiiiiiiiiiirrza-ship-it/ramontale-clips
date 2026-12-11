# RamonTale 3D Stickman — starter kit

This folder makes 9:16 explainer shorts in a 3D cartoon style from one voiceover.
Nothing is drawn by an image or video model: every frame is React Three Fiber code rendered
by Remotion, and every frame is a pure function of `useCurrentFrame()`.

The style kit in `src/kit/` is already built and tested: characters, faces, poses, camera,
15 places, 84 props, camera angles, shot cuts and captions. **Your job is to direct, not to model.** Build each
short out of the kit. Do not hand-build characters or faces inside a short. Before every video,
list the places and props the story needs; anything missing is built into `src/kit/` as a
reusable asset (places in `src/kit/places/`, props in `src/kit/props/`, following the contract
below), tested on its own sheet, and added to the tables in this file — then used like any
other kit piece. Never stand a look-alike piece in for a missing one.

## When the user gives you a voiceover

If the user drops or names an audio file, or asks for a video, follow the RamonTale-Clips skill
(`skills/ramontale-clips/` in the plugin, step by step in its `references/make-video.md`).

The setup step installed everything this folder needs: Node 20+, the packages, the render browser
and the speech model in `whisper/`. FFmpeg comes with Remotion and transcription runs in Node,
so there is no Python and nothing to compile.

## Commands

| Task | Command |
|---|---|
| Open the preview | `npm run studio` |
| Type check (run after every edit) | `npx tsc --noEmit -p .` |
| One still | `npx remotion still <Id> out/<slug>/f<frame>.png --frame=<frame>` |
| Contact sheet (many stills, one image) | `npm run sheet -- <Id> <f1,f2,...> out/<slug>_sheet.png` |
| Word timings from the voice | `npm run transcribe -- <slug> ["<voice file to copy in>"]` |
| Render the video | `npx remotion render <Id> out/<slug>.mp4` |
| Master the audio to −14 LUFS (after every render) | `node scripts/master.mjs out/<slug>.mp4` |

There is no system ffmpeg; use `npx remotion ffmpeg` if you need one. `npm run sheet` renders every still from one bundle and stitches them
in plain Node; use it rather than many `remotion still` calls.

A short's composition id is `Short-` + its slug
(`phone-checks` → `Short-phone-checks`). Remotion ids allow only letters, digits and dashes — an underscore fails at render time.

## Video settings

`src/kit/theme.ts`: 30 fps, 1080 × 1920 (portrait). Always use `FPS`, `WIDTH`, `HEIGHT` from there.

## The pipeline (one short)

Use a short lowercase slug, for example `phone-checks`.

1. **Voice.** The voiceover lives at `public/<slug>/voice.<ext>` (mp3, wav, m4a, aac, flac, ogg,
   webm). Given a file from anywhere else, `npm run transcribe -- <slug> "<path>"` copies it there.
   If they only have a script, check it against the script rules below first.
2. **Transcribe.** `npm run transcribe` (Whisper small.en in Node) writes word timings to `src/shorts/<slug>/words.json` as
   `[{ "text": "You", "startMs": 120, "endMs": 260 }, ...]`. This is the shape `Captions` takes,
   so there is no conversion. Every timing in the short comes from this file: convert with
   `msToFrame(ms)`. Never guess a timing.
3. **Storyboard.** Write `src/shorts/<slug>/storyboard.md` before any code. One clause = one shot,
   a new picture about every 1.1 s (~4 words), ~28 shots per 50 s. One row per shot:

   | Shot | Start word (frame) | Place | Angle | Action (who does what) + face | Prop / number object (at frame) | Notes |
   |---|---|---|---|---|---|---|

   Write the start word with its index, e.g. `w(12) "but" (f118)`, so the code can use `w(12)`.
   Every spoken number gets its own number object row. Shots hard-cut by default; mark the rare
   shot that dissolves (a jump in time or a dream). Direction rules:
   - **Angle:** pick one of `wide · medium · close · high · overhead · low · side` per shot.
     Never the same angle twice in a row. Over a short, use at least 5 different angles.
   - **Action:** every shot shows someone *doing* something with the prop or the place — holding
     it, reaching for it, running from it, sitting at it, looking into it. A character standing
     still on the left with a prop floating on the right is not a shot; rethink it.
   - **Places:** change place at least every ~4 shots, and use at least 4 places in a 50 s short
     (3 under 25 s). Don't come back to a place unless the script loops back to it.
   - **Layout:** move the character around the frame (left, centre, right, near, far) — not the
     same left-side spot every shot.
   Notes is for kit gaps: the idea needed something the kit lacks, so say which piece stands in.
4. **Build.** Write `src/shorts/<slug>/Short.tsx` (pattern below) and register it in
   `src/Root.tsx` as `Short-<slug>` with `durationInFrames={END}` (exported from
   `Short.tsx`: last word's `endMs` + 0.5 s, in frames). Over ~20 shots, split the shots into
   `src/shorts/<slug>/parts/partN.tsx` files that `Short.tsx` joins. Type check.
5. **Check.** Make a contact sheet of every shot's start frame plus start + 8 (the gesture has
   landed) with `npm run sheet`. Read the sheet and fix what fails the QA list. For motion, make a
   small sheet of 3–4 frames 1 frame apart around a gesture.
6. **Render** only after the sheet passes, then run `node scripts/master.mjs out/<slug>.mp4`.

## Building a short

```tsx
import { Audio, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig, angle } from "../../kit/Camera";
import { Captions } from "../../kit/Captions";
import { Character } from "../../kit/Character";
import { Place } from "../../kit/Place";
import { Shots } from "../../kit/Shots";
import { beat, msToFrame } from "../../kit/timeline";
import { LedCounter } from "../../kit/props/NumberObjects";
import WORDS from "./words.json";

// Frame of the n-th word (0-based), straight from the transcript.
const w = (n: number) => msToFrame(WORDS[n].startMs);
export const END = msToFrame(WORDS[WORDS.length - 1].endMs + 500);

const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};

export const Short: React.FC = () => (
  <>
    <Shots
      end={END}
      shots={[
        {
          start: 0,
          render: () => (
            <Canvas>
              <CameraRig {...angle("high", [-0.6, 1.2, 0])} end={w(4)} />
              <Place name="livingRoom" />
              <Character who="adult" position={[-0.6, 0, 0]} poses={[{ at: beat(w(1)), value: "point" }]} faces={[{ word: w(1), face: "smug" }]} />
              <LedCounter value={96} at={w(3)} position={[0.9, 1.2, 0.5]} />
            </Canvas>
          ),
        },
        { start: w(4), render: () => <Canvas>{/* next shot */}</Canvas> },
      ]}
    />
    <Captions words={WORDS} />
    <Audio src={staticFile("<slug>/voice.mp3")} /> {/* the voice file's real extension */}
  </>
);
```

Frames are **global** everywhere: a shot that starts at frame 140 still keys its poses, faces,
props and camera with global frame numbers. Do not wrap shots in `<Sequence>`.

## Kit reference

### Timing — `src/kit/timeline.ts`

| Helper | Meaning |
|---|---|
| `msToFrame(ms)` | Transcript time → frame |
| `beat(wordFrame)` | Where a gesture must FINISH: 4 frames before its word |
| `keyed(frame, keys, base)` | A move finishes ON `at`, starts `dur` (default 5) frames earlier, then holds dead still |
| `faceAt(...)` | Used inside `Character`; faces swap through a blink 2 frames before `word` |
| `DISSOLVE` 6, `FACE_LEAD` 2, `GESTURE_FRAMES` 5, `GESTURE_LEAD` 4, `HEAD_TRAIL` 3 | The style constants |
| `easeOut`, `easeInOut` | The kit's two easings |

### Character — `src/kit/Character.tsx`

```tsx
<Character
  who="adult"                         // kid · adult · scientist · bigGuy · grandma · worker · engineer · tourist · farmer
  position={[x, 0, z]}
  facing={0.25}                       // radians around Y; keep faces turned toward camera
  poses={[{ at: beat(w(3)), value: "point" }]}   // `at` = when the gesture FINISHES
  faces={[{ word: w(3), face: "shocked" }]}      // `word` = the stressed word's frame
  startFace="smile"
  walk={{ from: [2.5, 0.5], to: [1, 0], start: 0, end: 40 }}  // x,z ground points; no foot slide
/>
```

- **Poses (18):** idle, wave, point, pointUp, shrug, armsUp, think, facepalm, handsOnHips, present,
  cower, celebrate, lookUp, lookDown, sit, offer (hand held out to give), water (arm down-forward to
  pour), holdUp (hand raised to the face to look at something).
- **Holding:** `hold={[{ node: <GoldCoin />, side?: 1|-1, from?, to?, offset?, rotation? }]}` puts a prop
  in a hand (1 = right). It rides the hand through every gesture and stays upright; `rotation` is
  local (a `WateringCan` spout is local +x). `from`/`to` frames pop it in and out. Never float a
  "held" prop at a guessed position.
- **Handovers:** `handWorld(who, position, facing, pose, side)` gives a hand's world position in a
  pose. Arc a prop from the giver's hand to the taker's with `Arc` (in `honest-farmer/common.tsx`;
  copy it), end the giver's `hold` on the arc start and begin the taker's on the arc end.
- **Costumes:** a `Build` (or a `CAST` entry) takes `outfit` (dhoti · sari), `border`, `gamcha`, `stick`,
  `glasses`, `hunch`, `sandals`, `brim`, `hair` (… cap · sunhat), `hairColor`.
- **Two-shots:** heads read ~1.4 m wide on screen. Stand two characters ≥1.6 m apart, turned ±0.55
  toward each other (not ±π/2: profiles hide the faces), and frame them `medium` or `side`.
- **Faces (20):** neutral, happy, smile, smug, shocked, panic, scared, confused, thinking, dizzy,
  starstruck, sad, crying, angry, annoyed, proud, embarrassed, sleepy, knockedOut, determined.
- The head trails the hand by `HEAD_TRAIL` on its own. No lip sync, ever.

### Camera — `src/kit/Camera.tsx`

`<CameraRig from={{pos, look, fov}} to={{pos, look, fov}} start={f} end={f} />` inside every
canvas. The `ThreeCanvas` `camera` prop is ignored, so always use `CameraRig`. Portrait needs
`fov` around 40 (30 is only ~17° wide). A safe two-shot: `pos [0, 1.6, 7.6]`, `look [0, 1.3, 0]`.

**Use the angle presets first:** `<CameraRig {...angle("low", focus)} start={s - 6} end={e} />`.
`focus` is the point the shot is about — usually the character's chest, `[x, 1.2, z]`. Each preset
already carries a slow creep, and is tested in every place (`AngleTest` composition).

| Angle | What it is | Use it for |
|---|---|---|
| `wide` | far back, whole set | a new place, the size of a thing, a crowd |
| `medium` | head to knees | the default talking shot |
| `close` | face and shoulders | a reaction, a feeling, the stressed word |
| `high` | above and to the side, looking down | someone small, lost, under pressure |
| `overhead` | straight down | a map, a table top, someone lying or trapped |
| `low` | from the floor, looking up | someone big, strong, proud, a threat |
| `side` | from the right, profile | walking, running, chasing, two facing each other |

Raw `from`/`to` is still allowed for a special move, but check it on a still.

**Keep the camera calm.** `angle(name, focus, frame?, move?, ease?)` takes a move:
`push · pull · truckL · truckR · orbitL · orbitR · rise · fall · zoom · drift` (default `drift`) and an
ease `inOut · out · linear` (CameraRig `ease` too). Every move is scaled by `CALM` in `Camera.tsx`
(~9% push, ~5° orbit, ~8% zoom): a short where every cut swoops reads as busy. Use mostly `drift` and
`push`; save `pull` (a reveal), `truck` (beside walking), `orbit`, `rise`/`fall` for a few accents, and
give at most three `punches` in a whole short, on the biggest words. Avoid long runs of the identical
move but never add motion just for variety. `frame` (>1) backs the camera off; a short can set one
value per angle (see `FRAME` in `honest-farmer/common.tsx`). For a reverse angle across a road,
copy `roadside(move, k)` from the same file.

**Mood looks — `src/kit/Grade.tsx`.** `<Grade looks={[...]} />` takes `Look`s drawn over the picture,
under the vignette and grain: `{kind:"memory", from, to, fade}` (sepia, soft blurred edges, for a
flashback), `{kind:"pulse", at, x, y, length?}` (a light burst at screen % x/y, for a realisation) and
`{kind:"golden", from, to, fade}` (warm golden-hour wash, for a happy ending).

**Loop coda.** End on a dissolve back to the opening place for ~1.5 s after the voice (`LOOP`/`END` in
`honest-farmer/common.tsx`; set the composition length from `END`), with a small, quiet beat (a kid
looking up at the hero), so the replay joins smoothly.

**Captions** have a thick ink stroke, a drop shadow and a soft dark radial backing, so they read on
pale ground; keep labels (`Tag`, Calendar) big and arrows clear of faces.

### Places — `src/kit/Place.tsx`

`<Place name="..." />`: livingRoom · street · lab · space · deepSea · diner · office · museum · farm ·
reservoir · beach · desert · village · market · powerPlant. Each brings its own lights, set dressing and sky.

The outdoor places (`src/kit/places/`) share `Sky.tsx`: `SkyDome top horizon` (deep blue over a pale
horizon, no gaps at any angle), `NoonLights`, `Sun position size` (rayed cartoon sun), `Cloud position s
speed span` (drifts +x at `speed` units/frame, 0.001–0.004, wrapping inside `span`), `Water`.
`Life.tsx` adds slow background life, all driven by the global frame and looping: `Birds`, `Butterflies`,
`Motes`, `FallingLeaves`, `Chicken`, `Goat`, `Villager from to cloth skin load` (strolls back and forth
far behind), and `Foreground grass wood bale? posts? seed?` (low grass, flowers, stones near the camera,
under ~0.36 high). Farm and village already use them; keep life behind the characters, never between
the camera and a face, and keep villagers clear of the cottages.
- **reservoir:** a walkway with a rail at z ≈ 0, open water behind it. The water surface is
  `WATER_Y` (−0.7, exported from `places/Reservoir`); put `BallSwarm` y on it. Overhead shots of the
  water need a raw camera, e.g. `from {pos:[0, 7.5, 3.2], look:[0, WATER_Y, -4.5], fov:55}`.
- **beach:** sand and sea, a sun high in the sky. **desert:** cracked ground, heat haze, dry lawn.
- **village:** a dirt square ringed by thatched cottages, bunting, trees; a stone well at x −2.1, z −0.6.
  **market:** striped-awning stalls (fruit, cloth, veg) with counters at z ≈ −2.2, 0.9 tall; bunting overhead.
- **powerPlant:** a turbine hall at [−1, 0, −6], cooling towers at [−2.8, 0, −12] and [3.2, 0, −15], pylons
  marching back from [2.9, 0, −3.5] to [8.3, 0, −17]. For a towers shot use a raw camera, e.g.
  `shot([-1.6, 1.3, 3.2], [4.6, 3.8, -10], 44)`.
- **Truck shot recipe** (a dump truck tipping into the water): truck at `[0, 0, 1.4]` turned
  `-π/2`, camera `from {pos:[-6.4, 3.4, 1.6], look:[0.3, 0.6, -0.3], fov:50}` to `{pos:[-5.6, 3.1, 1.1]}`,
  `BallPour from [0, 1.25, -0.4] to [0, WATER_Y, -2.6]` between `tipAt` and the shot's end.

### Props — `src/kit/props/`

Every prop takes `at` (the word's frame), `position`, `rotation`, `scale`. It pops in and its own
moment (count, swing, strike, spark) lands ON `at`, then it holds. Without `at` it is simply there.

| File | Props |
|---|---|
| `NumberObjects.tsx` | `LedCounter value from? digits? caption?` · `Gauge value max? from? unit? bands?` · `Calendar value from? month? unit?` · `Clock to from? dur?` (hours on a 12-h face; 3.5 = half past three) · `StackedBars values colors? unit? maxHeight?` |
| `Everyday.tsx` | Phone `screen text` · Laptop `screen text` · CoinStack `coins` · MoneyBag `symbol` · LightBulb `lit` · Book `open cover title` · CoffeeCup · QuestionSign `mark` |
| `Ideas.tsx` | Trophy `text` · Rocket · Target · MagnifyingGlass · ChartBoard `values title` · Padlock `open` · Heart · WarningSign `mark` |
| `Signals.tsx` | Megaphone · Hourglass `sand` · Bell `count` · Battery `level` · Envelope `text` · GiftBox · CheckMark `wrong` · Clipboard `title` |
| `Tools.tsx` | Globe `pin` · BalanceScale `heavy` · Gears · Thermometer `level` · Plant · Dice `value` · Shield · Key |
| `Actions.tsx` | Brain · Magnet · Hammer |
| `Outdoors.tsx` | BallSwarm `size origin from fill r color` (carpet of balls spreads from `origin`, full on `at`) · BallPour `from to start end` (stream of balls) · DumpTruck `tipAt drive load` (bed tips over 12 f ending on `tipAt`) · Signboard `kind text sub` (highway · warning · billboard · note) · Whiteboard `lines title strike strikeAt circle circleAt` · Bottle `text level` · Seagull `speed` · PriceTag `text` |
| `Farm.tsx` | GoldCoin (spins, sparkles) · SeedPouch (seeds pour) · Crop `kind` · CropRow `kind n gap stagger` (last crop lands on `at`) · FruitTree `fruit` · Hoe (chops, throws clods) · WateringCan `color` (drops fall 36 f) · DigSpot (hole + heap) — kinds: tomato · carrot · cabbage · pumpkin. On the farm the soil field is x −2.7…0.95, z −2.15…1.55; the road is at x 2.1 |
| `Market.tsx` | ThoughtBubble `flip` (trail puffs pop, cloud blooms on `at`; pass the dream as children) · FoodBowl `curry` (steam rises) · Shirt `color trim` (kurta on a hanger swings in) · Basket `fill` (produce pops in, last on `at`) |
| `Power.tsx` | Beam · Puffs `origin dir len count period size color start` (steam/water puffs) · Zap · CoalPile · Fire `size` · Boiler · Turbine · Generator · Transformer `text up` · Pylon · Wire `from to sag flow r color` (current flows along it from `at`) · CoolingTower · Chimney · Condenser · TV · Fan |

Most also take `color`. Read the prop's line in its file for the exact props before using it.

### Water — `src/kit/Water.tsx`
Never leave water as a plain flat colour. Put `<WaterMaterial />` on every water plane (lake, river, flood, pond, sea) in place of `<meshToonMaterial color=… />`. It draws moving cartoon ripple lines in world space, so neighbouring meshes line up and the ripples keep their size on any plane. It is still lit, shadowed and fogged, and it fades the lines out in the distance so far water stays calm.
| Prop | Use |
|---|---|
| `color` | Base water colour |
| `scale` | Ripple density: about 2–3 for a lake, about 4 for a narrow stream |
| `flow` | `[x, z]` drift in world units/s: a slow `[0.03, 0.05]` for a lake, `[0, 0.35–0.45]` along a river's direction |
| `amount` | 0..1. Fade the ripples in with a level, flood or flow value |
| `crest` / `trough` | Ripple line / shadow colours |

### Shots — `src/kit/Shots.tsx`

`<Shots end={END} shots={[{ start, render, dissolve? }]} />`. Shots hard-cut ON their `start`
frame, so set `start` = the first word of the clause. `dissolve: true` fades the shot in over
6 frames instead; use it only for a jump in time or a dream. Only shots on screen are mounted
(at most 2 canvases). The old `cut` field is still accepted and does nothing.

### Captions — `src/kit/Captions.tsx`

`<Captions words={WORDS} />` after `<Shots>`. Pages of up to 3 words, word by word, spoken word
in amber, centred in `CAPTION_BAND` (64–78% of the height). `showBand` draws the band in pink for
checks; never leave it on in a render.

## Style rules (measured from reference shorts — follow the numbers)

**Script:** ~165 words per 50 s, 2nd person ("you"), a "here's the weird part" turn in the
middle, and an ending that loops back to the opening line. Voice pauses tightened to ~0.2 s.

**Pictures:** a new picture every ~1.1 s (~4 words), ~28 shots per 50 s. Shots change on the
first word of a sentence or clause with a hard cut, and the angle changes on every cut.

**Holds:** between moves everything holds dead still. Life comes from the camera, blinks, face
swaps and props, never from jitter or idle sway.

**Gestures:** ~5 frames, finishing 3–5 frames before their word (`beat()`). The head trails the
hand by 2–4 frames (automatic).

**Faces:** swap through a blink ~2 frames before the stressed word (automatic from `word`).
A new face about every 1.2 s. No lip sync.

**Camera:** moving in ~90% of frames, a slow creep of ~5% per second, a different move on every cut
(push, pull, truck, orbit, rise, fall, zoom, drift), speeding up into transitions. No shake, no handheld.

**Numbers:** every spoken number becomes a physical object event on its word's frame: counts →
`LedCounter`, levels → `Gauge`, days/dates → `Calendar`, times → `Clock`, comparisons →
`StackedBars`. Don't just show the digits as text.

**Captions:** at ~70% height. Keep every face out of the caption band.

**Audio:** music −18 LU under the voice with no ducking, impacts −10, whooshes −15, 12–20 SFX per
minute, master at −14 LUFS (`scripts/master.mjs` measures and limits it; the mix itself sits near −20). `src/kit/Sound.tsx` plays code-synthesised WAVs from `public/sfx/`
(`node scripts/sfx.mjs` makes them): `SfxTrack cues` with pop · whoosh · boing · ding · thud · tick ·
cash · ting (coin) · bulb (idea) · bloop (heart) · croppop (plants); `MusicBed`; `Ambience` (birds,
silent inside `quiet` frame ranges for indoor shots). Put a whoosh on every change of place.
Real music only comes from the user's own files in `public/<slug>/`.

## Framing and set traps

- Portrait only shows x ≈ −2..2 at the back wall and about x ≈ ±1.4 at z ≈ 0. Keep characters
  and props in that strip.
- Wall art and signs live at y 3.6–4.4, or heads cover them.
- Near-camera dressing on outdoor sets is `<Foreground>` from `places/Life.tsx` (already in farm and village). A one-off foreground prop goes in a group at `[0.4, 0, 3.6]`, scale 0.6, below the caption band.
- Faces must sit above the caption band: check a still with `showBand` on.
- `<color attach="background">` does not show. Outdoor sets use `SkyDome` (a sphere round the set),
  so no angle shows black; indoor sets need walls or a painted backdrop behind them.
- Two props that read alike (a skyline next to a bar chart) confuse the eye. Pick one.
- Machinery under a roof: make the floor a ring (`ringGeometry`), not a disk, and cut the roof
  open toward the camera, or gears inside never show. Raise the axle until the lower gear clears the floor.
- A ring that turns under a disk (turntable, rim) must be wider than the disk, or it hides beneath it.
- Wind or motion streaks need a thickness of at least 0.05 world units to read at 1080 wide.
- Flat parts that spin (sails, blades) vanish edge-on. Put the camera on the side they face for
  every shot that is about them, and recheck after any yaw change.

## Prop-building traps (only if you add a prop)

- Contract: `Common & {...}` props, wrap the body in `<Pop {...c}>`, drive the moment with
  `moment()`, `span()` or `burst()` so it lands ON `at`, then holds.
- Never `Cyl` with `r={0}` (use a tiny radius).
- Liquids must be slightly wider than their glass; see-through glass is very faint
  (meshBasicMaterial, opacity ~0.16, `depthWrite={false}`), or what's inside washes out.
- Hinged parts pivot on their hinge: wrap the part in a group placed at the hinge.
- Toon shading dulls pale glow colours: use a saturated colour plus a meshBasicMaterial glow disc.
- Small details seen head-on vanish: turn them side-on and scale up.
- Things that snap onto a surface must touch it exactly; a tilted cube's corner dips, so lift it.
- Add a test composition for the new prop, check stills, then delete the test.

## QA checklist (run on every contact sheet)

- [ ] A new picture at least every ~1.5 s; no shot longer than ~2.5 s.
- [ ] Every spoken number has its object, landing on its word.
- [ ] Each gesture is finished before its word, not on it or after it.
- [ ] Faces change about every 1.2 s and match the words.
- [ ] No face inside the caption band; captions readable on every background.
- [ ] Camera moving in almost every shot; no shake.
- [ ] No two shots in a row from the same angle; at least 5 angles used.
- [ ] Every shot shows an action, not a character beside a floating prop.
- [ ] Place changes at least every ~4 shots; the character is not always on the left.
- [ ] Nothing clipping: arms through bodies, heads through ceilings, props through shelves.
- [ ] No black or empty sky at the edges of high, low or side shots.
- [ ] Last line loops back to the first.
- [ ] `npx tsc --noEmit -p .` passes.

## Files

| Path | What |
|---|---|
| `src/kit/` | The style kit. Reuse it; don't fork it per video |
| `src/shorts/<slug>/` | One folder per short: `words.json`, `storyboard.md`, `Short.tsx` (+ `parts/` for long shorts) |
| `scripts/sheet.mjs` | Contact sheet maker behind `npm run sheet` |
| `scripts/transcribe.mjs` | Word timings behind `npm run transcribe`; `--model=onnx-community/whisper-small_timestamped` for non-English |
| `public/<slug>/` | That short's voice (and music/SFX) |
| `whisper/` | Speech model cache, downloaded on first transcribe (not committed) |
| `src/Root.tsx` | Registers every composition |
| `src/TestScene.tsx`, `src/*Test*.tsx` | Kit test scenes; good examples to copy from |
| `out/` | Stills, sheets and renders (not committed) |

## Flat-character cinematic style — `src/kit/flat/`

A second look, closer to pro animated explainers: a flat 2D cartoon person (a cut-out card with
an ink outline) standing in a real-scale, textured, lit 3D set, finished with depth of field,
bloom, vignette and grain. Example and test: `src/shorts/style-test/BoilerTest.tsx`
(composition `StyleTest-boiler`). Copy its structure.

| File | What |
|---|---|
| `flat/FlatCharacter.tsx` | `FlatPerson who position facing startPose poses startFace faces talk` — a kid is ~1.3 m. The card always faces the camera, casts a person-shaped shadow, never jitters. Poses: idle · point · present … (see file) |
| `flat/BoilerRoom.tsx` | Textured boiler room in real metres: boiler 3.6 m, fire mouth with coals + flames, gauge, steam valve, window light shaft and dust. Props `pressure fire steam steamFrom` |
| `flat/FX.tsx` | `Steam` · `Embers` · `LightShaft` · `Dust` · `flicker()`, all frame-driven (repeatable) |
| `flat/textures.ts` | `tex.brick/concrete/metal/puff/shaft` — procedural canvas textures, cached |
| `flat/Post.tsx` | `<Post focus aperture bloom vignette grain warmth exposure/>` inside the ThreeCanvas; takes over rendering |

Rules learned the hard way:
- **Scale is real metres.** People ~1.3 (kid) / ~1.75 (adult); doors 2 m; nothing "about 2x".
  Props and characters never overlap: give each its own floor spot and check a still.
- **One character position per scene.** The kid does not move between shots; only the camera
  changes. That is what stops the "character jumps every shot" look.
- **Faces above the caption band:** aim the camera's `look` at about head height (y ≈ 1.0–1.3
  for a kid); a look point far above the head pushes the face down into the captions.
- **Every camera move has a reason** (follow the pointing hand, tilt up to the steam on "steam!").
- **Post:** sizes its buffers inside `useFrame` (Remotion can capture before effects run; a
  1×1 composer makes the frame one flat colour). Depth target must be `UnsignedByteType`
  (RGBA-packed depth). `focus` = the subject's head as a world point; aperture 0.9 medium, 1.4 close.
- **Glow:** only HDR colours bloom. Keep fire around ×1–2 and `toneMapped={false}`; ×2.6+ on a
  big plane blows out to a white card.
- **AutoShadows userData flags:** `cinema`/`keep` (light stays on), `castShadow` (unlit card still
  casts), `noShadow` (does not receive), `noDepth` (ignored by depth of field), `depthMat`
  (custom depth material, e.g. alpha-tested cut-outs).

## "Build it up" format — visual recipe
Script shape: see the plugin's `references/idea-and-script.md`, Format B. This is how each beat looks on screen (measured from the reference shorts):

**The world**
- One set for the whole video: an isometric "diorama" of real-scale ground, water and buildings.
- Bright soft daylight, earth tones, plus one accent colour for highlights (cyan or orange).
- No talking character needed. If you do use one (comedic format), keep them at the side as a witness. They are not the subject.

**Camera**
- Home angle: a high 3/4 view at 45–60° looking down. Return to it between steps so the viewer sees the machine grow.
- Cut every 2–5 s, about 10–15 shots in 60 s.
- Close-ups only for a part that just arrived or a problem that just appeared.
- Cutaway side views (orthographic) for "inside" physics, such as pressure arrows or a hidden rail.

**One step = one visual change, in this order:**

| Narration beat | On screen |
|---|---|
| "But [problem]" | The faulty part is tinted red, pulses, cracks or leaks |
| "So you [fix]" | The new part drops in from above or snaps into place in 6–10 frames with overshoot. Play a thud or click SFX |
| "Now [result]" | The thing works (water rises, wheel spins). Hold 1–2 s |

**No word captions.** This format does not use `<Captions>` (no `words.json` import, no caption band). The only text on screen is the part labels below.
- With no caption band, the lower part of the frame is free: frame the machine in the middle of the frame, not above a band, and don't leave the lower half as empty ground.
- The face-above-the-caption-band rules elsewhere in this file do not apply to this format.

**On-screen extras**
- A small pill label ("MOTOR", "SPILLWAY") with a thin leader line, shown on the step that names a part.
- Flow arrows or particles inside see-through pipes: blue means cold or in, orange means hot or out.

**Finale**
- A wide pull-back hero shot of the whole machine running.
- The goal from the hook is met (lights come on, the bag reaches the top).

**SFX**
- Thud for drop-ins, click for snaps, water, whirr, zap.
- Music low under the voice, from the user's own files only.

**Kit: `src/kit/props/BuildUp.tsx`** (worked example: `src/shorts/thermal-plant/`)

| Export | What it is | Key props |
|---|---|---|
| `DropIn` | Wraps any part so it falls in with overshoot | `at`, `height`, `dur` |
| `Pipe` | Tube along points that draws itself on | `points`, `at`, `draw`, `color`, `r` |
| `FlowArrows` | Arrows moving along a pipe path | `points`, `at`, `color`, `count` |
| `Hearth` | Brick fire pit; put things on top at `HEARTH_TOP * scale` | `position`, `scale` |
| `Pot` | Steel pot with water, bubbles, steam, bolted lid | `boil`, `steam`, `lid` (frames) |
| `SightGlass` | Glass tube showing the water level 0..1 | `level`, `warn` |
| `Alarm` | Red flashing beacon | `at`, `until` |
| `Pump` | Small pump block; `stopAt` coasts the wheel to a stop | `color`, `stopAt` |
| `House` | Cottage whose windows light up; `off` turns the light back out | `lit`, `off`, `color`, `roof` |
| `Pole`, `poleTip` | Power pole, and the point to hang wires from | `h` |

**Kit: `src/kit/props/Dam.tsx`** (worked example: `src/shorts/dam/`)

| Export | What it is | Key props |
|---|---|---|
| `DamWall` | Concrete wall that cracks, thickens at the base, curves into the lake, spills over | `half`, `height`, `thin`, `base`, `curve`, `red`, `crack`, `fixed`, `spill` |
| `StoneRow` | Stones dropping one by one across a stream, with gaps | `half`, `count`, `at`, `step`, `size` |
| `ClayFill` | Clay packed between the stones; `soft` 0..1 slumps it | `half`, `height`, `soft` |
| `Rain` | Falling rain streaks over an area | `center`, `size`, `amount`, `count` |
| `Chute` | Open channel (spillway) along points, water fills 0..1 | `points`, `width`, `wall`, `water` |
| `CONCRETE`, `CLAY`, `LAKE`, `damFaceZ` | Shared colours and the wall face position | — |

**Lessons from the thermal-plant build (10 + 50 contact-sheet passes, log in `out/iterations.md`)**
- Portrait is narrow (horizontal fov about 23°). Cameras placed by eye come out about 2× too close. Scale them out with one factor (`ZOOM` in the example's `shot()`).
- A long row of parts (machine + village) never fits a portrait wide shot side-on. For the finale, look *down the row* from the end, so the payoff (lit houses) is in front and the machine sits behind.
- Keep a hero prop at 1× scale. Scaling one up for a close-up shows in every later wide shot.
- Check each close-up from the angle it is actually filmed at: a solid rim disc hid the pot's water and read as a grey lid.
- Dusk/night tints: keep the overlay light (opacity ≤ 0.6). Avoid a full-frame colour grade on top of it; it washes the scene out.
- Keep a pill label clear of bright sky props (the sun): a label over the sun is hard to read. Move it to clear sky or lower.
- A side-on shot of two parts on one axle (turbine + generator) cuts one of them off in portrait. Aim at the part being named and let the other one be cut, never the named one.
- Cutting between two shots of the same object from a similar angle reads as a jump cut. Change the height (eye level ↔ high), not just the distance.
- A shot that opens before its prop drops in should start close on what is already there (the fire), then pull back as the new part lands. Never open on empty ground.
- Shoot from the lit side. A camera behind the machine leaves every part in shadow and it reads dull and blue.
- When naming a small part (pump), check it is not hidden behind a big one (pot) at the moment its label shows. Raise the camera or swing it until the part clears.
- Check the first 2–3 frames of every shot: a pullback that starts too tight cuts the subject off on frame one.

**Lessons from the dam build (13 passes: 12 contact sheets + 1 final-file check, log in `out/iterations.md`)**
- Custom geometry must wind its triangles counter-clockwise seen from outside. Inverted faces render solid black under the kit's BackSide ink hull.
- Tall banks or cliffs beside the subject swamp a portrait frame. Film the subject from above the bank top (high front, or from on top of the bank), not from between them at low height.
- A row of objects that should show gaps (stones) needs fewer, smaller pieces spaced out; packed pieces read as one block.
- Start the first drop-in within the first few frames; an empty opening second loses the hook.
- Check the bottom edge of every wide shot for props cut in half (houses in the foreground). Move the camera closer to the subject so near props pass under it, rather than pulling back.
- A camera at bank-top height sees the shaded inner face of the far bank as a dark slab. Centre the camera on the channel and lift it so the bank top shows as flat green.

**Lessons from the water-tower build (10 passes: 9 contact sheets + 1 final-file check, log in `out/iterations.md`)**
- `Pump stopAt={f}` coasts the pump to a stop instead of freezing it; `House off={f}` turns its window light back out (stagger `off` per house so the town goes dark in a ripple).
- When houses ring the subject, a camera placed by eye lands behind a roof. Put it in a gap between houses or above roof height (roofs top out about y 1.25), and place it exactly with `shot(pos, look, 40, 1)` (k = 1 means no ZOOM scaling).
- Look down the frustum edges too: a roof that is off the centre line still shows as a big wedge in a bottom corner. Lift the camera or swing it until the nearest house is outside the ~23° portrait width.
- Keep tree rings clear of paths: a tree on the route hides the cart walking it.
- A small level gauge (sight glass) must face the cameras that film it. Rotate it toward them and give it a light frame so the level reads at sheet scale.

## Realistic (semi-real PBR) style — `src/kit/real/`

Closest we get to Blender/C4D explainer shorts without a real renderer. Picked by the user as style 2 ("Semi-realistic"; see the plugin's `references/style.md`). Full shorts to copy: `src/shorts/arch-bridge/` (landscape and a big structure) and `src/shorts/water-tower/` (small town, well, pump, pipes, tower). Both use metre cameras `sh(pos, look, fov)` in `common.tsx`. Minimal test: `src/shorts/real-test/ArchBridge.tsx` (composition `RealTest-arch`).
- 9:16 is only about 23° wide at fov 40, so put the camera about 2.5 × the subject's width away (a 10 m tower needs 20–25 m).
- Coloured metal: `map={tex.metal(c,…)}` with NO `color={c}`. The two tints multiply and the part goes navy. Keep metalness about 0.2.
- No characters, no word captions. Short part-name `Tag`s only.
- `<ThreeCanvas shadows ...>` then `<RealStage/>` (gradient sky = background + image-based light, one soft-shadow sun), `<RealWater/>` for any water, and `<RealPost/>` LAST (GTAO ambient occlusion → HDR bloom → ACES → grade). Only three's bundled `examples/jsm`; nothing to install.
- Sky props: `zenith`, `horizon`, `skyBright` (HDR multiplier, ~1.7–2.2). Fog defaults to the horizon colour (250→1100); `fog={null}` turns it off.
- Keep the SUN BEHIND THE CAMERA (azimuth roughly opposite the view direction). Facing the sun blows the frame out to white haze. `sunDir`: azimuth 0 = from +z, 90 = from +x.
- Bloom works on HDR values: keep `bloomThreshold` ≈ 2.5. A low threshold turns the whole sky into haze.
- Defaults that worked: exposure 0.6, env 0.5, bloom 0.15, ao 1.
- `RealStage` sets `camera.far` (default 1200) because CameraRig sets 200; open landscapes need it.
- Extend ground/water planes to the horizon (≥1200 m) or a hard edge shows against the sky.
- Every mesh casts/receives shadows; opt out with `userData.noShadow = true`.
- Materials: meshStandardMaterial / meshPhysicalMaterial with `real.*` (asphalt, grass, earth) and `tex.*` maps + `tex.bump()`. NO toon materials or ink hulls. Large surfaces want small texture repeats (e.g. [0.25,0.25]) or they streak.
- RealPost on a TOON short (e.g. windmill `common.tsx`): use only the AO + grade (`bloom={0} exposure={1}`) with `dpr={2}` on the canvas. It gives contact shadows and depth, but the 2× supersampling gives almost nothing visible. Cutaway shells drawn BackSide get grey ghost smudges (they are missing from the AO depth pass); fix with `aoDoubleSided`. `aoSkipSeeThrough` also hides transparent / no-depthWrite meshes from AO. Both are opt-in, default off. Pass `--props='{"lq":true}'` to the windmill for the old fast look.
- Known weak spots: grass visibly tiles at distance, reflections under structures are dark/smeary, box cars read as crude. Fix these per short; do not claim C4D parity.
