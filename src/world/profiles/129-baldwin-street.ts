import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { LINE, pairHouse, sharedLight, TILES } from './kit/baldwin-south-pair.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { PAIR_A as A, SO_129 } from './kit/baldwin-south-plan.ts';

const PAINT = '#6a727c', SEAM = '#535c68', T = pairHouse(SO_129, 1, { wall: PAINT, seam: SEAM, stone: '#59646d', board: '#7b8590', sash: '#23262a', porch: '#747e8a', base: '#5d6770', door: '#25262a' }), { K } = T, SLATE = '#6f726f';

const rear = (): RoofPart[] => {
  const N = K.back(56.7, 60.7, -14.4), W = K.east(A.party + A.end, A.back, A.main), E = K.east(60.7, -14.4, A.back), S = K.back(A.party, 57.9, -22);
  K.sash(N, 57.4, 58.5, 7.2, 8.6); K.sash(N, 59.2, 60.1, 7.2, 8.6); K.sash(N, 58.6, 59.6, 4.3, 5.7); K.sash(W, -3.0, -2.2, 4.6, 6.0); K.sash(E, -12.2, -11.3, 4.4, 5.8);
  return [
    K.slab(A.party, A.back - 0.08, A.party + A.end + 0.08, A.ridge.b, 9.48, 9.6, SLATE), K.slab(56.6, -14.5, 60.8, A.back, 9.48, 9.6, SLATE), K.course([[60.7, A.back], [60.7, -14.4], [56.7, -14.4], [56.7, A.back]], 9.3, 9.52, 0.08, '#c4c6c4'),
    K.hull(TILES, ...[-14.5, A.back].flatMap((b): P3[] => [[A.party, b, 7.3], [56.7, b, 7.5], [A.party, b, 6.9], [56.7, b, 6.9]])),
    K.slab(A.party - 0.2, -22.15, 58.0, -14.4, 3.88, 4.0, SLATE), ...K.door(S, 56.6, 57.5, 0.02, 2.1, { frame: WHITE, leaf: '#8a8d8c' }), ...K.pipe(E, -14.0, 0.2, 9.3, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.bed(61.7, 8.2, '#7b7466'), K.paving(57.2, 5.0, 58.4, 9.3, '#a19a8f', 0.12), ...K.fence([[59.1, 9.3, 0.02], [62.4, 9.3, 0.02], [62.4, 7.0, 0.02]], 1.05, IRON, { pitch: 0.15, width: 0.025 }), ...dustbin(K, 62.2, 2.6), ...dustbin(K, 62.1, 3.2), ...dustbin(K, 61.9, 3.8, '#1f3f6b'), ...dustbin(K, 61.35, 4.2, '#2f5135'),
  ...nearOnly([K.slab(59.2, 3.2, 59.7, 3.55, 0, 0.42, '#7b6a55')]), ...shrub(K, 59.45, 3.38, 0.35, 0.75, 201), ...shrub(K, 60.6, 2.5, 0.35, 0.4, 202),
];

export default {
  osm: SO_129.osm, name: '129 Baldwin Street',
  style: 'blank', wall: PAINT, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(T.X(1.02), A.mid.b), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...T.parts(), ...sharedLight(T), T.slab(0, A.mid.b, 0.72, A.mid.b + 0.12, 7.24, 7.38, '#59646d'), ...rear(), ...yard(), K.slates([[[A.party, -14.5, 7.31], [56.7, -14.5, 7.51], [56.7, A.back, 7.51], [A.party, A.back, 7.31]]], 0.2, LINE), ...K.joinery()],
} satisfies BuildingProfile;
