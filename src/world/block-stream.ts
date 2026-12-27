/**
 * Which blocks of buildings are kept in full detail (design doc 5.16.7): they are built a little before the camera is
 * near enough to see them in full, and given up a good way after it has left. Pure: no three, no DOM.
 */
import { DETAIL_HYSTERESIS, distanceToBlock, type DetailBlock } from './detail-switch.ts';

/** A block is asked for this many metres before it is drawn in full: at the flying camera's 30 m/s, two seconds. */
export const LOAD_MARGIN = 60;
/** It is given up this many metres beyond where it stops being drawn in full: twice as far, so that pacing to and fro builds nothing again. */
export const KEEP_MARGIN = 2 * LOAD_MARGIN;

type State = 'absent' | 'asked' | 'ready' | 'failed';

export class BlockStream {
  private readonly blocks: readonly DetailBlock[];
  private readonly states: State[];

  constructor(blocks: readonly DetailBlock[]) {
    this.blocks = blocks;
    this.states = blocks.map(() => 'absent');
  }

  /** How many blocks have been asked for and not come yet. */
  get asked(): number {
    return this.states.filter((s) => s === 'asked').length;
  }

  /** The absent blocks to ask for now, nearest first, at most `room`; they count as asked for from here on. */
  ask(x: number, z: number, range: number, room: number): number[] {
    if (room <= 0) return [];
    const wanted: { i: number; distance: number }[] = [];
    this.blocks.forEach((b, i) => {
      if (this.states[i] !== 'absent') return;
      const distance = distanceToBlock(b, x, z);
      if (distance <= range + LOAD_MARGIN) wanted.push({ i, distance });
    });
    const next = wanted.sort((a, b) => a.distance - b.distance).slice(0, room).map(({ i }) => i);
    for (const i of next) this.states[i] = 'asked';
    return next;
  }

  /** Whether a block is too far off to be worth its memory. */
  beyond(i: number, x: number, z: number, range: number): boolean {
    return distanceToBlock(this.blocks[i]!, x, z) > range * DETAIL_HYSTERESIS + KEEP_MARGIN;
  }

  /** The ready blocks to give up now. They count as ready until `gave`: one that is still fading out is not let go. */
  spare(x: number, z: number, range: number): number[] {
    const out: number[] = [];
    this.states.forEach((s, i) => { if (s === 'ready' && this.beyond(i, x, z, range)) out.push(i); });
    return out;
  }

  came(i: number): void {
    this.states[i] = 'ready';
  }

  gave(i: number): void {
    this.states[i] = 'absent';
  }

  /** It could not be built: it keeps its simplified body and is not asked for again. */
  failed(i: number): void {
    this.states[i] = 'failed';
  }
}
