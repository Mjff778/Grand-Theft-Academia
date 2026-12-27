import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { MAX_REPEAT, addBox, addPrism, pointFields, positive, positiveFields, regularPolygon } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** `count` 12-sided columns evenly from `from` to `to`, with a beam (`beam` thick, default 0.6) across their tops. */
    colonnade: { from: LocalXZ; to: LocalXZ; count: number; radius: number; height: number; y?: number; beam?: number };
  }
}

const SIDES = 12;
const BEAM_WIDTH = 1.2;   // beam width as a multiple of the column diameter

export default {
  type: 'colonnade',
  far: true,
  build(spec, ctx) {
    const count = Math.min(MAX_REPEAT, Math.floor(spec.count));
    const beam = spec.beam ?? 0.6;
    if (!(count >= 1) || !positive(spec.radius, spec.height) || !isPoint(spec.from) || !isPoint(spec.to)) return;
    const from = ctx.at(spec.from);
    const to = ctx.at(spec.to);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (!(length > 0)) return;
    const colour = ctx.colour(spec, 'trim');
    const y0 = ctx.y(spec, spec.from);
    const y1 = y0 + spec.height;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      addPrism(ctx.builder, regularPolygon([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t], spec.radius, SIDES), y0, y1, colour);
    }
    if (positive(beam)) {
      addBox(ctx.builder, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], [(to[0] - from[0]) / length, (to[1] - from[1]) / length], length + 2 * spec.radius, 2 * spec.radius * BEAM_WIDTH, y1, y1 + beam, colour, true);   // seen from below between the columns
    }
  },
  check: (spec) => [...positiveFields(spec, ['radius', 'height', 'count', 'beam']), ...pointFields(spec, ['from', 'to'])],
  points: (spec) => (['from', 'to'] as const).filter((k) => isPoint(spec[k])).map((k) => [k, spec[k], spec.y === undefined ? 'inside' : 'near']),
} satisfies PartDef<'colonnade'>;
