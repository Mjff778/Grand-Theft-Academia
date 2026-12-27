import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, pointListFields, positive, positiveFields } from '../primitives.ts';
import { orientedRect } from '../oriented-rect.ts';
import { pointList } from '../walls.ts';
import { centroid } from '../../ring.ts';
import type { XZ } from '../../ring.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A steep roof with a flat top, as on a French pavilion: over the bounding rectangle of `outline`, its four
     * slopes rise `height` to a flat top set `inset` metres in from every side; standing on the roof under the
     * outline's centre, or at `y`.
     */
    mansard: { outline: LocalXZ[]; height: number; inset: number; y?: number };
  }
}

/** Half the width of the outline's bounding rectangle, or NaN when the outline is not a list of points. */
function halfWidth(outline: unknown): number {
  const points = pointList(outline);
  return points.length < 3 ? NaN : orientedRect(points.map(([x, z]): XZ => [x, z])).halfWidth;
}

export default {
  type: 'mansard',
  far: true,
  build(spec, ctx) {
    const points = pointList(spec.outline);
    if (!positive(spec.height, spec.inset) || points.length < 3) return;
    const rect = orientedRect(points.map((p) => ctx.at(p)));
    if (!(spec.inset < rect.halfWidth)) return;
    const y0 = ctx.y(spec, centroid(points.map(([x, z]): XZ => [x, z])));
    const y1 = y0 + spec.height;
    const [ax, az] = rect.axis;
    const [cx, cz] = rect.centre;
    const corners = (hl: number, hw: number, y: number): Vec3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sl, sw]): Vec3 =>
      [cx + sl! * hl * ax - sw! * hw * az, y, cz + sl! * hl * az + sw! * hw * ax]);
    const base = corners(rect.halfLength, rect.halfWidth, y0);
    const top = corners(rect.halfLength - spec.inset, rect.halfWidth - spec.inset, y1);
    const colour = ctx.colour(spec, 'roof');
    const interior: Vec3 = [cx, (y0 + y1) / 2, cz];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      addOutward(ctx.builder, base[i]!, base[j]!, top[j]!, colour, interior);
      addOutward(ctx.builder, base[i]!, top[j]!, top[i]!, colour, interior);
    }
    addOutward(ctx.builder, top[0]!, top[1]!, top[2]!, colour, interior);
    addOutward(ctx.builder, top[0]!, top[2]!, top[3]!, colour, interior);
  },
  check(spec) {
    const out = [...positiveFields(spec, ['height', 'inset']), ...pointListFields(spec, ['outline'])];
    const half = halfWidth(spec.outline);
    if (positive(spec.inset, half) && spec.inset >= half) out.push(`inset ${spec.inset} must be less than half the outline's width (${half.toFixed(1)} m)`);
    return out;
  },
  points: (spec) => pointList(spec.outline).map((p, i) => [`outline[${i}]`, p, 'near']),
} satisfies PartDef<'mansard'>;
