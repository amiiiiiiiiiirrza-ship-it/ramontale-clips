import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Block } from "./kit/shapes";
import { ChartBoard, Heart, MagnifyingGlass, Padlock, Rocket, Target, Trophy, WarningSign } from "./kit/props/Ideas";

// Look check for props batch 2: each one lands on its own frame, 8 frames apart.
export const PropsTest3: React.FC = () => {
  const { width, height } = useVideoConfig();
  const cam = { pos: [0, 1.6, 7.6] as [number, number, number], look: [0, 1.4, 0] as [number, number, number], fov: 40 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#e9e4f5" }}>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={cam} to={cam} end={150} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 6, 5]} intensity={2} />
        <Block size={[12, 7, 0.2]} color="#e9e4f5" position={[0, 3, -2]} ink={0} />
        <Block size={[12, 0.1, 10]} color="#d8cfe9" position={[0, -0.05, 2]} ink={0} />
        {/* Top shelf */}
        <Block size={[4, 0.08, 1]} color="#2f3445" position={[0, 2.36, -0.3]} />
        <Trophy at={30} position={[-1.15, 2.4, 0]} scale={0.8} />
        <Rocket at={38} position={[-0.4, 2.4, 0]} scale={0.7} />
        <Heart at={46} position={[0.45, 2.4, 0]} scale={0.9} />
        <Padlock at={54} position={[1.1, 2.4, 0]} scale={0.8} />
        {/* Floor row */}
        <Target at={62} position={[-1.05, 0, 0.6]} scale={0.7} />
        <MagnifyingGlass at={70} position={[-0.35, 0, 0.6]} scale={0.9} />
        <ChartBoard at={78} title="GROWTH" position={[0.35, 0, 0.6]} scale={0.6} />
        <WarningSign at={86} position={[1.05, 0, 0.4]} scale={0.6} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
