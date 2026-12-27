import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_114, H114, NO_114 } from './kit/baldwin-north-plan.ts';

const PAINT = '#86392f', TILES = '#85715b', LINE = '#67563f', K = houseKit(NO_114, { brick: PAINT, mortar: '#6f2d25', frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#4c211c' });
const { front, back, east, west, side, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, eave, ridge, gable: G } = H114, wall = front(a0, a1, b1), mid = side(BAY_114[1]!, BAY_114[2]!), l = side(BAY_114[0]!, BAY_114[1]!), r = side(BAY_114[2]!, BAY_114[3]!), FLOOR = 0.75;

const face = (): RoofPart[] => {
  const free = (S: Side): Side => ({ F: S.F, s: (x) => x }), white = { lintel: WHITE } as const, N = mid.F.length;
  sash(wall, 26.92, 27.75, 4.9, 6.5, white);
  for (const [y0, y1] of [[4.95, 6.62], [1.65, 3.42]] as const) { sash(free(mid), 0.24, N - 0.24, y0, y1, white); sash(free(l), 0.28, 0.82, y0, y1, white); sash(free(r), 0.2, 0.74, y0, y1, white); }
  sash(free(mid), 0.3, N - 0.3, 0.12, 0.55, { rail: 0, sill: false });
  return [
    course([[a0, b1], ...BAY_114, [a1, b1]], 0.62, 0.72, 0.05, '#7a3329'), course([[a0, b1], ...BAY_114, [a1, b1]], 3.95, 4.05, 0.04, '#7a3329'),
    ...nearOnly(range(9).map((i) => mid.F.solid([[0.22 + i * 0.105, 4.35], [0.27 + i * 0.105, 4.35], [0.27 + i * 0.105, 4.52], [0.22 + i * 0.105, 4.52]], 0, 0.05, '#7a3329'))),
    ...K.door(wall, 27.0, 27.8, FLOOR, 3.02, { frame: '#a9a69d', leaf: '#8a6238', panes: [[0.14, 0.5, 0.86, 0.94]], knob: 'l' }), ...nearOnly([on(wall, 26.62, 26.8, 1.9, 2.1, 0.12, IRON)]),
  ];
};
const porch = (): RoofPart[] => {
  const p = a0 + 0.02, q = 28.85, b = 5.95, y = 3.72, top = 4.62, roof: P3[] = [[p, b1, top], [27.95, b1, top], [q, b, y], [p, b, y]], post = 28.15;
  return [
    hull(TILES, ...roof, ...roof.map(([a, v, h]): P3 => [a, v, h - 0.1])), K.slates([roof], 0.19, LINE), slab(p, b1, 28.1, b - 0.04, y - 0.12, y - 0.04, '#d3d1ca'), K.gutter(p, q, b, y, WHITE), hull('#8a6a58', [p + 0.02, b1, y - 0.05], [p + 0.02, b - 0.02, y - 0.05], [p + 0.02, b1, top - 0.06], [p + 0.08, b1, y - 0.05], [p + 0.08, b - 0.02, y - 0.05], [p + 0.08, b1, top - 0.06]),
    ...[-0.12, 0.12].map((d) => slab(post + d - 0.015, b - 0.35, post + d + 0.015, b - 0.32, FLOOR, y - 0.06, IRON)), ...nearOnly(range(9).map((i) => hull(IRON, [post - 0.12, b - 0.35, 0.85 + i * 0.3], [post + 0.12, b - 0.35, 1.05 + i * 0.3], [post - 0.12, b - 0.33, 0.85 + i * 0.3], [post + 0.12, b - 0.33, 1.05 + i * 0.3], [post - 0.12, b - 0.35, 0.88 + i * 0.3], [post + 0.12, b - 0.33, 1.08 + i * 0.3]))),
    slab(a0 + 0.05, b1 - 0.1, 28.12, b1 + 1.1, 0, FLOOR, CONCRETE), ...K.flight(26.7, 28.05, b1 + 1.1, FLOOR, 5, 0.29, CONCRETE), ...[26.65, 28.08].flatMap((a) => K.fence([[a, b1 + 1.05, FLOOR], [a, b1 + 2.2, 0.16]], 0.85, IRON, { pitch: 0.14, width: 0.018, thick: 0.015 })), ...K.pipe(front(a0, a1, b1), a0 + 0.12, 0.3, 6.8, WHITE, 0.3), ...K.pipe(wall, a1 - 0.25, 0.3, 6.8, WHITE, 0.3),
  ];
};
const roofs = (): RoofPart[] => {
  const b = 5.42, reach = 5.95, S = front(28.0, 31.2, b), w = { a0: a0, a1: 30.4, n: -14.56, eave: 6.3, ridge: 7.25 }, c = (w.a0 + w.a1) / 2;
  return [
    hull('#8d3c33', ...[b, b - 0.3].flatMap((v): P3[] => [[G.a - 1.45, v, eave - 0.02], [G.a + 1.45, v, eave - 0.02], [G.a - 1.35, v, G.foot + 0.22], [G.a + 1.35, v, G.foot + 0.22], [G.a, v, G.y - 0.2]])), ...nearOnly(range(5).map((i) => on(S, G.a - 1.35 + i * 0.27, G.a + 1.35 - i * 0.27, G.foot + 0.12 + i * 0.18, G.foot + 0.135 + i * 0.18, 0.02, '#6a2a23'))),
    ...([-1, 1] as const).flatMap((k) => [...K.slope([[G.a + k * G.half, reach, G.foot], [G.a, reach, G.y], [G.a, ridge.b + 0.4, G.y], [G.a + k * G.half, ridge.b + 0.4, G.foot]], TILES, LINE, 0.12), hull(WHITE, ...[reach, b1 + 0.1].flatMap((v): P3[] => [[G.a + k * G.half, v, G.foot - 0.12], [G.a + k * (G.half - 0.62), v, G.foot - 0.2], [G.a + k * (G.half - 0.62), v, G.foot + 0.2], [G.a + k * G.half, v, G.foot - 0.02]]))]), ...K.barge(G.a - G.half, G.a + G.half, G.foot - 0.02, [G.a, G.y], reach + 0.03, WHITE, 0.2),
    ...K.pitched('a', ridge.b, b1 + 0.35, b0 - 0.25, a0 - 0.02, a1 + 0.1, ridge.y, eave + 0.08, TILES, LINE, { thick: 0.16, pitch: 0.19 }), K.gutter(a0, G.a - G.half, b1 + 0.35, eave + 0.06, WHITE), slab(a0, b1, G.a - G.half + 0.1, b1 + 0.33, eave - 0.1, eave - 0.02, WHITE),
    ...([[[a0, b0], [a0, b1]], [[a1, b1], [a1, b0]]] as const).flatMap(([p, q]) => K.rows(p, q, eave - 0.05, ridge.y - 0.15, 9, (y) => { const f = (ridge.y - 0.12 - y) / (ridge.y - eave); return [ridge.b - f * (ridge.b - b0), ridge.b + f * (b1 - ridge.b)]; }, { colour: '#7e4334', kind: 'brick', mortar: '#9a7a6b' })),
    ...K.pitched('b', c, w.a0 - 0.05, w.a1 + 0.2, w.n - 0.2, b0 + 0.3, w.ridge, w.eave + 0.04, '#6c584a', '#54443a', { thick: 0.14, pitch: 0.19 }), hull('#7e4334', ...[w.n, w.n + 0.15].flatMap((v): P3[] => [[w.a0, v, w.eave - 0.1], [w.a1, v, w.eave - 0.1], [c, v, w.ridge - 0.16]])), ...K.stack(31.3, -1.4, 0.5, 0.5, 8.6, 10.1, '#7e4334', '#9a7a6b', '#6d4a3e', 0),
  ];
};
const rear = (): RoofPart[] => {
  const n = -14.56, N = back(a0, 30.4, n), E = east(30.4, n, b0), W = west(a0, n, b0);
  sash(N, 27.2, 28.1, 3.8, 5.3); sash(N, 28.9, 29.8, 3.8, 5.3); sash(N, 27.0, 28.2, 1.0, 2.4); sash(E, -9.4, -8.6, 3.8, 5.2); sash(E, -12.4, -11.6, 1.1, 2.5); sash(W, -12.4, -11.6, 3.8, 5.2); sash(back(30.4, a1, b0), 30.9, 31.6, 4.4, 5.8);
  return K.door(N, 29.1, 30.0, 0.02, 2.1, { frame: WHITE, leaf: '#6b5a4c' });
};
const yard = (): RoofPart[] => [
  K.bed(30.8, 8.1), K.paving(26.75, 6.7, 28.0, 9.35, '#98948b'), ...K.fence([[28.25, 9.1, 0], [32.2, 9.1, 0]], 0.95, '#3f6f5c', { pitch: 0.09, width: 0.008, thick: 0.02 }), ...nearOnly(range(4).map((i) => slab(28.22 + i * 1.31, 9.07, 28.28 + i * 1.31, 9.13, 0, 1.02, '#3f6f5c'))),
  ...([[29.3, 8.3, 0.7, 0.9], [30.8, 8.2, 0.75, 1.0], [31.4, 6.9, 0.55, 0.7], [30.0, 6.8, 0.5, 0.6]] as const).flatMap(([a, b, w, h], i) => shrub(K, a, b, w, h, 51 + i, ['#5d6b35', '#76803f', '#4b5a2e'])),
];

export default {
  osm: NO_114.osm, name: '114 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#6f2d25',
  wallColours: [{ parts: [K.ab(28.4, -10)], colour: '#7e4334' }],
  doors: [{ wall: K.ab(27.4, b1), width: 0.65, height: 2.9, shape: 'rect' }],
  roofParts: [...face(), ...porch(), ...roofs(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
