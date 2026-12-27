import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { oneOf, pointListFields, positive, positiveFields } from '../primitives.ts';
import { orientedRect } from '../oriented-rect.ts';
import { pointList } from '../walls.ts';
import { centroid } from '../../ring.ts';
import type { XZ } from '../../ring.ts';
import { addPitchedRoof, RIDGES, ROOF_SHAPES } from './roof.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A pitched roof over one wing: over the bounding rectangle of `outline` (its corners, usually four),
     * standing on the roof under the outline's centre, or at `y`. For parts whose plan is an L or a U.
     */
    wingRoof: { outline: LocalXZ[]; shape: 'gabled' | 'hipped' | 'pyramid'; height: number; ridge?: 'long' | 'short'; y?: number };
  }
}

export default {
  type: 'wingRoof',
  far: true,
  build(spec, ctx) {
    const points = pointList(spec.outline);
    if (!positive(spec.height) || points.length < 3) return;
    const y0 = ctx.y(spec, centroid(points.map(([x, z]): XZ => [x, z])));
    addPitchedRoof(ctx.builder, orientedRect(points.map((p) => ctx.at(p))), y0, spec.height, spec.shape, spec.ridge, ctx.colour(spec, 'roof'));
  },
  check: (spec) => [...positiveFields(spec, ['height']), ...oneOf(spec, 'shape', ROOF_SHAPES, true), ...oneOf(spec, 'ridge', RIDGES), ...pointListFields(spec, ['outline'])],
  points: (spec) => pointList(spec.outline).map((p, i) => [`outline[${i}]`, p, 'near']),
} satisfies PartDef<'wingRoof'>;
