import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, mainRoof, turned } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, IRON, LINING, nearOnly, painted, range, ringStones, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { row, scrolled } from './kit/beverley-south-pieces.ts';
import { H200 as H, NO_200 } from './kit/beverley-south-plan.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { archway } from './kit/ross-gables.ts';
import { fan, peak } from './kit/spadina-crescent-pieces.ts';
import { archOutline } from './kit/stonework.ts';

const RED = '#773d33', SEAM = '#69352d', DEEP = '#642c25', STONE = '#7b675c', JOINT = '#67564c', PALE = '#9a958d', CREAM = '#c4c0ae', GREEN = '#a3a797', GREEN_LINE = '#8a8f80', BOARD = '#b4b5a5', SLATE = '#4a4d52', LINE = '#3d4045', TURNED = '#a89c86';
const K = houseKit(NO_200, { brick: RED, mortar: SEAM, frame: CREAM, sill: PALE, surface: 'painted-brick', shade: '#4d211b' }), { slab, hull } = K, { a0, a1, bay, wall: w, porch: p1, inner, gable: G, main, wing: T, way: Y, floor: f, deck } = H;
const F = K.lift(K.front(bay, a1, w), 0.03), P = K.lift(K.front(a0, bay, p1), 0), I = K.lift(K.front(a0, bay, inner), 0.03), N = K.lift(K.east(a1, H.back, w), 0.03), S = K.lift(K.west(a0, H.back, inner), 0.03);

const roof = (): RoofPart[] => [
  ...mainRoof(K, a0 - 0.55, a1 + 0.4, main, SLATE, LINE, [bay, a1 + 0.4, -1.2]), ...endWall(K, a0, -1, H.back, inner, H.eave - 0.1, main), ...endWall(K, a1, 1, H.back, w - 2.6, H.eave - 0.1, main),
  ...([-1, 1] as const).flatMap((k) => K.slope([[G.a + k * G.half, 2.55, G.foot], [G.a, 2.55, G.y], [G.a, main.ridge[0], G.y], [G.a + k * G.half, main.ridge[0] + 2.4, G.foot]], SLATE, LINE, 0.15)),
  ...peak(K, [bay, 2.05], [a1, 2.05], { at: G.a, half: G.half, foot: G.foot, y: G.y }, G.foot - 0.05, GREEN, 'fishscale', GREEN_LINE, 0.02), hull(GREEN, ...[2.03, w - 0.2].flatMap((b): P3[] => [[bay, b, 10.6], [a1, b, 10.6], [bay, b, G.foot], [a1, b, G.foot], [G.a, b, G.y - 0.3]])),
  ...K.barge(G.a - G.half, G.a + G.half, G.foot, [G.a, G.y], 2.6, BOARD, 0.34, 0.08), ...K.barge(G.a - G.half + 0.1, G.a + G.half - 0.1, G.foot - 0.3, [G.a, G.y - 0.42], 2.5, GREEN_LINE, 0.1, 0.08),
  slab(bay - 0.25, w - 0.1, a1 + 0.25, 2.5, 10.52, 10.72, BOARD), slab(bay - 0.1, w - 0.1, a1 + 0.1, 2.25, 10.36, 10.52, '#8f9284'), ...([[bay - 0.4, 1], [a1 + 0.4, -1]] as const).map(([a, k]) => hull(BOARD, ...[2.55, w - 0.3].flatMap((b): P3[] => [[a, b, 10.55], [a, b, 10.95], [a + k * 0.75, b, 10.55], [a + k * 0.75, b, 11.2]]))),
  slab(a1 - 0.1, -2.4, a1 + 0.42, w, 10.36, 10.62, '#5b4a40'), slab(bay - 0.42, -2.6, bay + 0.1, w, 10.36, 10.62, '#5b4a40'), ...nearOnly(range(4).map((i) => slab(a1, -2.2 + i, a1 + 0.36, -2.08 + i, 10.12, 10.36, '#6d5a4c'))),
  ...K.pitched('b', (T.a0 + T.a1) / 2, T.a0 - 0.35, T.a1 + 0.35, T.b - 0.4, main.ridge[0] - 2.3, T.ridge, T.eave, SLATE, LINE, { thick: 0.15, pitch: 0.2 }), ...peak(K, [T.a1, T.b], [T.a0, T.b], { at: (T.a0 + T.a1) / 2, half: (T.a1 - T.a0) / 2 + 0.35, foot: T.eave, y: T.ridge }, T.eave - 0.08, RED, 'painted-brick', SEAM, 0.01),
  ...([-1, 1] as const).map((k) => { const c = (T.a0 + T.a1) / 2, h = (T.a1 - T.a0) / 2 + 0.35; return hull('#5f6266', ...[T.b - 0.4, T.b - 0.46].flatMap((b): P3[] => [[c + k * h, b, T.eave], [c, b, T.ridge], [c + k * h, b, T.eave - 0.24], [c, b, T.ridge - 0.28]])); }),
  ...K.stack(a1 - 0.35, -4.4, 0.65, 1.0, 9.0, 15.4, RED, SEAM, DEEP, 2), ...nearOnly([hull('#6f7a82', [-58.0, -3.4, 10.95], [-57.2, -3.4, 10.95], [-58.0, -4.4, 11.55], [-57.2, -4.4, 11.55], [-58.0, -3.4, 10.7], [-57.2, -4.4, 11.3])]),
];
const tower = (): RoofPart[] => {
  const c = -53.15, s = F.s(c), spring = 8.95, R = 1.38, dark = '#2b2220';
  for (const m of [-0.58, 0.58]) K.sash(F, c + m - 0.5, c + m + 0.5, 4.98, 7.0, { rail: 0.36, sill: false });
  K.sash(F, c - 0.5, c + 0.5, 11.3, 11.75, { rail: 0, sill: false, lights: 3 }); K.sash(K.lift(K.front(bay, a1, 2.05), 0.06), c - 0.85, c + 0.85, 11.25, 11.8, { rail: 0, sill: false, lights: 3 });
  return [
    F.F.solid(archOutline(s, 8.45, R * 2, spring, R, 10), -0.05, 0.012, dark), K.on(F, c - 1.05, c - 0.3, 8.5, 10.0, 0.03, '#bdb9ae'), ...nearOnly([...range(5).map((i) => K.on(F, c - 1.0 + i * 0.15, c - 0.985 + i * 0.15, 8.5, 9.95, 0.034, '#8e8b83')), ...range(12).map((i) => K.on(F, c - 1.3 + i * 0.236, c - 1.28 + i * 0.236, 8.45, 9.3, 0.06, '#5a4a42')), K.on(F, c - 1.36, c + 1.36, 9.28, 9.34, 0.07, '#5a4a42')]), ...ringStones(F.F, s, R * 2, spring, DEEP, { deep: 0.36, out: 0.05, k: 14, t0: -0.02, rise: R }), K.on(F, c - 1.7, c + 1.7, 8.3, 8.45, 0.16, BOARD),
    K.on(F, c - 1.55, c - 1.12, 4.98, 7.1, 0.02, DEEP), K.on(F, c + 1.12, c + 1.55, 4.98, 7.1, 0.02, DEEP), K.on(F, c - 1.5, c + 1.5, 7.08, 7.32, 0.05, DEEP), K.on(F, c - 1.62, c + 1.62, 4.72, 4.95, 0.16, PALE), ...row(F.F, F.s(c - 1.4), F.s(c + 1.4), 4.5, 4.7, 0.2, 0.09, 0.06, DEEP), K.on(F, c - 1.45, c + 1.45, 4.36, 4.48, 0.07, DEEP),
    ...[c - 2.05, c + 2.05].flatMap((a) => [K.on(F, a - 0.26, a + 0.26, 4.2, 8.2, 0.12, RED), K.on(F, a - 0.32, a + 0.32, 4.02, 4.2, 0.2, PALE)]), K.course([[bay, w], [a1, w]], 7.75, 7.95, 0.06, DEEP), ...row(F.F, F.s(bay + 0.1), F.s(a1 - 0.1), 7.55, 7.75, 0.26, 0.12, 0.05, DEEP),
    { type: 'scoreLines', dir: 'courses', pitch: 0.24, width: 0.05, out: 0.02, colour: DEEP, faces: [[F.F.at3(0.1, 0, 2.4), F.F.at3(s - 1.85, 0, 2.4), F.F.at3(s - 1.85, 0, 3.95), F.F.at3(0.1, 0, 3.95)], [F.F.at3(s + 1.85, 0, 2.4), F.F.at3(F.F.length - 0.1, 0, 2.4), F.F.at3(F.F.length - 0.1, 0, 3.95), F.F.at3(s + 1.85, 0, 3.95)]] },
    K.course([[bay, w], [a1, w], [a1, -3]], 0, 1.92, 0.09, STONE, 'rough-stone', JOINT), K.on(F, bay, c - 1.42, 1.92, 2.18, 0.12, PALE), K.on(F, c + 1.42, a1 + 0.08, 1.92, 2.18, 0.12, PALE), K.course([[bay, w], [a1, w]], 0.78, 0.9, 0.13, '#8a7a6e'),
    K.on(F, c - 1.4, c + 1.4, 1.15, 2.05, 0.1, CREAM), ...fan(K.lift(F, 0.05), c, 1.15, 2.76, 2.02, 1.38, { frame: CREAM, posts: [-0.62, 0.62], sill: PALE }), ...ringStones(F.F, s, 2.84, 2.02, DEEP, { deep: 0.42, out: 0.09, k: 15, t0: -0.02, rise: 1.42 }),
    ...nearOnly([K.on(F, c - 0.62, c + 0.62, 2.62, 2.72, 0.18, CREAM), F.F.solid([[s - 0.09, 3.42], [s + 0.09, 3.42], [s + 0.14, 4.02], [s - 0.14, 4.02]], 0, 0.17, PALE), K.on(F, c - 0.24, c + 0.24, 4.02, 4.14, 0.2, PALE), ...[-1.0, 1.0].map((d) => K.on(F, c + d - 0.34, c + d + 0.34, 1.62, 1.68, 0.16, CREAM)),
      ...painted(F.F, [-1, 1].flatMap((k) => [0, 1, 2].map((i): Pt[] => { const x = s + k * (0.78 + i * 0.16), y = 2.25 + (2 - i) * 0.16; return [[x - 0.012, 2.1], [x + 0.012, 2.1], [x + 0.012, y + 0.35], [x - 0.012, y + 0.35]]; })), '#8d8b7f', 0.122)]),
  ];
};
const porch = (): RoofPart[] => {
  const O = [{ c: -58.33, w: 0.98 }, { c: -57.0, w: 1.16 }] as const, spring = 2.42, deep = -0.36, solid = (p: number, q: number, y0: number, y1: number, colour: string, out = 0): RoofPart => K.on(P, p, q, y0, y1, out, colour, deep), rail = deck + 0.14;
  const D = K.lift(K.front(a0, bay, Y.b), 0.03), bal = (path: readonly P3[]): RoofPart[] => K.fence(path, 0.92, TURNED, { pitch: 0.15, width: 0.07, thick: 0.05, rail: 0.08, foot: 0.08 });
  return [
    K.block4(a0 - 0.04, p1 + deep, -58.82, p1 + 0.05, 0, 1.5, STONE, 'rough-stone', JOINT), K.block4(-58.82, p1 + deep, -57.58, p1 + 0.05, 0, 1.42, STONE, 'rough-stone', JOINT), slab(-58.86, p1 + deep, -57.62, p1 + 0.12, 1.42, 1.55, PALE), K.block4(-57.84, p1 + deep, -57.58, p1 + 0.05, 1.5, spring, STONE, 'rough-stone', JOINT), solid(-57.88, -57.54, spring - 0.14, spring, PALE, 0.08), K.block4(-56.42, p1 + deep, bay + 0.05, p1 + 0.05, 0, spring, STONE, 'rough-stone', JOINT), solid(a0, -58.82, 1.5, 4.0, RED),
    ...O.flatMap(({ c, w: d }) => archway(P.F, P.s(c) - d / 2, P.s(c) + d / 2, spring, spring + d / 2 + 0.05, RED, deep, 0)), solid(-57.84, -57.58, spring, 3.0, RED), solid(-56.42, bay, spring, 3.0, RED), K.block4(a0, p1 + deep, bay, p1 + 0.01, 2.98, deck, RED, 'painted-brick', SEAM), ...O.flatMap(({ c, w: d }) => ringStones(P.F, P.s(c), d, spring, DEEP, { deep: 0.24, out: 0.04, k: 9, t0: -0.02 })), ...nearOnly([-58.42, -58.24].map((a) => K.on(P, a - 0.02, a + 0.02, 1.55, 2.85, -0.14, CREAM, -0.2))), ...nearOnly([K.on(P, -58.8, -57.86, 2.36, 2.44, -0.12, CREAM, -0.2)]),
    slab(Y.a0, Y.b, Y.a1, p1, 0, f, '#8d857b'), slab(Y.a0, Y.b, Y.a1, p1, Y.clear - 0.05, Y.clear, '#a9a79c'), slab(Y.a0, Y.b - 0.03, Y.a1, Y.b + 0.02, f, Y.clear, '#733026'), slab(Y.a0, Y.b, Y.a0 + 0.04, p1, f, Y.clear, '#733026'), slab(Y.a1 - 0.04, Y.b, Y.a1, p1, f, Y.clear, '#733026'), ...K.door(D, -57.55, -56.6, f, 3.1, { frame: '#5b4436', leaf: '#4c3226', panes: [[0.2, 0.45, 0.8, 0.92]], light: 0.45, knob: 'l' }), ...houseNumber(P.F, P.s(-56.28), 2.12, 0.15, '200', '#d6d2c4', 0.06),
    slab(a0 - 0.12, inner, bay, p1 + 0.16, deck - 0.02, rail, CREAM), ...bal([[a0 + 0.04, inner, rail], [a0 + 0.04, p1 - 0.05, rail], [bay, p1 - 0.05, rail]]), ...[a0 + 0.06, -57.4].flatMap((a) => turned(K, a, p1 - 0.05, [[rail, 0.09], [rail + 1.0, 0.09], [rail + 1.15, 0.055], [rail + 2.2, 0.075], [rail + 2.4, 0.055], [7.62, 0.1]], TURNED, 8)), slab(a0 - 0.1, p1 - 0.2, bay, p1 + 0.08, 7.45, 7.7, BOARD), slab(a0 - 0.1, inner, a0 + 0.12, p1 + 0.08, 7.45, 7.7, BOARD),
    hull(LINING, [a0 - 0.3, inner, 8.3], [bay, inner, 8.3], [a0 - 0.3, inner, 8.24], [bay, inner, 8.24], [a0 - 0.3, 1.6, 7.7], [bay, 1.6, 7.7], [a0 - 0.3, 1.6, 7.64], [bay, 1.6, 7.64]), hull('#8f887a', ...[a0 - 0.02, a0 + 0.02].flatMap((a): P3[] => [[a, inner, 7.7], [a, p1, 7.7], [a, inner, 9.0]])), ...K.door(I, -57.3, -56.45, rail, 6.4, { frame: BOARD, leaf: '#5b4a3e', panes: [[0.1, 0.1, 0.9, 0.95]] }),
    ...K.flight(-57.62, -56.38, p1 + 0.06, f, 4, 0.3, CONCRETE), ...scrolled(K, [[-56.34, p1 + 0.1, 0.72], [-56.34, 2.1, 0.12]], 0.85), ...K.fence([[-57.66, p1 + 0.1, 0.72], [-57.66, 2.1, 0.12]], 0.85, IRON, { pitch: 0.13 }),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(T.a0, T.a1, T.b), 0.03), white = { frame: '#c9c8c2' };
  for (const a of [-55.9, -52.8]) for (const y of [2.3, 5.3]) K.sash(B, a - 0.5, a + 0.5, y, y + 1.6, white); K.sash(B, -54.7, -54.0, 9.3, 10.5, white);
  for (const b of [-3.0, -7.0, -11.2]) for (const y of [2.6, 5.4]) K.sash(N, b - 0.45, b + 0.45, y, y + 1.6); for (const b of [-4.0, -8.0, -11.6]) for (const y of [2.0, 5.0]) K.sash(S, b - 0.45, b + 0.45, y, y + 1.6); K.sash(N, -9.5, -8.6, 8.9, 10.3); K.sash(S, -9.5, -8.6, 8.9, 10.3);
  return [
    ...K.door(B, -54.8, -53.9, 0.35, 2.45, { frame: '#c9c8c2', leaf: '#77665a' }), slab(-55.2, T.b - 1.2, -53.4, T.b, 0, 0.35, '#8a7f70'), slab(-55.2, T.b - 1.5, -53.4, T.b - 1.2, 0, 0.17, '#8a7f70'), ...K.pipe(F, a1 - 0.14, 0.2, 10.3, '#5a3a32'),
    K.paving(-56.1, 1.5, -50.2, 7.2, EARTH, 0.108), K.paving(-59.0, 1.2, -57.8, 7.2, EARTH, 0.11), ...scrolled(K, [[-59.0, 7.25, 0.1], [-57.7, 7.25, 0.1]], 1.0), ...scrolled(K, [[-56.2, 7.25, 0.1], [-50.2, 7.25, 0.1], [-50.2, 2.0, 0.1]], 1.0), ...scrolled(K, [[-56.3, 7.2, 0.1], [-56.3, 2.4, 0.1]], 0.9),
    ...dustbin(K, -55.6, 6.4, '#2f4a35'), ...dustbin(K, -54.9, 6.4, '#26292c'), ...dustbin(K, -54.2, 6.4, '#26292c'), ...[[-52.4, 3.0, 0.5, 0.7], [-51.2, 3.4, 0.55, 0.9], [-54.0, 3.0, 0.4, 0.5], [-51.4, 5.4, 0.45, 0.6]].flatMap(([a, b, r, h], i) => shrub(K, a!, b!, r!, h!, 2000 + i)), hull('#8b8880', [-55.6, 1.9, 0.1], [-52.4, 1.9, 0.1], [-52.2, 2.8, 0.1], [-55.8, 2.8, 0.1], [-55.4, 2.0, 0.34], [-52.6, 2.0, 0.34], [-52.6, 2.6, 0.32], [-55.4, 2.6, 0.32]),
  ];
};
export default {
  osm: NO_200.osm, name: '200 Beverley Street', style: 'blank', wall: RED, roof: SLATE, trim: BOARD, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-57.05, Y.b), width: 0.95, height: 2.3, shape: 'rect' }], roofParts: [...roof(), ...tower(), ...porch(), ...rest(), ...yards(K, NO_200, [WALK, false, false]), ...K.joinery()],
} satisfies BuildingProfile;
