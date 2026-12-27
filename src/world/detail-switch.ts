/**
 * Which body each block of buildings shows (design doc 5.16.7): the full one within the quality tier's detail
 * distance of the camera, the simplified one beyond it. Pure: no three, no DOM.
 */

/**
 * A block of buildings as the rectangle it covers, metres: x0..x1 east-west, z0..z1 north-south. Its 128 m chunk at
 * least, widened to what its buildings cover where they stick out of it.
 */
export interface DetailBlock { x0: number; z0: number; x1: number; z1: number }

/** A block leaves full detail this many times farther out than it enters (design doc 5.16.7). */
export const DETAIL_HYSTERESIS = 1.1;

/** Seconds a block takes to change between its two bodies. */
export const FADE_SECONDS = 0.4;

/** Horizontal distance from (x, z) to the nearest point of the block; 0 inside it. */
export function distanceToBlock(b: DetailBlock, x: number, z: number): number {
  const dx = Math.max(b.x0 - x, 0, x - b.x1);
  const dz = Math.max(b.z0 - z, 0, z - b.z1);
  return Math.hypot(dx, dz);
}

/** Whether a block is in full detail next, given whether it is now: in at `range` or nearer, out beyond `range * DETAIL_HYSTERESIS`. */
export function wantsFull(full: boolean, distance: number, range: number): boolean {
  return distance <= (full ? range * DETAIL_HYSTERESIS : range);
}

export class DetailSwitch {
  /** Per block: 0 draws the simplified body alone, 1 the full one alone, between the two both (the full one at this share). */
  readonly mix: Float32Array;
  private readonly blocks: readonly DetailBlock[];
  /** Per block: whether it is headed for (or in) full detail; the state the hysteresis keeps. */
  private readonly full: boolean[];
  /** Whether frame() has snapped yet (since the start, or since the last hold was released). */
  private snapped = false;
  /** Holds not yet released: while there are any, frame() changes nothing. */
  private holds = 0;
  /** Per block: whether its full body is there to be drawn. */
  private readonly ready: boolean[];

  /** `ready`: whether the blocks have their full bodies from the start; those that do not stay simplified until setReady. */
  constructor(blocks: readonly DetailBlock[], ready = true) {
    this.blocks = blocks;
    this.mix = new Float32Array(blocks.length);
    this.full = blocks.map(() => false);
    this.ready = blocks.map(() => ready);
  }

  /** Says that block `i` has its full body now, or no longer has it. It fades in from the next frame() on if it is near enough. */
  setReady(i: number, ready: boolean): void {
    this.ready[i] = ready;
  }

  /** Whether frame() is held (see hold). */
  get held(): boolean {
    return this.holds > 0;
  }

  /** Sets every block straight to where it belongs, without a fade (the first frame). */
  snap(x: number, z: number, range: number): void {
    this.blocks.forEach((b, i) => {
      this.full[i] = this.ready[i]! && wantsFull(false, distanceToBlock(b, x, z), range);
      this.mix[i] = this.full[i] ? 1 : 0;
    });
  }

  /**
   * Stops frame() from changing anything until the returned function is called (once; calling it again does nothing).
   * After the last hold is released, the next frame() snaps, as the first one does.
   */
  hold(): () => void {
    this.holds++;
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      this.holds--;
      if (this.holds === 0) this.snapped = false;
    };
  }

  /**
   * Once per rendered frame: the first call snaps (from where the camera stands once every module has started), later
   * calls update. Returns true when the blocks' visibility must be set again: always on the first call. While held
   * (see hold), changes nothing and returns false; the first call after the release snaps again.
   */
  frame(x: number, z: number, range: number, dt: number): boolean {
    if (this.holds > 0) return false;
    if (this.snapped) return this.update(x, z, range, dt);
    this.snap(x, z, range);
    this.snapped = true;
    return true;
  }

  /** Moves each block's mix toward where it belongs by dt / FADE_SECONDS; returns true when any mix changed. */
  update(x: number, z: number, range: number, dt: number): boolean {
    const step = dt / FADE_SECONDS;
    let changed = false;
    this.blocks.forEach((b, i) => {
      const full = this.ready[i]! && wantsFull(this.full[i]!, distanceToBlock(b, x, z), range);
      this.full[i] = full;
      const from = this.mix[i]!;
      const to = full ? Math.min(1, from + step) : Math.max(0, from - step);
      if (to !== from) {
        this.mix[i] = to;
        changed = true;
      }
    });
    return changed;
  }
}
