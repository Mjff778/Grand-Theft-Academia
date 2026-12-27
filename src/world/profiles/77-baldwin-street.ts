import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { gabledRoof, square } from './kit/baldwin-north-end.ts';
import { carved, dots } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, disc, GLASS, letters, nearOnly, painted, range, stroke, WHITE, type Pt } from './kit/baldwin-north-pieces.ts';
import { backWindows, corbels, lowRoof } from './kit/baldwin-south-east.ts';
import { BAY_77, ONE_77 as T, SO_77 } from './kit/baldwin-south-end-plan.ts';
import { BOARD, bayWindows, cooler, flatWing, greenFence, GUTTER, lowPorch } from './kit/baldwin-south-end-terrace.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const RED = '#77403c', SEAM = '#5e302d', TILES = '#5f5552', LINE = '#4a423f', f = T.porch.floor, end = T.end;
const h = halfHouse(SO_77, T.party, -1, { brick: RED, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#3a2a28' }), { K, X, slab, headed } = h, wall = h.frontOf(0, end, T.wall), G = T.gable, q = { fill: WHITE, plate: WHITE, rise: 0.12, d: 0.06, sill: WHITE, rail: 0.36, frame: '#4a332c' };

const front = (): RoofPart[] => {
  const mid = h.frontOf(BAY_77[1][0], BAY_77[2][0], BAY_77[1][1]);
  return [
    ...headed(wall, X(1.17), X(1.92), 4.38, 5.95, q), ...headed(wall, X(3.54), X(4.31), 4.38, 5.95, q), ...K.arched(wall, X(G.d), 6.95, 0.6, 1.02, { ring: RED, sill: WHITE, frame: WHITE }), ...bayWindows(h, BAY_77, 3.5, 4.38, 1.72, 3.0, { ...q, side: 0.17, rail: 0.45 }), ...cooler(mid, X(3.5), X(4.38), 1.05, 1.68, 0.35),
    ...K.door(wall, X(1.0), X(1.92), f, 2.98, { frame: '#5a4234', leaf: '#46322a', panes: [[0.24, 0.42, 0.76, 0.92]], light: 0.36, knob: 'l' }), ...nearOnly([K.on(wall, X(2.3), X(2.62), 2.1, 2.5, 0.14, '#9a9d9b'), K.on(wall, X(2.05), X(2.55), 1.55, 1.85, 0.16, '#c4c3bd'), ...houseNumber(wall.F, wall.s(X(2.2)), 1.62, 0.14, '77', '#2b2b2b', 0.17), K.on(wall, X(2.4), X(2.46), 0.6, 2.1, 0.06, '#8d908e')]),
    ...corbels(wall, [0.1, 0.32, 2.62, 2.83, 3.36, 4.55].map(X), 6.5, 0.4, '#bdbcb5', 0.5), ...K.pipe(wall, X(end - 0.1), 0.1, 6.5, '#b9b8b0', 0.3), ...K.pipe(wall, X(2.45), 3.95, 5.5, '#b9b8b0'),
  ];
};
const gable = (): RoofPart[] => {
  const S = h.frontOf(G.d - 2, G.d + 2, T.wall + 0.42), F = S.F, c = S.s(X(G.d)), r = T.arch.r, edge: Pt[] = [...range(9).map((i): Pt => { const t = (i * Math.PI) / 16; return [r * Math.sin(t), G.y - (T.arch.y + r * Math.cos(t))]; }), [r + 0.02, G.y - 6.72], [G.half - 0.02, G.y - 6.72]];
  return [
    ...gabledRoof(h, { S: T.roof, end, G, b: T.wall, y0: 6.75, wall: [0, 3.3], over: 0.4, board: BOARD, deep: 0.24, tiles: TILES, line: LINE, gutter: GUTTER }), ...carved(F, c, { ...G, a: G.d }, 0.1, edge, -0.05, 0.02, BOARD), h.slab(G.d - r - 0.45, T.wall, G.d - r, T.wall + 0.44, 6.62, 6.74, BOARD), h.slab(G.d + r, T.wall, G.d + r + 0.45, T.wall + 0.44, 6.62, 6.74, BOARD),
    ...nearOnly([...range(8).map((i) => { const [x0, d0] = edge[i]!, [x1, d1] = edge[i + 1]!; return ([-1, 1] as const).map((j) => F.solid(stroke([c + j * x0, G.y - d0, c + j * x1, G.y - d1, 0.07, 0.07]), 0, 0.05, '#cfcfc9')); }).flat(), ...painted(F, [[[c - 0.27, 8.3], [c + 0.27, 8.3], ...range(7).map((i): Pt => [c + 0.27 * Math.cos((i * Math.PI) / 6), 8.32 + 0.2 * Math.sin((i * Math.PI) / 6)])]], '#4b2f2c', 0.03), ...range(5).map((i) => F.solid(disc(c + 0.24 * Math.cos((i * Math.PI) / 4), 8.36 + 0.18 * Math.sin((i * Math.PI) / 4), 0.045, 6), 0.02, 0.045, BOARD)), bar(F, c - 0.5, c + 0.5, 8.17, 8.27, 0.05, '#cfcfc9', 0)]),
    ...dots(F, c, G.y, [[1.12, 2.52, 0.05], [1.05, 2.63, 0.05], [1.19, 2.63, 0.05], [0.05, 0.62, 0.035], [0.12, 0.76, 0.04]], '#3f3533', 0.03),
  ];
};
const porch = (): RoofPart[] => {
  const P = T.porch, S = h.frontOf(0.6, 3.3, P.b), [p, r] = P.at;
  return [
    ...lowPorch(h, 0, 5.35, P, T.wall, { hip1: 0.4 }), ...P.at.flatMap((d) => square(h, d, P.post, f, 3.42, 0.08, '#c3c2bb')), h.slab(p - 0.18, P.post - 0.02, r + 0.16, P.b + 0.06, 2.88, 3.45, '#a83f40'), ...letters(h.lift(S, 0.06).F, S.s(X((p + r) / 2)), 3.04, 0.26, 'PEACE LUCK HONOUR', '#231d1d', 0.045, 2.1, 0.17),
    slab(0.3, T.wall - 0.05, r + 0.2, P.b, 0, f - 0.05, RED), slab(0.28, T.wall - 0.05, r + 0.22, P.b + 0.03, f - 0.05, f, '#8f8a7e'), ...h.flight(...h.span(0.95, 2.0), P.b + 0.03, f, 3, 0.3, '#8f897c'), ...K.fence([[X(2.05), P.post, f], [X(2.85), P.post, f]], 0.6, '#8d6b45', { pitch: 0.14, width: 0.05, thick: 0.03, rail: 0.06 }),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, N = h.backOf(W.d0, W.d1, W.b), Q = h.backOf(W.d0, W.d1, T.tail.b), U = h.outside(W.d1, W.b, T.back), V = h.inside(W.d0, W.b, T.back);
  backWindows(h, N, [[1.8, 0.9, 4.2, 5.4], [3.5, 0.9, 4.2, 5.4]]); backWindows(h, Q, [[1.7, 1.0, 0.9, 2.2]]); for (const b of [-11, -14.4]) { K.sash(U, b, b + 0.85, 4.0, 5.3); K.sash(V, b, b + 0.85, 4.0, 5.3); K.sash(U, b, b + 0.85, 1.0, 2.4); }
  return [...flatWing(h, W.d0, W.d1, W.b, T.back, W.top), ...lowRoof(h, W.d0, W.d1, T.tail.b, W.b, T.tail.top + 0.03, '#6b6c6a', '#a9a8a1'), ...K.door(Q, X(3.6), X(4.5), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] })];
};
const yard = (): RoofPart[] => [
  slab(0.92, 4.55, 1.98, 9.42, 0, 0.12, '#8d877b'), K.bed(X(4.0), 6.2), ...wireFence(K, [[X(end), 9.12], [X(2.1), 9.12]], 1.1), ...wireFence(K, [[X(0.85), 9.12], [X(0.05), 9.12]], 1.1), ...greenFence(h, [[0.05, 9.12], [0.05, 3.9]]), ...wireFence(K, [[X(end), 5.2], [X(end), 9.12]], 1.1), ...dustbin(K, X(2.35), 5.3, '#3a7a3c'),
  ...nearOnly([[3.6, 5.2, '#8a5436'], [4.0, 5.5, '#2b2c2d'], [4.5, 5.1, '#8a5436']].map(([d, b, c]) => h.H(c as string, ...range(6).flatMap((i) => { const t = i * 1.047, x = Math.cos(t), z = Math.sin(t); return [[(d as number) + 0.13 * x, (b as number) + 0.13 * z, 0.02], [(d as number) + 0.18 * x, (b as number) + 0.18 * z, 0.32]] as const; })))),
  ...K.stack(X(end - 0.32), -0.9, 0.6, 0.8, 7.5, 10.55, '#6d6a63', '#8b887f', '#5f5c56', 0), h.H('#b9b8b1', ...[end - 0.32, end + 0.02].flatMap((d) => [[d, 2.7, 6.9], [d, 2.7, 7.25], [d, -0.5, 9.4], [d, -0.5, 9.75]] as const)),
];

export default {
  osm: SO_77.osm, name: '77 Baldwin Street',
  style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.46), T.wall), width: 0.85, height: 2.9, shape: 'rect' }],
  roofParts: [...front(), ...gable(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
