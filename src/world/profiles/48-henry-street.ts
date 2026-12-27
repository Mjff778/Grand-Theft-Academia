import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { COAT, outerHouse, WHITE } from './kit/henry-west-outer.ts';
import { BLOCKS_48 as B, H48 as H, NO_48 } from './kit/henry-west-south-plan.ts';

const PALE = '#aeb0ae';
const h = outerHouse(NO_48, H), { K, X, wall } = h;
rear(h.T, B[0]!.b, H.end, [[1.3, 7.3, 8.8], [3.6, 7.3, 8.8]]); rear(h.T, B[1]!.b, H.end, [[1.2, 4.2, 5.8], [3.6, 4.2, 5.8]]); rear(h.T, B[2]!.b, H.end, [[2.6, 1.0, 2.3, 1.4]]); flank(h.T, H.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]], 0.08); flank(h.T, 4.85, [[-5.4, 4.0, 5.5], [-9.6, 1.2, 2.8]], 0.1);

export default {
  osm: NO_48.osm, name: '48 Henry Street', style: 'blank', wall: PALE, roof: '#6d7073', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#9b9d9b',
  doors: [{ wall: h.doorAt(1.05), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ stained: false }), ...h.roof({ attic: 1.86, deep: 0.34 }), K.course([[X(H.end), H.back], [X(H.end), H.wall]], 0, 6.95, 0.05, PALE, 'painted-brick', '#9b9d9b'), h.H(PALE, ...[H.end - 0.05, H.end + 0.045].flatMap((d): P3[] => [[d, H.back, 6.9], [d, H.wall, 6.9], [d, H.ridge.b, H.ridge.y - 0.22]])), ...h.brim(), ...h.porch({ posts: [1.72], step: '#8a4f45', worn: '#9b5f54' }), ...h.door(0.6, 1.52, 2.85, '#94703f', { frame: WHITE, panes: [[0.12, 0.76, 0.3, 0.9], [0.32, 0.76, 0.49, 0.93], [0.51, 0.76, 0.68, 0.93], [0.7, 0.76, 0.88, 0.9]] }),
    ...h.flat(0, h.h.back, H.end, 0.6, 9.6, '#5f6366', '#8f8e8a'), ...stepsBack(h.T, B, h.h.back, [{ deck: '#5f6366', rim: '#8f8e8a', coat: COAT }, { deck: '#6b7278', rim: '#9a9995', coat: COAT, party: true }, { deck: '#6b6d6e', rim: '#8f8c86', coat: COAT }]), ...h.light('front', 1.55, 2.15, 8.5, 9.3), ...K.stack(X(5.35), -0.6, 0.6, 0.8, 9.0, 11.4, '#94624f', '#7f5444', '#7a5546', 1),
    K.paving(X(2.0), 7.0, X(5.0), 11.85, '#8f867c'), soil(h.T, 0.1, 7.1, 1.75, 8.4), ...shrub(K, X(0.85), 7.75, 0.75, 0.95, 481), K.slab(X(4.4), 7.3, X(3.4), 7.75, 0, 0.42, '#6b6a63'), ...K.pipe(wall, X(2.05), 4.3, 6.8, '#b1b0ac', 0.3), ...K.pipe(wall, X(5.62), 0.2, 6.8, '#b1b0ac', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
