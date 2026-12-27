import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, disc, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { BOARD_WHITE as WHITE, boxDormer, framed, HEDGE, PANES, pediment } from './kit/beverley-cecil-baldwin-pieces.ts';
import { C203 as C, NO_203 } from './kit/beverley-cecil-baldwin-plan.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';

const RED = '#7c4832', SEAM = '#6a3e2c', TILES = '#605d57', LINE = '#4d4a45', STONE = '#9c8f74', FRAME = '#b9b9b1', SLATE = '#3f4042';
const K = houseKit(NO_203, { brick: RED, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4f2c1f' }), { slab, hull } = K, G = C.gable, P = C.porch, f = P.floor;
const L = K.lift(K.front(C.a0, C.split, C.wall), 0.09), R = K.lift(K.front(C.split, C.a1, C.right), 0.09), N = K.lift(K.west(C.a0, C.back, C.wall), 0.12), B = K.lift(K.back(C.a0, C.a1, C.back), 0.09);
const arch = (S: Side, p: number, q: number, y: number): RoofPart[] => crown(S, p, q, y, 0.02, RED, '#8a5038', { out: 0.03, deep: 0.27, shade: '#5f3526' });

const roof = (): RoofPart[] => {
  const a0 = C.a0 - 0.35, b0 = C.back - 0.3, front = C.wall + 0.32, hip = -14.2, e = C.a1 + 0.3;
  return [
    ...K.slope([[a0, front, G.foot], [G.a, front, G.y], [G.a, hip, G.y], [a0, b0, G.foot]], TILES, LINE, 0.13), ...K.slope([[a0, b0, G.foot], [G.a, hip, G.y], [G.a + G.half, b0, G.foot]], TILES, LINE, 0.13), ...K.slope([[G.a + G.half, front, G.foot], [G.a, front, G.y], [G.a, hip, G.y], [G.a + G.half, b0, G.foot]], TILES, LINE, 0.13),
    ...mainRoof(K, G.a + 1.0, e, C.slopes, TILES, LINE), ...mainRoof(K, G.a + 1.0, e, C.second, TILES, LINE), ...endWall(K, C.a1, 1, -11.2, C.right, 6.9, C.slopes, { out: 0.02 }), ...endWall(K, C.a1, 1, C.back, -11.2, 6.9, C.second, { out: 0.02 }),
    ...gable(K, G, C.wall + 0.05, 7.12, [C.a0, C.split], { front: [-3.5, G.foot], ridge: [-9, G.y], back: [C.back, G.foot] }, TILES, LINE, 0.3), ...verge(K, G.a, G.half + 0.03, G.foot, G.y + 0.02, C.wall + 0.42, C.wall, WHITE, 0.3, LINING),
    slab(C.a0 - 0.32, C.wall - 0.02, C.split + 0.2, C.wall + 0.3, 6.95, 7.2, WHITE), slab(C.a0 - 0.32, C.wall - 0.02, C.split + 0.1, C.wall + 0.2, 6.8, 6.96, '#b9b8b1'), slab(C.split, C.right, e, C.right + 0.34, 6.72, 6.9, '#b9b8b1'), slab(C.split, C.right, e, C.right + 0.4, 6.88, 7.12, WHITE), K.gutter(C.split + 0.15, e, C.right + 0.4, 7.12, WHITE),
    slab(a0, b0, C.a0, front, 6.93, 7.1, WHITE), slab(C.a0, b0, e, C.back, 6.93, 7.08, WHITE), ...([C.slopes, C.second] as const).flatMap((S) => [S.front, S.back].map((u) => hull(WHITE, ...[e, e + 0.05].flatMap((a): P3[] => [[a, u[0], u[1] + 0.02], [a, S.ridge[0], S.ridge[1] + 0.02], [a, u[0], u[1] - 0.18], [a, S.ridge[0], S.ridge[1] - 0.2]])))),
    ...boxDormer(K, 165.75, -7.6, 167.65, -5.55, 7.6, 9.0, SLATE, WHITE, TILES, 0.24), framed(K, K.front(165.75, 167.65, -5.55), 166.15, 167.25, 8.12, 8.88, WHITE, 2, 0.5), ...boxDormer(K, 160.2, -8.9, 161.9, -6.2, 7.6, 9.45, SLATE, WHITE, TILES, 0.3), framed(K, K.west(160.2, -8.9, -6.2), -8.55, -6.55, 8.45, 9.3, WHITE, 2, 0.5),
    ...boxDormer(K, 161.4, -15.6, 163.5, -13.9, 7.7, 9.35, SLATE, WHITE, TILES, 0.26), framed(K, K.back(161.4, 163.5, -15.6), 161.75, 163.15, 8.35, 9.2, WHITE, 2, 0.5),
  ];
};
const front = (): RoofPart[] => {
  const s = L.s(162.45), { near, mid, far } = canted(K, C.bay, 0.09);
  K.sash(L, 160.85, 162.0, 4.25, 6.33, { rail: 0.48 }); K.sash(L, 163.4, 164.5, 4.25, 6.33, { rail: 0.48 }); K.sash(R, 166.4, 167.4, 4.2, 6.12, { rail: 0.48 });
  K.sash(mid, 161.75, 162.95, 1.0, 2.85); K.sash(near, 0.25, 0.95, 1.0, 2.85); K.sash(far, 0.25, 0.95, 1.0, 2.85); K.sash(R, 167.45, 167.95, 1.5, 2.6, { rail: 0.45 });
  return [
    L.F.solid(disc(s, 8.42, 0.7, 14), -0.1, 0.05, WHITE), L.F.solid(disc(s, 8.42, 0.54, 14), 0, 0.06, GLASS), ...nearOnly(painted(L.F, range(14).map((i) => { const at = (r: number, t: number): Pt => [s + r * Math.cos(t), 8.42 + r * Math.sin(t)], u = (i * Math.PI) / 7, w = ((i + 1) * Math.PI) / 7 - 0.05; return [at(0.74, u), at(1.0, u), at(1.0, w), at(0.74, w)]; }), '#8a5038', 0.012)),
    ...arch(L, 160.85, 162.0, 6.35), ...arch(L, 163.4, 164.5, 6.35), ...arch(R, 166.4, 167.4, 6.14), K.course([[C.a0, C.wall], [C.split, C.wall]], 6.68, 6.8, 0.04, '#73422e'), K.course([[C.split, C.right], [C.a1, C.right]], 6.42, 6.52, 0.04, '#73422e'),
    ...([[165.0, 165.6, C.wall], [167.85, 168.45, C.right]] as const).map(([p, q, b]) => K.course([[p, b], [q, b]], 5.5, 6.72, 0.05, '#7a4631', 'brick', SEAM)), ...K.pipe(L, 165.5, 3.4, 6.75, WHITE, 0.3),
    K.course(C.bay, 3.15, 3.42, 0.16, WHITE), K.course(C.bay, 0, 0.6, 0.05, '#8a8172', 'rough-stone'), K.course([[C.split, C.right], [C.a1, C.right]], 0, 0.45, 0.05, '#8a8172', 'rough-stone'),
    ...K.door(R, 166.0, 167.0, f, 2.86, { frame: '#a9a99f', leaf: '#3c4850', light: 0.32, panes: PANES.top }),
  ];
};
const porch = (): RoofPart[] => [
  slab(P.a0, C.right, P.a1, P.b, 0, f, '#5d625f'), ...K.flight(166.5, 168.15, P.b, f, 3, 0.3, '#8b887f'), ...pediment(K, 165.3, 169.15, C.right, P.b, { beam: 2.7, foot: 3.1, peak: 4.15 }, { tiles: TILES, line: LINE, board: WHITE, face: '#b7b8ae' }),
  ...nearOnly(range(7).map((i) => slab(166.35 + i * 0.29, P.b - 0.02, 166.38 + i * 0.29, P.b + 0.015, 3.2, 3.75 - Math.abs(i - 3) * 0.12, '#9fa098'))),
  ...[165.95, 168.5].flatMap((a) => [
    K.block4(a - 0.36, P.b - 0.4, a + 0.36, P.b, 0, 1.32, '#5f4238', 'brick', '#7a6357'), slab(a - 0.4, P.b - 0.44, a + 0.4, P.b + 0.04, 1.32, 1.5, '#8f8674'), ...[-0.27, 0.27].map((d) => slab(a + d - 0.07, P.b - 0.27, a + d + 0.07, P.b - 0.13, 1.5, 2.72, WHITE)),
    hull(WHITE, [a - 0.2, P.b - 0.23, 2.7], [a + 0.2, P.b - 0.23, 2.7], [a - 0.2, P.b - 0.17, 2.7], [a + 0.2, P.b - 0.17, 2.7], [a - 0.2, P.b - 0.23, 2.4], [a - 0.2, P.b - 0.17, 2.4], [a - 0.06, P.b - 0.23, 2.62], [a - 0.06, P.b - 0.17, 2.62], [a + 0.2, P.b - 0.23, 2.4], [a + 0.2, P.b - 0.17, 2.4]),
  ]),
  ...K.pipe(K.front(165, 170, P.b), 168.95, 0.2, 2.95, WHITE, 0.1),
];
const rest = (): RoofPart[] => {
  for (const [b, w, y0, y1] of [[-12.0, 0.45, 4.3, 6.2], [-15.6, 0.45, 0.95, 2.8], [-12.2, 0.45, 0.95, 2.8], [-9.6, 0.45, 0.95, 2.8]] as const) K.sash(N, b - w, b + w, y0, y1);
  for (const [a, y0, y1] of [[161.2, 4.4, 6.1], [164.6, 4.4, 6.1], [161.2, 1.2, 2.8], [166.9, 4.4, 5.9]] as const) K.sash(B, a - 0.42, a + 0.42, y0, y1);
  return [K.course([[C.a0, C.back], [C.a0, C.wall]], 0, 0.45, 0.03, '#7a6a5c', 'rough-stone'), ...K.door(B, 163.8, 164.65, 0.05, 2.15, { frame: WHITE, leaf: '#6b6a62', panes: PANES.top }), ...K.pipe(N, -4.75, 0.2, 6.9, WHITE), ...K.stack(165.2, -12.6, 0.6, 0.8, 8.4, 11.3, '#6b4131', SEAM, '#8b8172', 2),
    ...shrub(K, 161.0, -2.35, 1.0, 3.1, 2301, ['#5d6b3c', '#73804c', '#475330']), ...shrub(K, 163.4, -2.1, 0.9, 2.5, 2302, ['#657341', '#7d8a55', '#4c5832']), ...shrub(K, 164.75, -1.75, 0.5, 1.3, 2303, HEDGE), ...shrub(K, 158.0, -6.4, 0.5, 0.9, 2304, HEDGE), ...shrub(K, 157.8, -9.0, 0.55, 1.0, 2305, HEDGE), ...shrub(K, 157.9, -14.0, 0.5, 0.95, 2306, HEDGE)];
};
export default {
  osm: NO_203.osm, name: '203 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(166.5, C.right), width: 0.9, height: 2.3, shape: 'rect' }],
  roofParts: [...roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_203, ['#8f8b82']), ...K.joinery()],
} satisfies BuildingProfile;
