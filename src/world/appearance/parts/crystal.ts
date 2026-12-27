import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { DEFAULT_GLASS, parseColour } from '../palette.ts';
import { addOutward, positive, seenThickness } from '../primitives.ts';

/** A point of a crystal: building-local x and z (metres from the footprint centroid) and y, metres above the building's base. */
export type CrystalPoint = readonly [x: number, y: number, z: number];

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A solid with flat, slanted faces: the convex hull of `corners`, for a faceted volume no wall or roof can make (a
     * leaning prism, a prow cantilevered over the street). `bands` lay strips of glass on its faces: each runs from
     * `from` to `to` (points on or near one face, which picks the face nearest to their middle), `width` across, and is
     * clipped to that face. `glass` is the bands' colour (default the palette's glass). The corners at the foot (within
     * 2 m of the lowest) must lie on or by the building; the others may reach out past its walls.
     */
    crystal: { corners: CrystalPoint[]; bands?: { from: CrystalPoint; to: CrystalPoint; width: number }[]; glass?: string };
  }
}

const EPS = 1e-3;          // m: points this close to a face's plane lie on it
const BAND_PROUD = 0.05;   // m the glass stands off its face, so it never fights with it
const FOOT = 2;            // m above the lowest corner: corners up to here are the solid's foot, checked against the building

type V = [number, number, number];
const sub = (a: readonly number[], b: readonly number[]): V => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
const add = (a: readonly number[], b: readonly number[]): V => [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!];
const scale = (a: readonly number[], s: number): V => [a[0]! * s, a[1]! * s, a[2]! * s];
const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const cross = (a: readonly number[], b: readonly number[]): V => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
const unit = (a: readonly number[]): V => scale(a, 1 / Math.hypot(a[0]!, a[1]!, a[2]!));

/** One face of a hull: its outward unit normal, plane offset (normal · p on the face), and corners counter-clockwise seen from outside. */
export interface HullFace { normal: V; offset: number; corners: V[] }

const isTriple = (v: unknown): v is CrystalPoint =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));

/** Corners counter-clockwise around `normal`, as a 2-D convex hull in the face's plane (monotone chain). */
function faceRing(points: V[], normal: V): V[] {
  const e1 = unit(Math.abs(normal[1]) < 0.9 ? cross([0, 1, 0], normal) : cross([1, 0, 0], normal));
  const e2 = cross(normal, e1);
  const flat = points.map((p) => ({ p, s: dot(p, e1), t: dot(p, e2) })).sort((a, b) => a.s - b.s || a.t - b.t);
  const turn = (o: typeof flat[0], a: typeof flat[0], b: typeof flat[0]) => (a.s - o.s) * (b.t - o.t) - (a.t - o.t) * (b.s - o.s);
  const half = (list: typeof flat) => {
    const out: typeof flat = [];
    for (const q of list) {
      while (out.length >= 2 && turn(out[out.length - 2]!, out[out.length - 1]!, q) <= EPS * EPS) out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(flat), ...half([...flat].reverse())].map((q) => q.p);
}

/**
 * The faces of the convex hull of `points` (by brute force over every triple: a crystal has a few dozen corners at most).
 * Empty when the points are fewer than four or all lie in one plane.
 */
export function convexHull(points: readonly CrystalPoint[]): HullFace[] {
  const pts: V[] = [];
  for (const p of points) if (!pts.some((q) => Math.hypot(...sub(p, q)) < EPS)) pts.push([p[0], p[1], p[2]]);
  const faces = new Map<string, HullFace>();
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
    const raw = cross(sub(pts[j]!, pts[i]!), sub(pts[k]!, pts[i]!));
    if (Math.hypot(raw[0], raw[1], raw[2]) < EPS) continue;
    let normal = unit(raw);
    let offset = dot(normal, pts[i]!);
    // Most triples have points on both sides and are done with as soon as one of each is seen.
    let above = false, below = false;
    for (const p of pts) {
      const s = dot(normal, p) - offset;
      if (s > EPS) above = true;
      else if (s < -EPS) below = true;
      if (above && below) break;
    }
    if (above && below) continue;
    if (above) {
      normal = scale(normal, -1); offset = -offset;
    }
    const on = pts.flatMap((p, n) => (Math.abs(dot(normal, p) - offset) <= EPS ? [n] : []));
    const key = on.join(',');
    if (!faces.has(key)) faces.set(key, { normal, offset, corners: faceRing(on.map((n) => pts[n]!), normal) });
  }
  const list = [...faces.values()];
  // Every point on one side of a plane only happens for a flat set when all of them lie in it: no volume, no hull.
  return list.length >= 4 ? list : [];
}

/** The convex polygon `ring` (in one plane) cut down to the side of each edge of `clip` (same plane, counter-clockwise around `normal`). */
function clipTo(ring: V[], clip: V[], normal: V): V[] {
  let out = ring;
  for (let i = 0; i < clip.length && out.length > 0; i++) {
    const a = clip[i]!, b = clip[(i + 1) % clip.length]!;
    const inward = cross(normal, sub(b, a));
    const d = (p: V) => dot(inward, sub(p, a));
    const next: V[] = [];
    for (let k = 0; k < out.length; k++) {
      const p = out[k]!, q = out[(k + 1) % out.length]!;
      const dp = d(p), dq = d(q);
      if (dp >= 0) next.push(p);
      if ((dp >= 0) !== (dq >= 0)) next.push(add(p, scale(sub(q, p), dp / (dp - dq))));
    }
    out = next;
  }
  return out;
}

export default {
  type: 'crystal',
  far: true,
  thickness: (spec) => (Array.isArray(spec.bands) && spec.bands.length > 0) || !Array.isArray(spec.corners) || !spec.corners.every(isTriple)
    ? Infinity : seenThickness(spec.corners as readonly Vec3[]),
  build(spec, ctx) {
    if (!Array.isArray(spec.corners) || !spec.corners.every(isTriple)) return;
    const [ox, oz] = ctx.at([0, 0]);
    const world = (p: readonly number[]): V => [p[0]! + ox, ctx.rb.baseY + p[1]!, p[2]! + oz];
    const faces = convexHull(spec.corners.map(world));
    if (faces.length === 0) return;
    const all = faces.flatMap((f) => f.corners);
    const interior = scale(all.reduce((s, p) => add(s, p), [0, 0, 0] as V), 1 / all.length);
    const colour = ctx.colour(spec, 'wall');
    const fan = (ring: V[], c: Color, inside: V) => {
      for (let i = 1; i + 1 < ring.length; i++) addOutward(ctx.builder, ring[0]! as Vec3, ring[i]! as Vec3, ring[i + 1]! as Vec3, c, inside);
    };
    for (const f of faces) fan(f.corners, colour, interior);
    if (!Array.isArray(spec.bands)) return;
    const glass = new Color((typeof spec.glass === 'string' ? parseColour(spec.glass) : null) ?? DEFAULT_GLASS);
    for (const band of spec.bands) {
      if (typeof band !== 'object' || band === null || !isTriple(band.from) || !isTriple(band.to) || !positive(band.width)) continue;
      const from = world(band.from), to = world(band.to);
      const mid = scale(add(from, to), 0.5);
      const face = faces.reduce((best, f) => (Math.abs(dot(f.normal, mid) - f.offset) < Math.abs(dot(best.normal, mid) - best.offset) ? f : best));
      const onFace = (p: V) => sub(p, scale(face.normal, dot(face.normal, p) - face.offset));
      const a = onFace(from), b = onFace(to);
      if (Math.hypot(...sub(b, a)) < EPS) continue;
      const across = scale(unit(cross(face.normal, sub(b, a))), band.width / 2);
      // Counter-clockwise around the face's normal, like the face's own corners.
      const strip = clipTo([sub(a, across), sub(b, across), add(b, across), add(a, across)], face.corners, face.normal);
      if (strip.length < 3) continue;
      ctx.builder.glass(() => fan(strip.map((p) => add(p, scale(face.normal, BAND_PROUD))), glass, interior));
    }
  },
  check(spec) {
    const problems: string[] = [];
    if (!Array.isArray(spec.corners) || !spec.corners.every(isTriple)) problems.push('corners must be a list of [x, y, z] points');
    else if (convexHull(spec.corners).length === 0) problems.push('corners must not all lie in one plane (at least four, enclosing a volume)');
    if (spec.bands !== undefined) {
      if (!Array.isArray(spec.bands)) problems.push('bands must be a list');
      else spec.bands.forEach((band, i) => {
        if (typeof band !== 'object' || band === null) { problems.push(`bands[${i}] must be an object`); return; }
        if (!isTriple(band.from)) problems.push(`bands[${i}].from must be an [x, y, z] point`);
        if (!isTriple(band.to)) problems.push(`bands[${i}].to must be an [x, y, z] point`);
        if (!positive(band.width)) problems.push(`bands[${i}].width must be a positive number`);
      });
    }
    if (spec.glass !== undefined && (typeof spec.glass !== 'string' || parseColour(spec.glass) === null)) problems.push(`glass ${JSON.stringify(spec.glass)} must be a '#rrggbb' colour`);
    return problems;
  },
  // The foot (the corners within FOOT of the lowest) must stand on or by the building; the rest may lean out past it,
  // as a cantilevered prow does.
  points(spec) {
    if (!Array.isArray(spec.corners)) return [];
    const valid = spec.corners.flatMap((p, i) => (isTriple(p) ? [{ p, i }] : []));
    if (valid.length === 0) return [];
    const low = Math.min(...valid.map(({ p }) => p[1]));
    return valid.filter(({ p }) => p[1] <= low + FOOT).map(({ p, i }) => [`corners[${i}]`, [p[0], p[2]] as LocalXZ, 'near'] as const);
  },
} satisfies PartDef<'crystal'>;
