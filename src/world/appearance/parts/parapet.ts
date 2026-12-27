import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addRingWall, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A low continuous wall around the outer ring of each chosen part. */
    parapet: { parts: LocalXZ[]; height: number; depth?: number };
  }
}

export default {
  type: 'parapet',
  build(spec, ctx) {
    const depth = spec.depth ?? 0.3;
    if (!positive(spec.height, depth)) return;
    const colour = ctx.colour(spec, 'wall');
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(spec.parts))) addRingWall(ctx.builder, ring, top, top + spec.height, depth, colour);
  },
  check: (spec) => [...positiveFields(spec, ['height', 'depth']), ...pointListFields(spec, ['parts'])],
  points: (spec) => pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside']),
} satisfies PartDef<'parapet'>;
