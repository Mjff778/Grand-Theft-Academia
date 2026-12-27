import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bayHalf, GREEN } from './kit/baldwin-north-bays.ts';
import { BAY_90, NO_90, TALL as T } from './kit/baldwin-north-east-plan.ts';
import { louvre, scallops } from './kit/baldwin-north-halves.ts';
import { GLASS, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#6a3632', SEAM = '#512a27', TILES = '#67594f', LINE = '#4a403a';
const h = bayHalf(NO_90, -1, BAY_90, { wall: RED, seam: SEAM, tiles: TILES, line: LINE, board: '#aeada4', sash: '#8d887c', plate: '#9d998f', ring: '#5f302c' }), { K, X, wall, on } = h;

const face = (): RoofPart[] => [
  ...h.front({ rail: 0.5, edge: '#2d3735', foot: '#6b4a44' }), ...h.headed(wall, 120.8, 121.73, 4.68, 6.42, { fill: '#a9a49a', ring: '#5f302c', rail: 0.52, rise: 0.14 }), ...h.headed(wall, 123.76, 124.69, 4.68, 6.42, { fill: '#a9a49a', ring: '#5f302c', rail: 0.52, rise: 0.14 }),
  on(wall, 123.92, 124.5, 4.68, 5.08, 0.34, '#c4c3bd'), ...nearOnly([on(wall, 123.97, 124.33, 4.73, 5.03, 0.35, '#8f918e'), ...range(4).map((i) => on(wall, 123.97, 124.33, 4.77 + i * 0.07, 4.79 + i * 0.07, 0.36, '#b5b5b0')), on(wall, 123.0, 123.05, 2.4, 6.3, 0.07, '#8b8c88'), on(wall, 122.92, 123.12, 6.2, 6.32, 0.14, '#8b8c88')]),
  ...K.pipe(wall, 119.4, 0.2, 6.9, '#3a2b2a'),
];
const door = (): RoofPart[] => [
  ...K.door(wall, 123.7, 124.62, T.porch.floor, 3.0, { frame: '#5e3a33', leaf: '#3b2824', light: 0.36, panes: [[0.12, 0.56, 0.34, 0.9], [0.39, 0.56, 0.61, 0.9], [0.66, 0.56, 0.88, 0.9]], knob: 'l' }), ...h.porch({ reach: 2.35, post: 'turned', trim: GREEN }), ...nearOnly([on(wall, 122.92, 123.16, 1.9, 2.25, 0.16, '#8a8d8b')]),
];
const yard = (): RoofPart[] => [
  K.bed(121.6, 4.9), ...shrub(K, 121.4, 4.2, 0.95, 1.9, 351, ['#5f6338', '#737345', '#4c502d']), ...wireFence(K, [[119.0, 5.6], [119.0, 1.6]], 1.05), ...wireFence(K, [[119.0, 5.6], [119.05, 7.25], [124.3, 7.25], [124.3, 4.3]], 1.05), ...dustbin(K, 123.35, 3.4, '#26364a'), ...dustbin(K, 122.75, 3.5, '#2c2f31'),
];

export default {
  osm: NO_90.osm, name: '90 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.09), T.front), width: 0.8, height: 2.9, shape: 'rect' }],
  roofParts: [
    ...face(), ...h.roofs('#33302e', {}), ...scallops(h.h, T.gable, T.front + T.over + 0.01, 0.34, 0.35, 2.15, 14, 0.09, '#aeada4'), ...louvre(h.h, 125.29, T.front, 7.86, 0.68, 1.06, { frame: GREEN, slats: '#24392f', ring: '#5f302c', sill: GREEN }),
    ...door(), ...h.rear(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
