import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { forward, GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { G586 as G, NO_G586 } from './kit/spadina-willcocks-plan.ts';

const BLOCK = '#96897a', SEAM = '#82766a', BAND = '#4a3a31', BEIGE = '#a99c86';
const K = houseKit(NO_G586, { brick: BLOCK, mortar: SEAM, frame: BAND, sill: false }), L = K.back(G.a0, G.a1, G.b0), c = (G.a0 + G.a1) / 2, y = G.top;
const parts = (): RoofPart[] => [
  ...deck(K, G.a0, G.b0, G.a1, G.b1, y, '#8f8a80', BAND, 0.12), ...nearOnly(range(9).map((i) => K.slab(G.a0 + 0.15, G.b0 + 0.7 + i * 0.7, G.a1 - 0.15, G.b0 + 0.72 + i * 0.7, y, y + 0.045, '#6f6a61'))), K.course([[G.a1, G.b0], [G.a0, G.b0]], 2.3, y + 0.1, 0.07, BAND, 'siding', '#3a2d26'), ...houseNumber(forward(L.F, 0.07), L.s(c), 2.42, 0.24, '586', '#c9c7bf', 0.015),
  K.on(L, c - 2.45, c + 2.45, 0.03, 2.28, 0.05, BEIGE), ...nearOnly([...range(3).map((i) => K.on(L, c - 2.45, c + 2.45, 0.57 + i * 0.55, 0.6 + i * 0.55, 0.06, '#857a68')), ...range(4).flatMap((i) => range(4).map((j) => K.on(L, c - 2.3 + i * 1.18, c - 1.35 + i * 1.18, 0.14 + j * 0.55, 0.46 + j * 0.55, 0.058, '#b3a690')))]), ...K.door(K.front(G.a0, G.a1, G.b1), 7.3, 8.2, 0.1, 2.15, { frame: BAND, leaf: '#6f665c' }),
];

export default { osm: NO_G586.osm, name: '586 Spadina Avenue, garage', style: 'blank', wall: BLOCK, roof: '#8f8a80', trim: BAND, glass: GLASS, surface: 'stucco', mortar: SEAM, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
