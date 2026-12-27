import type { RoofPart } from '../../appearance/profile.ts';
import type { Slopes } from './baldwin-north-gables.ts';
import { TRIM } from './baldwin-north-end.ts';
import { halfHouse, type Half } from './baldwin-north-halves.ts';
import { bar, IRON, LINING, nearOnly, range, stroke, WHITE, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { boardedHead, corbels, eaves, rod } from './baldwin-south-east.ts';
import { PAIR_89 } from './baldwin-south-east-plan.ts';

export const ARCH: readonly Pt[] = [...range(9).map((i): Pt => [PAIR_89.arch.r * Math.sin((i * Math.PI) / 16), PAIR_89.arch.y + PAIR_89.arch.r * Math.cos((i * Math.PI) / 16)]), [PAIR_89.arch.r + 0.02, PAIR_89.gable.foot - 0.1], [PAIR_89.gable.half - 0.2, PAIR_89.gable.foot - 0.1]];
export interface Boarded { party: number; wall: number; back: number; roof: Slopes; gable: { half: number; y: number; foot: number } }
export const boardedHouse = (house: House, T: Boarded, k: 1 | -1, look: { brick: string; mortar: string; surface: 'painted-brick' | 'brick'; frame?: string }): Half => halfHouse(house, T.party, k, { frame: WHITE, sill: '#b5b1a5', shade: '#3a3532', ...look });
export function boardedRoofs(h: Half, T: Boarded, end: number, C: { tiles: string; line: string; board: string; seam: string | false; gutter: string }, edge: readonly Pt[], o: { free?: { colour?: string; kind?: 'siding' | 'painted-brick'; mortar?: string }; brackets?: readonly number[]; y0?: number } = {}): RoofPart[] {
  const S: Slopes = T.roof, G = T.gable, over = S.front[0] - T.wall + 0.18, box = edge[edge.length - 1]![0], y = S.front[1], reach = end + (o.free ? 0.1 : 0), wall = h.frontOf(0, end, T.wall);
  return [
    ...h.roof(S, end, C.tiles, C.line, { open: [G.half, T.wall - 0.1], ...(o.free ? { free: { b0: T.back, b1: T.wall, y0: o.y0 ?? 6.4, over: 0.1, ...o.free } } : {}) }), ...eaves(h, S, G.half + 0.04, reach, T.wall, C, T.back), ...h.gableHalf(G, T.wall, o.y0 ?? 6.4, G.half - 0.15, S, { tiles: C.tiles, line: C.line, board: C.board, deep: 0.2, over, behind: 0.09 }),
    ...boardedHead(h, G, T.wall + over - 0.06, edge, C.board, C.seam),
    h.slab(box - 0.28, T.wall, G.half + 0.12, S.front[0] + 0.12, y - 0.24, y - 0.02, C.board), h.slab(box - 0.28, T.wall, G.half + 0.12, S.front[0] + 0.1, y - 0.26, y - 0.24, LINING), h.slab(box - 0.32, T.wall, G.half + 0.14, S.front[0] + 0.18, y - 0.06, y, C.gutter), ...corbels(wall, (o.brackets ?? []).map(h.X), y - 0.26, S.front[0] - T.wall, C.board),
  ];
}
export function framed(h: Half, S: Side, p: number, q: number, y0: number, y1: number, o: { stone: string; frame?: string; rail?: number; lights?: number; sill?: string | false }): RoofPart[] {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), c = (s0 + s1) / 2;
  h.K.sash(S, p, q, y0, y1, { rail: o.rail, lights: o.lights, frame: o.frame ?? WHITE, sill: o.sill ?? o.stone });
  return [bar(S.F, s0 - 0.13, s1 + 0.13, y0 - 0.02, y1 + 0.17, 0.02, o.stone), ...nearOnly([S.F.solid([[c - 0.07, y1 + 0.02], [c + 0.07, y1 + 0.02], [c + 0.11, y1 + 0.28], [c - 0.11, y1 + 0.28]], -0.02, 0.06, o.stone)])];
}
export const ironPost = (K: Kit, a: number, b: number, y0: number, y1: number): RoofPart[] => [
  ...[-0.13, 0.13].map((d) => rod(K, a + d - 0.018, b - 0.018, a + d + 0.018, b + 0.018, y0, y1, IRON)), ...nearOnly(range(Math.floor((y1 - y0) / 0.3)).map((i) => { const y = y0 + 0.06 + i * 0.3, j = i % 2 ? 1 : -1; return K.hull(IRON, ...[-0.01, 0.01].flatMap((t): P3[] => [[a - 0.12 * j, b + t, y], [a - 0.12 * j, b + t, y + 0.035], [a + 0.12 * j, b + t, y + 0.24], [a + 0.12 * j, b + t, y + 0.275]])); })),
];
export function chevrons(K: Kit, a0: number, a1: number, b: number, y0: number, y1: number, colour: string, square = false): RoofPart[] {
  const S = K.front(a0, a1, b), F = S.F, L = F.length, c = L / 2, m = 0.55, out: Pt[][] = [];
  const cut = (s0: number, v0: number, s1: number, v1: number): void => {
    let [p, q] = [0, 1]; const d = v1 - v0; for (const [lim, up] of [[y0, 1], [y1, -1]] as const) { const t = (lim - v0) / d; if (d * up > 0) p = Math.max(p, t); else q = Math.min(q, t); }
    if (q - p > 0.05) out.push(stroke([s0 + p * (s1 - s0), v0 + p * d, s0 + q * (s1 - s0), v0 + q * d, 0.035, 0.035]));
  };
  for (let v = y0 - c * m + 0.08; v < y1; v += square ? 0.26 : 0.19) { cut(0, v, c, v + c * m); cut(L, v, c, v + c * m); }
  if (square) for (let v = y0 + 0.14; v < y1 + c * m; v += 0.26) { cut(0, v, c, v - c * m); cut(L, v, c, v - c * m); }
  const g = 0.24, y = (y0 + y1) / 2;
  return [bar(F, 0, L, y1 - 0.02, y1 + 0.06, 0.05, colour, -0.05), bar(F, 0, L, y0 - 0.06, y0 + 0.01, 0.03, colour, -0.03), ...nearOnly([...out.map((p) => F.solid(p, -0.016, 0.016, colour)), ...(square ? [bar(F, c - g, c + g, y - g, y - g + 0.06, 0.035, colour, -0.035), bar(F, c - g, c + g, y + g - 0.06, y + g, 0.035, colour, -0.035), ...[-g, -0.09, 0.05, g - 0.05].map((d) => bar(F, c + d, c + d + 0.05, y - g, y + g, 0.035, colour, -0.035))] : [])])];
}
export const newel = (h: Half, d: number, b: number, y0: number, y1: number, colour = TRIM, r = 0.12): RoofPart[] => [h.slab(d - r, b - r, d + r, b + r, y0, y1, colour), h.slab(d - r - 0.05, b - r - 0.05, d + r + 0.05, b + r + 0.05, y1, y1 + 0.07, '#cfcec8')];
