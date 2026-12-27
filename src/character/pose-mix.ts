/**
 * How the player's character is posed (design doc 5.22.5). The crowd goes over from one motion to the next and has to
 * finish it before it can think again (src/npc/acting.ts): somebody who follows the keys cannot wait for that. Here every
 * motion has a weight, and at any moment another may be the one that grows: the pose never jumps and never lags. The mix
 * is worked out here, a frame at a time, into a texture of its own of a few rows. No renderer.
 */
import { rowAt, type BakedMotions, type MotionId } from '../npc/api.ts';

/** What they can be in. */
export const PARTS = ['stand', 'walk', 'run', 'air'] as const;
export type Part = (typeof PARTS)[number];
/** They stand as whoever listens, walk as the men of the crowd who have all the time in the world, and have a run of their own. In the air they hold a moment of it. */
export const MOTION: Readonly<Record<Part, MotionId>> = { stand: 'listen', walk: 'stroll', run: 'sprint', air: 'sprint' };
/** Seconds until a motion has taken over from all the others. A run begins the quickest, for they are soon at full speed. */
const OVER: Readonly<Record<Part, number>> = { stand: 0.2, walk: 0.2, run: 0.15, air: 0.14 };
/** Where in a stride they set off from standing (0–1; at 0 the left foot is farthest ahead): with the feet by each other. */
const SET_OFF = 0.25;

/** The rows of the texture: this frame's pose, the last one's, and one that is read but has no weight (a row is blended with the next). */
const ROWS = 3;
export const NOW = 0, BEFORE = 1;

const UPRIGHT = { ahead: 0, right: 0 } as const;

const fraction = (v: number): number => v - Math.floor(v);

export class PoseMix {
  /** A bake of nothing but the pose: the rows NOW and BEFORE. */
  readonly posed: BakedMotions;
  readonly weights: Record<Part, number> = { stand: 1, walk: 0, run: 0, air: 0 };
  private readonly baked: BakedMotions;
  /** The moment of the run they hold in the air (0–1 of its round). */
  private readonly held: number;
  /** How far they are in a stride, the same in a walk and in a run, so that the same foot is ahead in both; and in the round of standing. */
  private stride = SET_OFF;
  private stood = 0;
  private started = false;

  constructor(baked: BakedMotions, held: number) {
    this.baked = baked;
    this.held = held;
    this.posed = { ...baked, data: new Float32Array(baked.width * 4 * ROWS), height: ROWS };
  }

  /** `dt` seconds on, having gone `metres`, with `goal` the one that grows. `lean`: how far they lean to where they face and to their right, in metres for each metre of height. */
  step(goal: Part, dt: number, metres: number, lean: Readonly<{ ahead: number; right: number }> = UPRIGHT): void {
    const { weights: w, baked: { motions } } = this, was = w[goal], now = Math.min(1, was + dt / OVER[goal]);
    if (goal !== 'air' && w.walk + w.run === 0) this.stride = w.air > 0 ? fraction(this.held - motions[MOTION.run].lead) : SET_OFF;
    for (const p of PARTS) w[p] = p === goal ? now : was < 1 ? w[p] * ((1 - now) / (1 - was)) : 0;
    const walk = motions[MOTION.walk].metres, run = motions[MOTION.run].metres, steps = w.walk + w.run;
    const mixed = steps > 0 ? (w.walk * walk + w.run * run) / steps : walk;
    // Getting up to a run in a walk's short strides, the legs would whirl.
    const length = goal === 'walk' ? Math.max(walk, mixed) : goal === 'run' ? run : mixed;
    // In the air nobody steps.
    if (goal !== 'air') this.stride = fraction(this.stride + metres / length);
    this.stood = fraction(this.stood + dt / motions[MOTION.stand].seconds);
    this.pose();
    this.lean(lean);
  }

  /**
   * Leans the pose over its feet: every point is moved on by its height's share. That leaves the soles flat on the ground,
   * where a turn about them would push one foot into it; at a few degrees nobody gets longer by it.
   */
  private lean({ ahead, right }: Readonly<{ ahead: number; right: number }>): void {
    if (ahead === 0 && right === 0) return;
    const { posed: { data, width } } = this, from = NOW * width * 4;
    // Each bone has three rows of four (x, y, z): x is ahead, z to the right.
    for (let o = from; o < from + width * 4; o += 12) for (let c = 0; c < 4; c++) {
      data[o + c]! += ahead * data[o + 4 + c]!;
      data[o + 8 + c]! += right * data[o + 4 + c]!;
    }
  }

  /** The row of the bake a part is at. */
  private rowOf(p: Part): number {
    const motion = this.baked.motions[MOTION[p]];
    return rowAt(motion, p === 'stand' ? this.stood : p === 'air' ? this.held : fraction(this.stride + motion.lead));
  }

  private pose(): void {
    const { baked: { data: from, width }, posed: { data: to }, weights } = this, floats = width * 4;
    to.copyWithin(BEFORE * floats, NOW * floats, (NOW + 1) * floats);
    to.fill(0, NOW * floats, (NOW + 1) * floats);
    for (const p of PARTS) {
      if (weights[p] === 0) continue;
      // As the crowd's shader reads a bake: a row and the next blended linearly.
      const row = this.rowOf(p), a = Math.floor(row) * floats, t = row - Math.floor(row), here = weights[p] * (1 - t), next = weights[p] * t;
      for (let i = 0; i < floats; i++) to[NOW * floats + i]! += here * from[a + i]! + next * from[a + floats + i]!;
    }
    // Who has just come has not moved.
    if (!this.started) to.copyWithin(BEFORE * floats, NOW * floats, (NOW + 1) * floats);
    this.started = true;
  }
}
