import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, column } from './kit/baldwin-north-end.ts';
import { CONCRETE, disc, GLASS, nearOnly, painted, range, WHITE, type Pt } from './kit/baldwin-north-pieces.ts';
import { backWindows, bayRoof, deck, loft, lowRoof, pickets } from './kit/baldwin-south-east.ts';
import { ARCH, boardedHouse, boardedRoofs, chevrons, newel } from './kit/baldwin-south-east-boards.ts';
import { BAY_89, PAIR_89 as T, SO_89 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const PAINT = '#86807f', SEAM = '#726c6b', TILES = '#8a7b74', LINE = '#6a5d57', BOARD = '#c3c3bd', CEDAR = '#a87848', f = T.floor, end = T.end[1], P = T.balcony;
const h = boardedHouse(SO_89, T, 1, { brick: PAINT, mortar: SEAM, surface: 'painted-brick' }), { K, X, slab, on, headed } = h, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, BAY_89), q = { fill: '#bab8b1', plate: WHITE, rise: 0.12, d: 0.06, sill: WHITE };

const front = (): RoofPart[] => {
  const s = bay.mid.s(X(3.7)), hues = ['#8a4a44', '#a87a40', '#a09a4c', '#5a7d56', '#4d6a8a', '#6d5480'];
  return [
    ...headed(wall, X(3.16), X(4.02), P.y1 + 0.16, 5.7, q), ...K.door(wall, X(0.4), X(1.26), P.y1, 5.7, { frame: WHITE, leaf: '#bdbcb6', panes: [[0.2, 0.3, 0.8, 0.92]], knob: 'l' }), ...headed(bay.mid, X(3.24), X(4.12), 0.98, 2.86, q), ...headed(bay.near, ...about(bay.near, 0.2), 0.98, 2.8, q), ...headed(bay.far, ...about(bay.far, 0.17), 0.98, 2.8, q),
    ...nearOnly(hues.flatMap((c, i) => painted(bay.mid.F, [[[s - 0.3 + i * 0.1, 1.98], [s - 0.2 + i * 0.1, 1.98], [s - 0.2 + i * 0.1, 2.76], [s - 0.3 + i * 0.1, 2.76]]], c, 0.06))),
    ...K.door(wall, X(0.44), X(1.38), f, 2.42, { frame: '#b7b2a4', leaf: '#a39a86', panes: [[0.14, 0.1, 0.86, 0.94]], knob: 'l' }), ...headed(wall, X(0.42), X(1.4), 2.5, 2.88, { fill: '#b7b2a4', plate: '#b7b2a4', rail: 0, rise: 0.16, d: 0.06, sill: false }), ...nearOnly([...painted(wall.F, range(4).map((i) => disc(wall.s(X(0.61 + i * 0.2)), 2.69, 0.06, 6)), '#8a5a4a', 0.06), on(wall, X(1.7), X(1.98), 1.5, 1.95, 0.12, '#77797a')]),
    ...houseNumber(wall.F, wall.s(X(1.78)), 2.35, 0.14, '89', '#2f2e2d', 0.02), ...K.pipe(wall, X(end - 0.15), P.y1, 6.4, WHITE, 0.2),
  ];
};
const scrollwork = (): RoofPart[] => {
  const S = h.frontOf(0, 2, T.roof.front[0] + 0.12), at = (d: number, y: number, r: number): Pt[] => disc(S.s(X(d)), y, r, 8);
  return nearOnly([...painted(S.F, [at(0.12, 8.95, 0.05), at(0.1, 8.75, 0.07), at(0.28, 8.72, 0.05), at(0.12, 8.5, 0.1), at(0.35, 8.45, 0.09), at(0.58, 8.33, 0.06), at(0.16, 8.24, 0.09), at(0.42, 8.2, 0.07)], '#5d5957', 0.012), S.F.solid([[S.s(X(0)), 8.0], [S.s(X(1.02)), 8.0], [S.s(X(0.98)), 8.09], [S.s(X(0)), 8.09]], -0.02, 0.035, BOARD)]);
};
const porch = (): RoofPart[] => {
  const e = P.b, r = end - 0.08, y1 = P.y1 + 1.06, b = e - 0.12;
  return [
    ...deck(h, 0, r, T.wall, e, P.y0, P.y1, { fascia: '#bdbcb5', edge: '#c6c5bf', floor: '#8d8a82', seam: '#8e8d86' }), ...bayRoof(h, BAY_89, T.wall, 3.02, 3.3, 3.4, { cornice: '#aaa6a1', roof: '#6c6967', out: 0.07 }), ...[0.13, 2.7, r - 0.13].flatMap((d) => newel(h, d, b, P.y1, y1 + 0.02)), ...chevrons(K, ...h.span(0.25, 2.58), b, P.y1 + 0.14, y1 - 0.1, WHITE, true), ...chevrons(K, ...h.span(2.82, r - 0.25), b, P.y1 + 0.14, y1 - 0.1, WHITE, true),
    ...pickets(K, [[X(r - 0.08), T.wall + 0.1], [X(r - 0.08), b - 0.15]], P.y1, 0.95, WHITE, { pitch: 0.16 }), ...[0.24, 1.72, r - 0.3].flatMap((d) => column(h, d, 6.42, f, P.y0, 0.13, '#c0bfb8')),
    slab(0, T.wall - 0.05, end - 0.05, T.front, 0, f - 0.05, '#87827a'), slab(0, T.wall - 0.05, end - 0.03, T.front + 0.03, f - 0.05, f, CONCRETE), ...K.flight(...h.span(0.4, 1.55), T.front + 0.03, f, 2, 0.32, CONCRETE),
  ];
};
const rear = (): RoofPart[] => {
  const D = T.dormer, W = T.wing, e = W.end[1], B = h.backOf(0, D.d1, D.b), N = h.backOf(0, e, W.b), M = h.backOf(0.2, 4.1, T.tail.b), Q = h.backOf(0.2, T.shed.d, T.shed.b), S = h.outside(T.strip.d, W.b, T.back);
  backWindows(h, B, [[0.55, 1.2, 8.1, 9.2]]); backWindows(h, N, [[0.9, 0.9, 5.7, 6.7]]); backWindows(h, M, [[0.6, 0.9, 3.8, 5.0], [2.4, 0.9, 3.8, 5.0]]); backWindows(h, Q, [[0.5, 1.0, 1.0, 2.1]]); K.sash(S, -11.6, -10.7, 4.0, 5.4); K.sash(S, -9.2, -8.3, 1.0, 2.5);
  return [
    ...loft(h, D.d1, D.b, -2.2, 6.9, D.top, { wall: '#a3915f', seam: '#84754b', edge: '#a5a49d', deck: '#5b5d5e' }), ...h.wing({ end: e, b: W.b, eave: W.eave, y: W.y }, T.back, T.roof, TILES, LINE, '#a9a8a1', '#b5b4ad'), ...lowRoof(h, e - 0.1, T.strip.d, W.b, T.back + 0.2, T.strip.top + 0.05, '#55575a', '#a9a8a1'), ...lowRoof(h, 0.2, 4.1, T.tail.b, W.b, T.tail.top, '#4a4b4d', '#a9a8a1'),
    ...lowRoof(h, 0.2, 4.1, T.deck.b, T.tail.b, T.deck.top, '#7d6a55', '#8d8a82'), ...pickets(K, [[X(0.3), T.deck.b], [X(4.05), T.deck.b], [X(4.05), T.tail.b - 0.1]], T.deck.top + 0.05, 0.9, '#8b7355', { pitch: 0.16 }), ...lowRoof(h, 0.2, T.shed.d, T.shed.b, T.deck.b - 0.1, T.shed.top, '#5b5d5e', '#a9a8a1'), ...K.door(Q, X(2.1), X(3.0), 0.02, 2.05, { frame: WHITE, leaf: '#6b6d6a' }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(X(0.35), 7.1, X(1.6), 9.35, '#98938a'), ...K.boards([X(5.35), 9.12], [X(1.75), 9.12], 1.12, CEDAR, '#80582f'), ...K.boards([X(1.75), 9.12], [X(1.75), 8.0], 1.12, '#b0916a', '#8a6e4c'), ...K.boards([X(5.35), 7.2], [X(5.35), 9.05], 1.12, '#b0916a', '#8a6e4c'), slab(1.72, 9.08, 5.4, 9.2, 1.12, 1.18, '#b69a72'), ...dustbin(K, X(2.4), 7.6, '#26364a'), ...dustbin(K, X(3.0), 7.6, '#2f5a8a'), ...dustbin(K, X(4.4), 7.6, '#3a6a35'),
];

export default {
  osm: SO_89.osm, name: '89 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.91), T.wall), width: 0.85, height: 2.4, shape: 'rect' }],
  roofParts: [...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: false, gutter: '#b9b8b1' }, ARCH, { free: { colour: PAINT, kind: 'painted-brick', mortar: SEAM }, brackets: [1.5, 1.72, 2.1, 2.32, 5.0, 5.25] }), ...scrollwork(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
