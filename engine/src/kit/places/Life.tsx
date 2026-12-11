import { useCurrentFrame } from "remotion";
import { Ball, Block, Cyl, hash } from "../shapes";
import { CLOTH, SKIN } from "../theme";

// Slow background life for outdoor places: birds, butterflies, motes, falling leaves, chickens,
// a goat and far-off villagers. All of it is driven by the GLOBAL frame and kept slow and small,
// so a held shot still reads as still — the eye stays on the characters. Place it behind them
// (or above them, for birds), never between the camera and a face.
type V3 = [number, number, number];
const wrap = (v: number, span: number) => ((v % span) + span) % span;
// Triangle wave 0..1..0 with the given period.
const pingPong = (t: number) => {
  const u = wrap(t, 2);
  return u < 1 ? u : 2 - u;
};

// A small dark "v" bird with flapping wings.
const Bird: React.FC<{ position: V3; phase?: number; s?: number }> = ({ position, phase = 0, s = 1 }) => {
  const frame = useCurrentFrame();
  const flap = 0.25 + Math.sin(frame * 0.35 + phase) * 0.35;
  return (
    <group position={position} scale={s}>
      <group rotation={[0, 0, flap]}>
        <Block size={[0.32, 0.035, 0.05]} color="#2f3445" position={[-0.15, 0, 0]} ink={0} />
      </group>
      <group rotation={[0, 0, -flap]}>
        <Block size={[0.32, 0.035, 0.05]} color="#2f3445" position={[0.15, 0, 0]} ink={0} />
      </group>
    </group>
  );
};

// A loose flock crossing the sky along +x, wrapping round inside `span` (off-frame at both ends).
export const Birds: React.FC<{ position: V3; n?: number; speed?: number; span?: number; phase?: number; s?: number }> = ({ position, n = 3, speed = 0.006, span = 26, phase = 0, s = 1 }) => {
  const frame = useCurrentFrame();
  const x = position[0] - span / 2 + wrap(frame * speed + phase * span, span);
  return (
    <group position={[x, position[1] + Math.sin(frame * 0.02 + phase) * 0.12, position[2]]} scale={s}>
      {Array.from({ length: n }, (_, i) => (
        <Bird key={i} position={[-i * 0.55, (i % 2 ? 0.25 : -0.15) * Math.ceil(i / 2), -i * 0.2]} phase={i * 1.7} s={1 - i * 0.08} />
      ))}
    </group>
  );
};

// Butterflies wandering lazily around a centre point, wings flapping.
export const Butterflies: React.FC<{ center: V3; n?: number; radius?: number; colors?: string[] }> = ({ center, n = 2, radius = 0.9, colors = ["#ffd23f", "#ff8fb1", "#ffffff"] }) => {
  const frame = useCurrentFrame();
  return (
    <group position={center}>
      {Array.from({ length: n }, (_, i) => {
        const t = frame * 0.012 + i * 2.3;
        const x = Math.sin(t) * radius + Math.sin(t * 2.7) * 0.15;
        const z = Math.cos(t * 0.8 + i) * radius * 0.5;
        const y = Math.sin(t * 3.1 + i) * 0.12;
        const flap = Math.abs(Math.sin(frame * 0.45 + i * 3)) * 1.1;
        const c = colors[i % colors.length];
        return (
          <group key={i} position={[x, y, z]} rotation={[0, Math.cos(t) > 0 ? 0.6 : -0.6, 0]}>
            <Block size={[0.015, 0.015, 0.08]} color="#2f3445" ink={0} />
            {[1, -1].map((side) => (
              <group key={side} rotation={[0, 0, side * (0.2 + flap)]}>
                <Ball r={0.045} color={c} position={[side * 0.045, 0, 0.012]} scale={[1, 0.25, 0.8]} ink={0.004} />
                <Ball r={0.032} color={c} position={[side * 0.035, 0, -0.035]} scale={[1, 0.25, 0.8]} ink={0.004} />
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
};

// Sunlit dust motes drifting slowly upward inside a box, faint and tiny.
export const Motes: React.FC<{ center: V3; size?: V3; n?: number; seed?: number }> = ({ center, size = [5, 2.4, 3], n = 22, seed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <group position={center}>
      {Array.from({ length: n }, (_, i) => {
        const r1 = hash(i * 13 + seed);
        const r2 = hash(i * 7 + seed * 3);
        const r3 = hash(i * 29 + seed * 5);
        const y = wrap(r2 * size[1] + frame * (0.0015 + r3 * 0.0015), size[1]) - size[1] / 2;
        const x = (r1 - 0.5) * size[0] + Math.sin(frame * 0.015 + i) * 0.08;
        const z = (r3 - 0.5) * size[2];
        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.012 + r1 * 0.012, 6, 6]} />
            <meshBasicMaterial color="#fff6d0" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// A few leaves spiralling down slowly from a tree canopy (`from` is the canopy point), looping.
export const FallingLeaves: React.FC<{ from: V3; n?: number; color?: string; seed?: number }> = ({ from, n = 3, color = "#5cb85c", seed = 2 }) => {
  const frame = useCurrentFrame();
  const drop = from[1];
  return (
    <group position={[from[0], 0, from[2]]}>
      {Array.from({ length: n }, (_, i) => {
        const fall = wrap(frame * 0.004 + hash(i + seed) * drop, drop + 0.4);
        const y = drop - fall;
        const sway = Math.sin(frame * 0.04 + i * 2) * 0.35;
        if (y < 0.02) return null;
        return (
          <group key={i} position={[(hash(i * 3 + seed) - 0.5) * 1.2 + sway, y, (hash(i * 5 + seed) - 0.5) * 0.8 + fall * 0.25]} rotation={[sway, frame * 0.03 + i, sway * 1.5]}>
            <Ball r={0.06} color={color} scale={[1, 0.2, 0.55]} ink={0.004} />
          </group>
        );
      })}
    </group>
  );
};

// A hen that pecks now and then and shuffles a little on the spot.
export const Chicken: React.FC<{ position: V3; facing?: number; phase?: number; color?: string; s?: number }> = ({ position, facing = 0, phase = 0, color = "#fffaf0", s = 1 }) => {
  const frame = useCurrentFrame();
  const t = wrap(frame + phase * 37, 80);
  // Peck: a quick double dip between frames 0 and 18 of each 80-frame cycle.
  const peck = t < 18 ? Math.abs(Math.sin((t / 18) * Math.PI * 2)) : 0;
  const shuffle = Math.sin((frame + phase * 50) * 0.01) * 0.12;
  return (
    <group position={[position[0] + shuffle, position[1], position[2]]} rotation={[0, facing, 0]} scale={s * 0.7}>
      {[0.05, -0.05].map((z) => (
        <Cyl key={z} r={0.012} h={0.14} color="#f2a03a" position={[0, 0.07, z]} ink={0.004} />
      ))}
      <Ball r={0.17} color={color} position={[0, 0.25, 0]} scale={[1.25, 1, 0.9]} ink={0.012} />
      <Ball r={0.1} color={color} position={[-0.2, 0.33, 0]} scale={[0.8, 1.2, 0.7]} rotation={[0, 0, 0.5]} ink={0.01} />
      <group position={[0.17, 0.33, 0]} rotation={[0, 0, -peck * 1.1]}>
        <Ball r={0.085} color={color} position={[0.06, 0.08, 0]} ink={0.01} />
        <Ball r={0.035} color={CLOTH.red} position={[0.07, 0.17, 0]} scale={[1.3, 0.8, 0.5]} ink={0.004} />
        <Cyl r={0.025} rTop={0.002} h={0.06} color="#f2a03a" position={[0.16, 0.08, 0]} rotation={[0, 0, -Math.PI / 2]} ink={0.004} />
        <Ball r={0.012} color="#1d1a24" position={[0.1, 0.1, 0.06]} ink={0} />
        <Ball r={0.012} color="#1d1a24" position={[0.1, 0.1, -0.06]} ink={0} />
        <Ball r={0.02} color={CLOTH.red} position={[0.11, 0.02, 0]} scale={[0.6, 1.2, 0.5]} ink={0} />
      </group>
    </group>
  );
};

// A small goat grazing: head dips to the grass and back up, slowly; the tail flicks.
export const Goat: React.FC<{ position: V3; facing?: number; color?: string; phase?: number }> = ({ position, facing = 0, color = "#f4efe6", phase = 0 }) => {
  const frame = useCurrentFrame();
  const graze = (Math.sin((frame + phase * 40) * 0.025) + 1) / 2;
  const tail = Math.sin(frame * 0.3) * 0.3;
  return (
    <group position={position} rotation={[0, facing, 0]} scale={0.8}>
      {[[0.22, 0.12], [0.22, -0.12], [-0.22, 0.12], [-0.22, -0.12]].map(([x, z], i) => (
        <Cyl key={i} r={0.035} h={0.36} color="#d9d2c4" position={[x, 0.18, z]} ink={0.008} />
      ))}
      <Ball r={0.27} color={color} position={[0, 0.48, 0]} scale={[1.45, 0.95, 0.9]} ink={0.014} />
      <Ball r={0.07} color={color} position={[-0.4, 0.6, 0]} rotation={[0, 0, 0.9 + tail]} scale={[1.3, 0.6, 0.6]} ink={0.008} />
      <group position={[0.34, 0.62, 0]} rotation={[0, 0, -0.2 - graze * 1.2]}>
        <Cyl r={0.07} h={0.22} color={color} position={[0.05, 0.08, 0]} rotation={[0, 0, -0.6]} ink={0.01} />
        <group position={[0.17, 0.18, 0]}>
          <Ball r={0.11} color={color} scale={[1.4, 0.95, 0.85]} ink={0.01} />
          <Ball r={0.018} color="#1d1a24" position={[0.06, 0.04, 0.08]} ink={0} />
          <Ball r={0.018} color="#1d1a24" position={[0.06, 0.04, -0.08]} ink={0} />
          <Ball r={0.04} color="#d6a47a" position={[0.15, -0.02, 0]} ink={0.004} />
          <Cyl r={0.02} rTop={0.004} h={0.16} color="#8f7b62" position={[-0.05, 0.14, 0.05]} rotation={[0.2, 0, 0.6]} ink={0.004} />
          <Cyl r={0.02} rTop={0.004} h={0.16} color="#8f7b62" position={[-0.05, 0.14, -0.05]} rotation={[-0.2, 0, 0.6]} ink={0.004} />
          <Ball r={0.045} color={color} position={[-0.02, 0.02, 0.11]} scale={[1.4, 0.4, 0.6]} ink={0.004} />
          <Ball r={0.045} color={color} position={[-0.02, 0.02, -0.11]} scale={[1.4, 0.4, 0.6]} ink={0.004} />
          <Cyl r={0.025} rTop={0.005} h={0.09} color="#d9d2c4" position={[0.1, -0.12, 0]} ink={0.004} />
        </group>
      </group>
    </group>
  );
};

// A far-off villager strolling slowly back and forth between two ground points (x, z).
// `load` puts a bundle on their head. Seen small and far, so the figure is simple.
export const Villager: React.FC<{ from: [number, number]; to: [number, number]; speed?: number; phase?: number; cloth?: string; skin?: string; load?: boolean; s?: number }> = ({
  from, to, speed = 0.004, phase = 0, cloth = CLOTH.teal, skin = SKIN.tan, load = false, s = 1,
}) => {
  const frame = useCurrentFrame();
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const raw = frame * speed / len + phase;
  const t = pingPong(raw);
  const back = wrap(raw, 2) >= 1;
  const heading = Math.atan2(dx, dz) + (back ? Math.PI : 0);
  const step = Math.sin(frame * speed * 55 + phase * 9);
  return (
    <group position={[from[0] + dx * t, Math.abs(step) * 0.02, from[1] + dz * t]} rotation={[0, heading, 0]} scale={s}>
      {[1, -1].map((side) => (
        <group key={side} position={[0.08 * side, 0.62, 0]} rotation={[step * 0.45 * side, 0, 0]}>
          <Cyl r={0.05} h={0.62} color="#6b4630" position={[0, -0.31, 0]} ink={0.008} />
        </group>
      ))}
      <Cyl r={0.17} rTop={0.13} h={0.62} color={cloth} position={[0, 0.92, 0]} ink={0.012} />
      {[1, -1].map((side) => (
        <group key={side} position={[0.18 * side, 1.18, 0]} rotation={[-step * 0.4 * side, 0, side * 0.12]}>
          <Cyl r={0.04} h={0.5} color={skin} position={[0, -0.25, 0]} ink={0.008} />
        </group>
      ))}
      <Ball r={0.14} color={skin} position={[0, 1.38, 0]} ink={0.012} />
      <Ball r={0.15} color="#2a1d17" position={[0, 1.43, -0.03]} scale={[1, 0.75, 1]} ink={0.008} />
      {load && <Block size={[0.34, 0.16, 0.26]} color={CLOTH.amber} position={[0, 1.6, 0]} ink={0.01} />}
    </group>
  );
};

// Low near-camera dressing for outdoor sets: grass tufts, stones, small flowers, optionally a hay
// bale and a couple of short fence posts. Sits at z ≈ 3.6–4.8, all under ~0.35 high, so it frames the
// bottom of wide and medium shots (below the caption band) and never covers a face. `grass` and
// `wood` match the set; `bale` / `posts` take an x for where they stand.
export const Foreground: React.FC<{ grass?: string; wood?: string; bale?: number; posts?: number; seed?: number; z?: number }> = ({
  grass = "#6fb552", wood = "#7f522c", bale, posts, seed = 4, z = 3.6,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.03) * 0.05;
  const tufts = Array.from({ length: 9 }, (_, i) => [(hash(i * 3 + seed) - 0.5) * 5.2, z + hash(i * 7 + seed) * 1.2, 0.8 + hash(i + seed) * 0.5]);
  const flowers = ["#ffd23f", "#ff8fb1", "#ffffff", "#c79bff", "#ffd23f", "#ff8fb1"];
  return (
    <group>
      {tufts.map(([x, zz, s], i) => (
        <group key={`t${i}`} position={[x, 0, zz]} scale={s} rotation={[0, hash(i * 11) * 3, 0]}>
          {[-0.07, -0.025, 0.025, 0.07].map((dx, j) => (
            <Block key={j} size={[0.028, 0.26 - Math.abs(dx), 0.028]} color={j % 2 ? grass : "#5aa344"} position={[dx, 0.11, 0]} rotation={[0, 0, (j - 1.5) * 0.3 + sway]} ink={0} />
          ))}
        </group>
      ))}
      {flowers.map((c, i) => {
        const x = (hash(i * 5 + seed * 2) - 0.5) * 4.6;
        const zz = z + 0.1 + hash(i * 13 + seed) * 1.0;
        return (
          <group key={`f${i}`} position={[x, 0, zz]} rotation={[0, 0, sway * 0.6]}>
            <Cyl r={0.008} h={0.16} color="#3f8f3a" position={[0, 0.08, 0]} ink={0} />
            <Ball r={0.045} color={c} position={[0, 0.17, 0]} scale={[1, 0.5, 1]} ink={0.006} />
            <Ball r={0.018} color="#f2a03a" position={[0, 0.19, 0]} ink={0} />
          </group>
        );
      })}
      {[0, 1, 2].map((i) => (
        <Ball key={`s${i}`} r={0.12 + hash(i + seed * 3) * 0.1} color={i % 2 ? "#bdb7ad" : "#a9a39a"} position={[(hash(i * 17 + seed) - 0.5) * 4.4, 0.04, z + 0.3 + hash(i * 19) * 0.8]} scale={[1.4, 0.6, 1]} ink={0.01} />
      ))}
      {bale !== undefined && (
        <group position={[bale, 0, z + 0.5]} rotation={[0, 0.3, 0]}>
          <Block size={[0.6, 0.34, 0.4]} color="#e8c25a" position={[0, 0.17, 0]} ink={0.012} />
          <Block size={[0.04, 0.35, 0.42]} color="#c79a35" position={[-0.15, 0.17, 0]} ink={0} />
          <Block size={[0.04, 0.35, 0.42]} color="#c79a35" position={[0.15, 0.17, 0]} ink={0} />
        </group>
      )}
      {posts !== undefined &&
        [0, 0.7].map((dx, i) => (
          <Block key={`p${i}`} size={[0.09, 0.36, 0.09]} color={wood} position={[posts + dx, 0.18, z + 0.9 - i * 0.25]} rotation={[0, 0, (i - 0.5) * 0.1]} ink={0.012} />
        ))}
    </group>
  );
};
