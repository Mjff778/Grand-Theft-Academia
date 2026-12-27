import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, painted, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent, pillar } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { NO_230, P230 as H } from './kit/mccaul-west-plan.ts';
import { arched, westHouse } from './kit/mccaul-west-pieces.ts';

const CRIMSON = '#93343c', DARK = '#7c2d2e', WHITE = '#cecbc4', CREAM = '#b9ab89', TEAL = '#2f7d6d', BROWN = '#4a3a32', PLY = '#a57b4b', RED = '#8f2f33', PATCH = '#c04a48', CONCRETE = '#8f8c84';
const A = { colour: CRIMSON, kind: 'painted-brick' as const, mortar: '#802c34' }, B = { colour: DARK, kind: 'painted-brick' as const, mortar: '#6b2627' }, SIDE = { colour: '#6f5145', kind: 'brick' as const, mortar: '#5f453b' }, SIDING = { colour: '#9c988e', kind: 'siding' as const, mortar: '#8b877d' };
const GREY = { tiles: '#45494c', line: '#393d3f' }, UMBER = { tiles: '#5d4c3f', line: '#4e4035' };
const T = westHouse(NO_230, { brick: CRIMSON, mortar: A.mortar, frame: WHITE, sill: WHITE, surface: 'painted-brick' }, H.S, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall), G = H.gable, m = H.party, P = H.porch, y = H.floor, X = H.box;

const front = (): RoofPart[] => {
  const S = K.lift(K.front(G.a - G.half, G.a + G.half, H.wall), 0.5), c = S.s(G.a), e = H.wall + 0.5, slope = (G.y - G.foot) / G.half, D = T.face(X.b, 0.02);
  for (const [p, q] of [[140.62, 141.22], [141.4, 142.0], [142.22, 142.82], [142.98, 143.58]]) K.sash(D, p!, q!, 4.52, 5.82, { frame: p! < m ? WHITE : CREAM, sill: p! < m ? WHITE : CREAM });
  K.sash(K.lift(K.west(X.a0, H.wall, X.b), 0.02), 0.0 - 0.18, 0.28, 4.52, 5.82, { sill: false });
  return [
    skin([[H.a0, H.wall], [m, H.wall]], 0, 6.45, A), skin([[m, H.wall], [H.a1, H.wall]], 0, 6.45, B), ...low(K, F, 138.18, 138.98, 4.3, 6.0, { frame: WHITE, ring: '#7f2b33', sill: WHITE }), ...low(K, F, 145.26, 146.04, 4.3, 6.0, { frame: CREAM, ring: B.mortar, sill: CREAM }), ...low(K, F, 138.36, 139.24, 1.25, 3.05, { frame: WHITE, ring: '#7f2b33', sill: WHITE }), ...low(K, F, 136.9, 137.45, 1.25, 3.05, { frame: WHITE, ring: '#7f2b33', sill: WHITE }),
    slab(X.a0, H.wall, m, X.b, X.y0, X.y1, WHITE), slab(m, H.wall, X.a1, X.b, X.y0, X.y1, CREAM), slab(X.a0 - 0.16, H.wall, X.a1 + 0.16, X.b + 0.18, X.y1, X.y1 + 0.13, BROWN), hull('#4a4542', ...[X.a0 - 0.14, X.a1 + 0.14].flatMap((a): P3[] => [[a, X.b + 0.16, X.y1 + 0.12], [a, H.wall, X.y1 + 0.12], [a, H.wall, X.y1 + 0.34]])), ...nearOnly(range(26).map((i) => { const a = X.a0 + 0.1 + i * 0.158; return K.on(D, a, a + 0.02, 5.95, 6.38, 0.012, a < m ? '#a9a69e' : '#998c6d', 0); })),
    ...T.crest(G, H.wall, UMBER, { board: RED, deep: 0.24, over: 0.5, fill: A, ledge: false }), ...arched(K, G, H.wall + 0.46, 1.02, 0.95, { board: RED, cut: '#6d2226', right: WHITE }), hull(TEAL, ...[e + 0.06, e + 0.12].flatMap((b): P3[] => [[G.a, b, G.y + 0.04], [G.a + G.half + 0.04, b, G.foot + 0.02], [G.a, b, G.y - 0.2], [G.a + G.half - 0.08, b, G.foot - 0.06]])),
    S.F.solid([[c - 0.05, 7.3], [c + 0.05, 7.3], [c + 0.05, G.y - 0.3], [c - 0.05, G.y - 0.3]], -0.02, 0.08, RED), ...([[-1, RED], [1, WHITE]] as const).map(([k, colour]) => { const w = (G.y - 0.35 - 7.35) / slope, s0 = Math.min(c, c + k * w), s1 = Math.max(c, c + k * w); return S.F.solid([[s0, 7.24], [s1, 7.24], [s1, 7.36], [s0, 7.36]], -0.02, 0.07, colour); }),
  ];
};
const ground = (): RoofPart[] => [
  ...T.door(F, 140.76, 141.58, y, 3.25, { frame: '#a3202c', leaf: '#c4c0b6', light: 0.45, panes: [], knob: 'l' }), ...T.fanlight(F, 141.17, 2.4, 0.27, GLASS, 0.11), ...houseNumber(F.F, F.s(141.17), 2.98, 0.17, '230', '#b98f3e', 0.12), K.on(F, 143.05, 147.75, y, 3.3, 0.09, PLY), ...nearOnly([...[144.0, 145.25, 146.5].map((a) => K.on(F, a - 0.01, a + 0.01, y, 3.3, 0.1, '#7d5b36')), K.on(F, 143.05, 144.9, 2.4, 2.42, 0.1, '#7d5b36'), ...painted(F.F, [[[F.s(145.35), 0.95], [F.s(147.3), 0.8], [F.s(147.25), 1.95], [F.s(146.4), 2.1], [F.s(145.4), 1.92]]], PATCH, 0.102)]),
  K.on(F, 143.15, 143.95, y, 2.55, 0.14, '#cbcac6'), K.on(F, 144.12, 144.95, y + 0.02, 2.45, 0.115, '#9a7043'), K.on(F, 144.4, 144.75, 1.55, 1.68, 0.17, '#2a2726'),
];
const roofs = (): RoofPart[] => [
  ...T.slopes(H.a0, m, H.wall, GREY, BROWN, BROWN, [G.a - G.half + 0.08, m, H.wall]), ...T.slopes(m, H.a1, H.wall, UMBER, WHITE, '#6d6a64', [m, G.a + G.half - 0.08, H.wall]),
  ...([[H.a0, -1, A], [H.a1, 1, SIDE]] as const).flatMap(([a, k, s]) => [skin(k < 0 ? [[a, H.back], [a, H.wall]] : [[a, H.wall], [a, H.back]], 0, 6.4, s), ...T.end(a, k, H.back, H.wall, s), ...T.rake(a, k, WHITE)]), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.3, SIDE), ...K.stack(H.a0 + 0.35, -4.6, 0.45, 0.6, 8.6, 10.5, '#8d4f39', '#7a4230', '#9a958b', 1), ...K.stack(140.2, -5.4, 0.5, 0.75, 8.4, 10.3, '#8f887a', '#7f786b', '#a19b8d', 1), ...T.vents([[139.4, -7.0], [145.0, -7.1]]),
];
const porch = (): RoofPart[] => {
  const f = P.b - 0.14, white = '#c4c1b8';
  return [
    ...pent(K, P.a0, m + 0.75, H.wall, P.b, 3.68, 4.12, GREY, RED), ...pent(K, m + 0.75, P.a1, H.wall, P.b, 3.68, 4.12, GREY, white), slab(P.a0 + 0.15, H.wall, m + 0.7, P.b, 0, y, CONCRETE), slab(m + 0.7, H.wall, P.a1 - 0.15, P.b, 0, y, '#8a867d'),
    ...[[136.95, RED, '#93343c'], [142.95, RED, '#93343c']].flatMap(([a, c, q]) => pillar(K, a as number, f, 2.2, 3.36, c as string, [q as string, '#802c34', '#a33a40'], 0.11, 0.5)), slab(140.5, f - 0.06, 140.62, f + 0.06, y, 3.36, RED), slab(143.22, f - 0.24, 143.62, f + 0.14, 0, 2.2, '#7a4438'), slab(145.0, f - 0.3, 146.0, f + 0.12, 0, 1.4, '#7a4438'), slab(144.95, f - 0.34, 146.05, f + 0.16, 1.38, 1.48, '#a19c92'), ...pillar(K, 147.95, f, 2.2, 3.36, white, ['#7a4438', '#693a30', '#a19c92'], 0.15, 0.56),
    slab(137.25, f - 0.03, 139.6, f + 0.04, y + 0.02, y + 0.86, '#d0cec8'), slab(137.2, f - 0.05, 139.65, f + 0.06, y + 0.84, y + 0.9, '#b8b5ad'), hull('#bdbab2', ...[m + 0.55, m + 0.61].flatMap((a): P3[] => [[a, H.wall, y], [a, H.wall, 2.35], [a, f - 0.1, y], [a, f - 0.1, 1.5]])), ...T.flight(140.75, 142.6, P.b, y, 2, 0.32, '#97948c'), ...T.flight(143.75, 144.9, P.b, y, 2, 0.32, '#97948c'),
    ...nearOnly(range(8).map((i) => slab(146.25 + i * 0.17, f - 0.02, 146.37 + i * 0.17, f + 0.02, y, y + 0.75, i % 3 ? WHITE : '#8a8780'))), slab(146.15, f - 0.035, 147.6, f + 0.035, y + 0.75, y + 0.82, WHITE), slab(P.a0 + 0.3, H.wall, P.a1 - 0.3, f, 3.5, 3.54, LINING),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.rear230, Q = H.rear232, L = H.low, rows = [[3.8, 5.2]] as const; T.lights(T.right(H.a1), [[-6.2, 4.2, 5.6, 0.4], [-3.0, 1.4, 2.8, 0.4]]); T.lights(T.left(R.a0), [[-13.0, 3.8, 5.1, 0.42]]);
  return [
    ...T.rear(R.a0, R.a1, R.b, R.top, SIDING, { deck: '#8b8f90', rim: '#a19c92', from: H.back, at: [138.7, 140.6], rows, right: false }), ...T.rear(Q.a0, Q.a1, Q.b, Q.top, SIDE, { deck: '#66554a', rim: '#7b7168', from: H.back, at: [143.6, 145.6], rows, left: false }), ...T.shed(L.a0, L.a1, L.b, R.b, L.top + 0.05, 3.2, SIDING, { tiles: '#777a79', line: '#696c6b' }, WHITE), ...T.door(T.rearFace(L.b), 140.0, 140.85, 0.05, 2.1, { frame: WHITE, leaf: '#6d6a65' }), ...T.door(T.rearFace(L.b), 143.2, 144.05, 0.05, 2.1, { frame: WHITE, leaf: '#6d6a65' }),
  ];
};
const yard = (): RoofPart[] => [
  slab(137.0, 1.95, 140.6, 3.5, 0, 0.1, '#6b5d4a'), K.paving(140.8, 2.0, 145.0, 3.58, '#928e86'), slab(145.15, 1.95, 147.9, 3.5, 0, 0.1, '#5f5a45'), ...[[139.0, 2.35], [140.15, 2.45]].flatMap(([a, b], i) => [...shrub(K, a!, b!, 0.52, 1.3, 2300 + i, ['#3f5230', '#4b6038', '#344527']), ...shrub(K, a!, b!, 0.34, 2.3 - i * 0.25, 2310 + i, ['#3f5230', '#4b6038', '#344527'])]), ...[145.8, 146.9].flatMap((a, i) => shrub(K, a, 2.7, 0.42, 0.42, 2320 + i, ['#50623a', '#5e7144', '#43532f'])), ...dustbin(K, 136.85, 2.4, '#2a2d30'),
];
export default {
  osm: NO_230.osm, name: '230-232 McCaul Street', style: 'blank', wall: CRIMSON, roof: GREY.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: A.mortar,
  doors: [{ wall: K.ab(141.17, H.wall), width: 0.85, height: 2.6, shape: 'rect' }], roofParts: [...front(), ...ground(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
