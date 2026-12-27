import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, plate, ribbon, sheet } from './elm-street-pieces.ts';
import { E200 as E, NO_200, NO_222, W222 as W } from './elm-street-plan.ts';
import { barrelCanopy } from './facade-pieces.ts';
import { letters, numerals, panes, type Light } from './shop-walls.ts';

export const CONCRETE = '#a19c91', WHITE = '#c9c6be', FRAME = '#4a4a48', GLASS = '#5d6870', DARK = '#33363a', GREEN = '#26302c', TAN = '#8f7c68', TEAL = '#8d9a96', CAP = '#8f8a80';
const BRICK = { surface: 'painted-brick', mortar: '#b1aea6' } as const;
const K2 = houseKit(NO_222, { brick: WHITE, mortar: '#b1aea6', frame: FRAME, sill: false }), K0 = houseKit(NO_200, { brick: WHITE, mortar: '#b1aea6', frame: FRAME, sill: false });

function frame(S: Side, o: { first: number; bay: number; n: number; foot: number; top: number; heads: readonly number[]; tall: number; real: number; floor: number; lights: number; out?: number }): RoofPart[] {
  const s0 = o.first, s1 = o.first + o.n * o.bay, out = o.out ?? 0.45, upper = o.heads.slice(o.real), pane = o.bay / o.lights;
  return [
    ...o.heads.slice(0, o.real).map((y) => ribbon(S, s0, s1, y - o.tall, y, o.n * o.lights, FRAME, GLASS)),
    ...(upper.length ? [sheet(S, s0, s1, upper[0]! - o.tall - 0.05, o.top, { w: pane - 0.14, h: o.tall - 0.1, every: pane, floor: o.floor, sill: 0.1, start: pane / 2 }, FRAME)] : []),
    ...o.heads.map((y, i) => band(S, s0, s1, y, i + 1 < o.heads.length ? o.heads[i + 1]! - o.tall : o.top, 0.26, WHITE, BRICK)),
    ...range(o.n + 1).map((i) => bar(S.F, s0 + i * o.bay - 0.28, s0 + i * o.bay + 0.28, o.foot, o.top, out, CONCRETE)),
  ];
}

export function west222(): RoofPart[] {
  const S = K2.west(0, W.b0, 0), N = K2.back(0, W.a1, W.b0), R = K2.east(W.a1, W.b0, E.back), A = K2.front(0, W.a1, 0), IN = K2.front(0, W.a1, W.set), { slab, hull } = K2, L = len(S), heads = range(13).map((k) => W.head + W.floor * k), TOP = 37;
  const lines = (F: Side, s0: number, s1: number, colour: string, out: number): RoofPart[] => painted(F.F, range(13).map((k): Pt[] => { const y = W.head - 1.56 + W.floor * k; return [[s0, y - 0.09], [s1, y - 0.09], [s1, y + 0.09], [s0, y + 0.09]]; }), colour, out);
  const rows = heads.slice(5), y5 = heads[5]! - 1.7;
  return [
    ...frame(S, { first: W.first, bay: W.bay, n: 10, foot: 0, top: TOP, heads, tall: 1.45, real: 4, floor: W.floor, lights: 4 }), ribbon(S, W.first, L - 2.8, 2.1, 3.85, 38, FRAME, '#8d9294'), band(S, W.first, L - 2.8, 0, 2.1, 0.2, CONCRETE), band(S, W.first, L, 3.85, heads[0]! - 1.45, 0.26, WHITE, BRICK),
    ...frame(R, { first: 1.6, bay: W.bay, n: 7, foot: 0, top: TOP, heads, tall: 1.45, real: 0, floor: W.floor, lights: 4, out: 0.3 }),
    sheet(N, 0, W.a1, 4.8, TOP, { w: 1.5, h: 1.4, every: 9, floor: W.floor, sill: 0.3, ...BRICK, out: 0.12 }, WHITE), ...lines(N, 0, W.a1, CAP, 0.16),
    band(A, 1.1, 12.6, W.open + 0.1, TOP, 0.12, WHITE, { ...BRICK, closed: false }), bar(A.F, 0, 1.1, 0, TOP, 0.3, CONCRETE), ...lines(A, 1.1, 12.6, '#77746d', 0.16),
    ...heads.slice(0, 5).map((y) => panes(A.F, [[7.35, 2.3, y - 1.5, y], [10.55, 2.3, y - 1.5, y]] as Light[], FRAME, GLASS, [1, 1], 0.18)),
    sheet(A, 5.75, 12.15, y5, y5 + W.floor * rows.length, { w: 2.25, h: 1.5, every: 3.2, floor: W.floor, sill: 0.2, start: 1.6, ...BRICK, out: 0.15 }, WHITE), ...lines(A, 5.75, 12.15, '#77746d', 0.17).slice(5),
    band(A, 12.6, 18.7, W.open + 0.1, TOP, 0.06, TAN, { surface: 'brick', closed: false }), ...heads.slice(0, 5).map((y) => panes(A.F, [[14.0, 2.1, y - 1.4, y], [17.0, 2.7, y - 1.4, y]] as Light[], FRAME, GLASS, [1, 1], 0.1)),
    sheet(A, 12.75, 18.5, y5, y5 + W.floor * rows.length, { w: 2.45, h: 1.4, every: 2.9, floor: W.floor, sill: 0.3, start: 1.45, out: 0.09 }, '#7d6a55'),
    ...heads.map((y) => band(A, 12.6, 18.8, y + 0.02, y + 0.95, 0.3, CONCRETE)), bar(A.F, 18.6, W.a1, 0, TOP, 0.35, CONCRETE),
    slab(0, W.set - 0.1, W.a1, 0, 0, 0.9, CONCRETE), ribbon(IN, 0.3, W.a1 - 0.3, 0.95, W.open - 0.1, 9, FRAME, '#39424a', 0.05), ...[[1.1, 2.2], [5.2, 5.9], [8.4, 9.1], [11.9, 12.7], [15.2, 15.9]].map(([p, q]) => slab(p!, -0.75, q!, 0.02, 0.9, W.open, CONCRETE)),
    ...K2.flight(6.1, 8.2, 0.02, 0.9, 5, 0.3, '#b0aba0'), barrelCanopy(A.F, 7.15, 2.3, 2.1, 3.7, 0.75, GREEN), ...numerals(plate(K2, 0, W.a1, 2.1), 6.6, 3.55, 0.3, '222', '#d8d8d0', 0.03),
    ...[[0.2, 5.6], [8.7, 19]].flatMap(([p, q]) => [slab(p!, 1.9, q!, 2.15, 0, 0.5, '#aaa69b'), slab(p!, 0.02, q!, 1.95, 0, 0.32, '#5a5140')]),
    barrelCanopy(S.F, 13.2, 2.6, 2.9, 3.1, 0.9, GREEN), bar(S.F, 12.3, 14.1, 0.1, 2.75, 0.24, DARK), ...[12.0, 14.4].map((s) => bar(S.F, s - 0.04, s + 0.04, 0, 2.8, 2.85, '#7c7f80', 2.77)), ...numerals({ ...S.F, at3: (s, t, y) => S.F.at3(s, t + 2.9, y) }, 12.75, 3.1, 0.36, '222', '#d8d8d0', 0.02),
    ...[S, R, A, N].map((F) => band(F, -0.6, F === R ? len(R) : len(F) + 0.6, TOP, 38.75, 0.6, CAP)), hull('#8a867d', ...[7, 18].flatMap((a) => [-60, -52].flatMap((b) => [38, 39.6].map((y): P3 => [a, b, y])))),
  ];
}

export function east200(): RoofPart[] {
  const F = K0.front(E.a0, E.a1, 0), HI = K0.front(E.a0, E.cut, E.set), DEEP = K0.front(E.cut, E.a1, E.deep), SIDE = K0.east(E.a1, E.rear, E.deep), LOW = K0.east(E.a1, E.deep, 0), N = K0.back(E.a0, 53.5, E.back), NE = K0.back(53.5, E.a1, E.rear), { slab, hull } = K0;
  const [y0, y1] = E.lattice, L = len(F), s0 = E.first, s1 = L - 0.2, last = E.first + 6 * E.bay, piers = range(8).map((i) => E.first + i * E.bay), low = [7.7, 10.25, 12.8], up = range(7).map((k) => 17.9 + 2.5 * k), side = range(13).map((k) => 5.2 + 2.5 * k);
  const foot = y0 + 0.25, tall = y1 - y0 - 0.5, half = 0.09, cross = range(Math.floor((s1 - s0) / 1.03) + 3).flatMap((i) => ([2.06, -2.06] as const).flatMap((run): Pt[][] => {
    const p = s0 - 2.06 + i * 1.03 + (run < 0 ? 2.06 : 0), ends = [(s0 - p) / run, (s1 - p) / run].sort((u, v) => u - v), t0 = Math.max(0, ends[0]!), t1 = Math.min(1, ends[1]!), at = (t: number, d: number): Pt => [p + run * t + d, foot + tall * t];
    return t1 - t0 < 0.05 ? [] : [[at(t0, -half), at(t0, half), at(t1, half), at(t1, -half)]];
  }));
  const awning = plate(K0, E.a0 + last - E.bay - 0.1, E.a0 + last + 0.1, 2.9);
  return [
    band(F, s0, last, 0, 3.3, 0.2, TEAL, { surface: 'brick', mortar: '#7b8783' }), band(F, s0, last, 0, 1.7, 0.24, CONCRETE), ribbon(F, s0, last - E.bay, 3.35, 4.85, 20, FRAME, GLASS), band(F, s0, s1, 4.85, 5.65, 0.4, CONCRETE),
    ...low.flatMap((y) => [ribbon(F, s0, s1, y - 1.4, y, 28, FRAME, GLASS), band(F, s0, s1, y === low[0] ? 5.65 : y - 2.55 + 0.02, y - 1.4, 0.3, WHITE, BRICK)]), band(F, s0, s1, low[2]!, y0, 0.3, CONCRETE),
    ...piers.map((s) => bar(F.F, s - 0.3, s + 0.3, 0, y0, 0.55, CONCRETE)),
    sheet(F, s0, s1, y0, y1, { w: 1.45, h: 1.4, every: 1.6, floor: 3.2, sill: 0.5, start: 0.8 }, '#5c5a55'), bar(F.F, s0 - 0.3, s1 + 0.2, y0, y0 + 0.25, 1.15, CONCRETE, 0.6), bar(F.F, s0 - 0.3, s1 + 0.2, y1 - 0.25, y1, 1.15, CONCRETE), ...painted(F.F, cross, '#aca79c', 1.05),
    sheet(F, s0, last, y1, 34.8, { w: 1.46, h: 1.35, every: 1.6, floor: 2.5, sill: up[0]! - 1.4 - y1, start: 0.8 }, FRAME), ...up.map((y) => band(F, s0, last, y, y + 1.1, 0.3, WHITE, BRICK)), ...piers.slice(0, 7).map((s) => bar(F.F, s - 0.3, s + 0.3, y1, 34.9, 0.55, CONCRETE)), band(F, s0 - 0.3, last + 0.3, 34.8, 36.25, 0.7, CAP),
    ribbon(HI, 0.6, len(HI) - 0.4, 36.6, 38, 26, FRAME, GLASS), band(HI, 0, len(HI), 38.1, 39, 0.5, CAP),
    ...range(5).map((i) => ribbon(F, 0.15, s0 - 0.35, 0.4 + i * 2.5, 2.7 + i * 2.5, 1, '#8b8d8c', '#7f8c92')), sheet(F, 0.1, s0 - 0.3, 12.9, 36, { w: 1.4, h: 2.1, every: 1.6, floor: 2.5, sill: 0.2 }, '#77797a'),
    slab(E.a1 - 0.45, E.deep, E.a1, 0, y1, 34.9, CONCRETE), slab(E.cut - 0.1, E.deep, E.cut + 0.35, 0.4, y1, 34.9, CONCRETE), ...range(6).flatMap((k) => [-0.25, -1.7, -3.2].map((b) => slab(E.cut + 0.3, b - 0.2, E.a1 - 0.4, b + 0.2, 18.6 + 2.5 * k, 19.0 + 2.5 * k, CONCRETE))),
    sheet(DEEP, 0.3, len(DEEP) - 0.4, y1, 36, { w: 1.9, h: 1.9, every: 2.1, floor: 2.5, sill: 0.35 }, '#8b867c'), band(DEEP, 0, len(DEEP), 36, 39, 0.4, CAP),
    sheet(SIDE, 0, len(SIDE), 1, 36, { w: 1.1, h: 1.6, every: 4.4, floor: 2.5, sill: 1.6 }, CONCRETE), ...painted(SIDE.F, side.map((y): Pt[] => [[0, y], [len(SIDE), y], [len(SIDE), y + 0.08], [0, y + 0.08]]), '#7f7b72', 0.16), ...range(12).map((k) => bar(SIDE.F, 6.4, 8.8, 4.6 + 2.5 * k, 5.6 + 2.5 * k, 0.5, '#8f8a80')), band(LOW, 0, len(LOW), 0, y0, 0.12, CONCRETE), band(SIDE, 0, len(SIDE) + 0.2, 36, 38.95, 0.3, CAP),
    ...frame(N, { first: 0.4, bay: 5.55, n: 6, foot: 0, top: 36, heads: range(12).map((k) => 7.4 + 2.5 * k), tall: 1.4, real: 0, floor: 2.5, lights: 4, out: 0.5 }), band(N, 0, len(N), 36, 39, 0.4, CAP),
    sheet(NE, 0, len(NE), 1, 36, { w: 0.9, h: 1.5, every: 6.2, floor: 2.5, sill: 1.6 }, CONCRETE), ...painted(NE.F, side.map((y): Pt[] => [[0, y], [len(NE), y], [len(NE), y + 0.08], [0, y + 0.08]]), '#7f7b72', 0.16),
    bar(F.F, last - E.bay + 0.35, last - 0.35, 1.45, 4.7, 0.16, DARK), panes(F.F, [[last - 4.7, 2.6, 1.5, 4.2], [last - 1.9, 2.4, 1.5, 4.2]], '#9a9c9a', GLASS, [1, 1], 0.18), slab(E.a0 + last - E.bay + 0.3, 0, E.a0 + last - 0.3, 0.9, 0, 1.44, '#aaa69b'), ...K0.flight(E.a0 + last - E.bay + 0.6, E.a0 + last - 0.6, 0.9, 1.44, 8, 0.29, '#b0aba0'),
    hull(GREEN, ...[0.1, 2.9].flatMap((t) => [last - E.bay - 0.1, last + 0.1].flatMap((s) => (t < 1 ? [4.75, 5.75] : [4.75, 5.3]).map((y): P3 => [E.a0 + s, t, y])))), ...letters(awning, 5.85, 4.86, 0.34, '200', '#d8d8d0', 0.03, 1), ...letters(awning, 2.9, 4.88, 0.28, 'ELM PLACE', '#d8d8d0', 0.03, 3.4),
    band(F, last + 0.3, s1, 0, 5.65, 0.2, CONCRETE), ribbon(F, last + 0.9, s1 - 0.6, 2.2, 4.4, 3, FRAME, GLASS, 0.24),
  ];
}
