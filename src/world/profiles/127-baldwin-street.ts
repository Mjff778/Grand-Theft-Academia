import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { LINE, pairHouse, TILES } from './kit/baldwin-south-pair.ts';
import { dustbin, porchPost, wireFence } from './kit/baldwin-south-pieces.ts';
import { PAIR_A as A, SO_127 } from './kit/baldwin-south-plan.ts';

const PAINT = '#70433d', SEAM = '#58332e', T = pairHouse(SO_127, -1, { wall: PAINT, seam: SEAM, stone: '#5a686c', board: '#c3c3bb', sash: '#c6c5be', porch: '#c9c9c2', base: '#66727a', door: '#4a3830' }), { K } = T, SLATE = '#6f726f';

const rear = (): RoofPart[] => {
  const S = K.back(52.2, 55.65, -22), W = K.west(52.4, -14.4, A.back), N = K.back(52.4, A.party, -14.4), side = K.west(A.party - A.end, A.back, A.main), high = 7.3, low = 6.1, roof: P3[] = [[52.25, -14.6, low], [52.25, A.back, low], [A.party, A.back, high], [A.party, -14.6, high]];
  K.sash(N, 53.2, 54.2, 4.0, 5.5); K.sash(W, -12.4, -11.5, 4.0, 5.4); K.sash(W, -12.4, -11.5, 1.2, 2.6); K.sash(side, -5.6, -4.8, 4.4, 5.9); K.sash(S, 52.8, 53.9, 1.2, 2.4, { rail: 0, lights: 2 });
  return [
    ...K.slope(roof, TILES, LINE, 0.14), K.hull(PAINT, ...[-14.4, -14.25].flatMap((b): P3[] => [[52.4, b, 5.9], [A.party, b, 5.9], [52.4, b, low + 0.02], [A.party, b, high - 0.1]])), K.gutter(52.2, 52.3, -14.6, low, WHITE),
    K.slab(52.05, -22.15, A.party - 0.2, -14.4, 3.88, 4.0, SLATE), ...K.door(S, 54.4, 55.3, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }), ...K.pipe(W, -14.1, 0.2, 5.9, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(54.0, 5.0, 55.3, 9.3, '#a19a8f'), ...wireFence(K, [[51.4, 9.3], [54.0, 9.3]], 1.05), ...wireFence(K, [[55.6, 9.3], [55.6, 4.8]], 0.95), ...dustbin(K, 53.2, 2.9), ...shrub(K, 51.4, 3.0, 0.45, 0.9, 211, ['#4a6232', '#5d7540', '#3d5429']), ...shrub(K, 52.5, 3.3, 0.4, 0.75, 212, ['#4a6232', '#5d7540', '#3d5429']),
  ...nearOnly([K.slab(55.5, 4.75, 55.56, 4.81, 0, 1.0, '#a6aaa8')]),
];

export default {
  osm: SO_127.osm, name: '127 Baldwin Street',
  style: 'blank', wall: PAINT, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(T.X(1.02), A.mid.b), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...T.parts(), T.slab(0, A.mid.b, 0.72, A.mid.b + 0.12, 7.24, 7.38, '#5a686c'), ...porchPost(K, A.party, 3.45, A.floor, 1.32, 3.62, '#c9c9c2'), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
