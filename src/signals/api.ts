/** The traffic lights' public face (design doc 5.23): who may go now, by lane and by walk graph edge. Other modules import only this file. */
import type { Lights } from './signals.ts';

export type { Lights } from './signals.ts';
export type { Light, WalkLight } from './timing.ts';

export interface SignalsService extends Lights {
  /** Seconds the lights have run. They run in step with the cars and the people, whatever the game's clock does. */
  readonly now: number;
}

declare module '../core/services.ts' {
  interface Services { signals: SignalsService }
}
