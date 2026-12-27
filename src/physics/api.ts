/**
 * The physics module's public face (design doc 5.22). Other modules import only this file. What is solid is said to the
 * world's `solids` service, not here: here one asks what is in the way, and moves the player.
 */
import type { SolidKind } from '../world/api.ts';

export interface Vec { x: number; y: number; z: number }

export interface RayHit { /** Metres from where the ray starts. */ distance: number; kind: SolidKind | 'body'; normal: Vec }

/** An upright capsule that walks: it stops at what is solid, climbs small steps and gentle slopes and stays on the ground. */
export interface Walker {
  /** Where its feet are. */
  readonly feet: Readonly<Vec>;
  /**
   * Once every fixed step: tries to go this far and goes as far as it can, pushed aside by the people and cars that have
   * run into it. `moved` is how far it came. On the ground it wants nothing downward while it gets along, or it catches on
   * the seams of the ground's triangles; and a little, some 0.5 m/s, when it does not, or it hangs on edges and steep faces.
   */
  move(by: Readonly<Vec>): { moved: Vec; grounded: boolean };
  place(x: number, y: number, z: number): void;
  remove(): void;
}

/** A thing that falls and rolls. Nothing in the game uses one yet (5.22.1: what is bumped into stays put). */
export interface Body {
  readonly at: Vec;
  readonly turn: { x: number; y: number; z: number; w: number };
  readonly velocity: Vec;
  push(impulse: Readonly<Vec>): void;
  remove(): void;
}
export type BodyShape = { shape: 'ball'; radius: number } | { shape: 'box'; hx: number; hy: number; hz: number };

export interface Physics {
  /** False until the physics engine has loaded; until then nothing is in the way, and no walker or body can be made. */
  readonly ready: boolean;
  /** Names who things are solid round: `place` is asked every fixed step. */
  follow(place: () => { x: number; z: number } | null): void;
  /** Whether all that stands round a point is solid by now. Whoever walks there waits until it is. */
  settled(x: number, z: number): boolean;
  /** The first solid thing along a ray; `direction` is a unit vector. Of all kinds but the unseen boundary, unless told which. */
  castRay(from: Readonly<Vec>, direction: Readonly<Vec>, reach: number, kinds?: readonly SolidKind[]): RayHit | null;
  /** How far (m) the middle of a ball gets along `direction`, a unit vector, before it touches something; `reach` when nothing is in the way. */
  castBall(from: Readonly<Vec>, direction: Readonly<Vec>, reach: number, radius: number, kinds?: readonly SolidKind[]): number;
  createWalker(size: { radius: number; height: number }): Walker;
  addBody(shape: BodyShape, at: Readonly<Vec>, mass: number): Body;
}

declare module '../core/services.ts' {
  interface Services { physics: Physics }
}
