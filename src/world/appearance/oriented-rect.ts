import type { XZ } from '../ring.ts';

export interface OrientedRect { centre: XZ; axis: XZ; halfLength: number; halfWidth: number }

/** Andrew's monotone chain; counter-clockwise, no repeated points. */
function convexHull(points: readonly XZ[]): XZ[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter((p, i, all) => i === 0 || p[0] !== all[i - 1]![0] || p[1] !== all[i - 1]![1]);
  if (pts.length < 3) return pts;
  const cross = (o: XZ, a: XZ, b: XZ) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (input: readonly XZ[]): XZ[] => {
    const out: XZ[] = [];
    for (const p of input) {
      while (out.length >= 2 && cross(out[out.length - 2]!, out[out.length - 1]!, p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...build(pts), ...build([...pts].reverse())];
}

/** Smallest-area bounding rectangle (every hull edge direction is tried). `axis` runs along the long side and points east-ish (or south). */
export function orientedRect(ring: readonly XZ[]): OrientedRect {
  const hull = convexHull(ring.filter(([x, z]) => Number.isFinite(x) && Number.isFinite(z)));
  if (hull.length === 0) return { centre: [0, 0], axis: [1, 0], halfLength: 0, halfWidth: 0 };

  let best: { area: number; d: XZ; minA: number; maxA: number; minC: number; maxC: number } | null = null;
  const directions: XZ[] = [];
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i]!;
    const b = hull[(i + 1) % hull.length]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len > 0) directions.push([(b[0] - a[0]) / len, (b[1] - a[1]) / len]);
  }
  if (directions.length === 0) directions.push([1, 0]);   // a single point
  for (const d of directions) {
    let minA = Infinity, maxA = -Infinity, minC = Infinity, maxC = -Infinity;
    for (const [x, z] of hull) {
      const along = x * d[0] + z * d[1];
      const across = -x * d[1] + z * d[0];
      minA = Math.min(minA, along); maxA = Math.max(maxA, along);
      minC = Math.min(minC, across); maxC = Math.max(maxC, across);
    }
    const area = (maxA - minA) * (maxC - minC);
    if (!best || area < best.area - 1e-9) best = { area, d, minA, maxA, minC, maxC };
  }
  const { d, minA, maxA, minC, maxC } = best!;
  const midA = (minA + maxA) / 2;
  const midC = (minC + maxC) / 2;
  const centre: XZ = [d[0] * midA - d[1] * midC, d[1] * midA + d[0] * midC];
  let axis: XZ = d;
  let halfLength = (maxA - minA) / 2;
  let halfWidth = (maxC - minC) / 2;
  if (halfLength < halfWidth) { axis = [-d[1], d[0]]; [halfLength, halfWidth] = [halfWidth, halfLength]; }
  if (axis[0] < -1e-9 || (Math.abs(axis[0]) <= 1e-9 && axis[1] < 0)) axis = [-axis[0], -axis[1]];
  return { centre, axis, halfLength, halfWidth };
}
