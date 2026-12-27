import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, CONCRETE, disc, GLASS, houseKit, IRON, nearOnly, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_118, H118, NO_118 } from './kit/baldwin-north-plan.ts';

const PAINT = '#4b4a4a', TILES = '#50534f', LINE = '#383b38', K = houseKit(NO_118, { brick: PAINT, mortar: '#414246', frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#2c2d2f' });
const { front, back, west, east, side, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, eave, ridge, gable: G } = H118, wall = front(a0, a1, b1), mid = side(BAY_118[1]!, BAY_118[2]!), l = side(BAY_118[0]!, BAY_118[1]!), r = side(BAY_118[2]!, BAY_118[3]!), FLOOR = 0.6;

const hood = (S: Side, p: number, q: number, y: number, h = 0.36): RoofPart[] => { const s0 = S.s(p), s1 = S.s(q), c = (s0 + s1) / 2; return [S.F.solid([[s0, y], [s1, y], [s1 + 0.1, y + h * 0.75], [c + (s1 - s0) * 0.25, y + h], [c - (s1 - s0) * 0.25, y + h], [s0 - 0.1, y + h * 0.75]], -0.03, 0.08, WHITE)]; };
const face = (): RoofPart[] => {
  const at: Side = { F: mid.F, s: (x) => x }, L: Side = { F: l.F, s: (x) => x }, R: Side = { F: r.F, s: (x) => x };
  for (const [p, q] of [[16.42, 17.28], [17.76, 18.62], [20.38, 21.14]] as const) sash(wall, p, q, 4.4, 6.0, { rail: 0, lights: 2 });
  sash(at, 0.32, 1.18, 1.15, 2.92, { rail: 0 }); sash(L, 0.22, 0.72, 1.15, 2.88, { rail: 0 }); sash(R, 0.22, 0.72, 1.15, 2.88, { rail: 0 });
  sash(wall, 17.18, 17.82, 7.25, 8.1, { rail: 0.5 });
  const quoin = (S: Side, b: number, k: 1 | -1): RoofPart[] => range(9).map((i) => { const s = S.s(b), y = 0.45 + i * 0.68, w = i % 2 ? 0.26 : 0.36; return bar(S.F, Math.min(s, s + k * w), Math.max(s, s + k * w), y, y + 0.3, 0.035, WHITE); });
  return [
    ...hood(wall, 16.3, 17.4, 6.06, 0.4), ...hood(wall, 17.64, 18.74, 6.06, 0.4), ...hood(wall, 20.28, 21.24, 6.06, 0.34), ...hood(wall, 20.24, 21.28, 3.24, 0.4), ...hood(at, 0.2, 1.3, 2.96, 0.4), ...hood(L, 0.16, 0.8, 2.92, 0.34), ...hood(R, 0.14, 0.78, 2.92, 0.34),
    ...quoin(wall, a0, 1), ...quoin(wall, a1, -1), ...quoin(west(a0, b0, b1), b1, -1),
    ...bayRoof(), course([[a0, b1], [16.1, b1]], 0, 0.45, 0.03, '#46474a'), course([[19.0, b1], [a1, b1]], 0, 0.45, 0.03, '#46474a'), course([...BAY_118], 0, 0.45, 0.03, '#46474a'),
    ...K.door(wall, 20.36, 21.16, FLOOR, 3.2, { frame: WHITE, leaf: '#d3d2cc', light: 0.52, panes: [[0.16, 0.36, 0.84, 0.92]], knob: 'l' }), slab(20.05, b1 - 0.1, 21.4, 4.75, 0, FLOOR, CONCRETE), ...K.flight(20.05, 21.4, 4.75, FLOOR, 4, 0.3, CONCRETE),
    ...nearOnly([on(wall, 19.72, 20.08, 1.6, 1.85, 0.14, '#4f7a6d'), ...K.pipe(wall, 15.72, 0.2, 6.2, WHITE), ...K.pipe(wall, a1 - 0.08, 0.2, 6.2, WHITE)]),
  ];
};
const bayRoof = (): RoofPart[] => {
  const ring = (d: number, y: number): P3[] => [[16.1 - d, b1, y], [16.8 - d * 0.4, 4.62 + d, y], [18.3 + d * 0.4, 4.62 + d, y], [19.0 + d, b1, y]];
  const top: P3[] = [[16.72, b1, 4.22], [16.95, 4.12, 4.22], [18.15, 4.12, 4.22], [18.38, b1, 4.22]], low = ring(0.3, 3.58);
  return [hull(WHITE, ...ring(0.12, 3.36), ...ring(0.34, 3.5), ...ring(0.34, 3.58)), hull('#cfcfca', ...low, ...top), ...nearOnly([...range(9).flatMap((i) => { const s = 0.05 + i * 0.17; return s < mid.F.length ? [bar(mid.F, s, s + 0.03, 3.2, 3.36, 0.05, WHITE)] : []; })]), K.slates([[low[0]!, low[1]!, top[1]!, top[0]!], [low[1]!, low[2]!, top[2]!, top[1]!], [low[2]!, low[3]!, top[3]!, top[2]!]], 0.14, '#a9aaa5', { dir: 'ribs', width: 0.025 })];
};
const roofs = (): RoofPart[] => {
  const m = (G.y - G.foot) / G.half, b = b1 + 0.3, board = (k: 1 | -1): RoofPart[] => {
    const at = (t: number, d: number): P3 => [G.a + k * G.half * 1.06 * (1 - t), b, G.foot - 0.2 + (G.y - G.foot + 0.2) * t - d], thick = (q: readonly P3[]): RoofPart => hull(WHITE, ...q, ...q.map(([a, v, y]): P3 => [a, v - 0.06, y]));
    return [thick([at(0, 0), at(1, 0), at(1, 0.55), at(0, 0.42)]), ...nearOnly([thick([at(0, 0.3), at(0.1, 0.3), at(0.08, 0.95), at(0.02, 0.95)]), ...[0.2, 0.4, 0.6, 0.78].map((t) => { const c = at(t, 0.52); return hull(WHITE, ...[0, -0.06].flatMap((v) => disc(0, 0, 0.15, 9).map(([x, y]): P3 => [c[0] - k * 0.02 + x, c[1] + v, c[2] + y]))); }),
      ...[0.28, 0.48, 0.68].map((t) => { const c = at(t, 0.25); return hull('#8c8d8e', ...[0.004, -0.02].flatMap((v) => disc(0, 0, 0.055, 7).map(([x, y]): P3 => [c[0] + x, c[1] + v, c[2] + y]))); })])];
  };
  return [
    ...K.rows([a0, b1], [a1, b1], eave - 0.05, G.y - 0.12, 13, (y) => { const h = (G.y - y) / m; return [G.a - h, G.a + h]; }), ...board(1), ...board(-1), ...nearOnly([hull(WHITE, [G.a - 0.05, b, G.y - 1.15], [G.a + 0.05, b, G.y - 1.15], [G.a - 0.09, b, G.y], [G.a + 0.09, b, G.y], [G.a - 0.05, b - 0.07, G.y - 1.15], [G.a + 0.05, b - 0.07, G.y - 1.15], [G.a - 0.09, b - 0.07, G.y], [G.a + 0.09, b - 0.07, G.y])]),
    ...([-1, 1] as const).flatMap((k) => K.slope([[G.a + k * G.half * 1.08, b - 0.04, G.foot - 0.16], [G.a, b - 0.04, G.y + 0.03], [G.a, ridge.b, G.y - 0.15], [G.a + k * G.half * 1.08, ridge.b, G.foot - 0.16]], TILES, LINE, 0.1)),
    ...K.pitched('a', ridge.b, b1 + 0.3, b0 - 0.25, a0 - 0.22, a1 + 0.05, ridge.y, eave + 0.06, TILES, LINE, { thick: 0.16, pitch: 0.19 }), ...[[a0 - 0.2, G.a - G.half - 0.12], [G.a + G.half + 0.12, a1 + 0.04]].map(([p, q]) => K.gutter(p!, q!, b1 + 0.3, eave + 0.05, WHITE)), course([[G.a + G.half, b1], [a1, b1]], eave - 0.2, eave, 0.1, WHITE),
    ...K.rows([a0, b0], [a0, b1], eave - 0.05, ridge.y - 0.15, 10, (y) => { const f = (ridge.y - 0.12 - y) / (ridge.y - eave); return [ridge.b - f * (ridge.b - b0), ridge.b + f * (b1 - ridge.b)]; }), ...K.rows([a1, b1], [a1, b0], eave - 0.05, ridge.y - 0.15, 10, (y) => { const f = (ridge.y - 0.12 - y) / (ridge.y - eave); return [ridge.b - f * (ridge.b - b0), ridge.b + f * (b1 - ridge.b)]; }),
    ...K.stack(15.5, -1.1, 0.5, 0.5, 8.6, 10.05, '#7d5243', '#9c8577', '#6d4a3e', 0),
  ];
};
const rear = (): RoofPart[] => {
  const n = -17.12, N = back(17.0, a1, n), W = west(17.0, n, b0), E = east(a1, n, b0), low = west(a0, b0, b1);
  sash(N, 18.0, 18.9, 3.7, 5.1); sash(N, 19.9, 20.8, 3.7, 5.1); sash(N, 17.6, 18.8, 1.0, 2.4); for (const b of [-9, -12, -15]) { sash(W, b - 0.4, b + 0.4, 3.7, 5.0); sash(W, b - 0.4, b + 0.4, 1.0, 2.4); } sash(E, -10.4, -9.6, 3.7, 5.0); sash(low, -1.6, -0.9, 4.4, 5.8);
  return [
    slab(16.9, n - 0.1, a1 + 0.02, b0 - 0.05, 5.96, 6.12, '#5b5d5e'), course([[a1, b0], [a1, n], [17.0, n], [17.0, b0]], 5.86, 6.1, 0.09, WHITE), ...K.door(N, 19.7, 20.6, 0.02, 2.1, { frame: WHITE, leaf: '#6d6f70' }), ...nearOnly([on(low, 1.2, 1.5, 1.4, 1.9, 0.16, '#a7a9a8'), slab(19.0, -11.6, 19.7, -10.9, 6.1, 6.6, '#9fa2a2')]),
  ];
};
const yard = (): RoofPart[] => [
  K.bed(16.2, 7.6), K.paving(20.0, 5.4, 21.35, 9.35, '#8f8a80'), ...K.fence([[15.2, 4.3, 0.12], [15.2, 9.1, 0.12], [19.9, 9.1, 0.12]], 1.05, IRON, { pitch: 0.13, width: 0.02 }), slab(15.12, 4.3, 15.3, 9.18, 0, 0.16, '#77695a'), slab(15.12, 9.02, 19.95, 9.18, 0, 0.16, '#77695a'),
  ...shrub(K, 19.2, 5.6, 0.6, 0.9, 31), ...shrub(K, 17.0, 5.7, 0.4, 0.45, 32), ...shrub(K, 16.0, 7.4, 0.5, 0.6, 33),
];

export default {
  osm: NO_118.osm, name: '118 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#414246',
  doors: [{ wall: K.ab(20.76, b1), width: 0.65, height: 2.7, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
