/**
 * Holds 60 frames a second by drawing fewer pixels when frames are being missed, and tries more again when none are
 * (design doc 5.16.8). The tier's pixel ratio is the most it draws, `floor` the least. A frame can only be seen to be
 * late, never early, so going back up is a trial: if frames are missed in the windows after it, it steps down again and
 * waits twice as long before the next trial. (A fanless laptop slows as it warms, so the answer changes over a session.)
 *
 * A picture that takes the graphics card a little longer than 1/60 s shows every frame but one in twenty or so on time,
 * and those are what one sees as unsteady: so already a few late frames count, if they are spread over the window. A few
 * close together are something else, a hitch that fewer pixels would not help.
 * Pure: no three, no DOM.
 */
export const GOVERNOR = {
  /** One step of pixel ratio, too small to be seen; and one when frames are missed all the time. */
  step: 0.0625,
  bigStep: 0.125,
  /** Frames are judged over windows this long, seconds, each in so many parts. */
  window: 3,
  parts: 6,
  /** A frame longer than this missed its 60 Hz slot, seconds. */
  late: 0.021,
  /** More than this share of late frames in a window, in at least so many of its parts: step down. */
  tooMany: 0.03,
  spread: 3,
  /** More than this share: a big step. */
  farTooMany: 0.2,
  /** A window with at most this many late frames is calm: not far below `tooMany`, or a few late frames that have nothing to do with the pixels would hold the ratio down for good. */
  calmLate: 3,
  /** A frame longer than this is a stall (a hidden tab, a hitch while loading), not a slow frame: not counted. */
  stall: 0.2,
  /** After a change of size the frames of this long are not judged, seconds: they are slow for their own reasons. */
  settle: 1,
  /** Seconds of calm windows on end before a trial of the next step up; doubles after a failed trial, up to `maxPatience`, and halves after a good one. */
  patience: 8,
  maxPatience: 128,
  /** A trial is good when none of this many windows after it has too many late frames. */
  trial: 3,
  /** The least pixel ratio it goes down to (or the cap, when that is lower). */
  floor: 0.75,
};

export class ResolutionGovernor {
  private cap: number;
  private floor: number;
  private current: number;
  private settling = 0;
  private span = 0;
  private frames = 0;
  private late = 0;
  /** The part of the window the last late frame was in, and how many parts have had one. */
  private latePart = -1;
  private lateParts = 0;
  private calm = 0;
  private patience = GOVERNOR.patience;
  /** The windows the trial has still to pass; 0 when there is none. */
  private trial = 0;

  constructor(cap: number) {
    this.cap = cap;
    this.floor = Math.min(cap, GOVERNOR.floor);
    this.current = cap;
  }

  /** The pixel ratio to draw at now. */
  get ratio(): number {
    return this.current;
  }

  /** A new cap (the quality tier changed): start again from it. */
  reset(cap: number): void {
    this.cap = cap;
    this.floor = Math.min(cap, GOVERNOR.floor);
    this.patience = GOVERNOR.patience;
    this.trial = 0;
    this.set(cap);
  }

  /** Takes one frame's time in seconds; returns the new pixel ratio when it changes, else null. */
  step(dt: number): number | null {
    if (!(dt > 0) || dt > GOVERNOR.stall) return null;
    if (this.settling > 0) {
      this.settling -= dt;
      return null;
    }
    this.span += dt;
    this.frames++;
    if (dt > GOVERNOR.late) {
      this.late++;
      const part = Math.floor((this.span / GOVERNOR.window) * GOVERNOR.parts);
      if (part !== this.latePart) this.lateParts++;
      this.latePart = part;
    }
    if (this.span < GOVERNOR.window) return null;
    const { late, lateParts } = this, share = late / this.frames;
    this.clear();
    if (share > GOVERNOR.tooMany && lateParts >= GOVERNOR.spread) {
      if (this.trial > 0) this.patience = Math.min(this.patience * 2, GOVERNOR.maxPatience);
      this.trial = this.calm = 0;
      const step = share > GOVERNOR.farTooMany ? GOVERNOR.bigStep : GOVERNOR.step;
      return this.current > this.floor ? this.set(Math.max(this.floor, this.current - step)) : null;
    }
    if (this.trial > 0 && --this.trial === 0) this.patience = Math.max(this.patience / 2, GOVERNOR.patience);
    this.calm = late <= GOVERNOR.calmLate ? this.calm + GOVERNOR.window : 0;
    if (this.trial === 0 && this.calm >= this.patience && this.current < this.cap) {
      this.trial = GOVERNOR.trial;
      return this.set(Math.min(this.cap, this.current + GOVERNOR.step));
    }
    return null;
  }

  private set(next: number): number {
    this.current = next;
    this.settling = GOVERNOR.settle;
    this.calm = 0;
    this.clear();
    return next;
  }

  private clear(): void {
    this.span = this.frames = this.late = this.lateParts = 0;
    this.latePart = -1;
  }
}
