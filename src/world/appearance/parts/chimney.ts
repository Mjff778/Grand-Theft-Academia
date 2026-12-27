import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addBox, pointListFields, positive, positiveFields } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A box standing on the roof; `width` runs east–west, `depth` north–south. */
    chimney: { at: LocalXZ[]; width: number; depth: number; height: number };
  }
}

export default {
  type: 'chimney',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.width, spec.depth, spec.height)) return;
    const colour = ctx.colour(spec, 'wall');
    for (const p of pointList(spec.at)) {
      const y0 = ctx.topAt(p);
      addBox(ctx.builder, ctx.at(p), [1, 0], spec.width, spec.depth, y0, y0 + spec.height, colour);
    }
  },
  check: (spec) => [...positiveFields(spec, ['width', 'depth', 'height']), ...pointListFields(spec, ['at'])],
  points: (spec) => pointList(spec.at).map((p, i) => [`at[${i}]`, p, 'inside']),
} satisfies PartDef<'chimney'>;
