import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Character } from "./kit/Character";
import { CameraRig } from "./kit/Camera";
import { Place } from "./kit/Place";

// 5-second check of the rig: a wave, a point, two face swaps, a walk-in, idle blinks.
export const TestScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#bfe3ff" }}>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={{ pos: [0.3, 1.8, 8.5], look: [0, 1.3, 0], fov: 42 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.3, 0], fov: 40 }} end={150} />
        <Place name="museum" />
        <Character
          who="adult"
          position={[-0.95, 0, 0]}
          facing={0.25}
          poses={[{ at: 30, value: "wave" }, { at: 75, value: "point" }, { at: 120, value: "shrug" }]}
          faces={[{ word: 32, face: "happy" }, { word: 77, face: "smug" }, { word: 122, face: "confused" }]}
        />
        <Character
          who="kid"
          position={[1.0, 0, 0]}
          facing={-0.25}
          walk={{ from: [2.5, 0.5], to: [1.0, 0], start: 0, end: 40 }}
          poses={[{ at: 60, value: "armsUp" }]}
          faces={[{ word: 62, face: "shocked" }]}
          startFace="smile"
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
