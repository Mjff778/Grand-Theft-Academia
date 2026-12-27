/**
 * Footprints on the ground plane: turned rectangles, and the tests that keep
 * placed objects out of each other, out of buildings and out of street furniture.
 */
import { pointInRing, type XZ } from './ring.ts';

/** A rectangle centred on (x, z), its length along the unit axis (ax, az), its width across it; half sizes. */
export interface Rect { x: number; z: number; ax: number; az: number; hl: number; hw: number }

export function rectCorners(r: Rect): XZ[] {
  const lx = r.ax * r.hl;
  const lz = r.az * r.hl;
  // Across: the axis turned a quarter.
  const wx = -r.az * r.hw;
  const wz = r.ax * r.hw;
  return [[r.x - lx - wx, r.z - lz - wz], [r.x + lx - wx, r.z + lz - wz], [r.x + lx + wx, r.z + lz + wz], [r.x - lx + wx, r.z - lz + wz]];
}

/** Half the rectangle's extent along the unit direction (dx, dz). */
function reach(r: Rect, dx: number, dz: number): number {
  return Math.abs(r.ax * dx + r.az * dz) * r.hl + Math.abs(-r.az * dx + r.ax * dz) * r.hw;
}

/** True when the rectangles overlap by more than −gap (separating axis test on the four axes); gap may be negative. */
function sat(a: Rect, b: Rect, gap: number): boolean {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  for (const [ux, uz] of [[a.ax, a.az], [-a.az, a.ax], [b.ax, b.az], [-b.az, b.ax]] as const) {
    if (Math.abs(dx * ux + dz * uz) >= reach(a, ux, uz) + reach(b, ux, uz) + gap) return false;
  }
  return true;
}

function pointSegmentDistance(p: XZ, a: XZ, b: XZ): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
}

/** True when the rectangles come closer than `gap` metres; a negative gap lets them overlap by that much. */
export function rectsOverlap(a: Rect, b: Rect, gap = 0): boolean {
  if (gap <= 0) return sat(a, b, gap);
  if (sat(a, b, 0)) return true;
  if (!sat(a, b, gap)) return false;
  // Apart, but maybe closer than gap: the shortest distance between two disjoint rectangles runs from a corner to an edge.
  const ca = rectCorners(a);
  const cb = rectCorners(b);
  for (const [ps, qs] of [[ca, cb], [cb, ca]] as const) {
    for (const p of ps) for (let k = 0; k < 4; k++) if (pointSegmentDistance(p, qs[k]!, qs[(k + 1) % 4]!) < gap) return true;
  }
  return false;
}

/** True when the point is within `r` metres of the rectangle (inside included). */
export function rectNearPoint(rect: Rect, x: number, z: number, r: number): boolean {
  const dx = x - rect.x;
  const dz = z - rect.z;
  const along = Math.max(0, Math.abs(dx * rect.ax + dz * rect.az) - rect.hl);
  const across = Math.max(0, Math.abs(-dx * rect.az + dz * rect.ax) - rect.hw);
  return along * along + across * across < r * r;
}

function segmentsCross(a: XZ, b: XZ, c: XZ, d: XZ): boolean {
  const o = (p: XZ, q: XZ, s: XZ) => (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}

/** True when the rectangle and the ring (a building's footprint) share any ground. */
export function rectHitsRing(rect: Rect, ring: readonly XZ[]): boolean {
  const corners = rectCorners(rect);
  if (corners.some((c) => pointInRing(c, ring))) return true;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i]!;
    const q = ring[(i + 1) % ring.length]!;
    if (rectNearPoint(rect, p[0], p[1], 0)) return true;
    for (let k = 0; k < 4; k++) if (segmentsCross(p, q, corners[k]!, corners[(k + 1) % 4]!)) return true;
  }
  return false;
}

/** Bounding box of a rectangle, for the grid. */
function boundsOf(r: Rect): [number, number, number, number] {
  const ex = reach(r, 1, 0);
  const ez = reach(r, 0, 1);
  return [r.x - ex, r.z - ez, r.x + ex, r.z + ez];
}

const CELL = 16;

/**
 * What already stands on the ground: building footprints, round street furniture and placed rectangles,
 * on a 16 m grid so a test only looks at its neighbours.
 */
export class Occupancy {
  private readonly cells = new Map<string, { rings: (readonly XZ[])[]; points: [number, number, number][]; rects: Rect[] }>();

  private each(minX: number, minZ: number, maxX: number, maxZ: number, fn: (k: string) => void): void {
    for (let i = Math.floor(minX / CELL); i <= Math.floor(maxX / CELL); i++) {
      for (let j = Math.floor(minZ / CELL); j <= Math.floor(maxZ / CELL); j++) fn(`${i},${j}`);
    }
  }

  private cell(k: string) {
    let c = this.cells.get(k);
    if (!c) {
      c = { rings: [], points: [], rects: [] };
      this.cells.set(k, c);
    }
    return c;
  }

  addRing(ring: readonly XZ[]): void {
    if (ring.length < 3) return;
    const xs = ring.map((p) => p[0]);
    const zs = ring.map((p) => p[1]);
    this.each(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (k) => this.cell(k).rings.push(ring));
  }

  /** A round obstacle `r` metres across its half. */
  addPoint(x: number, z: number, r: number): void {
    this.each(x - r, z - r, x + r, z + r, (k) => this.cell(k).points.push([x, z, r]));
  }

  addRect(rect: Rect): void {
    const [a, b, c, d] = boundsOf(rect);
    this.each(a, b, c, d, (k) => this.cell(k).rects.push(rect));
  }

  /** True when the rectangle meets a building, comes within `gap` of a placed rectangle, or covers a round obstacle. */
  blocks(rect: Rect, gap = 0): boolean {
    const [a, b, c, d] = boundsOf(rect);
    let hit = false;
    const seen = new Set<object>();
    this.each(a - gap, b - gap, c + gap, d + gap, (k) => {
      if (hit) return;
      const cell = this.cells.get(k);
      if (!cell) return;
      for (const ring of cell.rings) {
        if (seen.has(ring)) continue;
        seen.add(ring);
        if (rectHitsRing(rect, ring)) {
          hit = true;
          return;
        }
      }
      for (const p of cell.points) {
        if (rectNearPoint(rect, p[0], p[1], p[2])) {
          hit = true;
          return;
        }
      }
      for (const r of cell.rects) {
        if (rectsOverlap(rect, r, gap)) {
          hit = true;
          return;
        }
      }
    });
    return hit;
  }

  /** True when the rectangle meets a building (flat things on the road only mind the walls). */
  hitsBuilding(rect: Rect): boolean {
    const [a, b, c, d] = boundsOf(rect);
    let hit = false;
    this.each(a, b, c, d, (k) => {
      if (!hit) hit = (this.cells.get(k)?.rings ?? []).some((ring) => rectHitsRing(rect, ring));
    });
    return hit;
  }
}
