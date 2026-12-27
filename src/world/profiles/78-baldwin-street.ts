import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, lid, pier, square, TRIM } from './kit/baldwin-north-end.ts';
import { BAY_78, NO_78, PAIR_78 as T } from './kit/baldwin-north-end-plan.ts';
import { arch, twinRoofs } from './kit/baldwin-north-arch.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { GLASS, nearOnly, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const BRICK = '#86614f', SEAM = '#9a7d6d', TILES = '#55574c', LINE = '#3f4138', RED = '#6d3a33', CREAM = '#aba695', STEPS = '#857055', P = T.porch, f = P.floor[0];
const h = halfHouse(NO_78, T.party, -1, { brick: BRICK, mortar: SEAM, frame: CREAM, sill: '#a29d90', shade: '#33261f' }), { K, X, slab, H } = h, wall = h.frontOf(0, T.end[0], T.wall), bay = bayOf(h, BAY_78);

const front = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => h.headed(S, p, q, y0, y1, { fill: CREAM, plate: CREAM, ring: '#7a5344', rail: 0.42, rise: 0.14, d: 0.06 });
  return [
    ...lit(wall, X(3.92), X(3.18), 4.42, 6.14), ...lit(wall, X(1.36), X(0.5), 4.42, 6.14), ...lit(bay.mid, X(4.43), X(3.55), 1.12, 3.0), ...lit(bay.near, ...about(bay.near, 0.2), 1.12, 3.0), ...lit(bay.far, ...about(bay.far, 0.18), 1.12, 3.0),
    K.course(bay.path, 0, 0.6, 0.05, '#6d665c', 'rough-stone', '#4c4843'), ...K.pipe(wall, X(5.36), 4.1, 6.65, '#a9a89f', 0.2),
  ];
};
const porch = (): RoofPart[] => {
  const b = 5.02, w = 5.55;
  return [
    ...lid(h, { d0: 0, d1: w, edge: P.b, wall: T.wall, low: 3.78, high: 4.14, hip1: 0.5, tiles: '#5b5a50', line: '#45443c', trim: TRIM, fascia: 0.18, gutter: '#a9a89f' }), slab(0, b - 0.09, w - 0.2, b + 0.09, 3.38, 3.6, TRIM), slab(w - 0.38, T.wall, w - 0.2, b, 3.38, 3.6, TRIM),
    ...[5.25, 1.98].flatMap((d) => [...pier(h, d, b, 0.56, 1.72, RED, '#552c27', '#8f877a', 'painted-brick', 0.1), ...square(h, d, b, 1.72, 3.38, 0.07, '#bcbbb4')]), h.K.block4(X(5.0), b - 0.14, X(2.24), b + 0.14, 0, 1.0, RED, 'painted-brick', '#552c27'), slab(2.24, b - 0.18, 5.0, b + 0.18, 1.0, 1.06, '#8f877a'),
    ...K.fence([[X(4.98), b, 1.06], [X(2.26), b, 1.06]], 0.66, '#b9b8b0', { pitch: 0.13, width: 0.06, thick: 0.03, foot: 0.05, rail: 0.06 }), ...K.fence([[X(5.3), b - 0.28, f], [X(5.3), T.wall + 0.1, f]], 0.95, '#b9b8b0', { pitch: 0.13, width: 0.06, thick: 0.03, rail: 0.06 }),
    slab(0, T.wall - 0.05, 5.4, 5.05, 0, f - 0.05, '#5b554c'), slab(0, T.wall - 0.05, 5.42, 5.08, f - 0.05, f, '#7f7a70'), ...K.flight(...h.span(0.32, 1.68), 5.08, f, 5, 0.27, STEPS, '#98856a'),
    ...K.door(wall, X(1.44), X(0.5), f, 3.05, { frame: CREAM, leaf: '#4b3a33', light: 0.42, panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }), ...houseNumber(wall.F, wall.s(X(1.78)), 2.1, 0.13, '78', '#d0cfc7', 0.03, 0.18), ...nearOnly([h.on(wall, X(1.9), X(1.64), 1.75, 1.92, 0.12, '#2b2b2a')]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(X(1.7), 6.1, X(0.4), 9.35, '#8f8b82'), ...dustbin(K, X(2.25), 6.1, '#26364a'), ...dustbin(K, X(2.9), 6.1, '#26364a'), ...dustbin(K, X(3.5), 6.0, '#2f5135'), ...wireFence(K, [[X(0.2), 9.1], [X(0.2), 6.4]], 1.0),
];
const rear = (): RoofPart[] => {
  const W = T.wing, D = T.shed, N = h.backOf(0, W.d1, W.b), Q = h.backOf(0, W.d1, D.b), q = { frame: WHITE, sill: '#a29d90' };
  K.sash(N, X(0.8), X(1.7), 3.9, 5.4, q); K.sash(N, X(3.0), X(3.9), 3.9, 5.4, q); K.sash(Q, X(0.7), X(1.7), 1.0, 2.1, { ...q, rail: 0, lights: 2 });
  return [
    H('#55585a', ...[W.b - 0.15, T.back].flatMap((b, i): P3[] => [[0, b, W.top + 0.02], [W.d1 + 0.12, b, W.top + 0.02], [0, b, W.top + 0.12 + i * 0.12], [W.d1 + 0.12, b, W.top + 0.12 + i * 0.12]])), H('#55585a', ...[D.b - 0.15, W.b].flatMap((b, i): P3[] => [[0, b, D.top], [W.d1 + 0.1, b, D.top], [0, b, D.top + 0.08 + i * 0.4], [W.d1 + 0.1, b, D.top + 0.08 + i * 0.4]])),
    ...K.door(Q, X(3.0), X(3.9), 0.02, 2.1, { frame: WHITE, leaf: '#6b6a66' }),
  ];
};

export default {
  osm: NO_78.osm, name: '78 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.97), T.wall), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...twinRoofs(h, { tiles: TILES, line: LINE, gutter: '#a9a89f', side: '#5d4a40', seam: '#76655b' }), ...arch(h), ...K.stack(X(5.12), 0.05, 0.44, 0.7, 8.5, 10.35, '#6b4a3c', '#8d7365', '#544a43', 1), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
