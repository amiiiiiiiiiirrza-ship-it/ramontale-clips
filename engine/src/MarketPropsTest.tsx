import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Place } from "./kit/Place";
import { Basket, FoodBowl, Shirt, ThoughtBubble } from "./kit/props/Market";

// Look check for the market props, in the market: each one lands on its own frame.
export const MarketPropsTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  const cam = { pos: [0, 1.9, 4.6] as [number, number, number], look: [0, 1.1, 0] as [number, number, number], fov: 45 };
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={cam} to={cam} end={150} />
        <Place name="market" />
        <ThoughtBubble at={30} position={[0, 2.3, 0]} scale={0.9}>
          <FoodBowl at={40} position={[-0.32, -0.12, 0]} scale={0.8} />
          <Shirt at={50} position={[0.4, -0.75, 0]} scale={0.6} />
        </ThoughtBubble>
        <Basket at={70} position={[-0.9, 0, 0.6]} />
        <FoodBowl at={60} position={[0.9, 0, 0.6]} />
        <Shirt at={80} position={[0, 0, 0.8]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
