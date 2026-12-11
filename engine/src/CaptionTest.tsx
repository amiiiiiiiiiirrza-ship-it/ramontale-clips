import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Captions, Word } from "./kit/Captions";
import { Character } from "./kit/Character";
import { CameraRig } from "./kit/Camera";
import { Place } from "./kit/Place";

// Sample transcript in whisper's shape (ms). Pages break on punctuation, pauses and every 3 words.
const WORDS: Word[] = [
  ["You", 0, 180], ["check", 200, 420], ["your", 440, 560], ["phone", 580, 900],
  ["ninety-six", 940, 1500], ["times", 1520, 1800], ["a", 1820, 1880], ["day.", 1900, 2250],
  ["Here's", 2450, 2700], ["the", 2720, 2800], ["weird", 2820, 3100], ["part,", 3120, 3450],
  ["most", 3600, 3850], ["of", 3870, 3950], ["it", 3970, 4050], ["is", 4070, 4150], ["boring.", 4170, 4600],
].map(([text, startMs, endMs]) => ({ text: text as string, startMs: startMs as number, endMs: endMs as number }));

export const CaptionTest: React.FC<{ showBand?: boolean }> = ({ showBand = true }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#bfe3ff" }}>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={{ pos: [0.3, 1.8, 8.5], look: [0, 1.3, 0], fov: 42 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.3, 0], fov: 40 }} end={150} />
        <Place name="livingRoom" />
        <Character who="adult" position={[-0.95, 0, 0]} facing={0.25} poses={[{ at: 20, value: "point" }]} faces={[{ word: 26, face: "smug" }]} />
        <Character who="kid" position={[1.0, 0, 0]} facing={-0.25} poses={[{ at: 70, value: "armsUp" }]} faces={[{ word: 72, face: "shocked" }]} />
      </ThreeCanvas>
      <Captions words={WORDS} showBand={showBand} />
    </AbsoluteFill>
  );
};
