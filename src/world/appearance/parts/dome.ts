import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addDome, addPrism, addPyramid, nonNegativeFields, pointFields, positive, positiveFields, regularPolygon } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A 16-sided drum (`drum` high, default 0), a half-ellipsoid dome on it and, optionally, a lantern (cylinder plus a small point) on top. */
    dome: { at: LocalXZ; radius: number; height: number; drum?: number; lantern?: { radius: number; height: number }; y?: number };
  }
}

const SIDES = 16;
const LANTERN_SIDES = 12;
const SHAFT = 0.6;   // share of the lantern's height taken by the cylinder

export default {
  type: 'dome',
  far: true,
  build(spec, ctx) {
    const drum = spec.drum ?? 0;
    if (!positive(spec.radius, spec.height) || !Number.isFinite(drum) || drum < 0 || !isPoint(spec.at)) return;
    const colour = ctx.colour(spec, 'roof');
    const lantern = spec.lantern && positive(spec.lantern.radius, spec.lantern.height) ? spec.lantern : null;
    const centre = ctx.at(spec.at);
    const y0 = ctx.y(spec, spec.at);
    const domeY = y0 + drum;
    if (drum > 0) addPrism(ctx.builder, regularPolygon(centre, spec.radius, SIDES), y0, domeY, colour, false);
    addDome(ctx.builder, centre, spec.radius, domeY, spec.height, colour, SIDES);
    if (!lantern) return;
    const apexY = domeY + spec.height;
    // Sink the cylinder into the dome down to where the dome is as wide as the lantern, so no gap shows.
    const ratio = Math.min(1, lantern.radius / spec.radius);
    const footY = domeY + spec.height * Math.sqrt(1 - ratio * ratio) - 0.05;
    const shaftTop = apexY + lantern.height * SHAFT;
    const outline = regularPolygon(centre, lantern.radius, LANTERN_SIDES);
    addPrism(ctx.builder, outline, Math.max(domeY, footY), shaftTop, colour);
    addPyramid(ctx.builder, outline, shaftTop, [centre[0], apexY + lantern.height, centre[1]], colour);
  },
  check: (spec) => [
    ...positiveFields(spec, ['radius', 'height']),
    ...nonNegativeFields(spec, ['drum']),
    ...pointFields(spec, ['at']),
    ...(typeof spec.lantern === 'object' && spec.lantern !== null ? positiveFields(spec.lantern, ['radius', 'height'], 'lantern.') : spec.lantern === undefined ? [] : ['lantern must be { radius, height }']),
  ],
  points: (spec) => (isPoint(spec.at) ? [['at', spec.at, spec.y === undefined ? 'inside' : 'near']] : []),
} satisfies PartDef<'dome'>;
