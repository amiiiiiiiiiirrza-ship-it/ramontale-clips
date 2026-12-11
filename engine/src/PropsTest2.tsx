import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CameraRig } from "./kit/Camera";
import { Block } from "./kit/shapes";
import { Book, CoffeeCup, CoinStack, Laptop, LightBulb, MoneyBag, Phone, QuestionSign } from "./kit/props/Everyday";

// Look check for props batch 1: each one lands on its own frame, 8 frames apart.
export const PropsTest2: React.FC = () => {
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
        <Phone at={30} text="APP" position={[-1.15, 2.4, 0]} rotation={[0, 0.2, 0]} />
        <Laptop at={38} text="HELLO" position={[-0.4, 2.4, 0]} scale={0.7} rotation={[0.15, 0, 0]} />
        <LightBulb at={46} position={[0.45, 2.4, 0]} scale={0.8} />
        <CoffeeCup at={54} position={[1.1, 2.4, 0]} />
        {/* Floor row */}
        <CoinStack at={62} position={[-1.1, 0, 0.6]} />
        <MoneyBag at={70} position={[-0.4, 0, 0.6]} scale={0.8} />
        <Book at={78} title="GUIDE" position={[0.3, 0, 0.6]} rotation={[0, -0.25, 0]} />
        <QuestionSign at={86} position={[1.0, 0, 0.4]} scale={0.7} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
