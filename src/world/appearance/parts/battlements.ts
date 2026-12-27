import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { MAX_REPEAT, addBox, nonNegativeFields, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A row of merlons along every edge of the chosen parts' outer rings, flush with the outer wall. */
    battlements: { parts: LocalXZ[]; height: number; merlon: number; gap: number; depth?: number };
  }
}

export default {
  type: 'battlements',
  far: true,
  build(spec, ctx) {
    const depth = spec.depth ?? 0.5;
    if (!positive(spec.height, spec.merlon, depth) || !Number.isFinite(spec.gap) || spec.gap < 0) return;
    const colour = ctx.colour(spec, 'wall');
    const pitch = spec.merlon + spec.gap;
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(spec.parts))) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]!;
        const b = ring[(i + 1) % ring.length]!;
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const count = Math.min(MAX_REPEAT, Math.floor((length + spec.gap) / pitch));
        if (count < 1) continue;
        const dir: [number, number] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
        const start = (length - (count * spec.merlon + (count - 1) * spec.gap)) / 2 + spec.merlon / 2;
        for (let k = 0; k < count; k++) {
          const along = start + k * pitch;
          // Inside the wall: the outward normal of this edge is (dz, −dx).
          const centre: [number, number] = [a[0] + dir[0] * along - dir[1] * (depth / 2), a[1] + dir[1] * along + dir[0] * (depth / 2)];
          addBox(ctx.builder, centre, dir, spec.merlon, depth, top, top + spec.height, colour);
        }
      }
    }
  },
  check: (spec) => [...positiveFields(spec, ['height', 'merlon', 'depth']), ...nonNegativeFields(spec, ['gap']), ...pointListFields(spec, ['parts'])],
  points: (spec) => pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside']),
} satisfies PartDef<'battlements'>;
