import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, range, shrub, stroke, painted, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { foliage, ledge, row, scrolled, tympanum, voussoirs } from './kit/beverley-south-pieces.ts';
import { H196 as H, NO_196 } from './kit/beverley-south-plan.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#8d5943', SEAM = '#7c4e3b', RUBBLE = '#847464', JOINT = '#6e6053', PALE = '#99715a', BROWN = '#5c473b', SCALE = '#665540', SCALE_LINE = '#4f4131', TILES = '#73726a', LINE = '#5f5e57', CLAY = '#8f5440', LEAF = '#a86f55', PIT = '#643b2c', STEP = '#94897c';
const K = houseKit(NO_196, { brick: BRICK, mortar: SEAM, frame: BROWN, sill: PALE, shade: '#582c1d' }), { slab, hull } = K, { a0, a1, wall: w, back, c, cross: X, way: Y, floor: f } = H;
const F = K.lift(K.front(a0, a1, w), 0.03), N = K.lift(K.east(a1, back, w), 0.03), S = K.lift(K.west(a0, back, w), 0.03), arches = [{ c: -78.82, w: 1.55, rise: 0.78 }, { c: -76.5, w: 2.0, rise: 0.8 }, { c: -74.22, w: 1.4, rise: 0.72 }] as const;

const roof = (): RoofPart[] => {
  const face = 1.75, foot = 7.9;
  return [
    ...K.pitched('b', c, c - H.half, c + H.half, X.b, H.over, H.ridge, H.foot, TILES, LINE, { thick: 0.16, pitch: 0.2 }), ...K.pitched('a', X.b, X.b - X.half, X.b + X.half, a0 - 0.4, a1 + 0.4, X.y, X.foot, TILES, LINE, { thick: 0.16, pitch: 0.2 }),
    ...([[a0, -1], [a1, 1]] as const).flatMap(([a, k]) => [...peak(K, k > 0 ? [a, X.b + X.half] : [a, X.b - X.half], k > 0 ? [a, X.b - X.half] : [a, X.b + X.half], { at: X.b, half: X.half, foot: X.foot, y: X.y }, H.eave - 0.05, BRICK, 'brick', SEAM, 0.01), ...([-1, 1] as const).map((j) => hull('#4d4c4b', ...[a + k * 0.4, a + k * 0.46].flatMap((v): P3[] => [[v, X.b + j * X.half, X.foot], [v, X.b, X.y], [v, X.b + j * X.half, X.foot - 0.24], [v, X.b, X.y - 0.28]])))]),
    hull(SCALE, ...[face - 0.02, w - 0.3].flatMap((b): P3[] => [[a0, b, foot], [a1, b, foot], [a0, b, foot + 0.1], [a1, b, foot + 0.1], [c, b, H.ridge - 0.22]])), ...peak(K, [a0, face], [a1, face], { at: c, half: H.half, foot: H.foot, y: H.ridge }, foot, SCALE, 'fishscale', SCALE_LINE, 0.01), ...K.barge(c - H.half, c + H.half, H.foot + 0.02, [c, H.ridge + 0.03], H.over + 0.06, BROWN, 0.3, 0.1), ...K.barge(c - H.half + 0.12, c + H.half - 0.12, H.foot - 0.22, [c, H.ridge - 0.36], H.over - 0.1, '#6d5547', 0.13, 0.1),
    ...ledge(K, [[a0, w], [a1, w]], 7.36, 7.95, 0.5, BROWN), ...row(F.F, 0.15, F.F.length - 0.15, 7.3, 7.52, 0.27, 0.12, 0.4, '#6d5547'), ...row(F.F, 0.05, F.F.length - 0.05, 7.6, 7.68, 0.12, 0.07, 0.36, '#74594a'),
    ...K.stack(-73.35, -6.0, 0.75, 1.0, 9.0, 16.2, '#84503d', '#704335', '#704335', 1), ...K.stack(-79.9, -12.9, 0.6, 0.7, 7.8, 13.6, '#84503d', '#704335', '#704335', 1), slab(H.wing.a0 - 0.1, H.wing.b - 0.12, H.wing.a1 + 0.1, back, H.wing.top - 0.02, H.wing.top + 0.12, '#56554f'),
  ];
};
const upper = (): RoofPart[] => {
  const G = K.lift(K.front(a0, a1, 1.75), 0.05), m = -76.6, s = F.s(m), win = [[-79.6, -78.3], [-74.95, -73.6]] as const;
  for (const [p, q] of win) { K.sash(F, p, q, 6.36, 6.9, { rail: 0, sill: false }); K.sash(F, p, q, 5.38, 6.3, { rail: 0, sill: false }); K.sash(F, p, q, 4.9, 5.34, { rail: 0, lights: 2, sill: false }); } for (const a of [-78.0, -77.16, -76.32, -75.48]) K.sash(G, a - 0.34, a + 0.34, 8.55, 9.5, { rail: 0.45, sill: false, frame: '#7a6656' });
  return [
    ...win.flatMap(([p, q]) => [K.on(F, p - 0.08, q + 0.08, 4.86, 6.98, 0.015, BROWN), K.on(F, p - 0.02, q + 0.02, 6.28, 6.38, 0.13, BROWN), ...nearOnly(range(11).map((i) => { const x = F.s((p + q) / 2) + (i - 5) * 0.145, d = (i - 5) * 0.012; return F.F.solid([[x - 0.06, 7.0], [x + 0.06, 7.0], [x + 0.06 + d, 7.3], [x - 0.06 + d, 7.3]], -0.02, 0.02, i % 2 ? '#a05638' : '#b5684a'); }))]),
    K.course([[a0, w], [a1, w]], 4.62, 4.84, 0.1, PALE), K.course([[a0, w], [a1, w]], 4.48, 4.6, 0.05, CLAY), ...([a0, a1] as const).map((a) => K.on(F, a - 0.02 + (a < c ? 0 : -0.22), a + 0.02 + (a < c ? 0.22 : 0), 4.5, 4.92, 0.16, CLAY)),
    K.on(F, m - 0.8, m + 0.8, 5.5, 6.42, 0.06, CLAY), K.on(F, m - 0.66, m + 0.66, 5.62, 6.3, 0.062, PIT), ...foliage(F.F, s, 5.62, 1.32, 0.68, LEAF, '#8a4a30', 0.07, () => true, 196), K.on(F, m - 0.92, m + 0.92, 5.4, 5.52, 0.14, PALE), ...row(F.F, s - 0.8, s + 0.8, 5.3, 5.4, 0.13, 0.07, 0.09, CLAY), ...voussoirs(F.F, s, 1.5, 6.5, 0.12, [BRICK, '#b5684a'], 0.3, 0.015, 13),
    K.on(G, -78.55, -74.95, 8.42, 9.62, 0.0, '#7a6656'), K.on(G, -78.8, -74.7, 8.28, 8.42, 0.16, '#6d5547'), K.on(G, -78.75, -74.75, 9.6, 9.9, 0.2, BROWN), ...row(G.F, G.s(-78.7), G.s(-74.8), 9.52, 9.62, 0.13, 0.07, 0.15, '#7a6656'),
  ];
};
const base = (): RoofPart[] => {
  const spring = 3.18, D = K.lift(K.front(Y.a0, Y.a1, Y.b), 0.03), coat = (p: number, q: number, y0: number, y1: number, out = 0.1): RoofPart => K.block4(p, w - 0.3, q, w + out, y0, y1, RUBBLE, 'rough-stone', JOINT);
  K.sash(F, -77.42, -75.58, 1.95, 3.02, { rail: 0, sill: false }); K.sash(F, -77.42, -75.58, 1.45, 1.86, { rail: 0, lights: 3, sill: false }); K.sash(F, -74.85, -73.6, 2.15, 3.02, { sill: PALE }); K.sash(F, -77.15, -75.85, 0.1, 0.62, { rail: 0, lights: 2, sill: false });
  return [
    coat(a0 - 0.06, Y.a0, 0, 2.95), coat(Y.a1, -77.5, 0, 2.95), coat(-75.5, -74.93, 0, 2.95), coat(-73.52, a1 + 0.06, 0, 2.95), K.course([[Y.a1, w], [a1, w]], 0, 1.18, 0.06, RUBBLE, 'rough-stone', JOINT), K.course([[-74.93, w], [-73.52, w]], 1.1, 2.05, 0.05, RUBBLE, 'rough-stone', JOINT), K.course([[Y.a1, w], [a1 + 0.02, w]], 1.16, 1.32, 0.14, '#94806f'), K.course([[Y.a1, w], [a1 + 0.02, w]], 0.66, 0.82, 0.14, '#94806f'), K.course([[a0, -5], [a0, w]], 0, 1.18, 0.06, RUBBLE, 'rough-stone', JOINT), K.course([[a1, w], [a1, -5]], 0, 1.18, 0.06, RUBBLE, 'rough-stone', JOINT),
    ...[[a0 - 0.1, Y.a0 + 0.05], [Y.a1 - 0.05, -77.45], [-75.55, -74.88], [-73.57, a1 + 0.1]].map(([p, q]) => slab(p!, w - 0.3, q!, w + 0.18, 2.93, spring, PALE)), K.on(F, -77.5, -75.5, 3.05, spring, 0.13, PALE), K.on(F, -74.93, -73.52, 3.05, spring, 0.13, PALE), slab(Y.a0, w - 0.3, Y.a1, w + 0.16, 3.05, spring, PALE), K.on(F, -77.5, -75.5, 1.32, 3.05, 0.012, BROWN), K.on(F, -74.93, -73.52, 2.05, 3.05, 0.012, BROWN),
    ...arches.flatMap((A, i) => [...tympanum(F.F, F.s(A.c), spring, A.w, A.rise, CLAY, LEAF, PIT, 0.02, 60 + i), ...voussoirs(F.F, F.s(A.c), A.w, spring, A.rise, [CLAY, '#a85a3c'], 0.12, 0.1, 13), ...voussoirs(F.F, F.s(A.c), A.w + 0.26, spring, A.rise + 0.13, [BRICK, '#b5684a'], 0.34, 0.03, 21)]),
    slab(Y.a0, Y.b, Y.a1, w + 0.05, 0, f, '#837a6e'), slab(Y.a0, Y.b, Y.a0 + 0.04, w, f, Y.clear, '#7f4631'), slab(Y.a1 - 0.04, Y.b, Y.a1, w, f, Y.clear, '#7f4631'), slab(Y.a0, Y.b - 0.03, Y.a1, Y.b + 0.02, f, Y.clear, '#7f4631'), slab(Y.a0, Y.b, Y.a1, w, Y.clear - 0.04, Y.clear, '#6d6a62'), ...K.door(D, -79.3, -78.3, f, 3.0, { frame: '#4a3329', leaf: '#3b2820', panes: [[0.15, 0.35, 0.85, 0.94]], light: 0.3, knob: 'r' }), K.on(F, -77.72, -77.58, 2.35, 2.62, 0.1, '#3f6b4b'), ...houseNumber(F.F, F.s(-77.65), 2.43, 0.09, '196', '#d9d8cc', 0.115),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(H.wing.a0, H.wing.a1, H.wing.b), 0.03), u: P3 = [-76.1, 4.7, 2.72], hoop = nearOnly(range(11).flatMap((i) => { const S0 = K.side([-77.65, 7.25], [-74.6, 7.25]), s = 0.14 + i * 0.275; return painted(S0.F, [stroke([s - 0.09, 0.1, s - 0.09, 0.62, 0.018, 0.018]), stroke([s + 0.09, 0.1, s + 0.09, 0.62, 0.018, 0.018]), stroke([s - 0.09, 0.62, s, 0.74, 0.018, 0.018]), stroke([s, 0.74, s + 0.09, 0.62, 0.018, 0.018])], IRON, 0.01); }));
  for (const [b, y, h] of [[-1.4, 5.0, 1.8], [-7.4, 5.0, 1.7], [-10.8, 5.0, 1.7], [-9.0, 9.0, 1.4], [-4.0, 1.9, 1.5], [-10.4, 1.9, 1.5]] as const) K.sash(S, b - 0.42, b + 0.42, y, y + h); for (const b of [-2.4, -7.0, -10.6]) for (const y of [1.9, 5.0]) K.sash(N, b - 0.42, b + 0.42, y, y + 1.7); for (const a of [-78.8, -75.2]) for (const y of [1.5, 4.3]) K.sash(B, a - 0.5, a + 0.5, y, y + 1.5);
  const y = (i: number): number => f * (1 - i / 6);
  return [
    ...range(6).map((i) => slab(Y.a0 - 0.08 - i * 0.05, w + 0.1, Y.a1 + 0.02 + i * 0.1, 1.95 + i * 0.32, 0, y(i), i % 2 ? STEP : '#a0958a')), ...nearOnly(range(3).map((i) => slab(-77.5 + i * 0.35, 2.0, -77.25 + i * 0.35, 2.25, 0.1, 0.45, '#6e4a3a'))),
    ...K.door(B, -77.4, -76.5, 0.05, 2.15, { frame: BROWN, leaf: '#5f4a3d' }), ...K.pipe(S, 0.9, 0.3, 7.4, '#8d8c86', 0.14), K.paving(-80.1, 1.6, -77.7, 7.2, '#8c8375', 0.112), K.paving(-77.6, 1.6, -72.8, 7.2, '#6f6648', 0.108),
    slab(-77.1, 4.4, -75.1, 5.1, 0.72, 0.78, '#9a9488'), ...[3.9, 5.35].map((b) => slab(-77.1, b, -75.1, b + 0.26, 0.42, 0.47, '#9a9488')), ...[-76.8, -75.4].flatMap((a) => [hull('#8d877b', [a, 4.47, 0.72], [a + 0.08, 4.47, 0.72], [a, 4.05, 0.1], [a + 0.08, 4.05, 0.1], [a, 4.59, 0.72], [a, 4.17, 0.1]), hull('#8d877b', [a, 5.03, 0.72], [a + 0.08, 5.03, 0.72], [a, 5.45, 0.1], [a + 0.08, 5.45, 0.1], [a, 4.91, 0.72], [a, 5.33, 0.1])]),
    slab(u[0] - 0.025, u[1] - 0.025, u[0] + 0.025, u[1] + 0.025, 0.1, 2.75, '#4a4c4d'), ...range(8).map((i) => { const at = (j: number, r: number, h: number): P3 => [u[0] + r * Math.cos((j * Math.PI) / 4), u[1] + r * Math.sin((j * Math.PI) / 4), h]; return hull(i % 2 ? '#c6c5c0' : '#cdccc8', at(i, 1.35, 2.12), at(i + 1, 1.35, 2.12), [...u], at(i, 1.35, 2.06), at(i + 1, 1.35, 2.06), [u[0], u[1], 2.66]); }),
    ...hoop, K.on(K.lift(K.front(-77.65, -74.6, 7.25), 0), -77.65, -74.6, 0.38, 0.42, 0.015, IRON, -0.015), ...scrolled(K, [[-74.5, 7.25, 0.1], [-72.7, 7.25, 0.1], [-72.7, 3.4, 0.1]], 0.95), ...dustbin(K, -72.2, -0.4, '#26292c'), ...dustbin(K, -72.2, -1.2, '#26292c'),
    ...[[-76.6, 2.4, 0.4, 0.6], [-75.4, 2.7, 0.5, 0.75], [-74.2, 2.5, 0.45, 1.2], [-75.8, 6.3, 0.55, 0.6], [-74.8, 5.6, 0.5, 0.8], [-73.6, 5.0, 0.4, 0.5]].flatMap(([a, b, r, h], i) => shrub(K, a!, b!, r!, h!, 1960 + i, i % 3 ? undefined : ['#8a7a48', '#6d6a3c', '#a08a55'])),
  ];
};
export default {
  osm: NO_196.osm, name: '196 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-78.8, Y.b), width: 1.0, height: 2.05, shape: 'rect' }], roofParts: [...roof(), ...upper(), ...base(), ...rest(), ...yards(K, NO_196, [false, false]), ...K.joinery()],
} satisfies BuildingProfile;
