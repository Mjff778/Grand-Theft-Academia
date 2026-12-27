import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { archOutline } from './kit/stonework.ts';
import { bar, CONCRETE, disc, GLASS, houseKit, IRON, nearOnly, range, ringStones, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_124 as BAY, H124, NO_124, type AB } from './kit/baldwin-north-plan.ts';

const BRICK = '#7a4535', MORTAR = '#a89284', STONE = '#c6c0ab', CREAM = '#cdc8b4', TILES = '#474c50', LINE = '#34383b', SIDING = '#8f8a7b', BOARD = '#c8c6bb';
const K = houseKit(NO_124, { brick: BRICK, mortar: MORTAR, frame: CREAM, sill: '#bdb7a3' }), { front, back, east, side, on, sash, hull, slab, course } = K;
const { a0, a1, b0, b1, eave, ridge, back: tail, gable: G } = H124, wall = front(a0, a1, b1), FLOOR = 0.62, mid = side(BAY[1]!, BAY[2]!), l = side(BAY[0]!, BAY[1]!), r = side(BAY[2]!, BAY[3]!);
const LINE_OF_BAY: readonly AB[] = [...BAY], grow = (d: number, y: number): P3[] => [[-5.7 - d, b1 - 0.1, y], [-5.7 - d, b1, y], [-5.1 - d * 0.6, 3.2 + d, y], [-3.55 + d * 0.6, 3.2 + d, y], [-2.95 + d, b1, y], [-2.95 + d, b1 - 0.1, y]];

const bay = (): RoofPart[] => {
  const faces: readonly [Side, number, number][] = [[mid, 0.2, 1.35], [l, 0.3, 1.0], [r, 0.25, 0.95]];
  for (const [y0, y1] of [[1.45, 3.42], [4.88, 6.62]] as const) for (const [S, s0, s1] of faces) sash({ F: S.F, s: (x) => x }, s0, s1, y0, y1, { sill: false, rail: 0.27 });
  const post = ([S, s0, s1]: (typeof faces)[number], y0: number, y1: number): RoofPart[] => [[0.02, s0 - 0.06], [s1 + 0.06, S.F.length - 0.02]].flatMap(([p, q]) => [bar(S.F, p!, q!, y0, y1, 0.08, CREAM), bar(S.F, p! - 0.02, q! + 0.02, y1 - 0.16, y1, 0.12, STONE), bar(S.F, p! - 0.02, q! + 0.02, y0, y0 + 0.14, 0.12, STONE)]);
  return [
    course(LINE_OF_BAY, 1.32, 7.0, 0.03, STONE), course(LINE_OF_BAY, 1.2, 1.42, 0.16, CREAM), course(LINE_OF_BAY, 3.44, 3.62, 0.12, CREAM), course(LINE_OF_BAY, 4.62, 4.84, 0.18, CREAM), ...nearOnly([course(LINE_OF_BAY, 4.5, 4.62, 0.1, STONE), course(LINE_OF_BAY, 6.64, 6.72, 0.09, STONE)]),
    ...nearOnly(faces.flatMap((f) => [...post(f, 1.42, 3.44), ...post(f, 4.84, 6.64)])),
    ...nearOnly(faces.flatMap(([S, s0, s1]) => [bar(S.F, s0 - 0.05, s1 + 0.05, 3.78, 4.4, 0.055, CREAM), bar(S.F, s0 + 0.03, s1 - 0.03, 3.86, 4.32, 0.065, STONE), ...range(S === mid ? 5 : 2).map((i) => { const n = S === mid ? 5 : 2; return S.F.solid(disc(s0 + ((i + 0.5) * (s1 - s0)) / n, 4.09, 0.1, 7), 0.05, 0.1, CREAM); })])),
    bar(mid.F, 0.25, 1.25, 0.12, 0.5, 0.02, GLASS), ...nearOnly([bar(mid.F, 0.15, 1.35, 0.5, 0.66, 0.05, '#a28b6d')]),
  ];
};
const attic = (): RoofPart[] => {
  const p = -5.78, q = -2.88, b = 3.38, y0 = 7.28, sill = 7.92, top = 9.12, S = front(p, q, b), peak = 11.45, half = 1.66, foot = 9.05, m = (peak - foot) / half, o = 0.4;
  sash(S, -5.62, -4.98, sill, top, { rail: 0.5, sill: false }); sash(S, -4.78, -3.86, sill, top, { rail: 0.5, lights: 2, sill: false }); sash(S, -3.66, -3.02, sill, top, { rail: 0.5, sill: false });
  const inside = -1.2, cheek = (k: 0 | 1): RoofPart => course(k ? [[q, b], [q, 0.4]] : [[p, 0.4], [p, b]], y0, 9.2, 0.02, BOARD, 'siding');
  return [
    hull(BOARD, ...[b - 0.02, 0.4].flatMap((v): P3[] => [[p, v, y0], [q, v, y0], [p, v, 9.4], [q, v, 9.4]])), course([[p, b], [q, b]], y0, sill - 0.06, 0.02, BOARD, 'siding'), cheek(0), cheek(1),
    hull(CREAM, ...grow(0.1, 6.98), ...grow(0.32, 7.16)), hull(CREAM, ...[7.14, 7.34].flatMap((y): P3[] => [[p - 0.12, 2.0, y], [q + 0.12, 2.0, y], [q + 0.12, b + 0.2, y], [p - 0.12, b + 0.2, y]])),
    on(S, p, q, sill - 0.1, sill, 0.1, CREAM), on(S, p, q, top, top + 0.16, 0.08, CREAM), ...nearOnly([-5.72, -4.88, -3.76, -2.94].map((a) => on(S, a - 0.05, a + 0.05, sill, top, 0.07, CREAM))),
    hull('#c9c8c2', ...[b + 0.02, b - 0.2].flatMap((v): P3[] => [[G.a - half + 0.12, v, foot + 0.2], [G.a + half - 0.12, v, foot + 0.2], [G.a, v, peak - 0.12]])), ...nearOnly(range(7).map((i) => { const x = (i - 3) * 0.36, h = peak - 0.2 - m * Math.abs(x) - 0.12; return on(S, G.a + x - 0.012, G.a + x + 0.012, foot + 0.3, Math.max(foot + 0.35, h), 0.03, '#a4a39c'); })),
    on(S, G.a - half + 0.05, G.a + half - 0.05, foot + 0.12, foot + 0.3, 0.12, CREAM), hull(CREAM, ...[b + o, b].flatMap((v): P3[] => [[G.a - 0.08, v, peak - 0.75], [G.a + 0.08, v, peak - 0.75], [G.a - 0.08, v, peak - 0.1], [G.a + 0.08, v, peak - 0.1]])),
    ...([-1, 1] as const).flatMap((k) => K.slope([[G.a + k * (half + 0.12), b + o, foot - 0.17], [G.a, b + o, peak], [G.a, inside, peak], [G.a + k * (half + 0.12), inside, foot - 0.17]], TILES, LINE, 0.14)), ...K.barge(G.a - half - 0.14, G.a + half + 0.14, foot - 0.2, [G.a, peak + 0.01], b + o + 0.03, CREAM, 0.26, 0.06),
  ];
};
const entrance = (): RoofPart[] => {
  const F = wall.F, c = wall.s(-7.32), w = 1.3, spring = 2.86, rise = 0.68, y = 4.12, h0 = a0 + 0.08, h1 = -5.75, out = 3.35, arch = archOutline(c, FLOOR, w, spring, rise, 8), t = 0.04;
  sash(wall, -7.72, -6.92, 4.25, 6.55, { sill: false, rail: 0.28 });
  return [
    { ...F.solid(arch, -0.05, t, CREAM), glass: GLASS, bands: [{ from: F.at3(c, t, spring - 0.02), to: F.at3(c, t, spring + rise), width: w - 0.24 }] }, bar(F, c - w / 2, c + w / 2, spring - 0.12, spring - 0.02, 0.09, CREAM),
    bar(F, c - 0.16, c + 0.54, FLOOR + 0.02, spring - 0.12, 0.07, '#9b5f31'), ...nearOnly([...([[-0.06, 1.75, 0.12, 2.55], [0.26, 1.75, 0.44, 2.55]] as const).map(([p, v0, q, v1]) => bar(F, c + p, c + q, v0, v1, 0.08, '#4b2f1c')), bar(F, c - 0.06, c + 0.44, 0.85, 1.45, 0.085, '#87502a'), bar(F, c + 0.02, c + 0.36, 1.55, 1.62, 0.1, '#c5b98f'), bar(F, c - 0.52, c - 0.26, 1.5, 2.6, 0.06, GLASS),
      ...ringStones(F, c, w + 0.04, spring, '#6b3b2d', { deep: 0.32, out: 0.05, k: 12, rise, t0: 0 }), F.solid(disc(c + 0.46, 1.65, 0.035, 6), 0.07, 0.14, '#b7b3a8'), bar(F, c + 0.95, c + 1.07, 2.35, 2.62, 0.16, '#c7c5bd')]),
    slab(-8.3, b1 - 0.1, -5.75, 3.75, 0, FLOOR, CONCRETE), ...K.flight(-8.38, -5.75, 3.75, FLOOR, 4, 0.32, CONCRETE),
    ...K.fence([[-5.8, 3.75, FLOOR], [-5.8, 4.65, 0.2]], 0.9, IRON, { pitch: 0.4, width: 0.02 }), ...K.fence([[-8.28, 2.2, FLOOR], [-8.28, 3.75, FLOOR]], 0.9, IRON, { pitch: 0.4, width: 0.02 }),
    slab(h0 - 0.05, b1, h1 + 0.05, out, y - 0.2, y, IRON), ...[h0 + 0.05, h1 - 0.05].map((a) => slab(a - 0.04, out - 0.1, a + 0.04, out - 0.02, 0, y - 0.18, IRON)), ...K.fence([[h0, b1 + 0.05, y], [h0, out - 0.05, y], [h1, out - 0.05, y], [h1, b1 + 0.9, y]], 1.0, IRON, { pitch: 0.11, width: 0.02 }),
    slab(h0 + 0.04, out - 0.075, h1 - 0.04, out - 0.055, y + 0.08, y + 0.92, '#6c5c4b'),
    ...nearOnly(range(8).map((i) => { const u = (i * Math.PI) / 4, v = ((i + 1) * Math.PI) / 4, P: AB = [-7.25, 2.85]; return hull(i % 2 ? '#2f5c9e' : '#3a69ad', [P[0], P[1], 6.32], [P[0] + 0.95 * Math.cos(u), P[1] + 0.62 * Math.sin(u), 5.98], [P[0] + 0.95 * Math.cos(v), P[1] + 0.62 * Math.sin(v), 5.98], [P[0], P[1], 6.24]); })), slab(-7.27, 2.83, -7.23, 2.87, y, 6.25, '#b9b7b0'),
  ];
};
const roofs = (): RoofPart[] => {
  const d = { a: -7.28, w: 0.56, b: 1.85, y0: 7.7, y1: 9.42, peak: 10.25, half: 0.95 }, D = front(d.a - d.w, d.a + d.w, d.b), yb = tail - 0.02, foot = b1 + 0.32;
  sash(D, d.a - 0.34, d.a + 0.34, 8.2, 9.22, { sill: false });
  const small = (c: number): RoofPart[] => { const S = back(c - 0.5, c + 0.5, -5.3); sash(S, c - 0.3, c + 0.3, 9.35, 10.2, { sill: false }); return [hull('#8f9296', ...[-5.3, -3.2].flatMap((v): P3[] => [[c - 0.5, v, 9.2], [c + 0.5, v, 9.2], [c - 0.5, v, 10.3], [c + 0.5, v, 10.3]])), hull(TILES, ...[-5.5, -2.6].flatMap((v): P3[] => [[c - 0.66, v, 10.26], [c + 0.66, v, 10.26], [c, v, 10.8]]))]; };
  const main: P3[][] = [[[a0, foot, eave + 0.02], [a1 + 0.25, foot, eave + 0.02], [a1 + 0.25, ridge.b, ridge.y], [a0, ridge.b, ridge.y]], [[a0, b0 - 0.25, yb], [a1 + 0.25, b0 - 0.25, yb], [a1 + 0.25, ridge.b, ridge.y], [a0, ridge.b, ridge.y]]], E = east(a1, b0, b1);
  sash(E, -0.6, 0.2, 4.6, 6.1); sash(E, -4.2, -3.4, 4.6, 6.1); sash(E, 0.0, 0.8, 1.3, 2.9);
  return [
    ...main.flatMap((q) => K.slope(q, TILES, LINE, 0.18)), course([[a0, b1], [-5.75, b1]], eave - 0.32, eave - 0.02, 0.24, CREAM), course([[-2.9, b1], [a1, b1]], eave - 0.32, eave - 0.02, 0.24, CREAM), K.gutter(a0, -5.8, foot, eave, CREAM), K.gutter(-2.85, a1 + 0.2, foot, eave, CREAM),
    ...K.rows([a1, b1], [a1, b0], 0.3, eave, 1, () => [b1 - 0.6, b0], { out: 0.06, colour: SIDING, kind: 'siding', depth: 0.15 }), ...K.rows([a1, b1], [a1, b0], eave, ridge.y - 0.2, 12, (y) => [b1 - ((y - eave) / (ridge.y - eave)) * (b1 - ridge.b), y < tail ? b0 : b0 + ((y - tail) / (ridge.y - tail)) * (ridge.b - b0)], { out: 0.06, colour: SIDING, kind: 'siding' }),
    ...K.rows([a0, b0], [a0, b1], eave, ridge.y - 0.2, 12, (y) => [y < tail ? b0 : b0 + ((y - tail) / (ridge.y - tail)) * (ridge.b - b0), b1 - ((y - eave) / (ridge.y - eave)) * (b1 - ridge.b)]),
    hull(CREAM, ...[a1 + 0.24, a1 + 0.29].flatMap((a): P3[] => [[a, foot, eave + 0.02], [a, foot, eave - 0.24], [a, ridge.b, ridge.y], [a, ridge.b, ridge.y - 0.3]])),
    hull('#4a5450', ...[d.b, 0.0].flatMap((v): P3[] => [[d.a - d.w, v, d.y0], [d.a + d.w, v, d.y0], [d.a - d.w, v, d.y1], [d.a + d.w, v, d.y1]])), hull('#4a5450', ...[d.b, d.b - 0.1].flatMap((v): P3[] => [[d.a - d.w, v, d.y1], [d.a + d.w, v, d.y1], [d.a, v, d.peak - 0.15]])), K.slates([[[d.a - d.w, d.b, d.y0], [d.a + d.w, d.b, d.y0], [d.a + d.w, d.b, d.y1], [d.a - d.w, d.b, d.y1]]], 0.17, '#343c39'),
    ...([-1, 1] as const).flatMap((k) => K.slope([[d.a + k * d.half, d.b + 0.35, d.y1 - 0.02], [d.a, d.b + 0.35, d.peak], [d.a, -0.9, d.peak], [d.a + k * d.half, -0.9, d.y1 - 0.02]], TILES, LINE, 0.1)), ...K.barge(d.a - d.half, d.a + d.half, d.y1 - 0.04, [d.a, d.peak + 0.01], d.b + 0.38, CREAM, 0.16),
    ...K.stack(-2.5, -0.6, 0.62, 0.62, 9.6, 11.2, '#8a5442', MORTAR, '#8a5442', 0), slab(-2.86, -0.96, -2.14, -0.24, 11.2, 11.75, '#c9c8c2'), ...nearOnly([slab(-2.62, -0.72, -2.38, -0.48, 11.75, 12.2, '#b3b2ac')]),
    ...small(-6.6), ...small(-4.1), ...K.pipe(wall, -2.3, 0.4, 7.0, CREAM, 0.2),
  ];
};
const rear = (): RoofPart[] => {
  const p = -8.9, q = -4.1, m = -14.2, n = -17.8, S = back(p, q, m), T = back(p, q, n), ring: AB[] = [[q, b0], [q, m], [p, m], [p, b0]];
  sash(S, -8.0, -7.1, 5.0, 6.4); sash(S, -5.8, -4.9, 5.0, 6.4); sash(T, -8.2, -7.3, 1.2, 2.8); sash(T, -5.6, -4.7, 1.2, 2.8); sash(back(q, a1, b0), -3.4, -2.5, 4.6, 6.2); sash(back(q, a1, b0), -3.4, -2.5, 1.2, 2.8);
  return [
    course(ring, 7.05, 7.95, 0, '#7b6a5f', undefined, undefined, { depth: 0.2 }), course(ring, 7.95, 8.03, 0.04, '#d3d1c9', undefined, undefined, { depth: 0.3 }), slab(p + 0.1, m + 0.1, q - 0.1, b0, 7.0, 7.14, '#6b645c'),
    slab(p - 0.04, n - 0.04, q + 0.04, m, 4.56, 4.7, '#6f665b'), ...K.fence([[q - 0.05, m - 0.05, 4.7], [q - 0.05, n + 0.05, 4.7], [p + 0.05, n + 0.05, 4.7], [p + 0.05, m - 0.05, 4.7]], 1.0, '#7d6a55', { pitch: 0.14, width: 0.05 }),
    hull('#4fa58f', [-8.4, -14.6, 6.75], [-5.2, -14.6, 6.75], [-5.2, -17.0, 6.35], [-8.4, -17.0, 6.35], [-8.4, -14.6, 6.7], [-5.2, -14.6, 6.7], [-5.2, -17.0, 6.3], [-8.4, -17.0, 6.3]), ...([[-8.35, -16.95], [-5.25, -16.95]] as const).map(([a, b]) => slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, 4.7, 6.33, '#8d9291')),
    ...K.door(T, -6.9, -6.0, 0.02, 2.1, { frame: CREAM, leaf: '#6b5647' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(-8.3, 4.9, -2.9, 8.6, '#8b8175'), ...K.fence([[-7.1, 9.1, 0], [-1.7, 9.1, 0]], 1.0, IRON, { pitch: 0.13, width: 0.02 }), ...nearOnly([slab(-7.12, 9.06, -7.02, 9.16, 0, 1.15, IRON), slab(-8.4, 9.06, -8.3, 9.16, 0, 1.15, IRON)])];

export default {
  osm: NO_124.osm, name: '124 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: CREAM, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(-7.13, b1), width: 0.68, height: 2.7, shape: 'rect' }],
  roofParts: [...bay(), ...attic(), ...entrance(), ...roofs(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
