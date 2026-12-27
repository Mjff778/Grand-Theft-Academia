import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, shrub, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_104 as BAY, H104, NO_104 } from './kit/baldwin-north-plan.ts';
import { carved, crown, cuts, dots, endWall, gable, mainRoof, surround, type Slopes } from './kit/baldwin-north-gables.ts';

const PAINT = '#cbc3aa', SEAM = '#a39a80', TAN = '#b3a88b', CREAM = '#c9c1a6', TILES = '#404347', LINE = '#2d3033', BROWN = '#42302a', SIDING = '#7f8588', TIN = '#bdb498', WOOD = '#625a4d', GRAIN = '#3d372e', BLACK = '#1f2022';
const K = houseKit(NO_104, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: TAN, surface: 'painted-brick', shade: '#8f8770' });
const { front, back, west, side, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, bay: B, gable: G, wing: W, shed: D, floor: FLOOR } = H104, wall = front(a0, B.a0, b1), upper = front(B.a0, a1, B.b), free = (S: Side): Side => ({ F: S.F, s: (x) => x });
const main: Slopes = { front: [B.b + 0.32, H104.eave + 0.02], back: [b0 - 0.2, 6.75], ridge: [H104.ridge.b, H104.ridge.y] };

const face = (): RoofPart[] => {
  const mid = side(BAY[1]!, BAY[2]!), l = side(BAY[0]!, BAY[1]!), r = side(BAY[2]!, BAY[3]!), n = mid.F.length, ml = l.F.length, mr = r.F.length, parts: RoofPart[] = [];
  const light = (S: Side, p: number, q: number, y0: number, y1: number, rise = 0.1): void => { parts.push(surround(S, p, q, y0, y1, 0.09, TAN), ...crown(S, p - 0.09, q + 0.09, y1, rise, TAN, PAINT, { out: 0.03, shade: SEAM })); sash(S, p, q, y0, y1); };
  light(wall, 57.0, 57.76, 4.34, 6.04); light(upper, 59.25, 59.94, 4.34, 6.02); light(upper, 60.48, 61.13, 4.34, 6.02); light(free(mid), n / 2 - 0.4, n / 2 + 0.4, 1.17, 2.8, 0.12); light(free(l), ml / 2 - 0.2, ml / 2 + 0.2, 1.17, 2.75); light(free(r), mr / 2 - 0.2, mr / 2 + 0.2, 1.17, 2.75);
  parts.push(surround(upper, 59.92, 60.4, 7.18, 8.05, 0.09, TAN)); sash(upper, 59.92, 60.4, 7.18, 8.05);
  const ring = (d: number, y: number): P3[] => [[BAY[0]![0] - d, B.b - 0.02, y], [BAY[1]![0] - d * 0.45, BAY[1]![1] + d, y], [BAY[2]![0] + d * 0.45, BAY[2]![1] + d, y], [BAY[3]![0] + d, B.b - 0.02, y]], low = ring(0.22, 3.6), top: P3[] = [[58.95, B.b, 3.98], [59.6, B.b + 0.12, 3.98], [60.85, B.b + 0.12, 3.98], [61.55, B.b, 3.98]];
  return [
    ...parts, hull(CREAM, ...ring(0.1, 3.36), ...ring(0.2, 3.46), ...ring(0.22, 3.6)), hull(TIN, ...low, ...top), ...nearOnly([course([...BAY], 3.2, 3.26, 0.04, SEAM)]),
    slab(a0, b1, B.a0 + 0.02, B.b + 0.3, 6.32, 6.8, WHITE), slab(B.a0 - 0.02, B.b, 58.98, B.b + 0.3, 6.32, 6.8, WHITE), slab(61.32, B.b, a1, B.b + 0.3, 6.32, 6.8, WHITE), ...nearOnly([...range(16).map((i) => on(K.front(a0, 58.98, B.b + 0.3), a0 + 0.08 + i * 0.17, a0 + 0.09 + i * 0.17, 6.34, 6.78, 0.008, '#a5a6a2', 0)), ...range(5).map((i) => on(K.front(61.32, a1, B.b + 0.3), 61.42 + i * 0.17, 61.43 + i * 0.17, 6.34, 6.78, 0.008, '#a5a6a2', 0))]),
    K.gutter(a0 - 0.05, G.a - G.half + 0.05, B.b + 0.32, H104.eave + 0.06, BROWN), K.gutter(G.a + G.half - 0.05, a1, B.b + 0.32, H104.eave + 0.06, BROWN), ...K.pipe(wall, a0 + 0.24, 3.9, 6.4, BROWN), ...K.pipe(upper, a1 - 0.12, 3.6, 6.4, BROWN), ...nearOnly([on(upper, 61.9, 61.96, 0.1, 6.3, 0.06, '#8f9594'), on(wall, 58.42, 58.47, 3.8, 5.95, 0.06, '#5b4d3e'), on(wall, 58.4, 58.68, 5.55, 5.7, 0.1, IRON)]),
  ];
};
const boards = (): RoofPart[] => {
  const S = K.lift(upper, 0.4), c = S.s(G.a), F = S.F, m = (G.y - G.foot) / G.half, at = (x: number, d: number): Pt => [x, m * x + d], edge: Pt[] = [[0, 0.98], [0.28, 0.98], at(0.4, 0.5), at(1.0, 0.5), at(G.half + 0.02, 0.5)], CUT = '#6d6654';
  const slots = range(4).map((i) => { const x = 0.52 + i * 0.24, [, d] = at(x, 0.3), [, e] = at(x + 0.14, 0.3); return [x, d, x + 0.14, e, 0.02, 0.02] as const; });
  return [
    ...K.barge(G.a - G.half - 0.02, G.a + G.half + 0.02, G.foot - 0.02, [G.a, G.y + 0.01], B.b + 0.43, CREAM, 0.15, 0.08), ...carved(F, c, G, 0.12, edge, -0.03, 0.01, CREAM),
    ...cuts(F, c, G.y, [...slots, [0.03, 0.36, 0.09, 0.48, 0.02, 0.03], [0.09, 0.48, 0.03, 0.62, 0.03, 0.02], [0.05, 0.72, 0.13, 0.68, 0.03, 0.03], [0.13, 0.68, 0.2, 0.76, 0.03, 0.03], [0.2, 0.76, 0.13, 0.84, 0.03, 0.03], [0.27, 0.82, 0.38, 0.86, 0.02, 0.05]], CUT, 0.016), ...dots(F, c, G.y, [[0.13, 0.77, 0.025], ...range(4).map((i) => [0.46 + i * 0.24, at(0.46 + i * 0.24, 0.3)[1], 0.036] as const), [1.4, at(1.4, 0.36)[1], 0.03]], CUT, 0.016),
  ];
};
const roofs = (): RoofPart[] => [
  ...mainRoof(K, a0 - 0.08, a1, main, TILES, LINE, [G.a - G.half, G.a + G.half, B.b - 0.1]), ...K.rows([a0, b0], [a0, b1], 0.3, 6.7, 1, () => [b0, b1 - 0.05], { out: 0.05, colour: SIDING, kind: 'siding', depth: 0.14 }), ...endWall(K, a0, -1, b0, b1, 6.7, main, { out: 0.05, colour: SIDING, kind: 'siding' }), ...gable(K, G, B.b, 6.75, [B.a0, a1], main, TILES, LINE, 0.38, 0.13), ...boards(),
  hull(PAINT, [a1 - 0.2, b0, 6.6], [a1 - 0.02, b0, 6.6], [a1 - 0.2, 0, 6.6], [a1 - 0.02, 0, 6.6], [a1 - 0.2, b0, 6.7], [a1 - 0.02, 0, 6.7]), ...K.pipe(back(a0, a1, b0), a1 - 0.3, 0.3, 6.6, BROWN), slab(57.3, 1.0, 57.4, 1.1, 8.3, 9.55, '#c9c9c4'),
  hull(TILES, ...[a0 - 0.05, W.a1 + 0.1].flatMap((a): P3[] => [[a, W.b - 0.15, W.top], [a, b0, W.top], [a, b0, W.top + 0.7], [a, W.b - 0.15, W.top + 0.1]])), hull('#4d5052', ...[a0 - 0.05, D.a1 + 0.1].flatMap((a): P3[] => [[a, D.b - 0.15, D.top], [a, W.b, D.top], [a, W.b, D.top + 0.5], [a, D.b - 0.15, D.top + 0.08]])),
];
const porch = (): RoofPart[] => {
  const p = a0 + 0.05, q = 58.42, b = 5.02, roof: P3[] = [[p, b1, 3.98], [q - 0.1, b1, 3.98], [q, b + 0.1, 3.52], [p, b + 0.1, 3.52]], pier = (a: number): RoofPart[] => [K.block4(a - 0.19, b - 0.42, a + 0.19, b - 0.04, 0, 1.5, '#8a4a38', 'brick', '#a8968a'), slab(a - 0.23, b - 0.46, a + 0.23, b, 1.5, 1.62, CREAM), slab(a - 0.06, b - 0.29, a + 0.06, b - 0.17, 1.62, 3.42, CREAM)];
  return [
    hull(TILES, ...roof, ...roof.map(([a, v, h]): P3 => [a, v, h - 0.1])), K.slates([roof], 0.19, LINE), K.gutter(p, q, b + 0.1, 3.52, BROWN), slab(p + 0.02, b1, q - 0.06, b, 3.38, 3.44, PAINT), slab(p + 0.02, b - 0.26, q - 0.06, b - 0.1, 3.3, 3.42, CREAM), ...pier(p + 0.2), ...pier(58.16),
    surround(wall, 57.0, 57.88, FLOOR, 2.72, 0.1, TAN), ...crown(wall, 56.9, 57.98, 2.72, 0.2, TAN, PAINT, { out: 0.03, shade: SEAM }), ...K.door(wall, 57.0, 57.88, FLOOR, 2.72, { frame: '#2b2b2c', leaf: BLACK, panes: [], knob: 'l' }),
    ...nearOnly([...range(5).map((i) => { const S = wall, s = S.s(57.44), t = (Math.PI * (i + 0.5)) / 5; return S.F.solid([[s, 2.18], [s + 0.24 * Math.cos(t - 0.22), 2.18 + 0.24 * Math.sin(t - 0.22)], [s + 0.24 * Math.cos(t + 0.22), 2.18 + 0.24 * Math.sin(t + 0.22)]], 0.05, 0.1, '#9fa5a3'); }), on(wall, 58.12, 58.24, 2.3, 2.52, 0.14, IRON), on(wall, 56.55, 56.78, 1.75, 1.95, 0.12, BLACK), on(wall, 58.35, 58.62, 1.75, 2.1, 0.14, '#9b9d97'), on(wall, 57.1, 57.4, 0.9, 1.55, 0.1, '#2c2d2f'), on(wall, 57.48, 57.78, 0.9, 1.55, 0.1, '#2c2d2f')]),
    slab(a0 + 0.05, b1 - 0.1, 58.36, b - 0.05, 0, FLOOR, CONCRETE), ...K.flight(56.68, 57.98, b - 0.05, FLOOR, 4, 0.27, CONCRETE), ...K.fence([[58.16, b1 + 0.1, FLOOR], [58.16, b - 0.42, FLOOR]], 0.85, WOOD, { pitch: 0.12, width: 0.05, thick: 0.03, posts: false }), ...K.pipe(front(p, q, b - 0.05), q - 0.06, 0.1, 3.3, BROWN),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(a0, W.a1, W.b), S = back(a0, D.a1, D.b), w = west(a0, D.b, b0), M = back(W.a1, a1, b0);
  sash(N, 57.6, 58.5, 4.0, 5.3); sash(M, 61.0, 61.8, 4.2, 5.7); sash(M, 61.0, 61.8, 1.2, 2.8); sash(w, -7.6, -6.8, 3.9, 5.1); sash(w, -11.6, -10.8, 1.1, 2.2); sash(S, 56.9, 57.8, 1.0, 2.1, { rail: 0, lights: 2 });
  return K.door(S, 58.8, 59.7, 0.02, 2.05, { frame: WHITE, leaf: '#7a7365' });
};
const yard = (): RoofPart[] => [K.paving(56.6, 6.0, 61.6, 8.9, '#96928a'), ...K.boards([58.3, 9.1], [61.5, 9.1], 1.15, WOOD, GRAIN), ...K.boards([58.3, 7.2], [58.3, 9.05], 1.1, WOOD, GRAIN), ...K.boards([61.55, 5.6], [61.55, 9.05], 1.15, WOOD, GRAIN), ...shrub(K, 58.9, 9.3, 0.3, 0.7, 101, ['#5b7a3c', '#6d8d46', '#4a6431'])];

export default {
  osm: NO_104.osm, name: '104 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(57.44, b1), width: 0.72, height: 2.55, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
