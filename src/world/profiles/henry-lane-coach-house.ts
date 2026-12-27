import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { outhouse } from './kit/cecil-south-row.ts';
import { COACH as G } from './kit/henry-west-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const BRICK = '#8b6a55', SEAM = '#7a5b48', BOARD = '#4a3630', GAP = '#382822', FRAME = '#a79c84', DOOR = '#3c3a2c';
const g = garageKit(G, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: false }), { K, F, L } = g, S = { F, s: (x: number) => x }, top = G.top;

export default {
  osm: G.osm, name: 'Coach house behind 64 Henry Street', style: 'blank', wall: BRICK, roof: '#4d4a49', trim: BOARD, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [
    ...outhouse(K, G.a0, G.b0, G.a1, G.b1, top, G.ridge, { tiles: '#4d4a49', line: '#3f3c3b' }, BRICK, '#3d322d', { along: 'a' }), K.course([[G.a1, G.b0], [G.a0, G.b0]], 0, top, 0.08, BOARD), ...nearOnly(range(34).map((i) => K.on(S, 0.1 + (i * (L - 0.2)) / 33, 0.115 + (i * (L - 0.2)) / 33, 2.42, top - 0.02, 0.055, GAP))),
    ...g.door(0.55, 4.7, 2.3, DOOR, '#2c2b20', '#4d3c31', 5, 4), ...nearOnly(painted(F, [...scrawl(0.7, 2.6, 0.5, 2.0, 5, 0.035, 3), ...scrawl(2.9, 4.6, 1.2, 1.95, 4, 0.05, 11), ...scrawl(3.0, 4.4, 0.3, 1.0, 3, 0.03, 19)], '#a7aaa6', 0.1)), K.on(S, 0.2, L - 0.2, 2.36, 2.42, 0.09, '#8d8f8c'),
    K.on(S, 2.1, 3.4, 3.0, 3.85, 0.12, '#b9b9b4'), ...nearOnly([K.on(S, 2.5, 3.0, 3.1, 3.14, 0.13, '#97534c'), K.on(S, 2.5, 3.0, 3.42, 3.46, 0.13, '#97534c'), K.on(S, 2.5, 2.54, 3.1, 3.46, 0.13, '#97534c'), K.on(S, 2.96, 3.0, 3.1, 3.46, 0.13, '#97534c')]),
    ...(K.sash({ F: K.lift(g.lane, 0.05).F, s: S.s }, 1.3, 3.9, 4.45, 5.45, { rail: 0, lights: 3 }), []), ...(K.sash(K.lift(K.front(G.a0, G.a1, G.b1), 0.03), G.a0 + 3.2, G.a0 + 4.6, 3.6, 4.9), []), ...g.yard('#5b4a40', FRAME), ...K.joinery(),
  ],
} satisfies BuildingProfile;
