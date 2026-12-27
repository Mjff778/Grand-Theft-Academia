import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { G588 as G, NO_G588 } from './kit/spadina-willcocks-plan.ts';

const BOARD = '#857868', LINE = '#635849', DOOR = '#5b4544', FRAME = '#6d6152';
const K = houseKit(NO_G588, { brick: BOARD, mortar: LINE, frame: FRAME, sill: false, surface: 'siding' }), L = K.back(G.a0, G.a1, G.b0), c = (G.a0 + G.a1) / 2, y = G.top;
const parts = (): RoofPart[] => [
  ...deck(K, G.a0, G.b0, G.a1, G.b1, y, '#8a7f70', LINE, 0.1),
  K.course([[G.a1, G.b1], [G.a1, G.b0], [G.a0, G.b0], [G.a0, G.b1]], y - 0.05, G.screen, 0, BOARD, 'siding', LINE, { depth: 0.08 }), K.course([[G.a1, G.b1], [G.a1, G.b0], [G.a0, G.b0], [G.a0, G.b1]], G.screen - 0.02, G.screen + 0.06, 0.05, FRAME), ...K.fence([[G.a0 + 0.1, G.b1 - 0.1, y + 0.05], [G.a1 - 0.1, G.b1 - 0.1, y + 0.05]], 1.0, FRAME, { pitch: 0.14, width: 0.05 }),
  K.on(L, c - 2.5, c + 2.5, 0.02, 2.4, 0.03, FRAME), K.on(L, c - 2.4, c + 2.4, 0.04, 2.3, 0.05, DOOR), ...nearOnly([...range(3).map((i) => K.on(L, c - 2.4, c + 2.4, 0.58 + i * 0.56, 0.61 + i * 0.56, 0.06, '#3f2f2e')), ...range(4).map((i) => K.on(L, G.a0 + 0.1 + i * ((G.a1 - G.a0 - 0.2) / 3) - 0.05, G.a0 + 0.1 + i * ((G.a1 - G.a0 - 0.2) / 3) + 0.05, y, G.screen, 0.05, FRAME))]), ...K.door(K.front(G.a0, G.a1, G.b1), 13.6, 14.5, 0.1, 2.15, { frame: FRAME, leaf: '#6f665c' }),
];

export default { osm: NO_G588.osm, name: '588 Spadina Avenue, garage', style: 'blank', wall: BOARD, roof: '#8a7f70', trim: FRAME, glass: GLASS, surface: 'siding', mortar: LINE, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
