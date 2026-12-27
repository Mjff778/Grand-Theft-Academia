import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import { surfaceHash } from '../../wall-surface.ts';
import { parseColour } from '../palette.ts';
import type { PartDef } from '../part-registry.ts';
import { positive, positiveFields } from '../primitives.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import { isPoint } from '../walls.ts';

/** An upright face strewn with flecks: its ends on the plan (left first, as seen from outside), its foot and top above the building's base. */
export interface FleckFace { left: LocalXZ; right: LocalXZ; y0: number; y1: number }

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Pebbles in a face of concrete, terrazzo chips, a mosaic with odd stones: about `density` flecks to the square metre, strewn
     * evenly but not in rows, each a small lozenge up to `size` m across, turned at random, in one of `colours`. They lie flat,
     * `out` (default 0.012) m in front of the face, two triangles each. The same face always gets the same flecks. Drawn near the
     * camera only, never solid, no glass.
     */
    flecks: { faces: FleckFace[]; density: number; size: number; colours: string[]; out?: number };
  }
}

/** Never more than this many flecks on one face, so that a mistyped density cannot hang the build. */
const MAX_FLECKS = 6000;
const colourOk = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const isFace = (f: unknown): f is FleckFace => typeof f === 'object' && f !== null && isPoint((f as FleckFace).left) && isPoint((f as FleckFace).right)
  && Number.isFinite((f as FleckFace).y0) && Number.isFinite((f as FleckFace).y1) && (f as FleckFace).y1 > (f as FleckFace).y0
  && Math.hypot((f as FleckFace).right[0] - (f as FleckFace).left[0], (f as FleckFace).right[1] - (f as FleckFace).left[1]) > 0.01;

export default {
  type: 'flecks',
  solid: false,
  build(spec: RoofPartTypes['flecks'] & RoofPartBase, ctx) {
    const { faces, density, size, colours } = spec, out = spec.out ?? 0.012;
    if (!Array.isArray(faces) || !positive(density, size, out) || !Array.isArray(colours) || colours.length === 0 || !colours.every(colourOk)) return;
    const tones = colours.map((c) => new Color(parseColour(c)!)), h = size / 2;
    for (const face of faces) {
      if (!isFace(face)) continue;
      const l = ctx.at(face.left), r = ctx.at(face.right), width = Math.hypot(r[0] - l[0], r[1] - l[1]), tall = face.y1 - face.y0, ux = (r[0] - l[0]) / width, uz = (r[1] - l[1]) / width;
      if (width < size || tall < size) continue;
      // One fleck to a cell of a grid, anywhere in it: even, but not in rows.
      const step = 1 / Math.sqrt(density), cols = Math.max(1, Math.round((width - size) / step)), rows = Math.max(1, Math.round((tall - size) / step)), y = ctx.rb.baseY + face.y0;
      if (cols * rows > MAX_FLECKS) continue;
      const at = (u: number, v: number): Vec3 => [l[0] + ux * u - uz * out, y + v, l[1] + uz * u + ux * out];
      for (let i = 0; i < cols * rows; i++) {
        const c = i % cols, k = Math.floor(i / cols), seed = (n: number): number => surfaceHash(c + n * 0.731 + l[0], k + n * 1.37 + y);
        const u = h + ((c + seed(1)) / cols) * (width - size), v = h + ((k + seed(2)) / rows) * (tall - size), turn = seed(3) * Math.PI, long = h * (0.7 + 0.3 * seed(4)), short = long * (0.5 + 0.4 * seed(5));
        const cos = Math.cos(turn), sin = Math.sin(turn), p = at(u + long * cos, v + long * sin), q = at(u - short * sin, v + short * cos), s = at(u - long * cos, v - long * sin), t = at(u + short * sin, v - short * cos), tone = tones[Math.floor(seed(6) * tones.length)]!;
        // Seen from outside, u to the right and v up: counter-clockwise.
        ctx.builder.addTriangle(p, q, s, tone); ctx.builder.addTriangle(p, s, t, tone);
      }
    }
  },
  check(spec) {
    const out = positiveFields(spec, ['density', 'size', 'out']);
    for (const name of ['density', 'size'] as const) if (spec[name] === undefined) out.push(`${name} is required`);
    if (!Array.isArray(spec.colours) || spec.colours.length === 0) out.push('colours must be a list of #rrggbb');
    else spec.colours.forEach((c: unknown, i) => { if (!colourOk(c)) out.push(`colours[${i}] "${String(c)}" must be #rrggbb`); });
    if (!Array.isArray(spec.faces) || spec.faces.length === 0) return [...out, 'faces must be a list of faces'];
    spec.faces.forEach((f: unknown, i) => {
      if (!isFace(f)) out.push(`faces[${i}] must have left and right as [x, z] points apart from each other, and y1 over y0`);
      else if (Math.hypot(f.right[0] - f.left[0], f.right[1] - f.left[1]) * (f.y1 - f.y0) * spec.density > MAX_FLECKS) out.push(`faces[${i}] would take more than ${MAX_FLECKS} flecks`);
    });
    return out;
  },
  points: (spec) => (Array.isArray(spec.faces) ? spec.faces : []).flatMap((f, i) => (isFace(f) ? [[`faces[${i}].left`, f.left, 'near'], [`faces[${i}].right`, f.right, 'near']] as [string, LocalXZ, 'near'][] : [])),
} satisfies PartDef<'flecks'>;
