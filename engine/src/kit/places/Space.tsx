import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH } from "../theme";

// Moon surface at night. Characters stand around z=0 on grey dust; there is no wall,
// so a starry sky sits far back at z=-8 with Earth and a ringed planet in the visible strip.
// The rocket and flag stand near the back, inside x -2..2 where portrait framing can see them.
const SKY_Z = -8;
const STAR_COLORS = ["#ffffff", "#fff3c4", "#cfe3ff"];

export const Space: React.FC = () => (
  <group>
    <color attach="background" args={["#1b1640"]} />
    <ambientLight intensity={0.8} color="#dcd6ff" />
    <directionalLight position={[3, 6, 4]} intensity={2.2} color="#ffffff" />
    <directionalLight position={[-4, 3, 2]} intensity={0.6} color="#9fb8ff" />

    {/* Sky plane: the canvas background does not show through reliably, so paint it */}
    <mesh position={[0, 3, SKY_Z - 0.5]}>
      <planeGeometry args={[40, 30]} />
      <meshBasicMaterial color="#1b1640" />
    </mesh>

    {/* Stars: small dots spread over the sky plane */}
    {Array.from({ length: 70 }, (_, i) => (
      <Ball
        key={i}
        r={0.025 + hash(i + 300) * 0.035}
        color={STAR_COLORS[i % STAR_COLORS.length]}
        position={[-4.5 + hash(i + 100) * 9, 1.2 + hash(i + 200) * 7.5, SKY_Z]}
        ink={0}
      />
    ))}

    {/* Earth, high left: blue ball with green land and a white cloud band */}
    <group position={[-1.3, 5.0, SKY_Z + 0.5]}>
      <Ball r={0.62} color={CLOTH.blue} ink={0.03} />
      <Ball r={0.26} color={CLOTH.green} position={[-0.2, 0.18, 0.45]} scale={[1.3, 0.8, 0.5]} ink={0} />
      <Ball r={0.2} color={CLOTH.green} position={[0.25, -0.2, 0.5]} scale={[1, 1.2, 0.4]} ink={0} />
      <Ball r={0.2} color="#ffffff" position={[0.1, 0.35, 0.48]} scale={[1.8, 0.35, 0.5]} ink={0} />
    </group>

    {/* Ringed planet, right */}
    <group position={[1.55, 3.9, SKY_Z + 0.5]} rotation={[0, 0, 0.35]}>
      <Ball r={0.42} color={CLOTH.amber} ink={0.03} />
      <Ball r={0.42} color="#e08f2a" position={[0, -0.12, 0.04]} scale={[1.01, 0.25, 1.01]} ink={0} />
      <mesh rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
        <ringGeometry args={[0.55, 0.78, 48]} />
        <meshToonMaterial color={CLOTH.violet} side={2} />
      </mesh>
    </group>

    {/* Ground: grey dust, a darker band of hills on the horizon */}
    <Block size={[20, 0.1, 16]} color="#b9b4c9" position={[0, -0.05, 1]} ink={0} />
    {Array.from({ length: 9 }, (_, i) => (
      <Ball
        key={i}
        r={1}
        color={i % 2 ? "#8f89a6" : "#a39dba"}
        position={[-6 + i * 1.5, 0, -6.2 - hash(i + 60) * 0.6]}
        scale={[1.4 + hash(i + 70) * 0.6, 0.55 + hash(i + 80) * 0.5, 0.8]}
        ink={0.02}
      />
    ))}

    {/* Craters: a light rim with a darker bowl */}
    {[
      [-1.6, -1.2, 0.55],
      [1.3, -2.2, 0.4],
      [2.2, 1.4, 0.5],
      [-2.4, 1.8, 0.35],
      [0.2, -3.6, 0.6],
    ].map(([x, z, r], i) => (
      <group key={i} position={[x, 0, z]}>
        <Cyl r={r * 1.25} rTop={r} h={0.06} color="#cbc6da" position={[0, 0.03, 0]} ink={0.012} seg={32} />
        <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r * 0.9, 32]} />
          <meshToonMaterial color="#8f89a6" />
        </mesh>
      </group>
    ))}

    {/* Rocket on its fins, back centre, in the gap between the two characters */}
    <group position={[0.1, 0, -3.6]}>
      <Cyl r={0.36} h={2.2} color="#f7f4ff" position={[0, 1.35, 0]} />
      <Cyl r={0.36} rTop={0.02} h={0.7} color={CLOTH.red} position={[0, 2.8, 0]} />
      <Cyl r={0.37} h={0.14} color={CLOTH.red} position={[0, 0.55, 0]} />
      {/* Porthole */}
      <Cyl r={0.15} h={0.06} color="#2f3445" rotation={[Math.PI / 2, 0, 0]} position={[0, 1.95, 0.35]} />
      <Cyl r={0.11} h={0.02} color="#9fd8ff" rotation={[Math.PI / 2, 0, 0]} position={[0, 1.95, 0.39]} ink={0} />
      {/* Three fins */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
        return (
          <Block
            key={i}
            size={[0.06, 0.7, 0.5]}
            color={CLOTH.red}
            position={[Math.sin(a) * 0.42, 0.42, Math.cos(a) * 0.42]}
            rotation={[0, a, 0]}
          />
        );
      })}
      <Cyl r={0.22} rTop={0.3} h={0.2} color="#2f3445" position={[0, 0.15, 0]} />
    </group>

    {/* Flag planted at the back left */}
    <group position={[-1.5, 0, -2.6]}>
      <Cyl r={0.025} h={1.7} color="#d8d4e6" position={[0, 0.85, 0]} />
      <Block size={[0.7, 0.45, 0.03]} color={CLOTH.violet} position={[0.37, 1.45, 0]} />
      <Ball r={0.1} color={CLOTH.amber} position={[0.37, 1.45, 0.02]} scale={[1, 1, 0.25]} ink={0} />
      <Ball r={0.06} color="#d8d4e6" position={[0, 1.72, 0]} />
    </group>

    {/* Little rover, back right */}
    <group position={[1.6, 0, -2.4]}>
      <Block size={[0.7, 0.25, 0.45]} color={CLOTH.amber} position={[0, 0.35, 0]} />
      <Block size={[0.5, 0.04, 0.4]} color="#3d6bd8" position={[0, 0.6, 0]} rotation={[0, 0, 0.15]} />
      {[-0.25, 0.25].map((x) =>
        [-0.25, 0.25].map((z) => <Cyl key={`${x}${z}`} r={0.12} h={0.08} color="#2f3445" rotation={[Math.PI / 2, 0, 0]} position={[x, 0.12, z]} />),
      )}
      <Cyl r={0.02} h={0.4} color="#d8d4e6" position={[0.25, 0.68, 0]} />
      <Ball r={0.06} color={CLOTH.red} position={[0.25, 0.9, 0]} />
    </group>

    {/* Wide-shot edges: a tall rock spire left, a radio dish right */}
    <group position={[-3.0, 0, -2.2]}>
      <Cyl r={0.5} rTop={0.15} h={2.2} color="#8f89a6" position={[0, 1.1, 0]} seg={7} />
      <Cyl r={0.3} rTop={0.08} h={1.2} color="#a39dba" position={[0.5, 0.6, 0.2]} seg={6} />
    </group>
    <group position={[3.1, 0, -1.8]}>
      <Cyl r={0.05} h={1.4} color="#d8d4e6" position={[0, 0.7, 0]} />
      <Cyl r={0.6} rTop={0.05} h={0.3} color="#f7f4ff" position={[0, 1.6, 0]} rotation={[0.6, 0, 0]} />
    </group>

    {/* Foreground, below the caption band: low moon rocks */}
    <group position={[0.4, 0, 3.6]}>
      <Ball r={0.32} color="#8f89a6" position={[-0.9, 0.02, 0]} scale={[1.3, 0.7, 1]} />
      <Ball r={0.2} color="#a39dba" position={[-0.45, 0, 0.15]} scale={[1.2, 0.8, 1]} />
      <Ball r={0.26} color="#a39dba" position={[1.0, 0.02, -0.1]} scale={[1.4, 0.7, 1]} />
      <Ball r={0.1} color="#cbc6da" position={[0.45, 0.02, 0.3]} />
    </group>
  </group>
);
