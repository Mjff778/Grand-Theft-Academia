import type { PackTerrain } from './pack-format.ts';

/**
 * Square height grid in metres (world y), rows stored north first: row j is
 * z = −halfSize + j·spacing, column i is x = −halfSize + i·spacing.
 * Plain TypeScript: also used by the world pipeline.
 */
export class Heightmap {
  readonly size: number;
  readonly spacing: number;
  /** (size − 1) · spacing / 2 */
  readonly halfSize: number;
  private readonly heights: Float32Array;

  constructor(heights: ArrayLike<number>, size: number, spacing: number) {
    if (heights.length !== size * size) throw new Error(`Heightmap needs ${size * size} values, got ${heights.length}`);
    this.heights = Float32Array.from(heights);
    this.size = size;
    this.spacing = spacing;
    this.halfSize = ((size - 1) * spacing) / 2;
  }

  /** Decode the pack's 16-bit grid: world y = value × scale. */
  static fromEncoded(data: Uint16Array, terrain: PackTerrain): Heightmap {
    const heights = new Float32Array(data.length);
    for (let k = 0; k < data.length; k++) heights[k] = data[k]! * terrain.scale;
    return new Heightmap(heights, terrain.size, terrain.spacing);
  }

  /** Bilinear; positions outside the grid take the nearest edge value. */
  heightAt(x: number, z: number): number {
    const last = this.size - 1;
    const gx = Math.min(last, Math.max(0, (x + this.halfSize) / this.spacing));
    const gz = Math.min(last, Math.max(0, (z + this.halfSize) / this.spacing));
    const i0 = Math.min(Math.floor(gx), Math.max(0, last - 1));
    const j0 = Math.min(Math.floor(gz), Math.max(0, last - 1));
    const i1 = Math.min(i0 + 1, last);
    const j1 = Math.min(j0 + 1, last);
    const tx = gx - i0;
    const tz = gz - j0;
    const h = this.heights;
    const n = this.size;
    const top = h[j0 * n + i0]! * (1 - tx) + h[j0 * n + i1]! * tx;
    const bottom = h[j1 * n + i0]! * (1 - tx) + h[j1 * n + i1]! * tx;
    return top * (1 - tz) + bottom * tz;
  }
}
