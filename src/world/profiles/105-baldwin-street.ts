import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { backWindows, fan, lowRoof, slats } from './kit/baldwin-south-east.ts';
import { cottage, PLUM, porchFloor, porchRoof, RED, RED_SEAM, roofs, wing } from './kit/baldwin-south-east-cottages.ts';
import { PAIR_105 as T, SO_105 } from './kit/baldwin-south-east-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const TILES = '#45494b', LINE = '#33373a', BLACK = '#242628', TIMBER = '#9c7440', SLAT = '#5d4a41', ORANGE = '#8f5138', P = T.porch, f = P.floor, end = T.end[1], cover = { tiles: TILES, line: LINE, board: '#3a3432', gutter: BLACK };
const h = cottage(SO_105, T.party, 1, { brick: RED, mortar: RED_SEAM }), { K, X, slab, on, headed } = h, wall = h.frontOf(0, end, T.wall);

const front = (): RoofPart[] => [
  ...[0.36, 3.49].flatMap((d) => headed(wall, X(d), X(d + 0.94), 4.72, 6.5, { fill: WHITE, ring: PLUM, rail: 0.34, rise: 0.1, d: 0.05 })), ...K.door(wall, X(0.36), X(1.3), f, 2.76, { frame: '#c4c3bc', leaf: '#cbcac4', knob: 'l' }), ...fan(wall, X(0.83), 2.3, 0.25, 0.095, WHITE),
  ...headed(wall, X(2.98), X(4.68), 1.5, 3.0, { fill: WHITE, plate: WHITE, rail: 0.4, rise: 0.03, d: 0.07 }), ...nearOnly([on(wall, X(3.8), X(3.86), 1.52, 2.1, 0.1, WHITE), on(wall, X(2.0), X(2.24), 1.9, 2.42, 0.14, '#84888a'), on(wall, X(2.09), X(2.15), 2.42, 6.0, 0.05, '#6d5450'), on(wall, X(1.42), X(1.85), 1.62, 1.86, 0.12, '#c7c6bf')]),
  ...K.pipe(wall, X(5.02), 4.4, 6.95, BLACK, 0.2),
];
const porch = (): RoofPart[] => [
  ...porchRoof(h, end, { tiles: TILES, line: LINE, fascia: BLACK, gutter: BLACK }), ...porchFloor(h, end - 0.06, [0.2, 1.4], '#a5a198', '#8f8b83'),
  ...[0.12, 5.05].map((d) => slab(d - 0.07, 6.74, d + 0.07, 6.88, f, 3.46, TIMBER)), ...slats(K, [X(1.5), 6.86], [X(5.16), 6.86], f + 0.06, f + 0.98, 6, SLAT, BLACK, f), ...slats(K, [X(5.16), 6.8], [X(5.16), T.wall + 0.1], f + 0.06, f + 0.98, 6, SLAT, BLACK, f),
];
const rear = (): RoofPart[] => {
  const N = h.backOf(0, T.wing.end[1], T.wing.b), Q = h.backOf(2.45, end, -13.6);
  backWindows(h, N, [[1.1, 0.85, 3.9, 5.4], [2.9, 0.85, 3.9, 5.4], [0.7, 0.9, 1.2, 2.6]]); K.sash(Q, X(2.9), X(3.8), 1.1, 2.1, { rail: 0, sill: '#a5a198' });
  return [...wing(SO_105, T.party, 1, { end: T.wing.end[1], b: T.wing.b, eave: T.wing.eave, y: T.wing.y }, cover, ORANGE, '#a97f69', 'brick'), ...K.stack(X(0.35), T.wing.b + 0.45, 0.55, 0.55, 7.6, 9.75, '#8a4a34', '#a77d66', '#6e4333', 1), ...lowRoof(h, 2.45, end, -13.6, T.wing.b, 2.9, '#4b4543', '#bcbbb4'), ...K.door(Q, X(4.05), X(4.95), 0.02, 2.1, { frame: WHITE, leaf: '#6f716f' }), K.course(h.line([2.45, -13.6], [end, -13.6]), 0, 2.75, 0.02, '#b2b0a7', 'siding', '#8d8c85')];
};
const yard = (): RoofPart[] => [
  K.paving(X(0.25), 8.0, X(1.35), 9.35, '#8d8982'), ...slats(K, [X(1.55), 9.12], [X(5.0), 9.12], 0.1, 1.05, 6, SLAT, BLACK), ...slats(K, [X(1.55), 7.1], [X(1.55), 9.05], 0.1, 1.05, 6, SLAT, BLACK), ...dustbin(K, X(2.3), 7.6, '#26364a'), ...dustbin(K, X(3.0), 7.6, '#1f2224'),
];

export default {
  osm: SO_105.osm, name: '105 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: RED_SEAM,
  doors: [{ wall: K.ab(X(0.83), T.wall), width: 0.8, height: 2.7, shape: 'rect' }],
  roofParts: [...front(), ...roofs(h, end, cover, true), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
