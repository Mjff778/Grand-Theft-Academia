/**
 * The small geometry the street furniture's placement runs on (street-furniture.ts): a grid to file things by where
 * they are, rays against segments, and a hash for choices that come out the same on every run.
 * Plain TypeScript: no three.js.
 */
import type { Rect } from './footprint.ts';
import type { Bounds } from './play-area.ts';

/** Anything from 0 up to 1, the same for the same numbers on every run (whole numbers: fractions are dropped). */
export function slotHash(...values: number[]): number {
  let h = 0x811c9dc5;
  for (const v of values) {
    h = Math.imul(h ^ Math.round(v), 0x01000193);
    h ^= h >>> 15;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
  }
  return (h >>> 0) / 2 ** 32;
}

/**
 * A gap of `least` metres or more, `least + spare` on average, drawn with `u` (0 to 1): mostly short, now and then
 * long (four times `spare` at most), so that a row of things never reads as a pattern.
 */
export const unevenGap = (u: number, least: number, spare: number): number => least + spare * Math.min(4, -Math.log(1 - u));

export interface Segment { ax: number; az: number; bx: number; bz: number }

/**
 * Things filed by the square cells their boxes reach; what lies outside the bounds is left out, and so is what falls in
 * cells whose middles `keep` turns down.
 */
export class CellGrid<T> {
  /** Per cell, its things; filled with null first, so that the array stays packed and quick to index. */
  private readonly cells: (T[] | null)[];
  private readonly nx: number;
  private readonly nz: number;
  private readonly bounds: Bounds;
  private readonly cell: number;
  private readonly kept: Uint8Array | null;

  constructor(bounds: Bounds, cell: number, keep?: (x: number, z: number) => boolean) {
    this.bounds = bounds;
    this.cell = cell;
    this.nx = Math.ceil((bounds.maxX - bounds.minX) / cell);
    this.nz = Math.ceil((bounds.maxZ - bounds.minZ) / cell);
    this.cells = new Array<T[] | null>(this.nx * this.nz).fill(null);
    this.kept = keep ? new Uint8Array(this.nx * this.nz) : null;
    if (keep) for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) this.kept![j * this.nx + i] = keep(bounds.minX + (i + 0.5) * cell, bounds.minZ + (j + 0.5) * cell) ? 1 : 0;
  }

  private column(x: number): number {
    return Math.floor((x - this.bounds.minX) / this.cell);
  }

  private row(z: number): number {
    return Math.floor((z - this.bounds.minZ) / this.cell);
  }

  add(item: T, minX: number, minZ: number, maxX: number, maxZ: number): void {
    const i1 = Math.min(this.nx - 1, this.column(maxX)), j1 = Math.min(this.nz - 1, this.row(maxZ));
    for (let j = Math.max(0, this.row(minZ)); j <= j1; j++) {
      for (let i = Math.max(0, this.column(minX)); i <= i1; i++) if (!this.kept || this.kept[j * this.nx + i]) (this.cells[j * this.nx + i] ??= []).push(item);
    }
  }

  addSegment(item: T, s: Segment): void {
    this.add(item, Math.min(s.ax, s.bx), Math.min(s.az, s.bz), Math.max(s.ax, s.bx), Math.max(s.az, s.bz));
  }

  /** True when the cell of (x, z) is in the bounds and kept. */
  keeps(x: number, z: number): boolean {
    const i = this.column(x), j = this.row(z);
    return i >= 0 && j >= 0 && i < this.nx && j < this.nz && (!this.kept || this.kept[j * this.nx + i] === 1);
  }

  /** What is filed in the cell of (x, z). */
  at(x: number, z: number): readonly T[] {
    const i = this.column(x), j = this.row(z);
    return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? [] : this.cells[j * this.nx + i] ?? [];
  }

  /** True when `test` holds for anything filed within `r` of (x, z); a thing in several cells is asked more than once. */
  some(x: number, z: number, r: number, test: (item: T) => boolean): boolean {
    const i1 = Math.min(this.nx - 1, this.column(x + r)), j1 = Math.min(this.nz - 1, this.row(z + r));
    for (let j = Math.max(0, this.row(z - r)); j <= j1; j++) {
      for (let i = Math.max(0, this.column(x - r)); i <= i1; i++) {
        const list = this.cells[j * this.nx + i];
        if (list) for (const item of list) if (test(item)) return true;
      }
    }
    return false;
  }

  /** Calls `visit` with what is filed in each cell the ray passes through, from (x, z) along the unit (dx, dz) for `max` metres. */
  along(x: number, z: number, dx: number, dz: number, max: number, visit: (items: readonly T[]) => void): void {
    let i = this.column(x), j = this.row(z);
    const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const edgeX = this.bounds.minX + (dx > 0 ? i + 1 : i) * this.cell, edgeZ = this.bounds.minZ + (dz > 0 ? j + 1 : j) * this.cell;
    let tx = dx === 0 ? Infinity : (edgeX - x) / dx, tz = dz === 0 ? Infinity : (edgeZ - z) / dz;
    const stepX = dx === 0 ? Infinity : this.cell / Math.abs(dx), stepZ = dz === 0 ? Infinity : this.cell / Math.abs(dz);
    for (;;) {
      if (i >= 0 && j >= 0 && i < this.nx && j < this.nz) {
        const list = this.cells[j * this.nx + i];
        if (list) visit(list);
      }
      if (Math.min(tx, tz) > max) return;
      if (tx < tz) {
        i += si;
        tx += stepX;
      } else {
        j += sj;
        tz += stepZ;
      }
    }
  }
}

/**
 * Metres from (x, z) along the unit (dx, dz) to the segment, or Infinity when the ray misses it. `uphill`: only when the
 * ray crosses towards the segment's (−dz, dx) side, which is the high side of a kerb (GroundTile.kerbs).
 */
export function rayHit(x: number, z: number, dx: number, dz: number, s: Segment, uphill: boolean): number {
  const ex = s.bx - s.ax, ez = s.bz - s.az;
  const den = dx * ez - dz * ex;
  if (Math.abs(den) < 1e-9 || (uphill && den > 0)) return Infinity;
  const qx = s.ax - x, qz = s.az - z;
  const t = (qx * ez - qz * ex) / den;
  const u = (qx * dz - qz * dx) / den;
  return t >= 0 && u >= -1e-6 && u <= 1 + 1e-6 ? t : Infinity;
}

/** True when the segment comes within the rectangle grown by `gap` on every side. */
export function segmentNearRect(s: Segment, r: Rect, gap: number): boolean {
  const hl = r.hl + gap, hw = r.hw + gap;
  // The segment's ends in the rectangle's own axes, then what is left of it between each pair of sides.
  const ax = s.ax - r.x, az = s.az - r.z, bx = s.bx - r.x, bz = s.bz - r.z;
  const u0 = ax * r.ax + az * r.az, v0 = -ax * r.az + az * r.ax;
  const du = bx * r.ax + bz * r.az - u0, dv = -bx * r.az + bz * r.ax - v0;
  let from = 0, to = 1;
  for (let k = 0; k < 2; k++) {
    const p = k === 0 ? u0 : v0, d = k === 0 ? du : dv, h = k === 0 ? hl : hw;
    if (Math.abs(d) < 1e-12) {
      if (Math.abs(p) > h) return false;
      continue;
    }
    const t0 = (-h - p) / d, t1 = (h - p) / d;
    from = Math.max(from, Math.min(t0, t1));
    to = Math.min(to, Math.max(t0, t1));
    if (from > to) return false;
  }
  return true;
}
