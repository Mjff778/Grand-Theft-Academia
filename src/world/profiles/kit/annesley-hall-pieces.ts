import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, corner, side, type AB } from './annesley-hall-plan.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, outer, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export { bar, disc, forward, range, type Pt };

export const BRICK = '#774a3a', MORTAR = '#8e7c6d', SHADE = '#603d30';
export const STONE = '#b3aa97', WORN = '#8f8775', ROUGH = '#b9b7ae', ROUGH_JOINT = '#928e84', TAN = '#8d7f69';
export const SASH = '#e4e1d8', BARS = '#d6d2c8', GLASS = '#2b3138';
export const SLATE = '#6b6e6b', SLATE_LINE = '#565856', RIDGE_LINE = '#51544f', DECK = '#5a5c5e', LEAD = '#75797b';
export const GREEN = '#2f4a42', PIPE = '#5a4238', IRON = '#232527', CONCRETE = '#a3a097', DARK = '#2c2f33', WOOD = '#6c412c';

const rot = (p: AB): LocalXZ => { const t = (17 * Math.PI) / 180; return [p[0] * Math.cos(t) + p[1] * Math.sin(t), p[1] * Math.cos(t) - p[0] * Math.sin(t)]; };
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart {
  const off = outer(path, out);
  return { type: 'wallCourse', path: path.map((p, i): LocalXZ => { const c = corner(...p), d = rot([off[i]![0] - p[0], off[i]![1] - p[1]]); return [c[0] + d[0], c[1] + d[1]]; }), y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true };
}
export const plinth = (path: readonly AB[], top = 1.2): RoofPart[] => [course(path, 0, top, 0.1, ROUGH, 'rough-stone', ROUGH_JOINT), course(path, top, top + 0.13, 0.075, STONE)];
export const brick = (F: Face, path: readonly Pt[], y0: number, y1: number, depth: number, closed = true, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour, closed });
export function chimney(a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart[] {
  const ring = (g: number, lo: number, hi: number, colour = BRICK): RoofPart => ({ type: 'wallCourse', path: ([[a0 - g, b0 - g], [a0 - g, b1 + g], [a1 + g, b1 + g], [a1 + g, b0 - g], [a0 - g, b0 - g]] as AB[]).map(([a, b]) => ab(a, b)), y: lo, height: hi - lo, depth: Math.min(a1 - a0, b1 - b0) / 2 + g - 0.02, colour, surface: 'brick', mortar: MORTAR });
  return [ring(0, y0, y1 - 0.75), ring(0.08, y1 - 0.75, y1 - 0.12), ...nearOnly([slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, y1 - 0.84, y1 - 0.75, SHADE), slab(a0 - 0.12, b0 - 0.12, a1 + 0.12, b1 + 0.12, y1 - 0.2, y1 - 0.12, WORN)]), slab(a0 - 0.03, b0 - 0.03, a1 + 0.03, b1 + 0.03, y1 - 0.12, y1, WORN)];
}

export interface Row { y0: number; y1: number; transom?: number; rail: number }
export const ROW = {
  ground: { y0: 2.05, y1: 4.65, transom: 3.72, rail: 2.88 }, second: { y0: 6.15, y1: 8.45, transom: 7.57, rail: 6.88 }, third: { y0: 10, y1: 11.85, rail: 10.92 },
  bay: { y0: 2.05, y1: 4.95, transom: 3.95, rail: 3 }, bay2: { y0: 6.5, y1: 8.9, transom: 7.98, rail: 7.24 }, attic: { y0: 10.05, y1: 11.95, rail: 11 },
  low: { y0: 9.8, y1: 11, rail: 10.4 }, small: { y0: 3.72, y1: 4.52, rail: 0 }, tower: { y0: 9.48, y1: 11.66, transom: 10.84, rail: 10.16 },
  chapel: { y0: 2.02, y1: 4.78, transom: 3.95, rail: 2.98 }, chapel2: { y0: 6.22, y1: 8.6, transom: 7.82, rail: 7.02 }, annex: { y0: 2.07, y1: 4.17, transom: 3.42, rail: 2.72 },
  cellar: { y0: 0.2, y1: 0.86, rail: 0 },
} as const satisfies Record<string, Row>;
const GAP = 0.14, FRAME = 0.075;
type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number): Quad => [F.at3(s0, 0, y0), F.at3(s1, 0, y0), F.at3(s1, 0, y1), F.at3(s0, 0, y1)];
function joinery() {
  const windows: StripWindow[] = [], stones: RoofPart[] = [], white: Quad[] = [], mullions: Quad[] = [], muntins: Quad[] = [], rails = new Map<string, Quad[]>();
  const level = (kind: string, y: number, q: Quad): void => { const k = `${kind} ${y.toFixed(3)}`; rails.set(k, [...(rails.get(k) ?? []), q]); };
  return {
    add(F: Face, s: number, row: Row, n = 2, w = 0.76, o: { bare?: boolean; plain?: boolean; sill?: boolean; head?: boolean; cols?: number; ear?: number } = {}): void {
      const W = n * w + (n - 1) * GAP, l = s - W / 2, r = s + W / 2, e = o.ear ?? 0.24, cols = o.cols ?? (w > 0.8 ? 3 : 2), { y0, y1, transom, rail } = row, pitch = w + GAP;
      windows.push({ left: F.at(l, 0), right: F.at(r, 0), y: y0, height: y1 - y0, lights: range(n).map(() => 1) });
      for (const i of range(n - 1)) { const m = l + (i + 1) * pitch - GAP / 2; white.push(quad(F, m - 0.2, m + 0.2, y0, y1)); if (!o.plain) mullions.push(quad(F, m - 0.2, m + 0.2, y0 + 0.02, y1 - 0.02)); }
      const across = quad(F, l + 0.03, r - 0.03, y0, y1), g = 0.03;
      for (const i of range(n)) for (const k of range(cols - 1)) { const m = l + i * pitch + FRAME + ((k + 1) * (w - 2 * FRAME)) / cols; muntins.push(quad(F, m - g, m + g, y0 + 0.05, y1 - 0.05)); }
      if (transom) { level('transom', transom, across); level('muntin', (transom + 0.09 + y1 - FRAME) / 2, across); }
      if (rail) { const top = transom ? transom - 0.09 : y1 - FRAME; level('rail', rail, across); level('muntin', (rail + 0.03 + top) / 2, across); level('muntin', (y0 + FRAME + rail - 0.03) / 2, across); } else level('muntin', (y0 + y1) / 2, across);
      if (o.bare) return;
      if (o.head !== false) stones.push(bar(F, l - e, r + e, y1 + 0.01, y1 + 0.25, 0.12, STONE), ...[l - e, r + 0.02].map((q) => bar(F, q, q + e - 0.02, y1 - 0.12, y1 + 0.01, 0.115, STONE)));
      if (o.sill !== false) stones.push(bar(F, l - e * 0.6, r + e * 0.6, y0 - 0.14, y0, 0.17, STONE));
      const mid = transom ?? 0; if (mid) stones.push(...[l - e + 0.02, r + 0.01].map((q) => bar(F, q, q + e - 0.03, mid - 0.08, mid + 0.08, 0.1, STONE)));
    },
    parts(): RoofPart[] {
      const one = 60, line = (faces: Quad[], dir: 'ribs' | 'courses', width: number, out: number, colour: string, start = 0): RoofPart => ({ type: 'scoreLines', faces, dir, pitch: one, width, out, colour, ...(dir === 'courses' ? { start } : {}) });
      const look = { transom: [0.2, 0.106, SASH], rail: [0.07, 0.104, SASH], muntin: [0.026, 0.074, BARS] } as const;
      return [
        { type: 'stripWindows', windows, bar: FRAME, deep: 0.1, out: 0.055, glass: GLASS, colour: SASH },
        line(white, 'ribs', GAP + 2 * FRAME, 0.108, SASH), line(mullions, 'ribs', GAP - 0.02, 0.125, BRICK), line(muntins, 'ribs', 0.026, 0.072, BARS),
        ...[...rails].map(([k, faces]) => { const [kind, y] = k.split(' ') as [keyof typeof look, string], [w, out, colour] = look[kind]; return line(faces, 'courses', w, out, colour, +y); }),
        ...nearOnly(stones),
      ];
    },
  };
}
export const SASHES = joinery();
export const slit = (F: Face, s: number, y0: number, y1: number, w = 0.28, louvre = true): RoofPart[] => nearOnly([
  bar(F, s - w / 2, s + w / 2, y0, y1, 0.012, louvre ? DARK : SHADE), bar(F, s - 0.36, s + 0.36, y1, y1 + 0.2, 0.06, STONE), bar(F, s - 0.32, s + 0.32, y0 - 0.14, y0, 0.12, STONE),
  ...(louvre ? range(7).map((i) => bar(F, s - w / 2, s + w / 2, y0 + ((i + 0.3) * (y1 - y0)) / 7, y0 + ((i + 0.75) * (y1 - y0)) / 7, 0.03, SASH)) : []),
]);
export const pipe = (F: Face, s: number, y0: number, y1: number): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, y0, y1, 0.14, PIPE, 0.04), ...range(Math.floor((y1 - y0) / 2.4) + 1).map((i) => bar(F, s - 0.08, s + 0.08, y0 + 0.5 + i * 2.4, y0 + 0.57 + i * 2.4, 0.15, PIPE)), F.solid([[s - 0.07, y1 - 0.1], [s + 0.07, y1 - 0.1], [s + 0.07, y1 + 0.35], [s - 0.07, y1 + 0.35]], 0.05, 0.42, PIPE)]);
