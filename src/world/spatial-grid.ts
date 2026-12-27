/**
 * Things filed by square cells of the ground by their bounding boxes (master plan 4.4), for asking what is near a
 * point many times a frame without scanning everything. Plain TypeScript, no three.js.
 */

const EMPTY: readonly never[] = [];

interface Filed<T> { item: T; order: number; minX: number; minZ: number; maxX: number; maxZ: number }

export class SpatialGrid<T> {
  private readonly cell: number;
  private readonly cells = new Map<number, Filed<T>[]>();
  private readonly views = new Map<number, readonly T[]>();
  private count = 0;
  /** The cells anything is filed in, inclusive: `in` looks no further, so endless or huge rectangles cost nothing. */
  private minI = Infinity;
  private maxI = -Infinity;
  private minJ = Infinity;
  private maxJ = -Infinity;

  /** `cell`: metres a side. */
  constructor(cell: number) {
    this.cell = cell;
  }

  /** A number for cell (i, j), so that asking allocates nothing: cells within ±2^20 of the origin each way. */
  private key(i: number, j: number): number {
    return (i + 0x100000) * 0x200000 + (j + 0x100000);
  }

  add(item: T, minX: number, minZ: number, maxX: number, maxZ: number): void {
    const filed: Filed<T> = { item, order: this.count++, minX, minZ, maxX, maxZ };
    const c = this.cell;
    const i0 = Math.floor(minX / c), i1 = Math.floor(maxX / c), j0 = Math.floor(minZ / c), j1 = Math.floor(maxZ / c);
    this.minI = Math.min(this.minI, i0);
    this.maxI = Math.max(this.maxI, i1);
    this.minJ = Math.min(this.minJ, j0);
    this.maxJ = Math.max(this.maxJ, j1);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const k = this.key(i, j);
        const list = this.cells.get(k);
        if (list) list.push(filed);
        else this.cells.set(k, [filed]);
        this.views.delete(k);
      }
    }
  }

  /** Everything whose box reaches the point's cell, in the order it was added. */
  at(x: number, z: number): readonly T[] {
    const k = this.key(Math.floor(x / this.cell), Math.floor(z / this.cell));
    let view = this.views.get(k);
    if (!view) {
      const filed = this.cells.get(k);
      if (!filed) return EMPTY;
      view = filed.map((f) => f.item);
      this.views.set(k, view);
    }
    return view as readonly T[];
  }

  /** Everything whose box meets the rectangle, each once, in the order it was added. */
  in(minX: number, minZ: number, maxX: number, maxZ: number): T[] {
    const c = this.cell, found = new Map<number, Filed<T>>();
    if ([minX, minZ, maxX, maxZ].some(Number.isNaN)) return [];
    const i0 = Math.max(this.minI, Math.floor(minX / c)), i1 = Math.min(this.maxI, Math.floor(maxX / c));
    const j0 = Math.max(this.minJ, Math.floor(minZ / c)), j1 = Math.min(this.maxJ, Math.floor(maxZ / c));
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        for (const f of this.cells.get(this.key(i, j)) ?? []) {
          if (f.maxX >= minX && f.minX <= maxX && f.maxZ >= minZ && f.minZ <= maxZ) found.set(f.order, f);
        }
      }
    }
    return [...found.values()].sort((a, b) => a.order - b.order).map((f) => f.item);
  }
}
