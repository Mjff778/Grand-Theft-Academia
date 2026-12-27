import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bowedHalf } from './kit/baldwin-north-bowed.ts';
import { BOWED as T, NO_86 } from './kit/baldwin-north-east-plan.ts';
import { GLASS, nearOnly, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const YELLOW = '#9d9276', SEAM = '#7e745b', LEAN = '#978b6f', TRIM = '#bdbbb1', BRICK = '#4f3f38', PICKET = '#2c6b4c', TILES = '#55544f', LINE = '#3e3d39';
const h = bowedHalf(NO_86, -1, { wall: YELLOW, seam: SEAM, surface: 'stucco', mansard: LEAN, trim: TRIM, side: BRICK, sideSeam: '#6b5b52' }), { K, X, wall, on } = h;

const fittings = (): RoofPart[] => {
  const outlet = (a: number, b: number, to: readonly [number, number]): RoofPart => K.hull('#c3c2bb', ...([[a, b], to] as const).flatMap(([p, q], i): P3[] => [[p - 0.045, q, 0.22 - i * 0.1], [p + 0.045, q, 0.22 - i * 0.1], [p - 0.045, q, 0.31 - i * 0.1], [p + 0.045, q, 0.31 - i * 0.1]]));
  return [
    ...K.pipe(h.frontOf(6.1, 6.55, T.wall + 0.05), 132.17, 0.25, 4.1, '#c3c2bb'), ...K.pipe(h.frontOf(2.9, 3.4, 1.99), 135.32, 0.25, 3.1, '#c3c2bb'), ...nearOnly([outlet(132.17, 1.2, [132.0, 2.3]), outlet(135.32, 2.1, [134.7, 2.75])]), ...houseNumber(wall.F, wall.s(136.6), 2.02, 0.12, '86', '#3a372f', 0.03, 0.18),
    ...nearOnly([on(wall, 136.54, 136.66, 2.44, 2.68, 0.14, '#2b2b2a'), on(wall, 136.5, 136.72, 1.24, 1.54, 0.12, '#3c3a36'), on(wall, 136.52, 136.7, 1.5, 1.56, 0.15, '#2f2e2b')]),
    ...K.stack(132.05, -0.35, 0.46, 0.8, 7.0, 9.05, '#5b4138', '#7d6c62', '#453a35', 1),
  ];
};
const yard = (): RoofPart[] => {
  const o = { pitch: 0.17, width: 0.1, thick: 0.03, rail: 0.07 };
  return [
    K.paving(137.5, 2.6, 138.4, 9.35, '#918e84'), K.bed(134.3, 5.4, '#56603a'), ...K.fence([[131.85, 7.8, 0.02], [137.35, 7.9, 0.02], [137.35, 4.6, 0.02]], 0.95, PICKET, o), ...K.fence([[131.7, 1.6, 0.02], [131.7, 7.7, 0.02]], 0.95, PICKET, o), ...K.fence([[135.6, 3.2, 0.02], [136.7, 3.0, 0.02]], 1.0, PICKET, o),
    ...shrub(K, 134.3, 2.75, 0.38, 0.9, 371, ['#6b6a40', '#7b7449', '#575834']), ...shrub(K, 133.1, 2.5, 0.3, 0.7, 372, ['#6b6a40', '#7b7449', '#575834']), ...dustbin(K, 137.0, 4.1, '#26364a'),
  ];
};

export default {
  osm: NO_86.osm, name: '86 Baldwin Street',
  style: 'blank', wall: YELLOW, roof: '#5b5d5e', trim: WHITE, glass: GLASS, surface: 'stucco', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.03), T.wall), width: 1.0, height: 2.9, shape: 'rect' }],
  roofParts: [...h.face(), ...h.mansard(), ...h.dormers(false), ...h.porch({ tiles: TILES, line: LINE, leaf: '#7a5a40' }), h.slab(-0.07, 1.78, 0.07, 1.92, 0, 3.1, '#bdbbb1'), ...h.rear(TILES, LINE), ...fittings(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
