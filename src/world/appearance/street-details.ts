import { chunkKey } from '../buildings.ts';
import type { PackBuilding } from '../pack-format.ts';
import { fromFlat } from '../pack-format.ts';
import { centroid } from '../ring.ts';
import type { SignSink } from './archetype-registry.ts';
import type { SignSpec } from './street-profile.ts';
import type { Wall } from './walls.ts';

/**
 * One sign an archetype asked for, `y` the world y of its bottom edge: a board on the wall (`add`), `u` metres along
 * `wall` from its start to the board's centre; or, with `out`, a blade (`addBlade`), `u` to its edge nearest the wall,
 * `out` m from the wall.
 */
export interface SignRequest { wall: Wall; u: number; y: number; width: number; height: number; sign: SignSpec; out?: number }

/** The signs of one building, held back until its details have all built. */
export interface PendingSigns extends SignSink {
  /** Files the signs under the building's chunk; call it once, when the building's details built without error. */
  commit(): void;
}

/**
 * Collects the sign requests of the street-profiled buildings, per 128 m chunk (the chunk of the building's footprint
 * centroid, the one its body is merged into). Task 6 turns each chunk's requests into one mesh.
 * A building's signs are gathered in a PendingSigns (forBuilding) and only count once committed, so a building whose
 * details throw leaves none behind.
 */
export class SignCollector {
  private readonly chunks = new Map<string, SignRequest[]>();
  /** Signs committed so far. */
  count = 0;
  /** Triangles of the details committed so far (all buildings). */
  detailTriangles = 0;

  forBuilding(b: PackBuilding): PendingSigns {
    const key = chunkKey(...centroid(fromFlat(b.footprint)));
    const pending: SignRequest[] = [];
    return {
      add: (wall, opts) => { pending.push({ wall, ...opts }); },
      addBlade: (wall, opts) => { pending.push({ wall, ...opts }); },
      commit: () => {
        if (pending.length === 0) return;
        let list = this.chunks.get(key);
        if (!list) {
          list = [];
          this.chunks.set(key, list);
        }
        list.push(...pending);
        this.count += pending.length;
        pending.length = 0;
      },
    };
  }

  /** The requests of one chunk, which the collector then forgets. */
  take(key: string): SignRequest[] {
    const list = this.chunks.get(key) ?? [];
    this.chunks.delete(key);
    return list;
  }

  /** The requests per chunk key, in the order the buildings were built. */
  byChunk(): Map<string, SignRequest[]> {
    return new Map([...this.chunks].map(([key, list]) => [key, [...list]]));
  }
}
