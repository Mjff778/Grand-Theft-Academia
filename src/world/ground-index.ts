/**
 * Which kind of ground lies at a point of the play area (ground-format.ts) and how high: the ground pack's polygons,
 * filed by the cells of a coarse grid their bounding boxes reach. Plain TypeScript: no three.js.
 */
import { dipSet, dipsInTriangle, liftInTriangle, slopedPolygon, type SlopedPolygon } from './ground-dips.ts';
import type { GroundPack } from './ground-format.ts';
import { groundKindDef, groundLift, PACK_GROUND_KINDS, type GroundKind } from './ground-kinds.ts';

/** Metres per side of a cell of the grid the polygons are filed by. */
const CELL = 32;

/** A polygon of the pack as the index hands it out. */
export interface GroundPolygonRef {
  readonly kind: GroundKind;
  /** Its number, counted through the pack's tiles and each tile's polygons in stored order (every stored polygon counts). */
  readonly id: number;
}

interface IndexedPolygon extends GroundPolygonRef {
  minX: number; minZ: number; maxX: number; maxZ: number;
  /**
   * The edges of its rings [ax, az, bx, bz, …], metres, filed by the bands of equal height its box is cut into: a ray
   * along x at some z meets only edges of that z's band.
   */
  bands: Float64Array[];
  /** Where the polygon has dip points (ground-dips.ts). */
  slope?: Slope;
}

/** The part of a polygon with dip points that is not on the terrain. */
interface Slope {
  polygon: SlopedPolygon;
  /** The triangles that have a dip among their corners: the rest of the polygon lies flat on the terrain. */
  dipping: number[];
  /** The box round those triangles. */
  minX: number; minZ: number; maxX: number; maxZ: number;
}

/** A polygon gets about one band for this many of its corners, up to MAX_BANDS: street and lawn outlines have hundreds. */
const BAND_CORNERS = 6, MAX_BANDS = 256;

/** The edges of `rings` (metre pairs) by band, for a polygon from minZ to maxZ. */
function bandsOf(rings: readonly (readonly number[])[], minZ: number, maxZ: number): Float64Array[] {
  const corners = rings.reduce((n, r) => n + r.length / 2, 0);
  const count = Math.min(MAX_BANDS, Math.max(1, Math.floor(corners / BAND_CORNERS)));
  const bands: number[][] = Array.from({ length: count }, () => []);
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i]!, zi = r[i + 1]!, xj = r[j]!, zj = r[j + 1]!;
      // An edge along x meets no ray along x.
      if (zi === zj) continue;
      for (let b = bandAt(Math.min(zi, zj), minZ, maxZ, count); b <= bandAt(Math.max(zi, zj), minZ, maxZ, count); b++) bands[b]!.push(xi, zi, xj, zj);
    }
  }
  return bands.map((b) => Float64Array.from(b));
}

const bandAt = (z: number, minZ: number, maxZ: number, count: number): number =>
  Math.min(count - 1, Math.max(0, Math.floor(((z - minZ) / (maxZ - minZ)) * count)));

/** Even-odd crossing test of (x, z) against a polygon's edges, its holes' included. */
function inBands(x: number, z: number, p: IndexedPolygon): boolean {
  const edges = p.bands[bandAt(z, p.minZ, p.maxZ, p.bands.length)]!;
  let inside = false;
  for (let i = 0; i < edges.length; i += 4) {
    const xi = edges[i]!, zi = edges[i + 1]!, xj = edges[i + 2]!, zj = edges[i + 3]!;
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export class GroundIndex {
  private readonly cells = new Map<number, IndexedPolygon[]>();
  /** The slopes down to dropped kerbs, filed by the cells their boxes reach. */
  private readonly slopes = new Map<number, Slope[]>();
  private readonly minX: number;
  private readonly minZ: number;
  private readonly size: number;
  /** Cells per side. */
  private readonly n: number;

  constructor(pack: GroundPack) {
    const { cx, cz, halfSize } = pack.frame;
    this.minX = cx - halfSize;
    this.minZ = cz - halfSize;
    this.size = 2 * halfSize;
    this.n = Math.ceil(this.size / CELL);
    const known = new Set<string>(PACK_GROUND_KINDS);
    let polygonId = 0;
    for (const tile of pack.tiles) {
      const dips = dipSet(tile.dips);
      tile.kind.forEach((k, i) => {
        const id = polygonId++;
        const name = pack.kinds[k];
        const rings = tile.rings[i];
        if (name === undefined || !known.has(name) || !rings || !rings[0] || rings[0].length < 6) return;
        const flat = rings.map((r) => r.map((v) => v / 100));
        const outer = flat[0]!;
        let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
        for (let j = 0; j < outer.length; j += 2) {
          minX = Math.min(minX, outer[j]!); maxX = Math.max(maxX, outer[j]!);
          minZ = Math.min(minZ, outer[j + 1]!); maxZ = Math.max(maxZ, outer[j + 1]!);
        }
        const polygon: IndexedPolygon = { kind: name as GroundKind, id, minX, minZ, maxX, maxZ, bands: bandsOf(flat, minZ, maxZ) };
        // Only ground on the terrain comes down to a dropped kerb; road-level ground is there already.
        const sloped = groundKindDef(polygon.kind).level === 'high' ? slopedPolygon(rings, dips) : null;
        if (sloped) {
          const slope: Slope = { polygon: sloped, dipping: [], minX: Infinity, minZ: Infinity, maxX: -Infinity, maxZ: -Infinity };
          for (let t = 0; t < sloped.triangles.length / 3; t++) {
            if (!dipsInTriangle(sloped, t)) continue;
            slope.dipping.push(t);
            for (let c = 0; c < 3; c++) {
              const point = sloped.triangles[t * 3 + c]!;
              slope.minX = Math.min(slope.minX, sloped.x[point]!); slope.maxX = Math.max(slope.maxX, sloped.x[point]!);
              slope.minZ = Math.min(slope.minZ, sloped.z[point]!); slope.maxZ = Math.max(slope.maxZ, sloped.z[point]!);
            }
          }
          polygon.slope = slope;
          this.file(this.slopes, slope);
        }
        this.file(this.cells, polygon);
      });
    }
  }

  /** Adds `item` to every cell its box reaches. */
  private file<T extends { minX: number; minZ: number; maxX: number; maxZ: number }>(cells: Map<number, T[]>, item: T): void {
    const [i0, j0] = this.cellOf(item.minX, item.minZ);
    const [i1, j1] = this.cellOf(item.maxX, item.maxZ);
    for (let cj = j0; cj <= j1; cj++) {
      for (let ci = i0; ci <= i1; ci++) {
        const key = cj * this.n + ci;
        const list = cells.get(key);
        if (list) list.push(item);
        else cells.set(key, [item]);
      }
    }
  }

  private cellOf(x: number, z: number): [number, number] {
    const clamp = (v: number) => Math.min(this.n - 1, Math.max(0, Math.floor(v / CELL)));
    return [clamp(x - this.minX), clamp(z - this.minZ)];
  }

  private inFrame(x: number, z: number): boolean {
    return x >= this.minX && x <= this.minX + this.size && z >= this.minZ && z <= this.minZ + this.size;
  }

  /** The polygon (x, z) lies in. */
  private polygonAt(x: number, z: number): IndexedPolygon | null {
    if (!this.inFrame(x, z)) return null;
    const [i, j] = this.cellOf(x, z);
    for (const p of this.cells.get(j * this.n + i) ?? []) {
      if (x < p.minX || x > p.maxX || z < p.minZ || z > p.maxZ) continue;
      if (inBands(x, z, p)) return p;
    }
    return null;
  }

  /** The polygon at (x, z); null where `kindAt` is. */
  at(x: number, z: number): GroundPolygonRef | null {
    return this.polygonAt(x, z);
  }

  /** The kind of ground at (x, z); null outside the frame and where no polygon lies (the holes left at deck ends). */
  kindAt(x: number, z: number): GroundKind | null {
    return this.polygonAt(x, z)?.kind ?? null;
  }

  /** True inside the frame where no polygon lies: the holes left at deck ends, where no ground is drawn. */
  holeAt(x: number, z: number): boolean {
    return this.inFrame(x, z) && this.polygonAt(x, z) === null;
  }

  /**
   * Metres above the terrain the ground at (x, z) lies: −ROAD_DROP on road-level kinds, else 0 (also off the ground),
   * and in between where ground on the terrain slopes down to a dropped kerb.
   */
  liftAt(x: number, z: number): number {
    const p = this.polygonAt(x, z);
    if (p === null) return 0;
    return p.slope ? slopeAt(p.slope, x, z) ?? 0 : groundLift(p.kind);
  }

  /**
   * How far a dropped kerb takes ground on the terrain down at (x, z), metres: negative on the slopes to a dip, 0
   * everywhere else, road-level ground included.
   */
  dipAt(x: number, z: number): number {
    if (this.slopes.size === 0 || !this.inFrame(x, z)) return 0;
    const [i, j] = this.cellOf(x, z);
    // Polygons do not overlap, so a triangle that holds the point is its polygon's.
    for (const slope of this.slopes.get(j * this.n + i) ?? []) {
      const lift = slopeAt(slope, x, z);
      if (lift !== null) return lift;
    }
    return 0;
  }

  /**
   * Every surface stacked at (x, z): the ground, `terrain` being the terrain's height there, then `decks`, the tops
   * of the decks over the point. In the holes the pack leaves under a deck's ends no ground is drawn and the deck's
   * road is all there is, so there the ground is left out.
   */
  levelsAt(terrain: number, x: number, z: number, decks: readonly number[]): number[] {
    if (decks.length > 0 && this.holeAt(x, z)) return [...decks];
    return [terrain + this.liftAt(x, z), ...decks];
  }
}

/** The lift at (x, z) read off the sloping triangle that holds it; null when none does: the polygon is flat there. */
function slopeAt(slope: Slope, x: number, z: number): number | null {
  if (x < slope.minX || x > slope.maxX || z < slope.minZ || z > slope.maxZ) return null;
  for (const t of slope.dipping) {
    const lift = liftInTriangle(slope.polygon, t, x, z);
    if (lift !== null) return lift;
  }
  return null;
}
