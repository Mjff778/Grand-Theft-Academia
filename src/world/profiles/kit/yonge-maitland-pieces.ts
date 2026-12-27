import type { RoofPart } from '../../appearance/profile.ts';
import { bar, painted, range, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { panes, patch, type Box, type Light } from './shop-walls.ts';
import { lit, rowlock } from './yonge-isabella-pieces.ts';
import { splayed } from './yonge-wellesley-pieces.ts';
import type { Face } from './stonework.ts';


export function mansard(K: Kit, [a0, b0, a1, b1]: readonly [number, number, number, number], y0: number, y1: number, set: number, o: { tiles: string; line: string; flat: string; hip?: boolean }): RoofPart[] {
  const h = o.hip ? set : 0, foot: P3[] = [[a0, b0, y0], [a0, b1, y0], [a1, b1, y0], [a1, b0, y0]], head: P3[] = [[a0 + set, b0, y1], [a0 + set, b1 - h, y1], [a1, b1 - h, y1], [a1, b0, y1]];
  return [
    K.hull(o.tiles, ...foot, ...head), K.slates([[foot[0]!, foot[1]!, head[1]!, head[0]!], ...(o.hip ? [[foot[1]!, foot[2]!, head[2]!, head[1]!]] : [])], 0.24, o.line), K.slab(a0 + set - 0.08, b0, a1, b1 - h + (o.hip ? 0.08 : 0), y1 - 0.04, y1 + 0.1, o.flat),
  ];
}
export function dormer(S: Side, at: number, w: number, y0: number, y1: number, deep: number, o: { case: string; side: string; frame: string; glass: string; rise?: number; out?: number }): RoofPart[] {
  const F = S.F, s = S.s(at), h = w / 2, r = o.rise ?? 0.42, t = o.out ?? 0;
  return [
    F.solid([[s - h, y0], [s + h, y0], [s + h, y1], [s - h, y1]], -deep, t, o.side), F.solid([[s - h - 0.14, y1], [s + h + 0.14, y1], [s, y1 + r]], -deep, t + 0.14, o.case), bar(F, s - h - 0.16, s + h + 0.16, y1 - 0.12, y1 + 0.02, t + 0.18, o.case, -deep * 0.6), ...[-1, 1].map((k) => bar(F, s + k * (h - 0.08) - 0.09, s + k * (h - 0.08) + 0.09, y0, y1 - 0.1, t + 0.08, o.case)), bar(F, s - h - 0.06, s + h + 0.06, y0 - 0.02, y0 + 0.1, t + 0.12, o.case),
    panes(F, [[s, w - 0.4, y0 + 0.12, y1 - 0.14]], o.frame, o.glass, [1], t + 0.02), ...patch(F, [[s - w / 2 + 0.22, s + w / 2 - 0.22, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03]], o.frame, t + 0.08),
  ];
}
export function pair(F: Face, at: readonly [number, number], w: number, y0: number, y1: number, o: { frame: string; glass: readonly [string, string]; stone: string; ring?: string }): RoofPart[] {
  const s0 = at[0] - w / 2, s1 = at[1] + w / 2, c = (s0 + s1) / 2, l = s1 - s0;
  return [
    ...at.flatMap((s, i) => [panes(F, [[s, w, y0, y1]], o.frame, o.glass[i]!, [1], 0.05), ...patch(F, [[s - w / 2, s + w / 2, y0 + (y1 - y0) * 0.36 - 0.03, y0 + (y1 - y0) * 0.36 + 0.03]], o.frame, 0.11)]),
    bar(F, s0 - 0.12, s1 + 0.12, y0 - 0.13, y0, 0.14, o.stone), bar(F, s0 - 0.18, s1 + 0.18, y1 + 0.02, y1 + 0.32, 0.07, o.stone), ...(o.ring ? rowlock(F, c, l - 0.1, y1 + 0.34, 0.3, 0.24, o.ring, { n: 17, out: 0.03 }) : []),
  ];
}
export const cornice = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, dark: string, every = 0.6): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / every)), m = y0 + (y1 - y0) * 0.55;
  return [bar(F, s0, s1, y0 - 0.32, y0, 0.08, dark), bar(F, s0, s1, m, y1, out, colour), bar(F, s0, s1, y0, m, out * 0.62, colour), ...range(n + 1).map((i) => { const s = s0 + 0.07 + ((s1 - s0 - 0.14) * i) / n; return bar(F, s - 0.06, s + 0.06, y0 - 0.28, m, out * 0.55, colour); })];
};
export const corbels = (F: Face, s: number, y: number, colour: string, dark: string, w = 0.62): RoofPart[] => [bar(F, s - w / 2, s + w / 2, y + 0.42, y + 0.56, 0.16, colour), ...range(3).map((i) => bar(F, s - w / 2 + 0.06 + i * (w - 0.24) / 2, s - w / 2 + 0.18 + i * (w - 0.24) / 2, y, y + 0.42, 0.14, colour)), ...patch(F, [[s - w / 2, s + w / 2, y - 0.03, y]], dark, 0.08)];
export const hooded = (F: Face, s: number, w: number, y0: number, y1: number, o: { frame: string; glass: string; stone: string; dark: string }): RoofPart[] => [
  ...lit(F, s, y0, w, y1, w / 2, o.frame, { glass: o.glass, k: 8, bar: 0.08 }), ...rowlock(F, s, w + 0.08, y1 - w / 2, w / 2 + 0.04, 0.3, o.stone, { n: 9, out: 0.05 }), bar(F, s - 0.11, s + 0.11, y1 - 0.02, y1 + 0.52, 0.14, o.stone), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.17) - 0.15, s + k * (w / 2 + 0.17) + 0.15, y1 - w / 2 - 0.3, y1 - w / 2, 0.07, o.dark)), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.12, y0, 0.1, o.stone),
];
export const pointed = (s: number, w: number, y0: number, spring: number, top: number, k = 5): Pt[] => {
  const h = w / 2, r = (h * h + (top - spring) ** 2) / w, side = range(k + 1).map((i): Pt => { const t = (Math.asin((top - spring) / r) * i) / k; return [s - h + r - r * Math.cos(t), spring + r * Math.sin(t)]; });
  return [[s - h, y0], ...side, ...[...side].reverse().slice(1).map(([p, y]): Pt => [2 * s - p, y]), [s + h, y0]];
};
export const pointedRing = (F: Face, s: number, w: number, spring: number, top: number, deep: number, colour: string, out: number, k = 5): RoofPart[] => {
  const p = pointed(s, w, spring, spring, top, k).slice(1, -1), q = pointed(s, w + deep * 2, spring, spring, top + deep, k).slice(1, -1);
  return painted(F, range(p.length - 1).map((i): Pt[] => [p[i]!, p[i + 1]!, q[i + 1]!, q[i]!]), colour, out);
};
export const balconet = (F: Face, s0: number, s1: number, y0: number, h: number, colour: string, out = 0.32): RoofPart[] => {
  const n = Math.round((s1 - s0) / 0.16);
  return [bar(F, s0, s1, y0, y0 + 0.04, out, colour), bar(F, s0, s1, y0 + h - 0.05, y0 + h, out, colour, out - 0.05), ...patch(F, range(n + 1).map((i): Box => { const s = s0 + ((s1 - s0) * i) / n; return [s - 0.012, s + 0.012, y0, y0 + h]; }), colour, out - 0.02)];
};
export const cooler = (F: Face, s: number, y: number): RoofPart[] => [bar(F, s - 0.3, s + 0.3, y, y + 0.4, 0.32, '#a9aaa6'), ...patch(F, range(4).map((i): Box => [s - 0.24, s + 0.24, y + 0.07 + i * 0.08, y + 0.1 + i * 0.08]), '#6d7072', 0.33)];
export const plain = (F: Face, list: readonly Light[], frame: string, glass: string, stone: string): RoofPart[] => [panes(F, list, frame, glass, [1], 0.04), ...patch(F, list.map(([s, w, y0, y1]): Box => [s - w / 2, s + w / 2, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03]), frame, 0.1), ...list.flatMap(([s, w, y0, y1]) => [...splayed(F, s, w, y1 + 0.03, y1 + 0.3, stone, 0.03), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.12, y0, 0.1, stone)])];
