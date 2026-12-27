import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf } from './kit/baldwin-north-end.ts';
import { CONCRETE, GLASS, LINING, nearOnly, painted, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { backWindows, bayRoof, fan, lowRoof } from './kit/baldwin-south-east.ts';
import { boardedHouse, boardedRoofs, ironPost } from './kit/baldwin-south-east-boards.ts';
import { BAY_93, PAIR_93 as T, SO_93 } from './kit/baldwin-south-east-plan.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const PAINT = '#c2bfb3', SEAM = '#a9a69a', TILES = '#7d8183', LINE = '#5f6365', BOARD = '#c6c6c1', FRAME = '#c6c5bf', f = T.floor[1], end = T.end[1];
const h = boardedHouse(SO_93, T, 1, { brick: PAINT, mortar: SEAM, surface: 'painted-brick', frame: '#8f8e88' }), { K, X, slab, H, headed } = h, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, BAY_93), q = { fill: FRAME, plate: FRAME, rise: 0.12, d: 0.07, sill: FRAME };

const front = (): RoofPart[] => {
  const bare = ([[0.45, 6.55, 0.12, 0.07], [0.62, 6.35, 0.08, 0.1], [0.3, 6.2, 0.14, 0.05], [0.36, 5.9, 0.07, 0.12], [1.5, 6.0, 0.06, 0.06], [2.6, 5.1, 0.05, 0.08], [4.3, 4.6, 0.09, 0.06], [4.5, 5.2, 0.05, 0.05], [2.2, 4.4, 0.05, 0.07], [0.2, 7.0, 0.07, 0.05]] as const).map(([d, y, w, v]): Pt[] => { const s = wall.s(X(d)); return [[s - w, y], [s, y - v], [s + w, y + v * 0.3], [s + w * 0.2, y + v]]; });
  return [
    ...headed(wall, X(0.51), X(1.27), 4.2, 5.75, { ...q, rise: 0.04 }), ...headed(wall, X(3.12), X(3.85), 4.2, 5.72, q), ...headed(bay.mid, X(3.13), X(3.88), 1.15, 2.88, q), ...headed(bay.near, ...about(bay.near, 0.19), 1.15, 2.8, { ...q, d: 0.05 }), ...headed(bay.far, ...about(bay.far, 0.19), 1.15, 2.8, { ...q, d: 0.05 }),
    ...K.door(wall, X(0.5), X(1.38), f, 2.5, { frame: FRAME, leaf: '#b3b3ad', panes: [[0.24, 0.12, 0.76, 0.48]], knob: 'l' }), ...fan(wall, X(0.94), 2.1, 0.2, 0.1, FRAME), ...headed(wall, X(0.52), X(1.36), 2.56, 2.9, { ...q, rail: 0, rise: 0.14, sill: false }),
    ...houseNumber(wall.F, wall.s(X(1.74)), 2.4, 0.15, '93', '#33312f', 0.02), ...nearOnly([K.on(wall, X(1.6), X(1.9), 1.72, 1.9, 0.1, '#a9a8a2'), ...painted(wall.F, bare, '#8a4a3a', 0.025)]), ...K.pipe(wall, X(end - 0.12), 3.5, 6.4, FRAME, 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const e = 5.85, d = 2.6, roof: P3[] = [[0.1, e, 3.3], [d, e, 3.3], [d, T.wall, 3.62], [0.1, T.wall, 3.62]];
  return [
    ...bayRoof(h, BAY_93, T.wall, 3.0, 3.36, 3.75, { cornice: FRAME, roof: '#4a4b4b' }), H('#5a5b5a', ...roof, ...roof.map(([p, b, y]): P3 => [p, b, y - 0.08])), slab(0.1, T.wall, d, e, 3.14, 3.24, FRAME), slab(0.1, T.wall, d, e - 0.04, 3.12, 3.14, LINING), K.gutter(...h.span(0.1, d), e, 3.3, FRAME), ...ironPost(K, X(2.3), 5.7, f, 3.14), ...K.pipe(h.frontOf(0, end, 5.72), X(d - 0.05), 0.2, 3.2, FRAME),
    slab(0, T.wall - 0.05, 2.45, e, 0, f - 0.05, '#8f8a80'), slab(0, T.wall - 0.05, 2.47, e + 0.03, f - 0.05, f, CONCRETE), ...K.flight(...h.span(0.35, 1.5), e + 0.03, f, 2, 0.32, CONCRETE), ...K.fence([[X(2.4), e - 0.05, f], [X(1.6), e - 0.05, f]], 0.8, '#232527', { pitch: 0.12, width: 0.02, thick: 0.02, rail: 0.04 }),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, e = W.end[1], N = h.backOf(0, e, W.b[1]), Q = h.backOf(0, T.low.d, T.low.b), U = h.outside(e, W.b[1], T.back);
  backWindows(h, N, [[1.2, 0.9, 4.6, 5.8]]); backWindows(h, Q, [[0.7, 0.9, 2.9, 3.6]]); K.sash(U, -10.6, -9.7, 4.2, 5.6); K.sash(U, -10.6, -9.7, 1.0, 2.5);
  return [
    ...h.wing({ end: e, b: W.b[1], eave: W.eave[1], y: W.y }, T.back, T.roof, TILES, LINE, '#a9a8a1', '#b5b4ad'), ...lowRoof(h, 0, T.low.d, T.low.b, W.b[1], T.low.top, '#6d6f6f', '#a9a8a1'), ...lowRoof(h, 0.2, T.hut.d, T.hut.b, T.low.b, T.hut.top, '#57595a', '#a9a8a1'), ...K.stack(X(4.55), T.roof.ridge[0] + 0.5, 0.6, 0.6, 8.8, 11.1, '#8d887c', '#746f64', '#7b776d', 1),
    ...K.door(h.backOf(0.2, T.hut.d, T.hut.b), X(1.2), X(2.1), 0.02, 2.05, { frame: WHITE, leaf: '#8a8c88' }),
  ];
};
const yard = (): RoofPart[] => [K.paving(X(0.3), 6.6, X(1.45), 9.35, '#98938a'), ...wireFence(K, [[X(1.6), 9.12], [X(4.95), 9.12], [X(4.95), 5.2]], 0.95), ...dustbin(K, X(2.9), 6.2, '#26364a')];

export default {
  osm: SO_93.osm, name: '93 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.94), T.wall), width: 0.8, height: 2.5, shape: 'rect' }],
  roofParts: [...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: '#9d9d98', gutter: '#b5b4ad' }, [[0, 7.38], [0.55, 7.38], [1.05, 6.45], [1.92, 6.45]], { free: { colour: '#b5b2a6', kind: 'siding', mortar: '#8f8c82' }, brackets: [1.42, 1.62, 1.95, 2.15, 4.55, 4.78] }), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
