/**
 * The worker that builds blocks of buildings (design doc 5.16.7; block-pool.ts holds the other end). It reads the world
 * pack itself, from the files' bytes, and knows the profiles and street entries as the game does.
 */
import { loadProfiles } from './appearance/profiles.ts';
import { loadStreetEntries } from './appearance/street-profiles.ts';
import { BlockBuilder, type BlockBody, type BlockProblems, type BuiltBlock } from './block-build.ts';
import { buffersOf } from './block-geometry.ts';
import { loadWorldPack } from './pack.ts';

export interface BlockJob { key: string; body: BlockBody }

/** The world pack's files as they were fetched, by address. */
export type PackFiles = ReadonlyMap<string, ArrayBuffer>;

/** What the main thread asks for. `start` comes once, before any work; its jobs are done in order. */
export type BlockRequest =
  | { type: 'hello' }
  | { type: 'start'; baseUrl: string; files: PackFiles; jobs: BlockJob[] }
  | { type: 'build'; job: BlockJob }
  /** Looks for mistakes in the profiles and street entries of the pack's buildings `from` up to `to`. */
  | { type: 'check'; from: number; to: number };

export type BlockReply =
  /** The answer to `hello`: from now on it hears what it is sent, whatever the main thread is busy with. */
  | { type: 'ready' }
  | { type: 'built'; block: BuiltBlock }
  | { type: 'checked'; problems: BlockProblems }
  /** The request could not be done; `job` is the block that could not be built, if it was one. */
  | { type: 'failed'; message: string; job?: BlockJob };

// The DOM typings take `self` for a window; here it is the worker's own scope.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<BlockRequest>) => void) | null;
  postMessage(reply: BlockReply, transfer?: Transferable[]): void;
};

let builder: BlockBuilder | null = null;

function build(job: BlockJob): void {
  try {
    if (!builder) throw new Error('the worker has not been started');
    const block = builder.build(job.key, job.body);
    scope.postMessage({ type: 'built', block }, buffersOf(block.geometry));
  } catch (err) {
    scope.postMessage({ type: 'failed', message: err instanceof Error ? err.message : String(err), job });
  }
}

async function answer(request: BlockRequest): Promise<void> {
  switch (request.type) {
    case 'hello':
      scope.postMessage({ type: 'ready' });
      return;
    case 'start': {
      const { baseUrl, files, jobs } = request;
      const { pack, heightmap } = await loadWorldPack(baseUrl, (url) => Promise.resolve(new Response(files.get(url) ?? null, { status: files.has(url) ? 200 : 404 })));
      builder = new BlockBuilder(pack.buildings, (x, z) => heightmap.heightAt(x, z), loadProfiles(), loadStreetEntries());
      for (const job of jobs) build(job);
      return;
    }
    case 'build':
      build(request.job);
      return;
    case 'check':
      if (builder) scope.postMessage({ type: 'checked', problems: builder.check(request.from, request.to) });
  }
}

/** One request at a time, in the order they came: reading the pack takes a moment. */
let last: Promise<void> = Promise.resolve();
scope.onmessage = ({ data }) => {
  last = last.then(() => answer(data)).catch((err: unknown) => {
    scope.postMessage({ type: 'failed', message: err instanceof Error ? err.message : String(err) });
  });
};
