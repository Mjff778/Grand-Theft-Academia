/**
 * The rendered terrain surface (terrain-mesh.ts): a grid `step` metres apart
 * over ±halfSize, each cell split into two triangles along its NE–SW
 * diagonal. Things laid on the ground (raised sidewalks, road paint) follow
 * this surface exactly by being cut along the same grid lines.
 * Plain TypeScript: no three.js.
 */
import type { Heightmap } from './heightmap.ts';
import type { XZ } from './ring.ts';

export class TerrainSurface {
  readonly halfSize: number;
  readonly step: number;
  /** Vertices per side. */
  readonly n: number;
  private readonly heights: Float32Array;

  constructor(heightAt: (x: number, z: number) => number, halfSize: number, step: number) {
    this.halfSize = halfSize;
    this.step = step;
    this.n = Math.round((2 * halfSize) / step) + 1;
    this.heights = new Float32Array(this.n * this.n);
    for (let j = 0; j < this.n; j++) {
      for (let i = 0; i < this.n; i++) this.heights[j * this.n + i] = heightAt(-halfSize + i * step, -halfSize + j * step);
    }
  }

  static fromHeightmap(hm: Heightmap, halfSize: number, step: number): TerrainSurface {
    return new TerrainSurface((x, z) => hm.heightAt(x, z), halfSize, step);
  }

  private h(i: number, j: number): number {
    const last = this.n - 1;
    return this.heights[Math.min(last, Math.max(0, j)) * this.n + Math.min(last, Math.max(0, i))]!;
  }

  /** Height of the rendered mesh at (x, z); clamped to the edge outside it. */
  heightAt(x: number, z: number): number {
    const last = this.n - 1;
    const gx = Math.min(last, Math.max(0, (x + this.halfSize) / this.step));
    const gz = Math.min(last, Math.max(0, (z + this.halfSize) / this.step));
    const i = Math.min(Math.floor(gx), last - 1);
    const j = Math.min(Math.floor(gz), last - 1);
    const u = gx - i;
    const v = gz - j;
    const a = this.h(i, j); // NW
    const b = this.h(i + 1, j); // NE
    const c = this.h(i, j + 1); // SW
    const d = this.h(i + 1, j + 1); // SE
    if (u + v <= 1) return a + u * (b - a) + v * (c - a);
    return d + (1 - u) * (c - d) + (1 - v) * (b - d);
  }

  /**
   * Parameters t in [0, 1] where the segment a → b crosses a grid line
   * (x or z on the grid, or a cell diagonal), with 0 and 1, sorted. Between
   * two neighbours the segment lies inside one terrain triangle.
   */
  breaks(a: XZ, b: XZ): number[] {
    const s = this.step;
    const o = this.halfSize;
    const ts = [0, 1];
    const add = (p0: number, p1: number) => {
      // Crossings of the value p (p0 → p1) with multiples of s.
      if (Math.abs(p1 - p0) < 1e-12) return;
      const lo = Math.ceil(Math.min(p0, p1) / s);
      const hi = Math.floor(Math.max(p0, p1) / s);
      for (let k = lo; k <= hi; k++) {
        const t = (k * s - p0) / (p1 - p0);
        if (t > 0 && t < 1) ts.push(t);
      }
    };
    add(a[0] + o, b[0] + o);
    add(a[1] + o, b[1] + o);
    add(a[0] + a[1] + 2 * o, b[0] + b[1] + 2 * o);
    ts.sort((p, q) => p - q);
    const out: number[] = [];
    for (const t of ts) if (out.length === 0 || t - out[out.length - 1]! > 1e-9) out.push(t);
    return out;
  }

  /**
   * Cut a convex polygon (either winding) into convex pieces, each inside one
   * terrain triangle, so a flat lift above each piece follows the mesh.
   */
  forEachPiece(poly: readonly XZ[], emit: (piece: XZ[]) => void): void {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of poly) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    const s = this.step;
    const o = this.halfSize;
    const i0 = Math.floor((minX + o) / s);
    const i1 = Math.floor((maxX + o - 1e-9) / s);
    const j0 = Math.floor((minZ + o) / s);
    const j1 = Math.floor((maxZ + o - 1e-9) / s);
    for (let j = j0; j <= j1; j++) {
      const z0 = -o + j * s;
      const z1 = z0 + s;
      for (let i = i0; i <= i1; i++) {
        const x0 = -o + i * s;
        const x1 = x0 + s;
        for (const tri of [[[x0, z0], [x0, z1], [x1, z0]], [[x1, z0], [x0, z1], [x1, z1]]] as XZ[][]) {
          const piece = clipConvex(poly, tri);
          if (piece.length >= 3 && Math.abs(area(piece)) > 1e-6) emit(piece);
        }
      }
    }
  }
}

function area(poly: readonly XZ[]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, z0] = poly[i]!;
    const [x1, z1] = poly[(i + 1) % poly.length]!;
    sum += x0 * z1 - x1 * z0;
  }
  return sum / 2;
}

/** Sutherland–Hodgman: `subject` clipped to the convex polygon `clip` (any winding). */
export function clipConvex(subject: readonly XZ[], clip: readonly XZ[]): XZ[] {
  const sign = area(clip) >= 0 ? 1 : -1;
  let out: XZ[] = subject.map(([x, z]): XZ => [x, z]);
  for (let e = 0; e < clip.length && out.length > 0; e++) {
    const p = clip[e]!;
    const q = clip[(e + 1) % clip.length]!;
    const side = (v: XZ) => sign * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]));
    const input = out;
    out = [];
    for (let k = 0; k < input.length; k++) {
      const cur = input[k]!;
      const prev = input[(k + input.length - 1) % input.length]!;
      const sc = side(cur);
      const sp = side(prev);
      if (sc >= 0) {
        if (sp < 0) out.push(cross(prev, cur, sp, sc));
        out.push(cur);
      } else if (sp >= 0) {
        out.push(cross(prev, cur, sp, sc));
      }
    }
  }
  return out;
}

function cross(a: XZ, b: XZ, sa: number, sb: number): XZ {
  const t = sa / (sa - sb);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
