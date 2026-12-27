import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from 'three';
import { orient, type XZ } from './ring.ts';
import { clipConvex, type TerrainSurface } from './terrain-surface.ts';

/**
 * lift: metres above the terrain; top and side: colours; sides reach `sink`
 * below the terrain so no gap shows. `topMix`: colours mixed into the top,
 * one picked per triangle (a patchwork, for planted beds).
 */
export interface RaisedStyle { lift: number; top: string; side: string; sink?: number; topMix?: readonly string[] }
export interface RaisedArea { ring: readonly XZ[]; holes: readonly (readonly XZ[])[] }

/** Collects flat-shaded, vertex-coloured triangles. */
export class TriangleSink {
  readonly positions: number[] = [];
  readonly colors: number[] = [];

  /** One triangle; flipped if needed so its face points along `facing` (x, y, z). */
  add(a: readonly number[], b: readonly number[], c: readonly number[], color: Color, facing: readonly [number, number, number]): void {
    const ux = b[0]! - a[0]!, uy = b[1]! - a[1]!, uz = b[2]! - a[2]!;
    const vx = c[0]! - a[0]!, vy = c[1]! - a[1]!, vz = c[2]! - a[2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const flip = nx * facing[0] + ny * facing[1] + nz * facing[2] < 0;
    for (const p of flip ? [a, c, b] : [a, b, c]) {
      this.positions.push(p[0]!, p[1]!, p[2]!);
      this.colors.push(color.r, color.g, color.b);
    }
  }

  get triangleCount(): number {
    return this.positions.length / 9;
  }

  geometry(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.colors), 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * Answers "is this point on a raised area?" from the convex pieces the
 * areas were cut into, filed by terrain cell.
 */
export class RaisedIndex {
  private readonly cells = new Map<number, { piece: XZ[]; lift: number }[]>();
  private readonly surface: TerrainSurface;

  constructor(surface: TerrainSurface) {
    this.surface = surface;
  }

  private cellOf(x: number, z: number): number {
    const s = this.surface;
    return Math.floor((z + s.halfSize) / s.step) * s.n + Math.floor((x + s.halfSize) / s.step);
  }

  add(piece: XZ[], lift: number): void {
    let cx = 0, cz = 0;
    for (const [x, z] of piece) {
      cx += x;
      cz += z;
    }
    const k = this.cellOf(cx / piece.length, cz / piece.length);
    const list = this.cells.get(k);
    if (list) list.push({ piece, lift });
    else this.cells.set(k, [{ piece, lift }]);
  }

  /** Lift of the raised area under (x, z), or 0. */
  liftAt(x: number, z: number): number {
    const list = this.cells.get(this.cellOf(x, z));
    if (!list) return 0;
    for (const { piece, lift } of list) if (insideConvex(piece, x, z)) return lift;
    return 0;
  }
}

function insideConvex(piece: readonly XZ[], x: number, z: number): boolean {
  let sign = 0;
  for (let i = 0; i < piece.length; i++) {
    const [x0, z0] = piece[i]!;
    const [x1, z1] = piece[(i + 1) % piece.length]!;
    const c = (x1 - x0) * (z - z0) - (z1 - z0) * (x - x0);
    if (Math.abs(c) < 1e-9) continue;
    const s = c > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

const UP = [0, 1, 0] as const;

/** Deterministic hash of an index to [0, 1). */
function mix(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

/** Options for addRaisedAreas: `cell` metres per tile (a multiple of the terrain step), `bounds` the half size of the square kept. */
export interface RaisedOptions { cell?: number; bounds?: number }

function ringArea(r: readonly XZ[]): number {
  let sum = 0;
  for (let i = 0; i < r.length; i++) {
    const [x0, z0] = r[i]!;
    const [x1, z1] = r[(i + 1) % r.length]!;
    sum += x0 * z1 - x1 * z0;
  }
  return sum / 2;
}

/**
 * The tiles (cell × cell squares on the terrain grid) an area touches:
 * `edge` tiles where a ring crosses, `inside` tiles wholly within the area
 * (found by scanning each tile row through its middle).
 */
export function areaTiles(rings: readonly (readonly XZ[])[], cell: number, origin: number, maxIndex: number): { edge: Set<number>; inside: number[] } {
  const key = (i: number, j: number) => j * (maxIndex + 1) + i;
  const tile = (v: number) => Math.floor((v + origin) / cell);
  const ok = (i: number) => i >= 0 && i <= maxIndex;
  const edge = new Set<number>();
  let jMin = Infinity, jMax = -Infinity;
  for (const r of rings) {
    for (let k = 0; k < r.length; k++) {
      const a = r[k]!;
      const b = r[(k + 1) % r.length]!;
      const ts = [0, 1];
      for (const axis of [0, 1]) {
        const p0 = a[axis]! + origin, p1 = b[axis]! + origin;
        if (Math.abs(p1 - p0) < 1e-12) continue;
        for (let m = Math.ceil(Math.min(p0, p1) / cell); m <= Math.floor(Math.max(p0, p1) / cell); m++) {
          const t = (m * cell - p0) / (p1 - p0);
          if (t > 0 && t < 1) ts.push(t);
        }
      }
      ts.sort((p, q) => p - q);
      for (let n = 1; n < ts.length; n++) {
        const t = (ts[n - 1]! + ts[n]!) / 2;
        const i = tile(a[0] + (b[0] - a[0]) * t);
        const j = tile(a[1] + (b[1] - a[1]) * t);
        if (ok(i) && ok(j)) edge.add(key(i, j));
      }
      jMin = Math.min(jMin, tile(a[1]));
      jMax = Math.max(jMax, tile(a[1]));
    }
  }
  const inside: number[] = [];
  for (let j = Math.max(0, jMin); j <= Math.min(maxIndex, jMax); j++) {
    const zc = -origin + (j + 0.5) * cell;
    const xs: number[] = [];
    for (const r of rings) {
      for (let k = 0; k < r.length; k++) {
        const a = r[k]!;
        const b = r[(k + 1) % r.length]!;
        if ((a[1] <= zc) !== (b[1] <= zc)) xs.push(a[0] + ((zc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let n = 0; n + 1 < xs.length; n += 2) {
      const i0 = Math.max(0, Math.ceil((xs[n]! + origin) / cell - 0.5));
      const i1 = Math.min(maxIndex, Math.floor((xs[n + 1]! + origin) / cell - 0.5));
      for (let i = i0; i <= i1; i++) if (!edge.has(key(i, j))) inside.push(key(i, j));
    }
  }
  return { edge, inside };
}

/**
 * Flat-topped slabs `lift` metres above the terrain, with vertical sides
 * (kerbs) all round, outer rings and holes alike. The top is cut into tiles
 * of `cell` metres on the terrain grid and each corner set on the rendered
 * terrain, so the slab follows the ground; every top triangle goes into
 * `index`. Only the part within ±bounds is built.
 */
export function addRaisedAreas(
  sink: TriangleSink, areas: readonly RaisedArea[], style: RaisedStyle, surface: TerrainSurface, index?: RaisedIndex, options: RaisedOptions = {},
): void {
  const cell = options.cell ?? surface.step;
  const bounds = Math.min(options.bounds ?? surface.halfSize, surface.halfSize);
  const origin = surface.halfSize;
  const maxIndex = Math.round((2 * surface.halfSize) / cell) - 1;
  const tops = [style.top, ...(style.topMix ?? [])].map((c) => new Color(c));
  const side = new Color(style.side);
  const sinkBelow = style.sink ?? 0.15;
  const y = (x: number, z: number) => surface.heightAt(x, z) + style.lift;
  const inBounds = (x: number, z: number) => Math.abs(x) <= bounds && Math.abs(z) <= bounds;
  let count = 0;
  const emit = (tri: XZ[]) => {
    index?.add(tri, style.lift);
    const top = tops[tops.length === 1 ? 0 : Math.floor(mix(count++) * tops.length)]!;
    sink.add([tri[0]![0], y(...tri[0]!), tri[0]![1]], [tri[1]![0], y(...tri[1]!), tri[1]![1]], [tri[2]![0], y(...tri[2]!), tri[2]![1]], top, UP);
  };

  for (const area of areas) {
    const outer = orient(area.ring, true);
    const holes = area.holes.map((h) => orient(h, false));
    if (outer.length < 3) continue;
    const rings = [outer, ...holes];
    const { edge, inside } = areaTiles(rings, cell, origin, maxIndex);
    const square = (k: number): XZ[] => {
      const i = k % (maxIndex + 1);
      const j = Math.floor(k / (maxIndex + 1));
      const x0 = -origin + i * cell, z0 = -origin + j * cell;
      return [[x0, z0], [x0 + cell, z0], [x0 + cell, z0 + cell], [x0, z0 + cell]];
    };
    const centreIn = (sq: XZ[]) => inBounds((sq[0]![0] + sq[2]![0]) / 2, (sq[0]![1] + sq[2]![1]) / 2);

    for (const k of inside) {
      const sq = square(k);
      if (!centreIn(sq)) continue;
      emit([sq[0]!, sq[3]!, sq[1]!]);
      emit([sq[1]!, sq[3]!, sq[2]!]);
    }
    for (const k of edge) {
      const sq = square(k);
      if (!centreIn(sq)) continue;
      const o = clipConvex(outer, sq);
      if (o.length < 3 || Math.abs(ringArea(o)) < 1e-4) continue;
      const hs = holes.map((h) => clipConvex(h, sq)).filter((h) => h.length >= 3 && Math.abs(ringArea(h)) > 1e-4);
      if (hs.some((h) => Math.abs(ringArea(h)) >= cell * cell - 1e-3)) continue; // the tile lies in a hole
      const pts: XZ[] = [...o, ...hs.flat()];
      for (const [a, b, c] of ShapeUtils.triangulateShape(o.map(([x, z]) => new Vector2(x, z)), hs.map((h) => h.map(([x, z]) => new Vector2(x, z))))) {
        emit([pts[a!]!, pts[b!]!, pts[c!]!]);
      }
    }

    // Sides, cut where they cross a tile line so their tops meet the slab's edge.
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!;
        const b = ring[(i + 1) % ring.length]!;
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        // Rings are oriented so the solid lies to the right of each edge; the side faces left.
        const facing = [dz, 0, -dx] as const;
        const ts = [0, 1];
        for (const axis of [0, 1]) {
          const p0 = a[axis]! + origin, p1 = b[axis]! + origin;
          if (Math.abs(p1 - p0) < 1e-12) continue;
          for (let m = Math.ceil(Math.min(p0, p1) / cell); m <= Math.floor(Math.max(p0, p1) / cell); m++) {
            const t = (m * cell - p0) / (p1 - p0);
            if (t > 0 && t < 1) ts.push(t);
          }
        }
        ts.sort((p, q) => p - q);
        for (let k = 1; k < ts.length; k++) {
          const p: XZ = [a[0] + dx * ts[k - 1]!, a[1] + dz * ts[k - 1]!];
          const q: XZ = [a[0] + dx * ts[k]!, a[1] + dz * ts[k]!];
          if (!inBounds((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) continue;
          const hp = surface.heightAt(p[0], p[1]);
          const hq = surface.heightAt(q[0], q[1]);
          const pb = [p[0], hp - sinkBelow, p[1]];
          const qb = [q[0], hq - sinkBelow, q[1]];
          const pt = [p[0], hp + style.lift, p[1]];
          const qt = [q[0], hq + style.lift, q[1]];
          sink.add(pb, qb, qt, side, facing);
          sink.add(pb, qt, pt, side, facing);
        }
      }
    }
  }
}
