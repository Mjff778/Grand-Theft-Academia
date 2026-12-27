import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addPyramid, pointFields, positive, positiveFields, regularPolygon } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A four- or eight-sided cone; `width` is the distance between two opposite sides, with the sides facing the axes. */
    spire: { at: LocalXZ; width: number; height: number; sides: 4 | 8; y?: number };
  }
}

export default {
  type: 'spire',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.width, spec.height) || (spec.sides !== 4 && spec.sides !== 8) || !isPoint(spec.at)) return;
    const colour = ctx.colour(spec, 'roof');
    // Circumradius from the across-flats width; the rotation puts a flat, not a corner, on each axis.
    const radius = spec.width / 2 / Math.cos(Math.PI / spec.sides);
    const centre = ctx.at(spec.at);
    const y0 = ctx.y(spec, spec.at);
    addPyramid(ctx.builder, regularPolygon(centre, radius, spec.sides, Math.PI / spec.sides), y0, [centre[0], y0 + spec.height, centre[1]] satisfies Vec3, colour);
  },
  check: (spec) => [...positiveFields(spec, ['width', 'height']), ...(spec.sides === 4 || spec.sides === 8 ? [] : [`sides ${String(spec.sides)} must be 4 or 8`]), ...pointFields(spec, ['at'])],
  points: (spec) => (isPoint(spec.at) ? [['at', spec.at, spec.y === undefined ? 'inside' : 'near']] : []),
} satisfies PartDef<'spire'>;
