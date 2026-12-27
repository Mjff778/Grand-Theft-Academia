/**
 * The play area's ground as geometry (design doc 5.19): per tile of the ground pack, one mesh at road level (LOW:
 * road, lane, parking, water, ROAD_DROP below the terrain) and one on the terrain (HIGH: every other kind). Kerbs,
 * kind 'kerb', are meshes of their own per streetscape tile (tiles.ts), so they can be hidden with distance: a wall
 * on every kerb line from below road level up to a stone that slopes back down to the terrain on the high side;
 * walls where road-level ground meets the edge of the frame; and walls under building footprints where their
 * outside lies at road level, so no facade hangs over a slit.
 *
 * Every polygon has vertices of its own (the `ground` attribute is constant per polygon, read as a flat varying);
 * positions are in world coordinates, so tiles meet without cracks. Where the terrain under a triangle is not level
 * (round the bridge) the triangle is cut along the terrain's own triangles and laid on them.
 *
 * At a dropped kerb (the pack's dip points, ground-dips.ts) the high ground's vertices lie at road level: a polygon
 * that has such points is cut into the triangles ground-dips.ts gives, which slope between them and its other
 * points, and the kerb's wall and stone follow point by point, down to a lip of KERB_STONE_LIFT along the dip.
 *
 * Two narrow strips are laid over the ground, per streetscape tile like the kerbs: the gutter along every kerb line on
 * its road side, and the fringe along every lawn's edge on its lawn side. A strip carries the kind, the random number
 * and the direction of the polygon it lies on and the `edge` attribute, 1 on the line and 0 at its other side, so that kind's
 * look can draw by the distance to the kerb or to the paving. It starts STRIP_LIFT above the ground on the line and
 * ends STRIP_SINK below it, so the two cross along one line and are nowhere coplanar.
 */
import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from 'three';
import simplify from 'simplify-js';
import { dipKey, dipSet, dropsOf, slopedPolygon, touchesDip } from './ground-dips.ts';
import { fromCm, type CmLine, type GroundPack } from './ground-format.ts';
import { continuousDirections, polygonDirection, rampDirection } from './ground-direction.ts';
import { GroundIndex, type GroundPolygonRef } from './ground-index.ts';
import {
  GROUND_ATTRIBUTE, GROUND_EDGE_ATTRIBUTE, groundKindDef, groundKindIndex, groundLift, PACK_GROUND_KINDS, ROAD_DROP, type GroundKind,
  type GroundLevel,
} from './ground-kinds.ts';
import { offsetPolyline } from './polyline.ts';
import { signedArea, type XZ } from './ring.ts';
import { STREET_WEST } from './surface-nodes.ts';
import type { TerrainSurface } from './terrain-surface.ts';
import { tileKey, tileOf, type Tile } from './tiles.ts';

/** How wide the kerb stone is (metres), on the high side of the kerb line. */
export const KERB_STONE_WIDTH = 0.18;
/** How far the kerb stone's top stands above the terrain. */
export const KERB_STONE_LIFT = 0.02;
/** How far below road level kerb, edge and foundation walls reach, so no slit shows at their foot. */
export const WALL_FOOT = 0.05;
/** Kerb line points closer than this (metres) to the straight line past them are dropped: centimetre rounding leaves many. */
export const KERB_STRAIGHTEN = 0.005;
/**
 * How far outside a building footprint the ground is read to decide whether the footprint needs a foundation wall:
 * ground below the terrain at any of these distances asks for one. The nearest finds the strips of road narrower than
 * the farthest that run along a facade with a sidewalk beyond them.
 */
export const FOUNDATION_PROBES: readonly number[] = [0.05, 0.15, 0.3];
/**
 * Along a facade the nearest of FOUNDATION_PROBES is read at least this often (metres), the others once per piece of
 * the facade: road-level ground that touches only part of a piece still gets the piece its wall.
 */
export const FOUNDATION_PROBE_STEP = 0.5;
/** How wide the gutter is (metres): the strip along a kerb line on its road side. */
export const GUTTER_WIDTH = 0.3;
/** How wide the fringe is (metres): the strip along a lawn's edge on its lawn side. */
export const FRINGE_WIDTH = 0.45;
/** A strip lies this far above the ground under it on its line… */
export const STRIP_LIFT = 0.012;
/** …and this far below it at its other side: in between it slopes through the ground. */
export const STRIP_SINK = 0.01;
/**
 * The value of `edge` where a strip passes under the ground it lies on. What shows of a strip is the part from its
 * line (1) down to this; a look that draws by `edge` has to come out as the plain ground by here.
 */
export const STRIP_EDGE_AT_GROUND = STRIP_SINK / (STRIP_LIFT + STRIP_SINK);
/** On the outside of a corner a strip's mitre grows to this many strip widths at most; a sharper corner is cut short. */
export const STRIP_MITRE_LIMIT = 2;
/**
 * On the inside of a corner the mitre is where the two far sides truly meet, however sharp the corner, so it is cut
 * short only where the line all but turns back on itself (past 165°), at this many strip widths.
 */
export const STRIP_INSIDE_LIMIT = 8;
/**
 * How far from a line, on the strip's side, the ground is read for the strip's kind (metres): the first distance
 * where ground of the strip's level lies. A piece of line with none at either gets no strip.
 */
export const STRIP_PROBES: readonly number[] = [0.05, 0.15];
/**
 * Along its line a strip that has to fit its ground is tried at every corner and at least every this many metres, and out
 * from the line in steps of FIT_REACH: it is drawn no wider than the ground there is.
 */
export const FIT_STEP = 0.5;
const FIT_REACH = 0.04;

const KERB = groundKindIndex('kerb');
const KNOWN = new Set<string>(PACK_GROUND_KINDS);

/** Deterministic hash of an integer to [0, 1). */
function seedOf(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

/** What every vertex of a polygon carries in the `ground` attribute: its kind's index, its random number, its direction. */
type Paint = readonly [kind: number, seed: number, direction: number];

/** The kerbs' paint: no joints to turn, so no direction. */
const kerbPaint = (i: number): Paint => [KERB, seedOf(i), 0];

/**
 * Road-level ground this close (radians) to the street grid keeps the grid's direction. Streets are cut at every tile's
 * border, and each piece's own direction is a hair off the next one's: hundreds of metres from the world's origin, which
 * looks turn about, that hair would shift the patches along a street by metres and break them off at the border.
 */
export const ROAD_GRID_SNAP = (4 * Math.PI) / 180;

/** The street grid's axis the directions are measured from. */
const GRID: XZ = [STREET_WEST.x, STREET_WEST.z];

/**
 * The direction a polygon's look turns by (ground-direction.ts), from its outer ring in centimetres. `whole` is that of
 * the ground it is a piece of, which a tile's border cuts: ground on the terrain goes by it, so a walk's joints run on
 * across the border. A ramp goes by its own dropped kerb, and a street, one piece of ground all over the map, by the
 * stretch of it in the tile.
 */
function directionOf(kind: GroundKind, ring: readonly number[], dips: ReadonlySet<number>, whole: number): number {
  if (kind === 'ramp') return rampDirection(ring, dips, GRID);
  if (groundKindDef(kind).level === 'high') return whole;
  const direction = polygonDirection(ring, GRID);
  return Math.abs(direction) < ROAD_GRID_SNAP ? 0 : direction;
}

/** Collects indexed triangles with position, normal, the `ground` attribute and the `edge` attribute. */
class GroundGeometry {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly ground: number[] = [];
  private readonly edge: number[] = [];
  private readonly indices: number[] = [];

  /** `edge` is 0 on ordinary ground; a strip along a kerb or a lawn's edge runs it from 1 on the line to 0. */
  vertex(x: number, y: number, z: number, n: readonly [number, number, number], paint: Paint, edge = 0): number {
    this.positions.push(x, y, z);
    this.normals.push(n[0], n[1], n[2]);
    this.ground.push(paint[0], paint[1], paint[2]);
    this.edge.push(edge);
    return this.positions.length / 3 - 1;
  }

  /** One triangle of existing vertices, wound so that its front faces along `facing`. */
  triangle(a: number, b: number, c: number, facing: V3): void {
    const p = this.positions;
    const ux = p[b * 3]! - p[a * 3]!, uy = p[b * 3 + 1]! - p[a * 3 + 1]!, uz = p[b * 3 + 2]! - p[a * 3 + 2]!;
    const vx = p[c * 3]! - p[a * 3]!, vy = p[c * 3 + 1]! - p[a * 3 + 1]!, vz = p[c * 3 + 2]! - p[a * 3 + 2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * facing[0] + ny * facing[1] + nz * facing[2] < 0) this.indices.push(a, c, b);
    else this.indices.push(a, b, c);
  }

  /** A flat convex polygon of new vertices (x, y, z each), as a fan, facing along `facing`. */
  convex(points: readonly V3[], facing: V3, paint: Paint): void {
    if (points.length < 3) return;
    const a = points[0]!;
    // Clipping leaves repeated and collinear points: the plane is taken from the largest fan triangle, and the fan
    // skips the triangles that have no area.
    const areas: number[] = [];
    let n: V3 = [0, 0, 0];
    for (let k = 1; k + 1 < points.length; k++) {
      const m = cross(sub(points[k]!, a), sub(points[k + 1]!, a));
      areas.push(length(m));
      if (length(m) > length(n)) n = m;
    }
    const len = length(n);
    if (len < 1e-9) return;
    const sign = n[0] * facing[0] + n[1] * facing[1] + n[2] * facing[2] < 0 ? -1 : 1;
    const normal: [number, number, number] = [(sign * n[0]) / len, (sign * n[1]) / len, (sign * n[2]) / len];
    const ids = new Map<number, number>();
    const id = (k: number): number => {
      let v = ids.get(k);
      if (v === undefined) ids.set(k, v = this.vertex(points[k]![0], points[k]![1], points[k]![2], normal, paint));
      return v;
    };
    for (let k = 1; k + 1 < points.length; k++) if (areas[k - 1]! > len * 1e-9) this.triangle(id(0), id(k), id(k + 1), normal);
  }

  /**
   * A convex polygon of new vertices as a fan facing up, with normals given from outside (one for all, or one per
   * vertex) and an `edge` per vertex: a piece of a strip, which is lit as the ground under it, or of a smooth slope.
   */
  fan(points: readonly V3[], edges: readonly number[], normal: V3 | readonly V3[], paint: Paint): void {
    if (points.length < 3) return;
    const a = points[0]!;
    const areas: number[] = [];
    let largest = 0;
    for (let k = 1; k + 1 < points.length; k++) {
      const area = length(cross(sub(points[k]!, a), sub(points[k + 1]!, a)));
      areas.push(area);
      largest = Math.max(largest, area);
    }
    if (largest < 1e-9) return;
    const ids = new Map<number, number>();
    const id = (k: number): number => {
      let v = ids.get(k);
      if (v === undefined) ids.set(k, v = this.vertex(points[k]![0], points[k]![1], points[k]![2], typeof normal[0] === 'number' ? normal as V3 : normal[k] as V3, paint, edges[k]!));
      return v;
    };
    for (let k = 1; k + 1 < points.length; k++) if (areas[k - 1]! > largest * 1e-9) this.triangle(id(0), id(k), id(k + 1), UP);
  }

  get triangleCount(): number {
    return this.indices.length / 3;
  }

  build(): BufferGeometry | null {
    if (this.indices.length === 0) return null;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.normals), 3));
    g.setAttribute(GROUND_ATTRIBUTE, new BufferAttribute(new Float32Array(this.ground), 3));
    g.setAttribute(GROUND_EDGE_ATTRIBUTE, new BufferAttribute(new Float32Array(this.edge), 1));
    const count = this.positions.length / 3;
    g.setIndex(new BufferAttribute(count <= 0xffff ? new Uint16Array(this.indices) : new Uint32Array(this.indices), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

type V3 = readonly [number, number, number];
const sub = (a: V3, b: V3): [number, number, number] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): [number, number, number] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const UP: V3 = [0, 1, 0];

/**
 * Which cells of the rendered terrain are not level, summed so that "is the terrain level under this box?" costs four
 * lookups. A box over level cells only lies on one plane: neighbouring level cells share their corners. And which way
 * the terrain faces, smoothly, where it is not.
 */
class LevelMap {
  private readonly sums: Int32Array;
  private readonly n: number;
  private readonly surface: TerrainSurface;

  constructor(surface: TerrainSurface) {
    this.surface = surface;
    const cells = surface.n - 1;
    this.n = cells;
    const s = surface.step, o = surface.halfSize;
    const h = new Float64Array(surface.n * surface.n);
    for (let j = 0; j < surface.n; j++) for (let i = 0; i < surface.n; i++) h[j * surface.n + i] = surface.heightAt(-o + i * s, -o + j * s);
    this.sums = new Int32Array((cells + 1) * (cells + 1));
    for (let j = 0; j < cells; j++) {
      let row = 0;
      for (let i = 0; i < cells; i++) {
        const a = h[j * surface.n + i]!;
        const bent = h[j * surface.n + i + 1] !== a || h[(j + 1) * surface.n + i] !== a || h[(j + 1) * surface.n + i + 1] !== a;
        row += bent ? 1 : 0;
        this.sums[(j + 1) * (cells + 1) + i + 1] = this.sums[j * (cells + 1) + i + 1]! + row;
      }
    }
  }

  /** True when the terrain is level under the box (cells touching its edges included). */
  level(minX: number, minZ: number, maxX: number, maxZ: number): boolean {
    const s = this.surface.step, o = this.surface.halfSize;
    const clamp = (v: number) => Math.min(this.n - 1, Math.max(0, v));
    const i0 = clamp(Math.floor((minX + o) / s)), i1 = clamp(Math.floor((maxX + o) / s));
    const j0 = clamp(Math.floor((minZ + o) / s)), j1 = clamp(Math.floor((maxZ + o) / s));
    const w = this.n + 1;
    const bent = this.sums[(j1 + 1) * w + i1 + 1]! - this.sums[j0 * w + i1 + 1]! - this.sums[(j1 + 1) * w + i0]! + this.sums[j0 * w + i0]!;
    return bent === 0;
  }

  /** Whether a cell of the grid is level; cells past the grid's edge count as level. */
  private levelCell(i: number, j: number): boolean {
    if (i < 0 || j < 0 || i >= this.n || j >= this.n) return true;
    const w = this.n + 1;
    return this.sums[(j + 1) * w + i + 1]! - this.sums[j * w + i + 1]! - this.sums[(j + 1) * w + i]! + this.sums[j * w + i]! === 0;
  }

  /** How the terrain climbs at a point of the grid, along x and z, read off the points either side; not at all where level ground meets it. */
  private climb(i: number, j: number): XZ {
    if (this.levelCell(i - 1, j - 1) || this.levelCell(i, j - 1) || this.levelCell(i - 1, j) || this.levelCell(i, j)) return [0, 0];
    const s = this.surface.step, o = this.surface.halfSize, x = -o + i * s, z = -o + j * s;
    return [
      (this.surface.heightAt(x + s, z) - this.surface.heightAt(x - s, z)) / (2 * s),
      (this.surface.heightAt(x, z + s) - this.surface.heightAt(x, z - s)) / (2 * s),
    ];
  }

  /**
   * The climb of the terrain at (x, z), running smoothly from point to point of its grid, where the terrain itself is
   * flat triangles: lit by this, a slope has no edges where they meet. Level ground climbs nowhere, so it carries on
   * into a slope without one either.
   */
  climbAt(x: number, z: number): XZ {
    const s = this.surface.step, o = this.surface.halfSize;
    const gx = Math.min(this.n, Math.max(0, (x + o) / s)), gz = Math.min(this.n, Math.max(0, (z + o) / s));
    const i = Math.min(Math.floor(gx), this.n - 1), j = Math.min(Math.floor(gz), this.n - 1);
    const u = gx - i, v = gz - j;
    // The same triangles as TerrainSurface.heightAt: the cell cut from its north-east to its south-west corner.
    const ne = this.climb(i + 1, j), sw = this.climb(i, j + 1);
    const [corner, a, b] = u + v <= 1 ? [this.climb(i, j), u, v] : [this.climb(i + 1, j + 1), 1 - v, 1 - u];
    return [0, 1].map((k) => corner[k]! + a * (ne[k]! - corner[k]!) + b * (sw[k]! - corner[k]!)) as unknown as XZ;
  }

  /** The unit normal of the terrain at (x, z) as `climbAt` has it. */
  normalAt(x: number, z: number): V3 {
    const [gx, gz] = this.climbAt(x, z), len = Math.hypot(gx, 1, gz);
    return [-gx / len, 1 / len, -gz / len];
  }
}

function boxOf(points: readonly XZ[]): [number, number, number, number] {
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (const [x, z] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return [minX, minZ, maxX, maxZ];
}

/** The two geometries of one ground tile; null where the tile has nothing of that level. */
export interface GroundTileGeometry {
  /** The tile's lowest corner, metres. */
  x: number;
  z: number;
  low: BufferGeometry | null;
  high: BufferGeometry | null;
}

/** The kerbs (stones and walls of every kind) whose segments' middles lie in one streetscape tile. */
export interface GroundKerbGeometry {
  tile: Tile;
  geometry: BufferGeometry;
  triangles: number;
}

export interface GroundBuild {
  tiles: GroundTileGeometry[];
  kerbs: GroundKerbGeometry[];
  /** The gutters: the strips along the kerb lines on their road side, of road-level kinds. */
  gutters: GroundKerbGeometry[];
  /** The fringes: the strips along the lawns' edges on their lawn side, of kinds on the terrain. */
  fringes: GroundKerbGeometry[];
  /** All triangles of every tile, of the kerbs and of the strips. */
  triangles: number;
  kerbTriangles: number;
  gutterTriangles: number;
  fringeTriangles: number;
  /** Bytes of every geometry's attributes and indices. */
  bytes: number;
  /** Square metres of each kind in the pack (holes taken out). */
  areaByKind: Record<string, number>;
  /**
   * Dropped kerbs: the dip points the tiles list (one on a border counts in both), the polygons that slope down to
   * them, and the polygons with dip points that could not be cut into triangles and so lie flat on the terrain.
   */
  dips: { points: number; sloped: number; flat: number };
}

/** What the foundations need: where the building footprints are, and the index that says which ground is low. */
export interface FoundationInput {
  footprints: readonly (readonly XZ[])[];
  index: GroundIndex;
}

/** Builds every tile's LOW and HIGH geometry from the ground pack, laid on the rendered terrain. */
export function buildGroundGeometry(pack: GroundPack, surface: TerrainSurface, foundations?: FoundationInput): GroundBuild {
  const levels = new LevelMap(surface);
  const tiles = pack.tiles.map((tile) => ({ tile, low: new GroundGeometry(), high: new GroundGeometry() }));
  const areaByKind: Record<string, number> = {};
  type Tiled = Map<string, { tile: Tile; geometry: GroundGeometry }>;
  /** The geometry in `tiled` of the streetscape tile round the middle of p → q. */
  const sinkInto = (tiled: Tiled): ((p: XZ, q: XZ) => GroundGeometry) => (p, q) => {
    const tile = tileOf((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    const key = tileKey(tile);
    let entry = tiled.get(key);
    if (!entry) tiled.set(key, entry = { tile, geometry: new GroundGeometry() });
    return entry.geometry;
  };
  const kerbTiles: Tiled = new Map(), gutterTiles: Tiled = new Map(), fringeTiles: Tiled = new Map();
  const kerbsAt: KerbSink = sinkInto(kerbTiles);

  // A kerb stone ends on the ground behind it, which slopes where a kerb is dropped; a strip takes its kind from the
  // ground beside its line.
  const dipPoints = pack.tiles.reduce((n, t) => n + t.dips.length / 2, 0);
  const lines = pack.tiles.reduce((n, t) => n + t.kerbs.length + t.edges.length, 0);
  const index = dipPoints > 0 || lines > 0 ? foundations?.index ?? new GroundIndex(pack) : null;
  const dipCount = { points: dipPoints, sloped: 0, flat: 0 };
  const gutterLines: StripLine[] = [], fringeLines: StripLine[] = [];

  /** Per polygon id: what its vertices carry, for the strips laid on it. */
  const paints: Paint[] = [];
  let polygonId = 0;
  const directions = continuousDirections(pack, GRID);
  tiles.forEach(({ tile, low, high }, n) => {
    const dips = dipSet(tile.dips);
    tile.kind.forEach((k, p) => {
      const id = polygonId++;
      const name = pack.kinds[k];
      const rings = tile.rings[p];
      if (name === undefined || !KNOWN.has(name) || !rings || !rings[0]) return;
      const kind = name as GroundKind;
      const outer = fromCm(rings[0]);
      if (outer.length < 3) return;
      const holes = rings.slice(1).map(fromCm).filter((h) => h.length >= 3);
      const paint: Paint = [groundKindIndex(kind), seedOf(id), directionOf(kind, rings[0], dips, directions[n]![p]!)];
      paints[id] = paint;
      areaByKind[kind] = (areaByKind[kind] ?? 0) + Math.abs(signedArea(outer)) - holes.reduce((s, h) => s + Math.abs(signedArea(h)), 0);
      if (groundKindDef(kind).level === 'low') {
        addPolygon(low, outer, holes, paint, groundLift(kind), surface, levels);
        return;
      }
      const sloped = slopedPolygon(rings, dips);
      if (!sloped) {
        if (touchesDip(rings, dips)) dipCount.flat++;
        addPolygon(high, outer, holes, paint, groundLift(kind), surface, levels);
        return;
      }
      dipCount.sloped++;
      const points = Array.from(sloped.x, (x, i): XZ => [x, sloped.z[i]!]);
      const faces: number[][] = [];
      for (let t = 0; t < sloped.triangles.length; t += 3) faces.push([sloped.triangles[t]!, sloped.triangles[t + 1]!, sloped.triangles[t + 2]!]);
      addTriangles(high, points, faces, sloped.lift, paint, surface, levels);
    });
    tile.kerbs.forEach((flat, i) => {
      const stored = fromCm(flat);
      const storedDrops = dropsOf(flat, dips);
      const kept = straightenedIndices(stored, storedDrops);
      const line = kept.map((k) => stored[k]!);
      const drops = kept.map((k) => storedDrops[k]!);
      addWall(kerbsAt, line, drops.map((d) => KERB_STONE_LIFT - d), kerbPaint(i + 0x10000), surface, levels);
      addStone(kerbsAt, line, drops, index, kerbPaint(i + 0x10000), surface, levels);
      if (index) gutterLines.push(stripLine(flat, GUTTER, index, dips));
    });
    tile.walls.map(fromCm).forEach((line, i) => addWall(kerbsAt, line, 0, kerbPaint(i + 0x20000), surface, levels));
    if (index) for (const flat of tile.edges) fringeLines.push(stripLine(flat, FRINGE, index, dips));
  });
  if (index) {
    addStrips(sinkInto(gutterTiles), gutterLines, GUTTER, index, paints, surface, levels);
    addStrips(sinkInto(fringeTiles), fringeLines, FRINGE, index, paints, surface, levels);
  }

  if (foundations) {
    const { cx, cz, halfSize } = pack.frame;
    const x0 = cx - halfSize, z0 = cz - halfSize, x1 = cx + halfSize, z1 = cz + halfSize;
    const inFrame = (x: number, z: number) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
    const facesLow = lowGroundTest(pack, foundations.index);
    foundations.footprints.forEach((ring, f) => {
      if (ring.length < 3) return;
      const [minX, minZ, maxX, maxZ] = boxOf(ring);
      if (maxX < x0 || minX > x1 || maxZ < z0 || minZ > z1) return;
      addFoundation(ring, kerbPaint(f + 0x30000), surface, levels, facesLow, (p, q) =>
        inFrame((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) ? kerbsAt(p, q) : null);
    });
  }

  let triangles = 0, kerbTriangles = 0;
  const out = tiles.map(({ tile, low, high }): GroundTileGeometry => {
    triangles += low.triangleCount + high.triangleCount;
    return { x: tile.x, z: tile.z, low: low.build(), high: high.build() };
  });
  const built = (tiled: Tiled): GroundKerbGeometry[] => {
    const list: GroundKerbGeometry[] = [];
    for (const { tile, geometry } of tiled.values()) {
      const g = geometry.build();
      if (g) list.push({ tile, geometry: g, triangles: geometry.triangleCount });
    }
    return list;
  };
  const count = (list: readonly GroundKerbGeometry[]): number => list.reduce((n, k) => n + k.triangles, 0);
  const kerbs = built(kerbTiles), gutters = built(gutterTiles), fringes = built(fringeTiles);
  kerbTriangles = count(kerbs);
  const gutterTriangles = count(gutters), fringeTriangles = count(fringes);
  const bytes = [...out.flatMap((t) => [t.low, t.high]), ...[...kerbs, ...gutters, ...fringes].map((k) => k.geometry)]
    .reduce((sum, g) => sum + (g ? bytesOf(g) : 0), 0);
  return {
    tiles: out, kerbs, gutters, fringes, triangles: triangles + kerbTriangles + gutterTriangles + fringeTriangles,
    kerbTriangles, gutterTriangles, fringeTriangles, bytes, areaByKind, dips: dipCount,
  };
}

function bytesOf(g: BufferGeometry): number {
  let n = g.getIndex()?.array.byteLength ?? 0;
  for (const name in g.attributes) n += (g.attributes[name]!.array as ArrayLike<number> & { byteLength: number }).byteLength;
  return n;
}

/**
 * The kerb line without the points that lie within KERB_STRAIGHTEN of the straight line past them; its ends stay, so
 * kerbs still meet at tile borders, and the ground's edges, which keep every point, stay within that of the wall.
 * `drops` says how far below the terrain each point lies (a dropped kerb): a point where that changes from one
 * neighbour to the other stays, so the wall's top runs exactly as the ground behind it.
 */
export function straighten(line: readonly XZ[], drops?: readonly number[]): XZ[] {
  return straightenedIndices(line, drops).map((i) => line[i]!);
}

/**
 * The indices of the points `straighten` keeps. `stays` names more points that stay, whatever the line does there
 * (asked for the points between the line's ends only).
 */
function straightenedIndices(line: readonly XZ[], drops?: readonly number[], stays?: (i: number) => boolean): number[] {
  const all = line.map((_, i) => i);
  const n = line.length;
  if (n < 3) return all;
  const points = line.map(([x, z], i) => ({ x, y: z, i }));
  const kept: number[] = [];
  let from = 0;
  for (let i = 1; i < n; i++) {
    const turns = i < n - 1 && ((drops !== undefined && (drops[i] !== drops[i - 1] || drops[i] !== drops[i + 1])) || stays?.(i) === true);
    if (i < n - 1 && !turns) continue;
    // Each run between two points that stay is straightened on its own.
    for (const p of simplify(points.slice(from, i + 1), KERB_STRAIGHTEN, true) as typeof points) if (kept[kept.length - 1] !== p.i) kept.push(p.i);
    from = i;
  }
  const first = line[0]!, last = line[n - 1]!;
  // A closed line keeps a triangle at least.
  return first[0] === last[0] && first[1] === last[1] && kept.length < 4 ? all : kept;
}

/** Where the kerb triangles over p → q go; null leaves them out. */
type KerbSink = (p: XZ, q: XZ) => GroundGeometry | null;

/** A polygon's top, `lift` above the terrain: triangulated, each triangle laid on the terrain triangles under it. */
function addPolygon(
  b: GroundGeometry, outer: readonly XZ[], holes: readonly (readonly XZ[])[], paint: Paint, lift: number,
  surface: TerrainSurface, levels: LevelMap,
): void {
  const contour = outer.map(([x, z]) => new Vector2(x, z));
  const holeShapes = holes.map((h) => h.map(([x, z]) => new Vector2(x, z)));
  const faces = ShapeUtils.triangulateShape(contour, holeShapes);
  // triangulateShape may drop a ring's closing duplicate, so the points are read after it.
  const points: XZ[] = [...contour, ...holeShapes.flat()].map((v): XZ => [v.x, v.y]);
  addTriangles(b, points, faces, lift, paint, surface, levels);
}

/**
 * Triangles over `points`, each point `lift` above the terrain (one number for all, or one per point). Triangles
 * whose corners share a lift share their vertices and face up. Those that slope share vertices of their own, turned
 * the way the slopes round each point face on average: a ramp is lit as one cast surface and not facet by facet.
 * Where the terrain itself is not level every piece has its own vertices, turned as the terrain is (LevelMap.normalAt).
 */
function addTriangles(
  b: GroundGeometry, points: readonly XZ[], faces: readonly (readonly number[])[], lift: number | ArrayLike<number>, paint: Paint,
  surface: TerrainSurface, levels: LevelMap,
): void {
  const liftOf = (i: number): number => (typeof lift === 'number' ? lift : lift[i]!);
  const shared = new Map<number, number>();
  const vertexAt = (i: number): number => {
    let id = shared.get(i);
    if (id === undefined) {
      const [x, z] = points[i]!;
      id = b.vertex(x, surface.heightAt(x, z) + liftOf(i), z, UP, paint);
      shared.set(i, id);
    }
    return id;
  };
  /** The sloping triangles, and per point of theirs the sum of their normals as they would lie on level terrain, weighted by area. */
  const slopes: { corners: [number, number, number]; level: boolean }[] = [];
  const normals = new Map<number, [number, number, number]>();
  const liftedAt = (i: number): V3 => [points[i]![0], liftOf(i), points[i]![1]];
  for (const [ia, ib, ic] of faces) {
    const tri = [points[ia!]!, points[ib!]!, points[ic!]!] as const;
    const la = liftOf(ia!), lb = liftOf(ib!), lc = liftOf(ic!);
    const [minX, minZ, maxX, maxZ] = boxOf(tri);
    const level = levels.level(minX, minZ, maxX, maxZ);
    if (la !== lb || la !== lc) {
      const a = liftedAt(ia!);
      const n = cross(sub(liftedAt(ib!), a), sub(liftedAt(ic!), a));
      if (length(n) < 1e-9) continue;
      const up = n[1] < 0 ? -1 : 1;
      slopes.push({ corners: [ia!, ib!, ic!], level });
      for (const i of [ia!, ib!, ic!]) {
        const sum = normals.get(i);
        if (sum) for (let k = 0; k < 3; k++) sum[k]! += up * n[k]!;
        else normals.set(i, [up * n[0], up * n[1], up * n[2]]);
      }
      continue;
    }
    if (level) {
      b.triangle(vertexAt(ia!), vertexAt(ib!), vertexAt(ic!), UP);
      continue;
    }
    surface.forEachPiece(tri, (piece) => {
      b.fan(piece.map(([x, z]) => [x, surface.heightAt(x, z) + la, z] as const), piece.map(() => 0), piece.map(([x, z]) => levels.normalAt(x, z)), paint);
    });
  }
  const normalAt = (i: number): V3 => {
    const n = normals.get(i)!, len = length(n);
    return [n[0] / len, n[1] / len, n[2] / len];
  };
  const ids = new Map<number, number>();
  const slopeVertexAt = (i: number): number => {
    let id = ids.get(i);
    if (id === undefined) {
      const [x, z] = points[i]!;
      ids.set(i, id = b.vertex(x, surface.heightAt(x, z) + liftOf(i), z, normalAt(i), paint));
    }
    return id;
  };
  for (const { corners: [ia, ib, ic], level } of slopes) {
    if (level) b.triangle(slopeVertexAt(ia), slopeVertexAt(ib), slopeVertexAt(ic), UP);
    else addSlopedTriangle(b, [points[ia]!, points[ib]!, points[ic]!], [liftOf(ia), liftOf(ib), liftOf(ic)], paint, surface, levels, [normalAt(ia), normalAt(ib), normalAt(ic)]);
  }
}

/**
 * One triangle whose corners lie `lift` above the terrain each, the lift running straight between them: laid on the
 * terrain triangles under it, so each piece is flat and exactly that far above the terrain. It is turned the way it
 * faces; with `normals`, the corners' normals as they would be on level terrain, each piece is turned the way they run
 * between the corners, tilted with the terrain.
 */
function addSlopedTriangle(
  b: GroundGeometry, tri: readonly [XZ, XZ, XZ], lift: readonly [number, number, number], paint: Paint,
  surface: TerrainSurface, levels: LevelMap, normals?: readonly [V3, V3, V3],
): void {
  const [p, q, r] = tri;
  const [minX, minZ, maxX, maxZ] = boxOf(tri);
  if (levels.level(minX, minZ, maxX, maxZ)) {
    b.convex(tri.map(([x, z], k) => [x, surface.heightAt(x, z) + lift[k]!, z] as const), UP, paint);
    return;
  }
  const ux = q[0] - p[0], uz = q[1] - p[1], vx = r[0] - p[0], vz = r[1] - p[1];
  const det = ux * vz - uz * vx;
  if (Math.abs(det) < 1e-12) return;
  const between = (x: number, z: number, at: (corner: 0 | 1 | 2) => number): number => {
    const wq = ((x - p[0]) * vz - (z - p[1]) * vx) / det, wr = (ux * (z - p[1]) - uz * (x - p[0])) / det;
    return at(0) + wq * (at(1) - at(0)) + wr * (at(2) - at(0));
  };
  const liftAt = (x: number, z: number): number => between(x, z, (k) => lift[k]);
  surface.forEachPiece(tri, (piece) => {
    if (normals) {
      const turned = piece.map(([x, z]): V3 => {
        // Two slopes on top of each other: their gradients add up.
        const [gx, gz] = levels.climbAt(x, z);
        const nx = between(x, z, (k) => normals[k][0] / normals[k][1]) - gx;
        const nz = between(x, z, (k) => normals[k][2] / normals[k][1]) - gz;
        const len = Math.hypot(nx, 1, nz);
        return [nx / len, 1 / len, nz / len];
      });
      b.fan(piece.map(([x, z]) => [x, surface.heightAt(x, z) + liftAt(x, z), z] as const), piece.map(() => 0), turned, paint);
      return;
    }
    b.convex(piece.map(([x, z]) => [x, surface.heightAt(x, z) + liftAt(x, z), z] as const), UP, paint);
  });
}

/**
 * Calls `emit(p, q, tp, tq)` for each piece of a → b: the whole segment over level terrain, else each piece within one
 * terrain triangle. tp and tq say how far along a → b the piece's ends lie, 0 to 1.
 */
function forEachRun(a: XZ, b: XZ, surface: TerrainSurface, levels: LevelMap, emit: (p: XZ, q: XZ, tp: number, tq: number) => void): void {
  if (levels.level(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]))) {
    emit(a, b, 0, 1);
    return;
  }
  const ts = surface.breaks(a, b);
  for (let k = 1; k < ts.length; k++) {
    const at = (t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    emit(at(ts[k - 1]!), at(ts[k]!), ts[k - 1]!, ts[k]!);
  }
}

/**
 * A vertical quad over p → q from `bottom` above the terrain (negative is below) up to `topP` above it at p and `topQ`
 * at q, facing along `facing`.
 */
function addUpright(
  b: GroundGeometry, p: XZ, q: XZ, bottom: number, topP: number, topQ: number, facing: V3, paint: Paint, surface: TerrainSurface,
): void {
  const hp = surface.heightAt(p[0], p[1]), hq = surface.heightAt(q[0], q[1]);
  b.convex([[p[0], hp + bottom, p[1]], [q[0], hq + bottom, q[1]], [q[0], hq + topQ, q[1]], [p[0], hp + topP, p[1]]], facing, paint);
}

/** The side of a segment a → b where the low ground is: left of it, (dz, −dx). */
const lowSide = (a: XZ, b: XZ): V3 => {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  return [dz / len, 0, -dx / len];
};

/**
 * A wall along a kerb or edge line, from below road level up to `top` above the terrain (one number for the whole
 * line, or one per point with the top running straight between them), facing the low side.
 */
function addWall(sink: KerbSink, line: readonly XZ[], top: number | readonly number[], paint: Paint, surface: TerrainSurface, levels: LevelMap): void {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1]!, c = line[i]!;
    if (Math.hypot(c[0] - a[0], c[1] - a[1]) < 1e-6) continue;
    const b = sink(a, c);
    if (!b) continue;
    const facing = lowSide(a, c);
    const ta = typeof top === 'number' ? top : top[i - 1]!, tc = typeof top === 'number' ? top : top[i]!;
    forEachRun(a, c, surface, levels, (p, q, tp, tq) =>
      addUpright(b, p, q, -ROAD_DROP - WALL_FOOT, ta + (tc - ta) * tp, ta + (tc - ta) * tq, facing, paint, surface));
  }
}

/**
 * The kerb stone along a kerb line: a strip KERB_STONE_WIDTH wide on the high side whose top slopes from the wall's
 * top edge, KERB_STONE_LIFT above the terrain, down to the terrain at its back edge. The wall closes its front and its
 * back meets the ground along a line, so it needs no faces of its own and lies on nothing it could fight with.
 *
 * `drops` says how far below the terrain each point of the line lies. Where a kerb is dropped the stone's front edge
 * goes down with the wall's top, and its back edge down to the sloping ground behind it, read from `index`.
 */
function addStone(
  sink: KerbSink, line: readonly XZ[], drops: readonly number[], index: GroundIndex | null, paint: Paint,
  surface: TerrainSurface, levels: LevelMap,
): void {
  if (line.length < 2) return;
  const first = line[0]!, last = line[line.length - 1]!;
  const closed = line.length > 3 && first[0] === last[0] && first[1] === last[1];
  // A closed line is mitred at its first corner too: offset it with a point either side, then drop them.
  const back = closed
    ? offsetPolyline([line[line.length - 2]!, ...line, line[1]!], KERB_STONE_WIDTH).slice(1, -1)
    : offsetPolyline(line, KERB_STONE_WIDTH);
  const backDips = back.map(([x, z]) => (index ? index.dipAt(x, z) : 0));
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1]!, c = line[i]!, ab = back[i - 1]!, cb = back[i]!;
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const b = len < 1e-6 ? null : sink(a, c);
    if (!b) continue;
    if (drops[i - 1] !== 0 || drops[i] !== 0 || backDips[i - 1] !== 0 || backDips[i] !== 0) {
      // Each corner at its own height: the top is two triangles.
      const fa = KERB_STONE_LIFT - drops[i - 1]!, fc = KERB_STONE_LIFT - drops[i]!;
      addSlopedTriangle(b, [a, c, cb], [fa, fc, backDips[i]!], paint, surface, levels);
      addSlopedTriangle(b, [a, cb, ab], [fa, backDips[i]!, backDips[i - 1]!], paint, surface, levels);
      continue;
    }
    // Height over the terrain falls off with the distance behind the line (the mitred back corners lie at the full width).
    const ux = (a[1] - c[1]) / len, uz = (c[0] - a[0]) / len;
    const y = (p: XZ) => {
      const behind = (p[0] - a[0]) * ux + (p[1] - a[1]) * uz;
      return surface.heightAt(p[0], p[1]) + KERB_STONE_LIFT * Math.min(1, Math.max(0, 1 - behind / KERB_STONE_WIDTH));
    };
    const top: XZ[] = [a, c, cb, ab];
    const [minX, minZ, maxX, maxZ] = boxOf(top);
    if (levels.level(minX, minZ, maxX, maxZ)) b.convex(top.map((p) => [p[0], y(p), p[1]] as const), UP, paint);
    else surface.forEachPiece(top, (piece) => b.convex(piece.map((p) => [p[0], y(p), p[1]] as const), UP, paint));
  }
}

/**
 * A strip along a line: which side of the line it lies on (1: the side of (−dz, dx), where a kerb line has its high
 * ground and a lawn's edge its lawn; −1: the other), how wide it is, and the level of the ground it lies on.
 */
interface StripSpec {
  readonly side: 1 | -1;
  readonly width: number;
  readonly level: GroundLevel;
  /**
   * Whether the ground has to carry on as far from the line as the strip shows (to where it passes under the ground):
   * a piece of line beside a sliver narrower than that gets no strip, which would lie on what is beyond the sliver.
   */
  readonly fits: boolean;
}
// A gutter that reaches past a narrow trench of road lies under the high ground beyond it, unseen.
const GUTTER: StripSpec = { side: -1, width: GUTTER_WIDTH, level: 'low', fits: false };
const FRINGE: StripSpec = { side: 1, width: FRINGE_WIDTH, level: 'high', fits: true };

/** A kerb line or a lawn's edge made ready for its strip. */
interface StripLine {
  /** The line, straightened; a point where the ground beside it changes from one polygon to another stays. */
  points: XZ[];
  /** Per point: how far below the terrain the ground lies there (a dropped kerb). */
  drops: number[];
  /** Per piece between two points: the polygon the strip lies on; null where no ground of the strip's level lies beside it. */
  ground: (GroundPolygonRef | null)[];
  /** The line's first and last point as dipKey names them. */
  startKey: number;
  endKey: number;
  closed: boolean;
}

/** Whether two polygons are ground of one level and surface. */
function sameGround(a: GroundPolygonRef, b: GroundPolygonRef): boolean {
  if (a.kind === b.kind) return true;
  const def = groundKindDef(a.kind), other = groundKindDef(b.kind);
  return other.level === def.level && other.surface === def.surface;
}

/** Whether a strip over `ground` may show at (x, z): ground of its level and surface lies there. */
function carriesOn(ground: GroundPolygonRef, x: number, z: number, index: GroundIndex): boolean {
  const there = index.at(x, z);
  return there !== null && sameGround(ground, there);
}

/**
 * How far back along the line (metres) a strip's far side ends where the line just ends at `p`, `dx`, `dz` being the
 * unit direction from there into the line and `len` the length of its last piece. Ground that comes to a point there
 * narrows faster than a square end: the strip would show past it, in the air over a road.
 */
function setBack(p: XZ, dx: number, dz: number, len: number, spec: StripSpec, atStart: boolean, ground: GroundPolygonRef, index: GroundIndex): number {
  const shows = spec.width * (1 - STRIP_EDGE_AT_GROUND), turn = atStart ? spec.side : -spec.side;
  const x = p[0] - turn * dz * shows, z = p[1] + turn * dx * shows;
  const step = spec.width / 8;
  let back = 0;
  // Read a hair inside: beside ground square at its corner the far side runs along the ground's other edge.
  while (back < len && !carriesOn(ground, x + dx * (back + 0.01), z + dz * (back + 0.01), index)) back += step;
  // What shows is the part from the line to where the strip dives under the ground; the rest carries on as it leans.
  return Math.min(len, back / (1 - STRIP_EDGE_AT_GROUND));
}

/** Where along a piece of line a strip that has to fit is tried: where its ground is wide enough at none of these it is a sliver. */
const FIT_PLACES: readonly number[] = [0.5, 0.25, 0.75];

/**
 * The polygon of the strip's level beside a → b on the strip's side, read at the middle of the piece; null when there
 * is none, or when the strip has to fit and ground of another level or surface lies where it would still show, at the
 * middle of the piece and either side of it.
 */
function groundBeside(a: XZ, b: XZ, spec: StripSpec, index: GroundIndex): GroundPolygonRef | null {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  if (len < 1e-6) return null;
  const nx = (spec.side * -dz) / len, nz = (spec.side * dx) / len;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  for (const d of STRIP_PROBES) {
    const ground = index.at(mx + nx * d, mz + nz * d);
    if (!ground || groundKindDef(ground.kind).level !== spec.level) continue;
    if (!spec.fits) return ground;
    const shows = spec.width * (1 - STRIP_EDGE_AT_GROUND);
    return FIT_PLACES.some((t) => carriesOn(ground, a[0] + dx * t + nx * shows, a[1] + dz * t + nz * shows, index)) ? ground : null;
  }
  return null;
}

/**
 * A stored kerb line or lawn's edge made ready for its strip: straightened as the kerbs are, keeping every point where
 * the polygon beside the line changes (so each piece lies on one polygon) and, on the terrain, every point where a
 * dropped kerb starts or ends.
 */
function stripLine(flat: CmLine, spec: StripSpec, index: GroundIndex, dips: ReadonlySet<number>): StripLine {
  const stored = fromCm(flat);
  // Road-level ground has nowhere to drop to.
  const storedDrops = spec.level === 'high' ? dropsOf(flat, dips) : stored.map(() => 0);
  const beside: (GroundPolygonRef | null)[] = [];
  for (let i = 1; i < stored.length; i++) beside.push(groundBeside(stored[i - 1]!, stored[i]!, spec, index));
  const kept = straightenedIndices(stored, storedDrops, (i) => beside[i - 1] !== beside[i]);
  const n = flat.length;
  const startKey = dipKey(flat[0] ?? 0, flat[1] ?? 0), endKey = dipKey(flat[n - 2] ?? 0, flat[n - 1] ?? 0);
  return {
    points: kept.map((k) => stored[k]!),
    drops: kept.map((k) => storedDrops[k]!),
    // Between two points that stay the ground beside the line is one polygon: that of the first stored piece.
    ground: kept.slice(1).map((_, s) => beside[kept[s]!] ?? null),
    startKey, endKey,
    closed: kept.length > 3 && startKey === endKey,
  };
}

/** What a strip is built from: the points of its line, and what lies at and between them. */
interface StripShape {
  points: XZ[];
  drops: number[];
  ground: (GroundPolygonRef | null)[];
  /** Per point: where the far side lies for the piece that arrives there and for the one that leaves it. */
  far: [XZ, XZ][];
}

/**
 * The shape with its far side drawn in to where the strip's ground ends, so that nothing of it hangs over the road beyond
 * a lawn's tip or past a neck of it: every far point comes in along its own line to the last place that still fits, and a
 * piece gets points in between where its ground is narrower there. `before` and `after` say whether the line carries on
 * past its ends.
 *
 * A strip fits where its ground lies under all of it; under its far part, which runs below the ground, other ground of
 * the same level hides it as well.
 */
function fitted(shape: StripShape, spec: StripSpec, index: GroundIndex, before: boolean, after: boolean): StripShape {
  const shows = 1 - STRIP_EDGE_AT_GROUND;
  const { points, drops, ground, far } = shape;
  /** The far point `f` of `p` drawn in; `hair` is read from instead of p where p lies on the edge of all ground. */
  const drawn = (p: XZ, f: XZ, under: GroundPolygonRef, hair: XZ = [0, 0]): XZ => {
    const dx = f[0] - p[0], dz = f[1] - p[1], x = p[0] + hair[0], z = p[1] + hair[1];
    const at = (share: number): boolean => {
      const end = index.at(x + dx * share, z + dz * share);
      if (end && sameGround(under, end)) return true;
      return (!end || groundKindDef(end.kind).level === spec.level) && carriesOn(under, x + dx * share * shows, z + dz * share * shows, index);
    };
    if (at(1)) return f;
    const n = Math.ceil(Math.hypot(dx, dz) / FIT_REACH);
    let k = 0;
    while (k + 1 < n && at((k + 1) / n)) k++;
    return [p[0] + (dx * k) / n, p[1] + (dz * k) / n];
  };
  const out: StripShape = { points: [], drops: [], ground: [], far: [] };
  points.forEach((p, j) => {
    const under = ground[j] ?? ground[j - 1];
    const [arriving, leaving] = far[j]!;
    if (under) {
      // At a line's loose end the ground may end as squarely as the strip: it is read a hair inside.
      const inward = j === 0 && !before ? heading(p, points[1]!) : j === points.length - 1 && !after ? heading(p, points[j - 1]!) : null;
      const hair: XZ = inward ? [inward.dx * 0.01, inward.dz * 0.01] : [0, 0];
      const a = drawn(p, arriving, under, hair);
      out.far.push([a, leaving === arriving ? a : drawn(p, leaving, under, hair)]);
    } else out.far.push([arriving, leaving]);
    out.points.push(p);
    out.drops.push(drops[j]!);
    if (j + 1 === points.length) return;
    const next = points[j + 1]!, h = heading(p, next), on = ground[j]!;
    const n = on && h ? Math.ceil(h.len / FIT_STEP) : 1;
    const between: { p: XZ; f: XZ; narrow: boolean }[] = [];
    for (let k = 1; k < n; k++) {
      const at: XZ = [p[0] + ((next[0] - p[0]) * k) / n, p[1] + ((next[1] - p[1]) * k) / n];
      const square: XZ = [at[0] - spec.side * h!.dz * spec.width, at[1] + spec.side * h!.dx * spec.width];
      const f = drawn(at, square, on!);
      between.push({ p: at, f, narrow: f !== square });
    }
    between.forEach((b, k) => {
      // A full one stays only beside a narrow one, where the far side starts to come in.
      if (!b.narrow && !between[k - 1]?.narrow && !between[k + 1]?.narrow) return;
      out.points.push(b.p);
      out.far.push([b.f, b.f]);
      out.drops.push(drops[j]! + ((drops[j + 1]! - drops[j]!) * (k + 1)) / n);
      out.ground.push(on);
    });
    out.ground.push(on);
  });
  return out;
}

/** The unit direction of a → b and how long it is; null when it has no length. */
function heading(a: XZ, b: XZ): { dx: number; dz: number; len: number } | null {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  return len < 1e-6 ? null : { dx: dx / len, dz: dz / len, len };
}

/**
 * Where a strip's far side lies at the point `p` of its line, `prev` and `next` being the line's points before and
 * after it (null at an end): one point for the piece that arrives at p and one for the piece that leaves it, the same
 * unless the line turns straight back.
 *
 * At a corner the two pieces' far sides meet on the corner's bisector (a mitre). On the outside of the corner the
 * mitre is STRIP_MITRE_LIMIT widths long at most, so a sharp corner does not grow a spike; on the inside,
 * STRIP_INSIDE_LIMIT widths.
 */
export function stripCorner(prev: XZ | null, p: XZ, next: XZ | null, side: 1 | -1, width: number): [XZ, XZ] {
  const before = prev ? heading(prev, p) : null, after = next ? heading(p, next) : null;
  const out = (h: { dx: number; dz: number }): XZ => [p[0] + side * -h.dz * width, p[1] + side * h.dx * width];
  if (!before || !after) {
    const h = before ?? after;
    const far: XZ = h ? out(h) : [p[0], p[1]];
    return [far, far];
  }
  // The pieces' unit normals toward the strip, and their sum: the bisector.
  const ax = side * -before.dz, az = side * before.dx, bx = side * -after.dz, bz = side * after.dx;
  const ml = Math.hypot(ax + bx, az + bz);
  if (ml < 1e-6) return [out(before), out(after)];
  const mx = (ax + bx) / ml, mz = (az + bz) / ml;
  const cos = Math.max(mx * bx + mz * bz, 1e-6);
  // The line turns toward the strip: the strip is on the inside of the corner.
  const inside = side * (before.dx * after.dz - before.dz * after.dx) > 0;
  const scale = Math.min(inside ? STRIP_INSIDE_LIMIT : STRIP_MITRE_LIMIT, 1 / cos);
  const far: XZ = [p[0] + mx * width * scale, p[1] + mz * width * scale];
  return [far, far];
}

/**
 * One triangle of a strip: its corners `lift` above the terrain each and with `edge` each, both running straight
 * between them. Over terrain that is not level it is cut along the terrain's triangles. Its normals are the terrain's
 * (LevelMap.normalAt), not its own: a strip is lit as the ground it lies on.
 */
function addStripTriangle(
  b: GroundGeometry, tri: readonly [XZ, XZ, XZ], lift: readonly [number, number, number], edge: readonly [number, number, number],
  paint: Paint, surface: TerrainSurface, levels: LevelMap,
): void {
  const [p, q, r] = tri;
  const [minX, minZ, maxX, maxZ] = boxOf(tri);
  if (levels.level(minX, minZ, maxX, maxZ)) {
    b.fan(tri.map(([x, z], k): V3 => [x, surface.heightAt(x, z) + lift[k]!, z]), edge, UP, paint);
    return;
  }
  const ux = q[0] - p[0], uz = q[1] - p[1], vx = r[0] - p[0], vz = r[1] - p[1];
  const det = ux * vz - uz * vx;
  if (Math.abs(det) < 1e-12) return;
  surface.forEachPiece(tri, (piece) => {
    const ground = piece.map(([x, z]): V3 => [x, surface.heightAt(x, z), z]);
    const lifts: number[] = [], edges: number[] = [];
    for (const [x, z] of piece) {
      const wq = ((x - p[0]) * vz - (z - p[1]) * vx) / det, wr = (ux * (z - p[1]) - uz * (x - p[0])) / det;
      lifts.push(lift[0] + wq * (lift[1] - lift[0]) + wr * (lift[2] - lift[0]));
      edges.push(Math.min(1, Math.max(0, edge[0] + wq * (edge[1] - edge[0]) + wr * (edge[2] - edge[0]))));
    }
    b.fan(ground.map((g, k): V3 => [g[0], g[1] + lifts[k]!, g[2]]), edges, piece.map(([x, z]) => levels.normalAt(x, z)), paint);
  });
}

/**
 * The strips along `lines`: per piece of a line a quad from the line, STRIP_LIFT above the ground and with `edge` 1,
 * to the strip's far side, STRIP_SINK below the ground and with `edge` 0, painted as the polygon it
 * lies on (`paints`, by polygon number). Where one line ends and exactly one other starts, the strip carries on round the corner
 * between them; a fringe that just ends leans back where its lawn comes to a point, and is nowhere wider than the lawn
 * (`fitted`). Where the far sides of a short piece on the inside of a bend would cross, the piece is a triangle up
 * to where they meet.
 */
function addStrips(
  sink: (p: XZ, q: XZ) => GroundGeometry, lines: readonly StripLine[], spec: StripSpec, index: GroundIndex,
  paints: readonly Paint[], surface: TerrainSurface, levels: LevelMap,
): void {
  const { side, width } = spec;
  const base = spec.level === 'low' ? -ROAD_DROP : 0;
  const starts = new Map<number, StripLine[]>(), ends = new Map<number, StripLine[]>();
  const file = (map: Map<number, StripLine[]>, key: number, line: StripLine): void => {
    const list = map.get(key);
    if (list) list.push(line);
    else map.set(key, [line]);
  };
  for (const line of lines) {
    if (line.closed || line.points.length < 2) continue;
    file(starts, line.startKey, line);
    file(ends, line.endKey, line);
  }
  /** The one line that ends (or starts) at `key`, when one line ends there and one starts. */
  const joined = (key: number, from: Map<number, StripLine[]>): StripLine | null =>
    starts.get(key)?.length === 1 && ends.get(key)?.length === 1 ? from.get(key)![0]! : null;
  /** How far above the terrain the strip lies at (x, z), `across` of its width from the line (1: its far side). */
  const farLift = (x: number, z: number, across: number): number =>
    base + (spec.level === 'high' ? index.dipAt(x, z) : 0) + STRIP_LIFT - (STRIP_LIFT + STRIP_SINK) * across;

  for (const line of lines) {
    let { points, drops, ground } = line;
    let n = points.length;
    if (n < 2) continue;
    // What the line carries on from and into: itself when closed, else the line that ends where it starts and the
    // line that starts where it ends.
    const arriving = line.closed ? line : joined(line.startKey, ends);
    const leaving = line.closed ? line : joined(line.endKey, starts);
    const before = arriving && arriving.points.length >= 2 ? arriving.points[arriving.points.length - 2]! : null;
    const after = leaving && leaving.points.length >= 2 ? leaving.points[1]! : null;
    let far = points.map((p, j) => stripCorner(j > 0 ? points[j - 1]! : before, p, j < n - 1 ? points[j + 1]! : after, side, width));
    if (spec.fits) {
      const first = heading(points[0]!, points[1]!), final = heading(points[n - 1]!, points[n - 2]!);
      if (!before && first && ground[0]) {
        const back = setBack(points[0]!, first.dx, first.dz, first.len, spec, true, ground[0], index), [p] = far[0]!;
        const leaned: XZ = [p[0] + first.dx * back, p[1] + first.dz * back];
        far[0] = [leaned, leaned];
      }
      if (!after && final && ground[n - 2]) {
        const back = setBack(points[n - 1]!, final.dx, final.dz, final.len, spec, false, ground[n - 2]!, index), [p] = far[n - 1]!;
        const leaned: XZ = [p[0] + final.dx * back, p[1] + final.dz * back];
        far[n - 1] = [leaned, leaned];
      }
      ({ points, drops, ground, far } = fitted({ points, drops, ground, far }, spec, index, before !== null, after !== null));
      n = points.length;
    }
    /** The vertices at the end of the piece before, for the next piece to start from when it is of the same ground. */
    let last: { b: GroundGeometry; ground: GroundPolygonRef; at: number; onLine: number; onFar: number } | null = null;
    for (let i = 0; i + 1 < n; i++) {
      const a = points[i]!, c = points[i + 1]!, under = ground[i];
      const h = heading(a, c);
      if (!under || !h) {
        last = null;
        continue;
      }
      const af = far[i]![1], cf = far[i + 1]![0];
      const b = sink(a, c);
      const paint = paints[under.id]!;
      const la = base - drops[i]! + STRIP_LIFT, lc = base - drops[i + 1]! + STRIP_LIFT;
      // Along the piece and across it, toward the strip: where the far points lie from a and from c.
      const nx = side * -h.dz, nz = side * h.dx;
      const pa = (af[0] - a[0]) * h.dx + (af[1] - a[1]) * h.dz, ha = (af[0] - a[0]) * nx + (af[1] - a[1]) * nz;
      const pc = (cf[0] - c[0]) * h.dx + (cf[1] - c[1]) * h.dz, hc = (cf[0] - c[0]) * nx + (cf[1] - c[1]) * nz;
      if (ha < 1e-6 || hc < 1e-6) {
        // Drawn in to the line at one end, the piece tapers to it.
        if (ha > 1e-6 && cf[0] === c[0] && cf[1] === c[1]) addStripTriangle(b, [a, c, af], [la, lc, farLift(af[0], af[1], 1)], [1, 1, 0], paint, surface, levels);
        else if (hc > 1e-6 && af[0] === a[0] && af[1] === a[1]) addStripTriangle(b, [a, c, cf], [la, lc, farLift(cf[0], cf[1], 1)], [1, 1, 0], paint, surface, levels);
        last = null;
        continue;
      }
      // a → af and c → cf cross where s of the first equals t of the second: within both, the quad would fold.
      const lean = pa - (pc * ha) / hc;
      const s = lean > 1e-9 ? h.len / lean : Infinity, t = (s * ha) / hc;
      if (s <= 1 + 1e-9 && t <= 1 + 1e-9) {
        const x: XZ = [a[0] + (af[0] - a[0]) * s, a[1] + (af[1] - a[1]) * s];
        const across = Math.min(1, (s * ha) / width);
        addStripTriangle(b, [a, c, x], [la, lc, farLift(x[0], x[1], across)], [1, 1, 1 - across], paint, surface, levels);
        last = null;
        continue;
      }
      const laf = farLift(af[0], af[1], 1), lcf = farLift(cf[0], cf[1], 1);
      const [minX, minZ, maxX, maxZ] = boxOf([a, c, cf, af]);
      if (!levels.level(minX, minZ, maxX, maxZ)) {
        addStripTriangle(b, [a, c, cf], [la, lc, lcf], [1, 1, 0], paint, surface, levels);
        addStripTriangle(b, [a, cf, af], [la, lcf, laf], [1, 0, 0], paint, surface, levels);
        last = null;
        continue;
      }
      const vertex = (p: XZ, lift: number, edge: number): number => b.vertex(p[0], surface.heightAt(p[0], p[1]) + lift, p[1], UP, paint, edge);
      const shared = last !== null && last.b === b && last.ground === under && last.at === i && far[i]![0] === af;
      const va = shared ? last!.onLine : vertex(a, la, 1), vaf = shared ? last!.onFar : vertex(af, laf, 0);
      const vc = vertex(c, lc, 1), vcf = vertex(cf, lcf, 0);
      b.triangle(va, vc, vcf, UP);
      b.triangle(va, vcf, vaf, UP);
      last = { b, ground: under, at: i + 1, onLine: vc, onFar: vcf };
    }
  }
}

/**
 * Walls under a building footprint wherever the ground just outside it lies below the terrain (at road level, or on
 * the slope to a dropped kerb): from the terrain (where the building's walls start) down past road level, facing out.
 * Each edge is read piece by piece (terrain cells), so a facade only part of which faces a lane gets a wall only there.
 */
function addFoundation(
  ring: readonly XZ[], paint: Paint, surface: TerrainSurface, levels: LevelMap, facesLow: LowGroundTest,
  sink: KerbSink,
): void {
  // Outward is left of each edge of a ring with positive area, right of each edge of one with negative area.
  const out = signedArea(ring) > 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!, c = ring[(i + 1) % ring.length]!;
    const dx = c[0] - a[0], dz = c[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 1e-6) continue;
    const nx = (out * dz) / len, nz = (out * -dx) / len;
    const facing: V3 = [nx, 0, nz];
    const ts = surface.breaks(a, c);
    let run: XZ | null = null;
    let runEnd: XZ | null = null;
    const flush = (): void => {
      if (!run || !runEnd) return;
      const p = run, q = runEnd;
      const b = sink(p, q);
      if (b) forEachRun(p, q, surface, levels, (s, e) => addUpright(b, s, e, -ROAD_DROP - WALL_FOOT, 0, 0, facing, paint, surface));
      run = runEnd = null;
    };
    for (let k = 1; k < ts.length; k++) {
      const p: XZ = [a[0] + dx * ts[k - 1]!, a[1] + dz * ts[k - 1]!];
      const q: XZ = [a[0] + dx * ts[k]!, a[1] + dz * ts[k]!];
      if (facesLow(p, q, nx, nz)) {
        run ??= p;
        runEnd = q;
      } else flush();
    }
    flush();
  }
}

/**
 * True when the piece p → q of a footprint's edge, whose outward direction is (nx, nz), has ground below the terrain
 * just outside it: what decides whether it gets a foundation wall.
 */
export type LowGroundTest = (p: XZ, q: XZ, nx: number, nz: number) => boolean;

/** Metres per side of the cells the lines where the ground's level changes are filed by. */
const CHANGE_CELL = 8;

/**
 * Makes the test for foundation walls. A wall too many stands under high ground, unseen; a wall too few leaves the
 * facade's foot over a slit, so near a line where the ground's level changes every probe counts: FOUNDATION_PROBES
 * and FOUNDATION_PROBE_STEP. Those lines are the pack's kerbs and frame-edge walls, and the outlines of the polygons
 * that slope down to a dip. Far from all of them the ground beside a piece is at one level, and one probe tells which.
 */
export function lowGroundTest(pack: GroundPack, index: GroundIndex): LowGroundTest {
  /** Per cell: the boxes [minX, minZ, maxX, maxZ, …] of what reaches into it. */
  const cells = new Map<number, number[]>();
  const cellOf = (v: number) => Math.floor(v / CHANGE_CELL) + 0x8000;
  const file = (minX: number, minZ: number, maxX: number, maxZ: number): void => {
    for (let j = cellOf(minZ); j <= cellOf(maxZ); j++) {
      for (let i = cellOf(minX); i <= cellOf(maxX); i++) {
        const list = cells.get(j * 0x10000 + i);
        if (list) list.push(minX, minZ, maxX, maxZ);
        else cells.set(j * 0x10000 + i, [minX, minZ, maxX, maxZ]);
      }
    }
  };
  for (const tile of pack.tiles) {
    for (const line of [...tile.kerbs, ...tile.walls]) {
      for (let i = 2; i + 1 < line.length; i += 2) {
        const ax = line[i - 2]! / 100, az = line[i - 1]! / 100, bx = line[i]! / 100, bz = line[i + 1]! / 100;
        file(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
      }
    }
    const dips = dipSet(tile.dips);
    tile.rings.forEach((rings, p) => {
      // Only ground on the terrain slopes: road-level ground that touches a dip lies at its level everywhere.
      const kind = pack.kinds[tile.kind[p]!];
      if (kind === undefined || !KNOWN.has(kind) || groundKindDef(kind as GroundKind).level === 'low' || !rings[0] || !touchesDip(rings, dips)) return;
      const [minX, minZ, maxX, maxZ] = boxOf(fromCm(rings[0]));
      file(minX, minZ, maxX, maxZ);
    });
  }
  const reach = Math.max(...FOUNDATION_PROBES);
  const changesNear = (p: XZ, q: XZ): boolean => {
    const minX = Math.min(p[0], q[0]) - reach, maxX = Math.max(p[0], q[0]) + reach;
    const minZ = Math.min(p[1], q[1]) - reach, maxZ = Math.max(p[1], q[1]) + reach;
    for (let j = cellOf(minZ); j <= cellOf(maxZ); j++) {
      for (let i = cellOf(minX); i <= cellOf(maxX); i++) {
        const list = cells.get(j * 0x10000 + i);
        if (!list) continue;
        for (let k = 0; k < list.length; k += 4) {
          if (list[k]! <= maxX && list[k + 2]! >= minX && list[k + 1]! <= maxZ && list[k + 3]! >= minZ) return true;
        }
      }
    }
    return false;
  };
  const [near = 0, ...others] = FOUNDATION_PROBES;
  return (p, q, nx, nz) => {
    const dx = q[0] - p[0], dz = q[1] - p[1];
    const mx = p[0] + dx / 2, mz = p[1] + dz / 2;
    if (!changesNear(p, q)) return index.liftAt(mx + nx * near, mz + nz * near) < 0;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / FOUNDATION_PROBE_STEP));
    for (let s = 0; s < n; s++) {
      const t = (s + 0.5) / n;
      if (index.liftAt(p[0] + dx * t + nx * near, p[1] + dz * t + nz * near) < 0) return true;
    }
    return others.some((d) => index.liftAt(mx + nx * d, mz + nz * d) < 0);
  };
}
