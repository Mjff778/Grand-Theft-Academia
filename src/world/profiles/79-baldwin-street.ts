import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, WHITE } from './kit/baldwin-north-pieces.ts';
import { backWindows, corbels, pickets } from './kit/baldwin-south-east.ts';
import { boardedHouse, boardedRoofs } from './kit/baldwin-south-east-boards.ts';
import { BAY_79, PAIR_81 as T, SO_79 } from './kit/baldwin-south-end-plan.ts';
import { APEX, carvedApex, fretPorch } from './kit/baldwin-south-end-fret.ts';
import { BOARD, bayWindows, flatWing, greenFence, GUTTER, LINE, lowPorch, TILES } from './kit/baldwin-south-end-terrace.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const RED = '#70433d', SEAM = '#59332f', DARK = '#3b2a26', f = T.porch.floor, end = T.end[0];
const h = boardedHouse(SO_79, T, -1, { brick: RED, mortar: SEAM, surface: 'painted-brick', frame: DARK }), { K, X, slab, headed } = h, wall = h.frontOf(0, end, T.wall), q = { fill: DARK, plate: DARK, rise: 0.12, d: 0.06, sill: '#4e2f2b', rail: 0.38, frame: DARK };

const front = (): RoofPart[] => [
  ...headed(wall, X(0.28), X(1.06), 4.42, 5.96, q), ...headed(wall, X(2.92), X(3.78), 4.42, 5.96, q), ...bayWindows(h, BAY_79, 3.06, 3.92, 1.17, 2.95, { ...q, side: 0.2 }),
  ...K.door(wall, X(0.24), X(1.14), f, 3.0, { frame: '#1f2122', leaf: '#262829', panes: [[0.16, 0.12, 0.84, 0.46], [0.16, 0.52, 0.84, 0.94]], light: 0.42, knob: 'r' }), ...nearOnly([...range(4).map((i) => K.on(wall, X(0.38 + i * 0.2), X(0.41 + i * 0.2), f + 0.3, 2.5, 0.13, '#17181a')), K.on(wall, X(1.42), X(1.66), 2.05, 2.35, 0.14, '#8d908e'), K.on(wall, X(1.85), X(2.12), 1.65, 1.8, 0.12, '#262728')]),
  ...corbels(wall, [2.08, 2.3, 3.25, 4.2].map(X), 6.58, 0.42, '#b9b8b1', 0.5), ...K.pipe(wall, X(end - 0.05), 0.1, 6.5, '#b9b8b0', 0.3),
];
const side = (): RoofPart[] => [K.block4(...([X(2.35), 3.3, X(1.72), 3.6] as const), 0, 1.25, RED, 'painted-brick', SEAM), slab(1.68, 3.26, 2.4, 3.64, 1.25, 1.32, '#5a3631'), ...pickets(K, [[X(2.45), 3.75], [X(3.4), 3.75]], 0.55, 0.65, '#bdbcb5', { pitch: 0.13 })];
const rear = (): RoofPart[] => {
  const e = T.wing.end[0], b = T.wing.b[0], N = h.backOf(0, e, b), U = h.outside(e, b, T.back), t = T.hut, Q = h.backOf(t.d0, t.d1, t.b0);
  backWindows(h, N, [[0.5, 0.9, 4.0, 5.3], [2.4, 0.9, 4.0, 5.3], [0.5, 1.0, 0.9, 2.2]], { frame: WHITE }); for (const v of [-11.0, -14.5, -18.0]) { K.sash(U, v, v + 0.85, 3.9, 5.2, { frame: WHITE }); K.sash(U, v, v + 0.85, 1.0, 2.4, { frame: WHITE }); } K.sash(Q, X(t.d0 + 0.3), X(t.d1 - 0.3), 6.0, 6.5, { frame: WHITE, rail: 0, sill: false });
  return [...flatWing(h, 0, e, b, T.back, T.wing.top), K.course(h.line([t.d1, t.b1], [t.d1, t.b0], [t.d0, t.b0], [t.d0, t.b1]), T.wing.top + 0.05, t.top - 0.05, 0.015, '#b3b2ab', 'siding', '#8f8e88'), slab(t.d0 - 0.12, t.b0 - 0.12, t.d1 + 0.12, t.b1 + 0.12, t.top - 0.04, t.top + 0.06, '#85888a'), ...K.door(N, X(2.4), X(3.3), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] })];
};
const yard = (): RoofPart[] => [
  slab(0.16, 4.85, 1.24, 9.42, 0, 0.12, '#948d80'), K.bed(X(3.0), 6.2), ...greenFence(h, [[-0.05, 4.9], [-0.05, 9.12]]), ...greenFence(h, [[1.45, 9.12], [end, 9.12], [end, 3.9]]), ...dustbin(K, X(2.6), 5.0, '#2f6a48'), ...dustbin(K, X(3.5), 5.0, '#26364a'), ...K.stack(X(end - 0.05), -0.5, 0.52, 0.7, 7.5, 10.15, '#8f5a49', '#a08a78', '#7b4b3d', 0),
];

export default {
  osm: SO_79.osm, name: '79 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: DARK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.69), T.wall), width: 0.85, height: 2.9, shape: 'rect' }],
  roofParts: [
    ...front(), ...boardedRoofs(h, T, end, { tiles: TILES, line: LINE, board: BOARD, seam: false, gutter: GUTTER }, APEX, { y0: 6.75 }), ...carvedApex(h), ...lowPorch(h, 0, end, T.porch, T.wall), ...fretPorch(h, WHITE), ...side(), ...rear(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
