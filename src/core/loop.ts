/** Fixed logic step, in seconds. */
export const FIXED_STEP = 1 / 60;
/** Most logic steps run in one frame; time beyond that is dropped. */
export const MAX_STEPS_PER_FRAME = 5;
/** Longest frame gap that counts, in seconds; longer gaps count as this. */
export const MAX_FRAME_DT = 0.25;

/**
 * Add one frame's time to the accumulator and work out how many fixed steps
 * to run. `frameDt` is clamped to [0, MAX_FRAME_DT]. When the step count is
 * capped at `maxSteps`, the time that could not be caught up is dropped.
 */
export function advanceAccumulator(
  accumulator: number,
  frameDt: number,
  step: number,
  maxSteps: number,
): { steps: number; accumulator: number } {
  const dt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
  const acc = accumulator + dt;
  const wanted = Math.floor((acc + 1e-9) / step);
  if (wanted > maxSteps) return { steps: maxSteps, accumulator: acc % step };
  return { steps: wanted, accumulator: Math.max(0, acc - wanted * step) };
}

export interface LoopCallbacks {
  update(step: number): void;
  frame(frameDt: number, alpha: number): void;
}

export interface LoopOptions {
  step: number;
  maxSteps: number;
  raf: (cb: FrameRequestCallback) => number;
  caf: (handle: number) => void;
}

/**
 * Fixed-step game loop: logic runs in `step`-sized updates, rendering runs
 * once per animation frame with `alpha` = how far we are into the next step.
 */
export class GameLoop {
  private readonly callbacks: LoopCallbacks;
  private readonly options: LoopOptions;
  private accumulator = 0;
  private lastMs: number | null = null;
  private frames = 0;
  private running = false;
  private handle: number | null = null;

  constructor(callbacks: LoopCallbacks, options: Partial<LoopOptions> = {}) {
    this.callbacks = callbacks;
    this.options = {
      step: options.step ?? FIXED_STEP,
      maxSteps: options.maxSteps ?? MAX_STEPS_PER_FRAME,
      raf: options.raf ?? ((cb) => requestAnimationFrame(cb)),
      caf: options.caf ?? ((h) => cancelAnimationFrame(h)),
    };
  }

  get frameCount(): number {
    return this.frames;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastMs = null;
    this.handle = this.options.raf(this.onFrame);
  }

  stop(): void {
    this.running = false;
    if (this.handle !== null) this.options.caf(this.handle);
    this.handle = null;
  }

  /** One animation frame. The first call counts as a 0-second frame. */
  tick(nowMs: number): void {
    const frameDt = this.lastMs === null ? 0 : (nowMs - this.lastMs) / 1000;
    this.lastMs = nowMs;
    const { step, maxSteps } = this.options;
    const r = advanceAccumulator(this.accumulator, frameDt, step, maxSteps);
    this.accumulator = r.accumulator;
    for (let i = 0; i < r.steps; i++) this.callbacks.update(step);
    this.callbacks.frame(frameDt, this.accumulator / step);
    this.frames++;
  }

  private readonly onFrame = (nowMs: number): void => {
    if (!this.running) return;
    this.tick(nowMs);
    if (this.running) this.handle = this.options.raf(this.onFrame);
  };
}
