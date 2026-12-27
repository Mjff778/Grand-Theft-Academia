/**
 * What of the ground plan nobody can see through (design doc 5.16.7): a grid of cells over the buildings, each with the
 * height up to which the whole cell is solid, from the ground on. sight-map.ts looks past it. Pure: no three, no DOM.
 *
 * It is too small on purpose. The solids are shrunk by SHRINK on every side: where a line of sight from one point meets
 * the shrunk solid, the line from any point no farther than that from it, to any point no farther than that from its
 * end, meets the whole one. So one look serves while the camera moves that far, and a line stands for those beside it.
 */
import type { RoofSwap } from './buildings.ts';
import { fromFlat, type PackBuilding } from './pack-format.ts';
import { pointInRing, type XZ } from './ring.ts';

/** Side of a cell, metres. */
export const SOLID_CELL = 2;
/** How much the solids are shrunk, metres: across the ground each way, and down. */
export const SHRINK = { across: 2, down: 1 } as const;
/** The ground plan is looked at along lines so many metres apart, both ways, and at the points where they cross. */
const SAMPLE = 1;
/** A gap between two parts narrower than this (m) is none: outlines are rounded, and what were one wall may lie a little apart. */
const CRACK = 0.02;
/** A part that begins this little (m) above what is under it stands on it. */
const REST = 0.05;

/** Part of a building as its walls are drawn: `base` and `top` are heights in the world; one that is not `grounded` may have air under it. */
export interface SolidPart { ring: readonly XZ[]; holes: readonly (readonly XZ[])[]; base: number; top: number; grounded: boolean }

/**
 * The buildings' parts as their walls are drawn (buildBuildingMeshes): one with a pitched roof ends at its eaves.
 * `profiled` and `roofFor` as in BuildOptions.
 */
export function drawnParts(buildings: readonly PackBuilding[], profiled: (b: PackBuilding) => boolean, roofFor: (b: PackBuilding, part: number) => RoofSwap | undefined): SolidPart[] {
  return buildings.flatMap((b) => {
    const whole = profiled(b), baseY = b.baseY / 10;
    return b.parts.map((part, i): SolidPart => {
      const swap = whole ? undefined : roofFor(b, i);
      const roof = whole ? undefined : swap === undefined ? part.roof : 'roof' in swap ? swap.roof : undefined;
      const top = roof ? roof.eave / 10 : swap !== undefined && 'flatTop' in swap ? swap.flatTop : part.top / 10;
      return { ring: fromFlat(part.ring), holes: part.holes.map(fromFlat), base: baseY + part.base / 10, top: baseY + top, grounded: part.base === 0 };
    });
  });
}

/** `heights[j * nx + i]` for the cell whose least corner is (x0 + i * SOLID_CELL, z0 + j * SOLID_CELL); -Infinity where something can be seen through. */
export interface SolidHeights { x0: number; z0: number; nx: number; nz: number; heights: Float32Array }

export function solidHeights(parts: readonly SolidPart[]): SolidHeights {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const { ring } of parts) {
    for (const [x, z] of ring) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
  }
  if (!(x1 > x0)) return { x0: 0, z0: 0, nx: 0, nz: 0, heights: new Float32Array(0) };
  x0 = Math.floor(x0 / SOLID_CELL) * SOLID_CELL;
  z0 = Math.floor(z0 / SOLID_CELL) * SOLID_CELL;
  const nx = Math.ceil((x1 - x0) / SOLID_CELL), nz = Math.ceil((z1 - z0) / SOLID_CELL), per = SOLID_CELL / SAMPLE;
  const w = nx * per + 1, h = nz * per + 1, samples = new Float32Array(w * h).fill(-Infinity);

  // What stands on something comes after what it stands on.
  const inOrder = [...parts.filter((p) => p.grounded), ...parts.filter((p) => !p.grounded).sort((a, b) => a.base - b.base)];
  const rows = Array.from({ length: h }, (): Span[] => []), columns = Array.from({ length: w }, (): Span[] => []);
  for (const part of inOrder) {
    spans(part, 0, x0, z0, rows);
    spans(part, 1, z0, x0, columns);
  }
  rows.forEach((row, j) => fill(row, samples, j * w, w));
  rows.forEach((row, j) => slits(row, samples, j * w, 1, w));
  columns.forEach((column, i) => slits(column, samples, i, w, h));

  // The least of the samples in the cell and as far round it as the solids are shrunk: along x, then along z.
  const reach = SHRINK.across / SAMPLE, along = new Float32Array(nx * h), heights = new Float32Array(nx * nz);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < nx; i++) {
      let least = Infinity;
      for (let k = i * per - reach; k <= (i + 1) * per + reach; k++) least = Math.min(least, k < 0 || k >= w ? -Infinity : samples[j * w + k]!);
      along[j * nx + i] = least;
    }
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      let least = Infinity;
      for (let k = j * per - reach; k <= (j + 1) * per + reach; k++) least = Math.min(least, k < 0 || k >= h ? -Infinity : along[k * nx + i]!);
      heights[j * nx + i] = least - SHRINK.down;
    }
  }
  return { x0, z0, nx, nz, heights };
}

/** What a line over the ground plan crosses of a part: from where to where along it, in samples. */
interface Span { from: number; to: number; part: SolidPart }

/** The spans of a part on the lines along x (`axis` 0, one for each z) or along z (1), which begin at `start`; the first line lies at `first`. */
function spans(part: SolidPart, axis: 0 | 1, start: number, first: number, lines: Span[][]): void {
  const { ring, holes } = part, across = 1 - axis;
  let least = Infinity, most = -Infinity;
  for (const p of ring) { least = Math.min(least, p[across]!); most = Math.max(most, p[across]!); }
  const last = Math.min(lines.length - 1, Math.floor((most - first) / SAMPLE)), cuts: number[] = [];
  for (let j = Math.max(0, Math.ceil((least - first) / SAMPLE)); j <= last; j++) {
    const at = first + j * SAMPLE;
    cuts.length = 0;
    // Even–odd over the outline and its holes alike.
    for (const r of [ring, ...holes]) {
      for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
        const p = r[a]!, q = r[b]!, pa = p[across]!, qa = q[across]!;
        if (pa > at !== qa > at) cuts.push(((q[axis]! - p[axis]!) * (at - pa)) / (qa - pa) + p[axis]!);
      }
    }
    cuts.sort((a, b) => a - b);
    for (let c = 0; c + 1 < cuts.length; c += 2) lines[j]!.push({ from: (cuts[c]! - start) / SAMPLE, to: (cuts[c + 1]! - start) / SAMPLE, part });
  }
}

/** How high it is solid with this part on top of what is `under` it: one with air under it only where something reaches up to it. */
const raised = ({ base, top, grounded }: SolidPart, under: number): number => (grounded || under >= base - REST ? Math.max(under, top) : under);

/** Raises the samples of a line, which begin at `first`, to the parts it crosses. */
function fill(line: readonly Span[], samples: Float32Array, first: number, count: number): void {
  for (const { from, to, part } of line) {
    const last = Math.min(count - 1, Math.floor(to));
    for (let i = Math.max(0, Math.ceil(from)); i <= last; i++) samples[first + i] = raised(part, samples[first + i]!);
  }
}

/** Lowers the two samples either side of a gap that lies between them. */
function slits(line: readonly Span[], samples: Float32Array, first: number, step: number, count: number): void {
  const beyond = (x: number): void => {
    const i = Math.floor(x);
    if (i < 0 || i + 1 >= count) return;
    const a = first + i * step, b = a + step, least = Math.min(samples[a]!, samples[b]!);
    if (least === -Infinity) return;
    let height = -Infinity;
    for (const { from, to, part } of line) if (from <= x && x <= to) height = raised(part, height);
    if (height < least) samples[a] = samples[b] = height;
  };
  for (const { from, to } of line) {
    beyond(from - CRACK / SAMPLE);
    beyond(to + CRACK / SAMPLE);
  }
}

/** Whether (x, y, z) is inside the part's walls, which on a slope reach below its base down to the ground. */
export function insidePart({ ring, holes, base, top, grounded }: SolidPart, x: number, y: number, z: number): boolean {
  return (grounded || y >= base) && y <= top && pointInRing([x, z], ring) && !holes.some((h) => pointInRing([x, z], h));
}
