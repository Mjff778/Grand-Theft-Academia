import { GameLoop, type LoopOptions } from './loop.ts';
import { initModules, type CoreContext, type GameModule } from './module.ts';

/**
 * Runs the modules: each fixed step calls every module's `update(step)` in
 * order, then `input.endStep()`; each frame calls every module's
 * `frame(frameDt, alpha)` in order, then renders the stage.
 */
export class Game {
  readonly loop: GameLoop;
  private readonly ctx: CoreContext;
  private readonly modules: readonly GameModule[];

  constructor(ctx: CoreContext, modules: readonly GameModule[], loopOptions?: Partial<LoopOptions>) {
    this.ctx = ctx;
    this.modules = modules;
    this.loop = new GameLoop(
      {
        update: (step) => {
          for (const m of this.modules) m.update?.(step);
          this.ctx.input.endStep();
        },
        frame: (frameDt, alpha) => {
          for (const m of this.modules) m.frame?.(frameDt, alpha);
          this.ctx.stage.render();
        },
      },
      loopOptions,
    );
  }

  /** Initialise every module, then start the loop. */
  async start(): Promise<void> {
    await initModules(this.modules, this.ctx);
    this.loop.start();
  }
}
