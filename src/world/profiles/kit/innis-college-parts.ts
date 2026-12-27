import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { ab, freeFace, packFace, type AB } from './innis-college-plan.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

export type Crystal = RoofPart & { type: 'crystal' };
export type Pt = readonly [v: number, y: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const BRICK = '#98523a', MORTAR = '#a07a64';

export interface Line { F: Face; s(v: number): number }
export const line = (p: AB, q: AB, free = false): Line => { const k = p[1] === q[1] ? 0 : 1; return { F: (free ? freeFace : packFace)(p, q), s: p[0] !== q[0] && p[1] !== q[1] ? (v) => v : (v) => (v - p[k]) * Math.sign(q[k] - p[k]) }; };
export const p3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const solid = (L: Line, pts: readonly Pt[], t0: number, t1: number, colour: string): Crystal => L.F.solid(pts.map(([v, y]) => [L.s(v), y] as const), t0, t1, colour);
export const bar = (L: Line, v0: number, v1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): Crystal => solid(L, [[v0, y0], [v1, y0], [v1, y1], [v0, y1]], from, out, colour);
export const skin = (L: Line, y0: number, y1: number, colour: string, out = 0.05): Crystal => L.F.solid([[-out, y0], [L.F.length + out, y0], [L.F.length + out, y1], [-out, y1]], -0.05, out, colour);
export const quad = (L: Line, v0: number, v1: number, y0: number, y1: number, t: number): CrystalPoint[] => { const s0 = Math.min(L.s(v0), L.s(v1)), s1 = Math.max(L.s(v0), L.s(v1)); return [L.F.at3(s0, t, y0), L.F.at3(s1, t, y0), L.F.at3(s1, t, y1), L.F.at3(s0, t, y1)]; };
export const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y0, y1, colour);
export const hull = (pts: readonly (readonly [a: number, b: number, y: number])[], colour: string): Crystal => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => p3(a, b, y)) });
export const brick = (L: Line, v0: number, v1: number, y0: number, y1: number, out: number, colour = BRICK, surface: 'brick' | 'rough-stone' | 'fishscale' = 'brick', mortar = MORTAR): RoofPart => {
  const s0 = Math.min(L.s(v0), L.s(v1)), s1 = Math.max(L.s(v0), L.s(v1));
  return { type: 'wallCourse', path: [L.F.at(s0, out), L.F.at(s1, out)], y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), depth: +(out + 0.03).toFixed(3), surface, mortar, colour };
};
export const pier = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour = BRICK): RoofPart => ({
  type: 'wallCourse', path: ([[a0, b1], [a1, b1], [a1, b0], [a0, b0], [a0, b1]] as AB[]).map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(3), depth: 0.2, surface: 'brick', mortar: MORTAR, colour,
});

const beside = (pts: readonly AB[], d: number): AB[] => { const closed = pts.length > 2 && pts[0]![0] === pts.at(-1)![0] && pts[0]![1] === pts.at(-1)![1]; return pts.map((p, i) => {
  const before = i > 0 ? pts[i - 1] : closed ? pts.at(-2) : undefined, after = i < pts.length - 1 ? pts[i + 1] : closed ? pts[1] : undefined;
  const n = [[before, p], [p, after]].flatMap(([u, v]) => { if (!u || !v) return []; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [[(u[1] - v[1]) / l, (v[0] - u[0]) / l] as const]; });
  const x = n.reduce((t, q) => t + q[0], 0), y = n.reduce((t, q) => t + q[1], 0), k = d / (x * n[0]![0] + y * n[0]![1]);
  return [p[0] + x * k, p[1] + y * k];
}); };
export const cap = (pts: readonly AB[], y0: number, y1: number, colour: string, back = 0.28, out = 0.06): RoofPart[] => { const f = beside(pts, out), r = beside(pts, -back); return range(pts.length - 1).map((i) => block([f[i]!, f[i + 1]!, r[i + 1]!, r[i]!], y0, y1, colour)); };
export const ring = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b1], [a1, b1], [a1, b0], [a0, b0], [a0, b1]];
export const rail = (pts: readonly AB[], y: number, bars: readonly number[], colour: string, gap = 1.3, r = 0.025): RoofPart[] => nearOnly([...bars.flatMap((v) => cap(pts, y + v - r, y + v + r, colour, r, r)),
  ...pts.slice(1).flatMap(([a, b], i) => { const [a0, b0] = pts[i]!, n = Math.max(1, Math.round(Math.hypot(a - a0, b - b0) / gap)); return range(n + 1).map((j) => { const x = a0 + ((a - a0) * j) / n, z = b0 + ((b - b0) * j) / n; return box(x - r, z - r, x + r, z + r, y, y + Math.max(...bars), colour); }); })]);

export interface Glazier { win(L: Line, v0: number, v1: number, y0: number, y1: number, lights?: readonly number[], o?: { t?: number; bars?: readonly number[]; glass?: string }): void; parts(): RoofPart[] }
export const glazier = (frame: string, glass: string, o: { bar?: number; deep?: number; blind?: string } = {}): Glazier => {
  const { bar: w = 0.07, deep = 0.06, blind } = o, windows: StripWindow[] = [], bars: RoofPart[] = [];
  return {
    win(L, v0, v1, y0, y1, lights = [1], { t = 0, bars: at = [], glass: own } = {}) {
      const s0 = Math.min(L.s(v0), L.s(v1)), s1 = Math.max(L.s(v0), L.s(v1)), l = L.F.at3(s0, t, 0), r = L.F.at3(s1, t, 0), drawn = blind && [1, 3, 7, 8, 12, 14].includes(windows.length % 17);
      windows.push({ left: [l[0], l[2]], right: [r[0], r[2]], y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), lights, glass: own ?? (drawn ? blind : glass) });
      for (const y of at) bars.push(L.F.solid([[s0, y - w / 2], [s1, y - w / 2], [s1, y + w / 2], [s0, y + w / 2]], t, t + deep + 0.01, frame));
    },
    parts: () => [{ type: 'stripWindows', windows, bar: w, deep, out: 0.03, glass, colour: frame }, ...nearOnly(bars)],
  };
};
