import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, IRON, nearOnly, range, shrub, type Face } from './kit/baldwin-north-pieces.ts';
import { mansardKit } from './kit/cecil-mansards.ts';
import { M28 as H, NO_28, WING_28 as R } from './kit/cecil-mansards-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8f4f3c', SEAM = '#7d4636', BUFF = '#ab967b', STONE = '#9d978a', CREAM = '#c9c3b2', WHITE = '#cfcdc6', GREEN = '#3c4f38', LINE = '#2f3f2c', STEP = '#a09b92', PLANT = '#8c5038';
const T = mansardKit(NO_28, H, { brick: BRICK, mortar: SEAM, buff: BUFF, stone: STONE, frame: WHITE, tiles: GREEN, line: LINE, trim: CREAM, crown: CREAM, gutter: CREAM, soffit: '#b9b8b4', bracket: '#4a3d32', flat: '#6f706d', dormer: WHITE }), { K, N, slab, hull } = T, c = H.c, F0 = 0.42;

const leaf = (k: 1 | -1) => (F: Face, s0: number, s1: number): RoofPart[] => {
  const w = s1 - s0, side = 0.24, d0 = k > 0 ? s0 : s0 + side + 0.05, d1 = k > 0 ? s1 - side - 0.05 : s1, l0 = k > 0 ? s1 - side : s0, m = (d0 + d1) / 2;
  return [
    bar(F, d0, d1, F0 + 0.02, 2.44, 0.07, '#c4bfb0'), bar(F, l0, l0 + side, F0 + 0.3, 2.4, 0.06, GLASS),
    ...nearOnly([...[-1, 1].flatMap((j) => [[1.42, 1.86], [1.92, 2.3]].map(([u, v]) => bar(F, m + j * (w * 0.24) - 0.055, m + j * (w * 0.24) + 0.055, u!, v!, 0.08, GLASS))), ...[[2.0, 2.28], [1.6, 1.92], [1.2, 1.5]].map(([u, v]) => bar(F, m - 0.12, m + 0.12, u!, v!, 0.085, '#d3cfc3')), ...[-1, 1].map((j) => bar(F, m + j * 0.22 - 0.14, m + j * 0.22 + 0.14, 0.55, 1.1, 0.085, '#d3cfc3')), bar(F, m - k * (w * 0.32) - 0.03, m - k * (w * 0.32) + 0.03, 1.12, 1.4, 0.13, '#5b5a57')]),
  ];
};
const front = (): RoofPart[] => {
  const F = N.F, s = N.s(c);
  return [
    ...T.walls({ panels: false }), ...T.roof(), ...T.gable(), ...T.portal(c - 1.17, { frame: CREAM, leaf: leaf(1) }), ...T.portal(c + 1.17, { frame: CREAM, leaf: leaf(-1) }), ...T.chimneys([-1, 1], [-29.2, -33.75]), ...T.sideLights(1, [-31.5, -34.95]), ...T.sideLights(-1, [-31.5, -34.95]), ...T.dormer(K.lift(T.E, -0.2), -31.0, 8.2, 9.78, 1.4), ...T.dormer(K.lift(T.W, -0.2), -31.0, 8.2, 9.78, 1.4),
    ...nearOnly([bar(F, s - 0.12, s + 0.12, 1.7, 2.16, 0.05, '#8d7f62'), ...[1.8, 1.93, 2.06].flatMap((y) => [-0.045, 0.045].map((d) => bar(F, s + d - 0.03, s + d + 0.03, y - 0.04, y + 0.04, 0.065, '#6c5f48'))), bar(F, s - 2.05, s - 1.88, 1.5, 1.62, 0.04, '#c9c7c0')]), ...[-1, 1].flatMap((k) => { const a = c + k * 2.12; return [hull('#d9d8d2', ...range(6).flatMap((i): [number, number, number][] => { const t = i * 1.047; return [[a + 0.13 * Math.cos(t), H.w + 0.22 + 0.13 * Math.sin(t), 2.2], [a + 0.07 * Math.cos(t), H.w + 0.22 + 0.07 * Math.sin(t), 2.32], [a + 0.07 * Math.cos(t), H.w + 0.22 + 0.07 * Math.sin(t), 2.08]]; })), ...nearOnly([slab(a - 0.03, H.w, a + 0.03, H.w + 0.12, 2.16, 2.24, '#55504a')])]; }),
  ];
};
const steps = (): RoofPart[] => {
  const [p, q] = [R.steps.a0, R.steps.a1], post = (a: number, b: number, h: number): RoofPart => hull(PLANT, ...([[0.24, 0], [0.24, h]] as const).flatMap(([r, y]) => range(6).map((i): [number, number, number] => [a + r * Math.cos(i * 1.047), b + r * Math.sin(i * 1.047), y])));
  return [
    slab(p, H.w, q, -23.6, 0, F0, STEP), slab(p, H.w, q + 0.5, -23.15, 0, F0 - 0.14, STEP), slab(p, H.w, q + 0.9, -22.7, 0, F0 - 0.28, STEP), ...nearOnly([[-23.6, F0], [-23.15, F0 - 0.14], [-22.7, F0 - 0.28]].map(([b, y], i) => slab(p, b! - 0.04, q + [0, 0.5, 0.9][i]!, b! + 0.012, y! - 0.05, y! + 0.004, '#8b867d'))),
    ...[c - 2.3, c, c + 2.3].flatMap((a) => K.fence([[a, -24.3, F0], [a, -23.4, F0], [a, -22.6, 0.1]], 0.92, '#6b655c', { pitch: 1.2 })), K.paving(-115.0, -22.6, -112.0, -17.0, '#a29d94'), ...[[-116.2, -20.6, 0.7], [-111.0, -20.6, 0.62]].map(([a, b, h]) => post(a!, b!, h!)),
    slab(-107.9, -24.5, -106.1, -22.3, 0, 0.75, '#9b968c'), ...[[-119.9, -115.5], [-111.5, -106.3]].flatMap(([a, b]) => [slab(a!, -18.4, b!, -17.4, 0, 0.13, '#46553a'), ...K.fence([[a!, -17.6, 0.1], [b!, -17.6, 0.1]], 0.95, IRON, { pitch: 0.15 })]), ...[-118.6, -116.6, -110.2, -107.6].flatMap((a, i) => shrub(K, a, -18.1, 0.38, 0.6 + (i % 2) * 0.2, 280 + i)),
    ...[[-118.2, '#3a3d40'], [-117.2, '#2f4663']].flatMap(([a, col]) => [slab(+a! - 0.36, -23.7, +a! + 0.36, -23.0, 0.08, 0.98, col as string), ...nearOnly([slab(+a! - 0.39, -23.74, +a! + 0.39, -22.96, 0.98, 1.06, col as string)])]),
  ];
};
const behind = (): RoofPart[] => {
  const B = K.lift(K.back(R.a0, R.a1, R.b), 0.02), M = K.lift(K.back(R.n0, R.n1, R.notch), 0.02), E = K.lift(K.east(R.a1, R.b, H.back), 0.02), S = K.lift(K.front(H.a1, R.a1, H.back + 0.1), 0.02), W = K.lift(K.west(R.a0, R.b, H.back), 0.02), st = R.store, red = '#7c3a30';
  for (const [y0, y1] of [[1.3, 3.0], [4.6, 6.4]] as const) { K.sash(E, -36.75, -37.6, y0, y1); K.sash(E, -39.7, -40.7, y0, y1); K.sash(S, -106.2, -105.3, y0, y1); K.sash(W, -37.6, -36.7, y0, y1); K.sash(W, -40.8, -39.8, y0, y1); K.sash(B, -106.7, -107.45, y0 + 0.1, y1 + 0.15); }
  K.sash(M, -110.9, -111.6, 4.6, 6.1); for (const [p, q] of [[-117.15, -118.0], [-120.2, -121.0]] as const) K.sash(B, p, q, 4.6, 6.4); K.sash(B, -119.7, -120.5, 1.3, 3.0);
  const white = { frame: WHITE, leaf: '#bdbbb4' }, y = R.top, U = st.top + 0.12;
  return [
    ...nearOnly([...[-37.18, -40.2].flatMap((b) => [1.3, 4.6].map((v) => K.on(E, b - 0.55, b + 0.55, v + 1.8, v + 2.0, 0.03, BUFF))), ...[4.6, 1.3].map((v) => K.on(B, -107.6, -106.55, v + 1.98, v + 2.18, 0.03, BUFF))]), ...K.door(M, -109.95, -110.6, U + 0.02, 6.05, white), ...K.door(B, -117.05, -118.0, 0.1, 2.3, white),
    ...deck(K, R.a0, R.b, R.n0, H.back, y, '#77756f', CREAM, 0.12), ...deck(K, R.n0, R.notch, R.n1, H.back, y, '#77756f', CREAM, 0.12), ...deck(K, R.n1, R.b, R.a1, H.back, y, '#77756f', CREAM, 0.12), ...deck(K, st.a0, st.b, st.a1, R.notch, st.top, '#6d6b67', '#8d887d', 0.12), K.course([[st.a1, R.notch], [st.a1, st.b], [st.a0, st.b], [st.a0, R.notch]], 1.6, st.top - 0.1, 0.02, '#8f8a80', 'stucco'),
    ...K.fence([[R.a1 - 0.3, H.back - 0.2, y], [R.a1 - 0.3, R.b + 0.3, y], [-112.0, R.b + 0.95, y]], 1.0, IRON, { pitch: 0.16 }), ...K.fence([[-113.0, R.b + 0.95, y], [R.a0 + 0.3, R.b + 0.3, y], [R.a0 + 0.3, H.back - 0.2, y]], 1.05, '#7d6d58', { pitch: 0.16, width: 0.05, thick: 0.04 }),
    slab(-119.8, H.back - 0.1, -107.4, H.back + 0.02, y, 11.0, '#8d8a83'), slab(-119.8, H.back - 0.14, -107.4, H.back - 0.02, 10.95, 11.2, CREAM), ...K.door(K.lift(K.back(-119.8, -107.4, H.back - 0.1), 0.02), -110.4, -111.3, y + 0.05, y + 2.15, white),
    slab(-112.1, -43.3, -109.9, R.notch, U - 0.12, U, '#3a3633'), ...K.fence([[-109.95, R.notch - 0.05, U], [-109.95, -43.25, U], [-112.0, -43.25, U]], 1.0, red, { pitch: 0.13 }), ...[-110.05, -111.9].map((a) => slab(a - 0.05, -43.25, a + 0.05, -43.15, 0, U - 0.1, '#2d2b2a')),
    ...([-42.35, -43.05] as const).map((b) => hull('#3a3633', [-112.4, b, U - 0.02], [-112.4, b, U + 0.2], [-115.4, b, y - 0.1], [-115.4, b, y + 0.12], [-112.4, b - 0.05, U - 0.02], [-115.4, b - 0.05, y - 0.1])), ...nearOnly(range(15).map((i) => slab(-112.65 - i * 0.19, -43.05, -112.45 - i * 0.19, -42.35, U + 0.12 + i * 0.245, U + 0.15 + i * 0.245, '#3a3633'))),
  ];
};
export default {
  osm: NO_28.osm, name: '28 Cecil Street', style: 'blank', wall: BRICK, roof: '#6f706d', trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [-1.17, 1.17].map((d) => ({ wall: K.ab(c + d, H.w), width: 1.1, height: 2.4, shape: 'rect' as const })), roofParts: [...front(), ...steps(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
