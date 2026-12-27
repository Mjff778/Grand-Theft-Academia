import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, column, dentils, gabledRoof, key, TRIM } from './kit/baldwin-north-end.ts';
import { BAY_80, NO_80, PAIR_82 as T } from './kit/baldwin-north-end-plan.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, CONCRETE, disc, GLASS, LINING, nearOnly, painted, roundWindow, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const RED = '#6c3329', SEAM = '#532820', TILES = '#50565a', LINE = '#3a4043', SIDE = '#5a4940', GREEN = '#2f6650', BOARD = '#b7b6af', WOOD = '#7d6f5d', G = T.gable[1], P = T.porch[1], DECK = 3.86;
const h = halfHouse(NO_80, T.party, 1, { brick: RED, mortar: SEAM, frame: WHITE, sill: TRIM, surface: 'painted-brick', shade: '#33201d' }), { K, X, slab, H } = h, wall = h.frontOf(0, T.end[1], T.wall), bay = bayOf(h, BAY_80);

const front = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number): RoofPart[] => [...h.headed(S, p, q, 1.05, 2.82, { fill: '#9f9d95', plate: '#b0aea6', rail: 0.5, rise: 0.12, d: 0.04 }), key(S, (p + q) / 2, 3.0, 3.28, TRIM, 0.1)];
  const glazed = (d0: number, d1: number): RoofPart[] => [...K.door(wall, X(d0), X(d1), DECK + 0.08, 6.02, { frame: '#bfbeb7', leaf: '#b3b2ab', panes: [[0.16, 0.12, 0.84, 0.92]], knob: 'r' }), ...h.headed(wall, X(d0 + 0.08), X(d1 - 0.08), 5.86, 6.0, { fill: '#b9b8b0', plate: false, rail: 0, rise: 0.13, d: 0.08, sill: false }), ...nearOnly([4.6, 5.1].map((y) => h.on(wall, X(d0 + 0.15), X(d1 - 0.15), y, y + 0.03, 0.1, '#b3b2ab'))), key(wall, X((d0 + d1) / 2), 6.2, 6.58, TRIM)];
  return [
    ...lit(bay.mid, X(3.95), X(4.87)), ...lit(bay.near, ...about(bay.near, 0.18)), ...lit(bay.far, ...about(bay.far, 0.16)), ...glazed(2.93, 3.62), ...glazed(4.24, 5.12), key(wall, X(1.21), 6.22, 6.62, TRIM), ...roundWindow(wall.F, wall.s(X(4.05)), 7.58, 0.5, 0.74, WHITE, GLASS, { out: 0.05, bar: 0.075, k: 8 }), h.on(wall, X(3.75), X(4.35), 7.46, 7.58, 0.12, TRIM),
    K.course(bay.path, 0, 0.5, 0.05, '#5e5a54', 'rough-stone', '#45413c'), K.course(h.line([T.end[1], T.wall], [T.end[1], -6.2], [T.end[1], T.back]), 0, 6.45, 0.02, SIDE, 'brick', '#75655a'), ...K.pipe(wall, X(1.95), 3.9, 6.45, '#1f2021'), ...K.pipe(wall, X(6.4), 3.9, 6.5, WHITE, 0.2),
  ];
};
const roofs = (): RoofPart[] => {
  const S = T.roof, W = T.wing, gutter = '#b9b8b0', b = -6.7;
  return [
    ...gabledRoof(h, { S, end: T.end[1], G, b: T.wall, y0: 6.55, wall: [2.55, 5.55], over: 0.5, board: BOARD, deep: 0.34, tiles: TILES, line: LINE, gutter, free: { over: 0.15, b0: T.back, b1: T.wall, y0: 6.3, colour: SIDE, kind: 'brick', mortar: '#75655a' } }),
    H('#5a5f61', ...[b, -3.1].flatMap((v): P3[] => [[1.5, v, 6.9], [5.2, v, 6.9], [1.5, v, 9.2], [5.2, v, 9.2]])), slab(1.4, b - 0.12, 5.3, -2.9, 9.2, 9.34, '#3d4245'), ...h.wing({ ...W, end: W.end[1] }, T.back, S, TILES, LINE, gutter, TRIM), slab(W.end[1], T.back - 0.26, T.end[1], T.back, 6.26, 6.38, gutter),
    H('#5c5d5c', ...[T.tail.b - 0.1, W.b].flatMap((v, i): P3[] => [[0, v, 2.38], [4.5, v, 2.38], [0, v, 2.46 + i * 0.4], [4.5, v, 2.46 + i * 0.4]])),
  ];
};
const porch = (): RoofPart[] => {
  const e = P.b, b = 4.78, w = 6.46, F = h.frontOf(0, w, e + 0.01), at = [0.42, 2.23, 5.8] as const, f = P.floor, post = (d: number, v: number): RoofPart[] => [slab(d - 0.075, v - 0.075, d + 0.075, v + 0.075, DECK, 4.98, GREEN), slab(d - 0.1, v - 0.1, d + 0.1, v + 0.1, 4.98, 5.03, GREEN)];
  const rail = (p: readonly [number, number], q: readonly [number, number]): RoofPart[] => [...K.fence([[X(p[0]), p[1], DECK], [X(q[0]), q[1], DECK]], 0.95, '#b5b4ab', { pitch: 0.17, width: 0.055, thick: 0.03, foot: 0.12, rail: 0.05 }), H(GREEN, ...[p, q].flatMap(([d, v]): P3[] => [-0.05, 0.05].flatMap((t): P3[] => [[d + (p[0] === q[0] ? t : 0), v + (p[0] === q[0] ? 0 : t), DECK + 0.95], [d + (p[0] === q[0] ? t : 0), v + (p[0] === q[0] ? 0 : t), DECK + 1.01]])))];
  return [
    slab(-0.02, T.wall, w + 0.1, e + 0.1, 3.74, DECK, '#3a3d3e'), slab(0, T.wall, w, e, 3.6, 3.74, '#b3b1a8'), slab(0.05, e - 0.28, w - 0.05, e - 0.04, 3.36, 3.62, '#b7b5ac'), slab(w - 0.28, T.wall, w - 0.05, e - 0.2, 3.36, 3.62, '#b7b5ac'), slab(0.05, T.wall, w - 0.2, e - 0.2, 3.56, 3.6, LINING), ...dentils(F, X(0.05), X(w - 0.05), 3.5, 3.6, '#aaa89f', 0.13, -0.0),
    ...at.flatMap((d) => column(h, d, b, f, 3.37, 0.15, '#bcbbb4')), ...post(0.12, e - 0.1), ...post(3.2, e - 0.1), ...post(w - 0.12, e - 0.1), ...rail([0.2, e - 0.1], [3.12, e - 0.1]), ...rail([3.28, e - 0.1], [w - 0.2, e - 0.1]), ...rail([0.12, T.wall + 0.1], [0.12, e - 0.2]), ...rail([w - 0.12, T.wall + 0.1], [w - 0.12, e - 0.2]),
    slab(0, T.wall - 0.05, w - 0.1, 5.02, 0, f - 0.05, '#6b665d'), slab(0, T.wall - 0.05, w - 0.08, 5.05, f - 0.05, f, '#7f7b72'), slab(0.6, 5.0, 2.1, 5.45, 0, 0.13, CONCRETE), ...K.fence([[X(2.4), b, f], [X(5.62), b, f]], 0.95, WOOD, { pitch: 0.15, width: 0.045, thick: 0.03, rail: 0.07 }), ...K.fence([[X(w - 0.2), b, f], [X(w - 0.2), T.wall + 0.1, f]], 0.95, WOOD, { pitch: 0.15, width: 0.045, thick: 0.03, rail: 0.07 }),
    ...K.door(wall, X(0.72), X(1.74), f, 2.55, { frame: '#bdbcb5', leaf: '#b2b1aa', knob: 'r' }), ...h.headed(wall, X(0.84), X(1.62), 2.6, 2.92, { fill: '#b2b1aa', plate: '#bdbcb5', rail: 0, rise: 0.14, sill: false }), key(wall, X(1.23), 3.12, 3.34, TRIM, 0.12),
    ...nearOnly([...painted(wall.F, [disc(wall.s(X(1.62)), 1.25, 0.04, 6)], '#4a4a48', 0.1), h.on(wall, X(1.92), X(2.2), 1.5, 1.68, 0.13, '#b5b4ad'), h.on(wall, X(1.98), X(2.12), 2.1, 2.36, 0.12, '#a58a5c'), bar(wall.F, wall.s(X(2.05)) - 0.05, wall.s(X(2.05)) + 0.05, 2.36, 2.4, 0.14, '#2b2b2a')]), ...houseNumber(K.front(X(2.0), X(2.5), b + 0.155).F, 0.23, 1.7, 0.12, '80', '#2b2a29', 0.012, 0.2),
  ];
};
const rear = (): RoofPart[] => {
  const w = T.wing.end[1], N = h.backOf(0, w, T.wing.b), E = h.outside(w, T.wing.b, T.back), Q = h.backOf(0, 4.4, T.tail.b), q = { frame: WHITE, sill: TRIM };
  K.sash(N, X(0.8), X(1.7), 3.7, 5.1, q); K.sash(N, X(2.9), X(3.8), 3.7, 5.1, q); K.sash(E, -15.5, -14.6, 3.7, 5.1, q); K.sash(E, -12.0, -11.1, 1.1, 2.6, q); K.sash(E, -9.8, -8.9, 3.7, 5.1, q); K.sash(Q, X(0.6), X(1.6), 1.0, 1.9, { ...q, rail: 0 }); K.sash(h.backOf(1.5, 5.2, -6.7), X(2.0), X(4.6), 7.6, 8.8, { ...q, rail: 0, lights: 3, sill: false });
  return [...K.door(Q, X(3.0), X(3.9), 0.02, 2.05, { frame: WHITE, leaf: '#6c6a62' }), slab(2.9, T.tail.b - 0.8, 4.0, T.tail.b, 0, 0.08, CONCRETE)];
};
const yard = (): RoofPart[] => [
  K.paving(152.37, 5.4, 153.77, 9.35, '#8f8b82'), K.bed(157.47, 6.0), ...K.boards([154.0, 8.4], [157.9, 8.4], 1.0, '#8d7a5d', '#66573f'), ...K.boards([157.9, 8.4], [158.1, 5.1], 1.0, '#8d7a5d', '#66573f'), ...K.boards([154.0, 5.3], [154.0, 8.4], 1.0, '#8d7a5d', '#66573f'), ...dustbin(K, 155.0, 6.2, '#1f2224'), ...dustbin(K, 155.75, 6.2, '#26364a'), ...dustbin(K, 156.5, 6.2, '#26364a'), ...dustbin(K, 157.2, 6.2, '#2f5135'),
];

export default {
  osm: NO_80.osm, name: '80 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.23), T.wall), width: 0.95, height: 2.5, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
