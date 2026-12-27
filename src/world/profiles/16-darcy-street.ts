import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { carved } from './kit/baldwin-north-gables.ts';
import { GLASS, LINING, shrub } from './kit/baldwin-north-pieces.ts';
import { wing } from './kit/darcy-mansards.ts';
import { H16 as H, NO_16 } from './kit/darcy-mccaul-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';

const BRICK = '#76493b', SEAM = '#94796b', WHITE = '#c8c7c1', GREY = { tiles: '#5b6163', line: '#4b5052' }, BROWN = { tiles: '#7d6a58', line: '#6a5949' }, BOARD = '#908a7e', RAIL = '#8a3f3c', RUST = '#6b3a37';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, G = H.gable, P = H.porch;
const T = westHouse(NO_16, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8a5a4c' }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall);
const front = (): RoofPart[] => {
  for (const [p, q, y0, y1] of [[-24.05, -23.3, 4.3, 5.98], [-22.27, -21.48, 4.3, 5.98], [-20.5, -19.75, 4.3, 5.98], [-24.08, -23.25, 1.1, 3.0], [-22.3, -21.5, 1.1, 3.0]] as const) K.sash(F, p, q, y0, y1);
  K.sash(F, G.a - 0.32, G.a + 0.32, 6.85, 7.6, { sill: WHITE });
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back], [H.a0, H.back], [H.a0, H.wall]], 0, 6.5, COAT), ...T.door(F, -20.55, -19.7, H.floor, 2.75, { frame: '#3f322d', leaf: '#5a3f33', light: 0.4, panes: [[0.12, 0.62, 0.45, 0.92], [0.55, 0.62, 0.88, 0.92]] }), ...houseNumber(F.F, F.s(-19.45), 2.15, 0.16, '16', '#2b2c2d', 0.02), K.on(F, -19.6, -19.3, 2.08, 2.38, 0.015, '#b59a3f'),
    ...T.slopes(H.a0, H.a1, H.wall, GREY, WHITE, WHITE, [G.a - G.half, G.a + G.half, H.wall]), ...T.crest(G, H.wall, GREY, { board: BOARD, deep: 0.26, over: 0.36, fill: COAT, ledge: false }), ...carved(K.lift(K.front(H.a0, H.a1, H.wall), 0.4).F, K.front(H.a0, H.a1, H.wall).s(G.a), G, 0.22, [[0, 1.1], [0.1, 1.1], [0.16, 0.86], [0.42, 1.25], [0.7, 1.95], [0.95, 2.4]], -0.03, 0.03, BOARD),
    ...T.end(H.a0, -1, H.back, H.wall, COAT), ...T.end(H.a1, 1, H.back, H.wall, COAT), ...T.rake(H.a0, -1, WHITE, 0.14), ...T.rake(H.a1, 1, WHITE, 0.14), ...K.pipe(F, -24.25, 0.3, 6.2, WHITE, 0.25), ...K.pipe(F, -19.27, 0.3, 6.2, WHITE, 0.25),
  ];
};
const porch = (): RoofPart[] => [
  slab(P.a0, H.wall, P.a1, P.b + 0.05, P.y, P.y + 0.12, WHITE), slab(P.a0 + 0.05, H.wall, P.a1 - 0.05, P.b, P.y - 0.05, P.y, LINING), slab(P.a0, P.b, P.a1, P.b + 0.08, P.y - 0.1, P.y + 0.14, WHITE), ...[-24.2, -22.75, -20.95, -19.2].map((a) => slab(a - 0.03, P.b - 0.1, a + 0.03, P.b - 0.04, H.floor, P.y, RUST)), slab(-24.3, H.wall, -19.2, P.b, 0, H.floor, '#9a958b'), slab(-20.75, P.b - 0.05, -19.4, P.b + 0.3, 0, 0.17, '#9a958b'),
  ...K.fence([[-24.2, P.b - 0.08, H.floor], [-20.95, P.b - 0.08, H.floor]], 0.9, RAIL, { pitch: 0.15 }), ...K.fence([[-24.25, P.b + 0.1, 0], [-24.25, 1.72, 0], [-20.85, 1.72, 0], [-20.85, P.b + 0.1, 0]], 1.0, RAIL, { pitch: 0.17 }), ...K.fence([[-19.25, 1.72, 0], [-19.25, P.b + 0.1, 0]], 1.0, RAIL, { pitch: 0.17 }),
  slab(-24.2, P.b + 0.1, -20.9, 1.88, 0, 0.1, '#6d6350'), K.paving(-20.6, -4.0, -19.35, 1.8, '#928e86', 0.12), ...[[-23.6, 0.9, '#8a4f38'], [-23.0, 1.1, '#3a3d40'], [-22.3, 0.8, '#7b4a36'], [-21.6, 1.1, '#3a3d40'], [-23.8, -0.3, '#8a4f38']].flatMap(([a, b, c]) => [slab(+a! - 0.17, +b! - 0.17, +a! + 0.17, +b! + 0.17, 0, 0.32, String(c)), ...shrub(K, +a!, +b!, 0.2, 0.55, Math.round(-(+a!) * 10))]), slab(-22.3, -2.6, -21.4, -1.9, 0, 0.85, '#34373a'),
];
const behind = (): RoofPart[] => {
  const R = H.rear, L = H.low; K.sash(T.rearFace(L.b), -21.6, -20.6, 1.2, 2.5, { sill: false }); K.sash(T.rearFace(L.b), -21.6, -20.6, 3.2, 4.2, { sill: false });
  return [...wing(T, R, H.back + 0.1, COAT, BROWN, WHITE, GREY), ...T.rear(L.a0, L.a1, L.b, L.top, { colour: '#8b7f70', kind: 'siding', mortar: '#786d5f' }, { deck: '#7a6856', rim: '#8f8b83', from: R.b })];
};
export default {
  osm: NO_16.osm, name: "16 D'Arcy Street", style: 'blank', wall: BRICK, roof: GREY.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-20.12, H.wall), width: 0.9, height: 2.75, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
