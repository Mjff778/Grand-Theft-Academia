/**
 * Which motion somebody is in (design doc 5.20.4), and their going over from one to the next: the new one takes over
 * little by little while both go on. Whoever is on their way moves by how fast they go, and a round of it goes as far as
 * they do, so that no foot slides. Plain TypeScript, no renderer.
 */
import type { Pose } from './crowd-draw.ts';
import { GAITS, type Gait, type MotionId } from './motion-format.ts';
import { rowAt, type BakedMotion } from './motions.ts';

type Motions = Readonly<Record<MotionId, BakedMotion>>;

/** The slowest (m/s) each way of getting along is taken at; below the first they stand. They go back to a slower one `hold` below its line, and walk on from standing `hold` above it. */
const FROM: Readonly<Record<Gait, number>> = { stroll: 0.2, walk: 1.08, brisk: 1.52, run: 2.1 };
const HOLD = 0.03;
/** How somebody stands who waits to go on. */
const WAITING: MotionId = 'listen';
/** Of those who wait at a light this share take out a phone, so many seconds after they came to stand there. */
const PHONES = { share: 0.3, after: { min: 2, max: 6 } } as const;
/** Seconds it takes to go over: from one way of getting along to another or to standing, and between anything else. */
const OVER = { gait: 0.4, still: 0.7 } as const;
/** Seconds from the start of a change between two motions that go by time to the middle of it. */
export const HALF_OVER = OVER.still / 2;

const isGait = (id: MotionId): id is Gait => (GAITS as readonly string[]).includes(id);

/** The motion of somebody who goes at `speed`, who is in `now`. */
export function gaitAt(speed: number, now: MotionId): MotionId {
  const was = (GAITS as readonly string[]).indexOf(now);
  let gait = -1;
  GAITS.forEach((id, k) => { if (speed >= FROM[id] + (k <= was ? -HOLD : HOLD)) gait = k; });
  return gait < 0 ? WAITING : GAITS[gait]!;
}

/** The motion of somebody who has stood at a light for `waited` seconds; `seed` (0–1) is theirs. */
export function standAt(waited: number, seed: number): MotionId {
  const { share, after } = PHONES, own = (seed * 10) % 1;
  return own < share && waited > after.min + ((after.max - after.min) * own) / share ? 'phone' : WAITING;
}

interface Part { id: MotionId; phase: number }

export class Acting {
  private now: Part;
  private next: Part | null = null;
  private over = 0;

  /** In `motion` from the start, `phase` (0–1) of a round on. */
  constructor(motion: MotionId, phase: number) { this.now = { id: motion, phase }; }

  /** The motion they are in, or are going over to. */
  get motion(): MotionId { return (this.next ?? this.now).id; }

  /** On the way from one to the next. */
  get going(): boolean { return this.next !== null; }

  /** Goes over to `motion`, `phase` of a round on (for one way of getting along from another: where the feet are). Somebody still on the way to one gets there first: ask again. */
  go(motion: MotionId, motions: Motions, phase: number): void {
    if (this.next || motion === this.now.id) return;
    // Steps go on from one way of getting along to another: the same foot ahead.
    const at = isGait(motion) && isGait(this.now.id) ? this.now.phase - motions[this.now.id].lead + motions[motion].lead : phase;
    this.next = { id: motion, phase: at - Math.floor(at) };
    this.over = 0;
  }

  /** `dt` seconds on, having gone `metres`. */
  step(dt: number, metres: number, motions: Motions): void {
    for (const part of [this.now, this.next]) {
      if (!part) continue;
      const m = motions[part.id], phase = part.phase + (m.metres > 0 ? metres / m.metres : dt / m.seconds);
      part.phase = phase - Math.floor(phase);
    }
    if (!this.next) return;
    this.over += dt / (isGait(this.now.id) || isGait(this.next.id) ? OVER.gait : OVER.still);
    if (this.over < 1) return;
    this.now = this.next;
    this.next = null;
    this.over = 0;
  }

  /** The row of the motion they are in so many seconds from now, if it goes by time. */
  rowIn(seconds: number, motions: Motions): number {
    const m = motions[this.now.id];
    return rowAt(m, (this.now.phase + (m.metres > 0 ? 0 : seconds / m.seconds)) % 1);
  }

  pose(motions: Motions): Pose {
    const from = rowAt(motions[this.now.id], this.now.phase), t = this.over;
    return this.next ? { from, to: rowAt(motions[this.next.id], this.next.phase), over: t * t * (3 - 2 * t) } : { from, to: from, over: 0 };
  }
}
