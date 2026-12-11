# Step 3: Voice

The plugin does not make the voice. Say:

"Record or generate the voice for this script with any tool you like (your own mic, ElevenLabs,
or anything else). Keep the pauses short. Then drop the audio file here."

If the language is not English, add: "Record it in <language>, with a voice that speaks it
natively." The voice must be in the same language as the script.

Any of mp3, wav, m4a, aac, flac, ogg or webm works. Never invent a voiceover and never go on
without the file.

## When a file arrives
- **Slug:** from the file name. Lowercase it, turn spaces and underscores into dashes, drop other
  symbols (`My Phone Video.mp3` → `my-phone-video`). If the user gave a name, use that instead.
  If `WORK/.engine/src/shorts/<slug>/` already holds a finished short, add `-2`, `-3`, … rather
  than overwrite it.
- **Id:** `Short-` + the slug (`my-phone-video` → `Short-my-phone-video`). Remotion ids allow only letters, digits and dashes — never underscores.

Then go to `make-video.md`.
