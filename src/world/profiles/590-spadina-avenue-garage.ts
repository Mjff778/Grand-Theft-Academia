import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { G590 as G, NO_G590 } from './kit/spadina-willcocks-plan.ts';

const WALL = '#7a7168', SEAM = '#686058', RIM = '#43352e', WHITE = '#c9c7bf';
const K = houseKit(NO_G590, { brick: WALL, mortar: SEAM, frame: WHITE, sill: false }), L = K.back(G.a0, G.a1, G.b0), c = (G.a0 + G.a1) / 2;
const parts = (): RoofPart[] => [
  ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#55585a', RIM, 0.14), K.course([[G.a1, G.b0], [G.a0, G.b0]], G.top - 0.42, G.top - 0.1, 0.05, RIM), K.on(L, c - 2.55, c + 2.55, 2.3, G.top - 0.42, 0.04, WHITE), K.on(L, c - 2.5, c + 2.5, 0.04, 2.25, 0.05, '#bdbbb3'), ...nearOnly([...range(3).map((i) => K.on(L, c - 2.5, c + 2.5, 0.56 + i * 0.55, 0.59 + i * 0.55, 0.06, '#8d8b84')), ...range(7).map((i) => K.on(L, c - 2.51 + i * 0.71, c - 2.48 + i * 0.71, 0.06, 2.22, 0.058, '#a3a19a'))]),
  ...K.door(K.front(G.a0, G.a1, G.b1), 25.2, 26.1, 0.1, 2.15, { frame: WHITE, leaf: '#6f665c' }),
];

export default { osm: NO_G590.osm, name: '590 Spadina Avenue, garage', style: 'blank', wall: WALL, roof: '#55585a', trim: WHITE, glass: GLASS, surface: 'stucco', mortar: SEAM, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
