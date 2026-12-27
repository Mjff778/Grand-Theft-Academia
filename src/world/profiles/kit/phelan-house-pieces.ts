import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, outer, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import { ab, corner, side, type AB } from './phelan-house-plan.ts';
import { ringStones, type Face } from './stonework.ts';

export const { hull, prism, slab, slates, pitched, fence } = piecesOn({ ab, side });
export { bar, disc, forward, range, type Pt };

export const BRICK = '#654e40', MORTAR = '#726253', SHADE = '#4b392f';
export const STONE = '#6a5e54', RED_STONE = '#7b6153', BASE = '#7d6c5d', STEP = '#8f8a80';
export const CREAM = '#cfc6b3', SOFFIT = '#dccfda', SHINGLE = '#c9c3b4', SASH = '#d6cfbf', GLASS = '#2b3138';
export const WOOD = '#5d3b2e', DARK_WOOD = '#4a322a', LEAD = '#727776', METAL = '#3f3835', ROOF = '#4c4c4b', ROOF_LINE = '#3e3e3e', IRON = '#26282a', RUST = '#4e352c';
export const SIDING = '#66594f', MEMBRANE = '#7d5f50', DARK = '#26292c', GREEN = '#3c423f';

export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart {
  const off = outer(path, out), o0 = ab(0, 0);
  return {
    type: 'wallCourse', y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true,
    path: path.map((p, i) => { const c = corner(...p), d = ab(off[i]![0] - p[0], off[i]![1] - p[1]); return [c[0] + d[0] - o0[0], c[1] + d[1] - o0[1]]; }),
  };
}
export const brick = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0, depth = 0.3, closed = false): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour: BRICK, closed });

export interface Arch { at: number; r: number; spring: number }
export function pierced(F: Face, L: number, arches: readonly Arch[], sill: number, top: number, thick: number): RoofPart[] {
  const rows = 4, out: RoofPart[] = [], crown = Math.max(...arches.map((q) => q.spring + q.r)), levels = [sill, ...new Set(arches.flatMap(({ r, spring }) => range(rows + 1).map((i) => +(spring + (r * i) / rows).toFixed(4))))].sort((p, q) => p - q);
  if (sill > 0) out.push(brick(F, 0, L, 0, sill, 0, thick));
  for (const [i, y0] of levels.slice(0, -1).entries()) {
    let s = 0;
    for (const { at, r, spring } of arches) { const h = y0 <= spring ? r : Math.sqrt(Math.max(0, r * r - (y0 - spring) ** 2)); if (at - h > s + 0.02) out.push(brick(F, s, at - h, y0, levels[i + 1]!, 0, thick)); s = at + h; }
    if (L > s + 0.02) out.push(brick(F, s, L, y0, levels[i + 1]!, 0, thick));
  }
  out.push(brick(F, 0, L, crown, top, 0, thick));
  for (const { at, r, spring } of arches) out.push(...nearOnly([...ringStones(F, at, 2 * r, spring, BRICK, { deep: 0.19, out: 0.03, k: 8, t0: -thick }), ...ringStones(F, at, 2 * r + 0.38, spring, SHADE, { deep: 0.045, out: 0.055, k: 8, t0: 0 })]));
  return out;
}

function joinery() {
  const windows: StripWindow[] = [], extra: RoofPart[] = [];
  return {
    add(F: Face, s0: number, s1: number, y0: number, y1: number, o: { rail?: number; sill?: boolean; leaded?: boolean; bars?: readonly [cols: number, rows: number]; lights?: number } = {}): void {
      const rail = o.rail ?? 0.5, y = y0 + (y1 - y0) * rail;
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(o.lights ? { lights: range(o.lights).map(() => 1) } : {}) });
      extra.push(bar(F, s0 - 0.05, s1 + 0.05, y1 - 0.01, y1 + 0.05, 0.03, DARK, 0), bar(F, s0 - 0.05, s0 + 0.01, y0, y1, 0.03, DARK, 0), bar(F, s1 - 0.01, s1 + 0.05, y0, y1, 0.03, DARK, 0));
      if (rail) extra.push(bar(F, s0 + 0.04, s1 - 0.04, y - 0.03, y + 0.03, 0.1, SASH, 0));
      if (o.sill !== false) extra.push(bar(F, s0 - 0.12, s1 + 0.12, y0 - 0.17, y0, 0.12, STONE));
      if (o.leaded) {
        const l = s0 + 0.065, w = s1 - s0 - 0.13, lo = y + 0.03, h = y1 - 0.065 - lo, n = Math.max(2, Math.round(w / 0.24)), m = Math.max(2, Math.round(h / 0.3)), t = 0.007;
        for (const k of range(n + m - 1)) for (const d of [1, -1]) {
          const i0 = Math.min(k + 1, n), j0 = k + 1 - i0, j1 = Math.min(k + 1, m), i1 = k + 1 - j1, s = (i: number): number => (d > 0 ? l + (i * w) / n : l + w - (i * w) / n), v = (j: number): number => lo + (j * h) / m;
          extra.push(F.solid([[s(i0), v(j0) - t], [s(i0), v(j0) + t], [s(i1), v(j1) + t], [s(i1), v(j1) - t]], 0.04, 0.062, LEAD));
        }
      }
      if (o.bars) { const [c, r] = o.bars; for (const i of range(c - 1)) { const s = s0 + ((i + 1) * (s1 - s0)) / c; extra.push(bar(F, s - 0.014, s + 0.014, y0 + 0.05, y1 - 0.05, 0.085, SASH, 0)); } for (const i of range(r - 1)) { const v = y0 + ((i + 1) * (y1 - y0)) / r; extra.push(bar(F, s0 + 0.05, s1 - 0.05, v - 0.014, v + 0.014, 0.085, SASH, 0)); } }
    },
    parts: (): RoofPart[] => [{ type: 'stripWindows', windows, bar: 0.065, deep: 0.075, out: 0.035, glass: GLASS, colour: SASH }, ...nearOnly(extra)],
  };
}
export const SASHES = joinery();
export const pipe = (F: Face, s: number, y0: number, y1: number, colour = GREEN, neck = 0.5): RoofPart[] => nearOnly([
  bar(F, s - 0.05, s + 0.05, y0, y1, 0.14, colour, 0.04), ...range(Math.floor((y1 - y0) / 2.2)).map((i) => bar(F, s - 0.075, s + 0.075, y0 + 1 + i * 2.2, y0 + 1.06 + i * 2.2, 0.15, colour)),
  ...(neck ? [F.solid([[s - 0.05, y1 - 0.06], [s + 0.05, y1 - 0.06], [s + 0.05, y1 + 0.3], [s - 0.05, y1 + 0.3]], 0.05, neck, colour)] : []),
]);
