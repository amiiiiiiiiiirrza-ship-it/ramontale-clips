# Steps 1–2: Topic and script

## 1. Topic
If the user named a topic, still check it first (step 3 below). Otherwise suggest topics like this:

1. **See what is already made.** Run `node "EXTENSION/scripts/topics.mjs" list`. It holds every topic that
   has a finished video (slug, title, category, style, keywords, date), newest first.
2. **Stay on what we are working on.** The current theme is the topic the user just named, or else
   the category of the last 3 made videos (`topics.mjs recent 3`). For example, the latest are
   water tower, windmill and arch bridge, all in *engineering*, so suggest more "how is this built"
   machines and structures: escalator, lock gate, suspension bridge, lighthouse, sewer, cable car.
   Pick close neighbours of the recent videos, not random facts.
3. **Never repeat.** For each idea, run `node "EXTENSION/scripts/topics.mjs" check "<idea>"`. A match lists
   made videos that share words with it. If it is the same subject (another dam, the same water
   tower), drop it and pick another. A shared word alone is not a repeat: "suspension bridge" is
   new even though "arch bridge" exists. A new angle on a made subject is fine only if the user asks
   for it.
4. Offer 3 that passed, in a short table (topic, one-line hook, style 1 or 2 that fits best).
   Under the table, always add: **"4) Your own topic: just type it."**
   If the user names a topic that is already made, say so in one line (title and date) and ask
   whether to do it anyway or pick a new one.

Good topics for this look:
- one surprising fact a viewer can picture (a body, a habit, money, space, animals, history)
- a clear number in it (each number becomes an on-screen object later)
- a "you" angle: it is about the viewer's own day

If the topic is a machine or structure, use Format B ("Build it up") below for the script.

Wait for the user to pick one, or to type their own.

**The user's own topic:** take it as given. Do not swap it for one of yours.
- Run `topics.mjs check "<their topic>"`. If it is clearly the same subject as a made video, say
  so in one line (title and date) and ask: make it anyway, or pick another? Otherwise go on.
- If it is vague ("something about water"), offer 2–3 sharper versions of *their* idea and let
  them pick.
- If it is a machine or structure, use Format B below.
- When logging it later (`topics.mjs add`), write the title and keywords in English, so `check`
  can match it in future, whatever language the video is in.

## 2. Script
Write it **in the language chosen in step 0** (English by default), in a code block so it is easy
to copy. Use the language's own script (Devanagari for Hindi, Urdu script for Urdu, and so on),
not Roman letters, unless the user asks for that. For a non-English script, add a short English
gloss under the block only if the user asks. Rules:

| Rule | Value |
|---|---|
| Length | ~165 words for 50 s (130–190 is fine). Scale for other lengths: ~3.3 words per second |
| Voice | Talk to "you". Short sentences. No lists, no headings, no stage directions |
| Opening line | A hook the viewer can see in their head, inside the first 2 s |
| Turn | A twist or "but" at 70–85% of the way through |
| Ending | The last line loops back to the opening line, so a replay feels seamless |
| Numbers | Say them as words people speak ("three hours", "half"). Each one gets an object |
| Pictures | Every sentence should be something a stickman can act out in a real place with real objects. Places and props not in the kit yet are built in step 3b (`assets.md`), so write the story the way it should be told |

Under the block, one line: word count and expected length. Word pace differs by language (for
example Hindi and Spanish run a bit faster per word than English), so judge length by how long it
reads aloud, not only by the count.

Wait for the user to approve or change it. Then go to `voice.md`.

## Format B: "Build it up" (the engineering-short format)
Use this when the topic is a machine or structure (dam, escalator, cable car, bridge, power plant, pool heater). Measured from 7 reference shorts (30–64 s each).

**Shape:**
1. **Hook (1 line):** "If you want / put X…" plus the naive first try. Example: "If you put stones across a stream, the water should stop…"
2. **Chain of 5–8 steps.** Each step is three short beats:
   - **But** a problem: "…but it just runs through the gaps."
   - **So you** make one physical fix: "So you fill the gaps with clay."
   - **Now** the result, often leading to the next problem: "Now the water rises…"
3. **Payoff (1 line):** "You just built a [thing]."
   - Comedic version: the fixes escalate absurdly and the last line is a joke, for example a pool heater that ends with a coal plant in the neighbour's yard.

**Rules:**

| Rule | Value |
|---|---|
| Length | 100–200 words (30–60 s). Each step takes 4–8 s |
| Voice | "you" throughout. Present tense. No jargon until the step that needs the word, then name it once ("this is called a spillway") |
| Every fix | One object the viewer can see appear: a part, a pipe, a wall, a motor |
| Every problem | Must be visible too: a leak, a crack, a swing, a spark |
| Order | Simplest version first. Each fix adds exactly one part, so the final machine is the sum of every step |
| Ending | The finished machine working, ideally doing the job from the hook (houses light up, bag reaches the top) |

**Template:**
```
If you want [goal], you could just [naive try].
But [problem you can see].
So you [fix 1].
Now [result]. But [problem 2].
So you [fix 2]…
…
You just built a [thing].
```
