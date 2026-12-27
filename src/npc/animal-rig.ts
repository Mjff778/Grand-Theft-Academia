/**
 * An animal's bones and how they are posed. At rest every bone's axes are the animal's own (x ahead, y up, z to the
 * right), so a turn about z always nods it up (above 0) or down, one about y looks to the left, and one about x rolls it.
 * Motions are functions of time, not clips: legs are placed by where their feet should be.
 */
import { Bone, Euler } from 'three';
import type { Vec3 } from './animal-flesh.ts';

/** A bone and where its joint is in the rest pose, from the animal's origin (m). A name ending in "$" makes a pair. */
export interface RigBone { name: string; parent: string | null; at: Vec3 }

/** The bones with each pair written out, right then left; parents come before their children. */
export function bothSides(bones: readonly RigBone[]): RigBone[] {
  return bones.flatMap((b) => (b.name.endsWith('$')
    ? (['R', 'L'] as const).map((side) => ({ name: b.name.replace('$', side), parent: b.parent?.replace('$', side) ?? null, at: [b.at[0], b.at[1], side === 'R' ? b.at[2] : -b.at[2]] as const }))
    : [b]));
}

const TURNS = new Euler();
/** How long a change from one motion to the next takes (s). */
export const BLEND = 0.55;

/** A pose of a rig: three turns to each bone (radians), how far joints are drawn apart, and how far the whole animal is moved from its rest (m). */
export class Pose {
  readonly rig: readonly RigBone[];
  readonly turns: Float32Array;
  readonly shift: [x: number, y: number, z: number] = [0, 0, 0];
  private readonly drawn: Float32Array;
  private readonly order: ReadonlyMap<string, number>;

  constructor(rig: readonly RigBone[]) {
    this.rig = rig;
    this.turns = new Float32Array(rig.length * 3);
    this.drawn = new Float32Array(rig.length);
    this.order = new Map(rig.map((b, i) => [b.name, i]));
  }

  private find(name: string): number {
    const i = this.order.get(name);
    if (i === undefined) throw new Error(`there is no bone ${name}`);
    return i;
  }

  rest(): void {
    this.turns.fill(0);
    this.drawn.fill(0);
    this.shift.fill(0);
  }

  /** Nods a bone by `nod`, looks with it to the left by `look` and rolls it by `roll`. */
  turn(name: string, nod: number, look = 0, roll = 0): void {
    const i = this.find(name) * 3;
    this.turns[i] = roll;
    this.turns[i + 1] = look;
    this.turns[i + 2] = nod;
  }

  /** Draws a bone's joint up and away from the one before it by `by` metres: a neck made long. */
  stretch(name: string, by: number): void {
    this.drawn[this.find(name)] = by;
  }

  /**
   * Where a bone's joint is seen from the side and how far it has been turned there, its own turn left out. Looks and
   * rolls are taken to be small, as a walking body's are.
   */
  joint(name: string): { x: number; y: number; nod: number; look: number; roll: number } {
    const bone = this.rig[this.find(name)]!;
    if (bone.parent === null) return { x: bone.at[0] + this.shift[0], y: bone.at[1] + this.shift[1], nod: 0, look: 0, roll: 0 };
    const up = this.joint(bone.parent), p = this.find(bone.parent), parent = this.rig[p]!;
    const roll = up.roll + this.turns[p * 3]!, look = up.look + this.turns[p * 3 + 1]!, nod = up.nod + this.turns[p * 3 + 2]!, c = Math.cos(nod), s = Math.sin(nod);
    const dz = bone.at[2] - parent.at[2], dx = bone.at[0] - parent.at[0], dy = bone.at[1] - parent.at[1] + this.drawn[this.find(name)]!;
    return { x: up.x + dx * c - dy * s + dz * Math.sin(look), y: up.y + dx * s + dy * c - dz * Math.sin(roll), nod, look, roll };
  }

  /**
   * Bends a leg of `upper` and `lower` so that the joint of `foot` stands at x, y, seen from the side, the foot itself
   * nodded by `tilt` against the ground. The knee bends the way it does at rest; a place out of reach is reached for.
   * The leg hangs straight even when the body above it looks aside or rolls, so that a standing foot stays where it is.
   */
  reach(upper: string, lower: string, foot: string, x: number, y: number, tilt = 0): void {
    const [a, b, c] = [upper, lower, foot].map((n) => this.rig[this.find(n)]!.at) as [Vec3, Vec3, Vec3];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const bend = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) || 1;
    const from = this.joint(upper), dx = x - from.x, dy = y - from.y;
    const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-4), (l1 + l2) * 0.9995);
    const way = Math.atan2(dy, dx) - bend * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const kneeX = from.x + l1 * Math.cos(way), kneeY = from.y + l1 * Math.sin(way);
    const endX = from.x + (dx / Math.hypot(dx, dy)) * d, endY = from.y + (dy / Math.hypot(dx, dy)) * d;
    const nodUpper = way - Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nodLower = Math.atan2(endY - kneeY, endX - kneeX) - Math.atan2(c[1] - b[1], c[0] - b[0]);
    this.turn(upper, around(nodUpper - from.nod), -from.look, -from.roll);
    this.turn(lower, around(nodLower - nodUpper));
    this.turn(foot, around(tilt - nodLower));
  }

  /** Goes `share` of the way from this pose to `other`. */
  towards(other: Pose, share: number): void {
    for (let i = 0; i < this.turns.length; i++) this.turns[i] = this.turns[i]! + (other.turns[i]! - this.turns[i]!) * share;
    for (let i = 0; i < this.drawn.length; i++) this.drawn[i] = this.drawn[i]! + (other.drawn[i]! - this.drawn[i]!) * share;
    for (let i = 0; i < 3; i++) this.shift[i] = this.shift[i]! + (other.shift[i]! - this.shift[i]!) * share;
  }

  /** Puts the bones, in the rig's order, into this pose. */
  apply(bones: readonly Bone[]): void {
    this.rig.forEach(({ parent, at }, i) => {
      const bone = bones[i]!, up = parent === null ? null : this.rig[this.find(parent)]!.at, [sx, sy, sz] = up ? [0, 0, 0] : this.shift;
      bone.position.set(at[0] - (up?.[0] ?? 0) + sx, at[1] - (up?.[1] ?? 0) + sy + this.drawn[i]!, at[2] - (up?.[2] ?? 0) + sz);
      bone.quaternion.setFromEuler(TURNS.set(this.turns[i * 3]!, this.turns[i * 3 + 1]!, this.turns[i * 3 + 2]!, 'YZX'));
    });
  }
}

/** An angle brought to the turn nearest none. */
const around = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** New bones in the rest pose, in the rig's order; the first is the root of the rest. */
export function bonesOf(rig: readonly RigBone[]): Bone[] {
  const made = new Map<string, { bone: Bone; at: Vec3 }>();
  return rig.map(({ name, parent, at }) => {
    const bone = new Bone(), up = parent === null ? null : made.get(parent);
    if (up === undefined) throw new Error(`bone ${name} comes before its parent ${parent}`);
    bone.name = name;
    bone.position.set(at[0] - (up?.at[0] ?? 0), at[1] - (up?.at[1] ?? 0), at[2] - (up?.at[2] ?? 0));
    up?.bone.add(bone);
    made.set(name, { bone, at });
    return bone;
  });
}

/**
 * Something an animal does: poses a rig that was put at rest at `t` seconds. A motion that goes somewhere covers `stride`
 * metres in one round at `speed` m/s, and `step` is how far round it is (0–1).
 */
export interface Motion {
  pose(pose: Pose, t: number, step: number): void;
  gait?: { stride: number; speed: number };
}

/** 0 below `a`, 1 over `b`, smooth between. */
export const ramp = (a: number, b: number, v: number): number => {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/** 1 while `t` is between `from` and `to` of every `round` seconds, rising and falling over `soft` seconds. */
export function nowAndThen(t: number, round: number, from: number, to: number, soft = 0.35): number {
  const at = ((t % round) + round) % round;
  return ramp(from - soft, from, at) * (1 - ramp(to, to + soft, at));
}

/** How an animal sets a foot: on the ground for the share `down` of the round, lifted `lift` high (m) in between, its toes folded down by `fold` (radians), which reach `toe` metres ahead of its joint. */
export interface Tread { stride: number; down: number; lift: number; fold: number; toe: number }

/**
 * Where a foot's joint is in a step, against its place at rest (m): on the ground it is carried back as the animal goes
 * ahead; then the heel comes up, the toes last, and it swings ahead.
 */
export function footfall(step: number, { stride, down, lift, fold, toe }: Tread): { x: number; y: number; tilt: number } {
  const at = ((step % 1) + 1) % 1, half = (stride * down) / 2;
  if (at < down) return { x: half - stride * at, y: 0, tilt: 0 };
  const s = (at - down) / (1 - down), eased = s * s * (3 - 2 * s);
  // Both come on gently and are gone before the foot is set down; the toes are folded most early on.
  const tilt = -fold * Math.sin(Math.PI * s ** 0.8) ** 2;
  return { x: -half + 2 * half * eased, y: Math.max(lift * Math.sin(Math.PI * s) ** 2, toe * Math.sin(-tilt)), tilt };
}
