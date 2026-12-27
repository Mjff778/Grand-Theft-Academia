import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_120, H120, NO_120, type AB } from './kit/baldwin-north-plan.ts';

const BRICK = '#8d4c39', MORTAR = '#a58270', BUFF = '#a88c68', CREAM = '#cdcab4', TILES = '#6e4640', LINE = '#543430', BROWN = '#5c4339', K = houseKit(NO_120, { brick: BRICK, mortar: MORTAR, frame: '#6a5f52', sill: false });
const { front, back, west, east, side, on, sash, hull, slab, course } = K, { a0, a1, over, b0, b1, eave, clear, hang0, hang1, ridge, front: G } = H120;
const LINE_OF_FRONT: readonly AB[] = [[a0, b1], ...BAY_120, [a1, b1]], mid = side(BAY_120[1]!, BAY_120[2]!), l = side(BAY_120[0]!, BAY_120[1]!), r = side(BAY_120[2]!, BAY_120[3]!), plain: Side['s'] = (s) => s;

const brickwork = (): RoofPart[] => {
  for (const [y0, y1] of [[1.35, 2.75], [4.35, 5.6], [7.15, 8.38]] as const) { sash(mid, 8.1, 8.98, y0, y1); sash(mid, 9.32, 10.2, y0, y1); for (const S of [l, r]) sash({ F: S.F, s: plain }, 0.2, 0.8, y0, y1); }
  const bands = [[2.8, 3.05], [4.12, 4.3], [5.64, 5.92], [6.94, 7.1], [8.42, 8.62]] as const, W = west(a0, b0, b1), E = east(a1, b0, b1);
  for (const b of [-2.6, -8.2, -13.5]) for (const y of [1.3, 4.35, 7.1]) sash(W, b - 0.5, b + 0.5, y, y + 1.25);
  for (const b of [-5.6, -10.5, -14.5]) sash(E, b - 0.45, b + 0.45, 1.1, 2.4);
  const N = back(a0, a1, b0); for (const y of [4.35, 7.1]) for (const a of [7.6, 10.4]) sash(N, a - 0.6, a + 0.6, y, y + 1.25); sash(N, 7.0, 8.8, 0.9, 2.4, { lights: 2 });
  return [
    ...bands.map(([y0, y1]) => course(LINE_OF_FRONT, y0, y1, 0.03, BUFF, 'brick', '#c4ab86')), ...bands.slice(0, 4).map(([y0, y1]) => course([[a0, b0], [a0, b1]], y0, y1, 0.03, BUFF, 'brick', '#c4ab86')), course(LINE_OF_FRONT, 0, 0.4, 0.05, '#8f8b82'),
    ...K.door(E, -2.6, -1.65, 0.02, 2.15, { frame: WHITE, leaf: '#3d3a38', panes: [[0.2, 0.55, 0.8, 0.9]] }), ...K.door(N, 9.6, 10.5, 0.02, 2.15, { frame: WHITE, leaf: '#6f6a61' }), ...K.pipe(front(11.0, a1, b1), 11.75, 0.3, 8.4, WHITE, 0.6),
  ];
};
const roofs = (): RoofPart[] => {
  const b = 3.05, S = front(6.8, 11.9, b), half = 2.52, foot = 8.72, m = (G.y - foot) / half, reach = 3.45, up = foot + 0.3, louvre = (k: 1 | -1): RoofPart[] => {
    const at = (x: number): number => S.s(G.a + k * x), arc = range(7).map((i) => [at(0.12 + 1.0 * Math.sin((i * Math.PI) / 12)), up + 0.12 + 1.0 * Math.cos((i * Math.PI) / 12)] as const);
    return [S.F.solid([[at(0.12), up + 0.12], ...arc], 0, 0.05, BROWN), ...nearOnly(range(8).map((i) => { const y = up + 0.2 + i * 0.12, w = Math.sqrt(Math.max(0, 1 - (y - up - 0.12) ** 2)); const [p, q] = [at(0.14), at(0.12 + w - 0.02)].sort((u, v) => u - v); return bar(S.F, p!, q!, y, y + 0.03, 0.075, '#7a5c4e', 0.04); }))];
  };
  const run = (c: number, p: number, q: number, f: number, y: number, from: number, to: number): RoofPart[] => ([[p, c], [q, c]] as const).flatMap(([foot0]) => K.slope([[foot0, from, f], [c, from, y], [c, to, y], [foot0, to, f]], TILES, LINE, 0.16));
  const o = 0.38;
  return [
    hull('#cbc8bb', ...[b, b - 0.25].flatMap((v): P3[] => [[G.a - half + 0.15, v, foot - 0.05], [G.a + half - 0.15, v, foot - 0.05], [G.a, v, G.y - 0.18]])), on(S, G.a - half + 0.2, G.a + half - 0.2, foot - 0.02, foot + 0.2, 0.08, WHITE), on(S, G.a - 0.1, G.a + 0.1, foot, G.y - 0.3, 0.09, WHITE), ...louvre(1), ...louvre(-1),
    slab(G.a - half + 0.1, b1, G.a + half - 0.1, b, foot - 0.12, foot - 0.02, '#d6d3c8'), ...run(G.a, G.a - half - 0.08, G.a + half + 0.08, foot - 0.05, G.y, reach, -2.5), ...K.barge(G.a - half - 0.1, G.a + half + 0.1, foot - 0.06, [G.a, G.y], reach + 0.03, WHITE, 0.24),
    ...run(ridge.a, a0 - o, over + o, eave, ridge.y, hang1 + 0.35, b0 - 0.3), ...K.barge(a0 - o, over + o, eave - 0.02, [ridge.a, ridge.y], hang1 + 0.38, WHITE, 0.24), ...K.barge(a0 - o, over + o, eave - 0.02, [ridge.a, ridge.y], b0 - 0.28, WHITE, 0.24),
    hull(CREAM, ...[hang1, hang1 - 0.2].flatMap((v): P3[] => [[a0, v, eave - 0.1], [over, v, eave - 0.1], [ridge.a, v, ridge.y - 0.3]])), hull(CREAM, ...[b0, b0 + 0.2].flatMap((v): P3[] => [[a0, v, eave - 0.1], [a1 + 0.6, v, eave - 0.1], [ridge.a, v, ridge.y - 0.3]])),
    ...K.rows([a0, hang1], [over, hang1], eave - 0.05, 10.5, 9, (y) => { const f = (ridge.y - 0.2 - y) / (ridge.y - eave); const q = ridge.a + f * (over - ridge.a); return [Math.min(q, Math.max(11.6, ridge.a - f * (ridge.a - a0))), q]; }, { out: 0.02, colour: CREAM, kind: 'siding', depth: 0.1 }),
    ...nearOnly([-4, -7.5, -11, -15].map((v, i) => slab(ridge.a + 1.5 + (i % 2) * 0.6 - 0.14, v - 0.14, ridge.a + 1.5 + (i % 2) * 0.6 + 0.14, v + 0.14, 10, 11.05 - (i % 2) * 0.55, '#4d3a36'))),
    slab(a1 + 0.3, hang0, over + 0.02, b0 - 0.2, eave - 0.12, eave, '#6b5a50'),
  ];
};
const hung = (): RoofPart[] => {
  const S = front(a1, over, hang1), E = east(over, hang0, hang1);
  for (const y of [4.35, 7.3]) { sash(S, a1 + 0.3, a1 + 1.05, y, y + 1.2); for (const b of [-2.4, -5.4, -9.4, -12.4, -15.6]) sash(E, b - 0.4, b + 0.4, y, y + 1.2); }
  return [
    course([[a1 + 0.02, hang1], [over, hang1], [over, hang0], [a1 + 0.02, hang0]], clear, eave, 0.04, CREAM, 'siding'), slab(a1, hang0 - 0.03, over + 0.05, hang1 + 0.05, clear - 0.06, clear + 0.02, '#83796c'),
    ...nearOnly([on(S, a1 + 0.02, a1 + 0.12, clear, eave, 0.07, WHITE), on(S, over - 0.1, over + 0.03, clear, eave, 0.07, WHITE), ...K.pipe(E, -0.6, clear, 8.6, WHITE)]),
  ];
};
const creeper = (): RoofPart[] => {
  const flank = front(11.0, a1, b1), faces: readonly [Side['F'], number, number, number][] = [[mid.F, 1.55, 2.5, 5.2], [r.F, 0, 1.0, 8.3], [flank.F, 0, 1.12, 8.5]];
  return ([[24, 0.34, 0.05, ['#4b5a2e', '#55642f']], [26, 0.3, 0.1, ['#5d6b35', '#6f7a3c', '#7c7440']], [16, 0.24, 0.15, ['#6f7a3c', '#83863f', '#8a6b3a']]] as const).map(([density, size, out, colours]) => ({
    type: 'flecks', density, size, out, colours: [...colours], faces: faces.map(([F, s0, s1, top]) => ({ left: F.at(s0, 0), right: F.at(s1, 0), y0: 0.15, y1: top })),
  }));
};
const yard = (): RoofPart[] => [
  ...([[6.8, 8.2, 0.7, 1.3], [7.9, 8.1, 0.8, 1.7], [9.1, 8.2, 0.75, 1.5], [10.2, 8.1, 0.7, 1.2], [7.1, 6.8, 0.8, 1.9], [8.5, 6.7, 0.85, 2.1], [9.8, 6.7, 0.75, 1.6], [11.2, 7.6, 0.55, 0.8], [7.6, 5.3, 0.7, 1.4], [9.3, 5.3, 0.7, 1.3], [11.2, 4.4, 0.5, 0.7]] as const).flatMap(([a, b, w, h], i) => shrub(K, a, b, w, h, 11 + i, i % 3 === 1 ? ['#55632f', '#677238', '#44532a'] : undefined)),
  slab(12.05, 2.3, 12.25, 8.6, 0, 0.28, '#7c6f5e'),
];

export default {
  osm: NO_120.osm, name: '120 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: '#2b3138', surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(a1, -2.12), width: 0.8, height: 2.05, shape: 'rect' }],
  roofParts: [...brickwork(), ...roofs(), ...hung(), ...creeper(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
