/**
 * What stands wholly behind buildings (design doc 5.16.7). In a street most of the city does: the graphics card would work
 * out every corner of it and then draw nothing of it, and how much of it there is swings with every turn of the camera.
 *
 * From the camera lines go out to all sides over the solid buildings (solid-heights.ts). Along each the horizon rises
 * with what stands in the way, and what is lower than it farther on is hidden. The least height that shows is kept for
 * each tile of the ground. All sides at once: turning asks for nothing new, and only when the camera has moved a little
 * are the lines cast again, some each frame. Never later than that: a map holds as far as the solids were shrunk, so
 * nothing comes round a corner a moment late.
 * Pure: no three, no DOM.
 */
import { insidePart, SHRINK, SOLID_CELL, solidHeights, type SolidPart } from './solid-heights.ts';
import { SpatialGrid } from './spatial-grid.ts';

export const SIGHT = {
  /**
   * Lines all round, each looked along every SOLID_CELL metres out to `range`: there a line and the next leave no point
   * farther than SHRINK.across from a look.
   */
  rays: 4096, range: 2200,
  /** Side of a tile, metres. */
  tile: 8,
  /** The camera has moved this share of what the map in use allows: the next one is begun, and done within so many frames. */
  early: 0.25, frames: 8,
  /**
   * Nothing is hidden while the camera flies faster than this (m/s): from high up little is, and the lines would take
   * half the frame. The one behind the player may swing round them as fast at a flick of the mouse, but down in the street.
   */
  fast: 25,
  /** The lens is taken to be inside a wall it is nearer to than this (m): it may cut it open (camera/third-person.ts, FOLLOW.room). */
  lens: 0.3,
} as const;

/** Things are asked about by the tiles they stand in: three numbers a tile, its place in tiles east and south of the origin and how high they reach in it. */
export type TileTops = Float32Array;

/**
 * The tiles triangles reach into, widened by SHRINK.across, and how high in each. `positions` has three numbers a vertex.
 */
export function tileTops(positions: ArrayLike<number>, index: ArrayLike<number>): TileTops {
  const { tile } = SIGHT, wide = SHRINK.across;
  const from = (least: number): number => Math.floor((least - wide) / tile), to = (most: number): number => Math.floor((most + wide) / tile);
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (let k = 0; k < index.length; k++) {
    const v = index[k]! * 3, x = positions[v]!, z = positions[v + 2]!;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  if (!(x1 >= x0) || index.length < 3) return new Float32Array(0);
  const i0 = from(x0), j0 = from(z0), nx = to(x1) - i0 + 1, tops = new Float32Array(nx * (to(z1) - j0 + 1)).fill(-Infinity);
  let count = 0;
  for (let t = 0; t + 2 < index.length; t += 3) {
    const a = index[t]! * 3, b = index[t + 1]! * 3, c = index[t + 2]! * 3;
    const xa = positions[a]!, xb = positions[b]!, xc = positions[c]!, za = positions[a + 2]!, zb = positions[b + 2]!, zc = positions[c + 2]!;
    const top = Math.max(positions[a + 1]!, positions[b + 1]!, positions[c + 1]!);
    const lastI = to(Math.max(xa, xb, xc)) - i0, lastJ = to(Math.max(za, zb, zc)) - j0, firstI = from(Math.min(xa, xb, xc)) - i0;
    for (let j = from(Math.min(za, zb, zc)) - j0; j <= lastJ; j++) {
      for (let i = firstI; i <= lastI; i++) {
        const at = j * nx + i, was = tops[at]!;
        if (was >= top) continue;
        if (was === -Infinity) count++;
        tops[at] = top;
      }
    }
  }
  const out = new Float32Array(count * 3);
  let at = 0;
  tops.forEach((top, k) => {
    if (top === -Infinity) return;
    out[at++] = i0 + (k % nx);
    out[at++] = j0 + Math.floor(k / nx);
    out[at++] = top;
  });
  return out;
}

interface Place { x: number; y: number; z: number }

/** A map: from where it was taken, and the height up to which nothing shows, for each tile and, where lines leapt over it, for each coarse cell. */
interface Look { at: Place; below: Float32Array; leapt: Float32Array }

/** Cells a side of a tile, and of a coarse cell, by which a line leaps over what lies under the horizon: as powers of two. */
const TILE = Math.log2(SIGHT.tile / SOLID_CELL), COARSE = TILE + 2;
/** Roofs and what stands on them reach about this much higher than the solids (m): a line leaps over a coarse cell only if that lies under the horizon too. */
const ROOFS = 8;
/** The map reaches this many coarse cells beyond the solids, for what sticks out of them. */
const MARGIN = 4;
/** The horizon's slope before anything stands in the way: straight down. */
const DOWN = -1e6;

export class SightMap {
  /** The map's least corner, metres, and how many coarse cells, tiles and cells it has east (and south). */
  private readonly x0: number;
  private readonly z0: number;
  private readonly wide: { coarse: number; tiles: number; cells: number };
  private readonly deep: { coarse: number; tiles: number; cells: number };
  /** For each cell the height up to which it is solid. */
  private readonly solid: Float32Array;
  /** For each coarse cell how high the solids reach in it, with their roofs. */
  private readonly ceilings: Float32Array;
  private readonly parts = new SpatialGrid<SolidPart>(32);
  private now: Look;
  /** The map being made, and the line to go on with; null while the one in use will do. */
  private coming: { look: Look; ray: number } | null = null;
  private spare: Look;
  /** Where the eye was the frame before. */
  private last: Place = { x: NaN, y: NaN, z: NaN };
  /** Nothing can be said to be hidden: the eye is in a wall or off the map, or farther than allowed from where the map was taken. */
  private blind = true;
  private count = 0;

  constructor(parts: readonly SolidPart[]) {
    for (const part of parts) {
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (const [x, z] of part.ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      this.parts.add(part, x0 - SIGHT.lens, z0 - SIGHT.lens, x1 + SIGHT.lens, z1 + SIGHT.lens);
    }
    const from = solidHeights(parts), side = SOLID_CELL << COARSE;
    this.x0 = (Math.floor(from.x0 / side) - MARGIN) * side;
    this.z0 = (Math.floor(from.z0 / side) - MARGIN) * side;
    const span = (least: number, cells: number, start: number): { coarse: number; tiles: number; cells: number } => {
      const coarse = Math.ceil((least + cells * SOLID_CELL - start) / side) + MARGIN;
      return { coarse, tiles: coarse << (COARSE - TILE), cells: coarse << COARSE };
    };
    const wide = this.wide = span(from.x0, from.nx, this.x0), deep = this.deep = span(from.z0, from.nz, this.z0);
    this.solid = new Float32Array(wide.cells * deep.cells).fill(-Infinity);
    this.ceilings = new Float32Array(wide.coarse * deep.coarse).fill(-Infinity);
    const di = (from.x0 - this.x0) / SOLID_CELL, dj = (from.z0 - this.z0) / SOLID_CELL;
    for (let j = 0; j < from.nz; j++) {
      const row = from.heights.subarray(j * from.nx, (j + 1) * from.nx);
      this.solid.set(row, (j + dj) * wide.cells + di);
      for (let i = 0; i < from.nx; i++) {
        const at = ((j + dj) >> COARSE) * wide.coarse + ((i + di) >> COARSE);
        this.ceilings[at] = Math.max(this.ceilings[at]!, row[i]! + ROOFS);
      }
    }
    const empty = (): Look => ({ at: this.last, below: new Float32Array(wide.tiles * deep.tiles), leapt: new Float32Array(wide.coarse * deep.coarse) });
    this.now = empty();
    this.spare = empty();
  }

  /** Grows by one whenever hides() may answer differently. */
  get looks(): number {
    return this.count;
  }

  /** The place of a tile (counted from the origin) on the map; -1 off it. */
  private tileAt(i: number, j: number): number {
    const ti = i - this.x0 / SIGHT.tile, tj = j - this.z0 / SIGHT.tile;
    return ti < 0 || tj < 0 || ti >= this.wide.tiles || tj >= this.deep.tiles ? -1 : tj * this.wide.tiles + ti;
  }

  /** Every frame, before hides(): the eye is here now, `dt` seconds after the last time; `flying` when it is not a person's. */
  follow(x: number, y: number, z: number, dt: number, flying = true): void {
    const eye: Place = { x, y, z }, { last } = this;
    this.last = eye;
    // Not a number in the first frame.
    const lost = this.cannotTell(eye), moved = away(last, eye), fast = flying && Math.hypot(x - last.x, y - last.y, z - last.z) > SIGHT.fast * dt;
    if (lost || fast || (this.coming && away(this.coming.look.at, eye) > 1)) this.coming = null;
    if (!lost && !fast) {
      if (!this.coming && !(away(this.now.at, eye) <= SIGHT.early)) this.begin(eye);
      // The faster the eye moves, the more lines a frame, so that the next map is there before this one no longer holds.
      if (this.coming) this.cast(Math.ceil(SIGHT.rays * Math.max(1 / SIGHT.frames, 2 * (moved || 0))));
    }
    const blind = lost || !(away(this.now.at, eye) <= 1);
    if (blind === this.blind) return;
    this.blind = blind;
    this.count++;
  }

  /** Whether nothing shows of what stands in these tiles up to these heights. */
  hides(tops: TileTops): boolean {
    if (this.blind || tops.length === 0) return false;
    const { below, leapt } = this.now, up = COARSE - TILE, { tiles, coarse } = this.wide;
    for (let k = 0; k < tops.length; k += 3) {
      const tile = this.tileAt(tops[k]!, tops[k + 1]!);
      if (tile < 0 || below[tile]! < tops[k + 2]!) return false;
      if (leapt[(Math.floor(tile / tiles) >> up) * coarse + ((tile % tiles) >> up)]! < tops[k + 2]!) return false;
    }
    return true;
  }

  /** From inside a building its walls hide nothing: only their outer sides are drawn. */
  private cannotTell({ x, y, z }: Place): boolean {
    const r = SIGHT.lens, i = (x - this.x0) / SOLID_CELL, j = (z - this.z0) / SOLID_CELL;
    if (!(i >= 0 && j >= 0 && i < this.wide.cells && j < this.deep.cells)) return true;
    return this.parts.at(x, z).some((p) => insidePart(p, x, y, z) || insidePart(p, x + r, y, z) || insidePart(p, x - r, y, z) || insidePart(p, x, y, z + r) || insidePart(p, x, y, z - r));
  }

  private begin(at: Place): void {
    const { below, leapt } = this.spare, { tile, range } = SIGHT, reach = (range - tile) ** 2;
    // Hidden, until a line reaches it that sees over what stands before it. Beyond the lines' range everything counts as seen.
    for (let j = 0, n = 0; j < this.deep.tiles; j++) {
      const dz = this.z0 + (j + 0.5) * tile - at.z;
      for (let i = 0; i < this.wide.tiles; i++, n++) {
        const dx = this.x0 + (i + 0.5) * tile - at.x;
        below[n] = dx * dx + dz * dz > reach ? -Infinity : Infinity;
      }
    }
    below[this.tileAt(Math.floor(at.x / tile), Math.floor(at.z / tile))] = -Infinity;
    leapt.fill(Infinity);
    this.coming = { look: { at, below, leapt }, ray: 0 };
  }

  /** Casts the next `lines` lines of the map being made; with the last it comes into use. */
  private cast(lines: number): void {
    const coming = this.coming!, last = Math.min(SIGHT.rays, coming.ray + lines);
    for (; coming.ray < last; coming.ray++) this.line(coming.look, ((coming.ray + 0.5) / SIGHT.rays) * 2 * Math.PI);
    if (last < SIGHT.rays) return;
    this.spare = this.now;
    this.now = coming.look;
    this.coming = null;
    this.count++;
  }

  /** One line, in steps of a cell. */
  private line({ at, below, leapt }: Look, angle: number): void {
    const { solid, ceilings } = this, across = this.wide.cells, tiles = this.wide.tiles, coarse = this.wide.coarse;
    const du = Math.cos(angle), dv = Math.sin(angle), u = (at.x - this.x0) / SOLID_CELL, v = (at.z - this.z0) / SOLID_CELL, { y } = at;
    /** The last step on the map. */
    const last = Math.min(SIGHT.range / SOLID_CELL, Math.ceil(Math.min(leaves(u, du, 0, across), leaves(v, dv, 0, this.deep.cells))) - 1);
    /** The horizon as a slope: metres up for each step. */
    let slope = DOWN, inside = -1;
    for (let n = 1; n <= last;) {
      const i = (u + du * n) | 0, j = (v + dv * n) | 0, cell = (j >> COARSE) * coarse + (i >> COARSE);
      if (cell !== inside) {
        inside = cell;
        // No building in this coarse cell reaches up to the horizon, so none raises it: on to the next.
        const out = Math.min(leaves(u, du, (i >> COARSE) << COARSE, 1 << COARSE), leaves(v, dv, (j >> COARSE) << COARSE, 1 << COARSE));
        const least = y + slope * (slope > 0 ? n : out);
        if (ceilings[cell]! <= least) {
          if (least < leapt[cell]!) leapt[cell] = least;
          n = Math.max(n + 1, Math.ceil(out));
          continue;
        }
      }
      const horizon = y + slope * n, tile = (j >> TILE) * tiles + (i >> TILE), top = solid[j * across + i]!;
      if (horizon < below[tile]!) below[tile] = horizon;
      if (top > horizon) slope = (top - y) / n;
      n++;
    }
  }
}

/** Along a line from `from`, `by` a step, after how many steps it leaves the span of `wide` that begins at `start`. */
function leaves(from: number, by: number, start: number, wide: number): number {
  return by === 0 ? Infinity : ((by > 0 ? start + wide : start) - from) / by;
}

/** How far `b` is from `a`, as a share of what a map allows, which is what the solids were shrunk by. */
function away(a: Place, b: Place): number {
  return Math.max(Math.abs(a.x - b.x) / SHRINK.across, Math.abs(a.z - b.z) / SHRINK.across, Math.abs(a.y - b.y) / SHRINK.down);
}
