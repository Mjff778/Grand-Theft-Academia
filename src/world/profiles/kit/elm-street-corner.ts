import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, painted, range, type Pt } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { NO_180, P180 as P } from './elm-street-plan.ts';
import { letters, numerals, panes, type Light } from './shop-walls.ts';

export const BEIGE = '#a59c8a', YELLOW = '#b7ab8f', CONCRETE = '#a8a396';
const SEAM = '#8d8370', RED = '#8f5a4f', FRAME = '#8d918f', GLASS = '#4a555c', DARK = '#23282b', CREAM = '#e4dfcf', BRICK = { surface: 'brick', mortar: '#c6bda6' } as const, T = P.tower;
const K = houseKit(NO_180, { brick: YELLOW, mortar: BRICK.mortar, frame: FRAME, sill: false }), { slab, course } = K;

function office(S: ReturnType<typeof K.front>, piers: readonly number[], lights: readonly (readonly [number, number])[]): RoofPart[] {
  const L = len(S), F = S.F;
  return [
    band(S, 0, L, 5.45, 8.45, 0.12, YELLOW, { ...BRICK, closed: false }), band(S, 0, L, P.open, 5.45, 0.2, CONCRETE), band(S, 0, L, 8.45, P.top + 0.15, 0.22, CONCRETE), band(S, 0, L, P.top + 0.1, P.top + 0.3, 0.32, '#b9b4a8'),
    ...lights.map(([s, w]) => panes(F, [[s, w, 6.55, 8.4]] as Light[], FRAME, GLASS, w > 0.8 ? [1, 1] : [1], 0.16)), ...piers.map((s) => bar(F, s - 0.25, s + 0.25, 0, 8.5, 0.24, CONCRETE, -0.3)),
  ];
}
export function corner(): RoofPart[] {
  const S = K.front(P.a, P.a1, P.b1), E = K.east(P.a1, P.b0, P.b1), IS = K.front(P.a, 107.9, P.in), IE = K.east(107.9, P.b0, P.in), TS = K.front(T.a0, T.a1, T.b1), TE = K.east(T.a1, P.b0, T.b1), TW = K.west(T.a0, P.b0, T.b1), TN = K.back(T.a0, T.a1, P.b0);
  const piers = [2.2, 5.7, 9.3, 17.1, 20.8, 24.6, 28.2, 31.3], L = len(E), floor = (T.top - T.foot) / 6, walls = [[TS, 3, 3.5], [TE, 12, 2.72], [TW, 12, 2.72], [TN, 3, 3.5]] as const;
  const sign = (F: typeof S, s0: number, s1: number, text: string, c = (s0 + s1) / 2, size = 0.42): RoofPart[] => [bar(F.F, s0, s1, 4.62, 5.32, 0.34, DARK), ...letters(F.F, c, 4.78, size, text, CREAM, 0.36, s1 - s0 - 0.3)];
  const FLOOR = 0.54;
  return [
    ...office(S, piers, piers.slice(0, -1).flatMap((s) => [[s - 0.55, 0.55], [s + 0.55, 0.55]] as const)), ...office(E, [0.25, 4.7, 9.6, 14.6, 19.6, 24.6, 29.4, L - 0.25], [2.4, 6.2, 8.2, 11.2, 13.1, 16.2, 18.1, 21.2, 23.1, 26.2, 28, 31].map((s, i) => [s, i % 3 === 0 ? 1.15 : 0.6] as const)),
    slab(P.a + 0.1, P.in, P.a1 - 0.1, P.b1 - 0.1, 0, FLOOR, '#a7a196'), slab(107.9, P.b0 + 0.1, P.a1 - 0.1, P.in, 0, FLOOR, '#a7a196'), ...[0.36, 0.18].flatMap((y, i) => [slab(94.6, P.b1 - 0.15, 98.4, P.b1 + 0.25 + 0.3 * i, 0, y, '#b4afa4'), slab(P.a1 - 0.15, -16.6, P.a1 + 0.25 + 0.3 * i, -13.2, 0, y, '#b4afa4')]),
    band(IS, 0, len(IS), FLOOR, P.open, 0.08, YELLOW, { ...BRICK, closed: false }), band(IE, 0, len(IE), FLOOR, P.open, 0.08, YELLOW, { ...BRICK, closed: false }),
    ribbon(IS, 2.6, 8.7, 1.5, 4.2, 5, FRAME, GLASS), ribbon(IS, 9.6, 11.2, FLOOR, 2.9, 2, FRAME, GLASS), ribbon(IS, 0.6, 1.5, FLOOR, 3.0, 1, FRAME, GLASS), ribbon(IS, 17.2, 19.4, FLOOR, 3.4, 2, FRAME, GLASS), panes(IS.F, [[22.2, 1.4, 2.0, 3.9]] as Light[], DARK, GLASS, [1], 0.14), ribbon(IS, 24.4, 29.6, 1.1, 4.1, 3, DARK, GLASS), bar(IS.F, 13.6, 15.4, 1.3, 4.2, 0.14, '#4e463c'),
    ribbon(IE, 0.3, 3.9, 1.1, 4.1, 3, DARK, GLASS), ribbon(IE, 5.3, 9.6, 1.1, 4.1, 3, DARK, GLASS), ribbon(IE, 14.7, 19.3, FLOOR, 3.9, 4, FRAME, GLASS), ribbon(IE, 20.2, 23.6, 1.5, 4.0, 3, FRAME, GLASS), panes(IE.F, [[27.3, 4.2, 1.2, 4.2]] as Light[], FRAME, '#8a7a4c', [1, 2, 1], 0.14),
    ...([[20.95, 24.45, 'SOUPS'], [24.75, 26.5, 'AND SO ON'], [28.35, 31.4, 'BUNS']] as const).flatMap(([p, q, text]) => sign(S, p, q, text, undefined, text.length > 6 ? 0.2 : 0.42)), ...sign(E, 0.3, 4.4, 'BAKED UPHILL DAILY', undefined, 0.26), ...sign(E, 5, 9.3, 'LOAF AND LADLE'), ...letters(E.F, 25.4, 4.72, 0.46, 'BRACE YOURSELF', '#b3392f', 0.24, 5.6), ...sign(E, 30.4, 32.4, 'BRACES', undefined, 0.3),
    ...[[79.4, 94.3], [98.7, 104]].map(([p, q]) => slab(p!, P.b1 + 0.02, q!, P.b1 + 0.08, FLOOR + 0.85, FLOOR + 0.92, '#8a9490')), ...[79.4, 84.4, 89.4, 94.3, 98.7, 104].map((a) => slab(a - 0.03, P.b1 + 0.02, a + 0.03, P.b1 + 0.08, 0, FLOOR + 0.9, '#8a9490')), ...[[-29, -17], [-12.8, -1.5]].map(([p, q]) => slab(P.a1 + 0.02, p!, P.a1 + 0.08, q!, FLOOR + 0.85, FLOOR + 0.92, '#6f8a80')),
    course([[P.stair, -2.5], [P.stair, 4.1], [P.a, 4.1], [P.a, -2.5]], 0, 11.5, 0.08, RED, 'brick', '#a57b70'), course([[P.stair, -2.5], [P.stair, 4.1], [P.a, 4.1], [P.a, -2.5]], 11.4, 11.6, 0.16, '#77736b'), ...letters(K.front(P.stair, P.a, 4.1).F, 1.7, 4.7, 0.5, 'ELM', '#d8d2c4', 0.12, 2.6), ...numerals(K.front(P.stair, P.a, 4.1).F, 0.9, 3.95, 0.5, '176', '#d8d2c4', 0.12),
    ...[[0.6, 3.6], [5.1, 7.4]].map(([y0, y1]) => ribbon(K.front(P.a0, P.stair, 1.4), 0.7, 3.2, y0!, y1!, 2, FRAME, GLASS)),
    ...walls.flatMap(([W, n, every]) => [
      sheet(W, 0, len(W), T.foot, T.top, { w: 1.05, h: 1.6, every: Math.min(every, len(W) / n), floor, sill: 0.75, start: (len(W) - (n - 1) * Math.min(every, len(W) / n)) / 2 }, BEIGE), band(W, 0, len(W), P.top + 0.3, T.foot, 0.1, '#34332f', { closed: false }),
      ...painted(W.F, range(6).flatMap((k): Pt[][] => [0, 0.32].map((d) => { const y = T.foot + k * floor + d; return [[0, y], [len(W), y], [len(W), y + 0.09], [0, y + 0.09]]; })), SEAM, 0.16), band(W, -0.15, len(W) + 0.15, T.top - 0.35, T.top + 0.25, 0.25, CONCRETE),
    ]),
    ...[0.3, len(TS) - 0.3].map((s) => bar(TS.F, s - 0.28, s + 0.28, 0, T.top, 0.4, CONCRETE)), ...[92.5, 97, 101.5].map((a) => slab(a - 0.4, -16, a + 0.4, -14, 32.9, 34.2, '#8e8b83')),
  ];
}
