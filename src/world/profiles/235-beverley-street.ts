import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { halfKit } from './kit/beverley-east-pairs.ts';
import { H235 as H, NO_235, REAR } from './kit/beverley-east-plan.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { disc } from './kit/newman-centre-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';

const BRICK = '#86503c', SEAM = '#75503f', DEEP = '#6f4031', OLIVE = '#8c876e', CREAM = '#a9a48a', STONE = '#9a9079', SHUTTER = '#a8aca8', TILES = '#8a7358', LINE = '#735e48', BOX = '#8f8a78';
const T = halfKit(NO_235, H, { brick: BRICK, mortar: SEAM, frame: OLIVE, sill: STONE, shade: '#4b2c22', tiles: TILES, line: LINE, trim: CREAM, lining: '#a3a596', proud: 0.05 }), { K, F, M, O } = T, { slab, hull } = K, f = H.porch.floor, W = REAR[235];

const front = (): RoofPart[] => [
  ...T.tall(M, 28.95, 29.75, 4.88, 6.82, STONE, { tint: SHUTTER, high: 0.36 }), ...[[31.6, 32.5], [33.1, 34.0]].flatMap(([p, q]) => T.tall(F, p!, q!, 4.82, 7.0, false, { tint: SHUTTER })), K.on(F, 31.4, 34.2, 7.04, 7.4, 0.05, STONE), ...K.arched(F, 32.85, 8.2, 0.84, 1.55, { ring: DEEP, sill: STONE, frame: CREAM }),
  ...[[6.45, 6.55], [6.85, 6.95]].map(([y0, y1]) => K.course([[28.45, -2.9], [31.1, -2.9], [31.1, -2.2], [34.4, -2.2]], y0!, y1!, 0.035, DEEP)), K.course([[31.1, -2.2], [34.4, -2.2]], 7.62, 7.74, 0.04, DEEP),
  ...[[32.0, 32.88], [33.5, 34.25]].flatMap(([p, q]) => T.tall(F, p!, q!, 1.4, 3.54, DEEP, { rail: 0.73, tint: SHUTTER, high: 0.2 })), ...nearOnly([[31.6, 32.5, 4.9, 6.35], [33.1, 34.0, 4.9, 6.35], [32.0, 32.88, 1.5, 2.9], [33.5, 34.25, 1.5, 2.9]].map(([p, q, y0, y1]) => K.on(F, (p! + q!) / 2 - 0.025, (p! + q!) / 2 + 0.025, y0!, y1!, 0.075, OLIVE, 0))),
  ...K.door(M, 29.45, 30.8, f, 3.73, { frame: '#4a4236', leaf: '#3a2c24', panes: [[0.12, 0.4, 0.4, 0.92], [0.6, 0.4, 0.88, 0.92]], light: 0.5 }), M.F.solid(disc(M.s(31.0), 2.45, 0.1, 8), -0.02, 0.04, '#b9b5a3'), ...houseNumber(M.F, M.s(31.0), 2.41, 0.075, '235', '#2b2c2c', 0.045),
  ...K.pipe(F, 34.3, 0.2, 7.5, '#b5b3a8', 0.3), ...K.pipe(M, 30.95, 4.5, 7.4, '#b5b3a8', 0.3), ...T.fretwork(2.75, 1.02, CREAM, '#5d3529', '#77735c'),
];
const porch = (): RoofPart[] => {
  const E = K.lift(K.west(34.36, -2.2, 0.2), 0.02), s = E.F.length / 2, bird: Pt[][] = [disc(s, 2.35, 0.2, 7), disc(s + 0.22, 2.6, 0.1, 6), [[s - 0.18, 2.3], [s - 0.45, 2.16], [s - 0.2, 2.48]], [[s - 0.03, 1.95], [s + 0.03, 1.95], [s + 0.03, 2.2], [s - 0.03, 2.2]]];
  return [
    ...T.porch({ trim: CREAM, column: CREAM, pier: BRICK, joint: SEAM, cap: STONE, roof: '#6d6a65', floor: '#8a8371', skirt: '#6b665a', party: '#5c584d', lining: '#a3a596' }), ...T.pediment(28.6, 1.22, 4.08, 4.86, { tiles: TILES, line: LINE, face: '#c4c3bb', seam: '#a5a49c', trim: '#c9c8c0' }),
    ...nearOnly(range(9).map((i) => slab(29.9 + i * 0.6, 0.35, 29.98 + i * 0.6, 0.7, H.porch.y - 0.3, H.porch.y - 0.2, CREAM))), ...spindles(K, 30.74, 33.98, 0.38, f + 0.04, 1.46, CREAM),
    slab(34.34, -1.75, 34.42, -0.2, 1.4, 3.2, '#b7b6ab'), ...nearOnly(painted(E.F, bird, '#3d5674', 0.02)), slab(34.32, -1.85, 34.44, -0.1, 1.28, 1.4, CREAM),
    ...K.flight(29.02, 30.1, 0.6, f, 4, 0.34, '#9c9686'),
    ...[28.74, 30.36].flatMap((a) => [slab(a - 0.24, 0.62, a + 0.24, 1.15, 0, 0.98, BOX), slab(a - 0.24, 1.15, a + 0.24, 1.92, 0, 0.62, BOX), slab(a - 0.28, 1.6, a + 0.28, 1.96, 0.6, 0.68, CREAM), ...nearOnly([slab(a - 0.18, 0.68, a + 0.18, 1.08, 0.97, 1.02, '#4d4436'), ...range(7).map((i) => { const x = a - 0.15 + (i % 3) * 0.15, b = 0.74 + (i % 4) * 0.1, y = 1.08 + (i % 2) * 0.07; return hull(i % 3 ? '#8a4a78' : '#44592f', [x - 0.07, b, y], [x + 0.07, b, y], [x, b - 0.07, y], [x, b + 0.07, y], [x, b, y + 0.09], [x, b, y - 0.09]); })]), ...lion(a, 1.78, 0.68)]),
    ...K.fence([[29.05, 0.62, f], [29.05, 1.7, 0.15]], 0.9, IRON, { pitch: 1.2 }),
  ];
};
const lion = (a: number, b: number, y: number): RoofPart[] => {
  const at = (r: number, d: number, h: number, w = 1): P3[] => range(6).map((i) => [a + r * w * Math.cos(i * 1.047), b + d + r * Math.sin(i * 1.047), y + h]), c = '#a39e90';
  return nearOnly([hull(c, ...at(0.15, -0.06, 0), ...at(0.13, -0.04, 0.14), ...at(0.08, 0.02, 0.3)), hull(c, ...at(0.1, 0.04, 0.26), ...at(0.12, 0.05, 0.36), ...at(0.07, 0.04, 0.46)), hull(c, ...at(0.05, 0.14, 0.3), ...at(0.05, 0.13, 0.38)), ...[-0.07, 0.07].map((d) => slab(a + d - 0.03, b + 0.02, a + d + 0.03, b + 0.14, y, y + 0.24, c))]);
};
const rest = (): RoofPart[] => {
  T.plain([-5.2, -9.8], [[2.0, 3.7], [5.0, 6.7]]); const { a0, a1, c, b, tip, eave: e, ridge: r } = W, o = 0.25, S = K.lift(K.east(a1, b, H.back), 0.03), N = K.lift(K.west(a0, b, H.back), 0.03), E = K.lift(K.back(30.4, 33.1, -17.5), 0.03);
  for (const [y0, y1] of [[1.6, 3.4], [5.0, 6.7]] as const) { K.sash(S, -14.4, -13.6, y0, y1); K.sash(N, -14.4, -13.6, y0, y1); K.sash(E, 31.2, 32.3, y0, y1); }
  const L: P3 = [a0 - o, b - 0.1, e], Q: P3 = [a1 + o, b - 0.1, e], u: P3 = [30.4 - o * 0.6, tip - 0.15, e], v: P3 = [33.1 + o * 0.6, tip - 0.15, e], peak: P3 = [c, -14.8, r], far: P3 = [c, H.slopes.ridge[0], r];
  return [
    ...[[[a0 - o, -9.2, e], L, peak, far], [L, u, peak], [u, v, peak], [v, Q, peak], [Q, [a1 + o, -9.2, e], far, peak]].flatMap((q) => K.slope(q as P3[], TILES, LINE, 0.14)), K.course([[34.2, -12.5], [34.2, -15.6], [33.1, -17.5], [30.4, -17.5], [29.3, -15.6], [29.3, -12.5]], e - 0.3, e - 0.02, 0.2, CREAM),
    ...K.stack(33.95, -6.6, 0.55, 0.9, 8.4, 13.2, BRICK, SEAM, DEEP, 2), ...K.stack(33.9, -13.9, 0.55, 0.8, 7.8, 11.8, BRICK, SEAM, DEEP, 1),
    slab(30.62, 1.86, 34.8, 2.0, 0, 0.2, '#6f675a'), hull('#33442a', [31.0, 0.65, 0.1], [34.6, 0.65, 0.1], [34.6, 1.35, 0.1], [31.0, 1.35, 0.1], [31.1, 0.75, 1.1], [34.5, 0.75, 1.15], [34.5, 1.25, 1.1], [31.1, 1.25, 1.05]), ...([[31.5, 1.0, 0.45, 1.2], [32.4, 1.0, 0.48, 1.25], [33.3, 1.0, 0.48, 1.3], [34.2, 1.0, 0.45, 1.25]] as const).flatMap(([a, y, q, h], i) => shrub(K, a, y, q, h, 2350 + i, ['#3f5530', '#4a6236', '#33442a'])),
    ...([[31.3, 1.6, 0.26, 0.5], [32.9, 1.6, 0.3, 0.55], [34.3, 1.6, 0.26, 0.45]] as const).flatMap(([a, y, q, h], i) => shrub(K, a, y, q, h, 2360 + i, ['#7d8a4c', '#8f9a5c', '#5f6f3c'])),
  ];
};
export default {
  osm: NO_235.osm, name: '235 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(30.1, H.inner), width: 1.2, height: 2.4, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_235, [WALK]), K.paving(30.68, -2.1, 34.72, 1.92, EARTH, 0.11), ...K.joinery()],
} satisfies BuildingProfile;
