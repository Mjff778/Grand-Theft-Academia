import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { BOARD, gothicHouse, PAINT, SEAM, TILES } from './kit/baldwin-south-gothic.ts';
import { coat, dustbin, houseNumber, porchPost } from './kit/baldwin-south-pieces.ts';
import { PAIR_B as B, SO_125 } from './kit/baldwin-south-plan.ts';

const T = gothicHouse(SO_125, 1, '#cbcac4'), { K } = T, end = B.party + B.end, SHED = '#6a5347';

const own = (): RoofPart[] => {
  const S = T.front(0, 1.55, 3.0);
  return [
    coat(K, [end, B.front], [end, B.back], 0.45, B.eave - 0.12, '#5c2f2c', '#431f1d', 'siding', 0.04), ...K.stack(end - 0.42, -1.0, 0.44, 0.44, 7.6, 10.75, '#a08457', '#8a7a5e', '#8d744c', 1), ...houseNumber(S.F, S.s(B.party + 0.8), 2.79, 0.2, '125', '#4a4a45', 0.07),
    ...porchPost(K, B.party, 3.0, B.floor, 1.35, 3.04, BOARD, 0.06), K.paving(43.2, 4.6, 44.5, 9.3, '#a7a197'), ...K.fence([[44.8, 9.3, 0.02], [47.4, 9.3, 0.02]], 1.0, IRON, { pitch: 0.13, width: 0.02 }), ...K.fence([[43.0, 9.3, 0.02], [41.8, 9.3, 0.02]], 1.0, IRON, { pitch: 0.13, width: 0.02 }),
    K.slab(44.4, -17.6, 45.4, -16.6, 3.3, 3.6, '#c9cbc9'), ...nearOnly([K.slab(44.5, -17.5, 45.3, -16.7, 3.6, 3.63, '#5d6c74')]), ...dustbin(K, 42.95, 3.75, '#2b2d2f'), ...shrub(K, 48.4, 3.0, 0.35, 0.45, 221),
  ];
};

export default {
  osm: SO_125.osm, name: '125 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(T.X(0.92), B.mid), width: 0.7, height: 2.75, shape: 'rect' }],
  roofParts: [...T.parts({ spindles: false, shed: SHED }), ...own(), ...K.joinery()],
} satisfies BuildingProfile;
