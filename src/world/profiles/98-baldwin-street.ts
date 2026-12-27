import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { cottageHalf, broad, hippedPorch, vent } from './kit/baldwin-north-cottages.ts';
import { COTTAGES_A as T, NO_98 } from './kit/baldwin-north-east-plan.ts';
import { GLASS, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#66332f', SEAM = '#4e2826', PLUM = '#5c3734', TILES = '#444b41', LINE = '#313833', GUTTER = '#33292a';
const c = cottageHalf(NO_98, T, -1, { brick: RED, seam: SEAM, tiles: TILES, line: LINE, board: '#bcbbb3', gutter: GUTTER, frame: WHITE }, { reach: 4.9, scrolls: true }), { K, X, block, mid, on, slab } = c;

const face = (): RoofPart[] => [
  ...c.base(RED, SEAM, RED, 0.3, 'painted-brick'), ...broad(c, 98.15, 100.95, 4.28, 5.95, [[98.97, 99.14], [99.99, 100.17]], [[98.18, 98.97, 5.12], [99.14, 99.99, 5.12], [100.17, 100.92, 5.12]]),
  on(block, 98.08, 101.0, 3.75, 3.96, 0.03, '#a6a49c'), on(block, 98.08, 101.02, 3.5, 3.76, 0.09, '#c1c0b9'), on(block, 98.05, 101.05, 3.92, 4.0, 0.14, '#b3b2aa'),
  ...c.headed(block, 98.46, 99.35, 1.4, 3.06, { fill: WHITE, rail: 0.5 }), ...c.headed(block, 99.79, 100.64, 1.4, 3.06, { fill: WHITE, rail: 0.5 }), ...c.headed(mid, 101.7, 102.56, 4.54, 5.9, { fill: WHITE, ring: PLUM, rail: 0.47, rise: 0.14 }), on(mid, 101.68, 102.58, 5.88, 6.16, 0.05, WHITE),
  ...K.pipe(c.cheek, 2.2, 3.9, 6.1, GUTTER), ...nearOnly([on(mid, 102.66, 102.7, 3.9, 6.8, 0.05, '#7f7f7b'), on(mid, 102.74, 102.88, 6.35, 6.6, 0.12, '#3c3737'), on(block, 98.4, 98.46, 0.3, 0.9, 0.05, '#8b8c88')]),
  ...K.stack(97.5, -1.3, 0.62, 0.46, 9.2, 10.15, '#74443a', '#8b7468', '#6d433a', 1),
];
const door = (): RoofPart[] => [
  ...K.door(mid, 101.7, 102.6, T.floor, 2.48, { frame: '#a9a8a1', leaf: '#b9b8b1', knob: 'r' }), ...nearOnly([...range(4).map((i) => on(mid, 101.82 + i * 0.2, 101.84 + i * 0.2, 0.75, 2.3, 0.12, '#5c5a57')), on(mid, 101.8, 102.5, 1.45, 1.5, 0.12, '#5c5a57')]),
  ...hippedPorch(c, { post: '#8a6a45', tiles: '#424940', line: '#2e3531', rail: WHITE, reach: 2.15 }), ...houseNumber(K.front(100.9, 101.4, 4.78).F, 0.23, 1.75, 0.13, '98', '#2b2a29', 0.012, 0.2),
];
const yard = (): RoofPart[] => [
  K.paving(101.9, 4.9, 102.9, 9.35, '#8f8a81'), K.bed(99.2, 6.0), slab(4.9, 3.1, 4.0, 3.55, 0, 0.12, '#8f8a81'), slab(4.85, 3.14, 4.05, 3.46, 0.42, 1.38, '#c6c6c1'), slab(4.8, 3.2, 4.72, 3.4, 0.12, 0.42, '#7d7f7e'), slab(4.18, 3.2, 4.1, 3.4, 0.12, 0.42, '#7d7f7e'),
  ...nearOnly([K.front(98, 99, 3.46).F.solid(range(12).map((i) => [0.36 + 0.33 * Math.cos(i * 0.5236), 0.88 + 0.33 * Math.sin(i * 0.5236)] as const), 0, 0.03, '#8b8d8c'), K.front(98, 99, 3.48).F.solid(range(12).map((i) => [0.36 + 0.09 * Math.cos(i * 0.5236), 0.88 + 0.09 * Math.sin(i * 0.5236)] as const), 0, 0.035, '#55585a'), ...[99.3, 99.7, 100.2].map((a) => K.hull('#7f5040', ...range(6).flatMap((i) => [[a + 0.11 * Math.cos(i), 3.0 + 0.11 * Math.sin(i), 0], [a + 0.15 * Math.cos(i), 3.0 + 0.15 * Math.sin(i), 0.26]] as [number, number, number][])))]),
  ...wireFence(K, [[98.15, 8.3], [101.75, 8.3]], 1.05, '#385a47'), ...shrub(K, 99.1, 6.1, 0.5, 0.75, 311, ['#4a5a34', '#5b6b3f', '#3b492b']), ...shrub(K, 100.5, 5.6, 0.4, 0.55, 312, ['#4a5a34', '#5b6b3f', '#3b492b']),
];

export default {
  osm: NO_98.osm, name: '98 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.75), T.mid), width: 0.8, height: 2.4, shape: 'rect' }],
  roofParts: [...face(), ...c.roofs(), ...vent(c.h, T.mid, 103.03, PLUM), ...door(), ...c.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
