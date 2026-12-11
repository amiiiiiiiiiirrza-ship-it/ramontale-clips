# Step 0: Pick the 3D style and the language

Ask once, at the start of every new short, before the topic (or right after the user drops a
voice file). Use one short message with both questions:

> Which 3D style?
> 1) **Normal 3D**: toon cartoon world, stickman characters, ink outlines, captions.
> 2) **Semi-realistic**: real-scale textured world with soft shadows, sky light and bloom. Machines and buildings only, no characters.
>
> Which language for the script and voice? (English if you don't say.)

If the user already named a style ("realistic", "like the water tower", "toon"), don't ask it again.

**Language:**
- If the user names no language, or answers only the style, use **English**. Never stop to ask twice.
- If they wrote to you in another language and named none, still use English for the video, but
  say so in one line ("Using English. Say a language to change it.").
- Keep the language's ISO code in mind (`en`, `hi`, `ur`, `es`, `ar`, `fr`, ...). It is used for
  the script (step 2), the voice (step 3) and word timing (`--lang=<code>` in step 4a).
- If they drop a voice file first, ask the language too: it must match the voice.
Keep the choice in mind. When you write `src/shorts/<slug>/storyboard.md` (step 4b), make its first
line `Style: normal` or `Style: real`, and its second line `Language: <code>`. Later steps read
them from there. Steps 3b (assets) and 4 follow
the chosen style.

Both styles run on the same engine. Neither needs extra software or an install.

## 1) Normal 3D (toon)
- Kit: `src/kit/` (Character, Place, props, Camera `angle()`, Captions), plus `src/kit/flat/` when
  a flat cut-out person in a lit set fits better.
- References: `src/shorts/dam`, `src/shorts/windmill`, `src/shorts/power-plant`.
- Follow `make-video.md` exactly as written.

## 2) Semi-realistic (PBR)
- Kit: `src/kit/real/`. `RealStage` gives the sky, image-based light and sun. `RealWater` covers any
  water. `RealPost` goes last (AO, bloom, ACES, grade). `real.*` / `tex.*` give the textures.
  Read the "Realistic (semi-real PBR) style" section of `ENGINE/GEMINI.md` before building.
- References, copy their structure:
  - `src/shorts/arch-bridge/` (`common.tsx` + `Short.tsx`): an open landscape and a big structure.
  - `src/shorts/water-tower/`: a small town with a well, pump, pipes and a tower.
  - `src/shorts/canal-lock/`: a valley, a stone lock with gates, and rising water (state-driven levels).
- What changes from `make-video.md`:
  - **No characters, no stickmen, no toon materials, no ink hulls.** The story is told by the
    machine or building changing state (water rising, a pump spinning, lights turning on).
  - **No word captions.** Short part-name `Tag`s are allowed (e.g. `PUMP`, `KEYSTONE`), each on
    its word, about 1 per 3 shots.
  - **Cameras in metres:** `sh(pos, look, fov = 40)` from the short's `common.tsx`, with
    `move(a, b)` for a slow drift. Aim every camera at a named subject point.
  - **9:16 width rule:** at fov 40 the frame is only about 23° wide. A subject W metres wide needs
    the camera about 2.5 × W away. A 10 m tower needs roughly 20–25 m.
  - **Keep the model small enough to fit (check before building cameras).** Write the subject's
    full width (end to end, anchors included) in `storyboard.md`. Build it at **30–60 m wide**,
    not real-world size: a 170 m bridge needs the camera ~420 m away, where cables and people
    vanish. Scale long things down (a 40 m bridge span reads as "huge" on a phone) and keep the
    river, road or valley in proportion.
  - **Long subjects (bridges, dams, canals, trains):** for wide shots, look along the long axis
    from a 3/4 angle (camera off one end, 20–40° to the side) so the length runs into depth and
    fits the tall frame. A side-on view of a long thing never fits 9:16.
  - **Whole-subject shots:** the first shot, the "you just built a …" shot and the last shot must
    show the whole subject, edge to edge, with some sky or ground around it. Close-ups are for
    parts only (a tower top, a cable clamp), at most 1 in 3 shots, and every close-up must show
    a part the viewer can name — never just water, grass or a cut-off beam.
  - **Calm camera:** slow drifts, at most ~3 punch-ins, never the same angle twice in a row.
  - **Keep the sun behind the camera.** Facing it blows the frame out to haze.
  - **Water is never a flat colour.** Use `RealWater` or a textured, env-lit surface.
  - **Coloured metal:** use `map={tex.metal(c, …)}` WITHOUT also setting `color={c}`. The two
    tints multiply and the part goes navy or black. Keep metalness around 0.2.
  - Sound: the code-made `MusicBed`, `Ambience` and `SfxTrack`, as in the references.
  - **Tall walls (locks, dams, channels):** a camera outside a wall lower than its top sees only
    the wall face. Put the camera above the wall top, or near the long axis looking down the
    channel (see `src/shorts/canal-lock/`).
  - **Insides and cutaways (tunnels, pipes, rooms cut open):** keep the camera about 3× the
    tube or room width from the cut (30–45 m for a 10 m tube), so the whole cross-section and
    the earth or water around it show. Never put the camera within ~10 m of a wall: the frame
    fills with one grey surface. A view down the inside of a tube is fine, but at most 1 in 6 shots.
    For a long cutaway seen whole, look down a little from above the ground (camera 20–40 m up),
    not from low and far to the side: a low side camera sees past the cut edge and shows sky
    under the world. Never use a frame that is mostly dark or mostly dirt.
  - **Glow markers:** make level and height markers thin glowing lines on the walls. A wide glowing
    slab reads as flat water.
  - **Foam and spray:** flattened, translucent, randomly sized patches with `depthWrite={false}`.
    Round spheres read as white balls.
- Self-check (4d) is the same: stills at each shot's start and +8. Also check that no house, tree
  or roof edge blocks the subject. Test the cameras that sit near houses first. Then lay all stills
  side by side and ask: "Can I tell what the machine is in most frames?" If more than 1 in 4
  frames show only water, ground, sky or a cut-off part, the cameras are too close or the model
  is too big. Pull back or scale the model down, and check again.
- Renders are slower (AO and bloom). Expect about 2–3× the normal-3D render time.
