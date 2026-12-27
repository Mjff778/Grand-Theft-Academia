import { standsOut, type PartDef } from '../part-registry.ts';
import type { Vec3 } from '../../building-geometry.ts';
import type { Datum, WallSelector } from '../profile.ts';
import { nonNegativeFields, positive, positiveFields } from '../primitives.ts';
import { addRelief, coveredTo, datumField, datumY, selectorFields, selectorPoints, wallFrame, wallsOf } from '../wall-features.ts';
import type { ResolvedBuilding, Wall } from '../walls.ts';
import { columnCentres } from '../windows.ts';

/** The windows the cladding leaves open: the same numbers as the facade rule on those walls. */
export interface CladdingWindows { width: number; height: number; spacing: number; margin?: number; firstSill: number; floorHeight: number }

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A skin of another material over the walls between `from` and `to` (default the wall top) metres above `datum`
     * (default the wall's ground; 'base' counts from the part's base), standing `depth` out: the metal panels over
     * the top storeys of a brick building, or a stone base under brick. Like a wall band it runs `depth` past both
     * ends of its wall and starts above any part built against the wall. With `windows` (the numbers of the facade
     * rule on those walls; `margin` default 1 m) it leaves an opening round each of the wall's windows, so they
     * show through.
     */
    wallCladding: WallSelector & { from: number; to?: number; depth: number; datum?: Datum; windows?: CladdingWindows };
  }
}

/** How finely (m) a wall is sampled for the parts built against it. */
const STEP = 0.25;
const DEFAULT_MARGIN = 1;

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

/** The stretches of [a, b] left between the `holes` (sorted, not overlapping). */
function between(a: number, b: number, holes: readonly [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  let at = a;
  for (const [h0, h1] of holes) {
    if (h1 <= at || h0 >= b) continue;
    if (h0 > at) out.push([at, h0]);
    at = Math.max(at, h1);
  }
  if (b > at) out.push([at, b]);
  return out;
}

function windowsValid(w: CladdingWindows | undefined): boolean {
  return w === undefined || (typeof w === 'object' && positive(w.width, w.height, w.spacing, w.floorHeight)
    && Number.isFinite(w.firstSill) && w.firstSill >= 0 && (w.margin === undefined || (Number.isFinite(w.margin) && w.margin >= 0)));
}

export default {
  type: 'wallCladding',
  solid: (spec) => standsOut(spec.depth),
  far: true,
  build(spec, ctx) {
    if (!positive(spec.depth) || !(Number.isFinite(spec.from) && spec.from >= 0)) return;
    if (spec.to !== undefined && !(Number.isFinite(spec.to) && spec.to > spec.from)) return;
    if (!windowsValid(spec.windows)) return;
    const colour = ctx.colour(spec, 'wall');
    const w = spec.windows;
    for (const wall of wallsOf(ctx.rb, spec)) {
      const datum = datumY(ctx, wall, spec.datum);
      const y0 = datum + spec.from;
      const y1 = Math.min(wall.top, spec.to === undefined ? Infinity : datum + spec.to);
      if (!(y1 > y0)) continue;
      const at = wallFrame(wall, 0);
      const columns: [number, number][] = w
        ? columnCentres(wall.length, w.width, w.spacing, w.margin ?? DEFAULT_MARGIN).map((c) => [c - w.width / 2, c + w.width / 2])
        : [];
      const rows: [number, number][] = [];
      if (w && columns.length > 0) {
        for (let sill = datum + w.firstSill; sill < y1; sill += w.floorHeight) {
          if (sill + w.height > y0) rows.push([sill, sill + w.height]);
        }
      }
      // Cut the skin into horizontal slabs at the window rows' sills and heads; the slabs inside a row skip the windows.
      const ys = [...new Set([y0, y1, ...rows.flat().filter((y) => y > y0 && y < y1)])].sort((a, b) => a - b);
      const runs = coverRuns(ctx.rb, wall, spec.depth);
      for (let k = 0; k + 1 < ys.length; k++) {
        const ya = ys[k]!;
        const yb = ys[k + 1]!;
        const mid = (ya + yb) / 2;
        const inRow = rows.some(([s, h]) => mid > s && mid < h);
        for (const run of runs) {
          const yFrom = Math.max(ya, run.cover);
          if (!(yb > yFrom)) continue;
          for (const [u0, u1] of between(run.u0, run.u1, inRow ? columns : [])) {
            const uv: [number, number][] = [[u0, yFrom], [u1, yFrom], [u1, yb], [u0, yb]];
            const back: Vec3[] = uv.map(([u, y]) => at(u, y, 0));
            const front: Vec3[] = uv.map(([u, y]) => at(u, y, spec.depth));
            addRelief(ctx.builder, back, front, colour);
          }
        }
      }
    }
  },
  check: (spec) => {
    const out = [...selectorFields(spec), ...datumField(spec), ...positiveFields(spec, ['depth']), ...nonNegativeFields(spec, ['from'])];
    if (spec.depth === undefined) out.push('depth is required');
    if (spec.from === undefined) out.push('from is required');
    if (spec.to !== undefined && !(typeof spec.to === 'number' && spec.to > spec.from)) out.push(`to ${String(spec.to)} must be above from ${String(spec.from)}`);
    const w = spec.windows;
    if (w !== undefined) {
      if (typeof w !== 'object' || w === null) out.push('windows must be { width, height, spacing, firstSill, floorHeight }');
      else {
        out.push(...positiveFields(w, ['width', 'height', 'spacing', 'floorHeight'], 'windows.'), ...nonNegativeFields(w, ['firstSill', 'margin'], 'windows.'));
        for (const name of ['width', 'height', 'spacing', 'firstSill', 'floorHeight'] as const) {
          if (w[name] === undefined) out.push(`windows.${name} is required`);
        }
      }
    }
    return out;
  },
  points: (spec) => selectorPoints(spec),
} satisfies PartDef<'wallCladding'>;
