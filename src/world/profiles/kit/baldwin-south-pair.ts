import type { RoofPart } from '../../appearance/profile.ts';
import { endWall, gable, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { bar, CONCRETE, DARK, GLASS, houseKit, nearOnly, painted, range, ringStones, roundWindow, stroke, WHITE, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { PAIR_A as T } from './baldwin-south-plan.ts';
import { frieze, halfGable, porchPost } from './baldwin-south-pieces.ts';

export interface PairPaint { wall: string; seam: string; stone: string; board: string; sash: string; porch: string; base: string; door: string }
export const TILES = '#6b6e69', LINE = '#4c4f4b';

export function pairHouse(house: House, k: 1 | -1, C: PairPaint) {
  const K = houseKit(house, { brick: C.wall, mortar: C.seam, frame: C.sash, sill: C.stone, surface: 'painted-brick', shade: DARK }), { hull, sash, on } = K, M = T.mid, B = T.bay, f = T.floor;
  const X = (d: number): number => T.party + k * d, H = (colour: string, ...p: readonly P3[]): RoofPart => hull(colour, ...p.map(([d, b, y]): P3 => [X(d), b, y]));
  const slab = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => K.slab(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, y0, y1, c);
  const front = (d0: number, d1: number, b: number): Side => K.front(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b), outside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.east(X(d), b0, b1) : K.west(X(d), b0, b1));
  const line = (...p: readonly AB[]): AB[] => { const q = p.map(([d, b]): AB => [X(d), b]); return k > 0 ? q : q.reverse(); }, span = (p: number, q: number): readonly [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))];
  const main: Slopes = { front: [T.main + 0.3, T.eave], back: k > 0 ? [-4.35, 9.5] : [T.back - 0.2, 7.05], ridge: [T.ridge.b, T.ridge.y] }, bay = front(B.d0, B.d1, B.b), mid = front(0, M.d, M.b), half = (B.d1 - B.d0) / 2;

  const face = (): RoofPart[] => {
    const c = B.c, F = bay.F, s = bay.s(X(c)), stone = (y0: number, y1: number, w: number, out = 0.07): RoofPart => on(bay, X(c) - w, X(c) + w, y0, y1, out, C.stone), whole = line([0, M.b], [M.d, M.b]), side = outside(M.d, T.main, M.b);
    sash(bay, X(c) - 0.88, X(c) - 0.03, 4.68, 6.48, { sill: false, rail: 0.42 }); sash(bay, X(c) + 0.03, X(c) + 0.88, 4.68, 6.48, { sill: false, rail: 0.42 });
    sash(bay, X(c) - 0.88, X(c) + 0.88, 2.94, 3.46, { sill: false, rail: 0 }); sash(bay, X(c) - 0.88, X(c) + 0.88, 1.27, 2.9, k > 0 ? { sill: false, rail: 0, lights: 3, frame: WHITE } : { sill: false, rail: 0 });
    if (k < 0) sash(bay, X(c) - 0.88, X(c) + 0.88, 1.27, 1.72, { sill: false, rail: 0, lights: 2 });
    sash(mid, X(0.58), X(1.46), 4.74, 6.6, { rail: 0.46, frame: WHITE }); sash(side, 1.36, 2.08, 4.62, 6.3, { rail: 0.48 });
    return [
      stone(6.56, 6.88, 1.02), stone(4.5, 4.66, 1.02, 0.12), stone(3.52, 3.84, 1.02), stone(1.09, 1.25, 1.06, 0.12), on(mid, X(0.46), X(1.58), 4.58, 4.74, 0.12, C.stone), on(bay, X(c) - 0.74, X(c) + 0.74, 7.1, 7.24, 0.12, C.stone),
      ...roundWindow(F, s, 7.24, 0.86, 0.45, WHITE, GLASS, { out: 0.05, bar: 0.075, k: 8, rail: false, bars: true }), ...nearOnly(ringStones(F, s, 0.92, 7.26, C.board, { deep: 0.13, out: 0.07, k: 8, t0: 0 })),
      ...nearOnly([...range(11).map((i) => { const u = s - 0.95 + i * 0.19; return bar(F, u - 0.055, u + 0.055, 4.12, 4.22, 0.05, C.wall); }), on(bay, X(c) - 1.05, X(c) + 1.05, 4.22, 4.29, 0.06, C.wall), on(bay, X(c) - 1.05, X(c) + 1.05, 4.05, 4.1, 0.03, C.seam), on(bay, X(c) - 0.92, X(c) + 0.92, 6.46, 6.56, 0.05, C.sash)]),
      K.course(line([B.d0, T.main], [B.d0, B.b], [B.d1, B.b], [B.d1, T.main]), 0, 0.82, 0.05, C.base, 'rough-stone', DARK), K.course(k > 0 ? [...whole, [X(M.d), T.main]] : [[X(M.d), T.main], ...whole], 0, 0.82, 0.05, C.base, 'rough-stone', DARK), K.course(line([B.d1, T.main], [T.end, T.main]), 0, 0.82, 0.05, C.base, 'rough-stone', DARK),
      K.gutter(...span(B.d1 + 0.02, T.end + 0.08), T.main + 0.3, T.eave + 0.02, C.board), slab(B.d1, T.main, T.end + 0.06, T.main + 0.28, T.eave - 0.2, T.eave - 0.1, C.board), ...K.pipe(front(M.d, B.d0, T.main), X((M.d + B.d0) / 2), 0.2, 6.5, k > 0 ? C.wall : DARK),
      ...nearOnly([on(bay, X(B.d1) - k * 0.5, X(B.d1) - k * 0.2, 0.2, 0.55, 0.06, GLASS)]),
    ];
  };
  const roofs = (): RoofPart[] => {
    const G = { a: X(B.c), half: B.half, y: B.y, foot: B.foot }, o = 0.4, feet = ([-1, 1] as const).map((j) => bar(bay.F, bay.s(X(B.c) + j * (half + 0.06)) - 0.09, bay.s(X(B.c) + j * (half + 0.06)) + 0.09, G.foot - 0.92, G.foot - 0.7, o - 0.04, C.board, 0));
    const F = K.lift(bay, o + 0.03).F, u = F.length / 2, m = (G.y - G.foot) / G.half, ribs = painted(F, [-1, 1].flatMap((j) => range(11).map((i) => { const x = 0.12 + i * 0.145, y = G.y - 0.1 - x * m; return stroke([u + j * x, y, u + j * x, y - 0.1, 0.03, 0.03]); })), LINE, 0.045);
    return [
      ...mainRoof(K, ...span(0, T.end + 0.1), main, TILES, LINE), ...endWall(K, X(T.end), k, k > 0 ? -4.3 : T.back, T.main, T.eave - 0.12, main),
      ...gable(K, G, B.b, 6.88, span(B.d0, B.d1), main, TILES, LINE, o, 0.14), ...K.barge(G.a - G.half - 0.02, G.a + G.half + 0.02, G.foot - 0.02, [G.a, G.y + 0.01], B.b + o + 0.04, C.board, 0.68, 0.06), ...feet, ...nearOnly(ribs),
      ...halfGable(K, k, { a: T.party, half: M.half, y: M.y, foot: M.foot }, M.b, 6.38, M.d, main, { tiles: TILES, line: LINE, board: C.board, deep: 0.92, over: 0.42 }), H(C.board, ...[M.b, M.b + 0.44].flatMap((v): P3[] => [[M.d - 0.02, v, 6.24], [M.d + 0.16, v, 6.24], [M.d - 0.02, v, 6.5], [M.d + 0.16, v, 6.5]])),
    ];
  };
  const porch = (): RoofPart[] => {
    const e = 3.65, b = 3.45, y = 3.78, top = 4.5, w = 2.08, S = front(0, 1.86, b), R = outside(1.86, M.b, b), D = (d0: number, d1: number, y0: number, y1: number, c: string, at = e): RoofPart => slab(d0, at - 0.1, d1, at, y0, y1, c), back = (h: number): number => e - ((h - y) / (top - y)) * (e - M.b), P = C.porch;
    const roof: P3[] = [[0, e, y], [w, e, y], [w - 0.06, M.b, top], [0, M.b, top]], tip: P3[] = [[0.78, e + 0.05, 3.86], [0, e + 0.05, 4.47], [0, back(4.45) - 0.1, 4.47], [0.78, back(3.9), 3.86]];
    return [
      H(TILES, ...roof, ...roof.map(([d, v, h]): P3 => [d, v, h - 0.08])), K.slates([roof.map(([d, v, h]): P3 => [X(d), v, h])], 0.17, LINE), D(0, w, y - 0.12, y + 0.02, P), slab(w - 0.1, M.b, w, e, y - 0.12, y - 0.02, P), H(P, [w - 0.06, M.b, y - 0.1], [w - 0.02, e, y - 0.1], [w - 0.06, M.b, top - 0.06], [w - 0.12, M.b, y - 0.1], [w - 0.08, e, y - 0.1], [w - 0.12, M.b, top - 0.06]),
      H(TILES, ...tip, ...tip.map(([d, v, h]): P3 => [d, v, h - 0.07])), H(P, [0, e + 0.03, 3.8], [0.7, e + 0.03, 3.8], [0, e + 0.03, 4.36], [0, e - 0.05, 3.8], [0.7, e - 0.05, 3.8], [0, e - 0.05, 4.36]), H(P, ...[e + 0.09, e + 0.03].flatMap((v): P3[] => [[0.82, v, 3.86], [0, v, 4.5], [0.82, v, 3.76], [0, v, 4.38]])),
      slab(0, b - 0.05, 1.92, b + 0.05, 3.6, y - 0.1, P), slab(1.81, M.b, 1.91, b, 3.6, y - 0.1, P), ...frieze(S, X(0.04), X(1.8), 3.2, 3.62, P), ...frieze(R, M.b + 0.1, b - 0.06, 3.2, 3.62, P, { bracket: 0.16 }), ...porchPost(K, X(1.86), b, f, 1.32, 3.62, P), slab(1.8, M.b, 1.92, M.b + 0.06, f, 3.62, P),
      slab(0, M.b - 0.05, 2.1, 3.75, 0, f, CONCRETE), ...K.flight(...span(0.02, 2.0), 3.75, f, 3, 0.3, CONCRETE),
      ...K.door(mid, X(0.56), X(1.48), f, 3.16, { frame: C.sash, leaf: C.door, light: 0.42, panes: k > 0 ? [[0.2, 0.74, 0.8, 0.88]] : [[0.24, 0.1, 0.76, 0.9]], knob: 'l' }),
      ...nearOnly([on(mid, X(1.62), X(1.74), 1.95, 2.2, 0.08, '#2a2c2e'), slab(0.6, 2.5, 1.44, 2.95, f, f + 0.02, '#4d4338')]),
    ];
  };
  const parts = (): RoofPart[] => [...face(), ...roofs(), ...porch()];
  return { K, X, H, slab, front, outside, line, span, main, mid, parts };
}
export const sharedLight = (T1: ReturnType<typeof pairHouse>): RoofPart[] => { const F = T1.K.front(T.party - 1, T.party + 1, T.mid.b).F, s = F.length / 2; return [...roundWindow(F, s, 7.4, 1.0, 0.52, WHITE, GLASS, { out: 0.05, bar: 0.075, k: 9, rail: false, bars: true }), ...nearOnly(ringStones(F, s, 1.06, 7.42, WHITE, { deep: 0.14, out: 0.07, k: 9, t0: 0 }))]; };

