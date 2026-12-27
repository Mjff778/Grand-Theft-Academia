import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { nonNegativeFields, oneOf, pointListFields, positive, positiveFields } from '../primitives.ts';
import { orientedRect } from '../oriented-rect.ts';
import { pointList } from '../walls.ts';
import { centroid } from '../../ring.ts';
import type { XZ } from '../../ring.ts';
import { addPitchedRoof, RIDGES } from './roof.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A pitched roof whose gable ends are masonry, as on a stone or brick building: over the bounding rectangle of
     * `outline`, standing on the roof under the outline's centre (or at `y`), the eaves and rakes reaching
     * `overhang` (default 0.4 m) past it with an underside darker than the roof. The two end triangles take the
     * wall colour (or `gable`), the slopes the roof colour (or `colour`). `shape` 'hipped' has no gables.
     */
    gableRoof: { outline: LocalXZ[]; height: number; shape?: 'gabled' | 'hipped'; ridge?: 'long' | 'short'; overhang?: number; gable?: string; y?: number };
  }
}

const SHAPES = ['gabled', 'hipped'];
const DEFAULT_OVERHANG = 0.4;
/** The eaves' underside, as on the automatic roofs (design spec 5.11). */
const SOFFIT_SHADE = 0.6;

export default {
  type: 'gableRoof',
  far: true,
  build(spec, ctx) {
    const points = pointList(spec.outline);
    const overhang = spec.overhang ?? DEFAULT_OVERHANG;
    if (!positive(spec.height) || points.length < 3 || !(Number.isFinite(overhang) && overhang >= 0)) return;
    const y0 = ctx.y(spec, centroid(points.map(([x, z]): XZ => [x, z])));
    const roof = ctx.colour(spec, 'roof');
    const gable = ctx.colour(spec.gable !== undefined ? { colour: spec.gable } : {}, 'wall');
    addPitchedRoof(ctx.builder, orientedRect(points.map((p) => ctx.at(p))), y0, spec.height, spec.shape ?? 'gabled', spec.ridge, roof, {
      overhang, gableColour: gable, soffitColour: roof.clone().multiplyScalar(SOFFIT_SHADE),
    });
  },
  check: (spec) => [
    ...positiveFields(spec, ['height']), ...nonNegativeFields(spec, ['overhang']),
    ...oneOf(spec, 'shape', SHAPES), ...oneOf(spec, 'ridge', RIDGES), ...pointListFields(spec, ['outline']),
    ...(spec.gable !== undefined && !/^#[0-9a-f]{6}$/i.test(String(spec.gable)) ? [`gable "${String(spec.gable)}" must be a colour like #a1b2c3`] : []),
  ],
  points: (spec) => pointList(spec.outline).map((p, i) => [`outline[${i}]`, p, 'near']),
} satisfies PartDef<'gableRoof'>;
