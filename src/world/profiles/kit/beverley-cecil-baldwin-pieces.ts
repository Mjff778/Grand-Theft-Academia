import type { RoofPart } from '../../appearance/profile.ts';
import { bar, GLASS, IRON, LINING, nearOnly, painted, range, shrub, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { place } from './beverley-cecil-baldwin-plan.ts';

export const IRONWORK = '#26282a', BOARD_WHITE = '#c9c8c2', HEDGE: readonly [string, string, string] = ['#46512f', '#566238', '#363f26'];

export function half(K: Kit, party: number, k: 1 | -1) {
  const X = place(party, k), span = (p: number, q: number): [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))];
  return {
    X, span, slab: (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => K.slab(span(d0, d1)[0], b0, span(d0, d1)[1], b1, y0, y1, c),
    hull: (c: string, ...p: readonly P3[]): RoofPart => K.hull(c, ...p.map(([d, b, y]): P3 => [X(d), b, y])), front: (d0: number, d1: number, b: number, out = 0): Side => K.lift(K.front(...span(d0, d1), b), out),
    ring: (bay: readonly (readonly [number, number])[], wall = 0): [number, number][] => { const r = bay.map(([d, b]): [number, number] => [X(d), wall + b]); return k > 0 ? r : r.reverse(); },
  };
}
export function pediment(K: Kit, a0: number, a1: number, wall: number, b: number, y: { beam: number; foot: number; peak: number }, c: { tiles: string; line: string; board: string; face: string }, lap = 0.25): RoofPart[] {
  const m = (a0 + a1) / 2, e = b + lap, g0 = a0 + 0.3, g1 = a1 - 0.3, rise = (y.peak - y.foot) / (m - a0);
  return [
    ...([a0, a1] as const).flatMap((a) => K.slope([[a, e, y.foot], [m, e, y.peak], [m, wall, y.peak], [a, wall, y.foot]], c.tiles, c.line, 0.09)), ...K.barge(a0, a1, y.foot - 0.02, [m, y.peak - 0.02], e + 0.03, c.board, 0.17),
    K.hull(c.face, ...[b, b - 0.08].flatMap((v): P3[] => [[g0, v, y.foot - 0.03], [g1, v, y.foot - 0.03], [g1, v, y.foot + 0.3 * rise - 0.1], [m, v, y.peak - 0.12], [g0, v, y.foot + 0.3 * rise - 0.1]])),
    K.slab(g0, b - 0.18, g1, b, y.beam, y.foot, c.board), K.slab(g0, wall, g0 + 0.16, b - 0.1, y.beam, y.foot - 0.02, c.board), K.slab(g1 - 0.16, wall, g1, b - 0.1, y.beam, y.foot - 0.02, c.board), K.slab(g0 + 0.1, wall, g1 - 0.1, b - 0.12, y.foot - 0.12, y.foot - 0.06, LINING),
    K.slab(a0, wall, g0 + 0.02, e - 0.02, y.foot - 0.14, y.foot - 0.06, c.board), K.slab(g1 - 0.02, wall, a1, e - 0.02, y.foot - 0.14, y.foot - 0.06, c.board),
  ];
}
export function stair(K: Kit, a0: number, a1: number, b: number, floor: number, n: number, tread: number, c: { step: string; worn?: string; rail: string }, rails: readonly number[] = [a0 - 0.05, a1 + 0.05], h = 0.92): RoofPart[] {
  const L = (n - 1) * tread, up = floor / n, foot = b + L;
  return [
    ...K.flight(a0, a1, b, floor, n, tread, c.step, c.worn ?? c.step), ...rails.flatMap((a) => [
      ...[[h - 0.08, h], [0.14, 0.2]].map(([p, q]) => K.hull(c.rail, ...[a - 0.035, a + 0.035].flatMap((v): P3[] => [[v, b, floor + p!], [v, b, floor + q!], [v, foot, up + p!], [v, foot, up + q!]]))), K.slab(a - 0.05, foot - 0.05, a + 0.05, foot + 0.05, 0, up + h + 0.08, c.rail), K.slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, 0, floor + h + 0.08, c.rail),
      ...nearOnly(range(Math.round(L / 0.16) - 1).map((i) => { const t = (i + 1) / Math.round(L / 0.16), y = floor - (floor - up) * t; return K.slab(a - 0.015, b + L * t - 0.02, a + 0.015, b + L * t + 0.02, y + 0.16, y + h - 0.06, c.rail); })),
    ]),
  ];
}
export function lattice(S: Side, p: number, q: number, y0: number, y1: number, back: string, lath: string, pitch = 0.2): RoofPart[] {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), h = y1 - y0, n = Math.max(1, Math.floor((s1 - s0 - h) / pitch));
  return [bar(S.F, s0, s1, y0, y1, 0, back, -0.06), ...painted(S.F, range(n + 1).flatMap((i): Pt[][] => { const s = s0 + ((s1 - s0 - h) * i) / n; return [[[s, y0], [s + 0.05, y0], [s + h, y1 - 0.05], [s + h, y1], [s + h - 0.05, y1], [s, y0 + 0.05]], [[s, y1], [s, y1 - 0.05], [s + h - 0.05, y0], [s + h, y0], [s + h, y0 + 0.05], [s + 0.05, y1]]]; }), lath, 0.012).flatMap((x) => nearOnly([x])),
    bar(S.F, s0, s1, y0, y0 + 0.06, 0.02, lath, 0)];
}
export function boxDormer(K: Kit, a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, side: string, trim: string, top: string, out = 0.3): RoofPart[] {
  return [K.slab(a0, b0, a1, b1, y0, y1, side), K.slab(a0 - out, b0 - out, a1 + out, b1 + out, y1, y1 + 0.06, LINING), K.slab(a0 - out - 0.03, b0 - out - 0.03, a1 + out + 0.03, b1 + out + 0.03, y1 + 0.05, y1 + 0.2, trim), K.slab(a0 - out, b0 - out, a1 + out, b1 + out, y1 + 0.18, y1 + 0.24, top)];
}
export const framed = (K: Kit, S: Side, p: number, q: number, y0: number, y1: number, colour: string, lights = 1, rail = 0, d = 0.09): RoofPart => { K.sash(S, p, q, y0, y1, { frame: colour, lights, rail, sill: false }); const s = S.s(p), t = S.s(q); return bar(S.F, Math.min(s, t) - d, Math.max(s, t) + d, y0 - d, y1 + d, 0.02, colour); };
export const PANES = { top: [[0.18, 0.55, 0.82, 0.93]], long: [[0.16, 0.3, 0.84, 0.94]], four: [[0.2, 0.55, 0.48, 0.73], [0.52, 0.55, 0.8, 0.73], [0.2, 0.76, 0.48, 0.94], [0.52, 0.76, 0.8, 0.94]] } as const;
export { GLASS };
export const railings = (K: Kit, a0: number, a1: number, b: number, seed: number, h = 0.7): RoofPart[] => [...K.fence([[a0, b, 0.02], [a1, b, 0.02]], 0.85, IRON, { pitch: 0.13 }), ...(seed ? range(Math.round((a1 - a0) / 0.8)).flatMap((i) => shrub(K, a0 + 0.4 + i * 0.8, b - 0.5, 0.42, h + (i % 3) * 0.06, seed + i, HEDGE)) : [])];
