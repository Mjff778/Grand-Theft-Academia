import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { block, blockJoinery, BLOCK, JOINT } from './kit/baldwin-henry-block.ts';
import { HENRY, NO_30 } from './kit/baldwin-henry-plan.ts';
import { lights } from './kit/baldwin-henry-shops.ts';
import { carved, endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { houseKit, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { panes } from './kit/shop-walls.ts';

const BRICK = '#7f4632', WHITE = '#c9c9c4', TILES = '#73797a', LINE = '#5f6567', GLASS = '#59646a', TIMBER = '#86735a', SLAT = '#5f4a34', BLUE = '#3a7684';
const H = HENRY.house, K = houseKit(NO_30, { brick: BRICK, mortar: '#95695a', frame: WHITE, sill: WHITE }), { slab, hull } = K, C = [351.55, 359.5] as const, FLOOR = 0.75;
const S = { front: [H.wall + 0.36, 7.65], back: [H.back - 0.3, 7.6], ridge: [-4.7, 11.7] } as const, wall = K.front(H.a0, H.a1, H.wall), F = wall.F;

const house = (): RoofPart[] => {
  const half = 1.9, mid = (C[0] + C[1]) / 2, m = (10.95 - 7.55) / half;
  return [
    ...mainRoof(K, H.a0 - 0.3, mid, S, TILES, LINE, [C[0] - half, C[0] + half, H.wall - 0.1]), ...mainRoof(K, mid, H.a1 + 0.3, S, TILES, LINE, [C[1] - half, C[1] + half, H.wall - 0.1]), ...endWall(K, H.a0, -1, H.back, H.wall, H.eave - 0.05, S), ...endWall(K, H.a1, 1, H.back, H.wall, H.eave - 0.05, S),
    ...C.flatMap((a): RoofPart[] => {
      const G = { a, half, y: 10.95, foot: 7.55 }, c = wall.s(a), plan = [[a - 1.75, H.wall], [a - 0.95, H.wall + 0.8], [a + 0.95, H.wall + 0.8], [a + 1.75, H.wall]] as const, lid = (d: number, y: number): P3[] => [[a - 1.75 - d, H.wall - 0.05, y], [a - 0.95 - d / 2, H.wall + 0.8 + d, y], [a + 0.95 + d / 2, H.wall + 0.8 + d, y], [a + 1.75 + d, H.wall - 0.05, y]];
      return [
        ...gable(K, G, H.wall, H.eave - 0.05, [a - half + 0.05, a + half - 0.05], S, TILES, LINE, 0.4), ...K.barge(a - half, a + half, G.foot, [a, G.y], H.wall + 0.44, WHITE, 0.3),
        ...carved(K.lift(wall, 0.38).F, c, G, 0.2, [[0, 1.0], [0.14, 1.0], [0.18, 0.78], ...range(11).map((i): Pt => { const x = 0.26 + i * 0.135; return [x, m * x + (i % 2 ? 0.74 : 0.5)]; }), [1.66, m * 1.66 + 0.36]], 0, 0.05, WHITE), ...nearOnly(([-1, 1] as const).flatMap((k) => range(5).map((i): RoofPart => { const x = 0.35 + i * 0.27, y = G.y - m * x - 0.42; return F.solid(range(6).map((q): Pt => [c + k * x + 0.05 * Math.cos(q * 1.047), y + 0.05 * Math.sin(q * 1.047)]), 0.42, 0.45, '#6d4a3c'); }))), hull(WHITE, ...[a - 0.04, a + 0.04].flatMap((v): P3[] => [[v, H.wall + 0.36, 10.2], [v, H.wall + 0.46, 10.2], [v, H.wall + 0.36, 11.35], [v, H.wall + 0.46, 11.35]])),
        ...lights(F, [[c, 0.42, 8.0, 8.55]], WHITE, '#6b6a64', 1, { head: WHITE, rise: 0.12, sill: WHITE, rail: WHITE }), ...lights(F, [[c - 0.55, 0.62, 4.95, 6.6], [c + 0.55, 0.62, 4.95, 6.6]], WHITE, GLASS, 1, { head: WHITE, rise: 0.14, sill: WHITE, rail: WHITE }),
        K.course(plan, 0, 4.1, 0, BRICK, 'brick', '#95695a', { depth: 0.3 }), hull(BRICK, ...[0, 4.05].flatMap((y) => plan.map(([p, q]): P3 => [p + (p < a ? 0.1 : -0.1), q - 0.1, y]))), hull('#a9aaa6', ...lid(0.16, 4.06), ...lid(0.16, 4.18), [a - 1.5, H.wall - 0.05, 4.55], [a + 1.5, H.wall - 0.05, 4.55]),
        ...([[plan[0], plan[1], 0.55], [plan[1], plan[2], 0.98], [plan[2], plan[3], 0.55]] as const).flatMap(([p, q, w]) => { const B = K.side(p, q).F; return [...lights(B, [[B.length / 2, w, 1.65, 3.4]], WHITE, GLASS, 1, { head: WHITE, rise: 0.15, sill: WHITE, rail: WHITE }), ...nearOnly([B.slab(0.12, B.length - 0.12, 0, 0.24, 1.22, 0.24, '#3a332c'), B.slab(0.16, B.length - 0.16, 0.03, 0.22, 1.44, 0.14, '#4c6338')])]; }),
      ];
    }),
    ...lights(F, [[wall.s(354.45), 0.85, 4.95, 6.6], [wall.s(356.6), 0.85, 4.95, 6.6]], WHITE, GLASS, 1, { sill: WHITE, rail: WHITE }), K.gutter(C[0] + half, C[1] - half, H.wall + 0.38, 7.68, WHITE), F.slab(wall.s(C[0] + half), wall.s(C[1] - half), 0, 0.34, 7.25, 0.12, WHITE), ...K.pipe(wall, H.a0 + 0.12, 0.2, 7.4, WHITE), ...K.pipe(wall, H.a1 - 0.12, 0.2, 7.4, WHITE), ...K.pipe(wall, 353.52, 4.5, 7.4, WHITE),
    ...K.stack(350.2, -4.7, 0.75, 0.55, 10.2, 12.9, BRICK, '#95695a', '#5a4a42', 2), ...K.stack(360.8, -5.6, 0.55, 0.9, 10.2, 13.0, BRICK, '#95695a', '#5a4a42', 2), ...lights(K.east(H.a1, H.back, H.wall).F, [[8.2, 0.75, 4.9, 6.5], [12.2, 0.75, 4.9, 6.5], [11.0, 0.8, 1.9, 3.5]], WHITE, GLASS, 1, { head: '#6d3b2a', rise: 0.14, sill: WHITE, rail: WHITE }), ...nearOnly([slab(H.a1 + 0.05, -8.6, H.a1 + 0.35, -8.3, 2.5, 12.2, '#b4b5b2')]),
    ...[354.4, 356.65].flatMap((a): RoofPart[] => { const s = wall.s(a); return [F.slab(s - 0.78, s + 0.78, 0, 0.07, FLOOR, 2.65, '#b3b3ab'), F.slab(s - 0.68, s + 0.68, 0, 0.1, FLOOR + 0.02, 2.1, BLUE), panes(F, [[s - 0.34, 0.42, 1.45, 2.65], [s + 0.34, 0.42, 1.45, 2.65], [s, 1.3, 2.95, 3.3]], BLUE, '#4a4238', [1], 0.12), ...nearOnly([F.slab(s - 0.01, s + 0.01, 0, 0.115, FLOOR + 0.04, 2.05, '#2c6670')])]; }), F.slab(wall.s(355.52) - 0.28, wall.s(355.52) + 0.28, 0, 0.06, 1.7, 0.9, '#33302c'),
    slab(353.4, H.wall - 0.05, 357.65, 3.9, 0, FLOOR, '#5f625f'), ...K.flight(353.4, 357.65, 3.9, FLOOR, 5, 0.3, '#5f625f', '#7d807c'),
  ];
};
const pergola = (): RoofPart[] => {
  const frame = (a0: number, b0: number, a1: number, b1: number, y: number, screens: readonly (readonly [p: readonly [number, number], q: readonly [number, number]])[]): RoofPart[] => {
    const long = a1 - a0 > b1 - b0, n = Math.round((long ? b1 - b0 : a1 - a0) / 0.34);
    return [
      ...[a0, a1 - 0.16].flatMap((a) => [b0, b1 - 0.16].map((b) => slab(a, b, a + 0.16, b + 0.16, 0, y, TIMBER))), slab(a0, b0, a1, b0 + 0.1, y - 0.24, y, SLAT), slab(a0, b1 - 0.1, a1, b1, y - 0.24, y, SLAT), slab(a0, b0, a0 + 0.1, b1, y - 0.24, y, SLAT), slab(a1 - 0.1, b0, a1, b1, y - 0.24, y, SLAT),
      ...range(n).map((i) => { const u = (i + 0.5) * 0.34; return long ? slab(a0, b0 + u - 0.06, a1, b0 + u + 0.06, y, y + 0.05, SLAT) : slab(a0 + u - 0.06, b0, a0 + u + 0.06, b1, y, y + 0.05, SLAT); }),
      ...screens.flatMap(([p, q]) => { const B = K.side(p, q).F; return range(8).map((i) => B.slab(0.1, B.length - 0.1, -0.03, 0.03, 0.75 + i * 0.28, 0.13, '#7a5f42')); }),
    ];
  };
  const planter = (a0: number, b0: number, a1: number, b1: number, seed: number): RoofPart[] => { const n = Math.max(2, Math.round(Math.max(a1 - a0, b1 - b0) / 0.9)); return [slab(a0, b0, a1, b1, 0, 0.6, '#8a7355'), slab(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, 0.58, 0.63, '#443c2e'), ...range(n).flatMap((i) => { const u = (i + 0.5) / n; return a1 - a0 > b1 - b0 ? shrub(K, a0 + (a1 - a0) * u, (b0 + b1) / 2, 0.32, 1.05, seed + i) : shrub(K, (a0 + a1) / 2, b0 + (b1 - b0) * u, 0.32, 1.05, seed + i); })]; };
  const table = (a: number, b: number): RoofPart[] => nearOnly([slab(a - 0.38, b - 0.38, a + 0.38, b + 0.38, 0.72, 0.76, '#c3c2bb'), slab(a - 0.04, b - 0.04, a + 0.04, b + 0.04, 0, 0.72, '#26282a'), ...[-0.72, 0.72].map((d) => slab(a + d - 0.2, b - 0.2, a + d + 0.2, b + 0.2, 0.42, 0.47, '#3d3a36'))]);
  return [
    slab(349.6, 3.6, 353.2, 8.0, 0, 0.09, '#7d766a'), slab(357.85, 3.6, 364.3, 8.0, 0, 0.13, '#7d766a'), slab(361.5, -9.2, 364.3, 3.6, 0, 0.09, '#7d766a'), slab(353.4, 5.0, 357.65, 9.6, 0, 0.09, '#8f8b82'),
    ...frame(349.6, 4.3, 353.2, 8.0, 3.0, [[[349.6, 4.3], [349.6, 8.0]]]), ...frame(357.85, 4.3, 361.3, 8.0, 3.0, []), ...frame(361.3, 4.3, 364.3, 8.0, 3.0, [[[364.3, 8.0], [364.3, 4.3]]]), ...frame(361.7, -1.5, 364.3, 3.9, 3.0, [[[364.3, 3.9], [364.3, -1.5]]]), ...frame(361.7, -9.2, 364.3, -1.9, 3.0, [[[361.7, -9.2], [364.3, -9.2]], [[364.3, -1.9], [364.3, -9.2]]]),
    ...planter(349.7, 8.05, 353.1, 8.75, 40), ...planter(357.95, 8.05, 364.2, 8.75, 50), ...[[350.6, 5.4], [352, 6.9], [359, 5.6], [360.3, 7], [362.8, 5.5], [363, 1.2], [363, -4], [363, -7]].flatMap(([a, b]) => table(a!, b!)), ...nearOnly([hull('#6f7480', ...[357.95, 358.2].flatMap((a): P3[] => [[a, 7.7, 0.7], [a, 7.95, 0.7], [a, 7.7, 2.8], [a, 7.95, 2.8]])), hull('#6f7480', ...[361.15, 361.45].flatMap((a): P3[] => [[a, 7.7, 0.7], [a, 7.95, 0.7], [a, 7.7, 2.8], [a, 7.95, 2.8]]))]),
    ...nearOnly(painted(K.front(353.55, 354.2, 8.4).F, [[[0, 0.1], [0.65, 0.1], [0.65, 1.1], [0, 1.1]]], '#2a2c2a', 0.03)),
  ];
};

export default {
  osm: NO_30.osm, name: '30 Baldwin Street',
  style: 'blank', wall: BLOCK, roof: '#7f7b72', trim: WHITE, glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [{ wall: K.ab(354.4, H.wall), width: 1.4, height: 2.9, shape: 'rect' }, { wall: K.ab(330.95, HENRY.shop.b), width: 1.1, height: 2.5, shape: 'rect' }, { wall: K.ab(336.95, HENRY.shop.b), width: 1.2, height: 2.6, shape: 'rect' }],
  roofParts: [...house(), ...pergola(), ...block(), ...K.joinery(), ...blockJoinery()],
} satisfies BuildingProfile;
