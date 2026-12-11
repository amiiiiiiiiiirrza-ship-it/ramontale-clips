import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Place } from "./kit/Place";
import { CropRow, DigSpot, FruitTree, GoldCoin, Hoe, SeedPouch, WateringCan } from "./kit/props/Farm";

// Look check for the farm props, on the farm set: each one lands on its own frame.
export const FarmPropsTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  const cam = { pos: [-0.6, 4.2, 4.2] as [number, number, number], look: [-0.6, 0, -0.2] as [number, number, number], fov: 45 };
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={cam} to={cam} end={150} />
        <Place name="farm" />
        <DigSpot at={20} position={[-1.25, 0.01, 1.1]} />
        <GoldCoin at={30} position={[-1.25, 0.05, 1.35]} scale={1.2} />
        <Hoe at={40} position={[-0.75, 0, 1.0]} />
        <SeedPouch at={50} position={[-0.2, 0, 1.5]} />
        <WateringCan at={60} position={[-0.35, 0, 0.6]} />
        <CropRow kind="tomato" at={72} position={[-0.8, 0.01, -0.2]} n={4} gap={0.4} />
        <CropRow kind="carrot" at={78} position={[-0.8, 0.01, 0.25]} n={4} gap={0.4} />
        <CropRow kind="cabbage" at={84} position={[-0.8, 0.01, -0.65]} n={4} gap={0.4} />
        <CropRow kind="pumpkin" at={90} position={[-0.8, 0.01, -1.1]} n={3} gap={0.5} />
        <FruitTree at={100} position={[0.1, 0, -1.7]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
