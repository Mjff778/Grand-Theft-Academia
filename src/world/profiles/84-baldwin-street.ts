import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bowedHalf } from './kit/baldwin-north-bowed.ts';
import { BOWED as T, NO_84 } from './kit/baldwin-north-east-plan.ts';
import { spruce } from './kit/baldwin-north-garden.ts';
import { GLASS, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#78342a', SEAM = '#5d2a23', SLATE = '#4a5450', TRIM = '#bdbbb1', GREEN = '#2f5244', TILES = '#55544f', LINE = '#3e3d39';
const h = bowedHalf(NO_84, 1, { wall: RED, seam: SEAM, surface: 'painted-brick', mansard: SLATE, slates: '#353e3b', trim: TRIM, side: '#5d554d', sideSeam: '#7a7167' }), { K, X, wall, on } = h;

const fittings = (): RoofPart[] => [
  ...K.pipe(h.frontOf(6.1, 6.55, T.wall + 0.05), 144.58, 0.2, 4.2, GREEN), ...K.pipe(h.frontOf(2.9, 3.4, 1.99), 141.52, 0.2, 4.1, TRIM), ...houseNumber(wall.F, wall.s(140.2), 2.02, 0.12, '84', '#c9c8c0', 0.03, 0.18), ...nearOnly([on(wall, 140.1, 140.34, 1.3, 1.58, 0.12, '#2b2b2a')]),
];
const yard = (): RoofPart[] => [
  K.paving(138.42, 2.6, 139.8, 9.35, '#918e84'), K.bed(141.4, 5.2, '#4f4a38'), K.bed(144.2, 6.3), ...spruce(K, 141.35, 5.2, 2.0, 2.15, 9.3, 841), ...dustbin(K, 140.2, 4.0, '#26364a'), ...dustbin(K, 140.2, 4.8, '#1f2224'), ...wireFence(K, [[140.1, 8.9], [144.95, 8.9], [144.95, 1.3]], 1.05), ...wireFence(K, [[140.1, 8.9], [140.1, 5.4]], 1.05),
];

export default {
  osm: NO_84.osm, name: '84 Baldwin Street',
  style: 'blank', wall: RED, roof: '#5b5d5e', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.03), T.wall), width: 1.0, height: 2.9, shape: 'rect' }],
  roofParts: [...h.face(), ...h.mansard(), ...h.dormers(true), ...h.porch({ tiles: TILES, line: LINE, leaf: '#6a625a' }), ...h.rear(TILES, LINE), ...fittings(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
