import { useCurrentFrame, interpolate } from "remotion";
import { Block } from "../../kit/shapes";
import type { V3 } from "./common";

// A wall light switch whose rocker flips down→up on `flip`.
export const WallSwitch: React.FC<{ flip: number; position?: V3; scale?: number }> = ({ flip, position, scale = 1 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [flip - 3, flip + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <Block size={[0.22, 0.34, 0.03]} color="#f6f2ea" position={[0, 0, 0.015]} ink={0.01} />
      <group position={[0, 0, 0.04]} rotation={[0.35 - t * 0.7, 0, 0]}>
        <Block size={[0.09, 0.16, 0.05]} color={t > 0.5 ? "#ffd23f" : "#e2ddd2"} ink={0.008} />
      </group>
    </group>
  );
};
