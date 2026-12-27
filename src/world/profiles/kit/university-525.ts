import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { letters, panes } from './shop-walls.ts';
import { bow, NO_U5, U5 as U } from './university-east-plan.ts';

export const GREY = '#969ea4', ROOF = '#8d8f8e', LEDGE = '#aab1b5';
const BLUE = '#7f94a8', MIRROR = '#7698bf', LINE = '#4a5a6a', FRAME = '#59636b', GLASS = '#6f8290', GRANITE = '#4f5358', SOFFIT = '#8590b0', DARK = '#2c3136';
const K = houseKit(NO_U5, { brick: GREY, mortar: '#7c848a', frame: FRAME, sill: false }), { hull, slab } = K, P = U.pier, B = U.bow, FLOOR = 4.1;
const levels = (S: Side, y0: number, y1: number, step: number, colour: string, out: number, s0 = 0, s1 = len(S)): RoofPart[] => painted(S.F, range(Math.floor((y1 - y0) / step + 0.01)).map((k): Pt[] => { const y = y0 + k * step; return [[s0, y], [s1, y], [s1, y + 0.07], [s0, y + 0.07]]; }), colour, out);
const flank = (S: Side, y1: number = U.low): RoofPart[] => [band(S, 0, len(S), U.open - 0.05, 11.4, 0.14, GREY, { surface: 'panel', mortar: '#7c848a' }), sheet(S, 0, len(S), 11.4, y1 - 0.8, { w: 1.52, h: 1.9, every: 1.6, floor: FLOOR, sill: 0.75, out: 0.1 }, BLUE), ...levels(S, 11.4 + 0.62, y1 - 1, FLOOR / 2, LEDGE, 0.12), band(S, -0.1, len(S) + 0.1, y1 - 0.8, y1 + 0.5, 0.2, LEDGE)];
const column = (a: number, b: number, top: number): RoofPart[] => [hull(LEDGE, ...[1.8, top].flatMap((y) => range(10).map((i): P3 => [a + 0.62 * Math.cos(i * 0.6283), b + 0.62 * Math.sin(i * 0.6283), y]))), hull(GRANITE, ...[0, 1.85].flatMap((y) => range(10).map((i): P3 => [a + 0.72 * Math.cos(i * 0.6283), b + 0.72 * Math.sin(i * 0.6283), y])))];

function end(k: 1 | -1): RoofPart[] {
  const west = k > 0, at = (a: number): number => (west ? a : 49 - a), wall = (a: number, b0: number, b1: number): Side => (west ? K.west(at(a), b0, b1) : K.east(at(a), b0, b1)), arc = bow(!west), c = (B.b0 + B.b1) / 2, h = (B.b1 - B.b0) / 2, box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => slab(Math.min(at(a0), at(a1)), b0, Math.max(at(a0), at(a1)), b1, y0, y1, colour);
  const wider = (q: readonly AB[], d: number): AB[] => q.map(([a, b], i) => [i === 0 || i === q.length - 1 ? a : a - k * d, c + (b - c) * (1 + (0.35 * d) / h)]);
  return [
    ...[P.n, P.s].flatMap(([b0, b1]) => { const S = wall(0, b0 + P.r, b1 - P.r), L = len(S), side = [west ? K.back(at(0) + P.r, at(0) + 3, b0) : K.back(at(0) - 3, at(0) - P.r, b0), west ? K.front(at(0) + P.r, at(0) + 3, b1) : K.front(at(0) - 3, at(0) - P.r, b1)]; return [
      sheet(S, 0, L, 10.2, U.mid - 1, { w: Math.min(2.3, L - 0.2), h: 1.9, every: L, floor: FLOOR, sill: 0.4, out: 0.06 }, GREY), ...[S, ...side].flatMap((F) => levels(F, 10.1, U.mid, FLOOR / 2, '#7a838a', 0.075)), ...[8.75, 10.05].map((y) => band(S, 0, L, y, y + 0.09, 0.05, '#7a838a')),
      ...[b0 + 0.72, b1 - 0.72].flatMap((b) => column(at(0.75), b, P.open)), box(0.1, b0 + 0.1, 3, b1 - 0.1, P.open - 0.14, P.open - 0.03, SOFFIT),
    ]; }),
    ...arc.slice(1).flatMap((q, i): RoofPart[] => { const p = arc[i]!, S = west ? K.side(p, q) : K.side(q, p); return [sheet(S, 0, len(S), B.y0, B.y1, { w: len(S) - 0.05, h: 0.1, every: len(S), floor: FLOOR / 2, sill: 1.9, out: 0.03 }, MIRROR)]; }),
    hull(MIRROR, ...arc.map(([a, b]): P3 => [a, b, B.y1 - 0.02]), ...arc.map(([, b]): P3 => [at(3.2), b, B.y1 + 4 * Math.sqrt(Math.max(0, 1 - ((b - c) / h) ** 2))])), hull(LEDGE, ...wider(arc, 0.9).flatMap(([a, b]): P3[] => [[a, b, 9.75], [a, b, 10.9]]), ...arc.map(([a, b]): P3 => [a, b, B.y0 - 0.1])),
    box(0.5, B.b0 - 0.2, 3, B.b1 + 0.2, P.open - 0.05, B.y0, GREY), box(0.5, B.b0, 3, B.b1, P.open - 0.16, P.open - 0.05, SOFFIT),
    ...(() => { const S = wall(3, B.b0, B.b1), L = len(S); return west ? [ribbon(S, 0.05, L - 0.05, 3.15, P.open - 0.2, 6, FRAME, GLASS), ribbon(S, 0.05, 2.9, 0.1, 3.1, 2, FRAME, GLASS), ribbon(S, L - 2.9, L - 0.05, 0.1, 3.1, 2, FRAME, GLASS), bar(S.F, 1.2, L - 1.2, 6.5, 6.8, 0.5, '#e6dcae', 0.1), panes(S.F, [[L / 2, 3.2, 0.05, 2.7]], '#a9b0b3', GLASS, [1, 1, 1], 0.2), ...letters(S.F, L / 2, 5.0, 0.6, '525', '#d9dee0', 0.22, 3)] : [ribbon(S, 0.05, L - 0.05, 0.1, P.open - 0.2, 6, FRAME, GLASS)]; })(),
    ...[P.n, P.s].flatMap(([b0, b1]) => { const S = wall(3, b0, b1); return [ribbon(S, 0.1, len(S) - 0.1, 1.2, 4.6, 3, FRAME, GLASS), ribbon(S, 0.1, len(S) - 0.1, 5.7, P.open - 0.3, 3, FRAME, GLASS), bar(S.F, 0, len(S), 0, 1.15, 0.2, GRANITE), bar(S.F, 0, len(S), 4.75, 5.55, 0.24, GREY)]; }),
    ...[[U.b0, P.n[0]], [P.s[1], U.b1]].flatMap(([b0, b1]) => flank(wall(U.a0, b0!, b1!))),
  ];
}
function shops(): RoofPart[] {
  const N = K.back(U.a0 + U.in, U.a1 - 0.1, U.b0 + U.in), S = K.front(U.a0 + U.in, U.a1 - 0.1, U.b1 - U.in), WN = K.west(U.a0 + U.in, U.b0 + U.in, P.n[0]), WS = K.west(U.a0 + U.in, P.s[1], U.b1 - U.in), L = len(N), cols = range(7).map((i) => 3.8 + i * 6.77), top = U.open;
  const glazed = (F: Side, n: number): RoofPart[] => [ribbon(F, 0.1, len(F) - 0.1, 1.1, 4.5, n, FRAME, GLASS), ribbon(F, 0.1, len(F) - 0.1, 5.7, top - 0.5, n, FRAME, GLASS), bar(F.F, 0, len(F), 0, 1.05, 0.2, GRANITE), bar(F.F, 0, len(F), 4.65, 5.55, 0.22, GREY), bar(F.F, 0, len(F), top - 0.5, top, 0.18, GREY)];
  const door = (F: Side, s: number): RoofPart => panes(F.F, [[s, 1.9, 0.05, 2.9]], '#a9b0b3', GLASS, [1, 1], 0.26);
  const signs: [Side, number, string, string, number][] = [[N, 38.7, 'FIRE HOSE SUBS', '#c9352f', 4.8], [N, 32, 'TAKE A PILL', '#8fc23a', 4.4], [N, 25.2, 'PHARMACY', '#8fc23a', 4.4], [N, 11.6, 'SLICE OF PI', '#e2583a', 4.6], [WN, 2.3, 'FIRE HOSE SUBS', '#c9352f', 3.2], [WS, 2.3, 'CHIPOTLONG', '#e8e2d6', 3.2]];
  return [
    ...glazed(N, 20), ...glazed(S, 14), ...glazed(WN, 2), ...glazed(WS, 2), ...cols.flatMap((a) => [...column(a, U.b0 + 0.75, top), ...column(a, U.b1 - 0.75, top)]), ...[[U.b0, U.b0 + U.in], [U.b1 - U.in, U.b1]].map(([b0, b1]) => slab(U.a0, b0!, U.a1, b1!, top - 0.14, top - 0.03, SOFFIT)), slab(U.a0, U.b0, U.a0 + U.in, P.n[0], top - 0.14, top - 0.03, SOFFIT), slab(U.a0, P.s[1], U.a0 + U.in, U.b1, top - 0.14, top - 0.03, SOFFIT),
    ...signs.flatMap(([F, s, t, colour, room]) => [bar(F.F, s - room / 2 - 0.1, s + room / 2 + 0.1, 4.72, 5.48, 0.3, DARK), ...letters(F.F, s, 4.88, 0.44, t, colour, 0.33, room)]), door(N, 40), door(N, 27), door(N, 10), door(WN, 1.4), door(WS, 3.2), ...[31, 33.4].map((s) => bar(N.F, s - 0.9, s + 0.9, 1.2, 2.4, 0.2, '#9cc84a')),
    ...flank(K.back(U.a0, U.a1, U.b0)), ...flank(K.front(U.a0, U.a1, U.b1)),
    sheet(K.back(U.a0, U.a1, U.b0), 18.5, 25.2, 11.4, U.low - 0.8, { w: 6.3, h: 2, every: 6.7, floor: FLOOR, sill: 0.7, out: 0.16 }, GREY),
    ...(() => { const F = K.back(U.a1, 57.7, 1.6), E = K.east(57.7, 1.6, 13), G = K.front(49, 57.7, 13); return [...[F, E, G].map((X) => band(X, 0, len(X), 0, 6.6, 0.12, GREY, { surface: 'panel', mortar: '#7c848a' })), bar(F.F, 1.4, 7.4, 0.02, 4.1, 0.17, DARK), bar(F.F, 1.2, 7.6, 4.1, 4.8, 0.3, '#2f4a8a'), ...letters(F.F, 4.4, 4.24, 0.38, 'PARKING', '#e9ecee', 0.33, 3)]; })(),
  ];
}
function top(): RoofPart[] {
  const c = 16.3, h = 6.1, sides = [K.back(9, 40, 3.6), K.front(9, 40, 29)], ends = [K.west(U.a0, 10.2, 22.4), K.east(U.a1, 10.2, 22.4)];
  return [
    ...sides.map((S) => sheet(S, 0, len(S), U.low, U.mid - 0.7, { w: 1.52, h: 1.9, every: 1.6, floor: FLOOR, sill: 0.8 }, BLUE)), ...sides.map((S) => band(S, 0, len(S), U.mid - 0.7, U.mid + 0.5, 0.2, LEDGE)),
    hull(LEDGE, ...[U.a0 - 0.3, U.a1 + 0.3].flatMap((a) => range(9).map((i): P3 => { const t = (i * Math.PI) / 8; return [a, c - (h + 0.3) * Math.cos(t), U.core - 0.1 + (U.crown - U.core) * Math.sin(t)]; }))), ...ends.flatMap((S) => [bar(S.F, 1, len(S) - 1, U.mid + 0.4, U.core - 0.6, 0.14, LINE), bar(S.F, 0, len(S), 53, 54.2, 0.2, DARK)]),
    ...[K.back(U.a0, U.a1, 10.2), K.front(U.a0, U.a1, 22.4)].map((S) => band(S, 0, len(S), U.mid, U.core, 0.12, GREY, { surface: 'metal' })),
  ];
}
export const tower525 = (): RoofPart[] => [...end(1), ...end(-1), ...shops(), ...top()];
