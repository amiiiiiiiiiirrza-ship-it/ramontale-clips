import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { CameraRig, Shot } from "./kit/Camera";
import { Character } from "./kit/Character";
import { Place, PlaceName } from "./kit/Place";
import { Shots } from "./kit/Shots";

// Look check for the dissolve: three shots, the 2nd and 3rd fully in on frames 45 and 90.
const Scene: React.FC<{ place: PlaceName; from: Shot; to: Shot; start: number; end: number; pose: "wave" | "point" | "shrug" }> = ({ place, from, to, start, end, pose }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height}>
      <CameraRig from={from} to={to} start={start} end={end} />
      <Place name={place} />
      <Character who="adult" position={[0, 0, 0]} poses={[{ at: start + 12, value: pose }]} faces={[{ word: start + 14, face: "happy" }]} />
    </ThreeCanvas>
  );
};

export const DissolveTest: React.FC = () => (
  <Shots
    end={135}
    shots={[
      { start: 0, render: () => <Scene place="livingRoom" pose="wave" start={0} end={45} from={{ pos: [0.3, 1.7, 8.2], look: [0, 1.3, 0], fov: 40 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.3, 0], fov: 40 }} /> },
      { start: 45, render: () => <Scene place="street" pose="point" start={39} end={90} from={{ pos: [-0.3, 1.7, 8.2], look: [0, 1.3, 0], fov: 40 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.3, 0], fov: 40 }} /> },
      { start: 90, render: () => <Scene place="lab" pose="shrug" start={84} end={135} from={{ pos: [0, 1.9, 8.4], look: [0, 1.3, 0], fov: 40 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.3, 0], fov: 40 }} /> },
    ]}
  />
);
