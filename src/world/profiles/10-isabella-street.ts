import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, houseKit, letters, nearOnly, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { portal } from './kit/holy-trinity-pieces.ts';
import { bush, hoodedDormer, lit, patches, plant, rowlock, spot } from './kit/yonge-isabella-pieces.ts';
import { BAYS_10, N10 as H, NO_10 } from './kit/yonge-isabella-plan.ts';

const BRICK = '#8a4a35', SEAM = '#73392a', BUFF = '#aa966c', STONE = '#9a9080', SLATE = '#3b3c41', LINE = '#28292d', WHITE = '#c2c2bd', BLACK = '#222325', IRON = '#232527', SHINGLE = '#575049', SHINGLELINE = '#3f3a35', GREEN = '#3e5a4b', GREENLINE = '#2f463a', FRAME = '#5a4738', DECK = '#7a4f43', LAMP = '#2f4238';
const K = houseKit(NO_10, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }), { slab, hull } = K, N = K.front(H.a0, H.a1, H.front), W = K.west(H.a0, H.back, H.front), E = K.east(H.a1, H.back, H.front), B = K.back(H.a0, H.a1, H.back), F = N.F, L = F.length;

const arched = (S: Side, s: number, y0: number, w: number, y1: number, o: { deep?: number; n?: number; blocks?: boolean; frame?: string } = {}): RoofPart[] => {
  const rise = w * 0.32, deep = o.deep ?? 0.32;
  return [...lit(S.F, s, y0, w, y1, rise, o.frame ?? '#a9a79e', { k: 6 }), ...rowlock(S.F, s, w, y1 - rise, rise, deep, BUFF, { n: o.n ?? 11, other: BRICK }), ...rowlock(S.F, s, w + deep * 2, y1 - rise, rise + deep, 0.07, BUFF, { n: 8 }), ...(o.blocks === false ? [] : patches(S.F, [-1, 1].map((k) => [s + k * (w / 2 + 0.17) - 0.15, s + k * (w / 2 + 0.17) + 0.15, y1 - rise - 0.22, y1 - rise - 0.02] as const), BUFF, 0.02)), ...nearOnly([bar(S.F, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.14, y0, 0.12, STONE)])];
};
const bays = (): RoofPart[] => BAYS_10.flatMap((q): RoofPart[] => {
  const c = (q[0][0] + q[3][0]) / 2, y = H.bay.top, out = 0.28, eave: P3[] = [[q[0][0] - 0.3, H.front, y], [q[1][0] - 0.16, q[1][1] + out, y], [q[2][0] + 0.16, q[2][1] + out, y], [q[3][0] + 0.3, H.front, y]], head: P3[] = [[c - 0.95, H.front, y + 0.86], [c + 0.95, H.front, y + 0.86]];
  return [
    ...range(3).flatMap((i) => { const S = K.side(q[i]!, q[i + 1]!), m = S.F.length / 2, w = i === 1 ? 0.92 : 0.56; return arched(S, m, 1.62, w, 3.55, { deep: 0.24, n: i === 1 ? 11 : 9, blocks: i === 1 }); }),
    K.course(q, 0, 0.5, 0.06, STONE, 'rough-stone'), K.course(q, 1.24, 1.34, 0.03, BUFF), K.course(q, 3.8, H.bay.top, 0.04, BUFF),
    hull(SHINGLE, ...eave, ...head), K.slates([[eave[1]!, eave[2]!, head[1]!, head[0]!], [eave[0]!, eave[1]!, head[0]!], [eave[2]!, eave[3]!, head[1]!]], 0.16, SHINGLELINE), hull(BLACK, ...eave.flatMap(([a, b, v]): P3[] => [[a, b, v - 0.14], [a, b, v + 0.02]])), ...nearOnly([hull(BLACK, [c - 1.0, H.front, y + 0.8], [c + 1.0, H.front, y + 0.8], [c - 1.0, H.front + 0.08, y + 0.8], [c + 1.0, H.front + 0.08, y + 0.8], [c - 1.0, H.front, y + 0.92], [c + 1.0, H.front, y + 0.92])]),
  ];
});
const wall = (): RoofPart[] => {
  const band = (y0: number, y1: number, t = 0.02): RoofPart => bar(F, 0, L, y0, y1, t, BUFF, 0), at = [1.75, 3.2, 5.5, 7.4, 9.7, 11.15];
  return [
    ...at.flatMap((s) => arched(N, s, 5.15, 0.84, 6.95)), K.course([[H.a0, H.front], [H.a1, H.front]], 0, 0.5, 0.06, STONE, 'rough-stone'), band(5.0, 5.08), ...range(at.length + 1).map((i) => { const p = i ? at[i - 1]! + 0.76 : 0, q = i < at.length ? at[i]! - 0.76 : L; return q - p > 0.1 ? bar(F, p, q, 6.46, 6.66, 0.02, BUFF, 0) : bar(F, p - 0.03, p + 0.03, 6.46, 6.66, 0.02, BUFF, 0); }),
    band(7.32, 7.42, 0.03), band(7.78, H.eave - 0.02, 0.05), ...nearOnly(range(33).flatMap((i) => { const s = 0.25 + (i * (L - 0.5)) / 32; return [bar(F, s - 0.09, s + 0.09, 7.6, 7.8, 0.07, BUFF), bar(F, s - 0.045, s + 0.045, 7.48, 7.6, 0.05, BUFF)]; })), ...[0, L - 0.3].map((s) => ({ type: 'wallCourse' as const, path: [F.at(s, 0.03), F.at(s + 0.3, 0.03)], y: 4.4, height: 2.9, depth: 0.05, surface: 'brick' as const, mortar: '#8f7d59', colour: BUFF })),
    bar(F, 4.55, 8.35, 4.3, 4.86, 0.1, '#6f6248'), ...patches(F, [[4.62, 8.28, 4.37, 4.79]], '#b3a681', 0.11), ...letters(F, 6.45, 4.45, 0.26, 'THE CROOKED CROWN', '#4d3a24', 0.12, 3.3, 0.18), ...bracketSign(), bar(F, L - 0.3, L - 0.2, 0.3, H.eave - 0.1, 0.12, '#b6ab8d', 0.02), ...patches(F, [[4.15, 4.5, 2.1, 2.6], [8.45, 8.85, 2.1, 2.7]], '#2c2b2a', 0.03), ...patches(F, [[4.2, 4.45, 2.17, 2.52], [8.52, 8.78, 2.2, 2.6]], '#8f8566', 0.036),
  ];
};
function bracketSign(): RoofPart[] {
  const s = 8.75, y = 3.98, face = (t0: number, t1: number, r: number, c: string): RoofPart => ({ type: 'crystal', colour: c, corners: [s + t0, s + t1].flatMap((u) => disc(1.35, y, r, 10).map(([t, v]) => F.at3(u, t, v))) });
  return [face(-0.06, 0.06, 0.32, '#2c4034'), face(-0.075, 0.075, 0.24, '#a58f4f'), bar(F, s - 0.02, s + 0.02, y + 0.34, y + 0.39, 1.6, IRON)];
}
const roof = (): RoofPart[] => {
  const { attic: A } = H, p = H.a0 + 0.28, q = H.a1 - 0.28, south: P3[] = [[p, H.front + 0.12, H.eave + 0.16], [q, H.front + 0.12, H.eave + 0.16], [q, A.b1, A.top], [p, A.b1, A.top]], north: P3[] = [[p, H.back - 0.12, H.eave + 0.16], [q, H.back - 0.12, H.eave + 0.16], [q, A.b0, A.top], [p, A.b0, A.top]], set = { case: WHITE, frame: '#a9a9a4', roof: '#a2a29d' };
  return [
    hull(SLATE, ...south, [p, A.b1 - 0.2, H.eave], [q, A.b1 - 0.2, H.eave], [p, H.front, H.eave], [q, H.front, H.eave]), hull(SLATE, ...north, [p, A.b0 + 0.2, H.eave], [q, A.b0 + 0.2, H.eave], [p, H.back, H.eave], [q, H.back, H.eave]), K.slates([south, north], 0.2, LINE, { width: 0.03 }),
    slab(H.a0 - 0.12, H.front - 0.05, H.a1 + 0.12, H.front + 0.42, H.eave - 0.02, H.eave + 0.24, BLACK), slab(H.a0 - 0.05, H.back - 0.35, H.a1 + 0.05, H.back + 0.05, H.eave - 0.02, H.eave + 0.2, GREENLINE), slab(p, A.b1 - 0.06, q, A.b1 + 0.16, A.top - 0.1, A.top + 0.12, '#97a09c'), slab(p, A.b0 - 0.14, q, A.b0 + 0.06, A.top - 0.1, A.top + 0.12, BLACK), slab(p, A.b0, q, A.b1, A.top, A.top + 0.07, '#9ba096'),
    ...[2.5, 5.4, 7.5, 10.4].flatMap((s) => hoodedDormer(K.lift(N, -0.12), H.a0 + s, H.eave + 0.26, 1.12, 10.35, 1.0, set)), ...[32.2, 38.6].flatMap((a) => hoodedDormer(K.lift(B, -0.12), a, H.eave + 0.24, 1.0, 10.1, 1.0, set)),
    ...([[H.a0, p], [q, H.a1]] as const).flatMap(([l, r]) => { const line: Pt[] = [[H.front + 0.08, H.eave], [H.front + 0.08, H.eave + 0.42], [A.b1 + 0.1, A.top + 0.32], [A.b0 - 0.1, A.top + 0.32], [H.back - 0.08, H.eave + 0.42], [H.back - 0.08, H.eave]]; return [
      hull(BRICK, ...line.flatMap(([b, y]): P3[] => [[l, b, y], [r, b, y]])), ...line.slice(1, 5).slice(1).map(([b, y], i) => { const [c, z] = line[i + 1]!; return hull('#6a6660', ...[l - 0.04, r + 0.04].flatMap((a): P3[] => [[a, b, y], [a, c, z], [a, b, y + 0.09], [a, c, z + 0.09]])); }),
    ]; }),
    ...[0.1, L - 0.1].map((s) => bar(F, s - 0.12, s + 0.12, H.eave - 0.75, H.eave, 0.4, BLACK)), ...([[H.a1 - 0.62, H.a1 + 0.04, -1.2, 12.9], [H.a0 - 0.04, H.a0 + 0.6, -1.6, 12.5]] as const).flatMap(([l, r, b, y]) => [K.block4(l, b - 0.45, r, b + 0.45, A.top - 0.2, y, BRICK, 'brick', SEAM), slab(l - 0.05, b - 0.5, r + 0.05, b + 0.5, y, y + 0.14, STONE), ...nearOnly([-0.2, 0.2].map((d) => slab((l + r) / 2 - 0.12, b + d - 0.12, (l + r) / 2 + 0.12, b + d + 0.12, y + 0.14, y + 0.5, '#8c5a42')))]), ...plant(K, 37.2, -2.4, 1.2, 1.0, A.top + 0.06, 0.7),
  ];
};
const porch = (): RoofPart[] => {
  const P = H.porch, T = H.steps, up = P.floor / T.n, f = P.floor, oak = (s: number): RoofPart[] => [...portal(F, s, 1.22, f, f + 1.98, f + 1.98 + 0.1), ...rowlock(F, s, 1.22, f + 2.08, 0.61, 0.34, BUFF, { n: 13, other: BRICK }), ...rowlock(F, s, 1.94, f + 2.08, 0.97, 0.07, BUFF, { n: 9 })];
  const post = (a: number, b: number): RoofPart[] => [slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, 0, 2.55, LAMP), slab(a - 0.12, b - 0.12, a + 0.12, b + 0.12, 0, 0.35, LAMP), hull('#a5aa9c', ...[[2.62, 0.1], [3.02, 0.19]].flatMap(([y, r]) => range(6).map((i): P3 => [a + r! * Math.cos(i * 1.047), b + r! * Math.sin(i * 1.047), y!]))), hull(LAMP, ...range(6).map((i): P3 => [a + 0.24 * Math.cos(i * 1.047), b + 0.24 * Math.sin(i * 1.047), 3.02]), [a, b, 3.32]), slab(a - 0.1, b - 0.1, a + 0.1, b + 0.1, 2.52, 2.62, LAMP)];
  const { fence: v } = H, l = H.a0 + 0.35, r = H.a1 - 0.35, gate = [T.a0 - 0.15, T.a1 + 0.15] as const, low = (path: readonly P3[]): RoofPart[] => [...K.fence(path, 0.85, IRON, { pitch: 0.14, width: 0.03 }), ...path.slice(1).map((q, i): RoofPart => { const p = path[i]!; return { type: 'scoreLines', faces: [[p, q], [q, p]].map(([m, n]) => [K.at3(m![0], m![1], 0.55), K.at3(n![0], n![1], 0.55), K.at3(n![0], n![1], 0.62), K.at3(m![0], m![1], 0.62)]), dir: 'courses', pitch: 5, start: 0.585, width: 0.06, out: 0.008, colour: IRON }; })];
  return [
    slab(P.a0, H.front, P.a1, P.b1, 0, f, DECK), ...range(T.n - 1).map((i) => slab(T.a0, P.b1 - 0.1, T.a1, P.b1 + T.tread * (i + 1), 0, f - up * (i + 1), i % 2 ? '#8d877c' : '#968f84')), ...nearOnly(range(T.n).map((i) => slab(T.a0 + 0.02, P.b1 + T.tread * i - 0.05, T.a1 - 0.02, P.b1 + T.tread * i + 0.012, f - up * i - 0.05, f - up * i + 0.004, '#6e6a62'))), ...nearOnly([slab(P.a0 - 0.04, P.b1 - 0.02, T.a0, P.b1 + 0.06, f - 0.14, f + 0.01, '#5f3d34')]),
    ...oak(5.5), ...oak(7.4), ...K.fence([[P.a0 + 0.05, H.front + 0.9, f], [P.a0 + 0.05, P.b1 - 0.05, f], [T.a0 - 0.05, P.b1 - 0.05, f]], 0.95, IRON, { pitch: 0.13 }), ...K.fence([[P.a1 - 0.03, H.front + 0.9, f], [P.a1 - 0.03, P.b1 - 0.05, f]], 0.95, IRON, { pitch: 0.13 }), ...[T.a0 - 0.02, T.a1 + 0.02].flatMap((a) => K.fence([[a, P.b1, f], [a, P.b1 + T.tread * (T.n - 1), up]], 0.95, IRON, { pitch: 0.13 })),
    slab(l, H.front + 0.1, r, v + 0.05, 0, 0.05, '#7d776d'), ...low([[l, H.front + 1.1, 0], [l, v, 0], [gate[0], v, 0]]), ...low([[gate[1], v, 0], [r, v, 0], [r, H.front + 1.1, 0]]), ...post(gate[0], v - 0.35), ...post(l + 0.5, v - 0.45), ...post(gate[1], v - 0.35),
    ...[30.3, 31.6, 32.9, 34.2, 39.2, 40.5].flatMap((a, i) => [
      hull(i % 2 ? '#6d5440' : '#5c4634', ...range(8).flatMap((k): P3[] => { const u = Math.cos(k * 0.785), w = Math.sin(k * 0.785); return [[a + 0.26 * u, v - 0.45 + 0.26 * w, 0.03], [a + 0.32 * u, v - 0.45 + 0.32 * w, 0.28], [a + 0.27 * u, v - 0.45 + 0.27 * w, 0.52]]; })), ...bush(K, a, v - 0.45, 0.36, 0.42, i + 3, i % 3 ? ['#6e5431', '#83693a', '#5f5636'] : ['#4a5a34', '#6f6338', '#5d6b3c'], 0.48),
    ]),
    ...([[31.4, 9.0], [33.9, 9.9], [39.7, 9.4]] as const).flatMap(([a, b]) => [slab(a - 0.38, b - 0.38, a + 0.38, b + 0.38, 0.72, 0.77, '#4e3c2e'), slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, 0.05, 0.72, IRON), ...[-0.72, 0.72].flatMap((d) => [slab(a + d - 0.2, b - 0.2, a + d + 0.2, b + 0.2, 0.42, 0.47, '#2f4a3c'), slab(a + d * 1.28 - 0.025, b - 0.2, a + d * 1.28 + 0.025, b + 0.2, 0.42, 0.9, '#2f4a3c'), ...nearOnly([-0.16, 0.16].flatMap((u) => [-0.16, 0.16].map((w) => slab(a + d + u - 0.02, b + w - 0.02, a + d + u + 0.02, b + w + 0.02, 0.05, 0.42, '#2f4a3c'))))])]),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.wing, S = H.shed, c = (R.a0 + R.a1) / 2, WB = K.back(R.a0, R.a1, R.b0), WE = K.lift(K.east(R.a1, R.b0, H.back), 0.03), WW = K.west(R.a0, R.b0, H.back), foot = R.eave + 0.04;
  K.sash(E, 1.2, 2.0, 5.2, 6.7); K.sash(W, -1.0, -0.2, 5.2, 6.7); K.sash(W, 2.4, 3.2, 1.6, 3.2); K.sash(WE, -7.6, -6.8, 3.9, 5.5, { frame: GREENLINE, sill: GREENLINE }); K.sash(WE, -11.2, -10.4, 3.9, 5.5, { frame: GREENLINE, sill: GREENLINE }); K.sash(WW, -10, -9.2, 3.9, 5.5); K.sash(WW, -7, -6.2, 1.2, 2.8); K.sash(WB, 37.6, 38.4, 4.2, 5.8, { frame: GREENLINE, sill: GREENLINE });
  const green = (path: readonly (readonly [number, number])[], y0: number, y1: number): RoofPart => K.course(path, y0, y1, 0.03, GREEN, 'painted-brick', GREENLINE);
  return [
    green([[R.a1, H.back], [R.a1, R.b0], [R.a0, R.b0], [R.a0, H.back]], 0, R.eave - 0.1), green([[H.a1, H.back], [R.a1, H.back]], 0, H.eave - 0.05), green([[R.a1, H.back], [R.a0, H.back]], R.eave, H.eave - 0.05), green([[R.a0, H.back], [H.a0, H.back]], 0, H.eave - 0.05),
    ...K.rows([R.a1, R.b0], [R.a0, R.b0], R.eave, R.ridge - 0.12, 9, (y) => { const h = ((R.a1 - R.a0) / 2) * (1 - (y - R.eave) / (R.ridge - R.eave)); return [c + Math.max(0.1, h), c - Math.max(0.1, h)]; }), hull(BRICK, [R.a0 + 0.1, R.b0 + 0.05, R.eave], [R.a1 - 0.1, R.b0 + 0.05, R.eave], [c, R.b0 + 0.05, R.ridge - 0.15], [R.a0 + 0.1, R.b0 + 0.3, R.eave], [R.a1 - 0.1, R.b0 + 0.3, R.eave], [c, R.b0 + 0.3, R.ridge - 0.15]), ...patches(WB.F, [[4.75, 5.45, 7.2, 7.65]], '#b0b2ad', 0.05),
    ...([[R.a0 - 0.25, c], [R.a1 + 0.25, c]] as const).flatMap(([e, m]) => K.slope([[e, R.b0 - 0.15, foot], [m, R.b0 - 0.15, R.ridge + 0.05], [m, H.back + 0.3, R.ridge + 0.05], [e, H.back + 0.3, foot]], '#4b4a4b', '#38383a', 0.14)), slab(R.a1 + 0.2, R.b0 - 0.15, R.a1 + 0.32, H.back, foot - 0.16, foot + 0.02, GREENLINE), slab(R.a0 - 0.32, R.b0 - 0.15, R.a0 - 0.2, H.back, foot - 0.16, foot + 0.02, GREENLINE),
    slab(33.0, R.b0 - 0.55, 33.6, R.b0 - 0.02, 2.6, 9.2, '#8f9493'), slab(32.7, R.b0 - 0.75, 33.9, R.b0 - 0.02, 5.9, 6.8, '#82878a'), K.course([[S.a1, S.b1], [S.a1, S.b0]], 0, S.top, 0.04, GREEN, 'siding'), K.course([[S.a1, S.b0], [R.a1, S.b0]], 0, S.top, 0.04, GREEN, 'siding'), K.course([[R.a1, S.b1], [S.a1, S.b1]], 0, S.top, 0.04, GREEN, 'siding'),
    ...K.slope([[S.a1 + 0.2, S.b0 - 0.1, S.top + 0.02], [S.a1 + 0.2, S.b1 + 0.1, S.top + 0.02], [R.a1, S.b1 + 0.1, 3.25], [R.a1, S.b0 - 0.1, 3.25]], '#85837b', '#6b6962', 0.06), ...K.door(K.lift(K.east(S.a1, S.b0, S.b1), 0.05), -6.4, -7.4, 0.05, 2.05, { frame: GREENLINE, leaf: '#4b6a58' }),
    ...spot(E.F, 9.6, 0.9, 0.12, '#8f9294', 0.03, 6),
  ];
};
export default {
  osm: NO_10.osm, name: '10 Isabella Street', style: 'blank', wall: BRICK, roof: '#9ba096', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [5.5, 7.4].map((s) => ({ wall: K.ab(H.a0 + s, H.front), width: 1.05, height: 1.98, shape: 'rect' as const })),
  roofParts: [...wall(), ...bays(), ...roof(), ...porch(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
