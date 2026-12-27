import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, nearOnly, type Kit } from './kit/baldwin-north-pieces.ts';
import { NO_MIDDLE, SLABS } from './kit/college-beverley-plan.ts';
import { BRICK, CREAM, flats, MORTAR, STONE, WHITE } from './kit/college-court.ts';

const boiler = (K: Kit): RoofPart[] => {
  const { a0, a1, b0, b1, top } = SLABS.boiler, B = K.back(a0, a1, b0), W = K.west(a0, b0, b1), E = K.east(a1, b0, b1);
  return [
    K.course([[a1, b1], [a1, b0], [a0, b0], [a0, b1]], 0, 2.4, 0.05, CREAM), K.course([[a1, b1], [a1, b0], [a0, b0], [a0, b1]], top - 0.3, top + 0.35, 0.12, WHITE, undefined, undefined, { depth: 0.4 }), K.slab(a0 + 0.2, b0 + 0.2, a1 - 0.2, b1, top, top + 0.06, '#cfccc4'),
    K.block4(39.9, b0 + 0.6, 41.3, b0 + 2.0, top, 13.4, BRICK, 'brick', MORTAR), K.slab(39.8, b0 + 0.5, 41.4, b0 + 2.1, 13.3, 13.6, STONE), K.slab(25.6, -57.6, a0, -52.3, 1.44, 1.56, '#b1ada3'), K.slab(a1, -57.6, 44.4, -52.7, 2.34, 2.46, '#b1ada3'),
    ...[2.2, 5.4, 8.8].map((s) => bar(B.F, s, s + 1.5, 3.4, 5.2, 0.06, '#3b464e')), bar(W.F, 1.6, 3.0, 3.2, 4.9, 0.06, '#3b464e'), bar(E.F, 1.8, 3.2, 3.2, 4.9, 0.06, '#3b464e'), ...nearOnly([2.2, 5.4, 8.8].flatMap((s) => [bar(B.F, s - 0.1, s + 1.6, 3.26, 3.4, 0.12, STONE), bar(B.F, s + 0.72, s + 0.78, 3.4, 5.2, 0.1, WHITE)])),
  ];
};
export default flats(NO_MIDDLE, 1, { east: true, steps: false, name: '215 College Street', extra: boiler }) satisfies BuildingProfile;
