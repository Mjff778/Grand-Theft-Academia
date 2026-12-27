import type { Color } from 'three';
import type { GeometryBuilder, Vec3 } from '../building-geometry.ts';
import { normalizeRing, orient, signedArea } from '../ring.ts';
import type { XZ } from '../ring.ts';
import { isPoint } from './walls.ts';
import type { ResolvedBuilding } from './walls.ts';

/** Never more than this many repeated elements (merlons, posts, columns) per edge or part, so a bad spacing cannot hang the build. */
export const MAX_REPEAT = 500;

const MIN_AREA = 1e-6;   // m², below this an outline is flat

/** True when every value is a finite number above 0. */
export const positive = (...values: readonly number[]): boolean => values.every((v) => Number.isFinite(v) && v > 0);

/** checkProfile messages for the named fields of a part that are present but not a finite number above 0. `prefix` is for nested objects, e.g. 'lantern.'. */
export function positiveFields(spec: object, names: readonly string[], prefix = ''): string[] {
  const out: string[] = [];
  for (const name of names) {
    const v = (spec as Record<string, unknown>)[name];
    if (v !== undefined && !(typeof v === 'number' && Number.isFinite(v) && v > 0)) out.push(`${prefix}${name} ${String(v)} must be a positive number`);
  }
  return out;
}

/** Like positiveFields, but 0 is allowed. */
export function nonNegativeFields(spec: object, names: readonly string[], prefix = ''): string[] {
  const out: string[] = [];
  for (const name of names) {
    const v = (spec as Record<string, unknown>)[name];
    if (v !== undefined && !(typeof v === 'number' && Number.isFinite(v) && v >= 0)) out.push(`${prefix}${name} ${String(v)} must not be negative`);
  }
  return out;
}

/** checkProfile messages for named fields that must each be one [x, z] point. */
export function pointFields(spec: object, names: readonly string[]): string[] {
  return names.filter((name) => !isPoint((spec as Record<string, unknown>)[name])).map((name) => `${name} must be an [x, z] point`);
}

/** checkProfile messages for named fields that must each be a list of [x, z] points. */
export function pointListFields(spec: object, names: readonly string[]): string[] {
  const out: string[] = [];
  for (const name of names) {
    const v = (spec as Record<string, unknown>)[name];
    if (!Array.isArray(v)) out.push(`${name} must be a list of [x, z] points`);
    else v.forEach((p, i) => { if (!isPoint(p)) out.push(`${name}[${i}] must be an [x, z] point`); });
  }
  return out;
}

/** checkProfile message for a field that, when present (or always, if `required`), must be one of `allowed`. */
export function oneOf(spec: object, name: string, allowed: readonly string[], required = false): string[] {
  const v = (spec as Record<string, unknown>)[name];
  if (v === undefined && !required) return [];
  return typeof v === 'string' && allowed.includes(v) ? [] : [`${name} "${String(v)}" must be one of ${allowed.join(', ')}`];
}

/** A counter-clockwise (outer ring) copy of the outline, or null when it is not a real polygon. */
export function cleanRing(outline: readonly XZ[]): XZ[] | null {
  if (!outline.every(([x, z]) => Number.isFinite(x) && Number.isFinite(z))) return null;
  const ring = normalizeRing(outline);
  if (ring.length < 3 || Math.abs(signedArea(ring)) < MIN_AREA) return null;
  return orient(ring, true);
}

/** The outer rings (clean, counter-clockwise) of the given parts, with the world y of their roofs. */
export function selectedRings(rb: ResolvedBuilding, indices: readonly number[]): { ring: XZ[]; top: number; index: number }[] {
  const out: { ring: XZ[]; top: number; index: number }[] = [];
  for (const index of indices) {
    const part = rb.parts[index];
    const ring = part && cleanRing(part.ring);
    if (part && ring) out.push({ ring, top: part.top, index });
  }
  return out;
}

/**
 * Vertex `v` moved into the polygon by `distance` along the mitred bisector of the edges prev→v and v→next
 * (counter-clockwise ring, so the inside is on the left of travel).
 */
export function insetPoint(prev: XZ, v: XZ, next: XZ, distance: number): XZ {
  const e1 = Math.hypot(v[0] - prev[0], v[1] - prev[1]) || 1;
  const e2 = Math.hypot(next[0] - v[0], next[1] - v[1]) || 1;
  const n1: XZ = [-(v[1] - prev[1]) / e1, (v[0] - prev[0]) / e1];
  const n2: XZ = [-(next[1] - v[1]) / e2, (next[0] - v[0]) / e2];
  const scale = distance / Math.max(0.2, 1 + n1[0] * n2[0] + n1[1] * n2[1]);   // clamped so a hairpin stays finite
  return [v[0] + (n1[0] + n2[0]) * scale, v[1] + (n1[1] + n2[1]) * scale];
}

/** Walls of the outline (outward normals) from y0 to y1, with a flat cap on top unless `cap` is false, and a face underneath when `bottom` is true (for blocks seen from below). */
export function addPrism(b: GeometryBuilder, outline: readonly XZ[], y0: number, y1: number, color: Color, cap = true, bottom = false): void {
  if (!Number.isFinite(y0) || !Number.isFinite(y1) || !(y1 > y0)) return;
  const ring = cleanRing(outline);
  if (!ring) return;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i]!;
    const [bx, bz] = ring[(i + 1) % ring.length]!;
    // Same winding as GeometryBuilder.addWalls: counter-clockwise seen from outside.
    b.addTriangle([ax, y0, az], [ax, y1, az], [bx, y0, bz], color);
    b.addTriangle([bx, y0, bz], [ax, y1, az], [bx, y1, bz], color);
  }
  if (cap) b.addRoof(ring, [], y1, color);
  if (bottom) b.addRoof(ring, [], y0, color, -1);
}

/** One triangle per edge, from the outline at y0 up to the apex. */
export function addPyramid(b: GeometryBuilder, outline: readonly XZ[], y0: number, apex: Vec3, color: Color): void {
  if (!Number.isFinite(y0) || !apex.every(Number.isFinite) || !(apex[1] > y0)) return;
  const ring = cleanRing(outline);
  if (!ring) return;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i]!;
    const [bx, bz] = ring[(i + 1) % ring.length]!;
    b.addTriangle([ax, y0, az], apex, [bx, y0, bz], color);
  }
}

/** A triangle whose front faces away from `interior`, a point inside the (convex) solid it belongs to; `grid` as addTriangle's. */
export function addOutward(b: GeometryBuilder, a: Vec3, c1: Vec3, c2: Vec3, color: Color, interior: Vec3, grid?: number): void {
  const ux = c1[0] - a[0], uy = c1[1] - a[1], uz = c1[2] - a[2];
  const wx = c2[0] - a[0], wy = c2[1] - a[1], wz = c2[2] - a[2];
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
  const cx = (a[0] + c1[0] + c2[0]) / 3 - interior[0], cy = (a[1] + c1[1] + c2[1]) / 3 - interior[1], cz = (a[2] + c1[2] + c2[2]) / 3 - interior[2];
  if (nx * cx + ny * cy + nz * cz >= 0) b.addTriangle(a, c1, c2, color, undefined, grid);
  else b.addTriangle(a, c2, c1, color, undefined, grid);
}

/** Corners of a length × width rectangle around `centre`; `along` is a unit vector (it is normalised again here). */
export function boxOutline(centre: XZ, along: XZ, length: number, width: number): XZ[] {
  const n = Math.hypot(along[0], along[1]);
  if (!positive(length, width) || !(n > 0)) return [];
  const ux = along[0] / n, uz = along[1] / n;
  const hl = length / 2, hw = width / 2;
  const corner = (s: number, t: number): XZ => [centre[0] + ux * hl * s - uz * hw * t, centre[1] + uz * hl * s + ux * hw * t];
  return [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
}

export function addBox(b: GeometryBuilder, centre: XZ, along: XZ, length: number, width: number, y0: number, y1: number, color: Color, bottom = false): void {
  addPrism(b, boxOutline(centre, along, length, width), y0, y1, color, true, bottom);
}

/** A half ellipsoid standing on y0: `radius` at the foot, `height` at the top. Normals face out. */
export function addDome(b: GeometryBuilder, centre: XZ, radius: number, y0: number, height: number, color: Color, segments = 16, rings = 8): void {
  if (!positive(radius, height) || !Number.isFinite(y0) || segments < 3 || rings < 1) return;
  const at = (i: number, k: number): Vec3 => {
    const theta = (Math.PI / 2) * (k / rings);
    const phi = (2 * Math.PI * i) / segments;
    const r = k === rings ? 0 : radius * Math.cos(theta);
    return [centre[0] + r * Math.cos(phi), y0 + height * Math.sin(theta), centre[1] + r * Math.sin(phi)];
  };
  for (let k = 0; k < rings; k++) {
    for (let i = 0; i < segments; i++) {
      b.addTriangle(at(i, k), at(i, k + 1), at(i + 1, k), color);
      if (k + 1 < rings) b.addTriangle(at(i + 1, k), at(i, k + 1), at(i + 1, k + 1), color);
    }
  }
}

/** Counter-clockwise corners of a regular polygon; with rotation 0 the first corner is due east. */
export function regularPolygon(centre: XZ, radius: number, sides: number, rotation = 0): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i < sides; i++) {
    const a = rotation + (2 * Math.PI * i) / sides;
    out.push([centre[0] + radius * Math.cos(a), centre[1] + radius * Math.sin(a)]);
  }
  return out;
}

/** A wall of constant thickness running just inside the outline: one mitred prism per edge, closed underneath when `bottom` is true (seen from below). */
export function addRingWall(b: GeometryBuilder, outline: readonly XZ[], y0: number, y1: number, thickness: number, color: Color, bottom = false): void {
  if (!positive(thickness)) return;
  const ring = cleanRing(outline);
  if (!ring) return;
  const n = ring.length;
  const inner = ring.map((v, i) => insetPoint(ring[(i + n - 1) % n]!, v, ring[(i + 1) % n]!, thickness));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    addPrism(b, [ring[i]!, ring[j]!, inner[j]!, inner[i]!], y0, y1, color, true, bottom);
  }
}

/**
 * How thick a solid looks from afar, metres: the middle one of its height, its length and its width, whichever way it is
 * turned. A sill 6 m long, 10 cm deep and 20 cm high is 20 cm thick; a slab is as thick as it is wide. A solid that
 * leans counts as thicker than it is.
 */
export function seenThickness(corners: readonly Vec3[]): number {
  const extent = (of: (p: Vec3) => number): number => {
    let least = Infinity, most = -Infinity;
    for (const p of corners) {
      const v = of(p);
      least = Math.min(least, v);
      most = Math.max(most, v);
    }
    return most - least;
  };
  let width = Infinity, length = 0;
  // The narrowest strip round its plan lies along the line between two of its corners.
  for (let i = 0; i < corners.length; i++) {
    for (let j = i + 1; j < corners.length; j++) {
      const dx = corners[j]![0] - corners[i]![0], dz = corners[j]![2] - corners[i]![2], n = Math.hypot(dx, dz);
      if (n < 1e-3) continue;
      const across = extent((p) => (p[0] * dz - p[2] * dx) / n);
      if (across >= width) continue;
      width = across;
      length = extent((p) => (p[0] * dx + p[2] * dz) / n);
    }
  }
  return width === Infinity ? 0 : [extent((p) => p[1]), width, length].sort((a, b) => a - b)[1]!;
}
