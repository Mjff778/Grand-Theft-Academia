/**
 * What of a building people walk on (design doc 5.22): front steps, porches, terraces. The ground index knows nothing of
 * them (WorldQuery.heightAt is the ground and the bridges). They are read off the same solid bodies the player bumps
 * into, so a profile says nothing twice; the player has the physics engine for it, but only round where they stand,
 * and people are about wherever the camera is. No renderer and no engine here.
 */
import { distanceToArea, type MeshSolid, type SolidChunk, type SolidRegistry } from './solids.ts';
import { SpatialGrid } from './spatial-grid.ts';

/**
 * Floors whose lowest corner is higher than this over the ground (m) are roofs: nobody gets up there. The highest
 * terrace people climb to is a lecture hall's, eleven steps up. The walk graph (src/nav/flights.ts) and people's
 * feet (src/npc/footing.ts) go by the same height.
 */
export const LOW_FLOOR = 2.1;
/** Buildings nearer than this (m) are asked for, a little farther than people walk about; farther than that they are let go. */
const ASK = 105, KEEP = 140;
/** Asked for again only once the place has moved this far (m). */
const MOVED = 4;
/** What one can stand on: as steep as the player's walker climbs, 50°. */
const LEVEL = Math.cos((50 * Math.PI) / 180);
/** Squares (m) that floors and blocks of buildings are filed by. */
const CELL = 2, PLACE = 32;

/** A triangle's plane, y = a·x + b·z + c, and its corners on the ground. */
interface Floor { a: number; b: number; c: number; corners: readonly [number, number, number, number, number, number] }

function covers([ax, az, bx, bz, cx, cz]: Floor['corners'], x: number, z: number): boolean {
  const side = (px: number, pz: number, qx: number, qz: number): number => ((qx - px) * (z - pz) - (qz - pz) * (x - px)) / Math.hypot(qx - px, qz - pz);
  const p = side(ax, az, bx, bz), q = side(bx, bz, cx, cz), r = side(cx, cz, ax, az);
  // A hair over the edge counts, so that nobody falls through the seam of two triangles.
  return (p > -1e-3 && q > -1e-3 && r > -1e-3) || (p < 1e-3 && q < 1e-3 && r < 1e-3);
}

export class Floors {
  private readonly solids: SolidRegistry;
  private readonly groundAt: (x: number, z: number) => number;
  /** By chunk id; null while it is on its way. */
  private readonly held = new Map<string, { chunk: SolidChunk; grid: SpatialGrid<Floor> | null }>();
  /** The buildings' chunks among all there are, as of `listed`, and by where they stand. */
  private buildings: readonly SolidChunk[] = [];
  private places = new SpatialGrid<SolidChunk>(PLACE);
  private listed = -1;
  private planned = { revision: -1, x: Infinity, z: Infinity };

  /** `groundAt`: the lowest surface there, under any bridge. */
  constructor(solids: SolidRegistry, groundAt: (x: number, z: number) => number) {
    this.solids = solids;
    this.groundAt = groundAt;
  }

  private list(): readonly SolidChunk[] {
    if (this.listed !== this.solids.revision) {
      this.listed = this.solids.revision;
      this.buildings = [...this.solids.chunks.values()].filter((c) => c.kind === 'building');
      this.places = new SpatialGrid(PLACE);
      for (const c of this.buildings) this.places.add(c, c.area.x0, c.area.z0, c.area.x1, c.area.z1);
    }
    return this.buildings;
  }

  /** Has the buildings round (x, z) read, one after another, the nearest first. Every frame. */
  around(x: number, z: number): void {
    const { revision, chunks } = this.solids;
    if (revision === this.planned.revision && Math.hypot(x - this.planned.x, z - this.planned.z) < MOVED) return;
    for (const [id, { chunk }] of this.held) {
      if (chunks.get(id) !== chunk || distanceToArea(chunk.area, x, z) > KEEP) this.held.delete(id);
    }
    // One is on its way: the next is asked for when it has come.
    if ([...this.held.values()].some((h) => h.grid === null)) return;
    let next: SolidChunk | null = null, nearest = ASK;
    for (const chunk of this.list()) {
      if (this.held.has(chunk.id)) continue;
      const d = distanceToArea(chunk.area, x, z);
      if (d <= nearest) [next, nearest] = [chunk, d];
    }
    if (next) this.ask(next);
    else this.planned = { revision, x, z };
  }

  /** Whether all the buildings that may stand there have been read. */
  known(x: number, z: number): boolean {
    this.list();
    for (const chunk of this.places.at(x, z)) {
      if (distanceToArea(chunk.area, x, z) === 0 && !this.held.get(chunk.id)?.grid) return false;
    }
    return true;
  }

  /** The highest of a building's low floors at a point that is no higher than `top` (world y); -Infinity with none. */
  at(x: number, z: number, top: number): number {
    let best = -Infinity;
    this.list();
    for (const chunk of this.places.at(x, z)) {
      for (const f of this.held.get(chunk.id)?.grid?.at(x, z) ?? []) {
        const y = f.a * x + f.b * z + f.c;
        if (y > best && y <= top && covers(f.corners, x, z)) best = y;
      }
    }
    return best;
  }

  private ask(chunk: SolidChunk): void {
    const entry: { chunk: SolidChunk; grid: SpatialGrid<Floor> | null } = { chunk, grid: null };
    this.held.set(chunk.id, entry);
    Promise.resolve().then(() => chunk.load()).then((solids) => {
      const grid = new SpatialGrid<Floor>(CELL);
      for (const s of solids) if (s.shape === 'mesh') this.file(s, grid);
      entry.grid = grid;
    }).catch((err: unknown) => {
      // It counts as read, with nothing in it: people walk on the ground there.
      console.error(err);
      entry.grid = new SpatialGrid<Floor>(CELL);
    });
  }

  private file({ positions: p, index }: MeshSolid, grid: SpatialGrid<Floor>): void {
    for (let i = 0; i + 2 < index.length; i += 3) {
      const u = index[i]! * 3, v = index[i + 1]! * 3, w = index[i + 2]! * 3;
      const ax = p[u]!, ay = p[u + 1]!, az = p[u + 2]!, bx = p[v]!, by = p[v + 1]!, bz = p[v + 2]!, cx = p[w]!, cy = p[w + 1]!, cz = p[w + 2]!;
      const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az;
      const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      if (ny <= 0 || ny < LEVEL * Math.hypot(nx, ny, nz)) continue;
      if (Math.min(ay, by, cy) > this.groundAt((ax + bx + cx) / 3, (az + bz + cz) / 3) + LOW_FLOOR) continue;
      const a = -nx / ny, b = -nz / ny;
      grid.add({ a, b, c: ay - a * ax - b * az, corners: [ax, az, bx, bz, cx, cz] }, Math.min(ax, bx, cx), Math.min(az, bz, cz), Math.max(ax, bx, cx), Math.max(az, bz, cz));
    }
  }
}
