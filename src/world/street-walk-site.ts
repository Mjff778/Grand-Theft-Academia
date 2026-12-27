/**
 * What the street furniture's placement asks about a place (street-furniture.ts): the ground under it, how far off the
 * kerb and the walls are, how much room is left to walk, whether a tree's leaves are there, and whether something may
 * stand there. Everything is filed in grids, so a question costs the same wherever it is asked.
 * Plain TypeScript: no three.js.
 */
import { rectCorners, rectNearPoint, rectsOverlap, type Rect } from './footprint.ts';
import { FURNITURE_DIMS, type FurnitureItem, type FurnitureKind } from './furniture-types.ts';
import { fromCm, type GroundPack } from './ground-format.ts';
import type { GroundIndex } from './ground-index.ts';
import type { GroundKind } from './ground-kinds.ts';
import { fromFlat, type PackBuilding } from './pack-format.ts';
import { bbox, type Bounds } from './play-area.ts';
import { pointInRing, type XZ } from './ring.ts';
import { CellGrid, rayHit, segmentNearRect, type Segment } from './street-walk-grid.ts';
import type { FurnitureInput } from './street-furniture.ts';
import type { Tree } from './tree-format.ts';

/** A door at the foot of its wall, facing out of it (yaw as FurnitureItem's), and the ground kept free in front of it. */
export interface Door {
  x: number; z: number; yaw: number;
  /** Metres kept free to each side of the door's middle, and out from the wall: DOOR_HALF_WIDTH and DOOR_DEPTH unless given. */
  half?: number; depth?: number;
  /** The free ground stops where a sidewalk or a road begins: a front yard's. */
  yard?: boolean;
}

/** Something built near the ground: its outline, metres, and the height (m) of its underside above the building's foot. */
export interface GroundPart {
  ring: XZ[];
  base: number;
  /** The height of its top above the building's foot, where that is flat and known. */
  top?: number;
}

/** Paths of any surface. */
export const PATHS: ReadonlySet<GroundKind> = new Set<GroundKind>(['path', 'path-asphalt', 'path-pavers', 'path-gravel']);
/** Paved squares. */
export const SQUARES: ReadonlySet<GroundKind> = new Set<GroundKind>(['plaza', 'plaza-pavers']);
export const LAWNS: ReadonlySet<GroundKind> = new Set<GroundKind>(['grass', 'garden']);
/** Where one walks: what counts as room left beside a thing. */
const WALKED: ReadonlySet<GroundKind> = new Set<GroundKind>([...PATHS, ...SQUARES, 'sidewalk', 'ramp', 'forecourt', 'base', 'alley', 'driveway', 'court']);
/** Where nothing may stand. */
const KEPT_FREE: ReadonlySet<GroundKind> = new Set<GroundKind>(['road', 'lane', 'parking', 'water', 'ramp', 'steps', 'bed', 'alley', 'driveway', 'court', 'pitch']);

/** Metres things keep from a crossing (its approach included), a dropped kerb, a closure, a wall and each other. */
export interface Gaps { crossing: number; dip: number; closure: number; wall: number; other: number }
export const GAPS: Gaps = { crossing: 1, dip: 1, closure: 0.6, wall: 0.3, other: 0.5 };

/** Metres a crossing's way on and off it is kept free, past its ends. */
export const CROSSING_APPROACH = 3;
/** Metres kept free in front of a door, and to each side of its middle. */
export const DOOR_DEPTH = 4, DOOR_HALF_WIDTH = 1.5;
/** Metres things keep inside the play area's edge, where its fence stands. */
const EDGE = 0.5;
/** Building parts whose underside is this high (m) or higher are walked under, and stood under by all but lamps. */
export const HEADROOM = 2.2;
/** Parts whose underside is this high (m) or higher stand clear of everything placed: a street lamp's head and more. */
export const PART_CLEAR = 9.2;
/** Metres a lamp's head keeps below whatever is built over it. */
const HEAD_ROOM = 0.4;
/** The height (m) a thing of `kind` needs free over its ground. */
export const clearanceOf = (kind: FurnitureKind): number =>
  kind === 'street-lamp' ? FURNITURE_DIMS.streetLamp.headY + HEAD_ROOM : kind === 'path-lamp' ? FURNITURE_DIMS.pathLamp.headY + HEAD_ROOM : HEADROOM;
/** Metres from a campus building that still count as campus. */
const CAMPUS_REACH = 45;
const CAMPUS_CELL = 10;
/** Metres per cell: edges and rings of buildings, and trees and placed things. */
const FINE = 8, COARSE = 16;
/** Metres outside the play area that what is there is still asked about: a kerb across a street from it, a wall, a crown. */
const NEAR_PLAY = 40;
/** A crown is taken this much larger (m) when a lamp's light is held against it: the light is not a point. */
const LAMP_ROOM = 0.35;

interface Crown { x: number; y: number; z: number; r: number; h: number }
interface Trunk { x: number; z: number; r: number }
interface Placed { rect: Rect; reach: number }
/** An outline things may not stand in: a building's part or a part a profile adds; `base` as GroundPart's. */
interface Ring { ring: XZ[]; holes: XZ[][]; box: Bounds; building: PackBuilding | null; base: number }
/** An edge of an outline. */
interface Edge extends Segment { base: number }

const sameRing = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => v === b[i]);
const inBox = (b: Bounds, x: number, z: number): boolean => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;

/** A strip `half` metres to each side of a polyline's segments. */
function strips(points: readonly XZ[], half: number, extra = 0): Rect[] {
  const out: Rect[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length === 0) continue;
    out.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ax: (b[0] - a[0]) / length, az: (b[1] - a[1]) / length, hl: length / 2 + extra, hw: half });
  }
  return out;
}

/** The ground an item takes up (FURNITURE_DIMS): a rack's bikes, and a ring's, included. */
export function furnitureRect(item: Pick<FurnitureItem, 'kind' | 'x' | 'z' | 'yaw' | 'count'>): Rect {
  const D = FURNITURE_DIMS;
  const [length, depth] = item.kind === 'street-lamp' ? [D.streetLamp.foot, D.streetLamp.foot]
    : item.kind === 'path-lamp' ? [D.pathLamp.foot, D.pathLamp.foot]
      : item.kind === 'bench' ? [D.bench.length, D.bench.depth]
        : item.kind === 'bin' ? [D.bin.length, D.bin.depth]
          : item.kind === 'bike-rack' ? [item.count * D.rack.gap, D.rack.depth]
            : [D.ring.length, D.ring.depth];
  // Across the facing (−sin yaw, −cos yaw).
  return { x: item.x, z: item.z, ax: Math.cos(item.yaw), az: -Math.sin(item.yaw), hl: length / 2, hw: depth / 2 };
}

/** How far trunks keep things off, metres from the middle: the whole pit, whichever way it is turned, or 0.5 m and a tall tree's thicker foot. */
export const trunkRoom = (tree: Tree): number =>
  tree.stand === 'pit' ? FURNITURE_DIMS.pit.side * Math.SQRT1_2 : 0.5 + Math.min(0.3, tree.height / 100);

export class WalkSite {
  readonly play: XZ[];
  /** Crossings as rectangles along the way across, from kerb to kerb. */
  readonly crossings: Rect[] = [];
  readonly items: FurnitureItem[] = [];
  private readonly ground: GroundIndex;
  private readonly kerbs: CellGrid<Segment>;
  private readonly walls: CellGrid<Edge>;
  private readonly rings: CellGrid<Ring>;
  private readonly dips: CellGrid<Segment>;
  /** The boxes of the ramps down to dropped kerbs. */
  private readonly ramps: CellGrid<Bounds>;
  private readonly approaches: CellGrid<Placed>;
  private readonly closures: CellGrid<Placed>;
  private readonly doors: CellGrid<Placed>;
  private readonly placed: CellGrid<Placed>;
  private readonly trunks: CellGrid<Trunk>;
  private readonly crowns: CellGrid<Crown>;
  private readonly byKind = new Map<FurnitureKind, CellGrid<FurnitureItem>>();
  private readonly parks: { ring: XZ[]; box: Bounds }[];
  /** What inPlay knows of each cell: 0 not asked yet, 1 at the edge, 2 inside, 3 outside. */
  private readonly playCells: Uint8Array;
  private readonly playColumns: number;
  private readonly campusCells: Uint8Array;
  private readonly campusColumns: number;
  /** The play area's box and a margin: what the grids cover. */
  readonly bounds: Bounds;

  constructor(input: FurnitureInput) {
    const { world } = input;
    this.ground = input.index;
    this.play = fromFlat(world.play);
    const play = bbox(this.play);
    const b: Bounds = { minX: play.minX - COARSE, minZ: play.minZ - COARSE, maxX: play.maxX + COARSE, maxZ: play.maxZ + COARSE };
    this.bounds = b;
    // What lies well outside the play area is never asked about: the grids leave it out.
    const near = new CellGrid<never>(b, COARSE, (x, z) => pointInRing([x, z], this.play) || !this.awayFromEdge(x, z, NEAR_PLAY + COARSE * Math.SQRT1_2));
    const grid = <T,>(cell: number): CellGrid<T> => new CellGrid<T>(b, cell, (x, z) => near.keeps(x, z));
    this.kerbs = grid(FINE);
    this.walls = grid(FINE);
    this.rings = grid(COARSE);
    this.dips = grid(FINE);
    this.ramps = grid(COARSE);
    this.approaches = grid(COARSE);
    this.closures = grid(COARSE);
    this.doors = grid(COARSE);
    this.placed = new CellGrid(b, FINE);
    this.trunks = grid(FINE);
    this.crowns = grid(COARSE);
    this.fileKerbs(input.ground);
    this.fileBuildings(world.buildings);
    for (const p of input.parts) this.fileRing(null, p.ring, [], p.base);
    for (const m of world.markings) {
      if (m.kind !== 'crossing') continue;
      const p = fromFlat(m.points);
      for (const r of strips([p[0]!, p[p.length - 1]!], (m.width ?? 30) / 20)) {
        if (m.bridge === undefined) this.crossings.push(r);
        this.fileRect(this.approaches, { ...r, hl: r.hl + CROSSING_APPROACH });
      }
    }
    for (const r of input.closures) this.fileRect(this.closures, r);
    for (const d of [...input.doors, ...input.entries]) {
      const fx = -Math.sin(d.yaw), fz = -Math.cos(d.yaw);
      let depth = d.depth ?? DOOR_DEPTH;
      // A yard ends at the walk: what stands at the kerb of a short yard stays.
      if (d.yard) depth = Math.min(depth, 0.3 + this.reachOf(d.x + fx * 0.3, d.z + fz * 0.3, fx, fz, depth, (k) => k !== 'sidewalk' && !KEPT_FREE.has(k)));
      if (depth > 0.3) this.fileRect(this.doors, { x: d.x + fx * depth / 2, z: d.z + fz * depth / 2, ax: fx, az: fz, hl: depth / 2, hw: d.half ?? DOOR_HALF_WIDTH });
    }
    for (const h of world.hedges) for (const r of strips(fromFlat(h.points), h.width / 20)) this.fileRect(this.placed, r);
    for (const f of world.siteFences ?? []) for (const r of strips(fromFlat(f.points), 0.3)) this.fileRect(this.placed, r);
    for (let i = 0; i + 3 < world.fences.length; i += 4) for (const r of strips(fromFlat(world.fences.slice(i, i + 4)), 0.1)) this.fileRect(this.placed, r);
    // The ground under a deck is the road below, and its ends are holes in the ground.
    for (const d of world.bridges) for (const r of strips(fromFlat(d.points), Math.max(d.left, d.right) / 10 + 0.5, 1)) this.fileRect(this.placed, r);
    for (const t of input.trees) {
      this.trunks.add({ x: t.x, z: t.z, r: trunkRoom(t) }, t.x, t.z, t.x, t.z);
      const c: Crown = { x: t.x + t.leanX, z: t.z + t.leanZ, y: (t.crownBase + t.height) / 2, r: t.radius + LAMP_ROOM, h: Math.max(0.1, (t.height - t.crownBase) / 2) + LAMP_ROOM };
      this.crowns.add(c, c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r);
    }
    this.parks = world.areas.filter((a) => a.kind === 'park').map((a) => fromFlat(a.ring)).map((ring) => ({ ring, box: bbox(ring) }));
    this.playColumns = Math.ceil((b.maxX - b.minX) / FINE);
    this.playCells = new Uint8Array(this.playColumns * Math.ceil((b.maxZ - b.minZ) / FINE));
    this.campusColumns = Math.ceil((b.maxX - b.minX) / CAMPUS_CELL);
    this.campusCells = new Uint8Array(this.campusColumns * Math.ceil((b.maxZ - b.minZ) / CAMPUS_CELL));
    const marked = new Set<number>();
    for (const building of world.buildings) if (building.campus) this.markCampus(fromFlat(building.footprint), marked);
  }

  private fileRect(grid: CellGrid<Placed>, rect: Rect): void {
    const ex = Math.abs(rect.ax) * rect.hl + Math.abs(rect.az) * rect.hw, ez = Math.abs(rect.az) * rect.hl + Math.abs(rect.ax) * rect.hw;
    grid.add({ rect, reach: Math.hypot(rect.hl, rect.hw) }, rect.x - ex, rect.z - ez, rect.x + ex, rect.z + ez);
  }

  private fileKerbs(ground: GroundPack): void {
    const { minX, minZ, maxX, maxZ } = this.bounds;
    for (const t of ground.tiles) {
      if (t.x > maxX || t.z > maxZ || t.x + ground.tileSize < minX || t.z + ground.tileSize < minZ) continue;
      const key = (x: number, z: number): number => x * 1e6 + z;
      const dipped = new Set<number>();
      for (let i = 0; i < t.dips.length; i += 2) dipped.add(key(t.dips[i]!, t.dips[i + 1]!));
      t.kind.forEach((k, i) => {
        if (ground.kinds[k] !== 'ramp') return;
        for (const flat of t.rings[i]?.slice(0, 1) ?? []) {
          const box = bbox(fromCm(flat));
          this.ramps.add(box, box.minX, box.minZ, box.maxX, box.maxZ);
        }
      });
      for (const l of t.kerbs) {
        for (let i = 2; i < l.length; i += 2) {
          const s: Segment = { ax: l[i - 2]! / 100, az: l[i - 1]! / 100, bx: l[i]! / 100, bz: l[i + 1]! / 100 };
          this.kerbs.addSegment(s, s);
          if (dipped.has(key(l[i - 2]!, l[i - 1]!)) && dipped.has(key(l[i]!, l[i + 1]!))) this.dips.addSegment(s, s);
        }
      }
    }
  }

  /** An outline and its edges, `base` metres up: a building's part (`building` set) or anything else built (null). */
  private fileRing(building: PackBuilding | null, ring: XZ[], holes: XZ[][], base: number): void {
    const { minX, minZ, maxX, maxZ } = this.bounds;
    const box = bbox(ring);
    if (box.maxX < minX || box.minX > maxX || box.maxZ < minZ || box.minZ > maxZ) return;
    this.rings.add({ ring, holes, box, building, base }, box.minX, box.minZ, box.maxX, box.maxZ);
    for (const r of [ring, ...holes]) {
      r.forEach((p, i) => {
        const q = r[(i + 1) % r.length]!;
        const s: Edge = { ax: p[0], az: p[1], bx: q[0], bz: q[1], base };
        this.walls.addSegment(s, s);
      });
    }
  }

  private fileBuildings(buildings: readonly PackBuilding[]): void {
    for (const b of buildings) {
      // Parts high enough for everything to stand under are left out.
      for (const p of b.parts) if (p.base / 10 < PART_CLEAR) this.fileRing(b, fromFlat(p.ring), p.holes.map(fromFlat), p.base / 10);
      // The outline counts as well, unless the whole building stands clear of the ground.
      const low = b.parts.filter((p) => p.base / 10 <= HEADROOM);
      if (b.parts.length === 0 || (low.length > 0 && !low.some((p) => p.holes.length === 0 && sameRing(p.ring, b.footprint)))) this.fileRing(b, fromFlat(b.footprint), [], 0);
    }
  }

  private markCampus(footprint: readonly XZ[], done: Set<number>): void {
    const n = Math.ceil(CAMPUS_REACH / CAMPUS_CELL);
    for (const [x, z] of footprint) {
      const ci = Math.floor((x - this.bounds.minX) / CAMPUS_CELL), cj = Math.floor((z - this.bounds.minZ) / CAMPUS_CELL);
      if (done.has(cj * 1e4 + ci)) continue;
      done.add(cj * 1e4 + ci);
      for (let j = -n; j <= n; j++) {
        for (let i = -n; i <= n; i++) {
          if (Math.hypot(i, j) * CAMPUS_CELL > CAMPUS_REACH || ci + i < 0 || ci + i >= this.campusColumns) continue;
          const k = (cj + j) * this.campusColumns + ci + i;
          if (k >= 0 && k < this.campusCells.length) this.campusCells[k] = 1;
        }
      }
    }
  }

  kind(x: number, z: number): GroundKind | null {
    return this.ground.kindAt(x, z);
  }

  /** True when (x, z) is in the play area, `margin` metres or more inside its edge. */
  inPlay(x: number, z: number, margin = EDGE): boolean {
    // Cells well inside or well outside are known once asked about; only those at the edge are measured every time.
    const i = Math.floor((x - this.bounds.minX) / FINE), j = Math.floor((z - this.bounds.minZ) / FINE);
    if (i < 0 || j < 0 || i >= this.playColumns || j * this.playColumns >= this.playCells.length) return false;
    const cell = j * this.playColumns + i;
    if (this.playCells[cell] === 0) {
      const cx = this.bounds.minX + (i + 0.5) * FINE, cz = this.bounds.minZ + (j + 0.5) * FINE;
      const inside = pointInRing([cx, cz], this.play);
      this.playCells[cell] = !this.awayFromEdge(cx, cz, FINE) ? 1 : inside ? 2 : 3;
    }
    if (this.playCells[cell] !== 1 && margin <= 2) return this.playCells[cell] === 2;
    return pointInRing([x, z], this.play) && this.awayFromEdge(x, z, margin);
  }

  /** True when (x, z) is `margin` metres or more from the play area's edge, on either side of it. */
  private awayFromEdge(x: number, z: number, margin: number): boolean {
    for (let i = 0; i < this.play.length; i++) {
      const a = this.play[i]!, b = this.play[(i + 1) % this.play.length]!;
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < margin) return false;
    }
    return true;
  }

  /** True by the university's buildings (the pack does not hold the campus's outline). */
  campus(x: number, z: number): boolean {
    const i = Math.floor((x - this.bounds.minX) / CAMPUS_CELL), j = Math.floor((z - this.bounds.minZ) / CAMPUS_CELL);
    return i >= 0 && i < this.campusColumns && this.campusCells[j * this.campusColumns + i] === 1;
  }

  park(x: number, z: number): boolean {
    return this.parks.some((p) => inBox(p.box, x, z) && pointInRing([x, z], p.ring));
  }

  private ahead<T extends Segment>(grid: CellGrid<T>, x: number, z: number, dx: number, dz: number, max: number, uphill: boolean, counts: (s: T) => boolean = () => true): number {
    let best = Infinity;
    grid.along(x, z, dx, dz, max, (list) => {
      for (const s of list) if (counts(s)) best = Math.min(best, rayHit(x, z, dx, dz, s, uphill));
    });
    return best <= max ? best : Infinity;
  }

  /** Metres from (x, z) along the unit (dx, dz) to the first kerb that goes up; Infinity when none is within `max`. */
  kerbAhead(x: number, z: number, dx: number, dz: number, max: number): number {
    return this.ahead(this.kerbs, x, z, dx, dz, max, true);
  }

  /** True on ground one walks on (there may be a wall on it). */
  walkable(x: number, z: number): boolean {
    return WALKED.has(this.kind(x, z) ?? 'road');
  }

  /** Metres one can walk from (x, z) along the unit (dx, dz) before a wall, planting or road, up to `max`. */
  room(x: number, z: number, dx: number, dz: number, max: number): number {
    const wall = Math.min(max, this.ahead(this.walls, x, z, dx, dz, max, false, (s) => s.base <= HEADROOM));
    const ground = this.reachOf(x, z, dx, dz, wall, (k) => WALKED.has(k));
    return Math.min(ground, wall);
  }

  /** Metres from (x, z) along the unit (dx, dz) to the edge of the ground `on` holds for, to 4 cm; `max` when it goes on that far. */
  reachOf(x: number, z: number, dx: number, dz: number, max: number, on: (kind: GroundKind) => boolean): number {
    const STEP = 0.4;
    const holds = (d: number): boolean => {
      const k = this.kind(x + dx * d, z + dz * d);
      return k !== null && on(k);
    };
    if (!holds(0)) return 0;
    let a = 0, b = 0;
    do {
      if (b >= max) return max;
      a = b;
      b = Math.min(max, b + STEP);
    } while (holds(b));
    // The edge lies in the last step.
    while (b - a > 0.04) {
      const mid = (a + b) / 2;
      if (holds(mid)) a = mid;
      else b = mid;
    }
    return a;
  }

  /** How deep (m) in the trees' leaves a light at (x, z), `y` above the ground, hangs; 0 when it is clear of them. */
  leafAt(x: number, y: number, z: number): number {
    let deep = 0;
    for (const c of this.crowns.at(x, z)) {
      const q = Math.hypot((x - c.x) / c.r, (z - c.z) / c.r, (y - c.y) / c.h);
      if (q < 1) deep = Math.max(deep, (1 - q) * Math.min(c.r, c.h));
    }
    return deep;
  }

  /** The building whose outline at the ground holds (x, z); null in the open. */
  buildingAt(x: number, z: number): PackBuilding | null {
    for (const r of this.rings.at(x, z)) if (r.building && r.base <= HEADROOM && this.holds(r, x, z)) return r.building;
    return null;
  }

  /** True where something built, its underside no higher than `clear` metres, stands over (x, z). */
  private covered(x: number, z: number, clear: number): boolean {
    for (const r of this.rings.at(x, z)) if (r.base <= clear && this.holds(r, x, z)) return true;
    return false;
  }

  private holds(r: Ring, x: number, z: number): boolean {
    return inBox(r.box, x, z) && pointInRing([x, z], r.ring) && !r.holes.some((h) => pointInRing([x, z], h));
  }

  /** True when something of `kind` stands within `r` metres of (x, z). */
  near(kind: FurnitureKind, x: number, z: number, r: number): boolean {
    return this.byKind.get(kind)?.some(x, z, r, (i) => Math.hypot(i.x - x, i.z - z) < r) ?? false;
  }

  /**
   * True when nothing may stand on `rect`; `ok` picks the ground it may stand on (by default, all but what is kept free),
   * and `clear` is the height (m) it needs free over it (clearanceOf).
   */
  blocked(rect: Rect, ok?: (kind: GroundKind) => boolean, gaps: Gaps = GAPS, clear = HEADROOM): boolean {
    const { x, z } = rect;
    const reach = Math.hypot(rect.hl, rect.hw);
    const meets = (gap: number) => (p: Placed): boolean => {
      const dx = p.rect.x - x, dz = p.rect.z - z, r = p.reach + reach + gap;
      return dx * dx + dz * dz < r * r && rectsOverlap(rect, p.rect, gap);
    };
    if (this.approaches.some(x, z, reach + gaps.crossing, meets(gaps.crossing))) return true;
    if (this.placed.some(x, z, reach + gaps.other, meets(gaps.other))) return true;
    if (this.trunks.some(x, z, reach + 1.2, (t) => rectNearPoint(rect, t.x, t.z, t.r))) return true;
    if (this.dips.some(x, z, reach + gaps.dip, (s) => segmentNearRect(s, rect, gaps.dip))) return true;
    if (this.closures.some(x, z, reach + gaps.closure, meets(gaps.closure))) return true;
    if (this.doors.some(x, z, reach, meets(0))) return true;
    if (this.walls.some(x, z, reach + gaps.wall, (s) => s.base <= clear && segmentNearRect(s, rect, gaps.wall))) return true;
    if (this.covered(x, z, clear)) return true;
    const stands = (px: number, pz: number): boolean => {
      const k = this.kind(px, pz);
      return k !== null && (ok ? ok(k) : !KEPT_FREE.has(k));
    };
    if (!stands(x, z) || rectCorners(rect).some(([px, pz]) => !stands(px, pz))) return true;
    // Between the corners of something long, every metre or so.
    const n = Math.ceil(rect.hl * 2 / 1.2);
    for (let i = 1; i < n; i++) {
      const u = -rect.hl + (2 * rect.hl * i) / n;
      for (const v of [-rect.hw, rect.hw]) if (!stands(x + rect.ax * u - rect.az * v, z + rect.az * u + rect.ax * v)) return true;
    }
    // The slope down to a dropped kerb reaches past the kerb's dipped points: no ramp ground round the rectangle either.
    const grown: Rect = { ...rect, hl: rect.hl + gaps.dip, hw: rect.hw + gaps.dip };
    const ex = Math.abs(grown.ax) * grown.hl + Math.abs(grown.az) * grown.hw, ez = Math.abs(grown.az) * grown.hl + Math.abs(grown.ax) * grown.hw;
    if (!this.ramps.some(x, z, Math.max(ex, ez), (r) => r.minX <= x + ex && r.maxX >= x - ex && r.minZ <= z + ez && r.maxZ >= z - ez)) return false;
    const ring = rectCorners(grown);
    for (let k = 0; k < 4; k++) {
      const [ax, az] = ring[k]!, [bx, bz] = ring[(k + 1) % 4]!;
      if (this.kind(ax, az) === 'ramp' || this.kind((ax + bx) / 2, (az + bz) / 2) === 'ramp') return true;
    }
    return false;
  }

  /** True when a tile of the ground pack `size` metres a side at (x, z) reaches the grids. */
  tileNear(x: number, z: number, size: number): boolean {
    const b = this.bounds;
    return x <= b.maxX && z <= b.maxZ && x + size >= b.minX && z + size >= b.minZ;
  }

  put(item: FurnitureItem): void {
    this.items.push(item);
    this.fileRect(this.placed, furnitureRect(item));
    let grid = this.byKind.get(item.kind);
    if (!grid) this.byKind.set(item.kind, grid = new CellGrid(this.bounds, COARSE));
    grid.add(item, item.x, item.z, item.x, item.z);
  }
}

/** The yaw that faces along (fx, fz). */
export const yawTo = (fx: number, fz: number): number => Math.atan2(-fx, -fz);
