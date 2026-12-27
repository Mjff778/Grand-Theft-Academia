/** The traffic lights as cars and people ask for them (design doc 5.23): by lane and by walk graph edge, at one time for all. No three.js. */
import type { Axis, PackSignal, PackWalk, SignalPack } from './signal-format.ts';
import { carsAt, peopleAt, type Light, type WalkLight } from './timing.ts';

/** A lane's light, or the light over one edge of the walk graph. */
export interface LaneSignal { signal: PackSignal; axis: Axis }
export interface EdgeSignal { signal: PackSignal; walk: PackWalk }

/** What cars and people need of the lights: the service, or a stand-in in a test. */
export interface Lights {
  /** What a car on the lane sees at its end; null where there are no lights. */
  lane(lane: number): Light | null;
  /** What somebody about to take the edge sees; null where there are no lights. */
  edge(edge: number): WalkLight | null;
  /** Whether both edges are parts of one way over the road: who comes from the one goes on along the other whatever the light. */
  oneWalk(a: number, b: number): boolean;
  /** An edge nobody takes: it leads over the middle of a junction. */
  closed(edge: number): boolean;
}

export class Signals implements Lights {
  /** Seconds the lights have run. */
  now = 0;
  readonly pack: SignalPack;
  readonly #lanes = new Map<number, LaneSignal>();
  readonly #edges = new Map<number, EdgeSignal>();
  readonly #closed: ReadonlySet<number>;

  constructor(pack: SignalPack) {
    this.pack = pack;
    for (const signal of pack.signals) {
      for (const axis of [0, 1] as const) for (const lane of signal.phases[axis].lanes) this.#lanes.set(lane, { signal, axis });
      for (const walk of signal.walks) for (const edge of walk.edges) this.#edges.set(edge, { signal, walk });
    }
    this.#closed = new Set(pack.closed);
  }

  lane(lane: number): Light | null {
    const at = this.#lanes.get(lane);
    return at ? carsAt(at.signal, at.axis, this.now) : null;
  }

  edge(edge: number): WalkLight | null {
    const at = this.#edges.get(edge);
    return at ? peopleAt(at.signal, at.walk, this.now) : null;
  }

  oneWalk(a: number, b: number): boolean {
    const at = this.#edges.get(a);
    return at !== undefined && at.walk === this.#edges.get(b)?.walk;
  }

  closed(edge: number): boolean {
    return this.#closed.has(edge);
  }

  /** The way over the road the edge belongs to; undefined where there are no lights. */
  walkOf(edge: number): EdgeSignal | undefined {
    return this.#edges.get(edge);
  }
}
