import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { NO_234, P234 as H } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights, skirt } from './kit/ross-gables.ts';
import { slatted } from './kit/spadina-crescent-pieces.ts';

const PAINT = '#8b3b34', ORANGE = '#96492f', JOINT = '#803d27', BUFF = '#b9a273', WHITE = '#cfccc5', DARK = '#3b2a25', STONE = '#a39e92', BROWN = '#4a3830', TILES = '#5c493c', LINE = '#4d3d32', TIMBER = '#9a6f43', DECK = '#666a6e';
const A = { colour: PAINT, kind: 'painted-brick' as const, mortar: '#79322c' }, B = { colour: ORANGE, kind: 'brick' as const, mortar: JOINT }, C = { colour: '#7c4a3a', kind: 'brick' as const, mortar: '#6b3f31' }, SIDING = { colour: '#6b3b36', kind: 'siding' as const, mortar: '#5d322e' }, SHINGLES = { tiles: TILES, line: LINE }, SKIRT = { tiles: '#3e3a38', line: '#33302e' };
const T = westHouse(NO_234, { brick: PAINT, mortar: A.mortar, frame: WHITE, sill: WHITE, surface: 'painted-brick' }, H.S, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall), G = H.gable, m = H.party, P = H.porch, y = H.floor;

const teeth = (S: Side, p: number, q: number, h: number, foot: number): RoofPart[] => { const bar = (a: number, b: number, u: number, v: number): Pt[] => [[S.s(a), u], [S.s(b), u], [S.s(b), v], [S.s(a), v]]; return painted(S.F, [...range(5).map((i) => { const w = (q - p) / 5; return bar(p + i * w + 0.02, p + i * w + w * 0.55, h + 0.03, h + 0.32); }), ...range(4).flatMap((i) => { const v = foot + i * 0.17, w = i % 2 ? 0.26 : 0.16; return [bar(p - w, p - 0.03, v, v + 0.15), bar(q + 0.03, q + w, v, v + 0.15)]; })], BUFF, 0.014); };
const grid = (S: Side, p: number, q: number, y0: number, y1: number, n: number): RoofPart[] => nearOnly([...range(n - 1).map((i) => { const a = p + 0.06 + ((i + 1) * (q - p - 0.12)) / n; return K.on(S, a - 0.01, a + 0.01, y0 + 0.05, y1 - 0.05, 0.062, WHITE); }), ...range(5).filter((i) => i !== 2).map((i) => { const h = y0 + ((i + 1) * (y1 - y0)) / 6; return K.on(S, p + 0.05, q - 0.05, h - 0.01, h + 0.01, 0.062, WHITE); })]);

const front = (): RoofPart[] => {
  const Q = T.face(0.1), left = K.lift(K.front(G.a - G.half, G.a + G.half, H.wall), 0.09), c = left.s(G.a), w = (h: number): number => ((G.y - 0.12 - h) * G.half) / (G.y - G.foot), rail = 7.62, u = K.lift(left, 0.3);
  return [
    skin([[H.a0, H.wall], [m, H.wall]], 0, 6.5, A), skin([[m, H.wall], [H.a1, H.wall]], 0, 6.5, B), skin(H.bay234, 0, 3.55, A), skin(H.bay236, 0, 3.55, B), ...[[[H.a0, H.wall], ...H.bay234, [153.4, H.wall]], [[157.5, H.wall], ...H.bay236, [H.a1, H.wall]]].map((q, i) => K.course(q as AB[], 0, i ? 0.3 : 0.5, 0.13, i ? '#a0835a' : STONE)),
    ...[[151.45, 152.3], [154.05, 154.9]].flatMap(([p, q]) => [...low(K, F, p!, q!, 4.45, 6.2, { frame: WHITE, ring: A.mortar, sill: WHITE }), ...grid(F, p!, q!, 4.45, 6.2, 4)]), ...[[156.0, 156.76], [158.62, 159.42]].flatMap(([p, q]) => [...low(K, F, p!, q!, 4.45, 6.1, { frame: DARK, ring: '#9a6240', sill: '#5d3629' }), ...teeth(F, p!, q!, 6.2, 5.55)]),
    ...nearOnly([[155.5, 155.72], [157.05, 158.33], [159.7, H.a1 - 0.3]].map(([p, q]) => K.on(F, p!, q!, 5.8, 5.96, 0.014, BUFF))), ...nearOnly(range(18).map((i) => K.on(F, H.a1 - (i % 2 ? 0.34 : 0.2), H.a1, 0.35 + i * 0.34, 0.63 + i * 0.34, 0.03, BUFF))),
    ...bayLights(K, H.bay234, [[1.32, 3.02]], { half: 0.46, side: 0.24, frame: WHITE, sill: WHITE, arch: [WHITE, A.mortar] }, 0.1), ...grid(Q, 151.29, 152.21, 1.32, 3.02, 4), ...bayLights(K, H.bay236, [[1.36, 3.08]], { half: 0.42, side: 0.22, frame: DARK, sill: '#5d3629', arch: [DARK, BUFF] }, 0.1), ...nearOnly([K.on(Q, 158.6, 159.8, 0.62, 0.84, 0.014, BUFF), ...range(7).map((i) => { const s = Q.s(158.55 + i * 0.21); return Q.F.solid([[s, 3.52], [s + 0.17, 3.52], [s + 0.085, 3.36]], 0, 0.016, BUFF); })]),
    ...T.crest(G, H.wall, SHINGLES, { board: WHITE, deep: 0.26, over: 0.36, fill: B, ledge: false }), left.F.solid([[c - w(6.62), 6.62], [c, 6.62], [c, rail], [c - w(rail), rail]], 0, 0.035, PAINT), u.F.solid([[c - w(rail), rail], [c, rail], [c, G.y - 0.2]], -0.05, 0.02, '#c7c6c2'), u.F.solid([[c, rail], [c + w(rail), rail], [c, G.y - 0.2]], -0.05, 0.02, '#7d4030'), u.F.solid([[c - w(rail) - 0.05, rail - 0.1], [c + w(rail) + 0.05, rail - 0.1], [c + w(rail), rail + 0.02], [c - w(rail), rail + 0.02]], -0.3, 0.04, WHITE),
    ...nearOnly(range(9).filter((i) => i !== 4).flatMap((i): RoofPart[] => { const x = (i - 4) * 0.2, top = G.y - 0.25 - (Math.abs(x) * (G.y - G.foot)) / G.half; return top - rail < 0.1 ? [] : [u.F.solid([[c + x - 0.008, rail], [c + x + 0.008, rail], [c + x + 0.008, top], [c + x - 0.008, top]], 0.02, 0.028, x < 0 ? '#a5a4a0' : '#65321f')]; })),
  ];
};
const porch = (): RoofPart[] => {
  const f = P.b - 0.1, S = K.front(P.a0, P.a1, f), posts = [153.88, 155.5, 157.12];
  return [
    ...skirt(K, H.bay234, H.wall, 3.72, 4.12, SKIRT, WHITE), ...skirt(K, H.bay236, H.wall, 3.72, 4.12, SKIRT, WHITE), ...pent(K, 153.45, 157.5, H.wall, P.b, 3.86, 4.14, SKIRT, WHITE), slab(153.7, H.wall, 157.3, f, 3.68, 3.72, LINING),
    ...posts.flatMap((a) => [slab(a - 0.065, f - 0.065, a + 0.065, f + 0.065, y, 3.7, WHITE), ...nearOnly([slab(a - 0.1, f - 0.1, a + 0.1, f + 0.1, 2.86, 2.94, WHITE), slab(a - 0.09, f - 0.09, a + 0.09, f + 0.09, y, y + 0.5, WHITE)])]),
    ...posts.slice(1).flatMap((q, i) => { const p = posts[i]!, l = S.s(p), r = S.s(q), n = 10, w = (r - l) / n; return [S.F.solid([[l, 3.02], [r, 3.02], [r, 3.55], [l, 3.55]], -0.02, 0.02, WHITE), ...nearOnly([...range(n).map((j) => S.F.solid([[l + j * w, 3.03], [l + (j + 1) * w, 3.03], [l + (j + 0.5) * w, 2.9]], -0.02, 0.02, WHITE)), ...painted(S.F, [3.14, 3.26, 3.38].flatMap((h) => range(n).map((j): Pt[] => { const x = l + (j + 0.5) * w; return [[x - 0.03, h], [x, h - 0.04], [x + 0.03, h], [x, h + 0.04]]; })), '#77736b', 0.024)])]; }),
    slab(153.75, H.wall, m + 0.05, P.b, 0, y, '#97948b'), slab(m + 0.05, H.wall, 158.25, P.b, 0, y, DECK), ...T.flight(154.05, 155.35, P.b, y, 3, 0.29, '#9b978d'), ...T.flight(155.65, 156.75, P.b, y, 3, 0.29, DECK), ...spindles(K, 157.2, 158.2, f, y + 0.08, y + 0.92, TIMBER), slab(158.12, f - 0.05, 158.22, f + 0.05, y, y + 0.98, TIMBER),
    hull(WHITE, ...[153.9, 153.96].flatMap((a): P3[] => [[a, P.b, y + 0.82], [a, P.b, y + 0.9], [a, P.b + 0.7, 0.92], [a, P.b + 0.7, 1.0]])), slab(153.88, P.b + 0.64, 153.98, P.b + 0.74, 0, 1.02, WHITE), hull(TIMBER, ...[156.86, 156.92].flatMap((a): P3[] => [[a, P.b, y + 0.82], [a, P.b, y + 0.9], [a, P.b + 0.7, 0.92], [a, P.b + 0.7, 1.0]])), slab(156.84, P.b + 0.64, 156.94, P.b + 0.74, 0, 1.02, TIMBER),
    ...T.door(F, 154.1, 154.92, y, 3.0, { frame: WHITE, leaf: '#5d2524', light: 0.32, panes: [] }), ...T.fanlight(F, 154.51, 2.26, 0.26, GLASS, 0.11), ...T.door(F, 155.97, 156.83, y, 3.0, { frame: WHITE, leaf: '#c7c6c0', light: 0.38, panes: [[0.16, 0.42, 0.84, 0.92]], knob: 'l' }), ...houseNumber(F.F, F.s(153.7), 2.25, 0.16, '234', '#1f1d1c', 0.02), ...houseNumber(F.F, F.s(156.4), 2.7, 0.1, '236', '#5d5a54', 0.06),
  ];
};
const roofs = (): RoofPart[] => [
  ...T.slopes(H.a0, H.a1, H.wall, SHINGLES, WHITE, BROWN, [G.a - G.half + 0.08, G.a + G.half - 0.08, H.wall]), ...([[H.a0, -1, A], [H.a1, 1, C]] as const).flatMap(([a, k, s]) => [skin(k < 0 ? [[a, H.back], [a, H.wall]] : [[a, H.wall], [a, H.back]], 0, 6.45, s), ...T.end(a, k, H.back, H.wall, s), ...T.rake(a, k, BROWN)]), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.3, C),
  ...K.stack(150.6, -4.7, 0.65, 0.8, 8.8, 11.1, '#8d8371', '#7d7463', '#9b9382', 1), ...K.stack(160.6, -4.7, 0.5, 0.9, 8.9, 10.7, '#82432f', '#703927', '#55504a', 1), ...T.vents([[153.0, -7.0], [158.0, -7.1]]),
];
const behind = (): RoofPart[] => {
  const R = H.rear234, Q = H.rear236, L = H.low, W = { deck: '#54504c', rim: '#8b857b' }, h = 3.1; T.lights(T.right(H.a1), [[-3.0, 4.4, 5.9, 0.4], [-7.4, 4.4, 5.9, 0.4], [-7.4, 1.4, 2.9, 0.4]]); T.lights(T.right(Q.a1), [[-11.6, 3.9, 5.2, 0.42], [-15.4, 3.9, 5.2, 0.42], [-13.0, 1.2, 2.6, 0.5]]); T.lights(T.left(R.a0), [[-13.0, 3.9, 5.2, 0.42]]);
  return [
    ...T.rear(R.a0, R.a1, R.b, R.top, C, { ...W, from: H.back, at: [152.0, 154.2], rows: [[3.9, 5.3]] }), ...T.rear(Q.a0, Q.a1, Q.b, Q.top, SIDING, { ...W, from: H.back, at: [157.0], rows: [[3.7, 5.1], [1.0, 2.4]] }), ...T.shed(L.a0, L.a1, L.b, R.b, L.top + 0.05, 3.4, SIDING, SKIRT, WHITE), ...T.door(T.rearFace(Q.b), 158.7, 159.55, h, h + 2.0, { frame: WHITE, leaf: '#77746c' }), ...T.door(T.rearFace(Q.b), 158.7, 159.55, 0.05, 2.05, { frame: WHITE, leaf: '#77746c' }),
    slab(156.0, Q.b - 1.6, 160.3, Q.b, h - 0.14, h, TIMBER), ...[156.1, 160.2].map((a) => slab(a - 0.06, Q.b - 1.56, a + 0.06, Q.b - 1.44, 0, h + 1.0, TIMBER)), ...spindles(K, 156.16, 160.14, Q.b - 1.5, h + 0.08, h + 0.95, TIMBER),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(153.95, 1.95, 156.75, 3.58, '#928e86'), slab(150.0, 0.6, 153.7, 2.4, 0, 0.05, '#8d8981'), slab(157.0, 1.2, 161.1, 3.48, 0, 0.1, '#4d3a2c'), ...slatted(K, [156.95, 3.55], [161.15, 3.55], 0.62, 4, TIMBER), ...slatted(K, [156.95, 1.3], [156.95, 3.55], 0.62, 4, TIMBER), ...shrub(K, 159.0, 2.3, 0.4, 0.7, 2341, ['#8a7650', '#776443', '#665539']), ...K.boards([161.2, 1.75], [161.2, 0.2], 1.5, '#a87b4f', '#8f673f'), ...dustbin(K, 150.6, 1.5, '#2a2d30'), ...dustbin(K, 153.0, 1.4, '#2f5a3e'),
];
export default {
  osm: NO_234.osm, name: '234-236 McCaul Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: A.mortar,
  doors: [{ wall: K.ab(154.5, H.wall), width: 0.85, height: 2.4, shape: 'rect' }, { wall: K.ab(156.4, H.wall), width: 0.85, height: 2.4, shape: 'rect' }], roofParts: [...front(), ...porch(), ...roofs(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
