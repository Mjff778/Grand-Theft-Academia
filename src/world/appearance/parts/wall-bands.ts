import { standsOut, type PartDef } from '../part-registry.ts';
import type { Vec3 } from '../../building-geometry.ts';
import type { Datum, WallSelector } from '../profile.ts';
import { positive, positiveFields } from '../primitives.ts';
import { addRelief, coveredTo, datumField, datumY, selectorFields, selectorPoints, wallFrame, wallsOf } from '../wall-features.ts';
import type { ResolvedBuilding, Wall } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Horizontal bands standing `depth` out of the walls along their whole length, as stone string courses or the
     * metal spandrels between ribbon windows: each `[from, to]` in `bands` is one band between those heights, in
     * metres above `datum` (default the wall's ground; 'base' counts from the part's base), cut at the wall top.
     * Each band runs `depth` past both ends of its wall, so the bands of two walls close an outside corner. Where
     * another part of the building is built against the wall, the band starts above it.
     */
    wallBands: WallSelector & { bands: [number, number][]; depth: number; datum?: Datum };
  }
}

/** How finely (m) a wall is sampled for the parts built against it. */
const STEP = 0.25;

/** Stretches of the wall (u from, u to) with the height another part covers it to, the ends pushed out by `ext`. */
function coverRuns(rb: ResolvedBuilding, wall: Wall, ext: number): { u0: number; u1: number; cover: number }[] {
  const n = Math.max(1, Math.ceil(wall.length / STEP));
  const step = wall.length / n;
  const runs: { u0: number; u1: number; cover: number }[] = [];
  for (let k = 0; k < n; k++) {
    const cover = coveredTo(rb, wall, (k + 0.5) * step);
    const last = runs[runs.length - 1];
    if (last && Math.abs(last.cover - cover) < 1e-6) last.u1 = (k + 1) * step;
    else runs.push({ u0: k * step, u1: (k + 1) * step, cover });
  }
  runs[0]!.u0 = -ext;
  runs[runs.length - 1]!.u1 = wall.length + ext;
  return runs;
}

const isBand = (b: unknown): b is [number, number] =>
  Array.isArray(b) && b.length === 2 && b.every((v) => typeof v === 'number' && Number.isFinite(v));

export default {
  type: 'wallBands',
  solid: (spec) => standsOut(spec.depth),
  far: true,
  build(spec, ctx) {
    if (!positive(spec.depth) || !Array.isArray(spec.bands)) return;
    const bands = spec.bands.filter((b) => isBand(b) && b[0] >= 0 && b[1] > b[0]);
    if (bands.length === 0) return;
    const colour = ctx.colour(spec, 'wall');
    for (const wall of wallsOf(ctx.rb, spec)) {
      const datum = datumY(ctx, wall, spec.datum);
      const at = wallFrame(wall, 0);
      const runs = coverRuns(ctx.rb, wall, spec.depth);
      for (const [from, to] of bands) {
        const y1 = Math.min(wall.top, datum + to);
        for (const run of runs) {
          const y0 = Math.max(datum + from, run.cover);
          if (!(y1 > y0)) continue;
          const uv: [number, number][] = [[run.u0, y0], [run.u1, y0], [run.u1, y1], [run.u0, y1]];
          const back: Vec3[] = uv.map(([u, y]) => at(u, y, 0));
          const front: Vec3[] = uv.map(([u, y]) => at(u, y, spec.depth));
          addRelief(ctx.builder, back, front, colour);
        }
      }
    }
  },
  check: (spec) => {
    const out = [...selectorFields(spec), ...datumField(spec), ...positiveFields(spec, ['depth'])];
    if (spec.depth === undefined) out.push('depth is required');
    if (!Array.isArray(spec.bands) || spec.bands.length === 0) out.push('bands must be a list of [from, to] heights');
    else spec.bands.forEach((b, i) => {
      if (!isBand(b)) out.push(`bands[${i}] must be [from, to]`);
      else if (!(b[0] >= 0)) out.push(`bands[${i}] from ${b[0]} must be at least 0`);
      else if (!(b[1] > b[0])) out.push(`bands[${i}] to ${b[1]} must be above from ${b[0]}`);
    });
    return out;
  },
  points: (spec) => selectorPoints(spec),
} satisfies PartDef<'wallBands'>;
