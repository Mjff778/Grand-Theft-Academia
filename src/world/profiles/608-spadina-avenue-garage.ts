import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';
import { G608 as G, NO_G608 } from './kit/spadina-harbord-plan.ts';

const BOARDS = '#8a8c88', SEAM = '#6f716e', TILES = '#4d4f51', LINE = '#3a3c3e', WHITE = '#c9c9c4';
const K = houseKit(NO_G608, { brick: BOARDS, mortar: SEAM, frame: WHITE, sill: false, surface: 'siding' }), { on, hull } = K, B = K.back(G.a0, G.a1, G.b0), F = K.front(G.a0, G.a1, G.b1), c = (G.b0 + G.b1) / 2, half = (G.b1 - G.b0) / 2 + 0.35;
const parts = (): RoofPart[] => {
  K.sash(F, 24.4, 25.4, 1.1, 2.1); K.sash(F, 28.6, 29.6, 1.1, 2.1);
  return [
    ...K.pitched('a', c, c - half, c + half, G.a0 - 0.25, G.a1 + 0.25, G.ridge, G.eave - 0.05, TILES, LINE, { thick: 0.14 }), ...([[[G.a1, G.b1], [G.a1, G.b0]], [[G.a0, G.b0], [G.a0, G.b1]]] as const).flatMap(([l, r]) => peak(K, l, r, { at: c, half, foot: G.eave - 0.05, y: G.ridge }, G.eave - 0.08, BOARDS, 'siding', SEAM)),
    ...range(3).flatMap((i) => { const a = G.a0 + 0.35 + i * 2.8; return [on(B, a, a + 2.5, 0.02, 2.35, 0.05, '#6b6d69'), on(B, a + 0.08, a + 2.42, 0.02, 2.28, 0.07, WHITE), ...range(3).map((j) => on(B, a + 0.08, a + 2.42, 0.55 + j * 0.57, 0.58 + j * 0.57, 0.078, '#a5a5a0'))]; }),
    ...K.door(F, 26.4, 27.3, 0.05, 2.1, { frame: '#a9a9a4', leaf: '#5f625f' }), ...([1, -1] as const).map((k) => hull('#6d6f6b', ...[G.a0 - 0.25, G.a1 + 0.25].flatMap((a): P3[] => [[a, c + k * half, G.eave - 0.03], [a, c + k * (half + 0.08), G.eave - 0.03], [a, c + k * half, G.eave - 0.16]]))),
  ];
};
export default {
  osm: NO_G608.osm, name: 'Garage behind 608 Spadina Avenue',
  style: 'blank', wall: BOARDS, roof: TILES, trim: WHITE, glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [...parts(), ...K.joinery()],
} satisfies BuildingProfile;
