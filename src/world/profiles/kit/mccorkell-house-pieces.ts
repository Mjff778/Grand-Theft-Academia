import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, corner, range, side, TURN, type AB, type P3 } from './mccorkell-house-plan.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, outer, piecesOn, type Pt } from './newman-centre-pieces.ts';
import { archOutline, ringStones, type Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export { bar, disc, forward, outer, type Pt };

export const BRICK = '#6e4b40', MORTAR = '#837067', SHADE = '#553930';
export const STONE = '#857163', WORN = '#8f7f72', ROCK = '#87786b', ROCK_JOINT = '#675b50';
export const TILE = '#935541', TILE_LINE = '#552c22', CONE = '#8e5341';
export const SLATE = '#454847', SLATE_LINE = '#313433', DECK = '#5d6463', LEAD = '#8b9294';
export const TRIM = '#2b302e', TRIM_LIGHT = '#363c3a', SAGE = '#4f5752', SAGE_DARK = '#3e4541';
export const FRAME = '#4b2b29', GLASS = '#2b3134', DOOR = '#4a2620', STEP = '#55332c', RAIL = '#62362f';
export const PEBBLE = '#a0856a', PEBBLE_DARK = '#6d5a4a', PLASTER = '#c1aa80', PANEL = '#b5a076', BEAM = '#543a32', IRON = '#1f2123';

const rot = (p: AB): LocalXZ => { const t = (TURN * Math.PI) / 180; return [p[0] * Math.cos(t) + p[1] * Math.sin(t), p[1] * Math.cos(t) - p[0] * Math.sin(t)]; };
export interface Course { surface?: WallSurface; mortar?: string; depth?: number; closed?: boolean }
export const BRICKWORK = { surface: 'brick', mortar: MORTAR } as const;
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, o: Course = {}): RoofPart {
  const off = outer(path, out);
  return { type: 'wallCourse', path: path.map((p, i): LocalXZ => { const c = corner(...p), d = rot([off[i]![0] - p[0], off[i]![1] - p[1]]); return [c[0] + d[0], c[1] + d[1]]; }), y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(o.surface ? { surface: o.surface } : {}), ...(o.mortar ? { mortar: o.mortar } : {}), closed: o.closed ?? true };
}
export const brick = (F: Face, path: readonly Pt[], y0: number, y1: number, depth: number, closed = true): RoofPart => ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, colour: BRICK, ...BRICKWORK, closed });
export const stack = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, g = 0): RoofPart => ({ type: 'wallCourse', path: ([[a0 - g, b0 - g], [a0 - g, b1 + g], [a1 + g, b1 + g], [a1 + g, b0 - g], [a0 - g, b0 - g]] as AB[]).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: Math.min(a1 - a0, b1 - b0) / 2 + g - 0.02, colour: BRICK, ...BRICKWORK });
export function gableBrick(F: Face, y0: number, left: (y: number) => number, right: (y: number) => number, top: number, depth = 0.3): RoofPart[] {
  const h = 0.24, n = Math.ceil((top - y0) / h);
  return range(n).flatMap((i): RoofPart[] => { const lo = y0 + i * h, hi = Math.min(top, lo + h), l = left(lo + 0.02), r = right(lo + 0.02); return r - l > 0.08 ? [brick(F, [[l, 0], [r, 0]], lo, hi + 0.003, depth, false)] : []; });
}

const FACES: (readonly P3[])[] = [];
export const lay = (...f: P3[]): void => { FACES.push(f); };
export const shingles = (): RoofPart => slates(FACES, 0.2, SLATE_LINE, { width: 0.018 });
export const ridge = (...ends: readonly (readonly [P3, P3])[]): RoofPart[] => nearOnly(ends.map(([p, q]) => hull(SLATE_LINE, ...[p, q].flatMap(([a, b, y]) => [[a - 0.09, b - 0.09, y - 0.05], [a + 0.09, b + 0.09, y - 0.05], [a - 0.09, b + 0.09, y - 0.05], [a + 0.09, b - 0.09, y - 0.05], [a, b, y + 0.06]] as const))));
export const horn = (a: number, b: number, y: number, da: number, db: number, k = 1): RoofPart[] => {
  const p = (d: number, v: number, w: number, r: number): P3[] => [[a + da * d - db * w, b + db * d + da * w, y + v], [a + da * d + db * w, b + db * d - da * w, y + v], [a + da * d - db * w, b + db * d + da * w, y + v + r], [a + da * d + db * w, b + db * d - da * w, y + v + r]];
  const run = [[-0.45, -0.06, 0.07, 0.1], [-0.05, 0.02, 0.08, 0.12], [0.1, 0.13, 0.07, 0.12], [0.17, 0.27, 0.06, 0.12], [0.1, 0.38, 0.05, 0.08]].map(([d, v, w, r]) => p(d! * k, v! * k, w!, r!));
  return run.slice(1).map((q, i) => hull(SLATE_LINE, ...run[i]!, ...q));
};
export function eaves(path: readonly AB[], y: number, h = 0.3): RoofPart[] {
  return path.slice(1).flatMap((q, i) => { const S = side(path[i]!, q), F = S.F, L = F.length; return [bar(F, 0, L, y - h, y - 0.06, 0.03, TRIM, -0.5), bar(F, -0.02, L + 0.02, y - 0.14, y + 0.03, 0.14, TRIM, 0), ...nearOnly([bar(F, 0, L, y - h - 0.06, y - h + 0.02, 0.0, TRIM_LIGHT, -0.12)])]; });
}
export function verge(F: Face, top: Pt, foot: Pt, t: number, deep = 0.42): RoofPart[] {
  const l = Math.hypot(foot[0] - top[0], foot[1] - top[1]), nx = (foot[1] - top[1]) / l, k = Math.sign(foot[0] - top[0]) || 1, down = (p: Pt, d: number): Pt => [p[0] + k * nx * d, p[1] - (Math.abs(foot[0] - top[0]) / l) * d];
  const cut = (d: number): Pt => [top[0], top[1] - (d * l) / Math.abs(foot[0] - top[0])], band = (d0: number, d1: number, t1: number, c: string): RoofPart & { type: 'crystal' } => F.solid([cut(d0), down(foot, d0), down(foot, d1), cut(d1)], t - 0.12, t1, c);
  return [band(-0.02, deep, t, TRIM), ...nearOnly([band(-0.04, deep * 0.32, t + 0.1, TRIM), band(deep * 0.36, deep * 0.62, t + 0.055, TRIM_LIGHT), band(deep * 0.68, deep, t + 0.03, TRIM)])];
}
export const corbel = (F: Face, s: number, y0: number, y1: number, out: number, w = 0.3, square = 0.35): RoofPart[] => {
  const n = 9, h = (y1 - square - y0) / n;
  return [F.solid([[s - w / 2, y1 - square], [s + w / 2, y1 - square], [s + w / 2, y1], [s - w / 2, y1]], -0.05, out, BRICK), hull(BRICK, ...[-1, 1].flatMap((k): P3[] => ([[0, y1 - square], [out - 0.06, y1 - square], [0.05, y0]] as const).map(([t, y]) => onPlan(F, s + (k * w) / 2, t, y)))), ...nearOnly([...range(n).map((i) => bar(F, s - w / 2 - 0.02, s + w / 2 + 0.02, y0 + i * h, y0 + (i + 0.62) * h, 0.08 + ((out - 0.05) * (i + 1)) / n, i ? BRICK : WORN)), bar(F, s - w / 2 - 0.01, s + w / 2 + 0.01, y1 - square - 0.02, y1, out + 0.01, BRICK)])];
};
export const onPlan = (F: Face, s: number, t: number, y: number): P3 => { const [x, , z] = F.at3(s, t, 0), r = (TURN * Math.PI) / 180, o = ab(0, 0), dx = x - o[0], dz = z - o[1]; return [dx * Math.cos(r) - dz * Math.sin(r), dx * Math.sin(r) + dz * Math.cos(r), y]; };

export interface Win {
  rail?: number; transom?: number;
  lights?: number; upper?: number; lower?: number; lead?: boolean;
  head?: number; sill?: boolean; out?: number; colour?: string;
}
function joinery() {
  const windows: StripWindow[] = [], fine: RoofPart[] = [], g = 0.085;
  return {
    add(F: Face, s0: number, s1: number, y0: number, y1: number, o: Win = {}): void {
      const n = o.lights ?? 1, w = (s1 - s0) / n, colour = o.colour ?? FRAME, top = o.transom ?? y1, line = (l: number, r: number, lo: number, hi: number, out = 0.12): void => { fine.push(bar(F, l, r, lo, hi, out, colour, 0)); };
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, lights: range(n).map(() => 1) });
      if (o.transom) line(s0, s1, o.transom - 0.06, o.transom + 0.06, 0.15);
      for (const i of range(n)) {
        const l = s0 + i * w + g, r = s0 + (i + 1) * w - g;
        if (o.rail) line(l, r, o.rail - 0.035, o.rail + 0.035, 0.135);
        for (const [cols, lo, hi] of [[o.upper ?? 1, o.rail ?? y0, top], [o.lower ?? 1, y0, o.rail ?? y0]] as const) for (const k of range(cols - 1)) { const m = l + ((k + 1) * (r - l)) / cols; line(m - 0.016, m + 0.016, lo, hi); }
        if (o.lead && o.transom) { for (const k of range(4)) { const m = l + ((k + 1) * (r - l)) / 5; line(m - 0.009, m + 0.009, o.transom + 0.06, y1 - g, 0.082); } for (const k of range(3)) { const y = o.transom + 0.06 + ((k + 1) * (y1 - g - o.transom - 0.06)) / 4; line(l, r, y - 0.009, y + 0.009, 0.082); } }
      }
      if (o.head) fine.push(bar(F, s0 - 0.2, s1 + 0.2, y1 + 0.01, y1 + 0.01 + o.head, 0.045, STONE));
      if (o.sill !== false) fine.push(bar(F, s0 - 0.12, s1 + 0.12, y0 - 0.16, y0, o.out ?? 0.13, WORN));
    },
    parts: (): RoofPart[] => [{ type: 'stripWindows', windows, bar: g, deep: 0.13, out: 0.066, glass: GLASS, colour: FRAME }, ...nearOnly(fine)],
  };
}
export const SASHES = joinery();
export function arched(F: Face, s: number, w: number, y: number, crown: number): RoofPart[] {
  const spring = crown - w / 2, rail = y + (spring - y) * 0.62, g = 0.085, frame: RoofPart = { ...F.solid(archOutline(s, y, w, spring, w / 2, 8), -0.05, 0.03, FRAME), glass: GLASS, bands: [{ from: F.at3(s, 0.03, y + g), to: F.at3(s, 0.03, crown - 0.02), width: w - 2 * g }] };
  return [frame, ...nearOnly([...ringStones(F, s, w - 2 * g, spring, FRAME, { deep: g, out: 0.13, k: 8, t0: 0 }), ...[-1, 1].map((k) => bar(F, ...([s + (k * w) / 2, s + k * (w / 2 - g)].sort((m, n) => m - n) as [number, number]), y, spring, 0.13, FRAME, 0)), bar(F, s - w / 2, s + w / 2, y, y + g, 0.13, FRAME, 0), bar(F, s - w / 2 + g, s + w / 2 - g, rail - 0.035, rail + 0.035, 0.11, FRAME, 0), ...ringStones(F, s, w, spring, '#7f4d3d', { deep: 0.24, out: 0.02, k: 10 })])];
}
export const pipe = (F: Face, s: number, y0: number, y1: number, colour = TRIM): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, y0, y1, 0.16, colour, 0.04), ...range(Math.floor((y1 - y0) / 2.2) + 1).map((i) => bar(F, s - 0.08, s + 0.08, y0 + 0.4 + i * 2.2, y0 + 0.46 + i * 2.2, 0.17, colour)), F.solid([[s - 0.06, y1 - 0.1], [s + 0.06, y1 - 0.1], [s + 0.06, y1 + 0.3], [s - 0.06, y1 + 0.3]], 0.05, 0.4, colour)]);
export const plane = (F: Face, pts: readonly Pt[], t = 0): CrystalPoint[] => pts.map(([s, y]) => F.at3(s, t, y));
