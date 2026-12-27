/** Which chunks of solids are kept round the player (design doc 5.22.2). Pure: the collision world does what it says. */
import { distanceToArea, type SolidChunk } from '../world/api.ts';

/** Chunks nearer than this (m) are put up: some ten seconds of running ahead. */
export const LOAD_RANGE = 48;
/** Chunks farther than this (m) are taken down again. */
export const KEEP_RANGE = 80;
/** Whoever stands somewhere needs everything this near (m) to be solid. */
export const SETTLED_RANGE = 8;

/** What is to be put up, the nearest first, and what is to be taken down: chunks too far off or no longer there. */
export function planChunks(chunks: ReadonlyMap<string, SolidChunk>, held: Iterable<string>, has: (id: string) => boolean, x: number, z: number): { load: SolidChunk[]; drop: string[] } {
  const near: { chunk: SolidChunk; distance: number }[] = [];
  for (const chunk of chunks.values()) {
    if (has(chunk.id)) continue;
    const distance = distanceToArea(chunk.area, x, z);
    if (distance <= LOAD_RANGE) near.push({ chunk, distance });
  }
  const drop: string[] = [];
  for (const id of held) {
    const chunk = chunks.get(id);
    if (!chunk || distanceToArea(chunk.area, x, z) > KEEP_RANGE) drop.push(id);
  }
  return { load: near.sort((a, b) => a.distance - b.distance).map((n) => n.chunk), drop };
}
