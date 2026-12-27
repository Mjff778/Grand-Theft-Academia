import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { NO_121, T121, TERRACE as T } from './kit/huron-baldwin-plan.ts';
import { OLD_BRICK, OLD_SEAM, STONE, terraceKit } from './kit/huron-baldwin-terrace.ts';

const BRICK = '#5b4138', SEAM = '#705449', GREEN = '#2f7a50', ROOF = { tiles: '#5f605f', line: '#4f504f' }, W = '#cbc9c1';
const H = terraceKit(T121, { brick: BRICK, mortar: SEAM, frame: W, sill: STONE }, ROOF, W), { K, wall } = H, { slab, on } = K, P = T.porch;

const front = (): RoofPart[] => {
  K.sash(wall, 4.17, 5.12, 5.02, 6.65); K.sash(wall, 1.23, 2.86, 1.9, 3.38, { rail: 0.4 }); const s = wall.s(2.05);
  return [
    ...H.oriel({ path: [[1.45, T.wall], [1.85, -2.2], [2.67, -2.2], [3.07, T.wall]], y0: 4.98, y1: 6.72, lights: [5.27, 6.27], half: 0.29, side: 0.18, colour: WHITE }), H.head(1.23, 2.86, 3.38), H.head(4.13, 5.05, 3.18, 0.3),
    ...nearOnly(painted(wall.F, [[[s - 0.22, 3.05], [s, 2.86], [s + 0.22, 3.05], [s, 3.24]]], '#8c6a3c', 0.05)), ...K.door(wall, 4.13, 5.05, P.floor, 3.18, { frame: W, leaf: '#b4b6b4', panes: [[0.14, 0.42, 0.86, 0.94]], knob: 'l' }), ...H.number(3.55, 2.55, '121'),
  ];
};
const porch = (): RoofPart[] => [
  ...H.porch({ piers: [0.66, 5.64], brick: { colour: BRICK, kind: 'brick', mortar: SEAM }, beam: W, gutter: GREEN, roof: ROOF, steps: '#7f8282', worn: '#a5a7a5', rail: GREEN, under: '#8e918f', left: 0.3 }), ...H.lattice(1.05, 3.6, GREEN),
  ...K.fence([[1.05, P.b - 0.2, P.floor], [3.86, P.b - 0.2, P.floor]], 0.92, W, { pitch: 0.1, width: 0.05, thick: 0.04, posts: false }), slab(1.02, P.b - 0.26, 3.88, P.b - 0.14, P.floor + 0.88, P.floor + 0.98, GREEN), slab(1.02, P.b - 0.25, 3.88, P.b - 0.15, P.floor + 0.08, P.floor + 0.17, GREEN), slab(3.8, P.b - 0.27, 3.93, P.b - 0.13, P.floor, P.floor + 1.08, GREEN),
  ...H.glazed(K.lift(K.west(0.12, T.wall, P.b), 0.02), '#4a4440'),
];
const back = (): RoofPart[] => {
  const B = K.lift(K.back(0.7, 3.3, -19.6), 0.05), N = K.lift(K.west(0, T.back, T.wall), 0.02); K.sash(B, 1.0, 1.65, 1.45, 2.15, { frame: WHITE, sill: false, lights: 2 }); for (const [b, y0, y1] of [[-6.5, 5.0, 6.5], [-14.6, 5.0, 6.5], [-15.6, 1.9, 3.4]] as const) K.sash(N, b - 0.4, b + 0.4, y0, y1);
  return [
    ...H.roofs({ gutter: GREEN, back: { colour: OLD_BRICK, kind: 'brick', mortar: OLD_SEAM }, deck: '#6f5a55', at: [[4.6, 0.75, 5.1, 6.7], [4.5, 0.85, 1.7, 3.2], [1.9, 0.75, 5.1, 6.7]], frame: '#6f9a8c' }), ...H.box(0.3, 2.7, 10.1, '#5f6162', '#6c6d6b', [0.8, 2.2]), ...H.box(3.1, 5.3, 10.45, WHITE, '#b9bab5', [3.6, 4.8]),
    K.course([[3.3, -17.6], [3.3, -19.6], [0.7, -19.6], [0.7, -17.6]], 0, 2.8, 0.03, WHITE, 'siding', '#aeb0ab'), ...K.slope([[0.5, -19.85, 2.8], [3.5, -19.85, 2.8], [3.5, -17.6, 3.7], [0.5, -17.6, 3.7]], '#5d4a45', '#4b3c38', 0.1), K.hull(WHITE, [0.7, -19.6, 2.75], [3.3, -19.6, 2.75], [0.7, -17.6, 2.75], [3.3, -17.6, 2.75], [0.7, -17.6, 3.58], [3.3, -17.6, 3.58]),
    slab(2.0, -20.1, 3.2, -19.5, 0, 0.2, '#98958c'), ...K.door(B, 2.2, 3.0, 0.2, 2.35, { frame: WHITE, leaf: '#a9aca9', panes: [[0.15, 0.45, 0.85, 0.93]] }),
  ];
};
const yard = (): RoofPart[] => [K.paving(0.4, 1.7, 5.0, 6.6, '#8d6656'), ...nearOnly([...[2.4, 3.1, 3.8, 4.5, 5.2, 5.9].map((b) => slab(0.35, b - 0.01, 5.05, b + 0.01, 0.12, 0.124, '#765144')), slab(1.0, 0.45, 1.85, 1.25, 0.1, 1.0, '#6f726f'), on(K.front(1.0, 1.85, 1.25), 1.06, 1.79, 0.2, 0.9, 0.01, '#50534f')]), ...shrub(K, 0.1, 1.2, 0.6, 2.1, 5), ...shrub(K, 0.2, 2.5, 0.55, 1.9, 8), ...shrub(K, -0.1, 3.8, 0.55, 1.6, 11)];

export default {
  osm: NO_121.osm, name: '121 Huron Street', style: 'blank', wall: BRICK, roof: ROOF.tiles, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(4.59, T.wall), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...front(), ...porch(), ...back(), ...H.fire(0, -1), ...H.dormer({ a0: 2.16, a1: 3.71, win: [2.4, 3.42], face: WHITE, frame: W, side: '#6c6d6b', mark: GREEN }), ...K.stack(0.24, -5.7, 0.62, 1.0, 8.6, 12.7, '#6a4b3f', SEAM, '#5c4238', 2), ...K.stack(0.22, -13.7, 0.45, 0.6, 7.4, 10.6, '#7c6350', OLD_SEAM, '#6d5646', 1),
    ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
