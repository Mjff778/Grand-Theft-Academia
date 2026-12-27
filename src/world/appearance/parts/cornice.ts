import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addRingWall, insetPoint, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A band standing `overhang` out of the outer walls of each chosen part, `height` tall, its top flush with that part's roof. */
    cornice: { parts: LocalXZ[]; height: number; overhang: number };
  }
}

export default {
  type: 'cornice',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.height, spec.overhang)) return;
    const colour = ctx.colour(spec, 'wall');
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(spec.parts))) {
      const n = ring.length;
      const outer = ring.map((v, i) => insetPoint(ring[(i + n - 1) % n]!, v, ring[(i + 1) % n]!, -spec.overhang));
      addRingWall(ctx.builder, outer, top - spec.height, top, spec.overhang, colour, true);
    }
  },
  check: (spec) => [...positiveFields(spec, ['height', 'overhang']), ...pointListFields(spec, ['parts'])],
  points: (spec) => pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside']),
} satisfies PartDef<'cornice'>;
