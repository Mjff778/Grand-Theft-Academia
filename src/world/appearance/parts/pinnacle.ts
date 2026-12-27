import type { Vec3 } from '../../building-geometry.ts';
import type { XZ } from '../../ring.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addBox, addPyramid, boxOutline, insetPoint, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A square shaft (60 % of the height) under a four-sided point. 'corners' = the convex corners of `parts` (interior angle under 160°). */
    pinnacle: { at: LocalXZ[] | 'corners'; parts?: LocalXZ[]; width: number; height: number; y?: number };
  }
}

const SHAFT = 0.6;                 // share of the height taken by the shaft
const MAX_TURN = Math.PI / 9;      // a corner turning less than 20° (interior angle ≥ 160°) is not a corner

export default {
  type: 'pinnacle',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.width, spec.height)) return;
    const colour = ctx.colour(spec, 'wall');
    const place = (centre: XZ, along: XZ, y0: number) => {
      const shaftTop = y0 + spec.height * SHAFT;
      addBox(ctx.builder, centre, along, spec.width, spec.width, y0, shaftTop, colour);
      addPyramid(ctx.builder, boxOutline(centre, along, spec.width, spec.width), shaftTop, [centre[0], y0 + spec.height, centre[1]] satisfies Vec3, colour);
    };
    if (spec.at !== 'corners') {
      for (const p of pointList(spec.at)) place(ctx.at(p), [1, 0], ctx.y(spec, p));
      return;
    }
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(pointList(spec.parts)))) {
      const n = ring.length;
      for (let i = 0; i < n; i++) {
        const prev = ring[(i + n - 1) % n]!;
        const v = ring[i]!;
        const next = ring[(i + 1) % n]!;
        const e1: XZ = [v[0] - prev[0], v[1] - prev[1]];
        const e2: XZ = [next[0] - v[0], next[1] - v[1]];
        const turn = Math.atan2(e1[0] * e2[1] - e1[1] * e2[0], e1[0] * e2[0] + e1[1] * e2[1]);   // > 0 where a counter-clockwise ring turns left, i.e. convex
        if (!(turn > MAX_TURN)) continue;
        place(insetPoint(prev, v, next, spec.width / 2), e2, spec.y !== undefined ? ctx.rb.baseY + spec.y : top);
      }
    }
  },
  check: (spec) => [
    ...positiveFields(spec, ['width', 'height']),
    ...(spec.at === 'corners'
      ? (!Array.isArray(spec.parts) || spec.parts.length === 0 ? ['parts is required when at is "corners"'] : pointListFields(spec, ['parts']))
      : Array.isArray(spec.at) ? pointListFields(spec, ['at']) : [`at must be "corners" or a list of [x, z] points, not ${JSON.stringify(spec.at)}`]),
    ...(spec.at !== 'corners' && spec.parts !== undefined ? pointListFields(spec, ['parts']) : []),
  ],
  points: (spec) => spec.at === 'corners'
    ? pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside'])
    : pointList(spec.at).map((p, i) => [`at[${i}]`, p, spec.y === undefined ? 'inside' : 'near']),
} satisfies PartDef<'pinnacle'>;
