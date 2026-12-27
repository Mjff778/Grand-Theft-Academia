import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, dentils, gabledRoof, tall } from './kit/baldwin-north-end.ts';
import { BAY_72, NO_72, PAIR_74 as T } from './kit/baldwin-north-end-plan.ts';
import { carved, cuts, dormer, dots } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, GLASS, IRON, nearOnly, painted, range, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { middle, stubPorch } from './kit/baldwin-north-stubs.ts';
import { houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const PAINT = '#a3a29f', SEAM = '#86847f', BARE = '#745a4e', BROWN = '#3b2925', TILES = '#666b6b', LINE = '#4e5353', SIDE = '#5c453b', WORN = '#afaea6', G = T.gable[1], f = T.porch.floor[1];
const h = halfHouse(NO_72, T.party, 1, { brick: PAINT, mortar: SEAM, frame: BROWN, sill: '#8a857b', surface: 'painted-brick', shade: '#3a2f2b' }), { K, X, slab, H } = h, wall = h.frontOf(0, T.end[1], T.wall), bay = bayOf(h, BAY_72);

const front = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number): RoofPart[] => tall(h, S, p, q, 1.1, 3.4, { transom: 2.84, rail: 1.75, frame: BROWN, plate: BROWN });
  K.sash(wall, X(3.32), X(3.9), 7.84, 8.6, { frame: '#5d3d33', sill: '#5d3d33', rail: 0.45 });
  return [
    h.on(wall, X(3.3), X(3.88), 8.62, 9.06, 0.02, '#453733'), ...lit(bay.mid, X(3.68), X(4.64)), ...lit(bay.near, ...about(bay.near, 0.24)), ...lit(bay.far, ...about(bay.far, 0.15)), ...[[0.48, 1.34], [3.15, 4.0]].flatMap(([p, q]) => tall(h, wall, X(p!), X(q!), 4.48, 6.58, { transom: 6.08, rail: 5.05, frame: BROWN, plate: BROWN, stained: true })),
    h.on(wall, X(0.52), X(1.3), 4.5, 5.02, 0.34, '#8f8f8a', 0), ...nearOnly(range(6).map((i) => h.on(wall, X(0.57), X(1.25), 4.56 + i * 0.07, 4.59 + i * 0.07, 0.35, '#5f605d', 0.3))), ...dentils(wall, X(2.55), X(4.65), 7.5, 7.7, '#94908a'),
    K.course(h.line([T.end[1], T.wall], [T.end[1], -6.2], [T.end[1], T.back]), 0, 6.6, 0.02, SIDE, 'brick', '#75655a'), K.course(bay.path, 0, 0.45, 0.05, '#7d7a75', 'painted-brick', '#5f5c57'), ...K.pipe(wall, X(5.2), 4.2, 6.55, '#a9a89f', 0.2),
  ];
};
const peeling = (): RoofPart[] => {
  let q = 7213; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; }, shapes: Pt[][] = [], clear = [[0.38, 1.44], [3.05, 4.1]] as const;
  const add = (n: number, d0: number, d1: number, y0: number, y1: number, size: number): void => { for (let i = 0; i < n; i++) { const d = d0 + rnd() * (d1 - d0), row = Math.round((y0 + rnd() * (y1 - y0)) / 0.075) * 0.075, w = size * (0.35 + rnd()), s = wall.s(X(d)), k = rnd() * 0.03; if (d - w < 0.08 || d + w > T.end[1] - 0.04 || clear.some(([p, r]) => d + w > p && d - w < r && row > 4.2 && row < 6.75)) continue; shapes.push([[s - w, row + k * 0.4], [s + w * 0.9, row], [s + w, row + 0.055], [s - w * 0.8, row + 0.06]]); } };
  add(80, 0.1, 5.6, 4.24, 4.55, 0.12); add(62, 4.2, 5.62, 4.4, 6.5, 0.09); add(56, 1.4, 5.4, 4.5, 6.6, 0.06); add(30, 2.5, 4.8, 6.7, 7.45, 0.055); add(16, 0.1, 0.5, 4.4, 6.5, 0.05);
  return nearOnly(painted(wall.F, shapes, BARE, 0.02));
};
const boards = (): RoofPart[] => {
  const S = h.frontOf(G.d - 2, G.d + 2, T.wall + 0.42), F = S.F, c = S.s(X(G.d)), Q = { a: 0, half: G.half, y: G.y, foot: G.foot };
  const edge: Pt[] = [[0, 1.42], [0.1, 1.44], [0.19, 1.52], [0.25, 1.66], [0.25, 1.78], [0.18, 1.94], [0.3, 1.98], [0.36, 2.12], [0.32, 2.3], [0.46, 2.26], [0.56, 2.36], [0.6, 2.5], [0.72, 2.44], [0.8, 2.56]];
  return [
    ...carved(F, c, Q, 0.1, edge, -0.02, 0.03, WORN), ...cuts(F, c, G.y, [[0.05, 0.85, 0.14, 1.12, 0.05, 0.03], [0.2, 1.2, 0.34, 1.42, 0.05, 0.03], [0.36, 1.62, 0.46, 1.9, 0.05, 0.03], [0.02, 0.6, 0.02, 0.8, 0.05, 0.03], [0.52, 2.0, 0.62, 2.22, 0.045, 0.025]], '#4d4643', 0.036),
    ...dots(F, c, G.y, [[0.0, 0.98, 0.045], [0.22, 1.02, 0.035], [0.42, 1.5, 0.035], [0.14, 1.28, 0.035]], '#4d4643', 0.036),
  ];
};
const door = (): RoofPart[] => [
  ...K.door(wall, X(0.34), X(1.5), f, 3.42, { frame: BROWN, leaf: '#4f3428', light: 0.74, panes: [[0.24, 0.45, 0.76, 0.93]], knob: 'r' }), ...houseNumber(wall.F, wall.s(X(0.92)), 2.98, 0.17, '72', '#c9c8c0', 0.08, 0.16), ...nearOnly([h.on(wall, X(1.66), X(1.96), 1.75, 1.9, 0.12, '#b1b0a8')]),
  ...nearOnly([...[0.62, 0.78].map((y) => slab(2.7, 4.45 - (y - 0.62) * 0.3, 4.4, 4.5 - (y - 0.62) * 0.3, y + 0.05, y + 0.14, '#5b2d2c')), slab(2.7, 4.05, 4.4, 4.45, 0.56, 0.6, '#5b2d2c'), ...[2.8, 4.3].map((d) => slab(d - 0.03, 4.08, d + 0.03, 4.46, f, 0.9, '#3a2322'))]),
];
const rear = (): RoofPart[] => {
  const W = T.wing, D = T.shed, N = h.backOf(0, W.d1, W.b), E = h.outside(W.d1, W.b, T.back), Q = h.backOf(0, D.d1, D.b), q = { frame: WHITE, sill: '#9d988c' }, R = '#75463a';
  K.sash(N, X(0.9), X(1.8), 4.1, 5.5, q); K.sash(N, X(3.0), X(3.9), 4.1, 5.5, q); K.sash(E, -12.4, -11.5, 4.1, 5.5, q); K.sash(E, -10.0, -9.1, 1.1, 2.6, q); K.sash(Q, X(0.7), X(1.7), 1.0, 2.1, { ...q, rail: 0 }); K.sash(h.backOf(2.2, 3.4, -5.6), X(2.45), X(3.15), 7.95, 8.75, q);
  return [
    ...dormer(K, X(2.2), X(3.4), -5.6, -3.0, 7.5, 8.9, 9.45, { side: '#8b8d8c', tiles: TILES, line: LINE, trim: WHITE, back: true }), H('#6c483e', ...[W.b - 0.15, T.back].flatMap((b, i): P3[] => [[0, b, W.top], [W.d1 + 0.12, b, W.top], [0, b, W.top + 0.1 + i * 0.1], [W.d1 + 0.12, b, W.top + 0.1 + i * 0.1]])),
    K.course(h.line([W.d1, T.back], [W.d1, W.b], [0, W.b]), 0, W.top - 0.02, 0.02, R, 'painted-brick', '#5b362d'), H('#55585a', ...[D.b - 0.15, W.b].flatMap((b, i): P3[] => [[0, b, D.top], [D.d1 + 0.1, b, D.top], [0, b, D.top + 0.08 + i * 0.4], [D.d1 + 0.1, b, D.top + 0.08 + i * 0.4]])), ...K.door(Q, X(2.9), X(3.8), 0.02, 2.1, { frame: WHITE, leaf: '#6b6a66' }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(X(0.32), 5.4, X(1.52), 9.35, '#8f8b82'), ...wireFence(K, [[X(1.75), 9.0], [X(5.4), 9.0], [X(5.5), 5.7]], 1.0, '#6f7f78'), ...wireFence(K, [[X(1.75), 9.0], [X(1.75), 5.6]], 1.0, '#6f7f78'), K.bed(X(4.95), 6.2), bar(K.front(X(5.0), X(5.1), 5.6).F, 0, 0.05, 0, 1.6, 0.03, '#b08a3a'), ...K.fence([[X(2.15), 5.02, f], [X(4.95), 5.02, f]], 0.75, IRON, { pitch: 0.14, width: 0.018, thick: 0.02 }),
];

export default {
  osm: NO_72.osm, name: '72 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(0.92), T.wall), width: 1.05, height: 3.1, shape: 'rect' }],
  roofParts: [
    ...front(), ...peeling(), ...boards(), ...gabledRoof(h, { S: T.roof, end: T.end[1], G, b: T.wall, y0: 6.6, wall: [2.25, 4.93], over: 0.42, board: WORN, deep: 0.3, tiles: TILES, line: LINE, gutter: '#a9a89f', free: { over: 0.15, b0: T.back, b1: T.wall, y0: 6.45, colour: SIDE, kind: 'brick', mortar: '#75655a' } }),
    ...K.stack(X(5.15), 0.4, 0.5, 0.62, 7.6, 9.75, '#74483b', '#927264', '#544a43', 1), ...stubPorch(h, { floor: f, at: [1.82, 5.25], tiles: '#5e6060', line: '#474a4a', deck: '#8b867d', steps: 0 }), ...middle(h), ...door(), ...rear(), ...yard(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
