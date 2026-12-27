import type { XZ } from '../../ring.ts';
import { pointList } from '../walls.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { MAX_REPEAT, addBox, addPrism, boxOutline, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** Square posts along the outer ring of each chosen part, joined by a top rail. */
    balustrade: { parts: LocalXZ[]; height: number; spacing?: number };
  }
}

const POST = 0.12;   // m, square posts and rail width
const RAIL = 0.08;   // m, rail thickness

export default {
  type: 'balustrade',
  build(spec, ctx) {
    const spacing = spec.spacing ?? 0.4;
    if (!positive(spec.height, spacing)) return;
    const colour = ctx.colour(spec, 'trim');
    const rail = Math.min(RAIL, spec.height);
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(spec.parts))) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!;
        const b = ring[(i + 1) % ring.length]!;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const dir: XZ = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
        const inward: XZ = [-dir[1], dir[0]];
        const at = (along: number): XZ => [a[0] + dir[0] * along + inward[0] * POST / 2, a[1] + dir[1] * along + inward[1] * POST / 2];
        addBox(ctx.builder, at(length / 2), dir, length, POST, top + spec.height - rail, top + spec.height, colour, true);   // the rail is seen from below between the posts
        if (spec.height <= rail) continue;
        // One post at the start of the edge, then every `spacing` metres; the next edge starts with the corner post.
        const count = Math.min(MAX_REPEAT, Math.ceil(length / spacing));
        for (let k = 0; k < count; k++) addPrism(ctx.builder, boxOutline(at(POST / 2 + k * (length / count)), dir, POST, POST), top, top + spec.height - rail, colour, false);   // the rail hides the top
      }
    }
  },
  check: (spec) => [...positiveFields(spec, ['height', 'spacing']), ...pointListFields(spec, ['parts'])],
  points: (spec) => pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside']),
} satisfies PartDef<'balustrade'>;
