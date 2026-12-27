import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, painted, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { bayHouse, hung, spandrel } from './kit/cecil-north-bays.ts';
import { C52, C54, C56, NO_52 } from './kit/cecil-north-plan.ts';
import { canopy, canted, pillar } from './kit/cecil-south-row.ts';
import { fan, peak, verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#80433a', SEAM = '#723b34', GREY = '#b4b8bb', JOINT = '#a1a5a8', WHITE = '#cbccc8', BROWN = '#5b4438', STONE = '#8d97a0', SLATE = '#5d6266', LINE = '#4b4f53', BRICK = '#8a5240', MORTAR = '#7b4a3a', LINTEL = '#a59f92', BOARD = '#b9b2a2', DARK = '#33363a', CEDAR = '#9c7147';
const K = houseKit(NO_52, { brick: RED, mortar: SEAM, frame: WHITE, sill: '#8a4038', surface: 'painted-brick', shade: '#5a2724' }), { slab, on, course } = K, F0 = C56.floor;

const stairs = (a0: number, a1: number, wall: number, tread: string, rail: string): RoofPart[] => [
  slab(a0, wall, a1, wall + 1.05, 0, F0, CONCRETE), ...K.flight(a0, a1, wall + 1.05, F0, 9, 0.28, tread), ...[a0 + 0.05, a1 - 0.05].flatMap((a) => [...K.fence([[a, wall + 0.1, F0], [a, wall + 1.05, F0], [a, wall + 1.05 + 0.28 * 8, 0.2]], 0.88, rail, { pitch: 0.17 }), slab(a - 0.06, wall + 1.05 + 0.28 * 8 - 0.06, a + 0.06, wall + 1.05 + 0.28 * 8 + 0.06, 0, 1.2, rail)]),
];
const no56 = (): RoofPart[] => {
  const S = K.lift(K.front(C56.a0, C56.a1, C56.wall), 0.02), g = { at: 3.5, half: 2.15, foot: 8.55, y: 12.2 }, b = C56.wall + 0.32, P = K.lift(K.front(C56.a0, C56.a1, C56.wall + 0.06), 0.05);
  for (const a of [2.84, 4.2]) K.sash(S, a - 0.46, a + 0.46, 6.0, 7.9);
  for (const a of [3.12, 3.92]) K.sash(P, a - 0.32, a + 0.32, 9.05, 9.75, { frame: WHITE, sill: BROWN });
  K.sash(S, 3.78, 4.66, 0.78, 1.28, { rail: 0, sill: false });
  return [
    ...[2.84, 4.2].flatMap((a) => fan(S, a, 2.45, 0.95, 4.5, 0.47, { frame: WHITE, rail: 3.5, ring: '#6a2c28', sill: '#8a4038', stained: true })), ...[2.84, 4.2].map((a) => on(S, a - 0.58, a + 0.58, 7.94, 8.16, 0.05, '#6a2c28')), ...nearOnly([course([[C56.a0, C56.wall], [5.2, C56.wall]], 5.55, 5.66, 0.05, '#6a2c28'), course([[C56.a0, C56.wall], [5.2, C56.wall]], 2.2, 2.32, 0.05, '#6a2c28')]),
    course([[C56.a0, -29], [C56.a0, C56.wall], [5.3, C56.wall]], 0, 1.55, 0.07, STONE, 'rough-stone', '#7b858e'), ...K.door(K.lift(S, 0.06), 2.3, 3.2, 0.02, 1.45, { frame: WHITE, leaf: '#c4c5c1' }),
    ...peak(K, [1.35, C56.wall + 0.02], [5.65, C56.wall + 0.02], g, 8.5, RED, 'fishscale', '#6a2c28', 0.04), ...K.pitched('b', g.at, g.at - g.half, g.at + g.half, -14.5, b, g.y, g.foot, SLATE, LINE, { thick: 0.14, pitch: 0.2 }), ...verge(K, g.at, g.half + 0.03, g.foot, g.y, b + 0.05, C56.wall, BROWN, 0.26), K.hull(RED, [1.5, -14, 8.5], [5.5, -14, 8.5], [3.5, -14, 11.9], [1.5, -11.2, 8.5], [5.5, -11.2, 8.5], [3.5, -11.2, 11.9]),
    K.hull(BROWN, [2.55, C56.wall, 10.0], [4.5, C56.wall, 10.0], [2.45, C56.wall + 0.36, 9.84], [4.6, C56.wall + 0.36, 9.84], [2.45, C56.wall + 0.36, 9.92], [4.6, C56.wall + 0.36, 9.92], [2.55, C56.wall, 10.2], [4.5, C56.wall, 10.2]), slab(1.3, C56.wall, 5.7, C56.wall + 0.3, 8.42, 8.56, BROWN),
  ];
};
const porches = (): RoofPart[] => {
  const S = K.lift(K.front(5.3, C54.porch, C56.wall), 0.07), side = K.lift(K.east(C54.porch, C54.wall, C56.wall), 0.07), door = (a: number, leaf: string, frame: string): RoofPart[] => K.door(K.lift(S, 0.02), a - 0.55, a + 0.55, F0, 4.05, { frame, leaf, panes: [[0.2, 0.5, 0.8, 0.93]], knob: 'r', out: 0.02 });
  const disc56 = (a: number, w: number, ring: string): RoofPart[] => { const s = S.s(a), arc = range(9).map((i): readonly [number, number] => [s - w * Math.cos((i * Math.PI) / 8), 4.03 + w * Math.sin((i * Math.PI) / 8)]); return [S.F.solid([[s - w, F0], [s + w, F0], ...[...arc].reverse()], -0.03, 0.01, '#2e2b2b'), ...spandrel(S, a - w, a + w, 4.03, 4.03 + w + 0.12, [a - w, a + w], ring, ring, { t0: -0.02, t1: 0.05 }), on(S, a - w - 0.1, a - w, F0, 4.03, 0.05, ring), on(S, a + w, a + w + 0.1, F0, 4.03, 0.05, ring)]; };
  for (const a of [5.72, 6.32, 6.92]) K.sash(S, a - 0.25, a + 0.25, 6.0, 7.9, { rail: 0.66, frame: BROWN, sill: false }); for (const a of [7.75, 8.45, 9.15]) K.sash(S, a - 0.31, a + 0.31, 6.0, 7.9, { rail: 0.66, sill: false }); K.sash(side, -11.7, -11.15, 6.0, 7.9, { rail: 0.66, sill: false });
  return [
    course([[7.25, C56.wall], [C54.porch, C56.wall], [C54.porch, C54.wall]], 0, 8.45, 0.028, GREY, 'painted-brick', JOINT), course([[5.35, C56.wall], [7.25, C56.wall]], 5.55, 8.42, 0.02, BROWN), course([[7.25, C56.wall], [C54.porch, C56.wall], [C54.porch, C54.wall]], 5.35, 8.42, 0.045, WHITE),
    ...disc56(6.28, 0.88, '#6a2c28'), ...disc56(8.55, 0.82, '#c1c5c8'), ...door(6.28, '#3a3330', BROWN), ...door(8.55, '#a9a9a5', '#c1c5c8'), ...nearOnly([on(S, 5.4, 7.2, 5.85, 5.95, 0.08, '#4d392f'), on(S, 7.3, 9.85, 5.85, 5.95, 0.1, WHITE), on(S, 7.3, 9.85, 5.35, 5.47, 0.1, WHITE)]),
    slab(5.25, C56.wall - 0.1, 7.25, C56.wall + 0.3, 8.3, 8.5, BROWN), slab(7.25, C56.wall - 0.1, C54.porch + 0.25, C56.wall + 0.3, 8.3, 8.5, WHITE), ...stairs(5.45, 7.1, C56.wall, '#a39f96', WHITE), ...stairs(7.75, 9.35, C56.wall, '#a39f96', WHITE), ...K.pipe(S, 7.25, 1.7, 8.2, '#4a4038'),
    K.hull(SLATE, ...[5.3, 10.6].flatMap((a): P3[] => [[a, C56.wall + 0.28, 8.52], [a, C56.wall + 0.28, 8.4], [a, -13.3, 8.4], [a, -13.3, 11.25], [a, -13.0, 11.25]])), K.slates([[[5.3, C56.wall + 0.28, 8.52], [10.6, C56.wall + 0.28, 8.52], [10.6, -13.0, 11.25], [5.3, -13.0, 11.25]]], 0.2, LINE),
    ...([[6.6, BROWN, 0.34], [8.35, WHITE, 0.4]] as const).flatMap(([a, c, w]) => { const D = K.front(a - 1, a + 1, -10.95); K.sash(K.lift(D, 0.02), a - w + 0.06, a + w - 0.06, 8.85, 9.5, { rail: 0, frame: c, sill: c }); return [slab(a - w - 0.08, -13, a + w + 0.08, -10.95, 8.5, 9.6, c), ...K.pitched('b', a, a - w - 0.25, a + w + 0.25, -13.2, -10.7, 10.25, 9.55, SLATE, LINE, { thick: 0.08 }), K.hull(c, [a - w - 0.08, -10.96, 9.55], [a + w + 0.08, -10.96, 9.55], [a, -10.96, 10.15], [a - w - 0.08, -11.1, 9.55], [a + w + 0.08, -11.1, 9.55], [a, -11.1, 10.15])]; }),
  ];
};
const no54 = (): RoofPart[] => {
  const c = 12.75, W = C54.wall, S = K.lift(K.front(C54.porch, 15.1, W), 0.045), g = { half: 2.1, foot: 9.35, y: 13.1 }, o = [[c - 1.5, W], [c - 0.75, W + 0.72], [c + 0.75, W + 0.72], [c + 1.5, W]] as const, { near, mid, far } = canted(K, o, 0.02), b = W + 0.85, m = (g.y - g.foot) / g.half, A = K.front(c - 2.2, c + 2.2, b);
  K.sash(mid, c - 0.6, c + 0.6, 6.1, 7.65, { rail: 0.62, sill: WHITE }); for (const T of [near, far]) K.sash(T, T.F.length / 2 - 0.3, T.F.length / 2 + 0.3, 6.1, 7.65, { rail: 0.62, sill: WHITE }); K.sash(S, c - 0.25, c + 0.5, 8.55, 10.1, { sill: false });
  K.sash(S, 10.2, 10.75, 6.1, 7.6, { sill: '#a7abae' });
  return [
    course([[C54.porch, W], [15.1, W]], 0, 8.45, 0.04, GREY, 'painted-brick', JOINT), course([[C54.porch, W], [15.1, W]], 0, 1.5, 0.075, '#9ba1a5', 'rough-stone', '#8a9094'), ...[c - 0.78, c + 0.78].flatMap((a) => fan(S, a, 2.55, 1.15, 4.35, 0.55, { frame: WHITE, rail: 3.4, ring: '#a7abae', sill: '#a7abae', stained: true })),
    hung(K, o, W - 0.1, 5.3, 8.1, WHITE), K.hull(WHITE, ...o.map(([a, v]): P3 => [a, v, 5.32]), [c - 1.1, W, 4.95], [c + 1.1, W, 4.95], [c - 0.55, W + 0.45, 4.98], [c + 0.55, W + 0.45, 4.98]), course([...o], 7.72, 7.84, 0.08, WHITE), course([...o], 5.86, 5.98, 0.09, WHITE), ...nearOnly(range(4).map((i) => on(mid, c - 0.68 + i * 0.35, c - 0.38 + i * 0.35, 5.45, 5.78, 0.03, '#b4b6b2'))),
    slab(c - 2.05, W - 0.1, c + 2.05, b + 0.1, 8.1, 8.3, WHITE), ...K.fence([[c - 1.98, W, 8.3], [c - 1.98, b, 8.3], [c + 1.98, b, 8.3], [c + 1.98, W, 8.3]], 0.72, WHITE, { pitch: 0.13, width: 0.035 }), ...[-1.95, -1.05, 1.05, 1.95].map((d) => slab(c + d - 0.06, b - 0.08, c + d + 0.06, b + 0.04, 8.3, Math.min(9.95, g.y - m * Math.abs(d) - 0.25), WHITE)), K.hull(GREY, [c - 2.0, W - 0.02, 8.4], [c + 2.0, W - 0.02, 8.4], [c, W - 0.02, 12.7], [c - 2.0, -14, 8.4], [c + 2.0, -14, 8.4], [c, -14, 12.7]),
    ...spandrel(A, c - 1.02, c + 1.02, 9.75, 10.9, [c - 1.05, c + 1.05], WHITE, WHITE, { rise: 0.95, t0: -0.1, t1: 0.02 }), ...([-1, 1] as const).flatMap((j): RoofPart[] => [A.F.solid([[A.s(c + j * 1.04), 9.75], [A.s(c + j * 1.5), 9.95], [A.s(c + j * 1.04), 10.9]], -0.04, 0, '#a4a8aa'), ...nearOnly(range(3).map((i) => on(A, c + j * (1.1 + i * 0.12), c + j * (1.13 + i * 0.12), 9.8, 10.6 - i * 0.2, 0.03, WHITE)))]),
    ...K.pitched('b', c, c - g.half, c + g.half, -14.5, b + 0.35, g.y, g.foot, SLATE, LINE, { thick: 0.12, pitch: 0.2 }), ...verge(K, c, g.half + 0.03, g.foot, g.y, b + 0.42, W, WHITE, 0.28), K.hull('#b5b9ba', [c - 1.25, b + 0.3, 10.85], [c + 1.25, b + 0.3, 10.85], [c, b + 0.3, g.y - 0.2], [c - 1.25, b - 0.1, 10.85], [c + 1.25, b - 0.1, 10.85], [c, b - 0.1, g.y - 0.2]), slab(c - 1.3, b - 0.1, c + 1.3, b + 0.38, 10.76, 10.92, WHITE),
    K.hull(SLATE, ...[10.5, 15.1].flatMap((a): P3[] => [[a, W + 0.25, 8.52], [a, W + 0.25, 8.4], [a, -13.3, 8.4], [a, -13.3, 11.25], [a, -13.05, 11.25]])), K.slates([[[10.5, W + 0.25, 8.52], [15.1, W + 0.25, 8.52], [15.1, -13.05, 11.25], [10.5, -13.05, 11.25]]], 0.2, LINE),
  ];
};
const no52 = (): RoofPart[] => {
  const h = bayHouse(K, C52, { brick: BRICK, mortar: MORTAR, kind: 'brick', stone: LINTEL, sill: LINTEL, frame: DARK, board: BOARD, tiles: '#4a4d51', line: '#3b3e41', crest: { colour: BRICK, kind: 'brick', line: MORTAR } }), G = C52.gable, A = K.lift(K.front(G.a - 2, G.a + 2, G.b), 0.05), W = C52.wall, S = K.lift(K.front(15.1, 16.5, W), 0.03), b = -9.4, fl = 0.95, lattice = K.front(16.75, 19.8, b - 0.12);
  return [
    course([[15.1, W], C52.bay[0], C52.bay[1], C52.bay[2], C52.bay[3], [20.3, W]], 0, 7.52, 0.022, BRICK, 'brick', MORTAR), course([[20.3, W], [20.3, C52.back]], 0, 7.52, 0.022, BRICK, 'brick', MORTAR), ...h.bay({ low: [1.95, 3.85], high: [5.45, 7.2], w: 0.46, n: 0.23, lines: [6.1, 6.55] }), ...h.crest({ brackets: BOARD, over: 0.45, deep: 0.3 }), ...h.apron(15.1, 20.35, WHITE),
    ...K.arched(A, G.a, 7.95, 0.85, 1.35, { ring: '#74402f', sill: LINTEL, frame: DARK }), ...h.pane(S, 15.3, 16.02, 5.4, 7.05), ...K.door(S, 15.35, 16.25, fl, 3.75, { frame: DARK, leaf: '#4a4f58', panes: [[0.15, 0.4, 0.85, 0.94]], light: 0.4, knob: 'l' }),
    slab(14.75, W, 20.05, b, fl - 0.14, fl, '#a08a6c'), slab(16.5, W, 20.0, b - 0.15, 0, fl - 0.1, '#77675a'), slab(14.75, W, 16.5, b - 0.05, 0, fl - 0.1, '#77675a'), ...canopy(K, 14.6, 20.0, W, b, 3.68, 4.4, BOARD, BOARD, '#6d6f70'), slab(14.45, W, 20.15, b + 0.2, 4.42, 4.6, BOARD),
    ...([[14.92, 1.65], [16.62, 1.65], [19.82, 1.65]] as const).flatMap(([a, y]) => pillar(K, a, b - 0.2, y, 3.7, '#a9a69e', ['#8a4a3a', '#7a4335', LINTEL], 0.14, 0.42)), ...K.fence([[16.85, b - 0.2, fl], [19.6, b - 0.2, fl]], 0.72, CEDAR, { pitch: 0.14, width: 0.035 }), ...K.fence([[19.85, b - 0.4, fl], [19.85, W, fl]], 0.72, CEDAR, { pitch: 0.14, width: 0.035 }),
    ...nearOnly(painted(lattice.F, range(20).flatMap((i) => [[0.05 + i * 0.15, 0.12, 1], [0.05 + i * 0.15, 0.12, -1]] as const).map(([s, y, j]) => { const x0 = j > 0 ? s : s + 0.1, x1 = x0 + j * 0.55, k = 0.02; return [[x0 - k, y], [x0 + k, y], [x1 + k, y + 0.62], [x1 - k, y + 0.62]] as const; }), '#b7ab94', 0.02)),
    ...K.flight(15.12, 16.42, b, fl, 5, 0.3, CEDAR, '#b08556'), ...[15.12, 16.42].flatMap((a) => K.fence([[a, b, fl], [a, b + 1.2, 0.2]], 0.8, CEDAR, { pitch: 0.17, width: 0.035 })),
  ];
};
const back = (): RoofPart[] => {
  const W: Side = K.lift(K.west(C56.a0, -29.2, C56.wall), 0.02), N = K.lift(K.back(2.2, 12.45, -29.2), 0.02), B = K.lift(K.back(14.3, 19.3, -34.4), 0.03), E = K.lift(K.east(19.3, -34.4, C52.back), 0.04);
  for (const [b, y, w] of [[-13.4, 5.9, 0.3], [-16.6, 5.9, 0.4], [-20.2, 5.9, 0.4], [-13.2, 2.4, 0.4], [-16.0, 2.4, 0.4], [-17.2, 2.4, 0.4], [-20.4, 2.4, 0.4], [-24.6, 5.9, 0.4], [-24.6, 2.4, 0.4]] as const) K.sash(W, b - w, b + w, y, y + 1.9); for (const b of [-14.5, -18.2, -19.3]) K.sash(W, b - 0.35, b + 0.35, 0.55, 1.1, { rail: 0, sill: false });
  for (const a of [4.2, 6.6, 9.0, 11.2]) for (const y of [1.6, 4.6, 7.2]) K.sash(N, a - 0.45, a + 0.45, y, y + 1.5); for (const a of [15.6, 17.9]) for (const y of [1.5, 4.2]) K.sash(B, a - 0.45, a + 0.45, y, y + 1.4); for (const b of [-17, -20.4]) for (const y of [1.9, 5.2]) K.sash(E, b - 0.4, b + 0.4, y, y + 1.6);
  return [
    K.hull(SLATE, ...[-29.0, -11.0].flatMap((b): P3[] => [[1.05, b, 8.5], [1.05, b, 8.38], [2.6, b, 8.38], [2.6, b, 11.25], [2.4, b, 11.25]]), [2.4, -11.4, 11.25]), K.slates([[[1.05, -29, 8.5], [1.05, -11, 8.5], [2.4, -11.4, 11.25], [2.4, -29, 11.25]]], 0.2, LINE), K.hull(BROWN, [1.02, -29.05, 8.52], [1.1, -29.05, 8.52], [1.02, -10.75, 8.52], [1.1, -10.75, 8.52], [1.02, -29.05, 8.32], [1.1, -29.05, 8.32], [1.02, -10.75, 8.32], [1.1, -10.75, 8.32]),
    ...deck(K, 2.4, -26, 14.6, -13.2, 11.2, '#55585c', '#6b6d6e'), ...deck(K, 2.4, -29.2, 12.45, -26, 9.3, '#6d6258', '#6b6d6e'), ...deck(K, 14.4, -22, 19.4, C52.back, C52.flat, '#8f9290', '#77797a'), ...deck(K, 14.3, -29.5, 19.3, -22, 8.4, '#8f9290', '#77797a'), ...deck(K, 14.3, -34.4, 19.3, -29.5, 6.3, '#8f9290', '#77797a'),
    course([[14.6, -13.4], [14.6, -11.95]], 8.4, 11.2, 0.03, GREY, 'painted-brick', JOINT), course([[19.35, C52.back], [19.35, -22]], 0, 10.45, 0.03, BRICK, 'brick', MORTAR), course([[19.3, -22], [19.3, -29.5]], 0, 8.35, 0.03, BRICK, 'brick', MORTAR), course([[19.3, -29.5], [19.3, -34.4], [14.3, -34.4], [14.3, -29.5]], 0, 6.25, 0.03, '#9a9a94', 'siding', '#898983'),
    ...K.stack(14.95, -13.9, 0.55, 0.9, 10.4, 12.9, BRICK, MORTAR, '#5a3a32', 1), ...K.stack(7.3, -15.4, 0.9, 0.5, 11, 12.8, RED, SEAM, '#5a3a32', 2), slab(8.6, -18.4, 9.6, -17.4, 11.2, 11.5, '#6d7072'), ...K.door(N, 5.2, 6.1, 0.1, 2.2, { frame: WHITE, leaf: '#6b6a64' }), ...K.pipe(W, -28.4, 0.2, 8.2, BROWN),
  ];
};
const yard = (): RoofPart[] => [K.paving(5.4, -7.5, 9.45, -6.75, CONCRETE), K.paving(14.75, -8.2, 16.3, -7.6, CONCRETE), ...shrub(K, 3.3, -9.9, 0.7, 0.9, 561), ...shrub(K, 12.3, -10.2, 0.8, 1.0, 541), ...shrub(K, 18.4, -8.7, 0.7, 0.9, 521)];

export default {
  osm: NO_52.osm, name: '52, 54 and 56 Cecil Street', style: 'blank', wall: RED, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(6.28, C56.wall), width: 1.1, height: 3.9, shape: 'rect' }, { wall: K.ab(8.55, C56.wall), width: 1.1, height: 3.9, shape: 'rect' }, { wall: K.ab(15.8, C52.wall), width: 0.9, height: 3.6, shape: 'rect' }],
  roofParts: [...no56(), ...porches(), ...no54(), ...no52(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
