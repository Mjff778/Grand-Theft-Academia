import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, gable, mainRoof, type Slopes } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, IRON, nearOnly, range, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { ivy } from './kit/burwash-hall-lower-doors.ts';
import { lit, verge } from './kit/spadina-crescent-pieces.ts';
import { lintel, voussoirs } from './kit/spadina-harbord-arches.ts';
import { H594 as H, NO_594 } from './kit/spadina-harbord-plan.ts';
import { COPPER, hedge, tub } from './kit/spadina-harbord-yards.ts';
import { deck, pickets } from './kit/spadina-willcocks-bays.ts';
import { archOutline } from './kit/stonework.ts';

const PURPLE = '#66525a', SEAM = '#56454c', BLACK = '#2a2b2b', SOFT = '#3a3b3a', BOARD = '#4e524f', CREAM = '#b8b2a2', TILES = '#4b4d4c', LINE = '#393b3a', LEAVES = '#54673a';
const K = houseKit(NO_594, { brick: PURPLE, mortar: SEAM, frame: BLACK, sill: CREAM, surface: 'painted-brick', shade: '#352a2f' }), { on, slab, hull } = K, S = H.shop, D = S.door, G = H.gable, C = H.cross;
const W = K.front(H.a0, H.a1, H.front), F = K.front(H.a0, H.a1, S.b), South = K.west(H.a0, H.back, H.front), slopes: Slopes = { front: [H.front + 0.28, C.foot], back: [C.b - C.half - 0.25, C.foot], ridge: [C.b, C.y] };

const creeper = (w: Side, ...rest: Parameters<typeof ivy> extends [unknown, ...infer R] ? R : never): RoofPart[] => ivy({ ...w, length: w.F.length }, ...rest).map((p) => (p.type === 'flecks' ? { ...p, colours: ['#434d2c', '#525d34', '#364024', '#5f6a3b'] } : p));
const shop = (): RoofPart[] => {
  const y0 = 0.78, y1 = 3.42, t = 2.98, L = K.lift(F, 0.03), V = K.front(D.a0, D.a1, D.b), canted = K.side([D.a1, D.b], [D.a2, S.b]), Q: Side = { F: canted.F, s: (x) => x }, q = Q.F.length, wall: AB[][] = [[[H.a0, -0.45], [H.a0, S.b], [D.a0, S.b]], [[D.a2, S.b], [H.a1, S.b], [H.a1, -0.45]]];
  return [
    ...wall.flatMap((p) => [K.course(p, 0, y0 - 0.12, 0.05, BLACK), K.course(p, y0 - 0.12, y0 - 0.02, 0.1, SOFT), K.course(p, y0 - 0.02, D.head + 0.02, 0.03, BLACK)]), K.course([[H.a0, -0.45], [H.a0, S.b], [H.a1, S.b], [H.a1, -0.45]], D.head + 0.02, S.top - 0.3, 0.03, BLACK), K.course([[H.a0, -0.45], [H.a0, S.b], [H.a1, S.b], [H.a1, -0.45]], S.top - 0.3, S.top, 0.2, SOFT), K.course([[H.a0, S.b], [H.a1, S.b]], S.top - 0.36, S.top - 0.28, 0.14, BLACK),
    ...lit(K, L, -21.0, -19.7, y0, y1, t, BLACK), ...lit(K, L, -17.92, -16.68, y0, y1, t, BLACK), ...nearOnly([...([[-21.0, -19.7], [-17.92, -16.68]] as const).map(([p, r]) => on(L, p + 0.1, r - 0.1, 0.18, 0.56, 0.05, '#363838')), on(F, H.a0 + 0.1, H.a1 - 0.1, 3.56, 3.66, 0.3, '#3f5d4c', 0.12), on(F, H.a0 + 0.1, H.a1 - 0.1, 3.66, 3.69, 0.26, '#8f938f', 0.1)]),
    slab(D.a0, D.b, D.a2, S.b + 0.3, 0, S.floor, '#8b8983'), slab(D.a0, D.b, D.a2, S.b - 0.02, D.head, D.head + 0.08, BLACK), ...K.door(V, D.a0 + 0.04, D.a1 - 0.02, S.floor, D.head, { frame: BLACK, leaf: '#303232', panes: [[0.14, 0.22, 0.86, 0.95]], light: 0.62, knob: 'l' }),
    on(Q, 0, q, S.floor, D.head, 0.02, BLACK), on(Q, 0.24, q - 0.22, y0, t - 0.05, 0.05, GLASS), on(Q, 0.24, q - 0.22, t + 0.05, D.head - 0.08, 0.05, GLASS), K.course([[D.a0, S.b], [D.a0, D.b]], S.floor, D.head, 0.01, BLACK),
    hull(BLACK, ...[H.front, S.b + 0.18].flatMap((b): P3[] => [H.a0 - 0.15, H.a1 + 0.15].map((a): P3 => [a, b, b > 1 ? S.top - 0.02 : S.top + 0.2])), [H.a0 - 0.15, H.front, S.top - 0.02], [H.a1 + 0.15, H.front, S.top - 0.02]), hull(SOFT, [H.a1 - 0.16, S.b + 0.24, 3.9], [H.a1 + 0.16, S.b + 0.24, 3.9], [H.a1 - 0.16, S.b, 3.9], [H.a1 + 0.16, S.b, 3.9], [H.a1, S.b + 0.2, 4.32], [H.a1, S.b, 4.36]),
  ];
};
const front = (): RoofPart[] => {
  const w = 0.6, y = 7.42, s = W.s(G.a);
  K.sash(W, -19.83, -19.17, 4.5, 6.2); K.sash(W, -18.55, -17.83, 4.5, 6.2);
  return [
    lintel(W, -19.83, -19.17, 6.21, 0.34, SOFT, 0.1, 0.05), lintel(W, -18.55, -17.83, 6.21, 0.34, SOFT, 0.1, 0.05), ...nearOnly([...range(9).map((i) => on(W, -19.7 + i * 0.26, -19.58 + i * 0.26, 6.78, 6.92, 0.09, PURPLE)), on(W, -19.8, -17.4, 6.92, 7.02, 0.09, PURPLE), on(W, -17.42, -17.1, 4.0, 6.9, 0.05, PURPLE), on(W, -20.35, -20.05, 4.0, 6.9, 0.05, PURPLE)]),
    ...gable(K, G, H.front, H.eave - 0.05, [H.a0, H.a1], slopes, TILES, LINE, 0.34), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, H.front + 0.38, H.front, BOARD, 0.72, '#3b3d3b'), ...nearOnly(([-1, 1] as const).flatMap((k) => [0.24, 0.46].map((d) => hull('#3d403e', ...[H.front + 0.375, H.front + 0.39].flatMap((b): P3[] => [[G.a, b, G.y - d * 1.25], [G.a, b, G.y - d * 1.25 - 0.03], [G.a + k * (G.half + 0.02), b, G.foot - d], [G.a + k * (G.half + 0.02), b, G.foot - d - 0.03]]))))),
    { ...W.F.solid(archOutline(s, y, 2 * w, y + 0.05, w * 0.95, 8), -0.05, 0.05, SOFT), glass: GLASS, bands: [{ from: W.F.at3(s, 0.05, y + 0.07), to: W.F.at3(s, 0.05, y + w), width: 2 * w - 0.14 }] }, ...nearOnly([on(W, G.a - 0.02, G.a + 0.02, y + 0.05, y + w * 0.95, 0.09, '#c6c5bd')]), ...voussoirs(W, { c: G.a, half: w, spring: y + 0.05, top: y + 0.05 + w * 0.95 }, [SOFT, BLACK], { deep: 0.24, k: 11, out: 0.07 }), on(W, G.a - w - 0.24, G.a + w + 0.24, y - 0.12, y, 0.09, SOFT),
  ];
};
const rest = (): RoofPart[] => {
  const up: [number, number, number, number][] = [[-3.9, -3.2, 4.55, 6.2], [-0.5, 0.2, 4.55, 6.2], [-7.6, -6.9, 4.55, 6.2], [-10.0, -9.3, 4.55, 6.2], [-15.0, -14.3, 4.55, 6.2]], low: [number, number, number, number][] = [[-3.8, -2.9, 1.2, 2.9], [-7.6, -6.9, 1.2, 2.9], [-9.9, -9.2, 1.2, 2.9], [-15.2, -14.3, 1.2, 2.9]], B = K.back(H.a0, H.north.a, H.back), N = K.east(H.north.a, H.back, H.north.b);
  for (const [p, q, y0, y1] of [...up, ...low]) K.sash(South, p, q, y0, y1); for (const b of [-4.5, -9.5, -14]) K.sash(N, b - 0.35, b + 0.35, 4.6, 6.1); K.sash(B, -20.2, -19.4, 4.6, 6.1); K.sash(B, -17.4, -16.6, 4.6, 6.1);
  const door: [number, number, number, number] = [-12.6, -11.6, 0.2, 2.9], clear = [...up, ...low, door].map(([p, q, y0, y1]) => [p - 0.12, q + 0.12, y0 - 0.2, y1 + 0.3] as const);
  return [
    ...mainRoof(K, H.a0 - 0.22, H.north.a + 0.15, slopes, TILES, LINE, [G.a - G.half, G.a + G.half, H.front]), ...endWall(K, H.a0, -1, C.b - C.half, H.front, H.eave - 0.05, slopes, { kind: 'painted-brick' }), ...endWall(K, H.north.a, 1, C.b - C.half, H.north.b, H.eave - 0.05, slopes, { kind: 'painted-brick' }), hull(BLACK, ...[H.a0 - 0.25, H.a0 - 0.19].flatMap((a): P3[] => [[a, slopes.front[0], C.foot + 0.02], [a, C.b, C.y + 0.03], [a, slopes.front[0], C.foot - 0.2], [a, C.b, C.y - 0.22]])), hull(BLACK, ...[H.a0 - 0.25, H.a0 - 0.19].flatMap((a): P3[] => [[a, slopes.back[0], C.foot + 0.02], [a, C.b, C.y + 0.03], [a, slopes.back[0], C.foot - 0.2], [a, C.b, C.y - 0.22]])),
    ...K.stack(H.a0 + 0.3, C.b, 0.45, 0.7, 9.0, 11.3, PURPLE, SEAM, '#4a3d42', 1), ...deck(K, H.a0, H.back, H.north.a, C.b - C.half - 0.2, H.eave, '#515352', '#2f3131', 0.1), K.gutter(H.a0 - 0.2, G.a - G.half, slopes.front[0], C.foot + 0.02, BLACK), K.gutter(G.a + G.half, H.north.a + 0.1, slopes.front[0], C.foot + 0.02, BLACK), K.course([[H.north.a, H.back], [H.a0, H.back], [H.a0, C.b - C.half - 0.2]], H.eave - 0.3, H.eave - 0.1, 0.16, BLACK), ...deck(K, H.a0 + 0.1, H.yard.b, H.north.a, H.back - 0.05, H.yard.top, '#6b5a4c', '#33302e'),
    ...K.door(South, door[0], door[1], 0.2, 2.8, { frame: BLACK, leaf: '#33424a', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'l' }), slab(H.a0 - 0.7, -12.8, H.a0, -11.4, 0, 0.18, '#8b8983'), ...creeper(South, H.back + 0.1, H.front - 0.1, 9.2, (b, y) => (b > -6.4 ? y > 0.7 + Math.abs(b + 3) * 0.2 && y < 9.3 - Math.abs(b - C.b) * 0.86 && !(b < -4.6 && y > 3.2 && y < 6.6) : y < 6.6 && b < -6.9), clear), ...creeper(W, H.a0 + 0.02, -19.9, 6.9, (a, y) => y > 4.3 && y - 4.3 > (a - H.a0 - 0.8) * 2.2, []), K.bed(-23.5, 2.0, LEAVES),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-19.8, 1.1, -17.9, 4.95, '#8f8a80', 0.11), ...tub(K, -20.35, 1.75, 1.15, 0.42, 0.52, '#2d2f30', 5941, ['#d9a92e', '#e2bb45', '#c99323']), ...tub(K, -19.3, 2.15, 0.42, 0.42, 0.42, '#8f8c84', 5942, ['#d9a92e', '#e2bb45']), ...tub(K, -17.55, 1.85, 0.95, 0.8, 0.45, '#a9a18e', 5943, ['#e0dfd2', '#d9a92e', '#e6e3cf']),
  ...hedge(K, -23.6, 1.4, -23.6, -10.6, 1.6, 5944, COPPER), ...hedge(K, -23.6, -13.4, -23.6, -18.6, 1.6, 5945, COPPER), ...hedge(K, -17.2, 2.6, -15.2, 2.6, 0.95, 5946, ['#5f7038', '#6d7f42', '#4e5e2e']), ...pickets(K, [[-24.2, -18.8], [-24.2, 4.4], [-19.9, 4.4]], 1.0, IRON, { pitch: 0.15 }), ...pickets(K, [[-17.8, 4.4], [-15.2, 4.4], [-15.2, 1.0]], 1.0, IRON, { pitch: 0.15 }),
];

export default {
  osm: NO_594.osm, name: '594 Spadina Avenue',
  style: 'blank', wall: PURPLE, roof: TILES, trim: BLACK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-19.05, D.b), width: 0.8, height: 3.1, shape: 'rect' }],
  roofParts: [...shop(), ...front(), ...rest(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
