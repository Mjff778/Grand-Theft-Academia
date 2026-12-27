import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, disc, nearOnly, painted, range, stroke, type Face, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';

export type BY = readonly [b: number, y: number];
export interface Slopes { front: BY; back: BY; ridge: BY }

export const frontAt = ({ front, ridge }: Slopes, y: number): number => front[0] + ((y - front[1]) / (ridge[1] - front[1])) * (ridge[0] - front[0]);
export function mainRoof(K: Kit, a0: number, a1: number, S: Slopes, tiles: string, line: string, open?: readonly [a0: number, a1: number, b: number]): RoofPart[] {
  const { front, back, ridge } = S, one = (p: number, q: number, [b, y]: BY): RoofPart[] => (q - p < 0.05 ? [] : K.slope([[p, b, y], [q, b, y], [q, ridge[0], ridge[1]], [p, ridge[0], ridge[1]]], tiles, line, 0.18));
  if (!open) return [...one(a0, a1, front), ...one(a0, a1, back)];
  const [p, q, b] = open, y = front[1] + ((front[0] - b) / (front[0] - ridge[0])) * (ridge[1] - front[1]);
  return [...one(a0, p, front), ...one(p, q, [b, y]), ...one(q, a1, front), ...one(a0, a1, back)];
}
export function endWall(K: Kit, a: number, k: 1 | -1, b0: number, b1: number, y0: number, { front, back, ridge }: Slopes, o: { out?: number; colour?: string; kind?: WallSurface; mortar?: string } = {}): RoofPart[] {
  const top = ridge[1] - 0.2, n = Math.round((top - y0) / 0.32), at = ([b, y]: BY, h: number): number => b + ((h + 0.16 - y) / (ridge[1] - y)) * (ridge[0] - b);
  const t = a + k * (o.out ?? 0), low = y0 + 0.02, prism = [t - k * 0.02, t - k * 0.2].flatMap((v): P3[] => [[v, b0, low], [v, b1, low], [v, b0, Math.max(low, back[1] + ((b0 - back[0]) / (ridge[0] - back[0])) * (ridge[1] - back[1]) - 0.1)], [v, b1, Math.max(low, front[1] + ((b1 - front[0]) / (ridge[0] - front[0])) * (ridge[1] - front[1]) - 0.1)], [v, ridge[0], ridge[1] - 0.1]]);
  return [K.hull(o.colour ?? K.brick, ...prism), ...K.rows(k > 0 ? [a, b1] : [a, b0], k > 0 ? [a, b0] : [a, b1], y0, top, n, (y) => [Math.max(b0, at(back, y)), Math.min(b1, at(front, y))], o)];
}
export interface Gable { a: number; half: number; y: number; foot: number }
export function gable(K: Kit, G: Gable, b: number, y0: number, [w0, w1]: readonly [number, number], main: Slopes, tiles: string, line: string, over = 0.36, reveal = 0.14): RoofPart[] {
  const m = (G.y - G.foot) / G.half, reach = (G.y - 0.1 - y0) / m, g0 = Math.max(w0, G.a - reach), g1 = Math.min(w1, G.a + reach), under = (a: number): number => Math.max(y0 + 0.01, G.y - 0.1 - m * Math.abs(a - G.a)), meet = (y: number): number => frontAt(main, Math.min(y, main.ridge[1] - 0.02)) - 0.15;
  return [
    ...([-1, 1] as const).flatMap((k) => K.slope([[G.a + k * G.half, b + over, G.foot], [G.a, b + over, G.y], [G.a, meet(G.y), G.y], [G.a + k * G.half, Math.min(b, meet(G.foot)), G.foot]], tiles, line, 0.13)),
K.hull(K.brick, ...[b - 0.02, b - 0.2].flatMap((v): P3[] => [[g0, v, y0], [g1, v, y0], [g0, v, under(g0)], [g1, v, under(g1)], [G.a, v, G.y - 0.1]])),
    ...K.rows([w0, b], [w1, b], y0, G.y - 0.3, Math.round((G.y - 0.3 - y0) / 0.24), (y) => { const h = (G.y - reveal - y) / m; return [Math.max(w0, G.a - h), Math.min(w1, G.a + h)]; }),
  ];
}
export function carved(F: Face, c: number, G: Gable, deep: number, edge: readonly Pt[], t0: number, t1: number, colour: string): RoofPart[] {
  const m = (G.y - G.foot) / G.half, up = (x: number): number => G.y - deep - m * x;
  return ([-1, 1] as const).flatMap((k) => edge.slice(1).flatMap(([x1, d1], i): RoofPart[] => {
    const [x0, d0] = edge[i]!, y0 = Math.min(G.y - d0, up(x0) - 0.01), y1 = Math.min(G.y - d1, up(x1) - 0.01);
    return Math.abs(x1 - x0) < 0.012 ? [] : [F.solid([[c + k * x0, up(x0) + 0.04], [c + k * x1, up(x1) + 0.04], [c + k * x1, y1], [c + k * x0, y0]], t0, t1, colour)];
  }));
}
export const cuts = (F: Face, c: number, y: number, list: readonly (readonly [number, number, number, number, number, number])[], colour: string, out: number): RoofPart[] =>
  nearOnly(painted(F, ([-1, 1] as const).flatMap((k) => list.map(([x0, d0, x1, d1, w0, w1]) => stroke([c + k * x0, y - d0, c + k * x1, y - d1, w0, w1]))), colour, out));
export const dots = (F: Face, c: number, y: number, list: readonly (readonly [x: number, d: number, r: number])[], colour: string, out: number): RoofPart[] =>
  nearOnly(painted(F, ([-1, 1] as const).flatMap((k) => list.map(([x, d, r]) => disc(c + k * x, y - d, r, 8))), colour, out));
export function crown(S: Side, p: number, q: number, y: number, rise: number, fill: string, ring: string | false, o: { out?: number; deep?: number; shade?: string } = {}): RoofPart[] {
  const s = S.s(p), t = S.s(q), s0 = Math.min(s, t), s1 = Math.max(s, t), k = 6, out = o.out ?? 0.05, deep = o.deep ?? 0.2, arc = (g: number): Pt[] => range(k + 1).map((i) => { const u = i / k; return [s0 - g * 0.6 + (s1 - s0 + g * 1.2) * u, y + g + rise * (1 - (2 * u - 1) ** 2)]; });
  const low = arc(0), high = arc(deep);
  return [
    S.F.solid([[s0, y - 0.02], [s1, y - 0.02], ...[...low].reverse()], -0.03, out, fill),
    ...(ring ? nearOnly(range(k).map((i) => S.F.solid([low[i]!, low[i + 1]!, high[i + 1]!, high[i]!], -0.03, out - 0.01, ring))) : []),
    ...(o.shade ? nearOnly(painted(S.F, range(k).map((i) => stroke([...high[i]!, ...high[i + 1]!, 0.03, 0.03])), o.shade, out)) : []),
  ];
}
export const surround = (S: Side, p: number, q: number, y0: number, y1: number, d: number, colour: string, out = 0.02): RoofPart => { const s = S.s(p), t = S.s(q); return bar(S.F, Math.min(s, t) - d, Math.max(s, t) + d, y0 - 0.01, y1 + d * 0.4, out, colour); };
export const turned = (K: Kit, a: number, b: number, rings: readonly (readonly [y: number, r: number])[], colour: string, n = 8): RoofPart[] => rings.slice(1).map(([y1, r1], i) => {
  const [y0, r0] = rings[i]!, at = (r: number, y: number): P3[] => range(n).map((j) => { const t = ((j + 0.5) * 2 * Math.PI) / n; return [a + r * Math.cos(t), b + r * Math.sin(t), y]; });
  return K.hull(colour, ...at(r0, y0), ...at(r1, y1));
});
export function dormer(K: Kit, a0: number, a1: number, b: number, b0: number, y0: number, y1: number, peak: number, o: { side: string; tiles: string; line: string; trim: string; over?: number; back?: boolean; feet?: number; face?: string }): RoofPart[] {
  const c = (a0 + a1) / 2, v = o.over ?? 0.16, k = o.back ? -1 : 1, half = (a1 - a0) / 2 + v, front = b + k * (v + 0.06), foot = y1 - (o.feet ?? 0.05);
  return [
    K.hull(o.side, ...[b - k * 0.02, b0].flatMap((d): P3[] => [[a0, d, y0], [a1, d, y0], [a0, d, y1], [a1, d, y1]])), ...(o.face ? [K.hull(o.face, ...[b, b - k * 0.1].flatMap((d): P3[] => [[a0, d, y0], [a1, d, y0], [a0, d, y1], [a1, d, y1]]))] : []),
    K.hull(o.face ?? o.side, ...[b - k * 0.01, b - k * 0.2].flatMap((d): P3[] => [[a0, d, y1 - 0.02], [a1, d, y1 - 0.02], [c, d, peak - 0.12]])),
    ...([-1, 1] as const).flatMap((j) => K.slope([[c + j * half, front, foot], [c, front, peak], [c, b0 - k * 0.5, peak], [c + j * half, b0 - k * 0.5, foot]], o.tiles, o.line, 0.08)), ...K.barge(c - half, c + half, foot, [c, peak], front + k * 0.03, o.trim, 0.17),
  ];
}
