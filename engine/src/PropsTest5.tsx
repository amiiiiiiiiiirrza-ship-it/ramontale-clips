import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Block } from "./kit/shapes";
import { BalanceScale, Dice, Gears, Globe, Key, Plant, Shield, Thermometer } from "./kit/props/Tools";

// Look check for props batch 4: each one lands on its own frame, 8 frames apart.
export const PropsTest5: React.FC = () => {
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
        <Globe at={30} position={[-1.15, 2.4, 0]} scale={0.75} />
        <BalanceScale at={38} position={[-0.4, 2.4, 0]} scale={0.7} />
        <Gears at={46} position={[0.42, 2.4, 0]} scale={0.75} />
        <Thermometer at={54} position={[1.15, 2.4, 0]} scale={0.8} />
        {/* Floor row */}
        <Plant at={62} position={[-1.05, 0, 0.6]} scale={0.9} />
        <Dice at={70} value={5} position={[-0.3, 0, 0.6]} />
        <Shield at={78} position={[0.38, 0, 0.6]} scale={0.85} />
        <Key at={86} position={[1.1, 0, 0.5]} scale={0.85} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
