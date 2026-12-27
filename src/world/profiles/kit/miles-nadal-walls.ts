import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, nearOnly, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { panes, type Light } from './shop-walls.ts';
import { NO_750, T750 as T } from './spadina-bloor-plan.ts';
import { number } from './spadina-bloor-signs.ts';

export const STONE = '#afa698', JOINT = '#928a7e', BRICK = '#75503f', MORTAR = '#a39384', STEEL = '#8f9498', BLUE = '#3f6d8c';
export const K = houseKit(NO_750, { brick: BRICK, mortar: MORTAR, frame: '#55595c', sill: false });
const { slab, hull, on } = K, FRAME = '#a9b3ba', DARK = '#2f3a44', NAVY = '#2c4a7c', top = T.top;
export const E: Side = K.side(T.south, T.step), M: Side = K.side(T.step, T.bend), C: Side = K.side(T.bend, T.corner);
const curtain = (S: Side, s0: number, s1: number, y0: number, y1: number, rows: number, bays: number, out: number, glass = BLUE): RoofPart => {
  const h = (y1 - y0) / rows, w = (s1 - s0) / bays;
  return { ...bar(S.F, s0, s1, y0, y1, out, FRAME), glass, bands: range(rows).flatMap((i) => range(bays).map((j) => ({ from: S.F.at3(s0 + j * w + 0.03, out, y0 + (i + 0.5) * h), to: S.F.at3(s0 + (j + 1) * w - 0.03, out, y0 + (i + 0.5) * h), width: h - 0.08 }))) };
};
const edge = (s: number): number => 8.3 + (s / E.F.length) * 2.7;
export function front(): RoofPart[] {
  const L = E.F.length, first = 6.4, n = 17, end = L - 2.2, pitch = (end - first) / n, wide = 0.92, S = E.F, pier = (s0: number, s1: number): RoofPart => S.solid([[s0, 0], [s1, 0], [s1, edge(s1)], [s0, edge(s0)]], -0.05, 0.32, STONE), tints = ['#7a5b8f', '#4f8f86', '#b0874a', '#5e7fa8', '#8f9a4f'];
  const strips = range(n).map((i) => first + i * pitch);
  return [
    curtain(E, 0, L, 8, top, 4, 12, 0.06), bar(S, first - 0.2, end, 0.3, 11, 0.08, DARK), panes(S, strips.flatMap((s): Light[] => [[0.75, 2.45], [3.25, 5.3], [5.4, 7.3], [7.4, edge(s) - 0.1]].map(([y0, y1]) => [s + wide / 2, wide, y0!, y1!])), FRAME, BLUE, [1], 0.1),
    pier(0, first), ...strips.map((s) => pier(s + wide, s + pitch)), pier(end + 0.0, L), bar(S, first, end, 0, 0.7, 0.3, STONE), ...strips.flatMap((s, i) => painted(S, [[[s, 2.5], [s + wide, 2.5], [s + wide, 3.2], [s, 3.2]]], tints[(i * 3) % 5]!, 0.2)),
    ...nearOnly([...range(6).map((i) => bar(S, 0.05, first, 1.4 + i * 1.2, 1.415 + i * 1.2, 0.327, JOINT)), S.solid([[0, edge(0)], [L, edge(L)], [L, edge(L) + 0.1], [0, edge(0) + 0.1]], -0.02, 0.38, '#cfc6b6')]),
    ...painted(S, range(3).flatMap((k): Pt[][] => range(6).map((i): Pt[] => { const r = 0.62 - k * 0.2, t0 = Math.PI + (i * Math.PI) / 6, t1 = t0 + Math.PI / 6, p = (t: number, q: number): Pt => [1.05 + q * Math.cos(t), 6.3 + q * Math.sin(t)]; return [p(t0, r), p(t1, r), p(t1, r - 0.1), p(t0, r - 0.1)]; })), NAVY, 0.34), ...letters(S, 3.95, 6.05, 0.55, 'MILES NADAL JCC', NAVY, 0.34, 4.1, 0.15),
    K.course([[340.7, -22.3], [343.9, -6.4]], 0, 8.4, 0.06, STONE, 'panel', JOINT), curtain(K.side([340.7, -22.3], [343.9, -6.4]), 0, 16.2, 8.4, top, 4, 6, 0.06),
  ];
}
export function corner(): RoofPart[] {
  const m = M.F, c = C.F, L = m.length, R = c.length, N = K.east(T.corner[0], -44, T.corner[1]), y = 4.2;
  const spire = (b0: number, b1: number, y0: number, y1: number, k: number): P3[] => [[399.9, b0, y0], [399.9, b1, y0], [399.9 + k, b1, y0], [399.9, b0 - 0.6, y1], [400.05, b0 - 0.6, y1]];
  return [
    curtain(M, 0, L, 4.4, top, 8, 7, 0.06), curtain(C, 0, R, 4.6, top, 7, 7, 0.08), curtain(M, 0, 6.6, 0.1, 4.2, 2, 5, 0.06, '#4a5f6c'),
    slab(379.7, -15.2, 386.4, -12.1, y, y + 0.35, STEEL), ...[380.1, 383.2, 386.2].map((a) => slab(a - 0.1, -12.4, a + 0.1, -12.2, 0, y, STEEL)), ...nearOnly(range(7).map((i) => slab(379.7, -15 + i * 0.45, 386.4, -14.93 + i * 0.45, y + 0.35, y + 0.47, '#b9bdbf'))),
    bar(m, 0.2, 7.4, 8.15, 8.3, 0.9, STEEL, 0.75), ...letters(K.lift(M, 0.8).F, 3.8, 8.35, 0.8, 'MILES NADAL', '#d3d6d7', 0.1, 6.8, 0.18), ...letters(K.lift(M, 0.8).F, 3.8, 7.72, 0.36, 'JEWISH COMMUNITY CENTRE', '#c3c8ca', 0.1, 6.8, 0.16), ...number(m, 1.0, 3.0, 0.6, '750', '#dfe2e3', 0.12),
    ...[2.3, 3.5, 4.7].flatMap((s) => [bar(m, s - 0.55, s + 0.55, 0.05, 2.6, 0.1, '#c5c8c9'), bar(m, s - 0.45, s + 0.45, 0.15, 2.5, 0.12, '#435460')]),
    ...([[M, 6.9, L], [C, 0, R]] as const).flatMap(([S, p, q]) => [bar(S.F, p, q, 0, 1.1, 0.25, STONE), curtain(S, p, q, 1.1, 3.6, 2, Math.round((q - p) / 1.5), 0.12, '#4a5f6c'), bar(S.F, p, q, 3.6, 4.5, 0.75, '#c9c6bd')]), ...letters(c, 4.6, 3.82, 0.46, 'BEAN THERE', '#2f3236', 0.77, 4.5, 0.2), ...painted(c, [[[5.4, 6.4], [9.0, 6.4], [9.0, 11.8], [5.4, 11.8]]], '#5f8fa3', 0.16), ...painted(c, [[[6.0, 7.2], [8.4, 7.2], [8.4, 9.6], [6.0, 9.6]]], '#c8b49a', 0.17),
    hull('#a5abad', ...spire(-18.6, -16.6, 4.6, 19.5, 1.5)), ...nearOnly(range(9).map((i) => hull('#7d8486', ...[0, 0.07].flatMap((d): P3[] => { const u = (i + 0.5) / 9, v = 4.6 + u * 14.4; return [[399.88, -18.7 - u * 0.5, v + d], [400.0 + 1.5 * (1 - u), -16.6 - u * 2.5, v + d], [399.88, -16.55 - u * 2.55, v + d]]; })))),
    curtain(N, N.s(-17.4), N.s(-16.35), 1.1, top, 7, 1, 0.08),
  ];
}
export function bloor(): RoofPart[] {
  const a = T.hall.a1, N = K.east(a, T.hall.b0, T.corner[1]), F = N.F, s = N.s, names = [['BLOOR BAGELS', '#c7443a', '#e8e4da'], ['NICE PRESS', '#dcd8cd', '#b0382f'], ['CREPE ESCAPE', '#d9a94a', '#5b3426'], ['DUMPLING DAY', '#2f5a96', '#e4e2da']] as const, w = 5.4, p0 = s(-20);
  const stone = (b0: number, b1: number, y0: number, y1: number, out = 0.1): RoofPart => K.course([[a, b1], [a, b0]], y0, y1, out, STONE, 'panel', JOINT);
  return [
    stone(T.hall.b0, -44, 0, 11.4, 0.16), stone(-44, -18, 8.9, top + 0.1, 0.1), curtain(N, s(-20), s(-44), 5.3, 8.9, 3, 14, 0.06), bar(F, s(-18), s(-44), 4.2, 5.3, 0.12, STONE), bar(F, s(-18), s(-43.6), 4.25, 4.55, 1.5, '#b9bab6', 0),
    ...names.flatMap(([text, ground, ink], i): RoofPart[] => { const u = p0 + i * (w + 0.45); return [bar(F, u, u + w, 0, 4.2, 0.03, DARK), panes(F, [[u + 0.75, 1.2, 0.05, 2.7], [u + 3.4, 3.7, 0.45, 2.7], [u + w / 2, w - 0.1, 3.3, 4.15]], FRAME, '#4d5a62', [1, 1, 1], 0.06), bar(F, u, u + w, 2.75, 3.28, 0.16, ground), ...letters(F, u + w / 2, 2.85, 0.32, text, ink, 0.18, w - 0.8, 0.2), bar(F, u + w, u + w + 0.45, 0, 4.2, 0.2, STONE)]; }), bar(F, p0 - 1.9, p0, 0, 4.2, 0.2, STONE),
    ...painted(F, range(3).flatMap((k): Pt[][] => range(6).map((i): Pt[] => { const r = 1.0 - k * 0.32, t0 = Math.PI + (i * Math.PI) / 6, t1 = t0 + Math.PI / 6, q = (t: number, v: number): Pt => [s(-46.4) + v * Math.cos(t), 8.4 + v * Math.sin(t)]; return [q(t0, r), q(t1, r), q(t1, r - 0.16), q(t0, r - 0.16)]; })), NAVY, 0.26), ...letters(F, s(-52.4), 8.0, 0.9, 'MILES NADAL JCC', NAVY, 0.26, 8.6, 0.15), ...letters(F, s(-52.4), 6.6, 0.4, 'ADMINISTRATIVE WING', '#8d816f', 0.26, 7, 0.15),
    ...K.fence([[a + 2.2, -28, 0], [a + 2.2, -42.5, 0]], 1.0, '#26282a', { pitch: 0.16 }), ...K.fence([[a + 2.2, -42.5, 0], [a + 0.2, -42.5, 0]], 1.0, '#26282a', { pitch: 0.16 }),
  ];
}
export function lane(): RoofPart[] {
  const h = T.hall, W = K.back(h.a0, h.a1, h.b0), S = K.west(h.a0, h.b0, h.b1), white = '#b9b5ab', at = range(9).map((i) => 340 + i * 7.2);
  return [
    on(W, h.a0, h.a1, 0, 1.25, 0.1, white), ...at.map((a) => on(W, a - 0.35, a + 0.35, 1.25, h.top - 1.2, 0.14, white)), panes(W.F, at.slice(0, -1).map((a): Light => [W.s(a + 3.6), 2.6, 0.35, 1.05]), '#3a3f42', '#38424a', [1, 1, 1], 0.12), panes(W.F, at.slice(0, -1).map((a): Light => [W.s(a + 3.6), 2.4, 6.6, 8.6]), '#8f979b', '#8b9aa3', [1, 1], 0.04), on(W, 352, 355, 1.25, 3.4, 0.08, '#7f3f35'),
    ...K.door(W, 397, 398.2, 0.05, 2.3, { frame: '#4a4d4f', leaf: '#6b4a3f' }), on(S, -58, -56.5, 0.05, 2.3, 0.08, '#4a4d4f'), panes(S.F, [-53, -48, -43].map((b): Light => [S.s(b), 1.6, 4.6, 6.6]), '#8f979b', '#4c5a64', [1, 1], 0.04),
    panes(K.side([371, -28.3], [340.7, -22.3]).F, range(7).flatMap((i): Light[] => [[0.9, 2.9], [4.6, 6.6], [8.2, 10.2]].map(([y0, y1]) => [2.4 + i * 4.2, 2.6, y0!, y1!])), FRAME, BLUE, [1, 1], 0.05), panes(K.front(338, 371, h.b1).F, range(6).map((i): Light => [3 + i * 5.4, 2.4, 4.8, 7.2]), FRAME, '#4c5a64', [1, 1], 0.05),
  ];
}
export function roofs(): RoofPart[] {
  const y = T.top, h = T.hall, s = T.spine, quad = (colour: string, y0: number, y1: number, ...q: (readonly [number, number])[]): RoofPart => hull(colour, ...q.flatMap(([a, b]): P3[] => [[a, b, y0], [a, b, y1]]));
  return [
    K.course([[340.7, -22.3], T.south, T.step, T.bend, T.corner, [399.7, -28]], y - 0.12, y + 0.35, 0.12, '#c6c8c8', undefined, undefined, { depth: 0.4 }), quad('#4a78ad', y - 0.02, y + 0.06, [341.9, -21.7], [344.6, -7.3], [370, -12.4], [370, -27.3]), quad('#5c7f45', y + 0.05, y + 0.1, [346.5, -18.4], [347.9, -10.7], [363.5, -13.8], [363.5, -21.8]), quad('#c7c7c1', y - 0.02, y + 0.06, [370, -27.3], [370, -12.4], [390, -16.1], [399.2, -17], [399.2, -26.8]),
    ...K.fence([[342.2, -21.4, y], [344.7, -7.5, y], [369.8, -12.6, y]], 1.9, '#5e6d7a', { pitch: 0.4 }), slab(s.a0, s.b0, s.a1, s.b1, s.top - 0.02, s.top + 0.25, '#b7ab98'), slab(s.a0 + 3, -26.9, s.a1 - 4, -26.7, y + 0.2, s.top - 0.2, '#6e7f8a'),
    K.course([[h.a0, h.b1], [h.a0, h.b0]], h.top - 0.1, h.top + 0.45, 0.05, '#9c8d7a', undefined, undefined, { depth: 0.4 }), K.course([[h.a1, h.b0], [h.a0, h.b0]].reverse().map(([a, b]) => [a!, b!] as const).reverse(), h.top - 0.1, h.top + 0.45, 0.05, '#9c8d7a', undefined, undefined, { depth: 0.4 }), slab(h.a0 + 0.3, h.b0 + 0.3, 366, h.b1 - 0.3, h.top - 0.02, h.top + 0.05, '#8d8a84'),
    slab(372, -50, 388, -49, h.top + 0.3, h.top + 1.1, '#c4c5c1'), slab(380, -56, 381, -42, h.top + 0.3, h.top + 1.1, '#c4c5c1'), slab(385, -45, 389, -41, h.top, h.top + 1.8, '#a9a9a3'), slab(368, -44, 371.5, -39, h.top, h.top + 2.2, '#93735f'), slab(346, -45, 356, -44.2, h.top + 0.3, h.top + 1.0, '#c4c5c1'), slab(350, -53, 353, -50, h.top, h.top + 1.5, '#a9a9a3'),
  ];
}
