import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, GLASS, houseKit, nearOnly, painted, range, stroke, type Pt } from './kit/baldwin-north-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { burner, clouds, peaks } from './kit/west-edge-paint.ts';
import { G_WORKSHOP, WORKSHOP as W } from './kit/west-edge-plan.ts';

const BLOCK = '#8f9195', SEAM = '#7b7d81', BLACK = '#2a2c30', PALE = '#b9bbbd', VIOLET = '#5f5a80', BLUE = '#4d7fae';
const K = houseKit(G_WORKSHOP, { brick: BLOCK, mortar: SEAM, frame: '#4a4742', sill: false, surface: 'painted-brick' }), O = 0.05;
const S = K.lift(K.front(W.a0, W.step, W.b1), O), E = K.lift(K.east(W.step, W.mid, W.b1), O), N = K.lift(K.east(W.a1, W.b0, W.mid), O), B = K.lift(K.back(W.a0, W.a1, W.b0), O);
const barred = (F: typeof S, p: number, q: number, y0: number, y1: number, frame: string): RoofPart[] => [K.on(F, p - 0.1, q + 0.1, y0 - 0.1, y1 + 0.1, 0.03, frame), K.on(F, p, q, y0, y1, 0.045, GLASS), ...nearOnly([...range(6).map((i) => { const a = p + ((i + 0.5) * (q - p)) / 6; return K.on(F, a - 0.012, a + 0.012, y0, y1, 0.09, '#5a3f33'); }), ...[0.33, 0.66].map((t) => K.on(F, p, q, y0 + (y1 - y0) * t - 0.012, y0 + (y1 - y0) * t + 0.012, 0.095, '#5a3f33'))])];

const south = (): RoofPart[] => [
  K.course([[W.a0, W.b1], [W.step, W.b1]], 0, W.high, O, BLACK, 'painted-brick', '#232529'),
  ...burner(S.F, S.s(29.6), S.s(34.0), 2.95, 4.55, 5, 3, { fill: '#8f93b8', shade: '#3d4270', line: '#17181b', light: '#c9cbe0' }), ...burner(S.F, S.s(30.6), S.s(34.1), 0.35, 2.6, 3, 11, { fill: '#a8302c', shade: '#1b1c1f', line: '#c8c8c6', light: '#d8a13c' }), ...burner(S.F, S.s(24.0), S.s(28.2), 0.4, 2.2, 5, 17, { fill: '#8a5a8c', shade: '#3b5b78', line: '#b9bcc0', light: '#c7a3c4' }),
  K.on(S, 25.0, 27.4, 2.95, 4.1, 0.05, '#a9b3b1'), K.on(S, 25.08, 27.32, 3.03, 4.02, 0.06, '#c5c9c4'), ...nearOnly(painted(S.F, scrawl(S.s(25.3), S.s(27.1), 3.3, 3.8, 4, 0.045, 5), '#4a5554', 0.066)), ...nearOnly(painted(S.F, scrawl(S.s(30.8), S.s(33.6), 2.55, 2.9, 7, 0.035, 8), '#c9c9c6', 0.02)), ...barred(S, 28.5, 29.3, 2.55, 3.3, '#3c3a37'),
  ...([[28.35, 29.35, '#9a7a48'], [29.2, 30.25, '#8a6a3c']] as const).map(([p, q, c]) => K.hull(c, [p, W.b1 + 0.62, 0], [q, W.b1 + 0.62, 0], [p, W.b1 + 0.12, 2.4], [q, W.b1 + 0.12, 2.4], [p, W.b1 + 0.66, 0], [q, W.b1 + 0.66, 0], [p, W.b1 + 0.16, 2.42], [q, W.b1 + 0.16, 2.42])),
  K.block4(28.0, W.b1 + 0.08, 28.18, W.b1 + 0.26, 2.3, 5.9, '#8d9193'), K.slab(27.94, W.b1 + 0.02, 28.24, W.b1 + 0.32, 5.9, 6.05, '#8d9193'),
];
const lane = (): RoofPart[] => {
  const s0 = E.s(W.b1), L = E.F.length, loop = (c: number, y: number, rx: number, ry: number, a: number, b: number, n = 14): Pt[] => range(n + 1).map((i) => { const t = a + ((b - a) * i) / n, k = 1 - (0.35 * i) / n; return [s0 + c + rx * k * Math.cos(t), y + ry * k * Math.sin(t)]; });
  const lines = [loop(0.85, 2.35, 0.55, 0.85, 1.9, 9.6), loop(1.75, 2.0, 0.36, 0.5, 0.4, 7.4), loop(2.5, 2.35, 0.34, 0.95, 1.2, 6.6), loop(3.15, 2.05, 0.4, 0.5, 0.2, 7.0), [[s0 + 2.2, 3.05], [s0 + 3.0, 2.95], [s0 + 3.7, 3.2]] as Pt[]];
  const draw = (w: number, colour: string, out: number): RoofPart[] => painted(E.F, lines.flatMap((p) => p.slice(1).map((q, i) => stroke([p[i]![0], p[i]![1], q[0], q[1], w, w])).concat(p.map(([u, v]) => disc(u, v, w / 2, 8)))), colour, out);
  return [
    K.course([[W.step, W.b1], [W.step, W.mid]], 0, W.high, O, VIOLET, 'painted-brick', '#524d70'), ...painted(E.F, [[[0, 1.0], [L, 1.0], [L, 2.5], [0, 2.9]]], BLUE, 0.012), ...painted(E.F, [[[L * 0.55, 2.5], [L, 3.3], [L, 3.7], [L * 0.5, 2.75]], [[0, 4.0], [L * 0.6, 3.75], [L * 0.6, 3.9], [0, 4.25]]], '#a7a9bd', 0.016),
    ...clouds(E.F, 0.02, L - 0.02, [[0.95, 0.5, '#7d4a72'], [0.6, 0.45, '#a8485a'], [0.3, 0.4, '#5a86b5'], [0.12, 0.36, '#8a3f63']], 7, 0.02), ...nearOnly([...draw(0.27, '#6fa3bd', 0.04), ...draw(0.17, '#c9cdd2', 0.044)]),
    K.course([[W.step, W.mid], [W.a1, W.mid]], 0, W.high, 0.02, '#a9abae', 'painted-brick', '#96989c'),
  ];
};
const north = (): RoofPart[] => [
  K.course([[W.a1, W.mid], [W.a1, W.b0], [W.a0, W.b0]], 0, W.top, O, PALE, 'painted-brick', '#a3a5a8'), ...peaks(N.F, 0, N.F.length, 0, 2.35, 0.5, 9, '#54585e', 0.012), K.on(N, 47.0, 48.85, 0, 3.1, 0.03, '#494d52'), K.on(N, 47.2, 48.1, 0.05, 2.15, 0.06, '#33363a'),
  ...burner(N.F, N.s(46.7), N.s(42.6), 0.3, 2.2, 5, 23, { fill: '#8fb84a', shade: '#3f6fa3', line: '#1e2022', light: '#d5e0a8' }), ...burner(N.F, N.s(42.3), N.s(40.0), 0.25, 1.6, 3, 29, { fill: '#5f93bd', shade: '#a8547f', line: '#1e2022', light: '#cfd9e0' }), ...barred(N, 40.7, 41.8, 1.85, 2.6, '#b5b6b4'), ...nearOnly(painted(N.F, scrawl(N.s(46.4), N.s(43.6), 3.2, 3.9, 4, 0.06, 31), '#6f7276', 0.014)),
  ...burner(B.F, B.s(33.2), B.s(28.6), 0.3, 2.5, 5, 37, { fill: '#6fae6a', shade: '#2f5f52', line: '#22272a', light: '#cfe0c2' }), K.course([[W.a0, W.b0], [W.a0, W.b1]], 0, W.top, 0.03, '#85878a', 'painted-brick', '#75777a'),
];
const roof = (): RoofPart[] => [
  ...deck(K, W.a0, W.b0, W.a1, W.mid + 0.1, W.top, '#47494b', '#35373a', 0.12), ...deck(K, W.a0, W.mid, W.step, W.b1, W.high, '#47494b', '#35373a', 0.12), ...[[25.4, 42.2], [27.2, 41.4], [25.6, 47.6], [27.6, 50.0]].flatMap(([a, b]) => [K.block4(a! - 0.09, b! - 0.09, a! + 0.09, b! + 0.09, W.top, W.high + 0.7, '#a7aaa9')]), K.slab(31.6, 41.2, 32.1, 41.9, W.top, W.top + 0.6, '#b2b3b0'),
];

export default {
  osm: G_WORKSHOP.osm, name: 'Workshop on the lane behind 9 Oxford Street',
  style: 'blank', wall: BLOCK, roof: '#47494b', trim: BLACK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  roofParts: [...south(), ...lane(), ...north(), ...roof(), ...K.joinery()],
} satisfies BuildingProfile;
