import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { pairHouse } from './kit/spadina-crescent-pair.ts';
import { NO_544, PAIR as P } from './kit/spadina-crescent-plan.ts';

const BRICK = '#84443a', SEAM = '#7a5a50', WORN = '#b5b3ab';
const coat = { kind: 'fishscale', board: '#b3b1a9', frame: '#a9a79f', trim: WORN, seam: '#5b302a' } as const;
const { north, parts, doors } = pairHouse(NO_544, {
  brick: BRICK, mortar: SEAM, soft: '#7a3d33', stone: '#8d8474', tiles: '#46474a', line: '#353639', coats: [{ ...coat, hung: '#7a4038', door: '#55332a', transom: '#6a4436' }, { ...coat, hung: '#35363a', seam: '#26272a', frame: '#3a3b3e', door: '#24251f', transom: '#33352c' }],
  porch: WORN, soffit: '#a5a39b', rail: '#b9b7af', step: '#857b69', dormer: '#a9a8a2', lattice: '#6f6250', gutter: '#a9a8a2', pots: '#824538',
}), { K } = north;
const yard = (): RoofPart[] => {
  const p = P.party, F = K.front(p - 0.3, p + 0.3, P.porch.b - 0.24).F, e = P.porch.b - 0.08;
  return [
    ...['5', '4', '4'].flatMap((t, i) => houseNumber(F, 0.13, 3.55 - i * 0.26, 0.21, t, '#6e6d68', 0.02, 0.16)), ...nearOnly([K.slab(p + 0.3, e, p + 0.37, e + 0.07, 0.1, P.porch.eave - 0.2, '#26282a')]), ...shrub(K, p - 3.9, 0.5, 0.8, 1.5, 544, ['#6d6350', '#5c5443', '#4f4a3a']), ...shrub(K, p - 5.0, 0.2, 0.5, 0.8, 545, ['#6d6350', '#5c5443', '#4f4a3a']),
    ...dustbin(K, p + 2.1, 1.35, '#26364a'), ...[4.4, 5.05].flatMap((d) => dustbin(K, p + d, 0.6, '#26364a')), ...[-5.3, -4.7].flatMap((d) => dustbin(K, p + d, 1.2, '#26364a')),
  ];
};

export default {
  osm: NO_544.osm, name: '544-546 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: '#46474a', trim: WORN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors, roofParts: [...parts, ...yard()],
} satisfies BuildingProfile;
