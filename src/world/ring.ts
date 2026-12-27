import simplify from 'simplify-js';

/**
 * Polygon helpers shared by the world pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 *
 * Coordinates are local metres: x east, z south.
 *
 * Orientation convention: an outer ring has `signedArea > 0`, a hole has
 * `signedArea < 0`. The pipeline guarantees this, and the game relies on it
 * to make walls face outward (and courtyard walls face into the courtyard).
 * Rings never repeat their first point at the end.
 */
export type XZ = [x: number, z: number];

/** ½ Σ (x_i·z_{i+1} − x_{i+1}·z_i). */
export function signedArea(ring: readonly XZ[]): number {
  let sum = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i]!;
    const [x1, z1] = ring[(i + 1) % ring.length]!;
    sum += x0 * z1 - x1 * z0;
  }
  return sum / 2;
}

/** A copy of the ring whose area is positive (`positive`) or negative. */
export function orient(ring: readonly XZ[], positive: boolean): XZ[] {
  const copy = ring.map(([x, z]): XZ => [x, z]);
  return signedArea(copy) > 0 === positive ? copy : copy.reverse();
}

/**
 * Drop the closing duplicate and every point closer than `minEdge` to the
 * point kept before it. Returns [] when fewer than 3 points remain.
 */
export function normalizeRing(ring: readonly XZ[], minEdge = 0.05): XZ[] {
  const out: XZ[] = [];
  for (const [x, z] of ring) {
    const last = out[out.length - 1];
    if (last && Math.hypot(x - last[0], z - last[1]) < minEdge) continue;
    out.push([x, z]);
  }
  while (out.length > 1) {
    const first = out[0]!;
    const last = out[out.length - 1]!;
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) >= minEdge) break;
    out.pop();
  }
  return out.length < 3 ? [] : out;
}

/** Area centroid; falls back to the vertex average when the area is about 0. */
export function centroid(ring: readonly XZ[]): XZ {
  let a = 0;
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i]!;
    const [x1, z1] = ring[(i + 1) % ring.length]!;
    const cross = x0 * z1 - x1 * z0;
    a += cross;
    cx += (x0 + x1) * cross;
    cz += (z0 + z1) * cross;
  }
  a /= 2;
  if (Math.abs(a) < 1e-9) {
    let sx = 0;
    let sz = 0;
    for (const [x, z] of ring) {
      sx += x;
      sz += z;
    }
    const n = Math.max(1, ring.length);
    return [sx / n, sz / n];
  }
  return [cx / (6 * a), cz / (6 * a)];
}

/** Even-odd ray casting. */
export function pointInRing(p: XZ, ring: readonly XZ[]): boolean {
  const [px, pz] = p;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i]!;
    const [xj, zj] = ring[j]!;
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Douglas–Peucker (simplify-js, high quality) over the closed ring. Returns
 * the original ring when simplifying would leave fewer than 3 points.
 */
export function simplifyRing(ring: readonly XZ[], tolerance: number): XZ[] {
  if (ring.length < 3) return ring.map(([x, z]): XZ => [x, z]);
  const closed = [...ring, ring[0]!].map(([x, z]) => ({ x, y: z }));
  const kept = simplify(closed, tolerance, true).map(({ x, y }): XZ => [x, y]);
  kept.pop(); // the closing point added above
  return kept.length < 3 ? ring.map(([x, z]): XZ => [x, z]) : kept;
}
