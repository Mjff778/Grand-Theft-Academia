import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';
import { ab, rect, wall, type AB } from './woodsworth-college-residence-plan.ts';

export const BRICK = '#c8bba4', MORTAR = '#9c907b', BRICKJOINT = '#6f6757', COPING = '#565b5e', FRAME = '#4d5356', STEEL = '#9da1a1', CASEMENT = '#8d9496';
export const SLOTGLASS = '#5d6a70', DRAWN = '#97a09d', LOWGLASS = '#8b9189', SPANDREL = '#7b8082', SHOP = '#2f3b40', BLIND = '#7f8d8e', FROSTED = '#c3d0ca';
export const WHITE = '#cfd2ce', VISION = '#64737c', VENTGLASS = '#4b5963', RIBBON = '#8b999b', BLINDS = '#98a4a4', STRIP = '#8c9b98', PALE = '#a3b1ae', BANDS = '#5b5f63', LINE = '#454c50';
export const GRANITE = '#94887a', CONCRETE = '#b5b0a5', EDGE = '#8b877e', GRAVEL = '#918d85', SCREEN = '#b9cac9', PLANT = '#cfd2d0', LOUVRES = '#ada087', BLACK = '#22262a';

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const even = (s0: number, s1: number, n: number): number[] => range(n + 1).map((i) => s0 + ((s1 - s0) * i) / n);
export const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
export const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
export const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(a0, b0, a1, b1), y0, y1, colour);
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
export const board = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, back = -0.1): RoofPart & { type: 'crystal' } =>
  ({ type: 'crystal', colour, corners: [F.at3(s0, out, y0), F.at3(s1, out, y0), F.at3(s1, out, y1), F.at3(s0, out, y1), F.at3((s0 + s1) / 2, back, (y0 + y1) / 2)] });
export const glazing = (F: Face, us: readonly number[], y0: number, y1: number, out: number, glass: string, frame = FRAME, g = 0.035): RoofPart =>
  ({ ...board(F, us[0]!, us[us.length - 1]!, y0, y1, out, frame, out - 0.3), glass, bands: us.slice(1).map((u, i) => ({ from: F.at3((us[i]! + u) / 2, out, y0 + 0.05), to: F.at3((us[i]! + u) / 2, out, y1 - 0.04), width: u - us[i]! - 2 * g })) });
export const lines = (F: Face, s0: number, s1: number, ys: readonly number[], h: number, colour: string, t: number): RoofPart[] => ys.map((y) =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y - h), F.at3(s1, t, y - h), F.at3(s1, t, y + h), F.at3(s0, t, y + h)]], dir: 'courses', pitch: 90, width: h, start: y, colour, out: 0.015 }));
export const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.05): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.015 });
export const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
export const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));
export const doors = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, leaves = 2, glass = SHOP): RoofPart[] => {
  const us = even(s0, s1, leaves);
  return [
    glazing(F, us, y0, y1, out, glass, STEEL, 0.07),
    ...nearOnly([
      ...us.map((u) => bar(F, u - 0.05, u + 0.05, y0, y1, out + 0.1, STEEL, out - 0.05)), bar(F, s0 - 0.05, s1 + 0.05, y1 - 0.09, y1, out + 0.1, STEEL, out - 0.05), bar(F, s0, s1, y0, y0 + 0.12, out + 0.07, STEEL, out - 0.05), bar(F, s0, s1, y0 + 0.98, y0 + 1.05, out + 0.09, STEEL, out),
      ...(leaves > 1 ? [bar(F, us[1]! - 0.2, us[1]! + 0.2, y0 + 0.88, y0 + 1.15, out + 0.14, CASEMENT, out + 0.05)] : [bar(F, s1 - 0.25, s1 - 0.12, y0 + 0.88, y0 + 1.15, out + 0.14, CASEMENT, out + 0.05)]),
    ]),
  ];
};
export const screen = (ring: readonly AB[], y0: number, y1: number): RoofPart[] => ring.flatMap((p, i) => {
  const q = ring[(i + 1) % ring.length]!, mid: AB = [ring.reduce((s, r) => s + r[0], 0) / ring.length, ring.reduce((s, r) => s + r[1], 0) / ring.length];
  const F = wall(p, q, mid), n = Math.max(1, Math.round(F.length / 1.35));
  return [bar(F, 0, F.length, y0, y1, 0.02, SCREEN, -0.04), ...nearOnly([bar(F, -0.03, F.length + 0.03, y1 - 0.02, y1 + 0.05, 0.06, FRAME, -0.08), ...even(0, F.length, n).flatMap((s) => [bar(F, s - 0.035, s + 0.035, y0, y1, 0.06, FRAME, -0.08)])])];
});
export const spot = (F: Face, s: number, t: number): LocalXZ => { const [x, , z] = F.at3(s, t, 0); return [x, z]; };
