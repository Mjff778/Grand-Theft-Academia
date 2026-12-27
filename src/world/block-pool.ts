/**
 * The main thread's end of the workers that build blocks of buildings (block-worker.ts). The start's jobs are dealt out
 * all at once, as the main thread is busy with the rest of the world meanwhile; after it each worker gets one block at a
 * time, so that what is asked for next can follow the camera.
 */
import type { LoadedProfile } from './appearance/profiles.ts';
import type { BlockProblems, BuiltBlock } from './block-build.ts';
import { renumberGrids } from './block-geometry.ts';
import type { BlockJob, BlockReply, BlockRequest, PackFiles } from './block-worker.ts';
import type { FacadeGridTable } from './facade-grid.ts';
import type { PackBuilding } from './pack-format.ts';

/** Just the part of a Worker the pool uses, so tests can pass their own. */
export interface WorkerLike {
  postMessage(request: BlockRequest): void;
  onmessage: ((event: MessageEvent<BlockReply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
}

/** A full body takes about three times as long to build as the simplified one. */
const FULL_WEIGHT = 3;

/**
 * About how long a block takes to build, in no unit: most of it goes into the buildings with a profile, by their roof
 * parts and facade rules. Dealt by this, the slowest of three workers finishes within a tenth of the best possible.
 */
export function blockWeight(buildings: readonly PackBuilding[], profiles: ReadonlyMap<string, LoadedProfile>): number {
  let weight = 0;
  for (const b of buildings) {
    weight += 1 + b.parts.length / 5;
    const profile = profiles.get(b.id)?.profile as { roofParts?: unknown; facades?: unknown } | undefined;
    if (!profile) continue;
    weight += 5 + (Array.isArray(profile.roofParts) ? 3 * profile.roofParts.length : 0) + (Array.isArray(profile.facades) ? 2 * profile.facades.length : 0);
  }
  return weight;
}

/**
 * Deals the jobs over `workers` workers: the heaviest first, each to whoever has least to do. What the start waits for
 * (`first`) is dealt before the `rest`, and each worker does it first.
 */
export function dealJobs(first: readonly BlockJob[], rest: readonly BlockJob[], workers: number, weightOf: (key: string) => number): BlockJob[][] {
  const hands = Array.from({ length: workers }, () => ({ jobs: [] as BlockJob[], weight: 0 }));
  const weigh = ({ key, body }: BlockJob): number => weightOf(key) * (body === 'full' ? FULL_WEIGHT : 1);
  for (const jobs of [first, rest]) {
    for (const job of [...jobs].sort((a, b) => weigh(b) - weigh(a))) {
      const hand = hands.reduce((least, h) => (h.weight < least.weight ? h : least));
      hand.jobs.push(job);
      hand.weight += weigh(job);
    }
  }
  return hands.map((h) => h.jobs);
}

/** How many workers: the main thread and the browser's own work keep two cores; more than three hardly open the game sooner. */
export function workerCount(cores: number | undefined): number {
  return Math.max(1, Math.min(3, (cores ?? 4) - 2));
}

/**
 * Workers that start one after another, each once the one before has answered its first message; what a worker is sent
 * before its turn is kept for it. For the dev server, where every worker fetches each profile as a file of its own:
 * all at once that is thousands of requests, and the browser refuses those over its limit, which stops the worker.
 */
export function workersInTurn(count: number, start: () => WorkerLike): WorkerLike[] {
  const begin: (() => void)[] = [];
  const workers = Array.from({ length: count }, (_, i): WorkerLike => {
    const kept: BlockRequest[] = [];
    let real: WorkerLike | null = null;
    const worker: WorkerLike = {
      onmessage: null,
      onerror: null,
      postMessage(request) {
        if (real) real.postMessage(request);
        else kept.push(request);
      },
    };
    begin.push(() => {
      const started = start();
      real = started;
      let answered = false;
      started.onmessage = (event) => {
        if (!answered) {
          answered = true;
          begin[i + 1]?.();
        }
        worker.onmessage?.(event);
      };
      started.onerror = (event) => worker.onerror?.(event);
      for (const request of kept.splice(0)) started.postMessage(request);
    });
    return worker;
  });
  begin[0]?.();
  return workers;
}

const jobKey = ({ key, body }: BlockJob): string => `${body} ${key}`;

interface Hand { worker: WorkerLike; /** Requests it has been given and not answered. */ owed: number; /** The game's grid id for each of its own. */ grids: number[] }

export class BlockPool {
  /**
   * Resolves once every worker has answered a first message (or one has failed: start then says so). The browser needs
   * the main thread to start a worker, and keeps what is sent to it until it runs: a main thread that goes to work
   * before the answer keeps the workers waiting until it is done.
   */
  readonly ready: Promise<void>;
  /** Hears of every block built, its window grid ids already the game's own. */
  onBuilt: (block: BuiltBlock) => void = () => {};
  /** Hears what a check found. */
  onChecked: (problems: BlockProblems) => void = () => {};
  /** Hears of a block that could not be built, after the start. */
  onFailed: (job: BlockJob, message: string) => void = () => {};
  private readonly hands: Hand[];
  private readonly grids: FacadeGridTable;
  private awaited = new Set<string>();
  private started: { resolve(): void; reject(err: Error): void } | null = null;
  private broken: Error | null = null;
  private starting: number;
  private allRun: () => void = () => {};

  constructor(workers: readonly WorkerLike[], grids: FacadeGridTable) {
    this.grids = grids;
    this.hands = workers.map((worker) => ({ worker, owed: 0, grids: [] }));
    this.starting = workers.length;
    this.ready = new Promise((resolve) => { this.allRun = resolve; });
    for (const hand of this.hands) {
      hand.worker.onmessage = ({ data }) => this.hear(hand, data);
      hand.worker.onerror = (event) => this.fail(new Error(`a worker that builds the buildings stopped: ${event.message || 'its script could not be loaded'}`));
      hand.worker.postMessage({ type: 'hello' });
    }
  }

  /** Workers with nothing to do. */
  get idle(): number {
    return this.broken ? 0 : this.hands.filter((h) => h.owed === 0).length;
  }

  /** Hands every worker the pack and its jobs. Resolves when all of `first` is built; rejects when a worker fails before that. */
  start(baseUrl: string, files: PackFiles, first: readonly BlockJob[], rest: readonly BlockJob[], weightOf: (key: string) => number): Promise<void> {
    this.awaited = new Set(first.map(jobKey));
    const done = new Promise<void>((resolve, reject) => { this.started = { resolve, reject }; });
    if (this.broken) this.started?.reject(this.broken);
    dealJobs(first, rest, this.hands.length, weightOf).forEach((jobs, i) => {
      const hand = this.hands[i]!;
      hand.owed += jobs.length;
      hand.worker.postMessage({ type: 'start', baseUrl, files, jobs });
    });
    if (this.awaited.size === 0) this.started?.resolve();
    return done;
  }

  /** Asks for one more block. */
  build(job: BlockJob): void {
    if (this.broken) {
      this.onFailed(job, this.broken.message);
      return;
    }
    this.give({ type: 'build', job });
  }

  /** Has the profiles and street entries of the pack's buildings `from` up to `to` looked through for mistakes. */
  check(from: number, to: number): void {
    this.give({ type: 'check', from, to });
  }

  /** To whoever has least to do. */
  private give(request: BlockRequest): void {
    const hand = this.hands.reduce((least, h) => (h.owed < least.owed ? h : least));
    hand.owed++;
    hand.worker.postMessage(request);
  }

  private hear(hand: Hand, reply: BlockReply): void {
    switch (reply.type) {
      case 'ready':
        if (--this.starting === 0) this.allRun();
        return;
      case 'built': {
        hand.owed--;
        const { block } = reply;
        block.grids.forEach((grid, i) => { hand.grids[block.gridsFrom + i] = this.grids.idOf(grid, 'blank'); });
        renumberGrids(block.geometry, hand.grids);
        this.onBuilt(block);
        this.awaited.delete(jobKey(block));
        if (this.awaited.size === 0) this.started?.resolve();
        return;
      }
      case 'checked':
        hand.owed--;
        this.onChecked(reply.problems);
        return;
      case 'failed': {
        const { job, message } = reply;
        if (job) hand.owed--;
        if (!job || this.awaited.has(jobKey(job))) this.fail(new Error(`the buildings could not be built${job ? ` (${jobKey(job)})` : ''}: ${message}`));
        else this.onFailed(job, message);
      }
    }
  }

  /** A worker is gone: the start fails; later, what is drawn stays and no more blocks are asked for. */
  private fail(err: Error): void {
    this.broken ??= err;
    this.allRun();
    if (this.awaited.size > 0) this.started?.reject(err);
    else console.error(err);
  }
}
