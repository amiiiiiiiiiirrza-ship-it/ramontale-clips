import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Block } from "./kit/shapes";
import { Brain, Hammer, Magnet } from "./kit/props/Actions";

// Look check for props batch 5: each one lands on its own frame.
export const PropsTest6: React.FC = () => {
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
        <Brain at={30} position={[-0.7, 2.4, 0]} scale={0.9} />
        <Magnet at={42} position={[0.3, 2.4, 0]} scale={0.9} />
        {/* Floor row */}
        <Hammer at={56} position={[-0.1, 0, 0.6]} scale={1.3} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
