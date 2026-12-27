import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { eastHouse, low, ribbed } from './kit/henry-east-south-pieces.ts';
import { H13 as H, NO_13 } from './kit/henry-east-south-plan.ts';

const PAINT = '#693534', SEAM = '#5a2d2c', WHITE = '#cccac4', BROWN = '#463730', TILES = { tiles: '#7b6a5a', line: '#69594b' }, STONE = '#9a968d', BRICK = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, STUCCO = { colour: '#b3a58d', kind: 'stucco' as const, mortar: '#a4967f' };
const T = eastHouse(NO_13, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, H.S), { K, slab, skin } = T, F = T.face(H.wall), B = T.face(H.face), P = H.porch, y = H.floor, [l, r] = H.bay, f = P.b - 0.25;

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.5, BRICK), skin([[l, H.wall], [l, H.face], [r, H.face], [r, H.wall]], 0, 6.65, BRICK), ...T.slopes(H.a0 - 0.15, H.a1 + 0.15, H.wall, TILES, BROWN, '#3c302a', [H.gable.a - H.gable.half, H.gable.a + H.gable.half, 4.9]), ...T.crest(H.gable, H.face, TILES, { board: BROWN, deep: 0.32, over: 0.36, fill: BRICK, ledge: false }),
  ...T.twin(B, 139.4, 140.98, 4.3, 6.15, 0.16, WHITE, STONE), ...T.twin(B, 139.4, 140.94, 1.5, 3.05, 0.16, WHITE, STONE), ...low(K, F, 142.8, 143.7, 4.35, 6.0, { frame: WHITE, ring: '#6c4340', sill: STONE }), ...low(K, K.lift(B, 0.06), 139.98, 140.44, 7.3, 8.0, { frame: WHITE, ring: '#6c4340', sill: STONE }),
  ...T.door(F, 142.72, 143.72, y, 3.05, { frame: WHITE, leaf: '#bdbab3' }), ...T.fanlight(F, 143.22, 2.5, 0.3, GLASS), ...T.end(H.a0, -1, 0.9, H.wall, BRICK), ...T.end(H.a1, 1, 0.9, H.wall, STUCCO), ...T.rake(H.a0 - 0.15, -1, BROWN), ...T.rake(H.a1 + 0.15, 1, BROWN), skin([[H.a0, 0.9], [H.a0, H.wall]], 0, 6.5, BRICK), skin([[H.a1, H.wall], [H.a1, 0.9]], 0, 6.5, STUCCO),
];
const porch = (): RoofPart[] => {
  const S = K.front(100, 200, f + 0.08);
  return [
    slab(P.a0 + 0.1, H.wall, P.a1 - 0.1, P.b, 0, y, '#8a867e'), ...T.flight(142.85, 144.15, P.b, y, 5, 0.28, STONE), ...ribbed(K, P.a0, P.a1, H.wall, P.b, 3.02, 3.45, WHITE, '#b2b0aa', '#3f3c3b'), ...[138.55, 142.5, 144.5].flatMap((a) => pillar(K, a, f, 1.66, 3.04, WHITE, [PAINT, SEAM, '#aaa69d'], 0.12, 0.42)),
    slab(138.78, f - 0.04, 142.27, f + 0.04, y + 0.06, y + 0.92, '#8c5f40'), slab(138.76, f - 0.08, 142.29, f + 0.08, y + 0.9, y + 0.97, '#7a5237'), ...nearOnly(range(22).map((i) => K.on(S, 138.9 + i * 0.158, 138.915 + i * 0.158, y + 0.08, y + 0.88, -0.03, '#6b4830', -0.06))), ...K.fence([[142.8, P.b, y], [142.8, P.b + 1.15, 0.2]], 0.85, '#2a2b2d'), ...K.fence([[144.2, P.b, y], [144.2, P.b + 1.15, 0.2]], 0.85, '#2a2b2d'),
    ...houseNumber(K.front(100, 200, f + 0.21).F, 44.5, 1.2, 0.17, '13', '#d8d5cc', 0.012),
  ];
};
const behind = (): RoofPart[] => {
  T.lights(T.right(H.a1), [[3.0, 4.4, 5.9, 0.4], [-2.0, 7.1, 8.4, 0.4], [-6.5, 7.1, 8.4, 0.4], [-2.0, 4.2, 5.6, 0.4], [-6.5, 4.2, 5.6, 0.4], [-6.5, 1.2, 2.6, 0.4]]); T.lights(T.left(H.a0), [[2.6, 4.4, 5.9, 0.4], [-3.0, 4.2, 5.6, 0.4], [-7.0, 7.1, 8.4, 0.4]]);
  const IRON = '#2a2b2d', s = 140.9, q = H.mid.b, base = H.mid.top + 0.1;
  return [
    ...T.rear(H.a0, H.a1, H.back, H.flat, STUCCO, { deck: '#6d6a66', rim: '#59463b', from: 0.9, at: [139.8, 143.2], rows: [[7.0, 8.4]] }), ...T.rear(138.4, H.a1, q, H.mid.top, STUCCO, { deck: '#6d6a66', rim: '#59463b', from: H.back, at: [139.8, 143.2], rows: [[3.9, 5.3]] }), ...T.rear(138.4, H.a1, H.low.b, H.low.top, { colour: '#a08a63', kind: 'brick', mortar: '#8f7b57' }, { deck: '#6d6a66', rim: '#59463b', from: q, at: [140.0, 143.4], rows: [[0.9, 2.3]] }),
    ...T.frontLight(142.5, 143.5, 1.7, 2.6), ...K.fence([[138.6, q + 0.15, base], [H.a1 - 0.15, q + 0.15, base], [H.a1 - 0.15, H.back - 0.1, base]], 1.0, IRON), ...K.door(T.rearFace(H.back), s, s + 0.85, base, base + 2.05, { frame: WHITE, leaf: '#8a8880' }),
    ...range(9).map((i) => slab(s + i * 0.3, q - 0.95, s + i * 0.3 + 0.3, q - 0.12, H.mid.top - 0.33 * (i + 1), H.mid.top - 0.33 * (i + 1) + 0.05, IRON)), ...K.fence([[s, q - 0.95, H.mid.top - 0.2], [s + 2.7, q - 0.95, H.low.top + 0.1]], 0.95, IRON), slab(s - 0.95, q - 0.95, s, q, H.mid.top - 0.05, H.mid.top + 0.03, IRON),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(142.8, 8.8, 144.2, 11.9, '#97938b'), slab(137.4, 7.6, 141.5, 9.0, 0, 0.11, '#6a5d4b'), ...K.boards([137.45, 8.95], [141.45, 8.95], 1.0, '#7c6a55', '#5f5040'), ...K.boards([141.45, 8.95], [141.45, 7.65], 1.0, '#7c6a55', '#5f5040'), ...[138.1, 139.4, 140.7].flatMap((a) => [slab(a - 0.45, 8.99, a + 0.45, 9.22, 0.66, 0.94, '#aeb089'), ...nearOnly([slab(a - 0.4, 9.02, a + 0.4, 9.19, 0.94, 0.97, '#4d4032')])]),
  ...K.boards([145.0, 4.6], [146.65, 4.6], 1.75, '#7a6753', '#64543f'), ...nearOnly([K.on(K.front(100, 200, 4.63), 145.6, 146.1, 1.1, 1.45, 0.02, '#c9c7c0')]),
];
export default {
  osm: NO_13.osm, name: '13 Henry Street', style: 'blank', wall: PAINT, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(143.22, H.wall), width: 1.0, height: 2.1, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
