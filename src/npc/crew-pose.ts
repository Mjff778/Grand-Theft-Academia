/**
 * How the track crew stand (design doc 5.20.3). The characters come with one clip, the walk, so the poses are made here:
 * from the rest pose, each arm bone is swung by the shortest way until it points where the pose wants it, and the body
 * breathes and looks about on top of that. Directions are the person's own: x ahead, y up, z to the right.
 */
import { Bone, Quaternion, Vector3 } from 'three';
import type { CrewJob } from '../world/api.ts';
import type { PersonView } from './character.ts';

type Direction = readonly [x: number, y: number, z: number];
/** Where the upper arm and the forearm point; the hand goes on along the forearm. */
interface Arm { upper: Direction; fore: Direction }
interface Pose { left: Arm; right: Arm; /** Of the spine forward, and of the head down and to the left (radians). */ lean: number; nod: number; look: number }

/** A hand on the hip, the elbow out. */
const ON_HIP = (side: 1 | -1): Arm => ({ upper: [-0.36, -0.75, 0.66 * side], fore: [0.42, -0.72, -0.36 * side] });
/** Arms folded over the chest, the left forearm above and in front of the right. */
const FOLDED = {
  left: { upper: [0.42, -0.88, 0.1], fore: [0.42, 0.16, 0.9] },
  right: { upper: [0.34, -0.92, -0.1], fore: [0.42, 0.02, -0.9] },
} as const satisfies Record<string, Arm>;

/** One round of their talk (s): who looks at whom when, `from` and `to` in seconds; the rest of the time they look at the car. */
const TALK = 16;
const LOOKS: Readonly<Record<CrewJob, readonly { from: number; to: number }[]>> = {
  hips: [{ from: 2, to: 5.5 }, { from: 11, to: 13 }],
  folded: [{ from: 3, to: 7.5 }],
};
/** When each shakes their head at the car. */
const SHAKES: Readonly<Record<CrewJob, { from: number; to: number }>> = { hips: { from: 7, to: 10 }, folded: { from: 9.5, to: 13.5 } };

/** 1 within the span, rising and falling over `soft` seconds at its ends. */
const within = (t: number, { from, to }: { from: number; to: number }, soft = 0.7): number => {
  const x = Math.min(Math.max(Math.min(t - from, to - t) / soft, 0), 1);
  return x * x * (3 - 2 * x);
};

/** The pose at `t` seconds; the two of a crew are given the same time, so that they talk to each other. */
export function crewPose(job: CrewJob, t: number): Pose {
  const at = ((t % TALK) + TALK) % TALK;
  // The other one is on the left of the one with hands on the hips.
  const other = job === 'hips' ? 1 : -1;
  const talking = LOOKS[job].reduce((sum, span) => sum + within(at, span), 0);
  const shaking = within(at, SHAKES[job]) * Math.sin(t * 5.2);
  // A slow breath that sinks the chest: a sigh.
  const breath = 0.025 * Math.sin(t * 1.1 + other);
  const arms = job === 'hips' ? { left: ON_HIP(-1), right: ON_HIP(1) } : FOLDED;
  return { ...arms, lean: 0.06 + breath, nod: 0.14 * (1 - talking) + 0.03 * talking * Math.sin(t * 3.4), look: 0.95 * other * talking + 0.16 * shaking };
}

const FORWARD = new Vector3(0, 0, 1), ROUND = new Vector3(1, 0, 0);

export class CrewMember {
  readonly view: PersonView;
  private readonly rest = new Map<Bone, Quaternion>();
  private readonly job: CrewJob;

  constructor(view: PersonView, job: CrewJob) {
    this.view = view;
    this.job = job;
    for (const name of ['Spine', 'Spine2', 'Head', 'L_UpperArm', 'L_Forearm', 'R_UpperArm', 'R_Forearm']) {
      const bone = view.bone(`Bip01_${name}`);
      this.rest.set(bone, bone.quaternion.clone());
    }
  }

  /** Puts the skeleton in the pose it has at `t` seconds. */
  pose(t: number): void {
    const { left, right, lean, nod, look } = crewPose(this.job, t);
    // Along these bones x runs up the body and z across it, so a turn about z leans ahead and one about x looks round.
    this.turn('Spine', FORWARD, lean);
    this.turn('Spine2', ROUND, look * 0.25);
    this.turn('Head', ROUND, look * 0.75, nod);
    this.aim('L_UpperArm', 'L_Forearm', left.upper);
    this.aim('L_Forearm', 'L_Hand', left.fore);
    this.aim('R_UpperArm', 'R_Forearm', right.upper);
    this.aim('R_Forearm', 'R_Hand', right.fore);
  }

  private turn(name: string, axis: Vector3, angle: number, forward = 0): void {
    const bone = this.view.bone(`Bip01_${name}`);
    bone.quaternion.copy(this.rest.get(bone)!).multiply(new Quaternion().setFromAxisAngle(axis, angle));
    if (forward !== 0) bone.quaternion.multiply(new Quaternion().setFromAxisAngle(FORWARD, forward));
  }

  /** Swings the bone from its rest until the next one lies in `direction` from it. */
  private aim(name: string, next: string, direction: Direction): void {
    const bone = this.view.bone(`Bip01_${name}`), rest = this.rest.get(bone)!;
    const parent = new Quaternion();
    for (let at = bone.parent; at instanceof Bone; at = at.parent) parent.premultiply(at.quaternion);
    const own = parent.clone().multiply(rest);
    const now = this.view.bone(`Bip01_${next}`).position.clone().applyQuaternion(own).normalize();
    const swing = new Quaternion().setFromUnitVectors(now, new Vector3(...direction).normalize());
    bone.quaternion.copy(parent.invert().multiply(swing).multiply(own));
  }
}
