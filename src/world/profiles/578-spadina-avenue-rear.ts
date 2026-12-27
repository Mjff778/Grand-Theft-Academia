import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { COACH as H, NO_COACH } from './kit/spadina-willcocks-plan.ts';

const STUCCO = '#aea18c', JOINT = '#978b7b', WHITE = '#c6c3ba', FLAT = '#5c6063', TILE = '#8f6a55', FRAME = '#b9b6ad';
const K = houseKit(NO_COACH, { brick: STUCCO, mortar: JOINT, frame: FRAME, sill: WHITE, surface: 'stucco', shade: '#5f574b' }), { slab, on } = K, T = H.terrace, L = H.link, B = H.block;

const roofs = (): RoofPart[] => [
  ...deck(K, H.a0, T.b0, H.a1, T.b1, T.top, TILE, WHITE, 0.85), slab(-20.75, T.b0, -20.55, T.b1, T.top, T.top + 1.2, WHITE), ...deck(K, L.a0, B.b1, H.a1, T.b0 - 0.05, L.top, FLAT, WHITE, 0.6), ...deck(K, B.a0, B.b0, H.a1, B.b1, B.top, FLAT, WHITE, 0.55), slab(-19.4, -29.2, -15.4, -25.8, L.top, L.top + 1.1, STUCCO), slab(-19.5, -29.3, -15.3, -25.7, L.top + 1.1, L.top + 1.2, WHITE),
  slab(-18.8, -36.6, -15.2, -33.2, L.top, L.top + 0.9, STUCCO), slab(-18.9, -36.7, -15.1, -33.1, L.top + 0.9, L.top + 1.0, FLAT), slab(-24.2, -42.0, -22.6, -40.4, B.top, B.top + 0.5, '#8d9497'),
];
const walls = (): RoofPart[] => {
  const lane = K.back(B.a0, H.a1, B.b0), court = K.back(H.a0, L.a0, T.b0), side = K.west(L.a0, B.b1, T.b0), north = K.east(H.a1, B.b0, T.b1), inner = K.front(B.a0, L.a0, B.b1);
  for (const a of [-25.3, -22.4, -19.2, -16.3]) K.sash(lane, a - 0.55, a + 0.55, 4.3, 5.8, { lights: 2, rail: 0 });
  for (const a of [-25.2, -22.3]) for (const y of [1.0, 4.6]) K.sash(court, a - 0.6, a + 0.6, y, y + 1.7, { lights: 2, rail: 0 });
  for (const b of [-34.4, -30.6, -26.4]) for (const y of [0.9, 3.4]) K.sash(side, b - 0.55, b + 0.55, y, y + 1.4, { lights: 2, rail: 0 });
  for (const b of [-41.5, -33, -28, -20]) K.sash(north, b - 0.45, b + 0.45, 3.4, 4.7, { rail: 0 });
  for (const a of [-25.4, -22.6]) K.sash(inner, a - 0.55, a + 0.55, 4.2, 5.7, { lights: 2, rail: 0 });
  return [
    K.course([[H.a1, B.b0], [B.a0, B.b0]], 3.0, 3.18, 0.06, WHITE), ...[-25.0, -21.6, -18.2].flatMap((a) => [on(lane, a - 1.35, a + 1.35, 0.05, 2.45, 0.03, WHITE), on(lane, a - 1.25, a + 1.25, 0.05, 2.35, 0.05, '#a5a197'), ...nearOnly(range(3).map((i) => on(lane, a - 1.25, a + 1.25, 0.6 + i * 0.58, 0.63 + i * 0.58, 0.06, '#7d7a72')))]), ...K.door(lane, -15.9, -15.0, 0.1, 2.3, { frame: WHITE, leaf: '#6b5a48' }), ...K.door(inner, -21.6, -20.7, 0.1, 2.3, { frame: WHITE, leaf: '#6b5a48' }),
  ];
};

export default {
  osm: NO_COACH.osm, name: '578 Spadina Avenue, rear building',
  style: 'blank', wall: STUCCO, roof: FLAT, trim: WHITE, glass: GLASS, surface: 'stucco', mortar: JOINT,
  roofParts: [...roofs(), ...walls(), ...K.joinery()],
} satisfies BuildingProfile;
