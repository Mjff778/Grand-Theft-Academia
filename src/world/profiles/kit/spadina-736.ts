import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, letters, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { panes, type Light } from './shop-walls.ts';
import { NO_736, T736 as T } from './spadina-bloor-plan.ts';
import { number } from './spadina-bloor-signs.ts';

export const GREY = '#4d545e', PALE = '#b1ada4', GLASS = '#5a6b7b';
const WHITE = '#c2beb5', RAIL = '#6f9490', DARK = '#33383f', SOFFIT = '#a9acb8', K = houseKit(NO_736, { brick: PALE, mortar: '#9c968b', frame: '#7c828a', sill: false }), { slab, hull, on } = K;
const wallAt = (a: number): number => (a > 333.8 ? T.corner : a > 325.5 ? T.north : T.front);
const balcony = (a0: number, b0: number, a1: number, b1: number, y: number, rail: RoofPart | null): RoofPart[] => [slab(a0, b0, a1, b1, y - 0.32, y, WHITE), ...(rail ? [rail] : [])];
const railE = (a0: number, a1: number, b: number, y: number): RoofPart => slab(a0 + 0.06, b - 0.1, a1 - 0.06, b - 0.05, y + 0.08, y + 1.05, RAIL);
function front(): RoofPart[] {
  const bow = (a0: number, a1: number): AB[] => { const m = (a0 + a1) / 2, q = (a1 - a0) / 4; return [[a0, T.front + 0.35], [m - q, T.front + 0.95], [m + q, T.front + 0.95], [a1, T.front + 0.35], [a1, T.front - 0.05], [a0, T.front - 0.05]]; };
  const solid = (path: readonly AB[], y0: number, y1: number, colour: string): RoofPart => hull(colour, ...path.flatMap(([a, b]): P3[] => [[a, b, y0], [a, b, y1]])), halves = [[311.65, 316.25], [317.05, 321.7]] as const, S = K.front(305.4, 325.5, T.front);
  return [
    ...T.pilasters.flatMap((a): RoofPart[] => { const b = wallAt(a), top = T.low + 0.7, F = K.front(a - 0.62, a + 0.62, b + 0.55).F; return [slab(a - 0.62, b - 0.1, a + 0.62, b + 0.55, 0, top, WHITE), slab(a - 0.72, b - 0.1, a + 0.72, b + 0.68, 0, 1.5, WHITE), ...[top - 0.55, 5.15].map((y) => F.solid(disc(0.62, y, 0.24, 7), 0, 0.12, '#d2cec6'))]; }),
    ...halves.flatMap(([a0, a1]) => [solid(bow(a0, a1), T.first, T.first + 2.1, PALE), ...[1, 2].map((i) => solid(bow(a0, a1), T.first + 0.9 + i * T.floor, T.first + 2.1 + i * T.floor, PALE)), solid(bow(a0, a1), 14.9, 16.5, PALE), ...range(3).map((i) => slab(a0 + 0.1, T.front + 0.3, a1 - 0.1, T.front + 0.34, T.first + 2.1 + i * T.floor, T.first + 2.4 + i * T.floor, RAIL))]), on(S, 316.25, 317.05, T.first, T.low, 0.12, DARK),
    ...([[307.2, 310.4], [322.95, 325.4]] as const).flatMap(([p, q]) => range(4).map((i) => on(S, p, q, T.first + 0.1 + i * T.floor, T.first + 0.85 + i * T.floor, 0.06, '#5b626c'))),
    on(S, 311.6, 321.7, 0, T.first, 0.04, DARK), panes(S.F, range(7).map((i): Light => [S.s(312.4 + i * 1.43), 1.36, 0.25, 4.8]), '#454b53', '#4a545e', [1], 0.06), on(S, 315.1, 318.4, 0, 3.6, 0.35, PALE), on(S, 315.6, 317.9, 0.1, 3.0, 0.38, '#59646c'), ...[316.72, 316.78].map((a) => on(S, a - 0.02, a + 0.02, 0.8, 2.2, 0.46, '#c9a86a')), ...number(S.F, S.s(316.75) - 0.42, 3.1, 0.36, '736', '#55524c', 0.37),
    on(S, 307.15, 311.6, 4.0, 4.95, 0.35, '#2c5f99'), ...letters(S.F, S.s(308.77), 4.28, 0.4, 'EYE CENTRE', '#d6dbe2', 0.37, 2.9, 0.2), on(S, 307.2, 310.3, 0, 4.0, 0.06, '#a39d92'), ...K.door(K.lift(S, 0.06), 308.1, 309.2, 0.05, 2.7, { frame: '#4b5157', leaf: '#46525c' }), panes(S.F, [[S.s(309.8), 0.8, 0.3, 2.7]], '#4b5157', GLASS, [1], 0.09),
    on(S, 323, 325.4, 4.0, 4.95, 0.3, '#2a2529'), ...letters(S.F, S.s(324.2), 4.25, 0.42, 'NAIL BAR', '#e0a33a', 0.32, 2.1, 0.22), on(S, 323, 325.4, 0, 4.0, 0.06, '#a39d92'), panes(S.F, [[S.s(323.8), 1.1, 0.1, 2.8], [S.s(324.9), 0.6, 0.3, 2.8]], '#4b5157', '#8d979b', [1], 0.09),
    ...([[326.7, 328.4, 'KEBAB'], [329.8, 331.9, 'HAIR']] as const).flatMap(([p, q, text]) => { const N = K.front(325.5, 333.8, T.north); return [on(N, p, q, 0, T.first, 0.05, DARK), panes(N.F, [[N.s((p + q) / 2), q - p - 0.1, 0.3, 3.6]], '#4b5157', GLASS, [1, 1], 0.08), on(N, p, q, 3.9, 4.8, 0.25, '#3b3f45'), ...letters(N.F, N.s((p + q) / 2), 4.15, 0.38, text, '#d8d6cf', 0.27, q - p - 0.3, 0.2)]; }),
  ];
}
function terrace(): RoofPart[] {
  const { a0, a1, b, top } = T.block, y = T.low;
  return [
    K.course([[305.4, T.block.b], [305.4, T.front], [325.5, T.front], [325.5, T.north], [333.8, T.north], [333.8, T.corner], [336.9, T.corner], [336.9, -42]], y - 0.3, y + 0.3, 0.1, WHITE, undefined, undefined, { depth: 0.4 }), slab(312, T.front - 0.6, 322, T.front - 0.52, y + 0.3, y + 1.05, RAIL),
    ...[0, 1].flatMap((i) => balcony(a0 + 0.1, b, 308.6, b + 1.5, y + 0.2 + i * T.floor, railE(a0 + 0.1, 308.6, b + 1.5, y + 0.2 + i * T.floor))), slab(a0 - 0.1, b, 308.8, b + 1.7, top - 0.9, top + 0.35, WHITE), slab(308.6, b, 309.9, b + 0.5, y, top + 0.35, WHITE),
    slab(312.6, b, 324.4, b + 2.1, top - 0.1, top + 1.0, WHITE), ...balcony(312.4, b, 324.6, b + 2.2, y + T.floor + 0.2, railE(312.4, 324.6, b + 2.2, y + T.floor + 0.2)), slab(331.4, b, 332.7, b + 0.35, y, top + 0.35, WHITE), slab(324.4, b, 332.7, b + 0.35, top - 0.35, top + 0.35, WHITE),
    slab(a0 - 0.12, -15.7, a0 + 0.3, b, top - 0.3, top + 0.35, WHITE), slab(a0 - 0.12, -57.8, a0 + 0.3, -45.7, top - 0.3, top + 0.35, WHITE),
  ];
}
function tower(): RoofPart[] {
  const [s, u] = T.steps, floors = 7, h = (s.top - 1 - T.block.top) / floors, ring = (path: readonly AB[], y: number): RoofPart => K.course(path, y - 0.45, y + 0.35, 0.14, WHITE, undefined, undefined, { depth: 0.4 }), M = T.main, D = T.head;
  const back = (T.top - 4) / 19;
  return [
    ...range(floors + 1).flatMap((i): RoofPart[] => { const y = T.block.top + 0.35 + i * h, canopy = i === floors; return [[s.a0 - 1.4, s.a0 + 2.7], [s.a1 - 2.7, s.a1 + 1.4]].flatMap(([p, q]) => [slab(p!, s.b1 - 2.4, q!, s.b1 + 1.5, y - 0.25, y + (canopy ? 0.6 : 0), WHITE), ...(canopy ? [] : [railE(p!, q!, s.b1 + 1.5, y), slab(p! < s.a0 ? p! + 0.05 : q! - 0.1, s.b1 - 2.4, p! < s.a0 ? p! + 0.1 : q! - 0.05, s.b1 + 1.45, y + 0.08, y + 1.05, RAIL)])]); }),
    ring([[s.a0, s.b0], [s.a0, s.b1], [s.a1, s.b1], [s.a1, s.b0]], s.top), ring([[u.a0, u.b0], [u.a0, u.b1], [u.a1, u.b1], [u.a1, u.b0]], u.top), ring([...M.slice(0, 1), ...M.slice(-1)] as AB[], T.top), ring([...M.slice(9), ...M.slice(8, 9), ...M.slice(7, 8), M[6], M[5], M[4], M[3], M[2], M[1], M[0]] as AB[], T.top), ring([[D.a0, D.b0], [D.a0, D.b1], [D.a1, D.b1], [D.a1, D.b0], [D.a0, D.b0]], D.top),
    ...range(19).flatMap((i): RoofPart[] => { const y = 5 + i * back; return [slab(316, -58, 331, -56.4, y - 0.28, y, i ? WHITE : SOFFIT), slab(316.05, -57.98, 330.95, -57.9, y + 0.05, y + 1.05, i % 6 ? RAIL : WHITE)]; }), ...[323.4].map((a) => slab(a - 0.1, -58, a + 0.1, -56.4, 5, T.top, WHITE)),
    ...([[M[1], M[2]], [M[7], M[8]]] as const).flatMap(([p, q]) => { const lo = Math.min(p[1], q[1]), a = p[0]; return [lo + 0.4, lo + 7.4].map((b) => slab(a - 0.2, b - 0.45, a + 0.2, b + 0.45, a < 320 ? 0 : 14, T.top, WHITE)); }), slab(319.8, -33.3, 327.2, -26, D.top, D.top + 2.2, '#8f9196'),
  ];
}
function lane(): RoofPart[] {
  const B = K.back(303.1, 320, -57.7), W: Side = K.back(315.2, 331.8, -56.5);
  return [on(B, 304.2, 309.6, 0.05, 3.2, 0.1, '#a9aca9'), ...range(6).map((i) => on(B, 304.2, 309.6, 0.5 * i + 0.4, 0.5 * i + 0.44, 0.115, '#858885')), ...number(B.F, B.s(308) , 3.5, 0.45, '736', '#2f3a38', 0.05), ...[318, 323.5, 330].map((a) => slab(a - 0.5, -57.95, a + 0.5, -57, 0, 4.8, PALE)), on(W, 325, 327.4, 0.05, 2.6, 0.08, '#59646c'), bar(W.F, W.s(329.5), W.s(320.5), 3.2, 4.6, 0.04, PALE)];
}
export const mosaic = (): RoofPart[] => [...front(), ...terrace(), ...tower(), ...lane()];
