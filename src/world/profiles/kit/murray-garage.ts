import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len } from './elm-street-pieces.ts';
import { NO_40, PK } from './orde-murray-plan.ts';
import { letters, line } from './shop-walls.ts';

export const BEIGE = '#a29689', DECK = '#a8a093', DARK = '#25282a';
const RAIL = '#bdb7ac', LINE = '#82776c', BROWN = '#907f77', TEAL = '#2f8f8c', WHITE = '#e4e6e2', YELLOW = '#c79f2f', PLANT = ['#5d5340', '#6b6048'] as const, AMBER = '#d9b75a';
const K = houseKit(NO_40, { brick: BEIGE, mortar: LINE, frame: DARK, sill: false, surface: 'panel' }), { slab, hull } = K, { a0, a1, b0, b1, tower: T, stairs: Q } = PK;

function decks(S: Side, from: number, to: number, holes: readonly (readonly [number, number])[], top: number, foot = 0): RoofPart[] {
  const s = (v: number): number => S.s(v), ends = [s(from), s(to)].sort((p, q) => p - q) as [number, number], cuts = holes.map(([p, q]) => [Math.min(s(p), s(q)), Math.max(s(p), s(q))] as const).sort((p, q) => p[0] - q[0]), beams = [[2.6, 4.0], [9.1, 10.5], [15.1, top > 18.6 ? 16.9 : top], ...(top > 18.6 ? [[18.4, top]] : [])].filter(([, y]) => y! > foot), walls = [ends[0], ...cuts.flat(), ends[1]];
  return [
    bar(S.F, ends[0] + 0.05, ends[1] - 0.05, foot, top - 0.8, 0.05, DARK), ...beams.map(([y0, y1]) => band(S, ends[0], ends[1], Math.max(foot, y0!), y1!, 0.4, BEIGE)), ...[[6.5, 6.9], [13.0, 13.35]].filter(([y]) => y! > foot).map(([y0, y1]) => bar(S.F, ends[0] + 0.1, ends[1] - 0.1, y0!, y1!, 0.32, RAIL)), ...(foot < 11 ? [bar(S.F, ends[0] + 0.1, ends[1] - 0.1, 11.75, 12.15, 0.18, BROWN)] : []),
    ...range(walls.length / 2).map((i) => bar(S.F, walls[2 * i]!, walls[2 * i + 1]!, foot, top, 0.44, BEIGE)),
  ];
}
const bays = (p: number, n: number): [number, number][] => range(n).map((i) => [p + i * 6.12, p + i * 6.12 + 4.6]);
const stair = (S: Side, p: number, q: number, u: number, v: number): RoofPart[] => { const s = (x: number): number => S.s(x), L = Math.min(s(p), s(q)), R = Math.max(s(p), s(q)), l = Math.min(s(u), s(v)), r = Math.max(s(u), s(v)); return [bar(S.F, L, R, 0, 19.3, 0.46, BEIGE), ...[0.1, 4.7, 7.6, 10.9, 13.7, 16.7].map((y) => bar(S.F, l, r, y, y + (y < 1 ? 2.6 : 1.75), 0.48, DARK, 0.44)), ...painted(S.F, [3.5, 6.9, 9.8, 13.0, 15.9].map((y): Pt[] => [[L, y], [R, y], [R, y + 0.12], [L, y + 0.12]]), LINE, 0.475)]; };

function street(): RoofPart[] {
  const S = K.east(a1, b0, b1), at = (b: number): number => S.s(b), sign = (p: number, q: number, y: number, h: number, c: string, text: string, ink: string, size: number): RoofPart[] => { const s0 = Math.min(at(p), at(q)), s1 = Math.max(at(p), at(q)); return [bar(S.F, s0, s1, y, y + h, 0.7, c, 0.4), ...letters(S.F, (s0 + s1) / 2, y + (h - size) / 2, size, text, ink, 0.72, s1 - s0 - 0.4)]; };
  const post = (b: number): RoofPart => slab(a1 + 0.9, b - 0.09, a1 + 1.08, b + 0.09, 0, 1.05, YELLOW), planter = (p: number, q: number): RoofPart[] => [slab(a1 + 0.5, p, a1 + 1.9, q, 0, 0.62, DECK), hull(PLANT[0], ...range(2).flatMap((i): P3[] => [[a1 + 0.65, i ? q - 0.2 : p + 0.2, 0.6], [a1 + 1.75, i ? q - 0.2 : p + 0.2, 0.6], [a1 + 1.0, i ? q - 0.7 : p + 0.7, 1.15], [a1 + 1.4, i ? q - 0.7 : p + 0.7, 1.05]]))];
  return [
    ...decks(S, 6.2, T.b0, bays(8.7, 4), 19.3), ...decks(S, T.b1, 69.9, [[45.4, 49.6], ...bays(51.0, 3)], 19.3), ...stair(S, b0, 6.2, 2.3, 4.9), ...stair(S, 69.9, b1, 71.3, 74.1),
    ...sign(9.0, 13.2, 2.72, 0.55, '#d8d3bd', 'DO NOT ENTER', '#7d5a2b', 0.28), ...sign(27.0, 31.4, 2.72, 0.55, TEAL, 'MONTHLY PASS HOLDERS', WHITE, 0.26), ...sign(45.3, 49.9, 2.72, 0.62, TEAL, 'PUBLIC PARKING', WHITE, 0.34), ...sign(45.3, 49.9, 3.36, 0.3, '#c9c8c0', 'ENTRANCE', '#3a4a4a', 0.2), ...sign(63.4, 67.6, 2.72, 0.55, TEAL, 'MONTHLY PASS HOLDERS', WHITE, 0.26),
    ...[8.6, 13.4, 26.8, 31.6, 45.6, 47.6, 49.8, 63.2, 67.8].map(post), ...planter(15.0, 19.6), ...planter(20.8, 25.6), ...planter(51.0, 55.4), ...planter(57.0, 62.4), ...planter(70.6, 75.2), ...[10.9, 29.2, 47.5, 65.4].map((b) => slab(a1 - 0.05, b - 0.5, a1 + 0.1, b + 0.5, 2.3, 2.42, AMBER)),
    slab(a1 + 0.55, 0.4, a1 + 2.0, 2.2, 0, 2.5, '#7c8a8b'), slab(a1 + 0.45, 0.3, a1 + 2.1, 2.3, 2.5, 3.2, TEAL), ...letters(K.east(a1 + 2.1, 0.3, 2.3).F, 1.0, 2.68, 0.3, 'PAY HERE', WHITE, 0.03, 1.7), slab(a1 + 1.98, 0.7, a1 + 2.04, 1.5, 0.8, 2.1, '#2e3538'),
  ];
}
function lifts(): RoofPart[] {
  const F = K.east(T.a1, T.b0, T.b1), N = K.back(T.a0, T.a1, T.b0), S = K.front(T.a0, T.a1, T.b1), L = len(F), cols = 7, rows = 10, y0 = 4.1, y1 = 20.3, mid = L / 2, r = 3.5;
  const HUES = [['#3b62a0', '#2f86b8', '#4a5fa8', '#2a4a86'], ['#c65a72', '#3f8fc0', '#57b0cf', '#3a6fb0'], ['#3f8b72', '#c6607a', '#5a9fd0', '#7a78b8'], ['#4f9c5e', '#8fb0d8', '#d98a9c', '#4a86c0'], ['#d8b44a', '#8fae4a', '#5aa06a', '#e0a0a4'], ['#e0bd55', '#d99a4a', '#9ab64e', '#c98ab0'], ['#c9a23f', '#e2c05c', '#6a9a55', '#5f8fb8'], ['#4f8a5a', '#d98f45', '#c4574f', '#3f7f86'], ['#3d6f95', '#d6a840', '#b94c52', '#4f8f62'], ['#416f94', '#d9ad48', '#c65a50', '#3a7a5e']] as const;
  const node = (i: number, j: number): Pt => [i === 0 ? 0.06 : i === cols ? L - 0.06 : (i + 0.42 * Math.sin(i * 2.3 + j * 4.1)) * (L / cols), j === 0 ? y0 : j === rows ? y1 : y0 + (j + 0.4 * Math.sin(i * 3.7 + j * 1.9)) * ((y1 - y0) / rows)];
  const heart = range(17).map((i): Pt => { const t = (i * Math.PI) / 8; return [mid + 1.05 * Math.sin(t) ** 3, 2.35 + 0.075 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
  return [
    ...[F, N, S].flatMap((W, k) => [band(W, 0, len(W), 0.9, T.top, 0.06, k ? BEIGE : BROWN, { surface: 'panel', mortar: LINE }), band(W, 0, len(W), 0, 0.9, 0.1, '#4c4947'), band(W, -0.1, len(W) + 0.1, T.top - 1.9, T.top - 1.6, 0.16, LINE), band(W, -0.1, len(W) + 0.1, T.top - 0.3, T.top + 0.1, 0.16, BEIGE)]), band(F, 0, L, 0.9, y0, 0.09, BEIGE),
    ...range(cols * rows).flatMap((n) => { const i = n % cols, j = Math.floor(n / cols), h = HUES[j]!; return painted(F.F, [[node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)]], h[(i * 3 + j) % 4]!, 0.09); }), ...range(9).flatMap((i) => painted(F.F, [disc(1.2 + ((i * 3.7) % (L - 2.2)), 5.4 + ((i * 5.3) % 14), 0.5 + (i % 3) * 0.22, 7)], ['#e8d9a0', '#b7dbe2', '#e6b0a8'][i % 3]!, 0.11)), ...range(8).flatMap((i) => painted(F.F, [[[1.0 + i * 1.18, 5 + (i % 4) * 3.4], [1.5 + i * 1.18, 5.9 + (i % 4) * 3.4], [2.3 + i * 1.18, 6.6 + (i % 4) * 3.4], [1.7 + i * 1.18, 5.6 + (i % 4) * 3.4]]] as Pt[][], '#2f6a4c', 0.12)),
    ...line(F.F, heart, 0.07, '#5a3a34', 0.13), ...painted(F.F, [heart.slice(0, 16)], '#8d6a5e', 0.1),
    hull(BEIGE, ...[T.a0, T.a1 + 0.5].flatMap((a) => [...range(9).map((i): P3 => [a, (T.b0 + T.b1) / 2 - r * Math.cos((i * Math.PI) / 8), T.top + (PK.tower.crown - T.top) * Math.sin((i * Math.PI) / 8)])])), F.F.solid([...range(9).map((i): Pt => [mid + (r - 0.5) * Math.cos((i * Math.PI) / 8), T.top - 1.2 + 2.9 * Math.sin((i * Math.PI) / 8)])], 0, 0.53, '#4d4540'), bar(F.F, mid - r + 0.5, mid + r - 0.5, y1 + 0.7, T.top - 1.2, 0.2, '#4d4540'), bar(F.F, mid - 1.5, mid + 1.5, y1 + 0.7, T.top - 0.2, 0.55, BEIGE),
    slab(T.a1 - 0.9, T.b1, T.a1 + 0.3, T.b1 + 0.35, 4.4, 9.6, '#1f3b52'), ...[...'PARK'].flatMap((c, i) => letters(K.front(T.a1 - 0.9, T.a1 + 0.3, T.b1 + 0.35).F, 0.6, 7.7 - i * 0.92, 0.62, c, WHITE, 0.03, 0.8)), slab(T.a1 - 0.95, T.b1 - 0.02, T.a1 + 0.35, T.b1 + 0.37, 8.75, 9.65, TEAL),
  ];
}
function sides(): RoofPart[] {
  const N = K.back(a0, a1, b0), W = K.west(a0, b0, b1), S = K.front(a0, a1, b1);
  return [
    ...decks(N, a0, Q.north[0], bays(1.3, 8).slice(0, 7).concat([[44.1, 47.3]]), 18.1), ...decks(N, Q.north[1], a1, bays(54.6, 4).slice(0, 3).concat([[73.0, 76.4]]), 19.3), ...decks(W, b0, Q.west[1], bays(2.4, 2), 18.1), ...decks(W, Q.west[2], b1, bays(23.0, 9).slice(0, 8), 17.2), ...decks(S, 4.6, Q.south[0], bays(6.4, 6), 17.2, 13.9), ...decks(S, Q.south[1], a1, bays(54.0, 4).slice(0, 3), 19.3, 13.9),
    ...([[Q.north[0], Q.north[2], Q.north[1], b0 + 1.4, 21.6], [Q.south[0], b1 - 1.4, Q.south[1], Q.south[2], 20.9], [Q.west[0], Q.west[1], a0 + 0.8, Q.west[2], 18.6], [-3.4, 74.2, 4.6, 78.1, 18.6]] as const).flatMap(([p, c, q, d, y]) => [slab(p - 0.12, c - 0.12, q + 0.12, d + 0.12, y - 0.35, y + 0.12, DECK), slab(p - 0.05, c - 0.05, q + 0.05, d + 0.05, 9.6, 9.8, LINE)]), K.on(K.back(Q.north[0], Q.north[1], Q.north[2]), 50.3, 51.6, 1.0, 19.6, 0.05, '#4a5357'), K.on(K.west(Q.west[0], Q.west[1], Q.west[2]), 18.0, 19.2, 1.0, 16.5, 0.05, '#4a5357'), K.on(K.back(Q.north[0], Q.north[1], Q.north[2]), 48.9, 50.0, 0.05, 2.3, 0.05, '#5b6466'),
  ];
}
function roof(): RoofPart[] {
  const [l0, l1, l2] = PK.lines, up = PK.east + 0.03, ramp = (p: number, q: number): RoofPart => hull(DECK, ...[p, q].flatMap((b): P3[] => [[a0, b, PK.ramp - 0.5], [a1, b, PK.ramp - 0.5], [a0, b, PK.ramp + 0.03], [a1 - 7, b, up], [a1, b, up]])), wall = (b: number, p: number, q: number, y0: number, y1: number): RoofPart => slab(p, b - 0.16, q, b + 0.16, y0, y1, BEIGE), stripe = (p: number, c: number, y: number): RoofPart => slab(p, c, p + 0.1, c + 5, y - 0.02, y + 0.025, '#cfcabd');
  return [
    ramp(l0, l1), ramp(l2, b1), ...[l0, l1, l2].flatMap((b) => [wall(b, 7, PK.half, 15.6, b === l0 ? 18.2 : 17.7), wall(b, PK.half, 72, 15.6, 19.35)]), slab(PK.half - 0.16, b0, PK.half + 0.16, l0, 17, 19.35, BEIGE), slab(PK.half - 0.16, l1, PK.half + 0.16, l2, 15.6, 19.35, BEIGE),
    ...[l0, l1, l2].flatMap((b, k) => [7.6, 72].map((a, i) => hull(PLANT[i]!, ...[b - 4.2, b + 4.2].flatMap((v): P3[] => [[a - 0.9, v, 16], [a + 0.9, v, 16], [a - 0.5, v * 0.92 + b * 0.08, i ? 19.1 : k ? 17.4 : 18], [a + 0.5, v * 0.92 + b * 0.08, i ? 19.1 : k ? 17.4 : 18]])))),
    ...[[16, l0, 18], [37, l0, 18], [64, l0, 19], [16, l2, 17.4], [37, l2, 17.4], [64, l2, 19]].flatMap(([a, b, y]) => [slab(a! - 0.09, b! - 0.09, a! + 0.09, b! + 0.09, y!, y! + 7.6, '#6f7274'), slab(a! - 0.25, b! - 1.1, a! + 0.25, b! + 1.1, y! + 7.6, y! + 7.75, '#6f7274')]),
    ...range(12).flatMap((i) => [stripe(9 + i * 3.1, b0 + 0.7, PK.west), stripe(9 + i * 3.1, l0 - 5.8, PK.west), stripe(9 + i * 3.1, l1 + 0.6, PK.low), stripe(9 + i * 3.1, l2 - 5.8, PK.low)]), ...range(7).flatMap((i) => [stripe(51 + i * 3.1, b0 + 0.7, PK.east), stripe(51 + i * 3.1, l0 - 5.8, PK.east), stripe(51 + i * 3.1, l1 + 0.6, PK.east), stripe(51 + i * 3.1, l2 - 5.8, PK.east)]),
  ];
}
export const partsGarage = (): RoofPart[] => [...street(), ...lifts(), ...sides(), ...roof()];
