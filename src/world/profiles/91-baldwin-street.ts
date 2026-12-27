import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf } from './kit/baldwin-north-end.ts';
import { CONCRETE, GLASS, IRON, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { backWindows, bayRoof, deck } from './kit/baldwin-south-east.ts';
import { boardedHouse, boardedRoofs, framed, ironPost } from './kit/baldwin-south-east-boards.ts';
import { BAY_91, PAIR_93 as T, SO_91 } from './kit/baldwin-south-east-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const BRICK = '#8a4433', MORTAR = '#a8866f', TILES = '#7b7f82', LINE = '#5d6163', BOARD = '#c6c6c1', STONE = '#b3ab9c', f = T.floor[0], end = T.end[0], P = T.balcony;
const h = boardedHouse(SO_91, T, -1, { brick: BRICK, mortar: MORTAR, surface: 'brick' }), { K, X, slab, on } = h, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, BAY_91);

const front = (): RoofPart[] => {
  K.sash(bay.near, ...about(bay.near, 0.2), 1.05, 2.85, { sill: STONE }); K.sash(bay.far, ...about(bay.far, 0.18), 1.05, 2.85, { sill: STONE });
  return [
    ...framed(h, wall, X(2.86), X(3.62), P.y1 + 0.12, 5.75, { stone: STONE, rail: 0.7, lights: 3 }), ...K.door(wall, X(0.42), X(1.16), P.y1, 5.7, { frame: WHITE, leaf: '#bfbfb9', panes: [[0.2, 0.42, 0.8, 0.9]], knob: 'l' }), on(wall, X(0.18), X(0.38), P.y1, 5.78, 0.03, STONE), on(wall, X(1.2), X(1.4), P.y1, 5.78, 0.03, STONE), on(wall, X(0.18), X(1.4), 5.78, 5.98, 0.03, STONE), ...nearOnly([on(wall, X(0.7), X(0.88), 5.76, 6.12, 0.06, STONE)]),
    ...framed(h, bay.mid, X(2.88), X(3.66), 1.0, 2.88, { stone: STONE, rail: 0.72, lights: 3 }), ...K.door(wall, X(0.24), X(1.2), f, 2.48, { frame: WHITE, leaf: '#b7b8b4', knob: 'r' }), on(wall, X(0.2), X(1.24), 2.54, 2.92, 0.05, WHITE), on(wall, X(0.26), X(1.18), 2.6, 2.86, 0.07, GLASS), ...nearOnly([on(wall, X(1.4), X(1.62), 1.7, 1.9, 0.1, '#c2c1bb'), on(wall, X(1.4), X(1.62), 1.3, 1.46, 0.1, '#c2c1bb')]), ...K.pipe(wall, X(end - 0.1), 3.5, 6.4, '#c2c1bb', 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const e = P.b, r = end - 0.06, rail = (l: readonly [number, number], q: readonly [number, number]): RoofPart[] => K.fence([[X(l[0]), l[1], P.y1], [X(q[0]), q[1], P.y1]], 1.05, IRON, { pitch: 0.12, width: 0.018, thick: 0.018, rail: 0.04 });
  return [
    ...deck(h, 0, r, T.wall, e, P.y0, P.y1, { fascia: '#bcbbb2', edge: '#c2c1b8', floor: '#8f8c80', seam: '#a5a49b' }), ...bayRoof(h, BAY_91, T.wall, 3.0, 3.3, 3.4, { cornice: STONE, roof: '#8f8c80', out: 0.08 }), ...rail([r - 0.06, e - 0.08], [0.06, e - 0.08]), ...rail([r - 0.06, T.wall + 0.1], [r - 0.06, e - 0.08]), ...rail([0.06, e - 0.08], [0.06, T.wall + 0.1]), ...[0.06, 2.6, r - 0.06].map((d) => slab(d - 0.03, e - 0.11, d + 0.03, e - 0.05, P.y1, P.y1 + 1.18, IRON)),
    ...[0.2, 1.5, r - 0.25].flatMap((d) => ironPost(K, X(d), e - 0.15, f, P.y0)), slab(0, T.wall - 0.05, r, e, 0, f - 0.05, '#8f8a80'), slab(0, T.wall - 0.05, r + 0.02, e + 0.03, f - 0.05, f, CONCRETE), ...K.flight(...h.span(0.32, 1.42), e + 0.03, f, 2, 0.32, CONCRETE), ...K.fence([[X(r - 0.1), e - 0.05, f], [X(1.7), e - 0.05, f]], 0.8, IRON, { pitch: 0.12, width: 0.02, thick: 0.02, rail: 0.04 }),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, e = W.end[0], N = h.backOf(0, e, W.b[0]), U = h.outside(e, W.b[0], T.back), V = h.inside(0, W.b[0], W.b[1]);
  backWindows(h, N, [[0.7, 0.9, 3.9, 5.4], [2.6, 0.9, 3.9, 5.4], [0.7, 1.0, 1.0, 2.5]]); for (const b of [-18.4, -15.4, -11.6, -9.0]) { K.sash(U, b, b + 0.9, 3.9, 5.4); K.sash(U, b, b + 0.9, 1.0, 2.5); } K.sash(V, -15.6, -14.7, 4.6, 5.9);
  return [
    ...h.wing({ end: e, b: W.b[0], eave: W.eave[0], y: W.y }, T.back, T.roof, TILES, LINE, '#a9a8a1', '#b5b4ad'), h.H(BRICK, ...[0.02, 0.2].flatMap((d): [number, number, number][] => [[d, W.b[0], 6.0], [d, W.b[1], 6.0], [d, W.b[0], W.y - 0.14], [d, W.b[1], W.y - 0.14]])),
    ...K.stack(X(3.3), T.roof.ridge[0] + 0.1, 0.55, 0.55, 9.2, 11.5, '#83402f', '#a8866f', '#5c3429', 0), ...K.door(N, X(2.7), X(3.6), 0.02, 2.1, { frame: WHITE, leaf: '#7d7f7c' }),
  ];
};
const yard = (): RoofPart[] => {
  const iron = (l: readonly [number, number], r: readonly [number, number]): RoofPart[] => K.fence([[X(l[0]), l[1], 0.12], [X(r[0]), r[1], 0.12]], 0.85, IRON, { pitch: 0.14, width: 0.022, thick: 0.022, rail: 0.05 });
  return [K.paving(X(1.45), 6.5, X(0.1), 9.35, '#a09a8d'), slab(1.6, 7.4, 4.7, 9.05, 0, 0.07, '#7d5548'), slab(1.55, 9.05, 4.8, 9.2, 0, 0.12, CONCRETE), ...iron([4.75, 9.12], [1.6, 9.12]), ...iron([4.75, 6.4], [4.75, 9.12]), ...iron([0.02, 9.12], [0.02, 6.6]), ...dustbin(K, X(3.3), 6.7, '#26364a'), ...dustbin(K, X(2.7), 6.7, '#33353a'), ...dustbin(K, X(2.1), 6.65, '#3a6a35')];
};

export default {
  osm: SO_91.osm, name: '91 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(X(0.72), T.wall), width: 0.85, height: 2.4, shape: 'rect' }],
  roofParts: [...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: '#9d9d98', gutter: '#b5b4ad' }, [[0, 7.38], [0.55, 7.38], [1.05, 6.45], [1.92, 6.45]], { free: { colour: BRICK, kind: 'painted-brick', mortar: MORTAR } }), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
