import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTION_BAND, CLOTH, INK } from "./theme";
import { easeOut, msToFrame } from "./timeline";

// Word-by-word captions in the band at ~70% height (theme.ts CAPTION_BAND); faces stay out of it.
// Words come straight from the transcript: { text, startMs, endMs }, the same shape
// whisper.cpp / @remotion/captions give, so no conversion step.
export type Word = { text: string; startMs: number; endMs: number };

const MAX_WORDS = 3; // a page holds at most 3 words (~1 picture's worth)
const GAP_MS = 300; // a pause this long starts a new page
const TAIL_MS = 400; // the last page stays this long after its last word
const POP = 3; // frames for the page / word pop

type Page = { words: Word[]; start: number; end: number };

// Split the words into pages: new page after punctuation, after a pause, or when full.
export const toPages = (words: Word[], fps: number): Page[] => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const stop = /[.,!?;:]$/.test(w.text.trim());
    if (!next || stop || cur.length >= MAX_WORDS || next.startMs - w.endMs >= GAP_MS) {
      groups.push(cur);
      cur = [];
    }
  });
  // A page shows from its first word until the next page's first word, so there is no empty gap.
  return groups.map((g, i) => ({
    words: g,
    start: msToFrame(g[0].startMs, fps),
    end: i + 1 < groups.length ? msToFrame(groups[i + 1][0].startMs, fps) : msToFrame(g[g.length - 1].endMs + TAIL_MS, fps),
  }));
};

export const Captions: React.FC<{ words: Word[]; showBand?: boolean }> = ({ words, showBand }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const page = toPages(words, fps).find((p) => frame >= p.start && frame < p.end);
  const top = CAPTION_BAND.top * height;
  const bandH = (CAPTION_BAND.bottom - CAPTION_BAND.top) * height;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Debug only: shows the band so you can check no face sits inside it */}
      {showBand && <div style={{ position: "absolute", top, height: bandH, left: 0, right: 0, background: "rgba(255,0,80,0.18)", borderTop: "3px dashed #ff2d6f", borderBottom: "3px dashed #ff2d6f" }} />}
      {/* A soft dark pool behind the words so white text holds on pale ground (sand, sky, golden light) */}
      {page && <div style={{ position: "absolute", top: top - bandH * 0.25, height: bandH * 1.5, left: 0, right: 0, opacity: interpolate(frame, [page.start, page.start + POP], [0, 1], { extrapolateRight: "clamp" }), background: "radial-gradient(ellipse 62% 42% at 50% 50%, rgba(25,14,35,0.42) 0%, rgba(25,14,35,0.22) 55%, rgba(25,14,35,0) 100%)" }} />}
      {page && (
        <div
          style={{
            position: "absolute",
            top,
            height: bandH,
            left: "7%",
            right: "7%",
            display: "flex",
            flexWrap: "wrap",
            alignContent: "center",
            justifyContent: "center",
            columnGap: 36,
            transform: `scale(${interpolate(frame, [page.start, page.start + POP], [0.86, 1], { extrapolateRight: "clamp", easing: easeOut })})`,
          }}
        >
          {page.words.map((w, i) => {
            const at = msToFrame(w.startMs, fps);
            const active = frame >= at && (i + 1 === page.words.length || frame < msToFrame(page.words[i + 1].startMs, fps));
            // Not spoken yet: keep its space so the line never shifts, but don't show it
            const said = frame >= at;
            const pop = active ? interpolate(frame, [at, at + POP], [1.14, 1], { extrapolateRight: "clamp", easing: easeOut }) : 1;
            return (
              <span
                key={i}
                style={{
                  fontFamily: "'Arial Black', 'Helvetica Neue', Arial, 'Kohinoor Devanagari', 'Devanagari Sangam MN', 'Noto Nastaliq Urdu', 'Geeza Pro', 'Hiragino Sans', 'PingFang SC', 'Apple SD Gothic Neo', sans-serif",
                  fontWeight: 900,
                  fontSize: 92,
                  lineHeight: 1.1,
                  color: active ? CLOTH.amber : "#ffffff",
                  WebkitTextStroke: `22px ${INK}`,
                  paintOrder: "stroke fill",
                  textShadow: "0 9px 0 rgba(0,0,0,0.35), 0 0 28px rgba(0,0,0,0.45)",
                  display: "inline-block",
                  opacity: said ? 1 : 0,
                  transform: `scale(${pop})`,
                }}
              >
                {w.text.trim()}
              </span>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
