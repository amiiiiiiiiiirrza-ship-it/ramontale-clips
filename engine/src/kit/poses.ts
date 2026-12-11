// Joint angles in radians. Shoulder = how far the arm lifts out to the side;
// swing = arm forward(-)/back(+); elbow = bend forward. Hip/knee: leg swing and bend.
export type Pose = {
  lShoulder: number; rShoulder: number;
  lSwing: number; rSwing: number;
  lElbow: number; rElbow: number;
  lHip: number; rHip: number;
  lKnee: number; rKnee: number;
  lean: number; tilt: number; crouch: number;
  headX: number; headY: number; headZ: number;
};

const idle: Pose = {
  lShoulder: 0.12, rShoulder: 0.12, lSwing: 0, rSwing: 0, lElbow: 0.15, rElbow: 0.15,
  lHip: 0, rHip: 0, lKnee: 0, rKnee: 0, lean: 0, tilt: 0, crouch: 0,
  headX: 0, headY: 0, headZ: 0,
};

const p = (o: Partial<Pose>): Pose => ({ ...idle, ...o });

export const POSES = {
  idle,
  wave: p({ rShoulder: 2.2, rElbow: 0.6, headZ: -0.08 }),
  point: p({ rShoulder: 1.45, rSwing: -0.4, rElbow: 0.05, headY: 0.25 }),
  pointUp: p({ rShoulder: 2.9, rElbow: 0.05, headX: -0.25 }),
  shrug: p({ lShoulder: 0.9, rShoulder: 0.9, lSwing: -0.9, rSwing: -0.9, lElbow: 1.4, rElbow: 1.4, headZ: 0.15 }),
  armsUp: p({ lShoulder: 2.2, rShoulder: 2.2, lElbow: 0.2, rElbow: 0.2, headX: -0.15 }),
  think: p({ rSwing: -0.5, rShoulder: 0.35, rElbow: 2.3, headZ: 0.12, headY: 0.15 }),
  facepalm: p({ rSwing: -1.1, rShoulder: 0.3, rElbow: 2.4, headX: 0.3, lean: 0.1 }),
  handsOnHips: p({ lShoulder: 0.7, rShoulder: 0.7, lSwing: 0.4, rSwing: 0.4, lElbow: 1.9, rElbow: 1.9 }),
  present: p({ lShoulder: 0.9, lSwing: -0.6, lElbow: 0.3, headY: -0.3 }),
  cower: p({ lSwing: -1.3, rSwing: -1.3, lElbow: 2.2, rElbow: 2.2, lShoulder: 0.3, rShoulder: 0.3, lean: 0.25, crouch: 0.12, lKnee: 0.4, rKnee: 0.4, lHip: -0.25, rHip: -0.25 }),
  celebrate: p({ lShoulder: 2.1, rShoulder: 2.4, lElbow: 0.8, rElbow: 0.3, headX: -0.2, crouch: -0.05 }),
  lookUp: p({ headX: -0.45 }),
  lookDown: p({ headX: 0.35 }),
  offer: p({ rShoulder: 0.2, rSwing: -1.15, rElbow: 0.35, headX: 0.15 }),
  water: p({ rShoulder: 0.15, rSwing: -0.7, rElbow: 0.2, lean: 0.12, headX: 0.2 }),
  holdUp: p({ rSwing: -1.0, rElbow: 1.2, headX: 0.25 }),
  sit: p({ lHip: -1.5, rHip: -1.5, lKnee: 1.5, rKnee: 1.5, crouch: 0.45 }),
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;
