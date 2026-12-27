import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addPrism, pointListFields, positive, positiveFields, seenThickness } from '../primitives.ts';
import { pointList } from '../walls.ts';
import { centroid } from '../../ring.ts';
import type { XZ } from '../../ring.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A solid block with a flat top: a corner tower, a dormer body, or a part the footprint data lacks. */
    block: { outline: LocalXZ[]; height: number; y?: number };
  }
}

export default {
  type: 'block',
  far: true,
  thickness: (spec) => seenThickness(pointList(spec.outline).flatMap(([x, z]) => [[x, 0, z], [x, spec.height, z]] as const)),
  build(spec, ctx) {
    const points = pointList(spec.outline);
    if (!positive(spec.height) || points.length < 3) return;
    const outline = points.map((p) => ctx.at(p));
    const y0 = ctx.y(spec, centroid(points.map(([x, z]): XZ => [x, z])));
    // A block given its own height may float (an archway, an overhang), so close its underside.
    addPrism(ctx.builder, outline, y0, y0 + spec.height, ctx.colour(spec, 'wall'), true, spec.y !== undefined);
  },
  check: (spec) => [...positiveFields(spec, ['height']), ...pointListFields(spec, ['outline'])],
  points: (spec) => pointList(spec.outline).map((p, i) => [`outline[${i}]`, p, 'near']),
} satisfies PartDef<'block'>;
