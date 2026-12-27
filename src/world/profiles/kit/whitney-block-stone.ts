import type { FacadeRule, LocalXZ, RoofPart, WindowShape } from '../../appearance/profile.ts';
import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';
import { ab, type AB } from './whitney-block-plan.ts';

export const STONE = '#b3ac9c';
export const DRESS = '#c1baaa';
export const CARVED = '#968c7d';
export const PANEL = '#a49b8c';
export const JOINT = '#9c9484', DARK = '#23272a', GLASS = '#39474c';

export type Way = 'n' | 'e' | 's' | 'w';
export interface Wall { F: Face; length: number; at: LocalXZ; inside: LocalXZ }
export function wall(way: Way, line: number, c: number, length: number, depth = 0.5): Wall {
  const out = way === 'n' || way === 'w' ? -1 : 1, across = way === 'n' || way === 's', right = way === 's' || way === 'w' ? 1 : -1;
  const p = (s: number, t: number): AB => (across ? [c + right * s, line + out * t] : [line + out * t, c + right * s]);
  return { F: face(ab(...p(0, 0)), ab(...p(10, 0)), ab(...p(0, -5))), length, at: ab(...p(0, 0)), inside: ab(...p(0, -depth)) };
}

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour = DRESS, t0 = -0.1): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
export const course = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour = STONE): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: +(y1 - y0).toFixed(3), depth: out + 0.12, surface: 'stone', mortar: JOINT, colour });

export interface Row { sill: number; w: number; h: number; shape?: WindowShape; rows?: number; pitch?: number }
export const cut = (walls: readonly Wall[], x: number, { sill, w, h, shape = 'rect', rows = 1, pitch = 50 }: Row): FacadeRule => {
  const length = walls[0]!.length;
  return {
    walls: walls.map((v) => v.at), parts: walls.map((v) => v.inside), minLength: 1, add: true, firstSill: sill, floorHeight: pitch, rows,
    window: { shape, width: w, height: h, spacing: x ? 2 * x : 100, margin: x ? +Math.max(0.05, (length - 2 * x - w) / 2 - 0.2).toFixed(2) : 0.2 },
  };
};
export const dressed = (F: Face, s: number, half: number, sill: number, h: number, rail = true): RoofPart[] => [
  bar(F, s - half, s + half, sill - 0.26, sill + 0.012, 0.15), bar(F, s - half, s + half, sill + h - 0.005, sill + h + 0.2, 0.09),
  ...(rail ? [bar(F, s - half + 0.3, s + half - 0.3, sill + h * 0.5, sill + h * 0.5 + 0.08, -0.2, DARK, -0.32)] : []),
];
export const pointed = (F: Face, s: number, w: number, y: number, rise = 0.42, fine = true): RoofPart[] => [-1, 1].flatMap((d) => {
  const a = (w / 2 + 0.02) * d, c: [number, number] = [s + a, y + 0.02], foot: [number, number] = [s + a, y - rise], top: [number, number] = [s, y + 0.02], mid: [number, number] = [s + a * 0.56, y - rise * 0.24];
  return fine ? [F.solid([c, top, mid], -0.31, -0.02, DRESS), F.solid([c, mid, foot], -0.31, -0.02, DRESS)] : [F.solid([c, top, foot], -0.31, -0.02, DRESS)];
});
const pointedLine = (s: number, half: number, y: number, rise: number): [number, number][] =>
  [[s - half, y], [s - half * 0.64, y + rise * 0.66], [s, y + rise], [s + half * 0.64, y + rise * 0.66], [s + half, y]];
export const arcLine = (s: number, half: number, y: number, rise: number, k = 4): [number, number][] => {
  const c = (rise * rise - half * half) / (2 * half), r = half + c, q = Math.acos(c / r);
  return range(2 * k + 1).map((i) => { const d = i <= k ? -1 : 1, a = (q * (i <= k ? i : 2 * k - i)) / k; return [s + d * (r * Math.cos(a) - c), y + r * Math.sin(a)]; });
};
export function hood(F: Face, s: number, half: number, y: number, rise: number, deep: number, out: number, o: { t0?: number; colour?: string; arc?: boolean } = {}): RoofPart[] {
  const { t0 = -0.1, colour = DRESS, arc } = o, line = arc ? arcLine : pointedLine, a = line(s, half, y, rise), b = line(s, half + deep, y, rise + deep * 1.15);
  return range(a.length - 1).map((i) => F.solid([a[i]!, a[i + 1]!, b[i + 1]!, b[i]!], t0, out, colour));
}
export const filled = (F: Face, s: number, half: number, y: number, rise: number, t0: number, out: number, colour: string, foot = y): RoofPart & { type: 'crystal' } =>
  F.solid([...(foot < y ? [[s - half, foot], [s + half, foot]] as [number, number][] : []), ...pointedLine(s, half, y, rise)], t0, out, colour);
export const quatrefoil = (F: Face, s: number, y: number, r: number, out: number, colour = DRESS): RoofPart[] =>
  [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([i, j]) => { const u = s + i! * r * 0.62, v = y + j! * r * 0.62, e = r * 0.4; return F.solid(range(6).map((k): [number, number] => [u + e * Math.cos((k * Math.PI) / 3), v + e * Math.sin((k * Math.PI) / 3)]), 0, out, colour); });

export const mainPair = (F: Face, s: number, kind: 'arches' | 'hood'): RoofPart[] => {
  const each = [-0.9, 0.9], jambs = [-1.68, 0, 1.68].map((d) => bar(F, s + d - (d ? 0.1 : 0.12), s + d + (d ? 0.1 : 0.12), 2.75, 5.35, 0.14));
  return nearOnly([
    bar(F, s - 1.8, s + 1.8, 2.6, 2.912, 0.18), ...each.flatMap((d) => [bar(F, s + d - 0.6, s + d + 0.6, 4.35, 4.43, -0.2, DARK, -0.32), ...pointed(F, s + d, 1.3, 5.6, 0.45)]), ...jambs,
    ...(kind === 'arches'
      ? each.flatMap((d) => [filled(F, s + d, 0.7, 5.55, 1.05, 0, 0.05, PANEL), ...hood(F, s + d, 0.7, 5.35, 1.25, 0.16, 0.17), ...quatrefoil(F, s + d, 5.98, 0.36, 0.1)])
      : [filled(F, s, 1.62, 5.55, 0.82, 0, 0.05, PANEL), ...hood(F, s, 1.62, 5.35, 1.02, 0.2, 0.17), ...each.flatMap((d) => hood(F, s + d, 0.68, 5.3, 0.42, 0.12, 0.13))]),
    bar(F, s - 1.95, s + 1.95, 6.78, 6.92, 0.19), ...[-1, 1].map((d) => bar(F, s + d * 1.88 - 0.07, s + d * 1.88 + 0.07, 5.9, 6.8, 0.17)),
  ]);
};
export const UPPER = { sill: 7.7, pitch: 3.78, h: 2.3, w: 1.3 } as const;
export const upperPairs = (F: Face, s: number, o: { fine?: boolean; bare?: boolean } = {}): RoofPart[] => {
  const { fine = true, bare = false } = o, top = UPPER.sill + 4 * UPPER.pitch, y0 = UPPER.sill;
  return nearOnly([
    ...range(5).flatMap((i) => dressed(F, s, 1.7, y0 + i * UPPER.pitch, UPPER.h, !bare)), ...[-0.9, 0.9].flatMap((d) => pointed(F, s + d, 1.3, top + UPPER.h, 0.4, fine)),
    ...(bare ? [] : [bar(F, s - 0.09, s + 0.09, y0 - 0.2, top + 1.9, 0.11)]), ...(fine ? [-1.68, 1.68].map((d) => bar(F, s + d - 0.08, s + d + 0.08, y0 - 0.2, top + 1.9, 0.11)) : []),
    ...(fine ? hood(F, s, 1.72, top + UPPER.h - 0.05, 0.32, 0.13, 0.17) : []),
  ]);
};
export const cellarPair = (F: Face, s: number): RoofPart[] => nearOnly(dressed(F, s, 1.7, 0.3, 1.15, false));

const FOIL: ReliefBar[] = [[0, 0, 0.12, 1, 0.16], [0.38, 0.38, 0.24, 0.24, 0.13], [0.4, 0.08, 0.2, 0.16, 0.13], [0.4, 0.76, 0.2, 0.16, 0.13], [0.16, 0.4, 0.12, 0.2, 0.13], [0.84, 0.4, 0.12, 0.2, 0.13]];
const PLAIN: ReliefBar[] = [[0, 0, 0.14, 1, 0.16], [0.36, 0.3, 0.42, 0.42, 0.13]];
const LANCET: ReliefBar[] = [[0, 0, 0.2, 0.72, 0.16], [0, 0.68, 0.36, 0.14, 0.16], [0.84, 0.68, 0.16, 0.14, 0.16], [0, 0.82, 1, 0.18, 0.17]];
export type Carving = 'foil' | 'plain' | 'lancet';
export const frieze = (F: Face, s0: number, s1: number, y: number, h: number, kind: Carving = 'foil', pitch = h): RoofPart[] => {
  const cell = { foil: FOIL, plain: PLAIN, lancet: LANCET }[kind], n = Math.max(1, Math.round((s1 - s0) / pitch)), w = (s1 - s0) / n;
  return [
    ...nearOnly([bar(F, s0, s1, y, y + h, 0.06, CARVED), bar(F, s1 - 0.05, s1 + 0.05, y, y + h, 0.16)]),
    { type: 'reliefPanels', from: F.at(s0, 0.03), to: F.at(s1, 0.03), y, width: +w.toFixed(4), colour: DRESS, panels: [cell.map(([s, v, a, b, out]): ReliefBar => [s * w, v * h, a * w, b * h, out])] },
  ];
};
export const cap = (F: Face, s: number, w: number, y: number, out: number): RoofPart[] => nearOnly([
  F.solid([[s - w / 2 - 0.08, y], [s + w / 2 + 0.08, y], [s + w / 2 + 0.08, y + 0.18], [s, y + 0.75], [s - w / 2 - 0.08, y + 0.18]], -0.1, out + 0.08, DRESS), ...quatrefoil(F, s, y - 0.45, w * 0.3, out + 0.07, CARVED),
]);
export const tracery = (F: Face, s: number, half: number, sill: number, spring: number, rise: number, lights: number, out = 0.1): RoofPart[] => {
  const w = (2 * half) / lights, heads = range(lights).map((i) => s - half + (i + 0.5) * w);
  return [
    { ...filled(F, s, half, spring, rise, -0.1, out - 0.05, CARVED, sill), glass: GLASS, bands: [{ from: F.at3(s, out - 0.05, sill + 0.05), to: F.at3(s, out - 0.05, spring + rise * 0.55), width: 2 * half - 0.2 }] },
    ...hood(F, s, half, spring, rise, 0.24, out + 0.16),
    ...nearOnly([
      ...range(lights + 1).map((i) => { const x = s - half + i * w, e = Math.abs(x - s) / half; return bar(F, x - 0.07, x + 0.07, sill, spring + rise * (e > 0.99 ? 0 : (1 - e) * 0.85), out + 0.09); }),
      ...heads.flatMap((x) => hood(F, x, w / 2 - 0.08, spring - 0.25, w * 0.42, 0.09, out + 0.07)), bar(F, s - half - 0.2, s + half + 0.2, sill - 0.22, sill + 0.02, out + 0.16),
      ...heads.filter((x) => Math.abs(x - s) < half * 0.6).flatMap((x) => quatrefoil(F, x, spring + rise * 0.42, Math.min(0.3, w * 0.36), out + 0.07)),
    ]),
  ];
};
