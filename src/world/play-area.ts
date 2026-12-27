import { pointInRing, signedArea } from './ring.ts';
import type { XZ } from './ring.ts';

/**
 * The walkable area shared by the world pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 *
 * Coordinates are local metres: x east, z south. The outline runs clockwise on
 * the map (from NW), which is a positive `signedArea` in ring.ts terms.
 */
export type Side = 'north' | 'east' | 'south' | 'west';

/** One vertex of the boundary roads' centreline, clockwise from NW. side and reach describe the segment from this vertex to the next. */
export interface BoundaryVertex {
  at: XZ;
  side: Side;
  reach: number;
}

export interface Bounds {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
}

/** The centreline of one side: its vertices in order plus the vertex that ends it. */
export function sidePath(outline: readonly BoundaryVertex[], side: Side): XZ[] {
  const n = outline.length;
  // Start at a vertex of this side whose predecessor belongs to another side (the side may wrap past index 0).
  const start = outline.findIndex((v, i) => v.side === side && outline[(i + n - 1) % n]!.side !== side);
  if (start < 0) return [];
  const path: XZ[] = [];
  for (let k = 0; k < n && outline[(start + k) % n]!.side === side; k++) path.push(outline[(start + k) % n]!.at);
  path.push(outline[(start + path.length) % n]!.at);
  return path;
}

/**
 * Moves edge i of a simple polygon outward by `distances[i]` (edge i runs from
 * vertex i to vertex i+1) and returns the polygon of the intersected neighbours.
 * Vertex i of the result is where offset edge i-1 meets offset edge i.
 */
function offsetEdges(poly: readonly XZ[], distances: readonly number[]): XZ[] {
  const n = poly.length;
  // With z pointing south and a positive signedArea, the outward normal of a
  // direction (dx, dz) is (dz, -dx); flip it for a negatively wound polygon.
  const winding = signedArea(poly) >= 0 ? 1 : -1;
  const lines = poly.map((a, i) => {
    const b = poly[(i + 1) % n]!;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const nx = (winding * dz) / len;
    const nz = (-winding * dx) / len;
    const d = distances[i]!;
    return { px: a[0] + nx * d, pz: a[1] + nz * d, dx, dz };
  });
  return poly.map((_, i): XZ => {
    const prev = lines[(i + n - 1) % n]!;
    const next = lines[i]!;
    const denom = prev.dx * next.dz - prev.dz * next.dx;
    // prev.p + t * prev.d = next.p + s * next.d
    const t = ((next.px - prev.px) * next.dz - (next.pz - prev.pz) * next.dx) / denom;
    return [prev.px + t * prev.dx, prev.pz + t * prev.dz];
  });
}

/** The walkable polygon: every segment moved outward by its reach, adjacent segments intersected. Same length and order as the outline. */
export function playPolygon(outline: readonly BoundaryVertex[]): XZ[] {
  return offsetEdges(
    outline.map((v) => v.at),
    outline.map((v) => v.reach),
  );
}

export function inPolygon(p: XZ, poly: readonly XZ[]): boolean {
  return pointInRing(p, poly);
}

/** Metres from p to the polygon: 0 inside it and on its edge, else the distance to the nearest edge. */
export function distanceToPolygon(p: XZ, poly: readonly XZ[]): number {
  if (pointInRing(p, poly)) return 0;
  let nearest = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i]!;
    const [bx, bz] = poly[(i + 1) % poly.length]!;
    const dx = bx - ax;
    const dz = bz - az;
    const length2 = dx * dx + dz * dz;
    const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / length2));
    nearest = Math.min(nearest, Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz));
  }
  return nearest;
}

/** poly grown outward by `margin` metres (each edge offset, neighbours intersected; simple polygons whose edges are long compared with the margin). */
export function grow(poly: readonly XZ[], margin: number): XZ[] {
  return offsetEdges(
    poly,
    poly.map(() => margin),
  );
}

export function bbox(poly: readonly XZ[]): Bounds {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of poly) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, minZ, maxX, maxZ };
}
