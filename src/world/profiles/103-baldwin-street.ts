import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { column, pier } from './kit/baldwin-north-end.ts';
import { louvre, scallops } from './kit/baldwin-north-halves.ts';
import { GLASS, IRON, nearOnly, range, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { backWindows, fan, lowRoof } from './kit/baldwin-south-east.ts';
import { cottage, PLUM, porchFloor, porchRoof, roofs, wing } from './kit/baldwin-south-east-cottages.ts';
import { PAIR_105 as T, SO_103 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const TILES = '#45494b', LINE = '#33373a', GREEN = '#3f7f5f', BARE = '#7a4a2a', PAINT = '#7a4441', P = T.porch, f = P.floor, end = T.end[0], cover = { tiles: TILES, line: LINE, board: '#c2c1ba', gutter: GREEN };
const h = cottage(SO_103, T.party, -1, { brick: PAINT, mortar: '#5f3432' }), { K, X, slab, on, headed } = h, wall = h.frontOf(0, end, T.wall);

const front = (): RoofPart[] => [
  ...[0.36, 3.49].flatMap((d) => headed(wall, X(d), X(d + 0.96), 4.72, 6.5, { fill: WHITE, ring: PLUM, rail: 0.33, rise: 0.1, d: 0.05 })), ...headed(wall, X(2.93), X(4.06), 1.42, 3.46, { fill: WHITE, plate: WHITE, rail: 0.4, rise: 0.03, d: 0.07, sill: '#c4c3bc' }), ...nearOnly([on(wall, X(3.48), X(3.54), 1.45, 2.22, 0.1, WHITE), on(wall, X(4.3), X(4.62), 1.95, 2.5, 0.14, '#8f9394'), on(wall, X(4.42), X(4.5), 2.5, 3.4, 0.06, '#8f9394'), on(wall, X(1.75), X(2.05), 1.78, 1.96, 0.12, '#232527')]),
  ...K.door(wall, X(0.16), X(1.2), f, 2.82, { frame: '#b5b3ab', leaf: '#2c2f31', panes: [[0.12, 0.42, 0.88, 0.94], [0.12, 0.06, 0.88, 0.36]], knob: 'l' }), ...headed(wall, X(0.24), X(1.12), 2.94, 3.3, { fill: '#b5b3ab', plate: '#b5b3ab', ring: '#a9a69d', rail: 0, rise: 0.16, d: 0.08, sill: false }), ...fan(wall, X(0.68), 2.98, 0.24, 0.1, WHITE),
  ...nearOnly(range(3).map((i) => on(wall, X(0.42 + i * 0.22), X(0.44 + i * 0.22), f + 0.1, 2.0, 0.1, '#5c6062'))), ...houseNumber(wall.F, wall.s(X(1.62)), 2.3, 0.15, '103', '#c4c3bc', 0.012), on(wall, X(2.14), X(2.28), f, 3.4, 0.1, '#c2c1ba'),
  ...K.pipe(wall, X(2.35), 4.5, 6.95, GREEN, 0.2),
];
const attic = (): RoofPart[] => [...louvre(h, T.party, T.wall, 7.14, 0.64, 1.02, { frame: '#c4c3bc', slats: '#a4a49e', ring: PLUM, sill: '#c4c3bc' }), ...scallops(h, T.gable, T.wall + 0.45, 0.22, 0.2, 1.4, 7, 0.15, '#c4c3bc', PAINT)];
const porch = (): RoofPart[] => {
  const b = 6.72, rail = (p: P3, q: P3): RoofPart[] => [...K.fence([[X(p[0]), p[1], f], [X(q[0]), q[1], f]], 0.7, '#c4c3bc', { pitch: 0.12, width: 0.05, thick: 0.035, posts: false }), h.H(GREEN, ...[p, q].flatMap(([d, v]): P3[] => [[d, v - 0.05, f + 0.7], [d, v + 0.05, f + 0.7], [d, v - 0.05, f + 0.77], [d, v + 0.05, f + 0.77]]))];
  return [
    ...porchRoof(h, end, { tiles: '#4a4b48', line: '#34352f', fascia: BARE, gutter: GREEN }), ...porchFloor(h, end - 0.14, [0.18, 1.2], '#6e3f3a', '#8d877e'), ...pier(h, 5.1, b, 0.5, 1.3, '#6e3a35', '#54302c', '#a39e94', 'painted-brick'), ...column(h, 5.1, b, 1.3, 3.46, 0.13, '#c4c3bc'), slab(4.94, b - 0.16, 5.26, b + 0.16, 3.3, 3.46, GREEN),
    ...rail([4.86, b, f], [1.36, b, f]), slab(1.24, b - 0.06, 1.38, b + 0.06, f, f + 0.86, '#b9b9b1'), ...nearOnly([h.H(GREEN, ...range(6).flatMap((i): P3[] => { const t = (i * Math.PI) / 3; return [[1.31 + 0.08 * Math.cos(t), b + 0.08 * Math.sin(t), f + 0.92], [1.31 + 0.05 * Math.cos(t), b + 0.05 * Math.sin(t), f + 1.02], [1.31 + 0.05 * Math.cos(t), b + 0.05 * Math.sin(t), f + 0.86]]; }))]), ...rail([5.24, b - 0.3, f], [5.24, T.wall + 0.08, f]),
  ];
};
const rear = (): RoofPart[] => {
  const N = h.backOf(0, T.wing.end[0], T.wing.b), Q = h.backOf(0.1, T.wing.end[0], -11.8);
  backWindows(h, N, [[0.8, 0.85, 3.9, 5.4], [2.2, 0.85, 3.9, 5.4]]); K.sash(Q, X(0.7), X(1.7), 1.0, 2.1, { rail: 0, lights: 2, sill: '#a5a198' });
  return [...wing(SO_103, T.party, -1, { end: T.wing.end[0], b: T.wing.b, eave: T.wing.eave, y: T.wing.y }, cover, '#b7b5ac', '#97958d', 'painted-brick'), ...lowRoof(h, 0.1, T.wing.end[0], -11.8, T.wing.b, 2.8, '#5c6062', '#a9a8a1'), ...K.door(Q, X(2.3), X(3.2), 0.02, 2.05, { frame: WHITE, leaf: '#7b7d7a' })];
};
const yard = (): RoofPart[] => [
  K.paving(X(1.15), 8.0, X(0.25), 9.35, '#8d8982'), ...K.fence([[X(5.35), 9.12, 0.05], [X(1.4), 9.12, 0.05]], 1.0, '#7d7a68', { pitch: 0.17, width: 0.1, thick: 0.03, rail: 0.08 }), ...K.fence([[X(1.4), 9.12, 0.05], [X(1.4), 8.1, 0.05]], 1.0, '#7d7a68', { pitch: 0.17, width: 0.1, thick: 0.03, rail: 0.08 }), ...K.fence([[X(5.35), 9.12, 0.05], [X(5.35), 7.0, 0.05]], 1.0, '#7d7a68', { pitch: 0.17, width: 0.1, thick: 0.03, rail: 0.08 }),
  ...dustbin(K, X(2.4), 7.6, '#26364a'), ...dustbin(K, X(3.1), 7.6, '#26364a'), ...dustbin(K, X(1.75), 7.55, '#2f5135'), ...nearOnly([slab(0.0, 7.0, 0.05, 8.2, 0, 1.1, IRON)]),
];

export default {
  osm: SO_103.osm, name: '103 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#5f3432',
  doors: [{ wall: K.ab(X(0.68), T.wall), width: 0.8, height: 2.8, shape: 'rect' }],
  roofParts: [...front(), ...attic(), ...roofs(h, end, cover, true), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
