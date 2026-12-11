import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Block } from "./kit/shapes";
import { Calendar, Clock, Gauge, LedCounter, StackedBars } from "./kit/props/NumberObjects";

// Look check for the number objects: each one lands on its own frame, 10 frames apart.
export const PropsTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#e9e4f5" }}>
      <ThreeCanvas width={width} height={height}>
        <CameraRig from={{ pos: [0, 1.6, 7.6], look: [0, 1.4, 0], fov: 40 }} to={{ pos: [0, 1.6, 7.6], look: [0, 1.4, 0], fov: 40 }} end={150} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 6, 5]} intensity={2} />
        <Block size={[12, 7, 0.2]} color="#e9e4f5" position={[0, 3, -2]} ink={0} />
        <Block size={[12, 0.1, 10]} color="#d8cfe9" position={[0, -0.05, 2]} ink={0} />
        {/* Top shelf */}
        <Block size={[4, 0.08, 1]} color="#2f3445" position={[0, 2.36, -0.3]} />
        <LedCounter at={45} value={1250} caption="VIEWS" position={[-0.95, 2.4, 0]} scale={0.6} />
        <Gauge at={55} value={82} unit="%" position={[0.25, 2.4, 0]} scale={0.6} />
        <Calendar at={65} value={14} from={9} month={3} position={[1.15, 2.4, 0]} scale={0.6} />
        {/* Floor row */}
        <Clock at={75} to={15} from={12} position={[-0.75, 0.2, 0.3]} scale={0.7} />
        <StackedBars at={85} values={[20, 35, 55, 90]} unit="k" position={[0.75, 0.2, 0.3]} scale={0.7} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
