import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { broad, columnPorch, cottageHalf } from './kit/baldwin-north-cottages.ts';
import { COTTAGES_B as T, NO_94 } from './kit/baldwin-north-east-plan.ts';
import { cedar } from './kit/baldwin-north-garden.ts';
import { GLASS, IRON, nearOnly, shrub, WHITE } from './kit/baldwin-north-pieces.ts';

const BLUE = '#565e6a', SEAM = '#444b56', KHAKI = '#7c7a63', TILES = '#4a4c4c', LINE = '#35383b', GUTTER = '#3a2f2b', CREAM = '#b6b2a3', DARK = '#33302f', BUSH = ['#4c5a33', '#5e6b3e', '#3d4a2a'] as const;
const c = cottageHalf(NO_94, T, -1, { brick: BLUE, seam: SEAM, gable: KHAKI, gableSeam: '#65634f', tiles: TILES, line: LINE, board: '#bcbbb3', gutter: GUTTER, frame: DARK }, { reach: 5.1 }), { K, X, block, mid, on } = c;

const face = (): RoofPart[] => [
  ...c.base(BLUE, SEAM, '#7e7c76', 0.6), K.course(c.line([c.step, T.mid], [c.step, T.block], [c.end, T.block], [c.end, T.mid]), 4.05, 6.24, 0.02, CREAM, 'siding', '#8f8b7d'), K.course(c.line([c.step, T.mid], [c.step, T.block], [c.end, T.block]), 3.6, 4.05, 0.03, '#4c5663', 'siding', '#3b434e'),
  K.course(c.line([0, T.mid], [c.step, T.mid]), 3.6, 6.3, 0.012, KHAKI, 'painted-brick', '#65634f'),
  ...broad(c, 109.08, 110.47, 4.66, 5.93, [[109.73, 109.82]], []), ...broad(c, 109.08, 110.47, 4.06, 4.6, [], [], { frame: '#4a342c', trim: '#4a342c' }), on(block, 109.75, 109.8, 4.06, 4.6, 0.1, '#4a342c', 0),
  ...c.headed(block, 108.7, 109.63, 1.24, 2.96, { fill: WHITE, rail: 0.35 }), ...c.headed(block, 110.12, 111.05, 1.24, 2.96, { fill: WHITE, rail: 0.35 }), ...c.headed(mid, 111.89, 112.75, 4.44, 6.21, { fill: WHITE, ring: '#6c6a55', rail: 0.3, rise: 0.13 }), ...nearOnly([on(mid, 112.29, 112.34, 4.46, 4.94, 0.095, DARK, 0), on(mid, 113.02, 113.06, 3.85, 6.7, 0.05, '#8d8b7b')]),
  ...K.pipe(block, 111.2, 3.85, 6.15, GUTTER, 0.2),
];
const door = (): RoofPart[] => [
  ...K.door(mid, 112.07, 112.91, 0.52, 3.02, { frame: '#a3a29a', leaf: '#b9b8b1', light: 0.5, panes: [[0.34, 0.72, 0.66, 0.84]], knob: 'l' }), ...columnPorch(c, { pier: '#5d646e', seam: '#484f59', reach: 2.3, roof: '#46494b' }), ...K.flight(111.45, 112.75, 4.78, T.floor, 3, 0.3, '#98948a'), ...nearOnly([on(mid, 111.55, 111.78, 1.9, 2.2, 0.14, '#7b7f7e')]),
];
const yard = (): RoofPart[] => [
  K.bed(109.6, 4.9), ...cedar(K, 108.3, 4.0, 0.78, 7.6, 331), ...shrub(K, 109.75, 5.1, 1.15, 2.6, 332, BUSH), ...shrub(K, 111.4, 6.5, 0.95, 2.2, 333, BUSH), ...shrub(K, 110.7, 5.9, 0.8, 1.9, 334, BUSH), ...K.fence([[107.75, 7.5, 0.02], [109.0, 7.0, 0.02]], 0.95, IRON, { pitch: 0.14, width: 0.022 }),
];

export default {
  osm: NO_94.osm, name: '94 Baldwin Street',
  style: 'blank', wall: BLUE, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.7), T.mid), width: 0.75, height: 2.9, shape: 'rect' }],
  roofParts: [...face(), ...c.roofs(), ...door(), ...c.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
