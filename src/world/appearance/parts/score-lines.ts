import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import { positiveFields } from '../primitives.ts';
import type { LocalXZ } from '../profile.ts';
import type { CrystalPoint } from './crystal.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Fine parallel lines laid over flat faces: the joints between the courses of poured concrete, the flutes of a ribbed
     * panel. Each face is a convex polygon in one plane, its corners counter-clockwise as seen from outside, upright or
     * leaning. `courses` run level, at whole multiples of `pitch` above the building's base (plus `start`), so that they
     * meet round a corner; `ribs` run up the face, `pitch` apart and centred on it. Every line is one flat strip `width`
     * across, clipped to its face and `out` m in front of it (default 0.02): two triangles for a line on an upright wall,
     * where a raised bar takes twelve. Corners near the ground must lie on or by the building. Drawn near the camera only and
     * never solid; no glass.
     */
    scoreLines: { faces: CrystalPoint[][]; dir: 'courses' | 'ribs'; pitch: number; width: number; start?: number; out?: number };
  }
}

type V = [number, number, number];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
const isTriple = (v: unknown): v is CrystalPoint => Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(n));
const isFace = (f: unknown): f is CrystalPoint[] => Array.isArray(f) && f.length >= 3 && f.every(isTriple);
const good = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
/** Never more than this many lines on one face, so that a bad pitch cannot hang the build. */
const MAX_LINES = 500;
/** m above the building's base: only corners this low are checked against the building. Lines higher up may lie on a bay
 *  that hangs out past its walls. */
const FOOT = 2;

/** The face's outward normal (Newell's method, so that corners in line do no harm), or null for a face without an area. */
function normalOf(face: readonly CrystalPoint[]): V | null {
  const n: V = [0, 0, 0];
  face.forEach((p, i) => {
    const q = face[(i + 1) % face.length]!;
    n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const l = Math.hypot(...n);
  return l < 1e-6 ? null : [n[0] / l, n[1] / l, n[2] / l];
}

/** What is left of a convex polygon where `along` · p lies between `lo` and `hi`. */
function band(ring: readonly CrystalPoint[], along: V, lo: number, hi: number): CrystalPoint[] {
  let out: readonly CrystalPoint[] = ring;
  for (const [sign, limit] of [[1, lo], [-1, -hi]] as const) {
    const next: CrystalPoint[] = [], d = (p: CrystalPoint): number => sign * dot(along, p) - limit;
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length]!, dp = d(p), dq = d(q);
      if (dp >= 0) next.push(p);
      if (dp >= 0 !== dq >= 0) { const t = dp / (dp - dq); next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); }
    });
    out = next;
  }
  return [...out];
}

export default {
  type: 'scoreLines',
  solid: false,
  build(spec, ctx) {
    const { faces, dir, pitch, width } = spec, start = spec.start ?? 0, out = spec.out ?? 0.02;
    if (!Array.isArray(faces) || !good(pitch) || !good(width) || !Number.isFinite(start) || !good(out) || (dir !== 'courses' && dir !== 'ribs')) return;
    const colour = ctx.colour(spec, 'wall'), [ox, oz] = ctx.at([0, 0]), b = ctx.builder;
    for (const face of faces) {
      const n = isFace(face) ? normalOf(face) : null;
      if (!n) continue;
      // Across the lines: straight up for courses, along the level line of the face for ribs. A floor or a ceiling has neither.
      const level = cross([0, 1, 0], n), l = Math.hypot(...level);
      if (l < 1e-3) continue;
      const along: V = dir === 'courses' ? [0, 1, 0] : [level[0] / l, level[1] / l, level[2] / l];
      const reach = face.map((p) => dot(along, p)), lo = Math.min(...reach), hi = Math.max(...reach);
      const first = dir === 'courses' ? start + Math.ceil((lo - start) / pitch) * pitch : (lo + hi) / 2 - (Math.floor((hi - lo) / pitch / 2 - 1e-6)) * pitch;
      for (let i = 0, at = first; at < hi && i < MAX_LINES; i++, at = first + i * pitch) {
        if (at - width / 2 < lo || at + width / 2 > hi) continue;
        const strip = band(face, along, at - width / 2, at + width / 2).map((p): Vec3 => [p[0] + ox + n[0] * out, p[1] + ctx.rb.baseY + n[1] * out, p[2] + oz + n[2] * out]);
        for (let k = 1; k + 1 < strip.length; k++) b.addTriangle(strip[0]!, strip[k]!, strip[k + 1]!, colour);
      }
    }
  },
  check(spec) {
    const out = positiveFields(spec, ['pitch', 'width', 'out']);
    for (const name of ['pitch', 'width'] as const) if (spec[name] === undefined) out.push(`${name} is required`);
    if (spec.start !== undefined && !Number.isFinite(spec.start)) out.push('start must be a number');
    if (spec.dir !== 'courses' && spec.dir !== 'ribs') out.push(`dir ${JSON.stringify(spec.dir)} must be 'courses' or 'ribs'`);
    if (!Array.isArray(spec.faces) || spec.faces.length === 0) return [...out, 'faces must be a list of faces'];
    spec.faces.forEach((face, i) => {
      if (!isFace(face)) { out.push(`faces[${i}] must be a list of at least three [x, y, z] points`); return; }
      const n = normalOf(face);
      if (!n) out.push(`faces[${i}] has no area`);
      else if (Math.abs(n[1]) > 0.999) out.push(`faces[${i}] lies flat: lines need an upright or leaning face`);
      else if (face.some((p) => Math.abs(dot(n, p) - dot(n, face[0]!)) > 0.05)) out.push(`faces[${i}] must lie in one plane`);
    });
    return out;
  },
  points(spec) {
    if (!Array.isArray(spec.faces)) return [];
    const corners = spec.faces.flatMap((face, i) => (isFace(face) ? face.map((p, j) => ({ p, label: `faces[${i}][${j}]` })) : []));
    return corners.filter(({ p }) => p[1] <= FOOT).map(({ p, label }) => [label, [p[0], p[2]] as LocalXZ, 'near'] as const);
  },
} satisfies PartDef<'scoreLines'>;
