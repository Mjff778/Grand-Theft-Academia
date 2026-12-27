import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf } from './kit/baldwin-north-end.ts';
import { CONCRETE, GLASS, nearOnly, range, WHITE } from './kit/baldwin-north-pieces.ts';
import { backWindows, bayCoat, lowRoof, pickets } from './kit/baldwin-south-east.ts';
import { canopy, cottage, roofs, wing } from './kit/baldwin-south-east-cottages.ts';
import { BAY_101, PAIR_101 as T, SO_101 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const STONE = '#aaa394', JOINT = '#8b8477', TILES = '#4e5a50', LINE = '#3a443c', BLACK = '#25282a', CEDAR = '#a07040', f = T.floor[1], end = T.end[1], cover = { tiles: TILES, line: LINE, board: BLACK, gutter: BLACK };
const h = cottage(SO_101, T.party, 1, { brick: STONE, mortar: JOINT, surface: 'rough-stone' }), { K, X, slab, on } = h, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, BAY_101), q = { frame: WHITE, sill: '#b5b2a6' };

const front = (): RoofPart[] => {
  K.sash(wall, X(0.33), X(1.23), 4.72, 6.6, q); K.sash(wall, X(3.2), X(4.13), 4.72, 6.6, q); K.sash(bay.mid, X(3.18), X(4.24), 1.55, 3.42, q); K.sash(bay.near, ...about(bay.near, 0.22), 1.55, 3.42, q); K.sash(bay.far, ...about(bay.far, 0.22), 1.55, 3.42, q);
  return [
    ...[[wall, 0.33, 1.23, 4.72, 6.6], [wall, 3.2, 4.13, 4.72, 6.6], [bay.mid, 3.18, 4.24, 1.55, 3.42]].map(([S, p, r, y0, y1]) => on(S as typeof wall, X(p as number) - 0.08, X(r as number) + 0.08, (y0 as number) - 0.06, (y1 as number) + 0.08, 0.02, WHITE)), bayCoat(h, BAY_101, 0, T.canopy.y0 + 0.1, STONE, JOINT, 'rough-stone', 0.012),
    ...K.door(wall, X(0.3), X(1.22), f, 3.18, { frame: BLACK, leaf: '#1d2022', knob: 'l' }), ...nearOnly([...range(3).map((i) => on(wall, X(0.5), X(1.02), 1.98 + i * 0.36, 2.26 + i * 0.36, 0.1, '#a9b4b2')), on(wall, X(1.42), X(1.82), 2.12, 2.26, 0.13, BLACK)]), ...houseNumber(wall.F, wall.s(X(1.62)), 2.42, 0.13, '101', '#1d2022', 0.03),
    ...K.pipe(wall, X(end - 0.35), T.canopy.y1, 6.9, BLACK, 0.2), ...K.pipe(bay.far, bay.far.F.length - 0.12, 0.1, T.canopy.y0, BLACK),
  ];
};
const stoop = (): RoofPart[] => [
  slab(0.04, T.wall - 0.05, 2.1, T.landing, 0, f - 0.05, CONCRETE), slab(0.04, T.wall - 0.05, 2.12, T.landing + 0.03, f - 0.05, f, '#8f8b82'), ...K.flight(...h.span(0.18, 1.3), T.landing + 0.03, f, 6, 0.27, CONCRETE), ...pickets(K, [[X(2.05), T.wall + 0.1], [X(2.05), T.landing - 0.05], [X(1.42), T.landing - 0.05]], f, 0.9, CEDAR, { post: 0.045 }),
  h.H(CEDAR, ...[1.36, 1.44].flatMap((d) => [[d, T.landing - 0.05, f + 0.82], [d, 7.35, 0.86], [d, T.landing - 0.05, f + 0.94], [d, 7.35, 0.98]] as [number, number, number][])), slab(1.36, 7.3, 1.44, 7.38, 0, 1.02, CEDAR), ...nearOnly([slab(0.32, T.wall + 0.1, 1.2, T.wall + 0.75, f, f + 0.02, '#4b4947')]),
];
const rear = (): RoofPart[] => {
  const W = T.wing, N = h.backOf(0, W.end, W.b), Q = h.backOf(0, T.shed.d, T.shed.b);
  backWindows(h, N, [[0.8, 0.95, 4.4, 5.9]]); K.sash(Q, X(0.6), X(1.8), 1.0, 2.2, { rail: 0, lights: 2, sill: '#a5a198' });
  return [...wing(SO_101, T.party, 1, W, { ...cover, board: '#b9b8b1' }, '#6a3a36', '#523030', 'painted-brick'), ...lowRoof(h, 0, T.shed.d, T.shed.b, W.b, T.shed.top, '#3f4244', '#c0bfb8'), ...K.door(Q, X(2.6), X(3.5), 0.02, 2.1, { frame: WHITE, leaf: '#6a6d6b' }), K.course(h.line([T.shed.d, W.b], [T.shed.d, T.shed.b], [0, T.shed.b]), 0, T.shed.top - 0.1, 0.02, '#b4b2a9', 'siding', '#8f8e87')];
};
const yard = (): RoofPart[] => [
  K.paving(X(0.25), 7.4, X(1.25), 9.35, '#98948b'), ...K.boards([X(1.55), 9.12], [X(5.3), 9.12], 1.15, '#8a7a5c', '#6b5f48'), ...K.boards([X(1.55), 7.5], [X(1.55), 9.05], 1.05, '#93774c', '#6f5a3a'), ...dustbin(K, X(2.5), 7.4, '#8d9294'), ...dustbin(K, X(3.2), 7.4, '#26364a'), ...dustbin(K, X(3.9), 7.4, '#26364a'),
];

export default {
  osm: SO_101.osm, name: '101 Baldwin Street',
  style: 'blank', wall: STONE, roof: TILES, trim: WHITE, glass: GLASS, surface: 'rough-stone', mortar: JOINT,
  doors: [{ wall: K.ab(X(0.76), T.wall), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...roofs(h, end, cover), ...canopy(h, end - 0.06), ...stoop(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
