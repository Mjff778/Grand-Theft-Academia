import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { G, NO_2 } from './kit/cecil-north-plan.ts';
import { canted } from './kit/cecil-south-row.ts';
import { glasgow, shutBin, type Coat } from './kit/glasgow-street-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const WHITE = '#cbccc9', CREAM = '#c6c1ae', BROWN = '#55362d', PLANK = '#684539', BRICK = '#6e4b3b', MORTAR = '#604135', GREY = '#565b60', TIMBER = '#96764f', STONE = '#a39f96', IRON = '#2b2d2f';
const h = glasgow(NO_2, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: '#8b8578', shade: '#463026' }), { K, slab, on, skin, framed } = h, P = G.party, W = G.wall, E = 4.3;
const coats: readonly Coat[] = [
  { colour: '#86302b', kind: 'painted-brick', line: '#772a26' }, { colour: '#bfb9a5', kind: 'siding', line: '#a39d8a' }, { colour: '#c3c2bc', kind: 'painted-brick', line: '#aeada7' }, { colour: '#c6c7c4', kind: 'siding', line: '#a9aaa8' },
  { colour: '#bba674', kind: 'stucco', line: '#ab9460' }, { colour: '#c4c5c3', kind: 'siding', line: '#a7a8a6' }, { colour: '#5f4035', kind: 'siding', line: '#4c332a' }, { colour: '#5f4035', kind: 'siding', line: '#4c332a' },
];
const faces = coats.map((c, i) => skin(P[i]!, P[i + 1]!, W, 0, E - 0.1, c)), F = (i: number) => faces[i]!.S;

const top = (): RoofPart[] => {
  const line = [[-6.42, E], [-6.88, 4.95], [-7.2, 5.9], [-7.42, 7.15]] as const;
  const d = [[43.95, 0.56, BROWN, BROWN, WHITE, 1], [49.0, 0.62, BROWN, BROWN, WHITE, 2], [52.15, 0.62, WHITE, '#8a5a4a', WHITE, 2], [57.4, 0.6, BROWN, BROWN, WHITE, 2], [60.6, 0.58, WHITE, WHITE, WHITE, 1], [65.55, 0.58, WHITE, '#7a4a3c', WHITE, 1], [68.7, 0.6, WHITE, WHITE, WHITE, 2], [73.75, 0.62, WHITE, WHITE, WHITE, 1]] as const;
  return [
    ...h.mansard(41.85, 50.6, line, -7.9, CREAM, '#a7a290'), ...h.mansard(50.6, 75.9, line, -7.9, WHITE, '#abacaa'), slab(41.8, -8.0, 75.9, -7.36, 7.12, 7.26, '#4f5350'), ...d.flatMap(([c, w, trim, lid, frame, lights]) => h.dormer(c, w, -6.78, -7.7, 4.72, 6.05, 6.5, { cheek: trim === WHITE ? WHITE : CREAM, trim, lid, frame, lights })),
    ...h.eaves(41.85, 58.95, W, -6.42, E, BROWN), ...h.eaves(58.95, 67.2, W, -6.42, E, '#b9bab6'), ...h.eaves(67.2, 75.9, W, -6.42, E, BROWN),
  ];
};
const planks = (): RoofPart[] => {
  const b = -4.65, a0 = 45.9, a1 = 48.0, f = 1.1, S = F(0), T = F(1), n = 6, t = 0.26, stairs = (x: number, k: 1 | -1): RoofPart[] => [slab(Math.min(x + k * t * 5, x + k * t * 6.4), -5.6, Math.max(x + k * t * 5, x + k * t * 6.4), b, 0, 0.03, '#8f8c84'), ...range(n - 1).map((i) => { const u = x + k * t * (i + 1); return slab(Math.min(x, u), -5.6, Math.max(x, u), b, 0, f - (f / n) * (i + 1), TIMBER); }), ...K.fence([[x, b, f], [x + k * t * n, b, 0.12]], 0.88, TIMBER, { pitch: 0.18, thick: 0.03 })];
  return [
    ...framed(S, 43.5, 44.95, 1.65, 3.2, BROWN, { rail: 0 }), ...framed(T, 48.2, 48.72, 1.55, 3.4, BROWN), ...framed(T, 49.3, 49.82, 1.55, 3.4, BROWN), ...K.door(S, 45.75, 46.5, f, 3.45, { frame: '#9a9c9a', leaf: '#8f9290', panes: [[0.12, 0.4, 0.88, 0.95]], light: 0.4, knob: 'l' }), ...K.door(T, 46.75, 47.5, f, 3.45, { frame: BROWN, leaf: '#4a3a33', light: 0.4, knob: 'r' }),
    slab(a0, W, a1, b, f - 0.12, f, PLANK), slab(a0 + 0.05, W, a1 - 0.05, b - 0.06, 0, f - 0.1, '#4a322a'), slab(a0, b - 0.06, a1, b, 0.05, f + 0.75, PLANK), ...nearOnly(range(13).map((i) => slab(a0 + 0.15 + i * 0.15, b - 0.03, a0 + 0.182 + i * 0.15, b + 0.01, 0.06, f + 0.74, '#4a322a'))), slab(a0 - 0.06, b - 0.1, a1 + 0.06, b + 0.05, f + 0.75, f + 0.82, PLANK),
    ...[a0 + 0.06, 46.95, a1 - 0.06].map((a) => slab(a - 0.06, b - 0.12, a + 0.06, b, f, 3.3, PLANK)), slab(a0 - 0.15, W, a1 + 0.15, b + 0.12, 3.28, 3.44, CREAM), slab(a0 - 0.18, W, a1 + 0.18, b + 0.15, 3.44, 3.5, '#3b3a38'), slab(a0, b - 0.1, a1, b - 0.02, 3.12, 3.3, PLANK), ...stairs(a0, -1), ...stairs(a1, 1),
    ...nearOnly(range(9).map((i) => { const x = 47.0 + i * 0.1, u = x + (i - 4) * 0.02, y = f + 1.4 + (i % 3) * 0.14; return K.hull('#a5905f', ...[-0.014, 0.014].flatMap((d): P3[] => [[x + d, b - 0.03, f + 0.8], [x + d, b, f + 0.8], [u + d, b - 0.03, y], [u + d, b, y]])); })), K.on(T, 48.45, 49.2, 0.15, 0.62, 0.03, BROWN), ...nearOnly([K.on(T, 48.52, 49.13, 0.2, 0.57, 0.05, GLASS)]), K.on(S, 43.8, 44.6, 0.15, 0.6, 0.03, GLASS),
  ];
};
const boxed = (): RoofPart[] => {
  const S = F(2), T = F(3), B = G.box8, f = 0.95, X = K.lift(K.front(B.a0, B.a1, B.b), 0.06), N = K.lift(K.east(B.a1, W, B.b), 0.06), paint: Coat = { colour: WHITE, kind: 'siding', line: '#abacaa' }, y = B.top;
  K.sash(X, B.a0 + 0.12, B.a0 + 0.86, 1.6, 2.55, { frame: BROWN, sill: BROWN }); K.sash(X, B.a0 + 0.95, B.a1 - 0.12, 1.6, 2.55, { frame: BROWN, sill: BROWN });
  return [
    ...framed(S, 51.3, 51.85, 1.65, 3.35, WHITE, { d: 0.06, sill: '#b5b4ae' }), ...framed(S, 52.35, 52.9, 1.65, 3.35, WHITE, { d: 0.06, sill: '#b5b4ae' }), K.on(S, 50.62, 54.2, 0, 0.62, 0.02, '#a3adb4'), K.on(S, 51.6, 52.4, 0.12, 0.55, 0.04, GLASS), ...framed(T, 57.28, 57.8, 1.55, 3.35, BROWN), ...framed(T, 58.18, 58.7, 1.55, 3.35, BROWN), K.on(T, 57.3, 58.9, 0, 0.9, 0.02, '#b9bab7'), K.on(T, 57.6, 58.2, 0.1, 0.55, 0.04, '#26282a'),
    ...K.door(S, 53.95, 54.7, f, 3.2, { frame: WHITE, leaf: '#5a4236', panes: [[0.14, 0.1, 0.86, 0.94]], knob: 'l' }), slab(53.75, W, 55.35, -5.55, 0, f, '#a8b1b6'), ...K.flight(53.75, 54.75, -5.55, f, 5, 0.27, STONE), h.foot(53.75, 54.75, -4.47), ...K.flight(57.2, 58.05, -6.0, 0.85, 4, 0.27, STONE), h.foot(57.2, 58.05, -5.19), slab(57.1, W, 58.05, -6.0, 0, 0.85, STONE),
    slab(54.9, -5.0, 55.05, -4.85, 0, 3.05, '#a8b1b6'), K.hull('#a8b1b6', [54.92, -5.0, 2.95], [55.03, -5.0, 2.95], [54.35, -5.0, 3.1], [54.35, -5.0, 3.0], [54.92, -5.0, 2.3], [55.03, -5.0, 2.3]), slab(53.7, W, 57.25, -4.75, 3.05, 3.18, BROWN), slab(53.65, W, 57.3, -4.7, 3.18, 3.24, '#4a2f27'),
    h.round([[B.a0, W], [B.a0, B.b], [B.a1, B.b], [B.a1, W]], 0, y, paint, 0.05), h.round([[B.a0, B.b], [B.a1, B.b]], 0.9, 0.98, { colour: BROWN, kind: 'none', line: BROWN }, 0.09), K.hull(WHITE, [B.a0 - 0.14, B.b + 0.16, y], [B.a1 + 0.14, B.b + 0.16, y], [B.a1 + 0.14, W, y], [B.a0 - 0.14, W, y], [B.a0 + 0.12, B.b - 0.25, 3.06], [B.a1 - 0.1, B.b - 0.25, 3.06], [B.a1 - 0.1, W, 3.06], [B.a0 + 0.12, W, 3.06]),
    ...K.door(N, -6.05, -5.2, 0.85, 2.5, { frame: BROWN, leaf: '#6f7371', panes: [[0.12, 0.4, 0.88, 0.94]], knob: 'r' }), ...houseNumber(X.F, X.F.length - 0.1, 2.62, 0.16, '8', '#2b2d2f', 0.03), ...dustbin(K, 58.6, -5.95), ...dustbin(K, 52.9, -5.95, '#3f6b3a'), ...dustbin(K, 51.6, -5.95), ...dustbin(K, 50.9, -5.95),
  ];
};
const hall = (): RoofPart[] => {
  const { near, mid, far } = canted(K, G.hall, 0.07), S = F(4), T = F(5), l = near.F.length, m = far.F.length, white: Coat = { colour: WHITE, kind: 'siding', line: '#a9aaa8' }, e = (d: number, y: number): P3[] => [[60.0 - d, W, y], [61.1 - d * 0.6, -4.95 + d, y], [65.5 + d * 0.6, -4.95 + d, y], [66.5 + d, W, y]];
  K.sash(mid, 61.45, 62.1, 1.45, 2.35, { rail: 0, frame: WHITE, sill: false }); K.sash(mid, 62.6, 63.6, 1.35, 2.5, { frame: WHITE, sill: WHITE }); K.sash(mid, 64.4, 65.2, 1.35, 2.5, { frame: WHITE, sill: WHITE });
  return [
    K.course([...G.hall], 0, 2.95, 0.06, white.colour, white.kind, white.line), K.hull('#2e2f30', ...e(0.18, 2.98), ...e(0.2, 3.12)), K.hull('#8b8e8e', ...e(0.1, 3.1), [60.4, W - 0.02, 3.35], [66.1, W - 0.02, 3.35]), ...K.door(near, l - 1.12, l - 0.25, 0.42, 2.7, { frame: WHITE, leaf: '#b5b6b3', panes: [[0.1, 0.1, 0.9, 0.52], [0.1, 0.57, 0.9, 0.95]], knob: 'r' }), ...K.door(far, 0.25, 1.12, 0.42, 2.7, { frame: WHITE, leaf: '#b5b6b3', panes: [[0.1, 0.35, 0.9, 0.95]], knob: 'l' }),
    ...houseNumber(mid.F, 0.3, 2.45, 0.17, '10', IRON, 0.03), ...houseNumber(mid.F, mid.F.length - 0.22, 2.3, 0.17, '12', IRON, 0.03), ...framed(S, 59.35, 60.35, 1.5, 3.05, '#a8a79f', { d: 0.05, sill: '#8a4a34' }), ...framed(T, 65.75, 66.2, 1.6, 3.15, WHITE), ...framed(T, 66.62, 67.04, 1.6, 3.15, WHITE), K.on(S, 59.2, 60.0, 0.1, 0.6, 0.03, '#6b3d2e'),
    ...([[60.05, 61.0], [65.6, 66.55]] as const).flatMap(([p, q]) => [slab(p - 0.15, -6.2, q + 0.15, -4.4, 0, 0.03, '#8f8c84'), slab(p, -6.2, q, -4.75, 0, 0.21, STONE), slab(p + 0.1, -6.2, q - 0.1, -5.1, 0.2, 0.42, STONE)]), ...K.pipe(S, 59.05, 0.2, 4.0, '#8b8f8e'), ...shutBin(K, 59.15, W + 0.1),
  ];
};
const brown = (): RoofPart[] => {
  const S = F(6), T = F(7), R = G.room16, f = R.base, b = R.b, X = K.lift(K.front(71.05, R.a1, b), 0.03), wall: Coat = { colour: WHITE, kind: 'siding', line: '#a9aaa8' }, post = (a: number): RoofPart => slab(a - 0.05, b - 0.1, a + 0.05, b, f, 2.75, WHITE);
  K.sash(X, 71.42, 72.2, 1.65, 2.6, { rail: 0, sill: WHITE });
  return [
    ...framed(S, 68.0, 69.5, 1.5, 3.2, BROWN, { rail: 0, lights: 2 }), K.on(S, 68.3, 69.2, 0.1, 0.45, 0.03, '#2b2422'), ...framed(T, 74.4, 74.95, 1.45, 3.1, WHITE), ...K.door(T, 70.0, 70.8, f, 2.85, { frame: WHITE, leaf: '#8a8d8a', panes: [[0.12, 0.4, 0.88, 0.95]], knob: 'r' }), slab(R.a0, W, R.a1, b, 0, f, CONCRETE), slab(R.a0 - 0.05, W, 71.1, b + 0.04, f, f + 0.08, '#6b4a40'),
    slab(71.05, W, R.a1, b, f, 2.8, WHITE), K.course([[71.05, W], [71.05, b], [R.a1, b], [R.a1, W]], f, 2.8, 0.02, wall.colour, wall.kind, wall.line), K.hull('#3f4143', [70.95, W, 3.3], [72.65, W, 3.3], [70.95, b + 0.15, 2.8], [72.65, b + 0.15, 2.8], [70.95, W, 2.78], [72.65, W, 2.78]), slab(70.98, b + 0.02, 72.62, b + 0.14, 2.62, 2.8, CREAM),
    post(69.75), post(70.42), post(71.0), slab(69.7, b - 0.08, 71.05, b - 0.02, 1.62, 1.7, WHITE), slab(69.7, b - 0.08, 71.05, b - 0.02, f + 0.05, 1.62, '#6b3a2c'), slab(69.7, b - 0.1, 71.05, b, 2.68, 2.8, WHITE), slab(69.74, b - 0.05, 71.0, b - 0.04, 1.7, 2.68, '#3b3f41'), slab(69.68, W, 69.76, b, f, 1.62, '#6b3a2c'),
    ...h.awning(69.6, 71.1, W, b + 0.12, 2.92, 3.42, { sheet: '#c9c9c4', rib: '#8a3f34', hem: 0.28 }), ...nearOnly(range(4).map((i) => K.hull('#8a3f34', ...[69.72 + i * 0.38, 69.9 + i * 0.38].flatMap((a): P3[] => [[a, W, 3.48], [a, b + 0.13, 2.985], [a, W, 3.44], [a, b + 0.16, 2.6]])))), ...K.flight(69.72, 70.95, b, f, 5, 0.22, CONCRETE), slab(69.72, b + 0.86, 70.95, b + 1.12, 0, 0.03, '#8f8c84'), ...K.pipe(S, 67.35, 0.2, 4.1, '#4a322a'), ...dustbin(K, 66.9, -5.9, '#2f3c4c'), ...dustbin(K, 73.4, -5.7), ...dustbin(K, 74.1, -5.7),
  ];
};
const bricks = (): RoofPart[] => {
  const B = G.brick, S = K.lift(K.front(75.9, B.a1, B.wall), 0.03), R = G.room18, X = K.lift(K.front(R.a0, R.a1, R.b), 0.07), N = K.lift(K.east(R.a1, -7.2, R.b), 0.07), f = 0.95, coat: Coat = { colour: GREY, kind: 'panel', line: '#4a4f54' }, porch = [81.85, 85.55] as const, low = 0.34, deep = -6.25;
  K.sash(X, 76.25, 78.55, 2.1, 2.95, { rail: 0, lights: 3, sill: WHITE }); K.sash(N, -5.45, -5.0, 1.8, 2.85, { sill: false });
  for (const a of [76.35, 79.15, 80.75, 83.55, 85.2, 88.0]) K.sash(S, a - 0.42, a + 0.42, 5.35, 6.8); for (const a of [79.45, 81.2, 86.5, 88.2]) K.sash(S, a - 0.42, a + 0.42, 1.85, 3.3);
  return [
    ...[76.35, 79.15, 80.75, 83.55, 85.2, 88.0].map((a) => on(S, a - 0.55, a + 0.55, 6.86, 7.06, 0.03, '#5d3f32')), slab(75.85, B.wall - 0.1, B.a1 + 0.05, B.wall + 0.3, 8.2, 8.42, '#6a4a3a'), slab(75.85, B.wall - 0.1, B.a1 + 0.05, B.wall + 0.36, 8.42, 8.52, '#8c6a52'), slab(75.85, B.wall - 0.02, B.a1 + 0.05, B.wall + 0.1, 7.75, 7.9, '#6a4a3a'), ...nearOnly(range(26).map((i) => slab(76.05 + i * 0.52, B.wall, 76.15 + i * 0.52, B.wall + 0.24, 7.95, 8.2, '#5d3f32'))),
    h.round([[R.a0, B.wall], [R.a0, R.b], [R.a1, R.b], [R.a1, B.wall]], 0, 3.15, coat, 0.06), h.round([[R.a0, R.b], [R.a1, R.b]], 1.2, 1.26, { colour: '#474c51', kind: 'none', line: '#474c51' }, 0.1), on(X, 76.18, 78.62, 2.03, 3.02, 0.02, WHITE), K.hull('#5a4338', [R.a0 - 0.2, R.b + 0.25, 3.2], [R.a1 + 0.25, R.b + 0.25, 3.2], [R.a1 + 0.25, B.wall, 3.2], [R.a0 - 0.2, B.wall, 3.2], [R.a0 + 0.2, B.wall, 4.2], [R.a1 - 0.9, B.wall, 4.2]), slab(R.a0 - 0.22, B.wall, R.a1 + 0.27, R.b + 0.27, 3.08, 3.22, '#3b3f43'),
    ...K.door(N, -6.65, -5.75, f, 2.95, { frame: WHITE, leaf: '#b9bab7', panes: [[0.12, 0.08, 0.48, 0.95], [0.54, 0.08, 0.88, 0.95]], knob: 'l' }), slab(R.a1, B.wall, 80.0, -5.8, 0, f, CONCRETE), ...K.flight(78.95, 80.0, -5.8, f, 5, 0.24, CONCRETE), h.foot(78.95, 80.0, -4.84), ...h.rail([[78.98, -5.85, f], [78.98, -4.75, 0.15]], 0.88, IRON), ...h.rail([[80.0, -7.1, f], [80.0, -5.85, f], [80.0, -4.75, 0.15]], 0.88, IRON), ...K.pipe(S, 80.35, 0.2, 7.6, '#8b8f8e'),
    slab(porch[0], B.wall, porch[1], deep, 0, low, CONCRETE), ...h.awning(porch[0] - 0.1, porch[1] + 0.1, B.wall, deep + 0.1, 2.95, 3.3, { sheet: '#6b6660', rib: '#565049', hem: 0.18, posts: [porch[0] + 0.1, porch[1] - 0.1], floor: low, post: IRON }),
    slab(porch[0] + 0.3, deep, porch[1] - 0.3, deep + 0.28, 0, low / 2, CONCRETE), ...K.door(S, 82.45, 83.3, low, 2.75, { frame: '#8d8b84', leaf: '#4b3a33', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'l' }), ...K.door(S, 84.1, 84.95, low, 2.75, { frame: '#8d8b84', leaf: '#4b3a33', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'r' }),
  ];
};
const back = (): RoofPart[] => {
  const white: Coat = { colour: '#bdbdb8', kind: 'siding', line: '#a3a39f' }, wing = (a0: number, a1: number, b: number, top: number, c?: Coat): RoofPart[] => { const S = K.lift(K.back(a0, a1, b), c ? 0.09 : 0.03); h.rows(S, [a0 + 1.1, a1 - 1.1], top > 4 ? [1.2, 3.6] : [1.2], 0.42, 1.25); return [...deck(K, a0, b, a1, -14.9, top, '#4f5256', '#6b6d6e'), ...(c ? [h.round([[a1, -15.1], [a1, b], [a0, b], [a0, -15.1]], 0, top - 0.05, c)] : [])]; };
  const N = K.lift(K.east(G.brick.a1, G.brick.back, G.brick.wall), 0.03), B = K.lift(K.back(75.9, G.brick.a1, G.brick.back), 0.03); h.rows(N, [-9.2, -12.3], [1.9, 5.35]); h.rows(B, [81.2, 88.9], [5.7], 0.3);
  return [
    h.round([[P[8]!, G.back], [41.9, G.back], [41.9, -7.6]], 0, 6.9, { colour: '#b7b4a8', kind: 'siding', line: '#9c998e' }, 0.05), h.round([[75.9, -7.5], [75.9, G.brick.back]], 6.9, 8.45, { colour: BRICK, kind: 'brick', line: MORTAR }, 0.03), ...deck(K, 41.9, G.back, 46.6, -7.9, 6.95, '#8f9290', '#6b6d6e'), ...deck(K, 46.6, G.back, 50.6, -7.9, 6.95, '#a3a39d', '#6b6d6e'), ...deck(K, 50.6, G.back, 75.9, -7.9, 6.95, '#4f5256', '#6b6d6e'), ...deck(K, 75.9, G.brick.back, G.brick.a1, G.brick.wall, 8.5, '#4a4d52', '#6b4a3a'),
    ...wing(42.85, 48.85, -19.0, 5.4, white), ...wing(51.3, 57.2, -18.9, 5.4, white), ...wing(59.55, 66.7, -19.6, 5.4, white), ...wing(66.75, 70.8, -25.7, 3.0), ...wing(70.7, 74.2, -19.1, 5.4, white), ...wing(75.1, 80.1, -18.7, 5.6), ...wing(82.2, 88.4, -18.7, 5.6),
    ...[53.2, 61.6, 69.6, 78.2, 84.0].map((a) => slab(a - 0.45, -11.6, a + 0.45, -10.7, a > 76 ? 8.5 : 6.95, a > 76 ? 8.82 : 7.27, '#74787a')), ...K.stack(50.6, -10.2, 0.5, 0.8, 6.9, 8.2, BRICK, MORTAR, '#4f372c', 1), ...K.stack(67.2, -10.2, 0.5, 0.8, 6.9, 8.2, BRICK, MORTAR, '#4f372c', 1), ...K.stack(80.4, -10.8, 0.5, 0.9, 8.4, 9.6, BRICK, MORTAR, '#4f372c', 2),
  ];
};

export default {
  osm: NO_2.osm, name: '2 to 22 Glasgow Street', style: 'blank', wall: BRICK, roof: '#4f5256', trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [[46.1, W, 0.75], [47.1, W, 0.75], [54.3, W, 0.75], [70.4, W, 0.8], [82.88, G.brick.wall, 0.85], [84.52, G.brick.wall, 0.85]].map(([a, b, width]) => ({ wall: K.ab(a!, b!), width: width!, height: 2.2, shape: 'rect' as const })),
  roofParts: [...faces.flatMap((f) => f.parts), ...top(), ...planks(), ...boxed(), ...hall(), ...brown(), ...bricks(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
