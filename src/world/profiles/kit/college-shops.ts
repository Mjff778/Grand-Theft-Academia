import type { RoofPart } from '../../appearance/profile.ts';
import { disc, letters, painted, range, type Face, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { HENRY, MID, NO_191, NO_195, NO_199, PAIR as P } from './college-beverley-plan.ts';
import { pairKit, type PairKit } from './college-gables.ts';
import { patch, type Light } from './shop-walls.ts';
import { sideGable } from './spadina-crescent-pieces.ts';
import { face } from './stonework.ts';

export const RED = '#825645', RED_MORTAR = '#6c5349', BROWN = '#65544a', BROWN_MORTAR = '#57493f', CREAM = '#a69c8c', CREAM_MORTAR = '#99907f';
const CORAL = '#7a5043', GREY_TILE = '#6b6866', SLATE = '#4c5057', IRON = '#26282b', GLASS = '#38424a', WHITE = '#d3d2cb';
const rail = (S: Side, s0: number, s1: number, y0: number, y1: number, colour: string, out: number): RoofPart => S.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -0.05, out, colour);
const board = (K: PairKit, d0: number, d1: number, b: number): Face => face(K.ab(K.X(d0), b), K.ab(K.X(d1), b), K.ab(K.X((d0 + d1) / 2), b - 2));
const parasol = (K: PairKit, a: number, b: number, r: number, cloth: string, table = '#4b3a2f'): RoofPart[] => [
  K.hull(cloth, ...range(6).map((i): P3 => [a + r * Math.cos(i * 1.047), b + r * Math.sin(i * 1.047), 2.45]), [a, b, 3.05]), K.slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, 0, 2.6, '#c4c5c3'), K.slab(a - 0.42, b - 0.42, a + 0.42, b + 0.42, 0.68, 0.75, table),
];
const patio = (K: PairKit, path: readonly (readonly [a: number, b: number])[], colours: readonly string[]): RoofPart[] => path.slice(1).flatMap(([a, b], i) => K.fence([[path[i]![0], path[i]![1], 0], [a, b, 0]], 0.98, colours[i % colours.length]!, { pitch: 0.16, thick: 0.02 }).filter((p) => p.type !== 'fineRelief'));

export function pub(): RoofPart[] {
  const m = MID[191], K = pairKit(NO_191, m, { brick: RED, mortar: RED_MORTAR, tiles: CORAL, line: '#63392f', board: '#b9b2a2', panel: '#aaa292', carving: '#5f594e', bracket: '#b4ad9d', frame: WHITE, glass: GLASS, stone: '#5e3a2f', gutter: '#a39d8f' }), { X, box, hull } = K;
  const [y0, y1] = [3.42, 4.86], F = board(K, -5.6, 5.6, 0.3), GILT = '#c9a55a', DARK = '#1f1c1d', WINE = '#5a1e1d', H = K.west(-0.5, HENRY.b0, P.front), h = (b: number): number => b - HENRY.b0, R = K.west(m - P.wing.half, P.wing.b0, HENRY.b0);
  const flag = (d: number, stripes: readonly string[]): RoofPart[] => { const a = X(d); return [hull('#8f7a55', [a, -0.9, 4.95], [a + 0.05, -0.9, 4.95], [a, 0.5, 6.95], [a + 0.05, 0.5, 6.95], [a, -0.85, 4.9], [a, 0.55, 6.9]), ...stripes.map((c, i) => hull(c, ...[0, 0.03].flatMap((t): P3[] => [[a + t, 0.45 - i * 0.2, 6.75 - i * 0.29], [a + t, 0.45 - (i + 1) * 0.2, 6.75 - (i + 1) * 0.29], [a + t + 0.1 + i * 0.15, 0.42 - i * 0.13, 5.45 - i * 0.12], [a + t + 0.25 + i * 0.15, 0.42 - (i + 1) * 0.13, 5.45 - (i + 1) * 0.12]])))]; };
  return [
    ...K.body(), ...K.sides.flatMap((k) => { const [l, f, r] = K.faces(k).S as [Side, Side, Side]; return [K.glaze(f, [[f.F.length / 2, 1.0, 1.5, 3.3]], [1, 1]), ...[l, r].map((c) => K.glaze(c, [[c.F.length / 2, 0.55, 1.5, 3.3]])), rail(f, 0.2, f.F.length - 0.2, 1.36, 1.5, IRON, 0.12)]; }),
    K.glaze(K.wall, [[0.75, 0.9, 1.15, 3.1], [3.05, 1.5, 1.15, 3.2]], [1, 1]), ...K.door(K.wall, X(-0.75), X(0.35), P.floor, 3.15, { frame: '#3c2a22', leaf: '#5a2b22' }).filter((p) => p.type !== 'fineRelief'), ...K.steps(-1.1, 1.1, 5, '#8b8882', '#97948d'), ...[-1.35, 1.35].map((d) => box(d - 0.22, -0.4, d + 0.22, 0.2, 0, 1.15, RED)),
    box(-5.7, -1.35, 5.6, 0.36, y0, y1, DARK), box(-5.78, -1.35, 5.68, 0.44, y1, y1 + 0.1, '#2b2728'), ...patch(F, [[0.32, 10.95, y0 + 0.1, y1 - 0.1]], GILT, 0.075), ...patch(F, [[0.37, 10.9, y0 + 0.15, y1 - 0.15]], WINE, 0.085), ...patch(F, [[0.5, 1.9, y0 + 0.15, y1 - 0.15], [9.4, 10.75, y0 + 0.15, y1 - 0.15]], '#3a1818', 0.095),
    ...letters(F, 5.6, 3.86, 0.6, 'COLD FEET PUB', GILT, 0.12, 6.6, 0.2), ...painted(F, [disc(1.2, 4.14, 0.42, 12)], GILT, 0.1), ...painted(F, [disc(1.2, 4.14, 0.33, 10)], '#3a2620', 0.11), ...letters(F, 1.2, 4.02, 0.24, 'CF', GILT, 0.12, 0.5, 0.2), ...painted(F, [disc(10.05, 4.14, 0.42, 10)], '#a92f2a', 0.1), ...letters(F, 10.05, 4.04, 0.2, 'ALE', '#d9cfae', 0.115, 0.6, 0.18),
    K.slab(-0.86, -9.2, -0.5, 0.3, 4.05, 4.95, DARK), ...((): RoofPart[] => { const G = face(K.ab(-0.86, -9.2), K.ab(-0.86, 0.3), K.ab(1, -4)); return [...patch(G, [[0.12, 9.3, 4.15, 4.85]], WINE, 0.01), ...letters(G, 4.7, 4.28, 0.44, 'COLD FEET PUB', GILT, 0.02, 7.4, 0.2)]; })(),
    ...flag(-1.6, ['#26282b', '#a92f2a', '#c9a23a']), ...flag(0.95, ['#b32d2c', '#d8d6d0', '#b32d2c']), ...flag(4.3, ['#26282b', '#c9a23a', '#a92f2a']),
    ...sideGable(K, -1, { a: HENRY.a0, b0: HENRY.b0 + 0.1, b1: HENRY.b1 + 0.6, eave: 8.3, ridge: HENRY.ridge, in: 5 }, CORAL, '#63392f', '#b9b2a2', RED, RED_MORTAR), K.course([[HENRY.a0, HENRY.b0], [HENRY.a0, HENRY.b1 + 0.7]], 7.5, 8.4, 0.03, RED, 'brick', RED_MORTAR),
    ...painted(H.F, [[[1.35, 8.65], [1.85, 8.15], [2.35, 8.65], [1.85, 9.15]]], '#5e3a2f', 0.06), ...painted(H.F, [[[1.55, 8.65], [1.85, 8.35], [2.15, 8.65], [1.85, 8.95]]], RED, 0.07), K.glaze(H, [[1.85, 0.95, 5.1, 7.2], [1.85, 0.95, 1.9, 3.8], [h(-6.6), 0.9, 5.2, 7.2]], [1, 1]), K.glaze(H, [[h(-6.6), 0.9, 8.4, 9.8], [h(-8), 2.1, 1.7, 3.6]], [1, 1, 1]),
    K.glaze(R, [[2.4, 0.85, 4.9, 6.6], [2.4, 0.8, 2.3, 3.4]], [1, 1]), rail(R, 3.7, 4.65, 1.4, 3.4, '#5a2b22', 0.05), K.slab(m - P.wing.half - 1.2, -15.6, m - P.wing.half, -13.5, 0, 1.4, '#5a4a3c'),
    ...((): RoofPart[] => { const a = X(-6) - 0.75, Q = face(K.ab(a - 0.45, -0.5), K.ab(a + 0.45, -0.5), K.ab(a, -2)); return [K.slab(a - 0.4, -0.56, X(-6), -0.52, 5.75, 5.8, IRON), Q.solid(disc(0.45, 5.25, 0.42, 10), -0.08, 0, WHITE), ...painted(Q, [disc(0.45, 5.25, 0.34, 10)], '#8d9196', 0.012)]; })(),
    ...parasol(K, X(-3.6), 1.35, 1.2, '#2c56a5'), ...parasol(K, X(4.3), 1.35, 1.2, '#2c56a5'), ...parasol(K, X(-7.4), -1.6, 1.15, '#33333a'), ...parasol(K, X(-7.4), -4.6, 1.15, '#33333a'),
    ...patio(K, [[X(-7.9), -6.5], [X(-7.9), -1.4], [X(-6.8), 1.6], [X(-5.1), 2.4], [X(-3.2), 2.4], [X(-1.6), 2.4]], ['#a8322d', '#c9a23a', '#a8322d', '#c9a23a', '#a8322d']), ...patio(K, [[X(1.5), 2.55], [X(3.7), 2.55], [X(6.0), 2.55]], ['#a8322d', '#c9a23a']),
  ];
}

const hood = (K: PairKit, d0: number, d1: number, y0: number, y1: number, colour: string): RoofPart => K.hull(colour, ...[d0, d1].flatMap((d, i): P3[] => { const j = i ? -1 : 1; return [[K.X(d), 0.0, y0], [K.X(d), 0.85, y0], [K.X(d), 0.85, y1 - 0.35], [K.X(d + j * 0.12), 0.62, y1 - 0.06], [K.X(d + j * 0.15), 0, y1]]; }));
export function buns(): RoofPart[] {
  const m = MID[195], K = pairKit(NO_195, m, { brick: BROWN, mortar: BROWN_MORTAR, tiles: GREY_TILE, line: '#5a5756', board: '#4b4139', panel: '#54483f', carving: '#7a6b5c', bracket: '#4b4139', frame: '#b5b0a3', glass: GLASS, stone: '#4a3d35', gutter: '#4b4139' }, true), { X, box } = K, PAINT = '#cfcdc7';
  const L = board(K, -5.75, -1.75, 0.87), R = board(K, 1.75, 5.75, 0.87), W = K.wall, at = (d: number): number => d + P.bay.d0;
  const table = (d: number, b: number): RoofPart[] => [box(d - 0.8, b - 0.3, d + 0.8, b + 0.3, 0.7, 0.76, '#4d5154'), ...[-0.62, 0.62].map((t) => box(d - 0.8, b + t - 0.12, d + 0.8, b + t + 0.12, 0.42, 0.47, '#4d5154')), ...[-0.55, 0.55].map((u) => box(d + u - 0.03, b - 0.6, d + u + 0.03, b + 0.6, 0, 0.7, '#3b3e41'))];
  return [
    ...K.body(), ...K.sides.flatMap((k) => { const { path, S } = K.faces(k), f = S[1]!, n = f.F.length; return [K.course(path, 0, 3.35, 0.05, PAINT, 'painted-brick', '#c3c1ba'), K.glaze(K.lift(f, 0.05), [[n / 2 - 0.7, 1.0, 1.2, 3.0], [n / 2 + 0.7, 1.0, 1.2, 3.0]], [1], IRON), rail(K.lift(f, 0.05), n / 2 - 1.35, n / 2 + 1.35, 1.04, 1.18, IRON, 0.12)]; }),
    hood(K, -5.75, -1.75, 3.08, 4.72, '#d5d6d3'), ...patch(L, [[0.02, 1.0, 3.12, 4.32]], '#5db59b', 0.012), ...painted(L, [disc(0.5, 3.75, 0.34, 10)], WHITE, 0.02), ...painted(L, [disc(0.42, 3.78, 0.17, 8)], '#c9743a', 0.028), ...letters(L, 2.05, 3.3, 0.36, 'BUN VOYAGE', '#23282c', 0.02, 1.95, 0.2), ...patch(L, [[3.12, 3.94, 3.2, 4.25]], '#22252a', 0.02), ...painted(L, [disc(3.53, 3.85, 0.26, 10)], '#c9a55a', 0.028), ...painted(L, [disc(3.53, 3.85, 0.2, 10)], '#22252a', 0.034), ...letters(L, 3.53, 3.75, 0.2, 'W', '#c9a55a', 0.04, 0.3, 0.2),
    hood(K, 1.75, 5.75, 3.08, 4.62, '#1f5447'), ...patch(R, [[0.02, 3.98, 3.1, 3.98]], '#1c4d3f', 0.008), ...letters(R, 1.25, 3.27, 0.58, 'SUB', '#e2e1da', 0.02, 1.5, 0.24), ...letters(R, 2.85, 3.27, 0.58, 'PAR', '#d9a93a', 0.02, 1.5, 0.24),
    K.on(W, X(-0.25), X(0.25), P.floor, 3.3, 0.08, PAINT), K.on(W, X(-1.95), X(-1.5), P.floor, 3.3, 0.08, PAINT), K.on(W, X(1.55), X(1.95), P.floor, 3.3, 0.08, PAINT), ...[[-1.42, -0.42, '#33302e'], [0.36, 1.45, '#3b3a36']].flatMap(([p, q, c]) => [K.on(W, X(p as number), X(q as number), P.floor, 3.05, 0.04, c as string)]), K.glaze(W, [[at(-0.92), 0.8, 1.1, 2.9], [at(0.9), 0.9, 1.1, 2.9]], [1], '#33302e'),
    ...patch(W.F, [[at(-1.35), at(-0.5), 3.1, 3.62]], '#9e2b28', 0.1), ...letters(W.F, at(-0.92), 3.24, 0.2, 'LAST STOP', '#e0dcd0', 0.11, 0.75, 0.2), ...patch(W.F, [[at(0.3), at(1.5), 3.1, 3.62]], '#d4d2ca', 0.1), ...letters(W.F, at(0.9), 3.27, 0.17, 'YOU GET TEA', '#33302e', 0.11, 1.05, 0.18),
    ...K.steps(-1.75, 1.75, 5, '#8a8883', '#98958e'), ...[-1.68, 0, 1.68].flatMap((d) => K.rail(d, 5, IRON)),
    ...table(4.0, 1.7), ...table(6.0, 1.7), ...patio(K, [[X(-6.1), 2.4], [X(-2.1), 2.4]], [IRON]),
  ];
}

export function kitchens(): RoofPart[] {
  const m = MID[199], K = pairKit(NO_199, m, { brick: CREAM, mortar: CREAM_MORTAR, kind: 'painted-brick', tiles: SLATE, line: '#3f4349', board: '#aeb0ad', panel: '#b5b7b3', carving: '#a5a7a3', bracket: '#4c4139', frame: '#3b332f', glass: GLASS, stone: '#978a75', gutter: '#6b3f33' }), { X, box, hull } = K, W = K.wall, at = (d: number): number => d + P.bay.d0;
  const M = board(K, -2.35, 3.25, 0.24), E = K.east(X(6), P.back, P.front), n = E.F.length, e = X(6);
  const sign = (k: 1 | -1, colour: string): RoofPart[] => { const { path } = K.faces(k); return [K.course(path, 3.12, 4.72, 0.22, colour, undefined, undefined, { depth: 0.3 })]; };
  const [lo, lf] = K.faces(-1).S as [Side, Side, Side], [ri, rf, ro] = K.faces(1).S as [Side, Side, Side], put = (S: Side): Face => K.lift(S, 0.22).F, deck = (y: number, b0: number, b1: number): RoofPart => K.slab(e, b0, e + 1.05, b1, y - 0.06, y, IRON);
  return [
    ...K.body(), ...K.sides.flatMap((k) => { const [l, f, r] = K.faces(k).S as [Side, Side, Side]; return [K.glaze(f, [[f.F.length / 2, 0.95, 1.25, 3.05]]), ...[l, r].map((c) => K.glaze(c, [[c.F.length / 2, 0.55, 1.25, 3.05]]))]; }),
    ...sign(-1, '#d3d1ca'), ...sign(1, '#2f2450'), box(-2.35, -1.35, 0.42, 0.24, 3.5, 4.95, '#474d52'), box(0.42, -1.35, 3.0, 0.24, 3.5, 4.95, '#26261f'),
    ...painted(put(lf), [disc(lf.F.length / 2, 3.95, 0.62, 12).map(([s, y]): Pt => [lf.F.length / 2 + (s - lf.F.length / 2) * 1.35, 3.95 + (y - 3.95) * 0.75])], '#cf6a33', 0.012), ...painted(put(lf), [disc(lf.F.length / 2, 3.95, 0.54, 12).map(([s, y]): Pt => [lf.F.length / 2 + (s - lf.F.length / 2) * 1.35, 3.95 + (y - 3.95) * 0.72])], '#d8d6cf', 0.02), ...letters(put(lf), lf.F.length / 2, 3.79, 0.32, 'TOFU YOU', '#cf6a33', 0.03, 1.25, 0.24), ...patch(put(lo), [[0.25, 0.85, 3.45, 4.2]], '#cf6a33', 0.012),
    ...patch(M, [[0.2, 0.75, 4.0, 4.55]], '#d8d6cf', 0.02), ...letters(M, 1.75, 4.28, 0.3, 'HOTDOG', '#dfe0dc', 0.02, 1.75, 0.24), ...letters(M, 1.75, 3.86, 0.3, 'DAYS OUT', '#dfe0dc', 0.02, 1.75, 0.24), ...letters(M, 4.05, 4.12, 0.42, 'TWO FEET', '#dfe0dc', 0.02, 2.1, 0.2), ...letters(M, 4.05, 3.8, 0.13, 'COLD BREW AND TEA', '#b8b7ac', 0.02, 1.7, 0.16),
    ...[rf, ro].flatMap((S) => letters(put(S), S.F.length / 2, 3.8, 0.32, 'CHEATIME', '#d8d2e2', 0.015, S.F.length * 0.8, 0.2)), ...letters(put(ri), ri.F.length / 2, 3.8, 0.26, 'CHEATIME', '#d8d2e2', 0.015, ri.F.length * 0.72, 0.2),
    ...((): RoofPart[] => { const c = X(3.5); return [hull('#d3d4d2', ...[5.7, 7.2].flatMap((y): P3[] => [[c - 0.05, 0.12, y], [c + 0.05, 0.12, y], [c - 0.05, 0.8, y + 0.12], [c + 0.05, 0.8, y + 0.12]])), ...painted(face(K.ab(c - 0.05, 0.12), K.ab(c - 0.05, 0.8), K.ab(c + 1, 0.4)), [disc(0.34, 6.95, 0.13, 8), [[0.2, 6.0], [0.3, 6.0], [0.34, 6.7], [0.24, 6.7]], [[0.42, 6.1], [0.5, 6.1], [0.46, 6.65], [0.38, 6.65]]], '#2c4a7a', 0.012)]; })(),
    K.on(W, X(-1.75), X(-0.35), P.floor, 3.3, 0.04, '#40352f'), K.on(W, X(0.1), X(1.05), P.floor, 3.1, 0.06, '#252b45'), K.glaze(W, [[at(-1.4), 0.6, 1.1, 3.0], [at(-0.72), 0.6, 1.1, 3.0]], [1], '#40352f'), ...patch(W.F, [[at(0.3), at(0.85), 1.6, 2.7]], '#c7c9cf', 0.08), ...patch(W.F, [[at(-1.65), at(-0.45), 3.08, 3.45]], '#9e2b28', 0.1), ...letters(W.F, at(-1.05), 3.17, 0.18, 'KITCHEN', '#ddd8ca', 0.11, 1.0, 0.2),
    ...K.steps(-0.4, 1.7, 5, '#8c4c3b', '#7f4536'), ...[-0.45, 1.75].flatMap((d) => K.rail(d, 5, IRON)), ...K.fence([[X(-1.95), -0.36, P.floor], [X(-0.45), -0.36, P.floor]], 0.95, IRON, { pitch: 0.14, thick: 0.02 }).filter((p) => p.type !== 'fineRelief'),
    ...patio(K, [[X(-5.9), 2.4], [X(-2.2), 2.4]], [IRON]),
    K.glaze(E, [[n - 1.6, 0.85, 5.0, 6.8], [2.2, 0.85, 5.0, 6.8], [n - 1.6, 0.85, 1.4, 3.1]]), K.on(E, -5.6, -4.8, 5.05, 7.05, 0.05, '#4a4541'),
    deck(5.0, -6.2, -3.8), deck(7.2, -8.6, -6.6), hull(IRON, ...[0.12, 0.9].flatMap((u): P3[] => [[e + u, -6.8, 7.18], [e + u, -4.4, 5.02], [e + u, -6.8, 6.98], [e + u, -4.4, 4.82]])), hull(IRON, ...[0.12, 0.9].flatMap((u): P3[] => [[e + u, -6.0, 4.98], [e + u, -9.4, 2.4], [e + u, -6.0, 4.78], [e + u, -9.4, 2.2]])),
    ...[[[-6.2, 5.0], [-3.8, 5.0]], [[-8.6, 7.2], [-6.6, 7.2]], [[-6.8, 7.18], [-4.4, 5.02]], [[-6.0, 4.98], [-9.4, 2.4]]].flatMap((q) => K.fence(q.map(([b, y]): P3 => [e + 1.03, b!, y!]), 0.95, IRON, { pitch: 0.16, thick: 0.02 }).filter((p) => p.type !== 'fineRelief')), ...[[-6.1, 5], [-3.9, 5], [-8.5, 7.2]].map(([b, y]) => hull(IRON, [e, b! - 0.03, y! - 0.9], [e, b! + 0.03, y! - 0.9], [e, b! - 0.03, y! - 0.8], [e, b! + 0.03, y! - 0.8], [e + 1, b! - 0.03, y! - 0.06], [e + 1, b! + 0.03, y! - 0.06])),
  ];
}
