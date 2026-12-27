import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, dentils, flat, gabledRoof, stepped, tall, TRIM, wing } from './kit/baldwin-north-end.ts';
import { BAY_74, NO_74, PAIR_74 as T } from './kit/baldwin-north-end-plan.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, disc, GLASS, nearOnly, painted, range, WHITE, type Pt } from './kit/baldwin-north-pieces.ts';
import { stubPorch } from './kit/baldwin-north-stubs.ts';
import { houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const SALMON = '#a4735b', SEAM = '#855d4b', PALE = '#ab8672', TILES = '#5e514c', LINE = '#463b37', SIDE = '#5a4a41', G = T.gable[0], f = T.porch.floor[0];
const h = halfHouse(NO_74, T.party, -1, { brick: SALMON, mortar: SEAM, frame: WHITE, sill: TRIM, surface: 'painted-brick', shade: '#4b342a' }), { K, X } = h, wall = h.frontOf(0, T.end[0], T.wall), bay = bayOf(h, BAY_74);

const front = (): RoofPart[] => {
  const lit = (S: typeof wall, p: number, q: number): RoofPart[] => [...tall(h, S, p, q, 1.14, 3.36, { transom: 2.86, rail: 2.05, frame: WHITE, plate: WHITE, sill: TRIM }), ...nearOnly([h.on(S, p, q, 0.62, 1.0, 0.03, '#b4b3ab')])], v = T.wall + 0.42, top = h.frontOf(G.d - 1, G.d + 1, v + 0.06), c = top.s(X(G.d)), m = (G.y - G.foot) / G.half, w = (G.y - 9.3) / m;
  K.sash(wall, X(3.66), X(3.2), 7.9, 8.64, { frame: WHITE, sill: TRIM });
  return [
    ...lit(bay.mid, X(3.86), X(2.9)), ...lit(bay.near, ...about(bay.near, 0.19)), ...lit(bay.far, ...about(bay.far, 0.19)), ...[[3.92, 3.02], [1.24, 0.42]].flatMap(([p, q]) => tall(h, wall, X(p!), X(q!), 4.42, 6.56, { transom: 6.02, rail: 5.2, frame: WHITE, plate: WHITE, sill: TRIM, stained: true })), ...stepped(wall, X(3.92), X(3.02), 6.66, PALE),
    h.on(wall, X(3.78), X(3.08), 7.82, 9.0, 0.02, WHITE), ...dentils(wall, X(4.6), X(2.3), 7.44, 7.64, PALE), top.F.solid([[c - w, 9.3], [c + w, 9.3], [c, G.y - 0.02]] as Pt[], -0.07, -0.015, TRIM),
    K.course(h.line([T.end[0], T.wall], [T.end[0], T.side]), 0, 6.7, 0.02, SIDE, 'brick', '#75655a'), K.course(bay.path, 0, 0.45, 0.05, '#8d6654', 'painted-brick', '#735041'), ...K.pipe(wall, X(5.34), 4.2, 6.55, WHITE, 0.2), ...K.pipe(wall, X(1.95), 4.2, 6.55, WHITE, 0.2),
  ];
};
const door = (): RoofPart[] => {
  const F = wall.F, c = wall.s(X(0.59)), fan: Pt[] = [...range(7).map((i): Pt => [c + 0.27 * Math.cos((i * Math.PI) / 6), 2.62 + 0.24 * Math.sin((i * Math.PI) / 6)])];
  return [
    ...K.door(wall, X(1.05), X(0.13), f, 3.22, { frame: '#bdbcb5', leaf: '#b3b2ab', knob: 'l' }), ...nearOnly([...painted(F, [fan], GLASS, 0.1), ...painted(F, [disc(c, 2.63, 0.07, 6)], '#b3b2ab', 0.105), ...[-0.2, 0.2].flatMap((u) => [[1.0, 1.7], [1.85, 2.4]].map(([y0, y1]) => bar(F, c + u - 0.13, c + u + 0.13, y0!, y1!, 0.092, '#a9a8a0'))), h.on(wall, X(1.52), X(1.24), 2.02, 2.24, 0.06, '#3a3634')]),
    ...houseNumber(F, wall.s(X(1.38)), 2.07, 0.12, '74', '#c9c8c0', 0.07, 0.18), ...wing(h, 0.0, T.wall, 4.85, 0.1, 2.75, 1.7, '#b9b8b0'),
  ];
};
const rear = (): RoofPart[] => {
  const B = T.block, N = h.backOf(B.d0, B.d1, B.b0), M = h.backOf(B.d0, B.d1, T.mid.b), Q = h.backOf(B.d0, B.d1, T.low.b), q = { frame: WHITE, sill: '#9d988c' };
  K.sash(N, X(0.9), X(1.9), 7.3, 8.7, q); K.sash(N, X(2.7), X(3.7), 7.3, 8.7, q); K.sash(M, X(0.9), X(1.9), 4.1, 5.4, q); K.sash(M, X(2.7), X(3.7), 4.1, 5.4, q); K.sash(Q, X(0.7), X(1.7), 1.1, 2.4, q);
  return [
    ...flat(h, B.d0, B.b0, B.d1, B.b1, B.top, '#4d5052', '#b0afa7'), ...flat(h, B.d0, T.mid.b, B.d1, B.b0, T.mid.top, '#55585a', '#8d8a82'), ...flat(h, B.d0, T.low.b, B.d1, T.mid.b, T.low.top, '#55585a', '#8d8a82'), ...K.door(Q, X(2.8), X(3.7), 0.02, 2.1, { frame: WHITE, leaf: '#6b6a66' }),
    K.course(h.line([B.d1, T.side], [B.d1, B.b0]), 0, B.top - 0.12, 0.02, SIDE, 'brick', '#75655a'), K.course(h.line([B.d1, B.b0], [B.d0, B.b0]), T.mid.top, B.top - 0.12, 0.02, '#8b8d8c', 'siding', '#707271'),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(X(1.62), 6.3, X(0.32), 9.35, '#8a7a70'), ...K.boards([X(5.35), 8.6], [X(1.9), 8.6], 1.0, '#a7a8a4', '#838480'), ...wireFence(K, [[X(5.4), 8.5], [X(5.4), 5.8]], 1.0), ...wireFence(K, [[X(1.9), 8.5], [X(1.9), 6.0]], 1.0), K.bed(X(4.45), 6.2),
];

export default {
  osm: NO_74.osm, name: '74 Baldwin Street',
  style: 'blank', wall: SALMON, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.59), T.wall), width: 0.85, height: 2.9, shape: 'rect' }],
  roofParts: [
    ...front(), ...gabledRoof(h, { S: { ...T.roof, back: [T.side - 0.2, 8.05] }, end: T.end[0], G, b: T.wall, y0: 6.6, wall: [2.05, 4.8], over: 0.42, board: TRIM, deep: 0.42, tiles: TILES, line: LINE, gutter: '#b9b8b0', free: { over: 0.15, b0: T.side, b1: T.wall, y0: 6.6, colour: SIDE, kind: 'brick', mortar: '#75655a' } }),
    ...stubPorch(h, { floor: f, at: [4.98, 1.93], tiles: '#54524e', line: '#3f3d3a', dentils: true, gablet: 2.08, deck: '#7a5a4e', steps: 4, rail: true }), ...door(), ...rear(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
