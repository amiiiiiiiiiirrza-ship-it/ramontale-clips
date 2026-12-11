import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../kit/Camera";
import { AutoShadows } from "../../kit/Cinema";
import { Captions } from "../../kit/Captions";
import { BoilerRoom } from "../../kit/flat/BoilerRoom";
import { FlatPerson } from "../../kit/flat/FlatCharacter";
import { Post } from "../../kit/flat/Post";

// Style test: one 5 s beat in the flat-character / textured-set look.
const KID: [number, number, number] = [0.7, 0, 1.0];
const HEAD: [number, number, number] = [0.7, 1.15, 1.0];

const WORDS = [
  { text: "This", startMs: 300, endMs: 500 },
  { text: "is", startMs: 520, endMs: 650 },
  { text: "a", startMs: 670, endMs: 720 },
  { text: "boiler.", startMs: 740, endMs: 1300 },
  { text: "It", startMs: 2050, endMs: 2200 },
  { text: "burns", startMs: 2220, endMs: 2550 },
  { text: "coal", startMs: 2570, endMs: 3000 },
  { text: "to", startMs: 3550, endMs: 3650 },
  { text: "make", startMs: 3670, endMs: 3900 },
  { text: "steam!", startMs: 3920, endMs: 4600 },
];

export const BoilerTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const shot = frame < 60 ? 0 : frame < 105 ? 1 : 2;
  const pressure = interpolate(frame, [105, 140], [0.2, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <ThreeCanvas width={width} height={height} shadows>
        {shot === 0 && <CameraRig from={{ pos: [2.3, 1.15, 4.6], look: [0.0, 1.3, -0.2], fov: 40 }} to={{ pos: [2.05, 1.12, 4.15], look: [0.0, 1.3, -0.2], fov: 40 }} start={0} end={59} />}
        {shot === 1 && <CameraRig from={{ pos: [2.5, 1.05, 3.0], look: [0.3, 1.0, 0.3], fov: 38 }} to={{ pos: [2.35, 1.05, 2.75], look: [0.3, 1.0, 0.3], fov: 38 }} start={60} end={104} />}
        {shot === 2 && <CameraRig from={{ pos: [-0.3, 2.1, 1.4], look: [-1.2, 1.9, -0.4], fov: 40 }} to={{ pos: [-0.5, 2.5, 1.3], look: [-1.4, 3.2, -0.8], fov: 42 }} start={112} end={149} />}
        <AutoShadows />
        <BoilerRoom pressure={pressure} steam={frame >= 112} steamFrom={112} />
        <FlatPerson
          who="kid"
          position={KID}
          facing="left"
          startPose="idle"
          poses={[{ at: 30, pose: "point" }, { at: 64, pose: "present" }]}
          startFace="smile"
          faces={[{ at: 62, face: "wow" }]}
          talk={[[9, 40], [61, 90]]}
        />
        <Post focus={shot === 2 ? [-1.2, 2.0, -0.42] : HEAD} aperture={shot === 1 ? 1.4 : 0.9} bloom={0.6} />
      </ThreeCanvas>
      <Captions words={WORDS} />
    </>
  );
};
