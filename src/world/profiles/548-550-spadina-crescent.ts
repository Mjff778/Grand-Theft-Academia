import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { pairHouse } from './kit/spadina-crescent-pair.ts';
import { NO_548, PAIR as P } from './kit/spadina-crescent-plan.ts';

const BRICK = '#93503a', SEAM = '#86685a', CREAM = '#c4bda9', BLUE = '#34559b', CORAL = '#bd6b56';
const coat = { hung: '#b9837a', board: '#bcb7a6', frame: BLUE, trim: CREAM, door: '#253a68', transom: '#2f4a80', seam: '#99655d' } as const;
const { north, parts, doors } = pairHouse(NO_548, {
  brick: BRICK, mortar: SEAM, soft: '#a05a42', stone: '#928a76', tiles: '#4b5057', line: '#393d43', coats: [{ ...coat, kind: 'siding' }, { ...coat, kind: 'fishscale' }],
  porch: CREAM, soffit: '#b06a50', rail: CORAL, step: '#b9ad92', dormer: '#b8b3a3', lattice: '#c9c3b0', gutter: '#a79f8e', pots: '#8a4c37',
}), { K } = north;
const yard = (): RoofPart[] => {
  const p = P.party, F = K.front(p + 2.5, p + 2.95, P.porch.b - 0.24).F;
  return [...['5', '5', '0'].flatMap((t, i) => houseNumber(F, 0.05, 3.35 - i * 0.24, 0.2, t, '#3a3834', 0.02, 0.16)), ...shrub(K, p + 4.0, 0.35, 0.55, 0.85, 550), ...shrub(K, p + 5.0, 0.1, 0.45, 0.7, 551), ...shrub(K, p - 3.9, -0.3, 0.6, 0.9, 548), ...shrub(K, p - 5.0, -0.35, 0.5, 0.8, 549), ...[-4.6, -5.25].flatMap((d) => dustbin(K, p + d, 1.0, '#26364a')), ...dustbin(K, p + 4.6, 1.3, '#26364a')];
};

export default {
  osm: NO_548.osm, name: '548-550 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: '#4b5057', trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors, roofParts: [...parts, ...yard()],
} satisfies BuildingProfile;
