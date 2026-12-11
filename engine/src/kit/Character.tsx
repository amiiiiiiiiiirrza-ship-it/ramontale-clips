import * as THREE from "three";
import { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLOTH, SKIN } from "./theme";
import { Ball, Block, ContactShadow, Cyl, Inked } from "./shapes";
import { FaceDecal } from "./Face";
import { easeBack, easeOut, FACE_LEAD, faceAt, type FaceKey, GESTURE_FRAMES, HEAD_TRAIL, keyed, type Key } from "./timeline";
import { POSES, type Pose, type PoseName } from "./poses";

type V3 = [number, number, number];

export type Build = {
  skin: string;
  shirt: string;
  pants: string; // trousers, or the dhoti / sari cloth
  head: number; // head radius
  body: [number, number]; // bean radius, bean length
  limb: number; // limb length scale
  hair?: "none" | "tuft" | "bun" | "cap" | "bald" | "hardhat" | "sunhat";
  hairColor?: string;
  outfit?: "dhoti" | "sari"; // dhoti: wrap at the hips, bare shins. sari: long skirt + pallu over the shoulder
  border?: string; // sari border colour
  gamcha?: string; // checked cloth over the left shoulder, this colour
  stick?: boolean; // walking stick by the right hand
  glasses?: boolean;
  hunch?: number; // permanent forward lean (radians)
  sandals?: boolean; // bare feet on brown soles
  brim?: number; // sunhat brim radius in head radii (default 1.75)
};

export const CAST = {
  kid: { skin: SKIN.light, shirt: CLOTH.amber, pants: CLOTH.blue, head: 0.6, body: [0.26, 0.32], limb: 0.8, hair: "tuft", hairColor: "#3a2a1e" },
  adult: { skin: SKIN.tan, shirt: CLOTH.violet, pants: "#2f3445", head: 0.55, body: [0.3, 0.5], limb: 1, hair: "tuft", hairColor: "#1d1a24" },
  scientist: { skin: SKIN.white, shirt: "#ffffff", pants: "#4a4f5c", head: 0.55, body: [0.3, 0.5], limb: 1, hair: "bald" },
  bigGuy: { skin: SKIN.brown, shirt: CLOTH.green, pants: "#3b3b3b", head: 0.56, body: [0.46, 0.4], limb: 1, hair: "cap", hairColor: CLOTH.red },
  grandma: {
    skin: SKIN.light, shirt: CLOTH.teal, pants: "#d1477a", head: 0.54, body: [0.32, 0.42], limb: 0.92, hair: "bun", hairColor: "#d9d9d9",
    outfit: "sari", border: "#f2c14e", stick: true, glasses: true, hunch: 0.12, sandals: true,
  },
  worker: { skin: SKIN.dark, shirt: CLOTH.red, pants: "#2c3e66", head: 0.55, body: [0.31, 0.48], limb: 1, hair: "cap", hairColor: CLOTH.amber },
  engineer: { skin: SKIN.tan, shirt: "#ff8a1f", pants: "#2c3e66", head: 0.55, body: [0.31, 0.48], limb: 1, hair: "hardhat", hairColor: "#ffd23f" },
  farmer: {
    skin: SKIN.brown, shirt: "#f7f3e8", pants: "#f4efe2", head: 0.55, body: [0.3, 0.48], limb: 1, hair: "sunhat", hairColor: "#e8c25a",
    outfit: "dhoti", gamcha: "#c8433a", sandals: true, brim: 1.3,
  },
  tourist: { skin: SKIN.light, shirt: CLOTH.teal, pants: "#f2e3c2", head: 0.56, body: [0.33, 0.44], limb: 0.95, hair: "sunhat", hairColor: "#f3dc9a" },
} satisfies Record<string, Build>;

export type CastName = keyof typeof CAST;

const LIMB_R = 0.05;

// Body measurements, shared by the renderer and handWorld().
export const rig = (b: Build) => {
  const thigh = 0.36 * b.limb;
  const shin = 0.34 * b.limb;
  const upper = 0.32 * b.limb;
  const fore = 0.3 * b.limb;
  const [br, bl] = b.body;
  const hipY = thigh + shin + 0.06;
  const bodyCenter = hipY + bl / 2 + br * 0.6;
  const shoulderY = bodyCenter + bl / 2 + br * 0.15;
  const headY = bodyCenter + bl / 2 + br + b.head * 0.78;
  return { thigh, shin, upper, fore, br, bl, hipY, bodyCenter, shoulderY, headY };
};

const resolveBuild = (who: CastName | Build): Build => (typeof who === "string" ? CAST[who] : who);

/**
 * World position of a character's hand in a held pose (no sway, no walk).
 * Use it to aim things at a hand: a coin arcing from one hand into another, a prop placed in a palm.
 */
export const handWorld = (who: CastName | Build, position: V3 = [0, 0, 0], facing = 0, pose: PoseName | Pose = "idle", side: 1 | -1 = 1): V3 => {
  const b = resolveBuild(who);
  const p = typeof pose === "string" ? POSES[pose] : pose;
  const r = rig(b);
  const s = side === 1 ? p.rShoulder : p.lShoulder;
  const e = side === 1 ? p.rElbow : p.lElbow;
  const sw = side === 1 ? p.rSwing : p.lSwing;
  const root = new THREE.Object3D();
  root.position.set(position[0], position[1] - p.crouch, position[2]);
  root.rotation.set(0, facing, 0);
  const body = new THREE.Object3D();
  body.position.set(0, r.bodyCenter, 0);
  body.rotation.set(p.lean + (b.hunch ?? 0), 0, p.tilt);
  const shoulder = new THREE.Object3D();
  shoulder.position.set(side * (r.br + 0.02), r.shoulderY - r.bodyCenter, 0);
  const upperArm = new THREE.Object3D();
  upperArm.rotation.set(sw, 0, side * s);
  const elbow = new THREE.Object3D();
  elbow.position.set(0, -r.upper, 0);
  elbow.rotation.set(-e, 0, 0);
  const hand = new THREE.Object3D();
  hand.position.set(0, -r.fore, 0);
  root.add(body);
  body.add(shoulder);
  shoulder.add(upperArm);
  upperArm.add(elbow);
  elbow.add(hand);
  root.updateMatrixWorld(true);
  const v = hand.getWorldPosition(new THREE.Vector3());
  return [v.x, v.y, v.z];
};

// A stick limb from a joint, pointing down its local -Y.
const Segment: React.FC<{ len: number; color: string; children?: React.ReactNode; rot: [number, number, number] }> = ({ len, color, children, rot }) => {
  const geo = useMemo(() => new THREE.CapsuleGeometry(LIMB_R, len, 4, 10), [len]);
  return (
    <group rotation={rot}>
      <Inked geometry={geo} color={color} ink={0.025} position={[0, -len / 2, 0]} />
      <group position={[0, -len, 0]}>{children}</group>
    </group>
  );
};

/**
 * Something in a hand. It rides the hand through every gesture but stays upright (it does not spin
 * with the forearm). `from`/`to` are frames: it pops into the hand on `from`, is gone from `to`.
 */
export type Held = { node: React.ReactNode; side?: 1 | -1; from?: number; to?: number; offset?: V3; rotation?: V3 };

export type CharacterProps = {
  who: CastName | Build;
  position?: [number, number, number];
  facing?: number; // radians around Y
  poses?: Key<PoseName | Pose>[];
  faces?: FaceKey[];
  startFace?: FaceKey["face"];
  walk?: { from: [number, number]; to: [number, number]; start: number; end: number };
  // Word frames to nod on: the head dips and the body bounces, so the character reacts to the voice.
  nods?: number[];
  // Breathing, weight shift, gesture bounce and reaction hops. Off = the old dead-still holds.
  alive?: boolean;
  // Props held in a hand (side 1 = right, -1 = left).
  hold?: Held[];
};

// Faces big enough to make the whole body jump.
const HOP: Partial<Record<string, number>> = { shocked: 0.14, panic: 0.12, scared: 0.08, starstruck: 0.12, happy: 0.05, proud: 0.04, angry: 0.05 };
// Faces that squash the body flat on the take, then spring it tall.
const SURPRISE = new Set(["shocked", "scared", "panic"]);
// Faces that slump the body: shoulders drop, chest caves, head hangs.
const SLUMP: Partial<Record<string, number>> = { sad: 1, crying: 1, sleepy: 0.6 };

// A 0→1→0 bump over `len` frames starting at `d` = 0.
const bump = (d: number, len: number) => (d >= 0 && d < len ? Math.sin((Math.PI * d) / len) : 0);
const ramp = (d: number, len: number) => (d <= 0 ? 0 : d >= len ? 1 : easeOut(d / len));

const POSE_KEYS = Object.keys(POSES.idle) as (keyof Pose)[];

const poseAt = (frame: number, keys: Key<PoseName | Pose>[], trail = 0, easing = easeOut): Pose => {
  const resolved = keys.map((k) => ({ ...k, value: typeof k.value === "string" ? POSES[k.value] : k.value }));
  const out = {} as Pose;
  for (const p of POSE_KEYS) {
    out[p] = keyed(frame - trail, resolved.map((k) => ({ at: k.at, dur: k.dur, value: k.value[p] })), POSES.idle[p], easing);
  }
  return out;
};

// How slumped the character is right now, eased between face changes.
const slumpAt = (frame: number, faces: FaceKey[], startFace: FaceKey["face"] | undefined) => {
  const amt = (f: FaceKey["face"] | undefined) => (typeof f === "string" ? SLUMP[f] ?? 0 : 0);
  let prev = amt(startFace);
  let cur = prev;
  let since = -1e9;
  for (const f of [...faces].sort((a, b) => a.word - b.word)) {
    const sw = f.word - FACE_LEAD;
    if (frame < sw) break;
    prev = cur;
    cur = amt(f.face);
    since = sw;
  }
  const t = ramp(frame - since, 8);
  return prev + (cur - prev) * t;
};

export const Character: React.FC<CharacterProps> = ({ who, position = [0, 0, 0], facing = 0, poses = [], faces = [], startFace, walk, nods = [], alive = true, hold = [] }) => {
  const frame = useCurrentFrame();
  const b = resolveBuild(who);
  const ease = alive ? easeBack : easeOut;
  const pose = { ...poseAt(frame, poses, 0, ease) };
  const headPose = { ...poseAt(frame, poses, HEAD_TRAIL, ease) };
  const { expression, blink } = faceAt(frame, faces, startFace);
  const hunch = b.hunch ?? 0;
  pose.lean += hunch;
  headPose.headX -= hunch * 0.7;

  // Life: everything below is a pure function of the frame, offset per character so two people never move in sync.
  let breathe = 0;
  let lift = 0; // whole-body hop
  let squash = 0; // + squash, - stretch
  if (alive) {
    const seed = position[0] * 7.3 + position[2] * 3.1;
    const T = (frame / 30) * Math.PI * 2;
    breathe = Math.sin(T / 2.6 + seed);
    const sway = Math.sin(T / 4.1 + seed * 1.7);
    pose.tilt += sway * 0.035;
    pose.lShoulder += breathe * 0.04;
    pose.rShoulder += breathe * 0.04;
    pose.lElbow += Math.sin(T / 3.3 + seed) * 0.06;
    pose.rElbow += Math.sin(T / 2.9 + seed + 1) * 0.06;
    headPose.headZ += Math.sin(T / 4.1 + seed * 1.7 - 0.6) * 0.05;
    headPose.headY += Math.sin(T / 5.3 + seed) * 0.08;
    headPose.headX += Math.sin(T / 3.7 + seed) * 0.03;
    for (const k of poses) {
      // Each gesture: a small dip as it winds up, then a stretch as it lands.
      const d = frame - k.at;
      squash += bump(d + 5, 5) * 0.05 - bump(d, 7) * 0.04;
      // Anticipation: 2 frames before the move starts, the body sinks and the arms pull in.
      const dur = k.dur ?? GESTURE_FRAMES;
      const a = bump(frame - (k.at - dur - 2), 4);
      pose.crouch += a * 0.03;
      pose.lShoulder -= a * 0.12;
      pose.rShoulder -= a * 0.12;
      headPose.headX += a * 0.06;
    }
    for (const n of nods) {
      const d = frame - (n - 3);
      headPose.headX += bump(d, 9) * 0.22;
      lift -= bump(d, 9) * 0.025;
    }
    for (const f of faces) {
      const name = typeof f.face === "string" ? f.face : "";
      const amt = HOP[name] ?? 0;
      const d = frame - (f.word - FACE_LEAD - 3);
      lift += bump(d, 9) * amt;
      squash += bump(d + 3, 3) * amt * (SURPRISE.has(name) ? 1.8 : 0.6);
    }
    // Sadness weighs the body down.
    const slump = slumpAt(frame, faces, startFace);
    pose.lShoulder -= slump * 0.1;
    pose.rShoulder -= slump * 0.1;
    pose.lean += slump * 0.08;
    headPose.headX += slump * 0.15;
    lift -= slump * 0.02;
  }

  const { thigh, shin, upper, fore, br, bl, hipY, bodyCenter, shoulderY, headY } = rig(b);

  // Walking: legs swing with distance travelled, so feet never slide.
  let pos: [number, number, number] = position;
  let face = facing;
  let walkPhase = 0;
  let walking = false;
  if (walk) {
    const t = Math.min(1, Math.max(0, (frame - walk.start) / (walk.end - walk.start)));
    const x = walk.from[0] + (walk.to[0] - walk.from[0]) * t;
    const z = walk.from[1] + (walk.to[1] - walk.from[1]) * t;
    pos = [x, position[1], z];
    const dist = Math.hypot(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]) * t;
    const stride = (thigh + shin) * 1.1;
    walkPhase = (dist / stride) * Math.PI;
    walking = frame > walk.start && frame < walk.end;
    // Face the way you walk; after arriving, turn to `facing` over 6 frames.
    const heading = Math.atan2(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]);
    face = frame <= walk.end ? heading : interpolate(frame, [walk.end, walk.end + 6], [heading, facing], { extrapolateRight: "clamp", easing: easeOut });
  }
  const swing = walking ? Math.sin(walkPhase) * 0.55 : 0;
  const bob = walking ? Math.abs(Math.cos(walkPhase)) * 0.04 : 0;
  const kneeL = walking ? Math.max(0, -Math.sin(walkPhase)) * 0.7 : 0;
  const kneeR = walking ? Math.max(0, Math.sin(walkPhase)) * 0.7 : 0;

  const bodyGeo = useMemo(() => new THREE.CapsuleGeometry(br, bl, 8, 20), [br, bl]);
  const headGeo = useMemo(() => new THREE.SphereGeometry(b.head, 40, 28), [b.head]);
  const handGeo = useMemo(() => new THREE.SphereGeometry(0.075, 16, 12), []);
  const footGeo = useMemo(() => new THREE.SphereGeometry(0.09, 16, 12), []);
  const hemGeo = useMemo(() => new THREE.TorusGeometry(br * 1.3, 0.02, 8, 40), [br]);
  const gamchaGeo = useMemo(() => new THREE.TorusGeometry(br * 0.87, 0.025, 8, 24, Math.PI), [br]);

  const isSari = b.outfit === "sari";
  const isDhoti = b.outfit === "dhoti";
  const shinColor = isSari || isDhoti ? b.skin : b.pants;

  // Held things: undo the body, shoulder and elbow rotations so the item keeps its own orientation.
  const heldIn = (side: 1 | -1, s: number, sw: number, e: number) => {
    const items = hold.filter((h) => (h.side ?? 1) === side && frame >= (h.from ?? -1e9) && frame < (h.to ?? 1e9));
    if (!items.length) return null;
    const q = new THREE.Quaternion()
      .setFromEuler(new THREE.Euler(pose.lean, 0, pose.tilt))
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sw, 0, side * s)))
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-e, 0, 0)))
      .invert();
    return (
      <group quaternion={q}>
        {items.map((h, i) => {
          const k = h.from === undefined ? 1 : interpolate(frame, [h.from, h.from + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeBack });
          const o = h.offset ?? [0, 0, 0];
          return (
            <group key={i} position={[o[0], -0.03 + o[1], 0.07 + o[2]]} rotation={h.rotation ?? [0, 0, 0]} scale={[k, k, k]}>
              {h.node}
            </group>
          );
        })}
      </group>
    );
  };

  const arm = (side: 1 | -1) => {
    const s = side === 1 ? pose.rShoulder : pose.lShoulder;
    const e = side === 1 ? pose.rElbow : pose.lElbow;
    const sw = side === 1 ? pose.rSwing : pose.lSwing;
    const walkArm = walking ? -swing * side * 0.8 : 0;
    return (
      <group position={[side * (br + 0.02), shoulderY - bodyCenter, 0]}>
        <Segment len={upper} color={b.shirt} rot={[sw + walkArm, 0, side * s]}>
          <Segment len={fore} color={b.skin} rot={[-e, 0, 0]}>
            <Inked geometry={handGeo} color={b.skin} ink={0.02} />
            {heldIn(side, s, sw + walkArm, e)}
          </Segment>
        </Segment>
      </group>
    );
  };

  const leg = (side: 1 | -1) => {
    const hip = (side === 1 ? pose.rHip : pose.lHip) + (walking ? swing * side : 0);
    const knee = (side === 1 ? pose.rKnee : pose.lKnee) + (side === 1 ? kneeR : kneeL);
    return (
      <group position={[side * br * 0.45, hipY, 0]}>
        <Segment len={thigh} color={b.pants} rot={[hip, 0, 0]}>
          <Segment len={shin} color={shinColor} rot={[knee, 0, 0]}>
            {b.sandals ? (
              <>
                <Inked geometry={footGeo} color={b.skin} ink={0.02} position={[0, 0, 0.04]} scale={[0.85, 0.5, 1.35]} />
                <Inked geometry={footGeo} color="#7a4a2a" ink={0.015} position={[0, -0.04, 0.04]} scale={[1.1, 0.25, 1.6]} />
              </>
            ) : (
              <Inked geometry={footGeo} color="#2a2630" ink={0.02} position={[0, 0, 0.04]} scale={[1, 0.6, 1.5]} />
            )}
          </Segment>
        </Segment>
      </group>
    );
  };

  // The walking stick stands by the resting right hand.
  const stickHand = b.stick ? handWorld(b, [0, 0, 0], 0, "idle", 1) : null;

  // Tears and sweat as real drops on the head, so they read at every angle.
  const r = b.head;
  const extras = expression.extras ?? [];
  const onHead = (x: number, y: number) => Math.sqrt(Math.max(0, r * r - x * x - y * y)) + 0.02;
  const drops: { p: V3; color: string; s: number }[] = [];
  if (alive && extras.includes("tear")) {
    for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const t = (((frame + i * 8) % 16) + 16) % 16 / 16;
      const x = side * 0.3 * r;
      const y = -0.2 * r - t * 0.55 * r;
      drops.push({ p: [x, y, onHead(x, y)], color: "#7fd3ff", s: 1 - t * 0.3 });
    }
  }
  if (alive && extras.includes("sweat")) {
    const t = (((frame % 22) + 22) % 22) / 22;
    const x = 0.62 * r;
    const y = 0.45 * r - t * 0.5 * r;
    drops.push({ p: [x, y, onHead(x, y)], color: "#bfe9ff", s: 1 });
  }

  return (
    <>
    <ContactShadow r={Math.max(br, 0.25) * 1.3} position={[pos[0], pos[1], pos[2]]} />
    <group position={[pos[0], pos[1] + bob + Math.max(0, lift) - pose.crouch, pos[2]]} rotation={[0, face, 0]} scale={[1 + squash * 0.5, 1 - squash, 1 + squash * 0.5]}>
      {leg(1)}
      {leg(-1)}
      {isDhoti && <Cyl r={br * 1.15} rTop={br} h={0.34} color={b.pants} position={[0, hipY - 0.1, 0]} />}
      {isSari && (
        <>
          <Cyl r={br * 1.3} rTop={br * 0.9} h={hipY - 0.05} color={b.pants} position={[0, 0.1 + (hipY - 0.05) / 2, 0]} />
          <Inked geometry={hemGeo} color={b.border ?? "#f2c14e"} ink={0.01} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </>
      )}
      {stickHand && <Cyl r={0.025} h={stickHand[1]} color="#7a4a2a" position={[stickHand[0] + 0.04, stickHand[1] / 2, stickHand[2]]} />}
      <group position={[0, bodyCenter, 0]} rotation={[pose.lean, 0, pose.tilt]}>
        <Inked geometry={bodyGeo} color={b.shirt} scale={[1 + breathe * 0.012, 1 + breathe * 0.02, 1 + breathe * 0.012]} />
        {isSari && (
          <group rotation={[0, 0, 0.55]}>
            <Cyl r={br * 1.05} h={0.16} color={b.pants} />
            <Cyl r={br * 1.06} h={0.03} color={b.border ?? "#f2c14e"} position={[0, 0.085, 0]} />
            <Cyl r={br * 1.06} h={0.03} color={b.border ?? "#f2c14e"} position={[0, -0.085, 0]} />
          </group>
        )}
        {b.gamcha && (
          <group>
            <Inked geometry={gamchaGeo} color={b.gamcha} ink={0.012} position={[-0.55 * br, bl / 2, 0]} rotation={[0, Math.PI / 2, 0]} />
            {[1, -1].map((z) => (
              <group key={z} position={[-0.55 * br, bl / 2 - 0.15, z * (0.87 * br + 0.01)]}>
                <Block size={[0.11, 0.3, 0.04]} color={b.gamcha ?? "#c8433a"} ink={0.012} />
                <Block size={[0.115, 0.025, 0.045]} color="#fff6e6" ink={0} position={[0, 0.06, 0]} />
                <Block size={[0.115, 0.025, 0.045]} color="#fff6e6" ink={0} position={[0, -0.04, 0]} />
                <Block size={[0.025, 0.305, 0.045]} color="#fff6e6" ink={0} position={[0, 0, 0]} />
              </group>
            ))}
          </group>
        )}
        {arm(1)}
        {arm(-1)}
        <group position={[0, headY - bodyCenter, 0]} rotation={[headPose.headX, headPose.headY, headPose.headZ]}>
          <Inked geometry={headGeo} color={b.skin} ink={0.04} />
          <Ball r={r * 0.16} color={b.skin} position={[r * 0.97, 0, 0]} scale={[0.6, 1, 1]} ink={0.015} />
          <Ball r={r * 0.16} color={b.skin} position={[-r * 0.97, 0, 0]} scale={[0.6, 1, 1]} ink={0.015} />
          <Ball r={r * 0.09} color={b.skin} position={[0, -0.12 * r, 0.99 * r]} ink={0.012} />
          <Hair build={b} />
          <FaceDecal radius={b.head} expression={expression} blink={blink} />
          {b.glasses && <Glasses r={r} />}
          {drops.map((d, i) => (
            <mesh key={i} position={d.p} scale={[d.s, d.s * 1.4, d.s]}>
              <sphereGeometry args={[0.035, 12, 10]} />
              <meshBasicMaterial color={d.color} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
    </>
  );
};

const Glasses: React.FC<{ r: number }> = ({ r }) => {
  const ring = useMemo(() => new THREE.TorusGeometry(r * 0.17, 0.018, 8, 28), [r]);
  return (
    <group>
      <Inked geometry={ring} color="#3a2f2a" ink={0} position={[r * 0.3, r * 0.05, r * 0.99]} />
      <Inked geometry={ring} color="#3a2f2a" ink={0} position={[-r * 0.3, r * 0.05, r * 0.99]} />
      <Block size={[r * 0.26, 0.018, 0.018]} color="#3a2f2a" ink={0} position={[0, r * 0.08, r * 1.0]} />
    </group>
  );
};

const Hair: React.FC<{ build: Build }> = ({ build }) => {
  const r = build.head;
  const c = build.hairColor ?? "#1d1a24";
  const brimR = build.brim ?? 1.75;
  const tuft = useMemo(() => new THREE.ConeGeometry(r * 0.22, r * 0.4, 12), [r]);
  const bun = useMemo(() => new THREE.SphereGeometry(r * 0.3, 20, 14), [r]);
  const cap = useMemo(() => new THREE.SphereGeometry(r * 1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.38), [r]);
  const brim = useMemo(() => new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), [r]);
  const hatBrim = useMemo(() => new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.03, 32), [r]);
  const ridge = useMemo(() => new THREE.BoxGeometry(r * 0.16, r * 0.12, r * 1.6), [r]);
  const wide = useMemo(() => new THREE.CylinderGeometry(r * brimR, r * brimR, 0.025, 40), [r, brimR]);
  const crown = useMemo(() => new THREE.CylinderGeometry(r * 0.72, r * 0.82, r * 0.45, 28), [r]);
  const band = useMemo(() => new THREE.CylinderGeometry(r * 0.83, r * 0.83, r * 0.12, 28), [r]);
  switch (build.hair) {
    case "hardhat":
      return (
        <group>
          <Inked geometry={cap} color={c} scale={[1.04, 1.06, 1.04]} />
          <Inked geometry={ridge} color={c} position={[0, r * 1.02, 0]} />
          <Inked geometry={hatBrim} color={c} position={[0, r * 0.62, 0.02]} />
        </group>
      );
    case "sunhat":
      return (
        <group position={[0, r * 0.62, 0]} rotation={[-0.08, 0, 0]}>
          <Inked geometry={wide} color={c} />
          <Inked geometry={crown} color={c} position={[0, r * 0.24, 0]} />
          <Inked geometry={band} color="#e2574c" position={[0, r * 0.08, 0]} />
        </group>
      );
    case "tuft":
      return (
        <group>
          <Inked geometry={tuft} color={c} position={[0, r * 1.05, 0]} />
          <Inked geometry={tuft} color={c} position={[r * 0.18, r * 0.98, 0.05]} scale={[0.8, 0.8, 0.8]} />
        </group>
      );
    case "bun":
      return <Inked geometry={bun} color={c} position={[0, r * 0.95, -r * 0.35]} />;
    case "cap":
      return (
        <group>
          <Inked geometry={cap} color={c} />
          <group position={[0, r * 0.66, r * 0.55]}>
            <Inked geometry={brim} color={c} />
          </group>
        </group>
      );
    default:
      return null;
  }
};
