import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, range, shrub, type Face, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { mansardKit } from './kit/cecil-mansards.ts';
import { M24 as H, NO_24, WING_24 as R } from './kit/cecil-mansards-plan.ts';

const BRICK = '#7f5241', SEAM = '#71493b', BUFF = '#a58f72', STONE = '#a39c8d', CREAM = '#c0b8a6', FRAME = '#a39d88', TILES = '#5d6460', LINE = '#4b524f', GUTTER = '#4a3f38', RED = '#a3262b', TIMBER = '#8f8371', WORN = '#a0947f';
const T = mansardKit(NO_24, H, { brick: BRICK, mortar: SEAM, buff: BUFF, stone: STONE, frame: FRAME, tiles: TILES, line: LINE, trim: CREAM, crown: CREAM, gutter: GUTTER, soffit: '#8d857a', bracket: '#4a3f38', flat: '#54565a', dormer: '#9d9078' }), { K, N, slab, hull } = T, c = H.c, F0 = 0.42;

const leaf = (F: Face, s0: number, s1: number): RoofPart[] => {
  const m = (s0 + s1) / 2;
  return [bar(F, s0, s1, F0 + 0.02, 2.46, 0.07, RED), ...nearOnly([bar(F, m - 0.012, m + 0.012, F0 + 0.05, 2.42, 0.08, '#6d181c'), ...[-1, 1].flatMap((k) => [bar(F, m + k * 0.2 - 0.09, m + k * 0.2 + 0.09, 1.2, 2.3, 0.082, GLASS), bar(F, m + k * 0.48 - 0.055, m + k * 0.48 + 0.055, 1.2, 2.3, 0.082, GLASS), bar(F, m + k * 0.2 - 0.1, m + k * 0.2 + 0.1, 0.56, 1.05, 0.085, '#b32d32')]), bar(F, m + 0.05, m + 0.08, 1.05, 1.3, 0.12, '#4b4a48')])];
};
const lantern = (a: number): RoofPart[] => nearOnly([slab(a - 0.05, H.w, a + 0.05, H.w + 0.2, 2.42, 2.47, '#26282a'), hull('#c7bfa6', ...[[0.07, 2.5], [0.1, 2.82]].flatMap(([r, y]) => range(4).map((i): P3 => [a + r! * Math.cos(i * 1.571 + 0.785), H.w + 0.2 + r! * Math.sin(i * 1.571 + 0.785), y!]))), hull('#26282a', ...range(4).map((i): P3 => [a + 0.13 * Math.cos(i * 1.571 + 0.785), H.w + 0.2 + 0.13 * Math.sin(i * 1.571 + 0.785), 2.82]), [a, H.w + 0.2, 3.05])]);
const front = (): RoofPart[] => [
  ...T.walls(), ...T.roof(), ...T.gable(), ...[-1.17, 1.17].flatMap((d) => T.portal(c + d, { frame: '#8f2226', leaf })), ...T.chimneys([-1, 1], [-29.2, -33.8]), ...T.sideLights(-1, [-31.7, -35.35]), ...T.sideLights(1, [-31.7]), ...[-2.3, 2.3].flatMap((d) => lantern(c + d)), ...nearOnly([bar(N.F, N.s(c) - 0.2, N.s(c) + 0.2, 1.5, 1.9, 0.03, '#3a3431')]),
];
const steps = (): RoofPart[] => {
  const L = R.landing, s = R.steps, b = L.b, wall = (a0: number, a1: number): RoofPart[] => [K.block4(a0, b - 0.35, a1, b, 0, 0.98, BRICK, 'brick', SEAM), slab(a0 - 0.06, b - 0.42, a1 + 0.06, b + 0.07, 0.98, 1.1, STONE)], rail = (path: readonly P3[]): RoofPart[] => K.fence(path, 0.95, WORN, { pitch: 0.17, width: 0.045, thick: 0.045, rail: 0.08 });
  return [
    slab(L.a0, H.w, L.a1, b, 0, F0, TIMBER), ...K.flight(s.a0, s.a1, b, F0, 3, 0.45, TIMBER, WORN), ...wall(L.a0, s.a0), ...wall(s.a1, -69.1), ...rail([[c, b, F0], [c, b + 0.95, 0.1]]),
    slab(-67.0, b - 0.05, L.a1, -20.8, 0, F0, TIMBER), hull(TIMBER, ...[b + 0.02, -20.8].flatMap((v): P3[] => [[-67.0, v, 0], [-67.0, v, F0], [-71.3, v, 0], [-71.3, v, 0.12]])), ...rail([[L.a1 - 0.05, H.w + 0.3, F0], [L.a1 - 0.05, -20.85, F0], [-67.0, -20.85, F0], [-71.3, -20.85, 0.12]]), ...rail([[-67.1, b + 0.06, F0], [-69.1, b + 0.06, 0.3]]),
    K.paving(-74.9, -22.1, -71.8, -16.9, '#8f6657'),
  ];
};
const wing = (): RoofPart[] => {
  const { a0, a1, b0, b1, tower: t } = R, B = K.lift(K.back(a0, a1, b0), 0.02), W = K.lift(K.west(a0, b0, b1), 0.02), all = (): boolean => true, q: AB[] = [[a0, b1], [a1, b1], [a1, b0], [a0, b0]], round: AB[] = [[a1, b0], [a0, b0], [a0, R.bay[0]![1]], ...R.bay.slice(1, 3), [a0, R.bay[3]![1]], [a0, b1]];
  const S = [[R.bay[1]!, R.bay[2]!], [R.bay[2]!, R.bay[3]!], [R.bay[0]!, R.bay[1]!]].map(([l, r]) => T.along(l!, r!)), bell = [[-0.5, 4.24], [-0.02, 4.55], [0.32, 5.2], [0.55, 6.0], [0.68, 6.62]] as const, tb = [[-0.45, 7.62], [0, 7.95], [0.36, 8.8], [0.58, 9.95]] as const, tq: AB[] = [[t.a0, t.b1], [t.a1, t.b1], [t.a1, t.b0], [t.a0, t.b0]];
  const bq: AB[] = [[a0 - 0.9, -37.65], [a0 + 1.6, -37.65], [a0 + 1.6, -41.7], [a0 - 0.9, -41.7]], band = (y0: number, y1: number): RoofPart => K.course(round, y0, y1, 0.016, BUFF), TB = K.lift(K.back(t.a0, t.a1, t.b0), 0.02), TE = K.lift(K.east(t.a1, t.b0, t.b1), 0.02), tround: AB[] = [[t.a1, t.b1], [t.a1, t.b0], [a1, t.b0]];
  return [
    ...[-70.7, -72.5, -77.65, -79.35].flatMap((a) => T.light(B, a, 1.05, 0.78, 3.05)), ...[-45.95, -44.25].flatMap((b) => T.light(W, b, 1.05, 0.78, 3.05)), ...S.flatMap((X) => T.light(X, X.F.length / 2, 1.05, 0.72, 3.05, { deep: 0.24 })),
    K.course(round, 0, 0.45, 0.06, STONE, 'rough-stone'), band(2.12, 2.19), band(2.32, 2.39), band(3.5, 3.56), T.teeth(round, 3.57, 3.8), band(3.82, 3.88), ...T.bell(q, all, bell, 6.98), ...T.eaves(q, all, 4.24, 0.5), ...T.bell(bq, all, [[-0.3, 4.22], [0.02, 4.55], [0.3, 5.2], [0.5, 6.0], [0.6, 6.55]], 6.9), ...T.eaves(bq, all, 4.24, 0.3),
    ...[-69.7, -73.55, -76.8, -80.45].flatMap((a) => T.dormer(K.lift(B, -0.12), a, 4.62, 6.05, 0.9, { wide: 0.98, hood: '#6b5f50' })), ...[-46.35, -44.5].flatMap((b) => T.dormer(K.lift(W, -0.12), b, 4.62, 6.05, 0.9, { wide: 0.98, hood: '#6b5f50' })), ...T.dormer(K.lift(K.west(a0 - 1.0, b0, b1), -0.05), -39.68, 4.62, 6.05, 0.9, { wide: 0.98, hood: '#6b5f50' }),
    ...T.light(TB, -66.7, 2.55, 0.8, 5.05), ...[-37.2, -40.2].flatMap((b) => [...T.light(TE, b, 1.05, 0.76, 3.05), ...T.light(TE, b, 4.3, 0.76, 6.3)]), K.course(tround, 0, 0.45, 0.06, STONE, 'rough-stone'), ...[2.8, 3.32, 3.72, 6.9].map((y) => K.course(tround, y, y + 0.07, 0.016, BUFF)), ...T.bell(tq, all, tb, 10.34), ...T.eaves(tq, all, 7.62, 0.45), ...nearOnly([slab(-67.9, b0 - 0.1, -67.8, b0 - 0.02, 0.1, 4.0, GUTTER), slab(-81.2, b0 - 0.1, -81.1, b0 - 0.02, 0.1, 4.0, GUTTER)]),
    slab(-75.6, b0 - 0.42, -74.7, b0, 2.05, 2.7, '#b9b7ae'), ...nearOnly([slab(-75.3, b0 - 0.06, -74.95, b0, 1.4, 1.95, '#c3c0b6')]),
  ];
};
const plant = (): RoofPart[] => {
  const y = 7.0, u = 11.25, pipe = (b: number, a0: number, a1: number, v: number): RoofPart => slab(a0, b - 0.3, a1, b + 0.3, v, v + 0.55, '#2f3032');
  return [
    slab(-76.3, -47.2, -73.5, -45.6, y, y + 1.2, '#a59a86'), pipe(-44.6, -77.8, -72.0, y), ...K.fence([[-77.2, -47.3, y], [-77.2, -47.55, y], [-72.6, -47.55, y], [-72.6, -47.3, y]], 1.1, '#a78c3c', { pitch: 2.3 }), ...[[-79.8, -41.5], [-76.0, -41.6]].flatMap(([a, b]) => [slab(a!, b!, a! + 1.9, b! + 2.2, y, y + 0.35, '#b9b8b2'), slab(a! + 0.12, b! + 0.12, a! + 1.78, b! + 2.08, y + 0.35, y + 0.38, '#6f7d86')]),
    slab(-74.9, -35.6, -72.6, -33.9, u, u + 1.1, '#a59a86'), pipe(-32.6, -76.0, -70.6, u), slab(-70.6, -34.6, -69.2, -33.3, u, u + 0.9, '#a9a8a2'),
  ];
};
const CYPRESS = ['#35472d', '#40533a', '#2b3b26'] as const;
const yard = (): RoofPart[] => [...shrub(K, -78.2, -24.0, 0.5, 3.6, 241, CYPRESS), ...shrub(K, -64.7, -24.6, 0.5, 3.4, 242, CYPRESS)];
export default {
  osm: NO_24.osm, name: '24 Cecil Street', style: 'blank', wall: BRICK, roof: '#54565a', trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [-1.17, 1.17].map((d) => ({ wall: K.ab(c + d, H.w), width: 1.1, height: 2.4, shape: 'rect' as const })), roofParts: [...front(), ...steps(), ...wing(), ...plant(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
