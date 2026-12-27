import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import { SURFACE_PATTERNS, surfaceHash } from '../../wall-surface.ts';
import { parseColour } from '../palette.ts';
import type { PartDef } from '../part-registry.ts';
import { positive, positiveFields } from '../primitives.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import { isPoint } from '../walls.ts';

/** An opening left out of a face: `u0` to `u1` m from its left end, `y0` to `y1` m above the building's base. */
export interface RunsOpening { u0: number; u1: number; y0: number; y1: number }
/** An upright face of brickwork: its ends on the plan (left first, as seen from outside), its foot and top above the building's base, and what is not brick in it. */
export interface RunsFace { left: LocalXZ; right: LocalXZ; y0: number; y1: number; open?: readonly RunsOpening[] }

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Brickwork laid in mixed tones: here and there in a wall of the 'brick' surface a run of one to `longest` (default 6)
     * bricks side by side in one course is of another colour, one of `colours`, taken in turn at random. `share` of all
     * bricks (0 to 0.6) are. With `every` over 1 most of them lie in each `every`-th course and a quarter as many in the
     * courses between, so that they read as separate dashes. The runs keep to the courses and the bricks of the surface's own pattern, which is counted in
     * world metres, and leave out the bricks cut by an opening. Each is one flat strip `out` (default 0.02) m in front of
     * the face, two triangles. The same face always gets the same runs; `seed` picks others. Drawn near the camera only,
     * never solid, no glass.
     */
    brickRuns: { faces: RunsFace[]; share: number; colours: string[]; longest?: number; every?: number; out?: number; seed?: number };
  }
}

const BRICK = SURFACE_PATTERNS.brick;
/** Never more than this many courses or bricks along on one face, so that a mistyped size cannot hang the build. */
const MAX_COUNT = 2000;
const MAX_SHARE = 0.6;
/** With `every`, the courses between have this much of what the main ones have. */
const BETWEEN = 0.25;
const colourOk = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const isOpening = (o: unknown): o is RunsOpening => typeof o === 'object' && o !== null && [(o as RunsOpening).u0, (o as RunsOpening).u1, (o as RunsOpening).y0, (o as RunsOpening).y1].every(Number.isFinite);
const isFace = (f: unknown): f is RunsFace => typeof f === 'object' && f !== null && isPoint((f as RunsFace).left) && isPoint((f as RunsFace).right)
  && Number.isFinite((f as RunsFace).y0) && Number.isFinite((f as RunsFace).y1) && (f as RunsFace).y1 > (f as RunsFace).y0
  && Math.hypot((f as RunsFace).right[0] - (f as RunsFace).left[0], (f as RunsFace).right[1] - (f as RunsFace).left[1]) > BRICK.length
  && ((f as RunsFace).open === undefined || (Array.isArray((f as RunsFace).open) && (f as RunsFace).open!.every(isOpening)));

type Spec = RoofPartTypes['brickRuns'] & RoofPartBase;
const longestOf = (spec: Spec): number => Math.floor(spec.longest ?? 6);

export default {
  type: 'brickRuns',
  solid: false,
  build(spec, ctx) {
    const { faces, share, colours } = spec, out = spec.out ?? 0.02, longest = longestOf(spec), every = spec.every ?? 1, seed = spec.seed ?? 0;
    if (!Array.isArray(faces) || !(share > 0 && share <= MAX_SHARE) || !Array.isArray(colours) || colours.length === 0 || !colours.every(colourOk) || !positive(out, longest, every) || !Number.isInteger(every) || !Number.isFinite(seed)) return;
    const tones = colours.map((c) => new Color(parseColour(c)!));
    // A run starts at a brick with this chance, so that runs of (longest + 1) / 2 bricks on average cover the share.
    const mean = (longest + 1) / 2, chance = (part: number): number => part / (part + mean * (1 - part));
    const main = Math.min(0.9, (share * every) / (1 + (every - 1) * BETWEEN)), starts = [chance(main), chance(main * BETWEEN)] as const;
    for (const face of faces) {
      if (!isFace(face)) continue;
      const l = ctx.at(face.left), r = ctx.at(face.right), width = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / width, uz = (r[1] - l[1]) / width;
      // Seen from outside, left to right, out of the wall is (−uz, ux); the pattern counts along (−nz, nx) = (−ux, −uz), from right to left.
      const nx = -uz, nz = ux, s0 = -(l[0] * ux + l[1] * uz), base = ctx.rb.baseY;
      const at = (s: number, y: number): Vec3 => { const u = s0 - s; return [l[0] + ux * u + nx * out, y, l[1] + uz * u + nz * out]; };
      const row0 = Math.ceil((base + face.y0) / BRICK.course - 1e-6), rows = Math.min(MAX_COUNT, Math.floor((base + face.y1) / BRICK.course + 1e-6) - row0);
      for (let row = row0; row < row0 + rows; row++) {
        const y0 = row * BRICK.course + BRICK.joint, y1 = (row + 1) * BRICK.course, shift = row * 0.5 * BRICK.length;
        const cuts = (face.open ?? []).filter((o) => o.y0 + base < y1 && o.y1 + base > y0);
        // Whole bricks from the right end (s0 − width) to the left one (s0).
        const col0 = Math.ceil((s0 - width + shift) / BRICK.length), cols = Math.min(MAX_COUNT, Math.floor((s0 + shift) / BRICK.length) - col0);
        const start = starts[row % every === 0 ? 0 : 1];
        const free = (col: number): boolean => { const b = s0 - (col * BRICK.length - shift), a = b - BRICK.length; return cuts.every((o) => b <= o.u0 || a >= o.u1); };
        for (let i = 0; i < cols; i++) {
          const col = col0 + i, key = row * 7 + seed;
          if (!free(col) || surfaceHash(col + 0.37, key) >= start) continue;
          const want = 1 + Math.floor(surfaceHash(col + 11.7, key + 3) * longest);
          let n = 1;
          while (n < want && i + n < cols && free(col + n)) n++;
          const a = col * BRICK.length - shift + BRICK.joint, b = (col + n) * BRICK.length - shift, tone = tones[Math.floor(surfaceHash(col + 5.1, key + 9) * tones.length)]!;
          // Counter-clockwise from outside: s runs from right to left there.
          const p = at(b, y0), q = at(a, y0), v = at(a, y1), w = at(b, y1);
          ctx.builder.addTriangle(p, q, v, tone); ctx.builder.addTriangle(p, v, w, tone);
          i += n;   // and at least one brick of the wall's own after a run
        }
      }
    }
  },
  check(spec) {
    const out = positiveFields(spec, ['longest', 'every', 'out']);
    if (!(typeof spec.share === 'number' && spec.share > 0 && spec.share <= MAX_SHARE)) out.push(`share ${String(spec.share)} must be over 0 and at most ${MAX_SHARE}`);
    if (spec.longest !== undefined && spec.longest < 1) out.push('longest must be at least 1');
    if (spec.every !== undefined && !Number.isInteger(spec.every)) out.push('every must be a whole number');
    if (spec.seed !== undefined && !Number.isFinite(spec.seed)) out.push('seed must be a number');
    if (!Array.isArray(spec.colours) || spec.colours.length === 0) out.push('colours must be a list of #rrggbb');
    else spec.colours.forEach((c: unknown, i) => { if (!colourOk(c)) out.push(`colours[${i}] "${String(c)}" must be #rrggbb`); });
    if (!Array.isArray(spec.faces) || spec.faces.length === 0) return [...out, 'faces must be a list of faces'];
    spec.faces.forEach((f: unknown, i) => { if (!isFace(f)) out.push(`faces[${i}] must have left and right as [x, z] points apart from each other, y1 over y0, and openings of numbers`); });
    return out;
  },
  points: (spec) => (Array.isArray(spec.faces) ? spec.faces : []).flatMap((f, i) => (isFace(f) ? [[`faces[${i}].left`, f.left, 'near'], [`faces[${i}].right`, f.right, 'near']] as [string, LocalXZ, 'near'][] : [])),
} satisfies PartDef<'brickRuns'>;
