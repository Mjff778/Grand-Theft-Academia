import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { eastHouse, low } from './kit/henry-east-south-pieces.ts';
import { H5 as H, NO_5 } from './kit/henry-east-south-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights, doubleDoor, skirt } from './kit/ross-gables.ts';
import { cornice } from './kit/spadina-crescent-pieces.ts';

const RED = '#874737', SEAM = '#743d30', DARK = '#6f3a2e', WHITE = '#cfcdc7', TILES = { tiles: '#4d4e52', line: '#404145' }, STONE = '#a19c92', BUFF = '#b09a78', WOOD = '#7b6752', BRICK = { colour: RED, kind: 'brick' as const, mortar: SEAM };
const T = eastHouse(NO_5, { brick: RED, mortar: SEAM, frame: WHITE, sill: STONE }, H.S), { K, slab, skin, hull } = T, F = T.face(H.wall), P = H.porch, y = H.floor, f = P.b - 0.25;

const front = (): RoofPart[] => {
  const D = K.lift(F, 0.02);
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 7.35, BRICK), skin(H.bay, 0, 3.95, BRICK), ...bayLights(K, H.bay, [[1.6, 3.45]], { half: 0.5, side: 0.32, frame: WHITE, sill: STONE, arch: [WHITE, DARK] }, 0.1), ...skirt(K, H.bay, H.wall, 4.1, 4.75, TILES, WHITE), ...low(K, F, 162.35, 163.35, 5.15, 6.75, { frame: WHITE, ring: DARK, sill: STONE }), ...low(K, F, 165.12, 166.2, 5.15, 6.75, { frame: WHITE, ring: DARK, sill: STONE }),
    ...cornice(K, [[H.a0, H.wall], [H.a1, H.wall]], 6.98, 7.4, 0.3, WHITE, 5), ...T.slopes(H.a0 - 0.05, H.a1 + 0.1, H.wall, TILES, WHITE, '#b9b8b3'), ...T.end(H.a0, -1, 1.2, H.wall, BRICK), ...T.end(H.a1, 1, 1.2, H.wall, BRICK), skin([[H.a0, 1.2], [H.a0, H.wall]], 0, 7.35, BRICK), skin([[H.a1, H.wall], [H.a1, 1.2]], 0, 7.35, BRICK), ...T.frontLight(163.9, 164.9, 1.7, 2.7),
    ...doubleDoor(K, D, 162.25, 163.35, y, 3.1, 0.02, WHITE, '#4a5560'), ...low(K, D, 162.3, 163.3, 3.12, 3.42, { frame: WHITE, ring: DARK, sill: false, fill: GLASS, rise: 0.25 }),
  ];
};
const porch = (): RoofPart[] => {
  const S = K.front(100, 200, P.b), stripes = (a: number): RoofPart[] => range(7).map((i) => K.block4(a - 0.2, f - 0.2, a + 0.2, f + 0.2, i * 0.32, (i + 1) * 0.32, i % 2 ? BUFF : '#6b4636', 'brick', i % 2 ? '#9d8968' : '#5b3b2e'));
  return [
    slab(161.7, H.wall, 164.7, P.b, 0, y, '#8c8880'), ...T.flight(162.4, 163.65, P.b, y, 4, 0.3, STONE), ...K.pitched('b', P.a, P.a - P.half, P.a + P.half, H.wall, P.b + 0.28, P.y, P.foot, TILES.tiles, TILES.line, { thick: 0.09, pitch: 0.17 }), ...K.barge(P.a - P.half, P.a + P.half, P.foot, [P.a, P.y], P.b + 0.32, WHITE, 0.2, 0.06), hull('#c2c0ba', ...[P.b, P.b - 0.1].flatMap((b): P3[] => [[P.a - 1.4, b, P.foot], [P.a + 1.4, b, P.foot], [P.a, b, P.y - 0.14]])),
    ...nearOnly(range(9).map((i) => { const d = -0.96 + i * 0.24; return K.on(S, P.a + d - 0.007, P.a + d + 0.007, P.foot + 0.03, P.y - 0.18 - Math.abs(d) * 0.57, 0.008, '#a5a39d', 0); })), slab(161.8, f - 0.12, 164.66, P.b, 3.46, P.foot + 0.02, WHITE), ...[161.8, 164.52].map((a) => slab(a, H.wall, a + 0.14, f, 3.46, P.foot + 0.02, WHITE)), slab(161.9, H.wall, 164.6, f, P.foot - 0.06, P.foot - 0.02, '#a9aeb8'),
    ...P.cols.flatMap((a) => [...stripes(a), slab(a - 0.25, f - 0.25, a + 0.25, f + 0.25, 2.24, 2.32, STONE), slab(a - 0.1, f - 0.1, a + 0.1, f + 0.1, 2.32, 3.5, WHITE)]), ...spindles(K, 163.75, 164.2, f, y + 0.08, y + 0.85, WHITE), ...K.fence([[164.55, H.wall + 0.3, y], [164.55, f - 0.2, y]], 0.9, '#5d7488', { pitch: 0.12, width: 0.03 }),
    ...nearOnly([hull('#d5d3cc', ...range(10).flatMap((i): P3[] => [[163.6 + 0.16 * Math.cos(i * 0.628), H.wall + 0.09, 2.3 + 0.11 * Math.sin(i * 0.628)], [163.6 + 0.16 * Math.cos(i * 0.628), H.wall + 0.12, 2.3 + 0.11 * Math.sin(i * 0.628)]]))]), ...houseNumber(F.F, 63.6, 2.23, 0.14, '5', '#2d3134', 0.03),
  ];
};
const behind = (): RoofPart[] => {
  const Q = H.tower, top = H.flat + 0.05, SIDE = [[2.8, 5.2, 6.7, 0.42], [-1.0, 7.4, 8.8, 0.42], [-1.0, 4.6, 6.0, 0.42]] as const, E = T.right(168.8); T.lights(T.right(H.a1), SIDE); T.lights(T.left(H.a0), [[-4.5, 7.6, 8.9, 0.42]]); T.lights(E, [[-5.8, 7.4, 8.8, 0.42], [-5.8, 4.5, 6.0, 0.42], [-5.8, 1.2, 2.7, 0.42]]); T.lights(T.right(Q.a1), [[-10.8, 6.8, 8.1, 0.4], [-10.8, 4.0, 5.4, 0.4], [-10.8, 1.1, 2.6, 0.4]]);
  return [
    ...T.rear(H.a0, H.a1, H.back, H.flat, BRICK, { deck: '#77777a', rim: '#b2b0aa', from: 1.2, at: [167.3], rows: [[7.2, 8.7], [4.4, 5.9], [1.2, 2.7]] }), skin([[H.a1, -3.0], [168.8, -3.0], [168.8, H.back], [H.a1, H.back]], 0, H.flat - 0.05, BRICK), slab(H.a1, H.back, 168.84, -2.96, H.flat - 0.12, H.flat + 0.16, '#b2b0aa'),
    ...T.rear(Q.a0, Q.a1, Q.b, Q.top, BRICK, { deck: WOOD, rim: '#6b594a', from: H.back, at: [163.1, 165.0], rows: [[6.6, 8.1], [3.8, 5.4], [1.0, 2.6]] }), ...[163.1, 165.0].flatMap((a) => [[6.5, 8.2], [3.7, 5.5]].flatMap(([u, v]) => [-1, 1].map((j) => K.on(T.rearFace(Q.b, 0.08), a + j * 0.52 - 0.08, a + j * 0.52 + 0.08, u!, v!, 0.02, BUFF)))),
    ...K.fence([[Q.a1 - 0.08, H.back, Q.top], [Q.a1 - 0.08, Q.b + 0.08, Q.top], [Q.a0 + 0.08, Q.b + 0.08, Q.top], [Q.a0 + 0.08, H.back, Q.top]], 1.1, WOOD, { pitch: 0.15, width: 0.1, thick: 0.04 }),
    ...[Q.a0 + 0.2, Q.a1 - 0.2].flatMap((a) => [Q.b + 0.2, H.back - 0.3].map((b) => slab(a - 0.06, b - 0.06, a + 0.06, b + 0.06, Q.top, 11.0, WOOD))), ...[Q.b + 0.2, H.back - 0.3].map((b) => slab(Q.a0, b - 0.05, Q.a1, b + 0.05, 11.0, 11.16, WOOD)), ...range(8).map((i) => slab(Q.a0 + 0.2 + i * 0.52, Q.b, Q.a0 + 0.27 + i * 0.52, H.back - 0.1, 11.16, 11.28, WOOD)), slab(165.9, 0.2, 166.3, 0.6, top, top + 0.5, '#8b8c8c'),
  ];
};
const yard = (): RoofPart[] => [K.paving(162.45, 7.6, 163.6, 11.9, '#97938b'), slab(165.0, 6.0, 168.0, 9.0, 0, 0.13, '#8d8880'), ...shrub(K, 167.3, 5.4, 0.45, 0.8, 501), ...shrub(K, 164.95, 7.0, 0.4, 0.65, 502)];
export default {
  osm: NO_5.osm, name: '5 Henry Street', style: 'blank', wall: RED, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(162.8, H.wall), width: 1.05, height: 2.5, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
