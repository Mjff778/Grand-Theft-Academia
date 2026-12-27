import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import { positiveFields } from '../primitives.ts';
import type { LocalXZ } from '../profile.ts';
import type { CrystalPoint } from './crystal.ts';

/** One flat face and the way its lines run: `ring` its corners, counter-clockwise as seen from outside; `along` a direction, laid on the face. */
export interface Facet { ring: CrystalPoint[]; along: CrystalPoint }

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Fine parallel lines laid over flat faces at any slant: the joints between the metal strips on a faceted building,
     * whose faces each have a direction of their own, or the bars of a leaning sheet of glass. The lines run `along`,
     * `pitch` apart from the middle of the face outwards, each one flat strip `width` across, clipped to its face and
     * `out` m in front of it (default 0.02). Level lines and lines straight up a face are scoreLines. Corners near the
     * ground must lie on or by the building. Drawn near the camera only and never solid; no glass.
     */
    facetLines: { faces: Facet[]; pitch: number; width: number; out?: number };
  }
}

type V = readonly [number, number, number];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V): V | null => { const l = Math.hypot(...a); return l < 1e-6 ? null : [a[0] / l, a[1] / l, a[2] / l]; };
const isTriple = (v: unknown): v is CrystalPoint => Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(n));
const isFacet = (f: unknown): f is Facet =>
  typeof f === 'object' && f !== null && Array.isArray((f as Facet).ring) && (f as Facet).ring.length >= 3 && (f as Facet).ring.every(isTriple) && isTriple((f as Facet).along);
/** Never more than this many lines on one face, so that a bad pitch cannot hang the build. */
const MAX_LINES = 500;
/** m above the building's base: only corners this low are checked against the building, as a face may hang out past its walls. */
const FOOT = 2;

/** The face's outward normal (Newell's method, so that corners in line do no harm), or null for a face without an area. */
function normalOf(ring: readonly CrystalPoint[]): V | null {
  let x = 0, y = 0, z = 0;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]!;
    x += (p[1] - q[1]) * (p[2] + q[2]); y += (p[2] - q[2]) * (p[0] + q[0]); z += (p[0] - q[0]) * (p[1] + q[1]);
  });
  return unit([x, y, z]);
}
/** The direction across the lines, in the face; null where the face has no area or the lines would stand off it. */
const acrossOf = (n: V | null, along: V): V | null => (n ? unit(cross(n, along)) : null);

/** What is left of a convex ring where `across` · p lies between `lo` and `hi`. */
function strip(ring: readonly CrystalPoint[], across: V, lo: number, hi: number): CrystalPoint[] {
  let out = [...ring];
  for (const [sign, limit] of [[1, lo], [-1, -hi]] as const) {
    const d = (p: CrystalPoint): number => sign * dot(across, p) - limit;
    out = out.flatMap((p, i) => {
      const q = out[(i + 1) % out.length]!, a = d(p), b = d(q), t = a / (a - b);
      const cut: CrystalPoint[] = (a >= 0) !== (b >= 0) ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]] : [];
      return a >= 0 ? [p, ...cut] : cut;
    });
  }
  return out;
}

export default {
  type: 'facetLines',
  solid: false,
  build(spec, ctx) {
    const { faces, pitch, width, out = 0.02 } = spec;
    if (!Array.isArray(faces) || ![pitch, width, out].every((n) => Number.isFinite(n) && n > 0)) return;
    const colour = ctx.colour(spec, 'wall'), [ox, oz] = ctx.at([0, 0]);
    for (const face of faces) {
      if (!isFacet(face)) continue;
      const n = normalOf(face.ring), across = acrossOf(n, face.along);
      if (!n || !across) continue;
      const reach = face.ring.map((p) => dot(across, p)), lo = Math.min(...reach), hi = Math.max(...reach), mid = (lo + hi) / 2;
      const k = Math.min(MAX_LINES / 2, Math.floor((hi - lo) / 2 / pitch));
      for (let i = -k; i <= k; i++) {
        const at = mid + i * pitch;
        if (at - width / 2 < lo || at + width / 2 > hi) continue;
        const line = strip(face.ring, across, at - width / 2, at + width / 2)
          .map((p): Vec3 => [p[0] + ox + n[0] * out, p[1] + ctx.rb.baseY + n[1] * out, p[2] + oz + n[2] * out]);
        for (let j = 1; j + 1 < line.length; j++) ctx.builder.addTriangle(line[0]!, line[j]!, line[j + 1]!, colour);
      }
    }
  },
  check(spec) {
    const problems = positiveFields(spec, ['pitch', 'width', 'out']);
    for (const name of ['pitch', 'width'] as const) if (spec[name] === undefined) problems.push(`${name} is required`);
    if (!Array.isArray(spec.faces) || spec.faces.length === 0) return [...problems, 'faces must be a list of faces'];
    spec.faces.forEach((face, i) => {
      if (!isFacet(face)) { problems.push(`faces[${i}] must have a ring of at least three [x, y, z] points and a direction along`); return; }
      const n = normalOf(face.ring);
      if (!n) problems.push(`faces[${i}] has no area`);
      else if (face.ring.some((p) => Math.abs(dot(n, p) - dot(n, face.ring[0]!)) > 0.05)) problems.push(`faces[${i}] must lie in one plane`);
      else if (!acrossOf(n, face.along)) problems.push(`faces[${i}].along must not stand straight off the face`);
    });
    return problems;
  },
  points(spec) {
    if (!Array.isArray(spec.faces)) return [];
    return spec.faces.flatMap((face, i) => (isFacet(face) ? face.ring.flatMap((p, j) => (p[1] <= FOOT ? [[`faces[${i}].ring[${j}]`, [p[0], p[2]] as LocalXZ, 'near'] as const] : [])) : []));
  },
} satisfies PartDef<'facetLines'>;
