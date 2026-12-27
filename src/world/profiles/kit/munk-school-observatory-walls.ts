import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { exact, MAIN } from './munk-school-observatory-plan.ts';
import { ledgeWork } from './munk-school-observatory-ledges.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, corbels, face, ringStones, shaft, type Face } from './stonework.ts';

export const ROCK = '#a69a89', JOINT = '#908574', BIG = '#a49886', BIG_JOINT = '#887d6b', STONE = '#96876e', DARK_STONE = '#7c705c', CAP = '#625a4b';
export const WHITE = '#e4ddd0', GLASS = '#333b42', BLIND = '#a9aba6', COPPER = '#35463f', FLASHING = '#879a8e', IRON = '#2a2c2e';
const LEDGES = ['#b0a596', '#998f80', '#a79578', '#9e9382', '#b1a592', '#948876', '#a79981', '#aba08f'];

export type Pt = readonly [s: number, y: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = exact(a, b); return [p[0], y, p[1]]; };
export const hull = (colour: string, ...pts: (readonly [a: number, b: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => at3(a, b, y)) });
export const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [exact(a0, b0), exact(a1, b0), exact(a1, b1), exact(a0, b1)], y: y0, height: y1 - y0, colour });
export const course = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, surface: WallSurface, colour: string, mortar: string, depth = out + 0.1, closed = true): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, surface, mortar, colour, closed });
export const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});
export const plane = (l: readonly [number, number], r: readonly [number, number]): Face => {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  return face(exact(...l), exact(...r), exact((l[0] + r[0]) / 2 + db / n, (l[1] + r[1]) / 2 - da / n));
};

const LEDGE = ledgeWork(LEDGES);
export const ledges = LEDGE.lay, grains = LEDGE.parts;
let grain = 11;
const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };
export const rock = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, depth?: number): RoofPart => { ledges(F, s0, s1, y0, y1, out); return course(F, s0, s1, y0, y1, out, 'brick', ROCK, JOINT, depth); };

export const TABLE = { y0: 2.36, y1: 2.62 } as const;
export const foot = (F: Face, s0: number, s1: number, y0 = 0, over = 0): RoofPart[] => [
  course(F, s0 - over, s1 + over, y0, TABLE.y0, 0.08, 'rough-stone', BIG, BIG_JOINT), bar(F, s0 - over * 1.6, s1 + over * 1.6, TABLE.y0, TABLE.y1, 0.13, DARK_STONE),
];
export const eaves = (F: Face, s0: number, s1: number, ends: readonly [number, number] = [0, 0]): RoofPart[] => [
  bar(F, s0, s1, 9.24, 9.9, 0.07, STONE), bar(F, s0 - ends[0], s1 + ends[1], 9.9, 10.06, MAIN.over - 0.12, DARK_STONE), bar(F, s0 - ends[0], s1 + ends[1], 10.06, MAIN.eave, MAIN.over, COPPER, -0.3),
  ...corbels(F, s0 + 0.25, s1 - 0.25, 9.6, 0.3, 0.19, 0.38, 0.47, STONE),
];
export const pipe = (F: Face, s: number, y0: number, y1 = 10.06): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, y0, y1, 0.24, COPPER, 0.13), ...[1.5, 4.2, 6.8, 9].filter((y) => y > y0).map((y) => bar(F, s - 0.09, s + 0.09, y, y + 0.06, 0.25, COPPER, 0))]);

export interface Floor { sill: number; head: number; meet: number }
export const GROUND: Floor = { sill: 2.64, head: 4.57, meet: 3.63 }, TRANSOM: Floor = { sill: 4.83, head: 5.35, meet: 0 }, UPPER: Floor = { sill: 6.94, head: 9.16, meet: 8.33 };
const panes: StripWindow[] = [];
export const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, glass?: string): void => { panes.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(glass ? { glass } : {}) }); };
export const joinery = (): RoofPart[] => [{ type: 'stripWindows', windows: panes, bar: 0.085, deep: 0.055, out: 0.025, glass: GLASS, colour: WHITE }];
export function sash(F: Face, s: number, w: number, { sill, head, meet }: Floor, o: { shouldered?: boolean; tracery?: boolean; stone?: number } = {}): RoofPart[] {
  const l = s - w / 2, r = s + w / 2, { stone = 0.1 } = o, out: RoofPart[] = [];
  if (meet && chance() < 0.3) { pane(F, l, r, sill, meet + 0.042); pane(F, l, r, meet - 0.042, head, BLIND); } else pane(F, l, r, sill, head);
  if (meet) out.push(bar(F, l + 0.05, r - 0.05, meet - 0.035, meet + 0.035, 0.075, WHITE));
  if (o.shouldered) for (const k of [-1, 1]) {
    const c = Math.min(0.22, w * 0.21), e = Math.min(0.36, w * 0.36), block = (g: number, t: number, colour: string): RoofPart[] => { const p = (d: number, y: number): Pt => [s + k * (w / 2 - d), head - y]; return [F.solid([p(0, 0), p(c + g, 0), p(c + g, e * 0.3 + g), p(0, e * 0.3 + g)], -0.05, t, colour), F.solid([p(0, e * 0.25), p(c * 0.75 + g, e * 0.3 + g), p(c * 0.36 + g, e * 0.62 + g), p(c * 0.3 + g, e + g), p(0, e + g)], -0.05, t, colour)]; };
    out.push(...block(0, stone, STONE), ...block(0.065, 0.065, WHITE));
  }
  if (o.tracery) {
    const m = s, y = head - 0.24, g = 0.085, ring = (q: number, d: number): Pt => [m + (g + d) * Math.cos(q), y + (g + d) * Math.sin(q)];
    out.push(bar(F, m - 0.022, m + 0.022, meet, y - g, 0.07, WHITE), ...range(6).map((i) => { const a = (Math.PI * i) / 3, b = (Math.PI * (i + 1)) / 3; return F.solid([ring(a, 0), ring(b, 0), ring(b, 0.035), ring(a, 0.035)], 0, 0.07, WHITE); }));
  }
  return out;
}
const chequer = (F: Face, s: number, y0: number, y1: number): RoofPart => course(F, s - 0.125, s + 0.125, y0, y1, 0.13, 'brick', '#b0a698', JOINT, 0.1, false);
const teeth = (F: Face, s: number, k: 1 | -1, y0: number, y1: number): RoofPart[] => { const n = Math.max(1, Math.round((y1 - y0) / 0.74)), h = (y1 - y0) / n; return range(n).map((i) => bar(F, Math.min(s, s + k * 0.2), Math.max(s, s + k * 0.2), y0 + i * h, y0 + (i + 0.5) * h, 0.09, STONE)); };
export function bank(F: Face, at: readonly number[], w: number, edge: number, o: { ground?: boolean; upper?: boolean } = {}): RoofPart[] {
  const L = at[0]! - w / 2 - edge, R = at.at(-1)! + w / 2 + edge, out: RoofPart[] = [], fine: RoofPart[] = [], P = 0.1;
  const gaps = at.slice(1).map((s, i): [number, number] => [at[i]! + w / 2, s - w / 2]);
  const uprights = (y0: number, y1: number): void => { for (const [p, q] of [[L, L + edge], ...gaps, [R - edge, R]] as const) out.push(bar(F, p, q, y0, y1, P, STONE)); };
  if (o.ground ?? true) {
    uprights(TABLE.y1, TRANSOM.head); out.push(bar(F, L, R, TRANSOM.head, 5.71, P, STONE), bar(F, L + 0.1, R - 0.1, GROUND.head, TRANSOM.sill, P + 0.02, STONE));
    for (const s of at) fine.push(...sash(F, s, w, GROUND), ...sash(F, s, w, TRANSOM));
    for (const [p, q] of gaps) for (const [y0, y1] of [[3, 3.525], [3.9, 4.35], [4.875, 5.25]] as const) out.push(chequer(F, (p + q) / 2, y0, y1));
    fine.push(...teeth(F, L, -1, 2.62, 5.71), ...teeth(F, R, 1, 2.62, 5.71));
  }
  if (o.upper ?? true) {
    uprights(UPPER.sill - 0.02, 9.26); out.push(bar(F, L - 0.12, R + 0.12, 6.72, UPPER.sill, 0.19, DARK_STONE), bar(F, L, R, UPPER.head, 9.26, P, STONE));
    for (const s of at) fine.push(...sash(F, s, w, UPPER, { shouldered: true, tracery: true }));
    for (const [p, q] of gaps) for (const [y0, y1] of [[7.2, 7.65], [7.8, 8.25], [8.4, 8.85]] as const) out.push(chequer(F, (p + q) / 2, y0, y1));
    fine.push(...teeth(F, L, -1, 6.94, 9.2), ...teeth(F, R, 1, 6.94, 9.2));
  }
  return [...out, ...nearOnly(fine)];
}
export function twin(F: Face, s: number, w: number, y: number): RoofPart[] {
  const h = 1.72, half = w / 2, lw = 0.7, d = half - lw / 2, top = y + h + 0.55, fine: RoofPart[] = [], q = (i: number, g: number): Pt => { const a = -0.62 + (1.24 * i) / 9; return [s + (half + 0.32 + g) * (Math.sin(a) / Math.sin(0.62)), top - 0.18 + (0.42 + g) * ((Math.cos(a) - Math.cos(0.62)) / (1 - Math.cos(0.62)))]; };
  for (const k of [-1, 1]) {
    pane(F, s + k * d - lw / 2, s + k * d + lw / 2, y, y + h);
    fine.push(bar(F, s + k * d - lw / 2 + 0.05, s + k * d + lw / 2 - 0.05, y + h * 0.55, y + h * 0.55 + 0.07, 0.075, WHITE), ...ringStones(F, s + k * d, lw, y + h, DARK_STONE, { deep: 0.11, out: 0.17, k: 4, rise: 0.3 }), F.solid([[s + k * d - 0.09, y + h + 0.38], [s + k * d + 0.09, y + h + 0.38], [s + k * d, y + h + 0.53]], 0, 0.17, DARK_STONE));
  }
  return [
    bar(F, s - half - 0.27, s - half, y - 0.02, top, 0.1, STONE), bar(F, s + half, s + half + 0.27, y - 0.02, top, 0.1, STONE), bar(F, s - half, s + half, y + h, top, 0.1, STONE),
    ...shaft(F, s, y, y + h, 0.09, 0.16, STONE), ...nearOnly([...fine, ...range(9).map((i) => F.solid([q(i, 0), q(i + 1, 0), q(i + 1, 0.42), q(i, 0.42)], -0.02, 0.05, LEDGES[i % 3]!))]),
  ];
}
export function small(F: Face, s: number, w: number, y0: number, y1: number, meet = (y0 + y1) / 2): RoofPart[] {
  const g = 0.19;
  return nearOnly([
    ...sash(F, s, w, { sill: y0, head: y1, meet }, { shouldered: true, stone: 0.08 }), bar(F, s - w / 2 - g, s - w / 2, y0, y1 + 0.02, 0.08, STONE), bar(F, s + w / 2, s + w / 2 + g, y0, y1 + 0.02, 0.08, STONE),
    F.solid([[s - w / 2 - g, y1], [s + w / 2 + g, y1], [s + w / 2 + g, y1 + 0.16], [s, y1 + 0.34], [s - w / 2 - g, y1 + 0.16]], -0.05, 0.08, STONE), F.solid([[s - w * 0.32, y1 + 0.02], [s + w * 0.32, y1 + 0.02], [s, y1 + 0.17]], 0, 0.12, DARK_STONE),
    bar(F, s - w / 2 - 0.24, s + w / 2 + 0.24, y0 - 0.19, y0, 0.14, DARK_STONE),
  ]);
}
export const spandrel = (F: Face, s: number, r: number, spring: number, top: number, half: number, t0: number, out: number, colour: string, k = 8): RoofPart[] => range(k).map((i) => {
  const p = (j: number): Pt => { const a = (Math.PI * j) / k; return [s - r * Math.cos(a), spring + r * Math.sin(a)]; }, q = (j: number): number => (j === 0 ? s - half : j === k ? s + half : p(j)[0]), [a, b] = [p(i), p(i + 1)];
  return F.solid([a, b, [q(i + 1), top], [q(i), top], ...(i === 0 ? [[s - half, spring] as Pt] : []), ...(i === k - 1 ? [[s + half, spring] as Pt] : [])], t0, out, colour);
});
export const archSash = (F: Face, s: number, y: number, w: number, h: number): RoofPart[] => {
  const spring = y + h - w / 2;
  return [
    { ...F.solid(archOutline(s, y, w, spring, w / 2, 8), -0.05, 0.03, WHITE), glass: GLASS, bands: [{ from: F.at3(s, 0.03, y + 0.09), to: F.at3(s, 0.03, y + h), width: w - 0.18 }] },
    ...nearOnly([...ringStones(F, s, w - 0.16, spring, WHITE, { deep: 0.08, out: 0.09, k: 8, t0: 0 }), bar(F, s - w / 2, s + w / 2, y + h * 0.46, y + h * 0.46 + 0.06, 0.1, WHITE)]),
  ];
};
export const tiles = (faces: CrystalPoint[][], row: string, rib: string): RoofPart[] => [
  { type: 'scoreLines', faces, dir: 'ribs', pitch: 0.3, width: 0.1, out: 0.03, colour: rib }, { type: 'scoreLines', faces, dir: 'courses', pitch: 0.17, width: 0.022, out: 0.036, colour: row },
];
