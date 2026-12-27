import type { PartDef } from '../part-registry.ts';
import type { Vec3 } from '../../building-geometry.ts';
import type { Datum, WallSelector } from '../profile.ts';
import { addOutward, positive, positiveFields } from '../primitives.ts';
import { coveredTo, datumField, datumY, selectorFields, selectorPoints, wallFrame, wallsOf } from '../wall-features.ts';
import type { ResolvedBuilding, Wall } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A sloped skin leaning out of the walls, as the metal soffit that flares out under a deep overhanging fascia:
     * along each chosen wall it rises from the wall at `from` metres above `datum` (default the wall's ground;
     * 'base' counts from the part's base) to `out` metres in front of the wall at `to`, closed by a flat top. It is
     * cut at the wall top (leaning out less in proportion). At the wall's ends its top runs `out` past them, so the
     * skins of two walls meet on the mitre at an outside corner. Where another part of the building is built
     * against the wall above `from`, the skin leaves that stretch out. Default colour: the roof's.
     */
    wallFlare: WallSelector & { from: number; to: number; out: number; datum?: Datum };
  }
}

/** How finely (m) a wall is sampled for the parts built against it. */
const STEP = 0.25;

/** Stretches of the wall (u from, u to) that no other part covers above `y`. */
function freeRuns(rb: ResolvedBuilding, wall: Wall, y: number): { u0: number; u1: number }[] {
  const n = Math.max(1, Math.ceil(wall.length / STEP));
  const step = wall.length / n;
  const runs: { u0: number; u1: number }[] = [];
  let open = false;
  for (let k = 0; k < n; k++) {
    const free = coveredTo(rb, wall, (k + 0.5) * step) <= y + 1e-6;
    if (free && open) runs[runs.length - 1]!.u1 = (k + 1) * step;
    else if (free) runs.push({ u0: k * step, u1: (k + 1) * step });
    open = free;
  }
  return runs;
}

export default {
  type: 'wallFlare',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.out, spec.to) || !(spec.from >= 0) || !(spec.to > spec.from)) return;
    const colour = ctx.colour(spec, 'roof');
    for (const wall of wallsOf(ctx.rb, spec)) {
      const datum = datumY(ctx, wall, spec.datum);
      const y0 = datum + spec.from;
      const y1 = Math.min(wall.top, datum + spec.to);
      if (!(y1 > y0)) continue;
      const out = (spec.out * (y1 - y0)) / (spec.to - spec.from);
      const at = wallFrame(wall, 0);
      for (const run of freeRuns(ctx.rb, wall, y0)) {
        const a = run.u0 < STEP / 2 ? out : 0;                  // past the wall's own ends only
        const b = run.u1 > wall.length - STEP / 2 ? out : 0;
        const b0 = at(run.u0, y0, 0), b1 = at(run.u1, y0, 0);
        const w0 = at(run.u0, y1, 0), w1 = at(run.u1, y1, 0);
        const t0 = at(run.u0 - a, y1, out), t1 = at(run.u1 + b, y1, out);
        const all: Vec3[] = [b0, b1, w0, w1, t0, t1];
        const interior = [0, 1, 2].map((k) => all.reduce((s, p) => s + p[k]!, 0) / all.length) as unknown as Vec3;
        const tri = (p: Vec3, q: Vec3, r: Vec3) => addOutward(ctx.builder, p, q, r, colour, interior);
        tri(b0, b1, t1); tri(b0, t1, t0);   // the slope
        tri(w0, w1, t1); tri(w0, t1, t0);   // the flat top
        tri(b0, w0, t0); tri(b1, w1, t1);   // the ends
      }
    }
  },
  check: (spec) => {
    const out = [...selectorFields(spec), ...datumField(spec), ...positiveFields(spec, ['out', 'to'])];
    for (const name of ['from', 'to', 'out'] as const) if (spec[name] === undefined) out.push(`${name} is required`);
    if (spec.from !== undefined && !(typeof spec.from === 'number' && spec.from >= 0)) out.push(`from ${String(spec.from)} must be at least 0`);
    else if (typeof spec.from === 'number' && typeof spec.to === 'number' && !(spec.to > spec.from)) out.push(`to ${spec.to} must be above from ${spec.from}`);
    return out;
  },
  points: (spec) => selectorPoints(spec),
} satisfies PartDef<'wallFlare'>;
