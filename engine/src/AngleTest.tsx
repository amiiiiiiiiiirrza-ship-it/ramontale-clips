import { useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { angle, AngleName, CameraRig } from "./kit/Camera";
import { Character } from "./kit/Character";
import { Place, PlaceName } from "./kit/Place";
import { Shots } from "./kit/Shots";
import { Heart } from "./kit/props/Ideas";

const NAMES: AngleName[] = ["wide", "medium", "close", "high", "overhead", "low", "side"];
const PLACES: PlaceName[] = ["livingRoom", "street", "lab", "farm", "village", "market"];
const SEG = 10;
const Canvas: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return <ThreeCanvas width={width} height={height}>{children}</ThreeCanvas>;
};
export const ANGLE_TEST_END = NAMES.length * PLACES.length * SEG;
export const AngleTest: React.FC = () => (
  <Shots
    end={ANGLE_TEST_END}
    shots={PLACES.flatMap((p, pi) =>
      NAMES.map((n, ni) => {
        const s = (pi * NAMES.length + ni) * SEG;
        return {
          start: s,
          render: () => (
            <Canvas>
              <CameraRig {...angle(n, [-0.4, 1.2, 0])} start={s} end={s + SEG} />
              <Place name={p} />
              <Character who="adult" position={[-0.4, 0, 0]} facing={0.25} startFace="smile" />
              <Heart position={[0.6, 1.4, 0.4]} scale={0.6} />
            </Canvas>
          ),
        };
      })
    )}
  />
);
