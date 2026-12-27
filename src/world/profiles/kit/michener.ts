import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet, type Rows } from './elm-street-pieces.ts';
import { MI as M, NO_MI } from './elm-street-plan.ts';
import { letters, numerals, panes, type Light } from './shop-walls.ts';

export const PALE = '#b7b2a7', BLUE = '#555963', ROOF = '#8d8b85';
const FRAME = '#6f7276', GLASS = '#7d8b94', DARK = '#33383d', JOINT = '#8f8b81', FLOOR = 3.42, K = houseKit(NO_MI, { brick: PALE, mortar: JOINT, frame: FRAME, sill: false, surface: 'panel' }), { slab, hull } = K;
const ribbons = (S: Side, y0: number, y1: number, tall = 1.75, out = 0.12): RoofPart => sheet(S, 0, len(S), y0, y1, { w: 1.32, h: tall, every: 1.46, floor: FLOOR, sill: FLOOR - tall - 0.1, start: ((len(S) % 1.46) + 1.46) / 2, out } satisfies Rows, BLUE);
const joints = (S: Side, y1: number, ups: readonly number[] = []): RoofPart[] => { const L = len(S); return painted(S.F, [...range(Math.floor((y1 - 4) / FLOOR)).map((k): Pt[] => [[0, 4.2 + k * FLOOR], [L, 4.2 + k * FLOOR], [L, 4.25 + k * FLOOR], [0, 4.25 + k * FLOOR]]), ...ups.map((s): Pt[] => [[s, 0], [s + 0.05, 0], [s + 0.05, y1], [s, y1]])], JOINT, 0.05); };
const slot = (S: Side, y0: number, y1: number): RoofPart => sheet(S, 0, len(S), y0, y1, { w: len(S) - 0.12, h: 2.7, every: len(S), floor: FLOOR, sill: 0.4 }, BLUE);

function tower(): RoofPart[] {
  const W = (p: number, q: number, a: number = M.a0): Side => K.west(a, p, q), E = (p: number, q: number, a: number = M.a1): Side => K.east(a, p, q), core = M.core;
  return [
    ...joints(W(M.b0, M.gapW[0]), M.pier), ...joints(W(M.slitW[1], M.b1), M.pier), ...joints(E(M.gapE[1], 54.7), M.pier, [5]), ...joints(E(M.b0, M.slitE[0]), M.pier), ...joints(K.back(M.a0, M.north.a0, M.b0), M.pier), ...joints(K.back(M.north.a1, M.a1, M.b0), M.pier, [5.2]), ...joints(K.front(M.a0, M.south.a0, M.b1), M.pier), ...joints(K.front(M.shaft.a0, M.shaft.a1, M.shaft.b1), M.shaft.top),
    slot(W(...M.slitW, M.a0 + 0.8), 4, M.pier - 1), slot(E(...M.slitE, M.a1 - 0.8), 2.2, M.pier - 1), sheet(K.front(M.shaft.a0, M.shaft.a1, M.shaft.b1), 4.6, 6, 6, 68, { w: 1.2, h: 2.7, every: 1.4, floor: FLOOR, sill: 0.4 }, BLUE),
    ribbons(W(...M.gapW, M.a0 + 0.2), M.bridge, M.ribbon - 0.6), ribbons(E(...M.gapE, M.a1 - 0.2), M.bridge, M.ribbon - 0.6), ...[W(...M.gapW, M.a0 + 0.2), E(...M.gapE, M.a1 - 0.2)].flatMap((S) => [band(S, 0, len(S), M.ribbon - 0.8, M.ribbon + 0.5, 0.2, PALE), band(S, 0, len(S), M.bridge - 0.05, M.bridge + 0.9, 0.2, PALE)]),
    slab(M.a0 + 0.25, M.gapW[0], M.west, M.gapW[1], M.bridge - 0.14, M.bridge - 0.02, '#8b8e99'), slab(M.east, M.gapE[0], M.a1 - 0.25, M.gapE[1], M.bridge - 0.14, M.bridge - 0.02, '#8b8e99'),
    ribbons(W(...M.gapW, M.west), 17.4, 38), ribbons(E(...M.gapE, M.east), 23, 36.8),
    ribbons(K.back(M.north.a0, M.north.a1, M.north.b), 12.6, M.ribbon - 0.6), ribbons(K.front(M.south.a0, M.south.a1, M.south.b), 9, M.ribbon - 0.6), band(K.back(M.north.a0, M.north.a1, M.north.b), 0, 21.1, M.ribbon - 0.8, M.ribbon + 0.5, 0.2, PALE), band(K.front(M.south.a0, M.south.a1, M.south.b), 0, 14.7, M.ribbon - 0.8, M.ribbon + 0.5, 0.2, PALE),
    hull(PALE, ...[M.gapW[1], M.slitW[0]].flatMap((b): P3[] => [[M.a0 + 1, b, M.pier - 0.1], [M.west + 0.1, b, M.pier - 0.1], [M.west + 0.1, b, core + 0.5], [M.west - 1.6, b, core + 0.5]])),
    hull(PALE, ...[M.slitE[1], M.gapE[0]].flatMap((b): P3[] => [[M.a1 - 1, b, M.pier - 0.1], [M.east - 0.1, b, M.pier - 0.1], [M.east - 0.1, b, core + 0.5], [M.east + 1.6, b, core + 0.5]])),
    band(K.back(M.west, M.east, 23.5), 0, M.east - M.west, core - 0.6, core + 0.5, 0.15, PALE), slab(52, 34.5, 55.5, 38, core, core + 6.6, '#cfccc4'), slab(40, 40, 46, 46, core, core + 1.6, '#9a978f'),
  ];
}
function entrance(): RoofPart[] {
  const [b0, b1] = M.gapE, G = K.east(M.east, b0, b1), P = K.east(M.a1, M.gapE[1], 54.7), Q = K.east(M.a1, M.slitE[1], M.gapE[0]), NP = K.east(M.a1, M.b0, M.slitE[0]), L = len(G), FL = 1.08, B = K.east(M.a1 - 0.1, b0, b1);
  return [
    slab(M.east, b0, 67.2, b1, 0, FL, '#a9a59b'), ...range(5).map((i) => slab(67.1, b0 + 0.3, 67.2 + 0.32 * (i + 1), b1 - 6.4, 0, FL - 0.18 * (i + 1), '#b3afa5')), slab(67.2, b1 - 6.4, M.a1 + 1.2, b1, 0, FL, '#a39f95'),
    slab(M.a1 - 1.6, b0, M.a1 - 0.1, b1, 12.0, 17, PALE), hull(BLUE, ...[b0, b1].flatMap((b): P3[] => [[M.a1 - 0.3, b, 12], [M.a1 - 2.4, b, 10.3], [M.a1 - 2.6, b, 10.5], [M.a1 - 0.6, b, 12.1]])), slab(M.east, b0, M.a1 - 2.3, b1, 10.2, 10.5, '#7f828c'),
    slab(M.a1 - 1.2, b0 + 0.1, M.a1 + 0.5, b1 - 0.1, 17, 22.4, '#8f989e'), ...[17.35, 18.95, 20.55].map((y) => ribbon(K.east(M.a1 + 0.5, b0 + 0.1, b1 - 0.1), 0.15, L - 0.35, y, y + 1.5, 9, '#4d545a', '#a9b6bd', 0.03)),
    ribbon(G, 0.2, L - 0.2, FL, 4.9, 12, DARK, '#4a5358', 0.08), ribbon(G, 0.2, L - 0.2, 5.75, 9.6, 12, DARK, '#4a5358', 0.08), bar(G.F, 0.2, L - 0.2, 4.95, 5.7, 0.2, '#2f4f86'), ...painted(G.F, range(24).filter((i) => i < 5 || i > 13).map((i): Pt[] => { const s = 0.3 + i * 0.62; return [[s, 4.96], [s + 0.3, 4.96], [s + 0.3, 5.69], [s, 5.69]]; }), '#c9a53d', 0.22), ...letters(G.F, 6, 5.12, 0.42, 'MICHENER', '#eceae2', 0.23, 4), panes(G.F, range(4).map((i): Light => [6 + i * 1.05, 0.95, FL, 3.3]), '#1f2326', '#39434a', [1], 0.12),
    ...numerals(Q.F, 0.1, 5.1, 0.62, '222', '#4b4a46', 0.12), bar(NP.F, 0.35, 3.95, 4.75, 7.5, 0.12, '#2b4d86'), bar(NP.F, 0.55, 3.75, 5.75, 6.7, 0.14, '#dfe2e6'), ...letters(NP.F, 2.15, 6.02, 0.4, 'MICHENER', '#2b4d86', 0.16, 3), bar(P.F, 6.3, 7.4, 0.1, 2.9, 0.08, '#6d6a63'),
    ...[0.55, 0.95].map((y) => slab(M.a1 + 1.1, b1 - 6.4, M.a1 + 1.16, b1, FL + y, FL + y + 0.06, '#e0dfda')), ...range(7).map((i) => slab(M.a1 + 1.1, b1 - 6.4 + i * 1.05, M.a1 + 1.16, b1 - 6.34 + i * 1.05, FL, FL + 1, '#e0dfda')), slab(M.a1 + 0.4, b1 - 5.9, M.a1 + 0.5, b1 - 5.8, FL, 9.4, '#d8d8d4'),
  ];
}
function garden(): RoofPart[] {
  const [b0, b1] = M.gapW, G = K.west(M.west, b0, b1), L = len(G), white = '#d9d9d4', gate = (p: number, q: number, a: number): RoofPart[] => [
    ...[p, q].flatMap((b) => [slab(a - 0.45, b - 0.45, a + 0.45, b + 0.45, 0, 6.2, PALE), slab(a - 0.22, b - 0.22, a + 0.22, b + 0.22, 6.2, 9.2, white)]), ...[6.5, 8.5].map((y) => slab(a - 0.07, p, a + 0.07, q, y, y + 0.16, white)), ...[K.west(a - 0.08, p, q), K.east(a + 0.08, p, q)].flatMap((G2) => painted(G2.F, range(Math.round((q - p) / 2)).flatMap((i): Pt[][] => { const w = (q - p) / Math.round((q - p) / 2), s = i * w; return [[[s, 6.6], [s + 0.13, 6.6], [s + w, 8.55], [s + w - 0.13, 8.55]], [[s + w - 0.13, 6.6], [s + w, 6.6], [s + 0.13, 8.55], [s, 8.55]]]; }), white, 0.02)),
  ];
  const north = K.back(M.north.a0, M.north.a1, M.north.b), n = len(north);
  return [
    slab(M.a0, b0, M.a0 + 1.6, b1, 12.8, 17.3, PALE), slab(M.a0, b0, M.west, b1, 12.4, 12.9, '#7f828c'), ...[1, 5, 9].map((y) => ribbon(G, 0.2, L - 0.2, y, y + 2.6, 11, DARK, '#4a5358', 0.08)), band(G, 0, L, 3.7, 4.95, 0.12, BLUE), band(G, 0, L, 7.7, 8.95, 0.12, BLUE), slab(M.a0, b0, M.west, b1, 0, 0.12, '#a9a59b'),
    ...gate(21.8, 34.4, 2),
    ribbon(north, 0.4, n - 0.4, 1.9, 5, 14, DARK, '#4a5358', 0.1), slab(M.north.a0, M.b0 - 0.1, M.north.a1, M.north.b, 0, 1.9, PALE), slab(M.north.a0, M.b0 - 0.1, M.north.a1, M.north.b, 8.3, 12.6, PALE), hull(BLUE, ...[M.north.a0, M.north.a1].flatMap((a): P3[] => [[a, M.b0, 8.3], [a, M.north.b + 0.05, 8.3], [a, M.north.b + 0.05, 6.7], [a, M.b0 + 0.35, 6.7]])), slab(M.north.a0, M.b0 - 0.02, M.north.a1, M.b0 + 0.04, 2.7, 2.76, '#8f918f'),
  ];
}
function wing(): RoofPart[] {
  const { a0, a1, b0, b1, top } = M.wing, W = K.west(a0, b0, b1), N = K.back(a0, a1, b0), S = K.front(a0, a1, b1), L = len(W), y = (k: number): number => 9 + 3.15 * k, crown = 25.2, cols = [1.9, 9], deep = 2.2;
  const roof: P3[] = [[a0, b0, top], [a1, b0, top], [a1, b1, top], [a0, b1, top], [a0 + deep, b0 + deep, crown], [a1, b0 + deep, crown], [a1, b1 - deep, crown], [a0 + deep, b1 - deep, crown]];
  const dormer = (F: Side, s: number, w: number): RoofPart => ({ ...F.F.solid([[s - w / 2, top + 0.1], [s + w / 2, top + 0.1], [s + w / 2, top + 2.1], [s, top + 2.8], [s - w / 2, top + 2.1]], -2.2, -0.1, '#c9c8c2'), glass: GLASS, bands: [{ from: F.F.at3(s, -0.1, top + 0.35), to: F.F.at3(s, -0.1, top + 2.1), width: w - 0.3 }] });
  return [
    hull('#a3a39d', ...roof), ...[2.6, 5.4, 8.9, 11.6].map((s) => dormer(W, s, 1.5)), ...range(5).map((i) => dormer(N, 6 + i * 5, 1.9)), ...range(5).map((i) => dormer(S, 4 + i * 5, 1.9)),
    ...joints(W, top, [3.6, 7.4]), ...joints(S, top), ...joints(N, top), band(W, -0.05, L + 0.05, top - 0.4, top + 0.15, 0.12, PALE), band(N, 0, len(N), top - 0.4, top + 0.15, 0.12, PALE), band(S, 0, len(S), top - 0.4, top + 0.15, 0.12, PALE),
    ...cols.flatMap((c) => range(4).flatMap((k) => [bar(W.F, c - 0.88, c + 0.88, y(k) + 0.1, y(k) + 2.45, 0.05, '#4a4c4b'), bar(W.F, c - 0.88, c + 0.88, y(k) + 0.45, y(k) + 0.72, 0.1, PALE), panes(W.F, [[c, 1.66, y(k) + 0.8, y(k) + 2.4]] as Light[], FRAME, GLASS, [1], 0.06)])),
    sheet(N, 3, a1 - a0 - 1.8, 9, top - 0.4, { w: 1.5, h: 1.9, every: 4.3, floor: 3.15, sill: 0.6 }, PALE), sheet(S, 2, a1 - a0 - 2, 5.85, top - 0.4, { w: 1.5, h: 1.9, every: 4.3, floor: 3.15, sill: 0.6 }, PALE),
    bar(W.F, 2.2, 8.6, 0, 6.9, 0.05, '#6b6963'), panes(W.F, [[4.9, 4, 2, 6.3]] as Light[], '#4c4640', '#5a5048', [1, 1, 1, 1, 1, 1], 0.08), bar(W.F, 2.7, 7.1, 0.5, 2, 0.12, PALE), panes(W.F, [[7.8, 1, 0.1, 6.2]] as Light[], DARK, '#39424a', [1], 0.08), bar(W.F, 9, 10.2, 0.1, 4.2, 0.06, '#5c5b57'), bar(W.F, 9.1, 10.4, 4.3, 5.1, 0.08, '#dcdbd6'), ...numerals(W.F, 9.35, 4.5, 0.42, '153', '#33322f', 0.1),
  ];
}
export const institute = (): RoofPart[] => [...tower(), ...entrance(), ...garden(), ...wing()];
