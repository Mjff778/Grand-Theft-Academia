import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { NO_110, TWINS } from './kit/baldwin-north-plan.ts';
import { BOARD, BRICK, MORTAR, TILES, twinHouse } from './kit/baldwin-north-twins.ts';
import { GLASS, WHITE } from './kit/baldwin-north-pieces.ts';

const T = twinHouse(NO_110, 1, 4.55), { K } = T, m = TWINS.party, f = TWINS.floor, e = TWINS.edge;

const steps = (): RoofPart[] => [
  K.slab(m - 1.95, TWINS.front - 0.05, m + 1.95, e, 0, f, '#a9aaa4'), K.slab(m - 1.95, TWINS.front, m + 1.95, e + 0.03, f - 0.04, f + 0.004, BOARD), ...K.flight(m - 1.18, m + 1.18, e, f, 7, 0.24, BOARD, '#9b9c95'),
  ...[-1.22, 1.22].flatMap((d) => K.fence([[m + d, 3.36, f], [m + d, 4.85, 0.12]], 0.86, WHITE, { pitch: 0.14, width: 0.03, thick: 0.03 })), K.paving(37.3, 5.1, 39.2, 9.35, '#9c988e'),
  ...T.shrub(3.0, 4.6, 0.75, 1.15, 61), ...T.shrub(4.4, 4.5, 0.7, 1.0, 62), ...T.shrub(2.2, 5.3, 0.5, 0.6, 63), ...T.shrub(3.7, 5.4, 0.6, 0.75, 64),
];

export default {
  osm: NO_110.osm, name: '110 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(T.X(0.89), TWINS.front), width: 0.9, height: 3.9, shape: 'rect' }],
  roofParts: [...T.parts(), ...T.post(), ...steps(), ...K.joinery()],
} satisfies BuildingProfile;
