/**
 * Ground pack format (public/data/world/ground.json), shared by the pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 *
 * The pack cuts the fine ground frame into tiles and each tile into polygons that do not overlap, each of one
 * ground kind (ground-kinds.ts). It is built by `npm run world:ground` from the cached map data alone: nothing in
 * it depends on buildings, so rebuilding the world pack never changes it.
 */
import type { XZ } from './ring.ts';

export const GROUND_PACK_VERSION = 1;

/** Metres per side of a ground tile. The fine frame's side is a whole number of tiles. */
export const GROUND_TILE = 256;

/** Integer centimetres [x0, z0, x1, z1, …]; outer rings have positive signedArea (ring.ts), holes negative; no closing duplicate. */
export type CmRing = number[];

/** Integer centimetres [x0, z0, x1, z1, …] along an open line; a closed one repeats its first point at the end. */
export type CmLine = number[];

export interface GroundTile {
  /** The tile's lowest corner, metres. */
  x: number;
  z: number;
  /** Per polygon: its kind, as an index into GroundPack.kinds. */
  kind: number[];
  /** Per polygon: its outer ring, then its holes. Parallel to `kind`. */
  rings: CmRing[][];
  /**
   * Kerb lines: where road-level ground meets ground on the terrain inside this tile, clipped to the tile.
   * Walking a line from its first point to its last, the HIGH ground is on the side of (−dz, dx): for a segment
   * a → b, the point mid(a, b) + ε·(−(b.z − a.z), b.x − a.x) is on high ground.
   */
  kerbs: CmLine[];
  /** Like `kerbs`, where road-level ground meets the edge of the fine frame: a wall up to the backdrop, no kerb stone. */
  walls: CmLine[];
  /**
   * Lawn edges: where a lawn (grass, garden, pitch) meets paving on the terrain (sidewalk, path*, steps, plaza*,
   * ramp, base, forecourt, court, alley, driveway) inside this tile, clipped to the tile. Same side rule as
   * `kerbs`, with the LAWN on the side of (−dz, dx).
   */
  edges: CmLine[];
  /**
   * Dropped kerbs: points [x0, z0, x1, z1, …] in integer centimetres where ground of a high kind lies at road
   * level. Every vertex at one of these points (of a polygon of a high kind, or of a kerb line) is at terrain −
   * ROAD_DROP; every other vertex of high ground is on the terrain, and the ground slopes between them. Each point
   * is a vertex of a `ramp` polygon and of the kerb line it lies on; a point on a tile's border is listed by both
   * tiles; no polygon has all its vertices here.
   */
  dips: number[];
}

export interface GroundPack {
  version: typeof GROUND_PACK_VERSION;
  /** The fine ground frame, metres; equals the world pack's `ground`. */
  frame: { cx: number; cz: number; halfSize: number };
  tileSize: number;
  /** Kind names; a polygon's kind is an index into this. Equals PACK_GROUND_KINDS when the pack was built. */
  kinds: string[];
  attribution: string[];
  tiles: GroundTile[];
}

/** Metres → integer centimetres. */
export function toCm(points: readonly XZ[]): number[] {
  const out: number[] = [];
  for (const [x, z] of points) out.push(Math.round(x * 100), Math.round(z * 100));
  return out;
}

/** Integer centimetres → metres. */
export function fromCm(flat: readonly number[]): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]! / 100, flat[i + 1]! / 100]);
  return out;
}

export interface GroundPolygon { kind: string; ring: XZ[]; holes: XZ[][] }

/** A tile's polygons in metres, with their kind names. */
export function polygonsOf(pack: GroundPack, tile: GroundTile): GroundPolygon[] {
  return tile.kind.map((k, i) => {
    const rings = tile.rings[i] ?? [];
    return { kind: pack.kinds[k] ?? '', ring: fromCm(rings[0] ?? []), holes: rings.slice(1).map(fromCm) };
  });
}
