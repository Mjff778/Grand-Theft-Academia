/**
 * The player's character as drawn (design doc 5.20.4, 5.22.5): the hero's files moved by the crowd's motions, mixed for
 * them alone (pose-mix.ts), as a crowd of one (CrowdBatch), so that their feet keep to the ground and the anti-aliasing knows where they were a frame ago.
 */
import { Vector3, type DataTexture, type Group } from 'three';
import {
  bakeInSteps, characterSlots, CROWD_LEVELS, CrowdBatch, inFrames, loadCharacter, loadMotions, motionMap, sampleBaked,
  type BakedMotions, type Character, type DrawnPerson, type MotionFile,
} from '../npc/api.ts';
import type { Pace } from './character-sim.ts';
import { BEFORE, MOTION, NOW, PoseMix, type Part } from './pose-mix.ts';

export const HERO = 'hero';
/** Slower than `still` (m/s) they do not get along, and stand; who runs and has come no faster than `slow` for `after` seconds, along a wall, walks. */
const HELD = { still: 0.15, slow: 2, after: 0.35 } as const;
/** From one key to the next there is often a moment without any. They stop for it only when it is longer than this (s): or they would slide round the corner standing upright. */
const BETWEEN_KEYS = 0.12;
/**
 * Whoever turns about, faster than `fast` (rad/s) and going slower than `slow` (m/s), steps round: for each radian as if
 * they had walked `metres` more, the fewer the faster they go. A runner is on their feet as in a walk meanwhile: their
 * stride held still would swing round with one leg in the air.
 */
const ROUND = { metres: 0.16, slow: 2.2, fast: 5 } as const;
/**
 * They lean to where they are pulled: `share` of what would hold them upright, no more than `most` (metres for each metre of
 * height; 0.14 is 8°), the more the less it takes. They follow it in about `over` seconds.
 */
const LEAN = { share: 0.05, most: 0.14, over: 0.09 } as const;
const FEET = ['Bip01_L_Foot', 'Bip01_R_Foot'] as const;
/** The phase of the run at which the lower of the two feet is highest. */
export function airPhase(baked: BakedMotions, character: Character): number {
  const motion = baked.motions[MOTION.air], slots = characterSlots(character, baked.bones);
  const feet = FEET.map((name) => {
    const k = character.bones.findIndex((b) => b.name === name);
    if (k < 0) throw new Error(`${character.id} has no bone ${name}`);
    return { slot: slots[k]!, at: character.bones[k]!.getWorldPosition(new Vector3()) };
  });
  let best = 0, highest = -Infinity;
  for (let f = 0; f < motion.frames; f++) {
    const lower = Math.min(...feet.map(({ slot, at }) => at.clone().applyMatrix4(sampleBaked(baked, slot, motion.row + f)).y));
    if (lower > highest) [best, highest] = [f / motion.frames, lower];
  }
  return best;
}

/** What they do this frame. `pace`: what they mean to do; `speed`: what comes of it (m/s); `gone`: metres walked since the last one; `turning`: how fast they turn (rad/s); `going`: what they go at now (m/s), and `pull`: how that changes (m/s², in the world). */
export interface Doing { x: number; y: number; z: number; yaw: number; pace: Pace; speed: number; gone: number; airborne: boolean; turning: number; going: number; pull: Readonly<{ x: number; z: number }> }

const POSE = { from: NOW, to: NOW, over: 0 }, POSE_BEFORE = { from: BEFORE, to: BEFORE, over: 0 };

export class CharacterView {
  readonly group: Group;
  readonly mix: PoseMix;
  private readonly batch: CrowdBatch;
  private readonly texture: DataTexture;
  private goal: Part = 'stand';
  /** Seconds they have run without getting up to it. */
  private held = 0;
  /** What they meant to do last when they meant to go anywhere, and seconds since. */
  private last: Pace = 'stand';
  private since = 0;
  private before: DrawnPerson | null = null;
  private readonly lean = { ahead: 0, right: 0 };

  constructor(character: Character, baked: BakedMotions) {
    this.mix = new PoseMix(baked, airPhase(baked, character));
    const map = motionMap(this.mix.posed);
    this.texture = map.texture;
    this.batch = new CrowdBatch(character, map);
    this.group = this.batch.group;
  }

  /** The motion they are in or on their way to. */
  get motion(): string { return this.goal === 'air' ? 'air' : MOTION[this.goal]; }

  /** Draws them; not at all with `shown` false, though they go on moving. */
  draw(d: Doing, dt: number, eye: Vector3, shown: boolean): void {
    this.since = d.pace === 'stand' ? this.since + dt : 0;
    if (d.pace !== 'stand' || this.since > BETWEEN_KEYS) this.last = d.pace;
    this.held = this.last === 'run' && d.speed < HELD.slow ? this.held + dt : 0;
    const rate = Math.abs(d.turning), round = this.last !== 'stand' && rate > ROUND.fast && d.going < ROUND.slow;
    this.goal = d.airborne ? 'air' : round ? 'walk' : d.speed < HELD.still ? 'stand' : this.held > HELD.after ? 'walk' : this.last;
    this.bend(d, dt);
    this.mix.step(this.goal, dt, d.gone + (round ? ROUND.metres * rate * dt * (1 - d.going / ROUND.slow) : 0), this.lean);
    this.texture.needsUpdate = true;
    const was = this.before;
    const person: DrawnPerson = {
      id: 0, x: d.x, y: d.y, z: d.z, yaw: d.yaw, pose: POSE,
      prevX: was?.x ?? d.x, prevY: was?.y ?? d.y, prevZ: was?.z ?? d.z, prevYaw: was?.yaw ?? d.yaw, prevPose: POSE_BEFORE,
      fade: 1, bag: -1, seed: 0, phone: false,
    };
    this.before = person;
    this.batch.fill(shown ? [person] : [], eye, CROWD_LEVELS);
  }

  /** Leans them a little farther to where they are pulled. */
  private bend({ yaw, airborne, pull }: Doing, dt: number): void {
    const { x, z } = pull, size = airborne ? 0 : Math.hypot(x, z), cos = Math.cos(yaw), sin = Math.sin(yaw);
    const to = size > 0 ? (LEAN.most * Math.tanh((LEAN.share * size) / 9.81 / LEAN.most)) / size : 0, share = 1 - Math.exp(-dt / LEAN.over);
    this.lean.ahead += (to * (x * cos - z * sin) - this.lean.ahead) * share;
    this.lean.right += (to * (x * sin + z * cos) - this.lean.right) * share;
  }
}

/** Loads the hero and their motions and gets them ready, a little a frame: the game is already running. */
export async function loadCharacterView(baseUrl: string, load: (baseUrl: string) => Promise<[Character, MotionFile]> = async (base) => Promise.all([loadCharacter(base, HERO), loadMotions(base)])): Promise<CharacterView> {
  const [character, motions] = await load(baseUrl);
  return new CharacterView(character, await inFrames(bakeInSteps(motions, character)));
}
