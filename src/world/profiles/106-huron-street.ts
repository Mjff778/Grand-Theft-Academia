import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, endWall, gable, mainRoof, surround } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { rod } from './kit/baldwin-south-east.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { COTTAGES as C, NO_106 } from './kit/huron-beverley-darcy-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const WHITE = '#c6c6c1', SEAM = '#a3a39f', BROWN = '#4a312b', GROOVE = '#36231f', TILES = '#75604d', LINE = '#5f4e3f', TRIM = '#c9c8c2', BLUE = '#6c83b8', GREEN = '#33503f';
const K = houseKit(NO_106, { brick: WHITE, mortar: SEAM, frame: '#cfcfca', sill: false, surface: 'siding' }), B = houseKit(NO_106, { brick: BROWN, mortar: GROOVE, frame: '#cfcfca', sill: false, surface: 'siding' });
const { a0, a1, party, front, back, wall, roof: S } = C, [G, H] = C.gable, F = K.front(a0, a1, front);

const roof = (): RoofPart[] => {
  const over = 0.28, [e, y] = S.front, [f, z] = S.back, m = (G.y - G.foot) / G.half;
  return [
    ...mainRoof(K, a0 - 0.22, party, S, TILES, LINE, [G.a - G.half, G.a + G.half, front - 0.1]), ...mainRoof(K, party, a1 + 0.22, S, TILES, LINE, [H.a - H.half, H.a + H.half, front - 0.1]), ...endWall(K, a0, -1, back, front, wall - 0.12, S), ...endWall(B, a1, 1, back, front, wall - 0.12, S),
    ...([[K, G, a0, party], [B, H, party, a1]] as const).flatMap(([Q, g, w0, w1]): RoofPart[] => [
      ...gable(Q, g, front, wall - 0.12, [w0, w1], S, TILES, LINE, over), ...K.barge(g.a - g.half - 0.02, g.a + g.half + 0.02, g.foot - 0.02, [g.a, g.y + 0.02], front + over + 0.05, TRIM, 0.24),
      ...([-1, 1] as const).map((j) => K.hull('#b1b1ab', ...[front - 0.02, front + over].flatMap((b): P3[] => [0.14, 0.17].flatMap((t): P3[] => [[g.a, b, g.y - t], [g.a + j * (g.half - 0.04), b, g.y - t - m * (g.half - 0.04)]])))),
    ]),
    ...([[a0 - 0.22, G.a - G.half], [G.a + G.half, party], [party, H.a - H.half], [H.a + H.half, a1 + 0.22]] as const).flatMap(([p, q]) => [K.slab(p, front, q, e, y - 0.24, y - 0.14, '#b1b1ab'), K.slab(p, e - 0.05, q, e, y - 0.26, y, TRIM), K.gutter(p, q, e, y + 0.01, TRIM)]), K.gutter(a0 - 0.22, a1 + 0.22, f, z + 0.01, TRIM, -1),
    ...([[a0 - 0.22, -1], [a1 + 0.22, 1]] as const).flatMap(([a, k]) => ([[S.front, 1], [S.back, -1]] as const).map(([[b, h], j]) => K.hull(TRIM, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, b + j * 0.02, h + 0.01], [v, S.ridge[0], S.ridge[1] + 0.02], [v, b + j * 0.02, h - 0.3], [v, S.ridge[0], S.ridge[1] - 0.36]])))),
    ...K.stack(-17.55, S.ridge[0] - 0.1, 0.55, 0.5, 5.6, 7.05, '#a49578', '#857a66', '#8f8369', 0),
  ];
};
const white = (): RoofPart[] => {
  const D = G.a, bars = (c: number): RoofPart[] => nearOnly([...range(3).map((i) => K.on(F, c - 0.42, c + 0.42, 1.08 + i * 0.24, 1.1 + i * 0.24, 0.13, '#3b3d3f')), ...range(4).map((i) => K.on(F, c - 0.33 + i * 0.21, c - 0.315 + i * 0.21, 1.02, 1.68, 0.13, '#3b3d3f'))]);
  for (const c of [D - 2.32, D + 2.32]) K.sash(F, c - 0.45, c + 0.45, 0.95, 2.9, { rail: 0.48 });
  return [
    ...[D - 2.32, D + 2.32].flatMap((c) => [surround(F, c - 0.45, c + 0.45, 0.9, 2.92, 0.17, TRIM, 0.028), ...bars(c)]), K.on(F, D - 0.62, D + 0.62, 0.15, 3.14, 0.03, TRIM), ...K.door(F, D - 0.48, D + 0.48, 0.18, 2.42, { frame: TRIM, leaf: '#c4c4be', panes: [[0.18, 0.1, 0.82, 0.9]] }), K.on(F, D - 0.4, D + 0.4, 2.5, 2.72, 0.05, GLASS), ...crown(F, D - 0.4, D + 0.4, 2.72, 0.2, GLASS, false, { out: 0.05 }),
    K.slab(D - 0.7, front - 0.02, D + 0.7, front + 0.55, 0, 0.16, '#96928a'), ...nearOnly([K.on(F, D - 1.35, D - 1.1, 0.25, 0.95, 0.2, '#74797b'), K.on(F, D - 0.92, D - 0.82, 2.4, 2.56, 0.12, '#a9a7a0')]), ...K.pipe(F, party - 0.1, 0.1, 3.1, TRIM), ...K.pipe(F, a0 + 0.08, 0.1, 3.1, TRIM),
  ];
};
const brown = (): RoofPart[] => {
  const D = H.a, w = 0.95, y = 2.95, z = 2.6, n = 9;
  for (const c of [D - 2.2, D + 2.2]) K.sash(F, c - 0.45, c + 0.45, 0.95, 2.75, { rail: 0.5 });
  return [
    B.course([[party, front], [a1, front], [a1, back]], 0, wall - 0.1, 0.018, BROWN, 'siding', GROOVE), ...[D - 2.2, D + 2.2].flatMap((c) => [surround(F, c - 0.45, c + 0.45, 0.9, 2.77, 0.13, TRIM, 0.032), ...crown(F, c - 0.58, c + 0.58, 2.8, 0.22, TRIM, false, { out: 0.05 })]),
    ...K.door(F, D - 0.48, D + 0.48, 0.18, 2.4, { frame: TRIM, leaf: '#8f5a4a', panes: [[0.2, 0.15, 0.8, 0.9]] }), K.slab(D - 0.7, front - 0.02, D + 0.7, front + 0.55, 0, 0.16, '#96928a'),
    ...range(n).map((i) => { const p = D - w + (i * 2 * w) / n, q = p + (2 * w) / n, c = i % 2 ? TRIM : '#57352c'; return K.hull(c, [p, front, y], [q, front, y], [p, front + 0.95, z], [q, front + 0.95, z], [p, front + 0.95, z - 0.2], [q, front + 0.95, z - 0.2], [p, front, y - 0.05], [q, front, y - 0.05]); }),
  ];
};
const mural = (): RoofPart[] => {
  const W = K.west(a0, back, front), L = W.F.length, hill = (s0: number, s1: number, y: number): Pt[] => [[s0, 0.1], [s1, 0.1], [s1 - (s1 - s0) * 0.22, y * 0.8], [(s0 + s1) / 2, y], [s0 + (s1 - s0) * 0.22, y * 0.8]];
  return nearOnly([
    ...painted(W.F, [[[0.1, 0.1], [L - 0.1, 0.1], [L - 0.1, 2.6], [0.1, 2.6]]], '#7f9db0', 0.022), ...painted(W.F, [hill(0.3, 4.2, 1.5), hill(4.6, 8.6, 1.3)], '#5b7d6b', 0.026), ...painted(W.F, [hill(2.6, 6.4, 1.1)], '#b8784f', 0.03), ...painted(W.F, [range(10).map((i): Pt => [6.4 + 0.42 * Math.cos(i * 0.628), 2.0 + 0.42 * Math.sin(i * 0.628)])], '#cfa94f', 0.026),
    ...painted(W.F, scrawl(0.6, 4.0, 0.4, 1.7, 4, 0.1, 51), '#a8425a', 0.036), ...painted(W.F, scrawl(4.4, 8.2, 0.4, 1.5, 4, 0.09, 57), '#2b2d33', 0.036),
  ]);
};
const rear = (): RoofPart[] => {
  const { strip: T } = C, E = K.back(T.a0, -6.8, T.b);
  for (const a of [-19.5, -13.5, -9]) K.sash(E, a, a + 0.9, 1.0, 2.0);
  return [...deck(K, T.a0, T.b, T.a1, back, T.top, '#46474a', '#9a9891', 0.06), K.slab(T.a1 - 0.05, T.b - 0.05, -6.75, -116.3, 2.33, 2.45, '#46474a'), ...K.door(E, -16.6, -15.7, 0.05, 2.05, { frame: TRIM, leaf: '#6b6f70' })];
};
const yard = (): RoofPart[] => {
  const f = C.fence, slats = (l: readonly [number, number], r: readonly [number, number]): RoofPart[] => {
    const V = K.side(l, r), s = V.F.length, n = Math.max(1, Math.round(s / 0.21)), posts = Math.max(1, Math.round(s / 1.9)), post = (x: number, h: number, w: number): RoofPart => V.F.solid([[x - w, 0], [x + w, 0], [x + w, h], [x - w, h]], -w, w, BLUE);
    return [V.F.solid([[0, 0.92], [s, 0.92], [s, 1.02], [0, 1.02]], -0.04, 0.05, BLUE), V.F.solid([[0, 0], [s, 0], [s, 0.13], [0, 0.13]], -0.09, 0.09, '#a39f96'), V.F.solid([[0, 0.2], [s, 0.2], [s, 0.28], [0, 0.28]], -0.04, 0.02, BLUE), ...range(posts + 1).map((i) => post(0.04 + (i * (s - 0.08)) / posts, 1.12, 0.055)), ...painted(V.F, range(n).map((i): Pt[] => { const x = ((i + 0.5) * s) / n; return [[x - 0.075, 0.18], [x + 0.075, 0.18], [x + 0.075, 0.96], [x - 0.075, 0.96]]; }), BLUE, 0.03), ...painted(K.side(r, l).F, range(n).map((i): Pt[] => { const x = ((i + 0.5) * s) / n; return [[x - 0.075, 0.18], [x + 0.075, 0.18], [x + 0.075, 0.96], [x - 0.075, 0.96]]; }), BLUE, 0.03)];
  };
  const old = (l: readonly [number, number], r: readonly [number, number]): RoofPart[] => { const V = K.side(l, r), s = V.F.length, n = Math.round(s / 0.2); return [V.F.solid([[0, 0.55], [s, 0.55], [s, 0.63], [0, 0.63]], -0.04, 0, GREEN), ...nearOnly([V.F.solid([[0, 0.2], [s, 0.2], [s, 0.27], [0, 0.27]], -0.04, 0, GREEN)]), ...[V, K.side(r, l)].flatMap((U) => painted(U.F, range(n).map((i): Pt[] => { const x = ((i + 0.5) * s) / n, h = 0.78 + ((i * 7) % 5) * 0.035, t = (((i * 3) % 5) - 2) * 0.012; return [[x - 0.045, 0.04], [x + 0.045, 0.04], [x + 0.045 + t, h - 0.06], [x + t, h], [x - 0.045 + t, h - 0.06]]; }), GREEN, 0.012))]; };
  return [
    ...slats([a0 + 0.05, f], [G.a - 0.68, f]), ...slats([G.a + 0.68, f], [party + 0.2, f]), ...slats([a0 + 0.05, front + 0.1], [a0 + 0.05, f]), ...slats([party + 0.2, f], [party + 0.2, front + 0.1]), K.paving(G.a - 0.6, front + 0.5, G.a + 0.6, f + 0.1, '#a19d93'), K.bed(-22.1, -102.6), K.bed(-16.5, -102.0), ...shrub(K, -16.5, -102.0, 0.4, 0.55, 23),
    ...old([party + 0.5, f], [H.a - 0.65, f]), ...old([H.a + 0.65, f], [a1 - 0.2, f]), ...old([a1 - 0.2, f], [a1 - 0.2, -103.6]), K.paving(H.a - 0.6, front + 0.5, H.a + 0.6, f + 0.1, '#98948a'), ...shrub(K, H.a - 2.2, -103.4, 0.95, 1.75, 21), ...shrub(K, H.a + 2.2, -103.0, 0.8, 3.4, 22, ['#3a4d30', '#455a39', '#2f4029']),
    ...dustbin(K, party - 0.35, -103.6, '#26364a'), ...dustbin(K, H.a + 1.15, -104.3, '#3f6f9a'), rod(K, G.a + 0.62, f - 0.03, G.a + 0.7, f + 0.03, 0, 1.1, BLUE),
  ];
};

export default {
  osm: NO_106.osm, name: '106 and 108 Huron Street',
  style: 'blank', wall: WHITE, roof: TILES, trim: TRIM, glass: GLASS, surface: 'siding', mortar: SEAM,
  doors: [{ wall: K.ab(G.a, front), width: 0.95, height: 2.2, shape: 'rect' }, { wall: K.ab(H.a, front), width: 0.95, height: 2.2, shape: 'rect' }],
  roofParts: [...roof(), ...white(), ...brown(), ...mural(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
