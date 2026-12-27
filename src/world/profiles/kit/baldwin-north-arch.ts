import type { RoofPart } from '../../appearance/profile.ts';
import { TRIM } from './baldwin-north-end.ts';
import { PAIR_78 as T } from './baldwin-north-end-plan.ts';
import type { Half } from './baldwin-north-halves.ts';
import { LINING, nearOnly, range, type P3, type Pt } from './baldwin-north-pieces.ts';

export interface TwinPaint { tiles: string; line: string; gutter: string; side: string; seam: string }
export function twinRoofs(h: Half, C: TwinPaint): RoofPart[] {
  const { K, slab, span } = h, S = T.roof, G = T.gable, end = h.k > 0 ? T.end[1] : T.end[0], back = h.k > 0 ? T.side : T.back, out = end + 0.15, e = S.front[0], y = S.front[1];
  const run = { ...S, back: h.k > 0 ? ([T.side - 0.2, 8.0] as const) : S.back };
  return [
    ...h.roof(run, end, C.tiles, C.line, { open: [G.half, T.wall - 0.1], free: { b0: back, b1: T.wall, y0: 6.7, over: 0.15, colour: C.side, mortar: C.seam } }), ...h.gableHalf(G, T.wall, 6.7, G.half - 0.08, S, { tiles: C.tiles, line: C.line, board: TRIM, deep: 0.26, over: 0.42 }),
    h.H(K.brick, ...[T.wall - 0.015, T.wall - 0.09].flatMap((b): P3[] => [[0, b, 6.75], [G.half - 0.08, b, 6.75], [G.half - 0.08, b, G.y - 0.14 - ((G.y - G.foot) / G.half) * (G.half - 0.08)], [0, b, G.y - 0.14]])),
    K.course(h.line([end, T.wall], ...(h.k > 0 ? [] : [[end, -6.2] as const]), [end, back]), 0, 6.75, 0.02, C.side, 'brick', C.seam),
    slab(G.half + 0.02, T.wall, out, e - 0.02, y - 0.24, y - 0.13, TRIM), slab(G.half + 0.02, T.wall, out, e - 0.05, y - 0.26, y - 0.24, LINING), slab(G.half + 0.02, e - 0.04, out, e, y - 0.24, y + 0.02, TRIM), K.gutter(...span(G.half + 0.05, out), e, y + 0.03, C.gutter), slab(G.half - 0.12, T.wall, G.half + 0.1, T.wall + 0.46, G.foot - 0.28, G.foot - 0.08, TRIM),
    ...([[S.front, 1], [run.back, -1]] as const).map(([[b, t], j]) => h.H(TRIM, ...[out, out + 0.05].flatMap((d): P3[] => [[d, b + j * 0.02, t + 0.01], [d, S.ridge[0], S.ridge[1] + 0.02], [d, b + j * 0.02, t - 0.18], [d, S.ridge[0], S.ridge[1] - 0.2]]))),
  ];
}
export function arch(h: Half): RoofPart[] {
  const G = T.gable, b = T.wall + 0.34, r = 0.52, y0 = 7.96, c = 8.38, m = (G.y - G.foot) / G.half, S = h.frontOf(-2.5, 2.5, b), s = (d: number): number => S.s(h.X(d)), up = (d: number): number => G.y - 0.2 - m * d, n = 6;
  const at = (i: number): Pt => { const t = (i * Math.PI) / 2 / n; return [r * Math.sin(t), c + r * Math.cos(t)]; }, F = S.F, W = '#bcbbb3';
  return [
    ...range(n).map((i) => { const [p, y] = at(i), [q, z] = at(i + 1); return F.solid([[s(p), y], [s(q), z], [s(q), up(q)], [s(p), up(p)]], -0.04, 0, W); }), F.solid([[s(r), y0], [s((G.y - 0.2 - y0) / m), y0], [s(r), up(r)]], -0.04, 0, W),
    F.solid([[s(0), y0], [s(0.05), y0], [s(0.05), c + r], [s(0), c + r]], -0.05, 0.02, W), ...nearOnly([F.solid([[s(r - 0.12), y0], [s(r + 0.2), y0], [s(r + 0.12), y0 - 0.16], [s(r - 0.02), y0 - 0.2]], -0.04, 0, W), F.solid([[s(0), y0 + 0.02], [s(r), y0 + 0.02], [s(r), y0 + 0.1], [s(0), y0 + 0.1]], -0.04, 0.01, W)]),
  ];
}
