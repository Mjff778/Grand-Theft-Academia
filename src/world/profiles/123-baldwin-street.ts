import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { gothicHouse, PAINT, SEAM, TILES } from './kit/baldwin-south-gothic.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { PAIR_B as B, SO_123 } from './kit/baldwin-south-plan.ts';

const T = gothicHouse(SO_123, -1, '#a9a79c'), { K } = T, end = B.party - B.end, WILD = ['#506b33', '#6a8242', '#3d5429'] as const;

const own = (): RoofPart[] => [
  ...K.stack(end + 0.42, -1.0, 0.44, 0.44, 7.6, 10.6, '#8b7f72', '#75695e', '#7c7167', 0), K.paving(41.2, 4.6, 42.4, 9.3, '#a39c90'), ...wireFence(K, [[38.6, 9.3], [41.1, 9.3]], 1.05), ...dustbin(K, 40.3, 2.75),
  ...shrub(K, 40.5, 4.0, 0.55, 1.35, 231, WILD), ...shrub(K, 39.2, 5.4, 0.6, 1.0, 232, WILD), ...shrub(K, 37.4, 3.1, 0.5, 0.8, 233, WILD), ...shrub(K, 39.9, 7.4, 0.6, 0.9, 234, WILD), ...shrub(K, 39.2, 8.3, 0.45, 0.75, 235, WILD),
];

export default {
  osm: SO_123.osm, name: '123 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(T.X(0.92), B.mid), width: 0.7, height: 2.75, shape: 'rect' }],
  roofParts: [...T.parts({ spindles: true, shed: '#b9bbb8' }), ...own(), ...K.joinery()],
} satisfies BuildingProfile;
