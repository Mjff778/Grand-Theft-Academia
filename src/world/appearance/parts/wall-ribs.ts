import { standsOut, type PartDef } from '../part-registry.ts';
import type { Vec3 } from '../../building-geometry.ts';
import type { Datum, WallSelector } from '../profile.ts';
import { nonNegativeFields, positive, positiveFields } from '../primitives.ts';
import { addRelief, coveredTo, datumField, datumY, selectorFields, selectorPoints, wallFrame, wallsOf } from '../wall-features.ts';
import { columnCentres } from '../windows.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Vertical ribs standing `depth` out of the walls, `width` wide and `spacing` apart, centred on each wall
     * with at least `margin` (default 0) free at the ends; from `from` (default 0) to `to` (default the top)
     * metres above `datum` (default the wall's ground; 'base' counts from the part's base). Where another part of the building is built against the wall, the ribs
     * start above it.
     */
    wallRibs: WallSelector & { width: number; depth: number; spacing: number; margin?: number; from?: number; to?: number; datum?: Datum };
  }
}

export default {
  type: 'wallRibs',
  solid: (spec) => standsOut(spec.depth),
  build(spec, ctx) {
    const from = spec.from ?? 0;
    if (!positive(spec.width, spec.depth, spec.spacing) || !(from >= 0)) return;
    const colour = ctx.colour(spec, 'wall');
    const w = spec.width / 2;
    for (const wall of wallsOf(ctx.rb, spec)) {
      const datum = datumY(ctx, wall, spec.datum);
      const y1 = spec.to === undefined ? wall.top : Math.min(wall.top, datum + spec.to);
      for (const centre of columnCentres(wall.length, spec.width, spec.spacing, spec.margin ?? 0)) {
        const y0 = Math.max(datum + from, coveredTo(ctx.rb, wall, centre));
        if (!(y1 > y0)) continue;
        const at = wallFrame(wall, centre);
        const uv: [number, number][] = [[-w, y0], [w, y0], [w, y1], [-w, y1]];
        const back: Vec3[] = uv.map(([u, y]) => at(u, y, 0));
        const front: Vec3[] = uv.map(([u, y]) => at(u, y, spec.depth));
        addRelief(ctx.builder, back, front, colour);
      }
    }
  },
  check: (spec) => {
    const out = [...selectorFields(spec), ...datumField(spec), ...positiveFields(spec, ['width', 'depth', 'spacing', 'to']), ...nonNegativeFields(spec, ['margin', 'from'])];
    for (const name of ['width', 'depth', 'spacing'] as const) if (spec[name] === undefined) out.push(`${name} is required`);
    if (typeof spec.from === 'number' && typeof spec.to === 'number' && !(spec.to > spec.from)) out.push(`to ${spec.to} must be above from ${spec.from}`);
    return out;
  },
  points: (spec) => selectorPoints(spec),
} satisfies PartDef<'wallRibs'>;
