/**
 * Polyline helpers shared by the world pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 *
 * Coordinates are local metres: x east, z south. "Right" of a direction
 * (dx, dz) is (−dz, dx): east → south, north → east, as seen from above.
 */
import type { XZ } from './ring.ts';

/** Decimetre pairs [x0, z0, x1, z1, …] → metre points. */
export function pointsFromFlat(flat: readonly number[]): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]! / 10, flat[i + 1]! / 10]);
  return out;
}

export function polylineLength(points: readonly XZ[]): number {
  let sum = 0;
  for (let i = 1; i < points.length; i++) sum += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]);
  return sum;
}

/** Unit right-hand normal of the segment a → b, or null when it has no length. */
function rightNormal(a: XZ, b: XZ): XZ | null {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  return len < 1e-9 ? null : [-dz / len, dx / len];
}

/**
 * The polyline moved `d` metres to its right (left when negative). Joins are
 * mitred, the mitre capped at 3·|d| so sharp corners do not spike.
 */
export function offsetPolyline(points: readonly XZ[], d: number): XZ[] {
  if (d === 0) return points.map(([x, z]): XZ => [x, z]);
  const normals: (XZ | null)[] = [];
  for (let i = 1; i < points.length; i++) normals.push(rightNormal(points[i - 1]!, points[i]!));
  const out: XZ[] = [];
  for (let i = 0; i < points.length; i++) {
    const before = i > 0 ? normals[i - 1] : null;
    const after = i < normals.length ? normals[i] : null;
    const n1 = before ?? after;
    const n2 = after ?? before;
    if (!n1 || !n2) {
      out.push([points[i]![0], points[i]![1]]);
      continue;
    }
    let mx = n1[0] + n2[0];
    let mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz);
    if (ml < 1e-9) {
      mx = n2[0];
      mz = n2[1];
    } else {
      mx /= ml;
      mz /= ml;
    }
    const cos = mx * n2[0] + mz * n2[1];
    const scale = Math.min(3, 1 / Math.max(cos, 1e-6));
    out.push([points[i]![0] + mx * d * scale, points[i]![1] + mz * d * scale]);
  }
  return out;
}

/**
 * Cut the polyline into dashes: `dash` metres drawn, `gap` metres skipped,
 * starting with a dash. gap 0 returns the whole polyline as one piece.
 */
export function dashPolyline(points: readonly XZ[], dash: number, gap: number): XZ[][] {
  if (points.length < 2) return [];
  if (gap <= 0) return [points.map(([x, z]): XZ => [x, z])];
  const period = dash + gap;
  // Cumulative distance at each vertex; dashes are [k·period, k·period + dash).
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const total = cum[cum.length - 1]!;
  const at = (d: number): XZ => {
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < d) i++;
    const len = cum[i]! - cum[i - 1]!;
    const t = len < 1e-12 ? 0 : (d - cum[i - 1]!) / len;
    const a = points[i - 1]!;
    const b = points[i]!;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const pieces: XZ[][] = [];
  for (let k = 0; k * period < total; k++) {
    const start = k * period;
    const end = Math.min(total, start + dash);
    if (end - start < 1e-6) continue;
    const piece: XZ[] = [at(start)];
    for (let i = 1; i < cum.length - 1; i++) if (cum[i]! > start && cum[i]! < end) piece.push([points[i]![0], points[i]![1]]);
    piece.push(at(end));
    pieces.push(piece);
  }
  return pieces;
}

/** Points along the polyline at most `step` metres apart (original vertices kept). */
export function densify(points: readonly XZ[], step: number): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    if (i > 0) {
      const a = points[i - 1]!;
      const len = Math.hypot(p[0] - a[0], p[1] - a[1]);
      const n = Math.ceil(len / step);
      for (let k = 1; k < n; k++) out.push([a[0] + ((p[0] - a[0]) * k) / n, a[1] + ((p[1] - a[1]) * k) / n]);
    }
    out.push([p[0], p[1]]);
  }
  return out;
}

/** Closest point on segment a–b to p, and its distance. */
export function closestOnSegment(p: XZ, a: XZ, b: XZ): { point: XZ; distance: number; t: number } {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 < 1e-12 ? 0 : Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2));
  const point: XZ = [a[0] + dx * t, a[1] + dz * t];
  return { point, distance: Math.hypot(p[0] - point[0], p[1] - point[1]), t };
}

/** Yaw (radians: 0 faces north, larger turns left) of a thing facing along (dx, dz). */
export function yawOf(dx: number, dz: number): number {
  return Math.atan2(-dx, -dz);
}
