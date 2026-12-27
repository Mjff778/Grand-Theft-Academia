import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, mainRoof, surround, type Slopes } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, IRON, letters, nearOnly, painted, range, shrub, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { slats } from './kit/baldwin-south-east.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { NO_163, VILLA as V } from './kit/huron-beverley-darcy-plan.ts';
import { number } from './kit/spadina-bloor-signs.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#96423a', SEAM = '#a5544a', BASE = '#a34a42', DARK = '#823d35', DSEAM = '#8c6a5c', SLATE = '#4c5a66', BROWN = '#47342d', BUFF = '#a08c78', STONE = '#8f8a80', JOINT = '#6f6a61', TILES = '#3e4144', LINE = '#313437', BOARD = '#4a3e39';
const K = houseKit(NO_163, { brick: RED, mortar: SEAM, frame: BROWN, sill: BUFF, surface: 'painted-brick' }), { a0, joint: J, a1, wall: W, inner: I, back: B, cant: C, cross, ridge: R, spire: P, floor: f, gable: G, way: Y } = V;
const F = K.front(a0, J, W), H = K.front(C, a1, I), N = K.lift(K.west(a0, B, W), 0.016), S: Slopes = { front: [W + 0.42, 7.78], back: [-123.3, 7.78], ridge: [cross.b, cross.y] }, S1: Slopes = { front: [I + 0.4, 8.15], back: [-123.3, 7.78], ridge: [cross.b, cross.y] };

const roofs = (): RoofPart[] => {
  const e = 7.78, base: P3[] = [[20.1, W + 0.5, e], [J + 0.15, W + 0.5, e], [C + 0.4, I + 0.35, e], [C + 0.4, -117.8, e], [19.4, -117.8, e]], tip: P3 = [P.a, P.b, P.y];
  const n0: P3[] = [[a0 - 0.35, B - 0.3, e], [a0 - 0.35, -118.2, e], [R.a, -118.2, R.y], [R.a, R.b, R.y]];
  return [
    ...mainRoof(K, a0 - 0.3, C, S, TILES, LINE), ...mainRoof(K, C, a1 + 0.1, S1, TILES, LINE), K.hull(TILES, [a0 - 0.35, B - 0.3, e], [a0 - 0.35, -118.2, e], [R.a, -118.2, R.y], [R.a, R.b, R.y], [V.tall.a0 + 0.1, B - 0.3, e], [V.tall.a0 + 0.1, -118.2, e]), K.slates([n0, [[a0 - 0.35, B - 0.3, e], [V.tall.a0 + 0.1, B - 0.3, e], [R.a, R.b, R.y]]], 0.2, LINE),
    K.hull(TILES, ...base, ...base.map(([a, b, y]): P3 => [a, b, y - 0.1]), tip), K.slates([[base[0]!, base[1]!, tip], [base[1]!, base[2]!, tip], [base[2]!, base[3]!, tip], [base[4]!, base[0]!, tip]], 0.18, LINE), ...nearOnly([K.hull('#55595d', tip, [P.a - 0.08, P.b, P.y - 0.2], [P.a + 0.08, P.b, P.y - 0.2], [P.a, P.b, P.y + 0.45])]),
    K.slab(a0 - 0.3, W, J, W + 0.4, e - 0.22, e - 0.08, '#3f3a38'), K.gutter(a0 - 0.3, J + 0.1, W + 0.5, e - 0.02, '#3b3d3f'), K.gutter(C + 0.4, G.a - 1.6, I + 0.4, 8.12, '#4a5c52'), K.gutter(G.a + 1.6, a1 + 0.1, I + 0.4, 8.12, '#4a5c52'), K.slab(C, I, a1, I + 0.36, 7.88, 8.0, '#3f3a38'), K.slab(a0 - 0.32, B - 0.25, a0, W, e - 0.22, e - 0.08, '#3f3a38'),
    ...endWall(K, a0, -1, -122.75, W, 7.55, S, { out: 0.03, colour: BOARD, kind: 'siding', mortar: '#352c29' }), ...([[S.front, 1], [S.back, -1]] as const).map(([[b, y], k]) => K.hull('#34302e', ...[a0 - 0.3, a0 - 0.36].flatMap((a): P3[] => [[a, b + k * 0.02, y + 0.01], [a, S.ridge[0], S.ridge[1] + 0.02], [a, b + k * 0.02, y - 0.3], [a, S.ridge[0], S.ridge[1] - 0.36]]))), ...endWall(K, a1, 1, -122.75, I, 7.85, S1, { out: 0.02, colour: DARK, kind: 'brick', mortar: DSEAM }), ...([[S1.front, 1], [S1.back, -1]] as const).map(([[b, y], k]) => K.hull('#8b7c6c', ...[a1 + 0.1, a1 + 0.16].flatMap((a): P3[] => [[a, b + k * 0.02, y + 0.01], [a, S1.ridge[0], S1.ridge[1] + 0.02], [a, b + k * 0.02, y - 0.3], [a, S1.ridge[0], S1.ridge[1] - 0.36]]))), K.on(N, -122.9, W, 7.4, 7.6, 0.08, '#34302e'),
    ...K.stack(a0 + 0.3, -121.6, 0.7, 1.1, 8.2, 12.9, '#7a4538', DSEAM, '#64392f', 2), ...K.stack(C - 0.2, -114.6, 0.55, 0.8, 8.6, 12.2, '#7a4538', DSEAM, '#64392f', 1), ...K.stack(30.6, -124.4, 0.6, 0.9, 10.6, 12.6, '#7a4538', DSEAM, '#64392f', 1),
  ];
};
const north = (): RoofPart[] => {
  const D = 23.05, path: AB[] = [[a0, B], [a0, W], [J, W], [C, I]];
  K.sash(F, 19.95, 22.05, 5.12, 6.72, { lights: 3, rail: 0.36, sill: false }); K.sash(F, 19.65, 21.3, 1.8, 3.38, { lights: 2, rail: 0.3, sill: false });
  return [
    surround(F, 19.95, 22.05, 5.12, 6.72, 0.09, BROWN, 0.02), K.on(F, 19.75, 22.3, 4.94, 5.1, 0.12, BUFF), K.on(F, 19.6, 21.35, 1.78, 3.4, 0.02, BROWN), K.on(F, 19.58, 21.37, 3.4, 3.72, 0.06, '#54372f'), K.on(F, 19.45, 21.5, 1.62, 1.78, 0.12, SLATE), K.course(path.slice(1), 3.74, 4.0, 0.05, SLATE), K.course(path, 0, 1.05, 0.07, BASE, 'stucco'), K.course(path, 1.05, 1.13, 0.045, BASE),
    K.on(F, D - 0.72, D + 0.72, f, 3.74, 0.1, SLATE), ...[-0.62, 0.62].map((d) => K.on(F, D + d - 0.1, D + d + 0.1, f, 3.5, 0.17, SLATE)), K.on(F, D - 0.78, D + 0.78, 3.5, 3.74, 0.2, SLATE), K.on(F, D - 0.46, D + 0.46, 3.04, 3.44, 0.12, '#6d6a4f'), ...K.door(F, D - 0.48, D + 0.48, f, 2.98, { frame: SLATE, leaf: '#41505a', panes: [[0.2, 0.3, 0.8, 0.9]], out: 0.1 }),
    ...nearOnly([...painted(F.F, range(3).map((i): Pt[] => { const s = F.s(D) - 0.3 + i * 0.3; return [[s - 0.1, 3.24], [s, 3.12], [s + 0.1, 3.24], [s, 3.36]]; }), '#a89d6a', 0.125), ...[-1, 1].flatMap((k) => range(5).map((i) => { const c = D + k * 0.98, y = 1.35 + i * 0.52; return K.on(F, c - 0.16, c + 0.16, y, y + 0.3, 0.05, '#8b3c35'); })), ...number(F.F, F.s(21.82), 2.15, 0.17, '163', '#2e2f31', 0.02), ...[22.0, 24.15].map((a) => K.on(F, a - 0.06, a + 0.06, 2.6, 2.85, 0.16, '#6d5a48'))]),
    ...K.pipe(F, a0 + 0.06, 0.1, 7.4, '#3b3d3f'), ...K.pipe(H, C + 0.12, 0.1, 7.7, '#8f9294'),
  ];
};
const corner = (): RoofPart[] => { const s = K.side([J, W], [C, I]); return nearOnly(range(6).map((i) => s.F.solid([[s.F.length - 0.5 + i * 0.08, 3.62 - i * 0.16], [s.F.length, 3.62 - i * 0.16], [s.F.length, 3.74 - i * 0.16], [s.F.length - 0.5 + i * 0.08, 3.74 - i * 0.16]], 0, 0.06, '#8b3c35'))); };
const side = (): RoofPart[] => {
  for (const b of [-130.2, -126.6, -120.45]) { K.sash(N, b, b + 1.15, 5.05, 6.8); K.sash(N, b, b + 1.15, 1.8, 3.25); } K.sash(N, -117.3, -116.3, 8.45, 9.85, { sill: false }); K.sash(N, -119.7, -118.7, 8.45, 9.85, { sill: false });
  return [K.on(N, -117.42, -116.18, 8.35, 9.95, 0.05, BROWN), K.on(N, -119.82, -118.58, 8.35, 9.95, 0.05, BROWN), ...nearOnly([K.on(N, -116.0, -115.95, 1.2, 7.3, 0.06, '#3b3d3f'), K.on(N, -120.0, -114.0, 4.4, 4.44, 0.06, '#3b3d3f')])];
};
const south = (): RoofPart[] => {
  const p = G.a - G.half, q = G.a + G.half, y0 = 4.78, m = (G.y - G.shoulder) / G.half, t = 0.14, Z = K.lift(H, t), stone: RoofPart[] = [];
  for (const [u, v, l, r] of [[C, Y.a0, 0, 1.12], [Y.a1, a1, 0, 3.38], [C, 26.1, 1.12, 3.38], [27.9, Y.a0, 1.12, 3.38], [26.1, 27.9, 3.24, 3.38]] as const) stone.push(K.course([[u, I], [v, I]], l, r, 0.06, STONE, 'rough-stone', JOINT)); stone.push(K.course([[C, I], [a1, I]], 3.36, 3.64, 0.08, STONE, 'stone', JOINT));
  for (const [u, v] of [[26.9, 27.8], [28.35, 29.25]] as const) K.sash(Z, u, v, 4.95, 7.05, { frame: WHITE, sill: false, rail: 0.42 }); K.sash(H, 26.15, 27.85, 1.2, 3.2, { frame: WHITE, sill: STONE, rail: 0.22 });
  const lights = [27.42, 28.85].flatMap((c): RoofPart[] => K.arched(Z, c, 8.2, 0.66, 1.05, { frame: WHITE, ring: '#6b332c', sill: '#6b332c' }));
  const teeth: Pt[][] = range(6).flatMap((j) => range(Math.floor((a1 - C) / 0.3)).map((i): Pt[] => { const s = 0.05 + i * 0.3 + (j % 2) * 0.15, y = 3.72 + j * 0.15; return [[s, y], [s + 0.16, y], [s + 0.16, y + 0.09], [s, y + 0.09]]; }));
  return [
    K.course([[C, I], [a1, I], [a1, B]], 3.64, 7.92, 0.016, DARK, 'brick', DSEAM), K.course([[a1, I], [a1, B]], 0, 3.66, 0.016, DARK, 'brick', DSEAM), ...stone, K.on(H, C, a1, 4.6, 4.76, 0.09, '#7a7168'), ...nearOnly(painted(H.F, teeth, '#5f2f29', 0.022)), K.course([[p, I], [q, I]], y0, G.shoulder, t, DARK, 'brick', DSEAM),
    K.hull(DARK, ...[I + t - 0.02, I - 1.6].flatMap((b): P3[] => [[p, b, 7.8], [q, b, 7.8], [p, b, G.shoulder], [q, b, G.shoulder], [G.a, b, G.y - 0.12]])), ...K.rows([p, I], [q, I], G.shoulder, G.y - 0.25, 9, (y) => { const d = Math.max(0, (G.y - 0.12 - y) / m); return [G.a - d, G.a + d]; }, { out: t, colour: DARK, kind: 'brick', mortar: DSEAM }),
    ...K.pitched('b', G.a, p - 0.1, q + 0.1, cross.b + 0.6, I - 0.1, G.y - 0.1, G.shoulder - 0.25, TILES, LINE, { thick: 0.1 }), ...K.barge(p - 0.1, q + 0.1, G.shoulder - 0.05, [G.a, G.y + 0.08], I + t + 0.08, '#8b7c6c', 0.2, 0.3), ...[p, q].map((a) => K.slab(a - 0.16, I, a + 0.16, I + t + 0.12, G.shoulder - 0.35, G.shoulder - 0.05, '#8b7c6c')),
    ...lights, ...nearOnly([...range(9).map((i) => K.on(Z, p + 0.2 + i * 0.31, p + 0.34 + i * 0.31, 9.45, 9.62, 0.06, '#6b332c')), K.on(Z, p, q, 7.92, 8.04, 0.07, '#6b332c'), ...[[26.68, 26.86], [29.3, 29.6]].map(([u, v]) => K.on(Z, u!, v!, 5.3, 7.5, 0.05, '#6b332c'))]),
    K.course([[Y.a0, Y.b + 0.02], [Y.a1, Y.b + 0.02]], f, Y.top - 0.02, 0.012, '#5c2b2b'), K.slab(Y.a0, Y.b, Y.a1, I + 0.1, 0, f, '#8f8a80'), K.slab(Y.a0 - 0.02, Y.b, Y.a0 + 0.03, I + 0.02, f, Y.top - 0.02, '#7d3438'), K.slab(Y.a1 - 0.03, Y.b, Y.a1 + 0.02, I + 0.02, f, Y.top - 0.02, '#7d3438'),
    ...((): RoofPart[] => { const D = K.front(Y.a0, Y.a1, Y.b + 0.04); return [...K.door(D, 28.85, 29.8, f + 0.12, 3.1, { frame: '#4b3a33', leaf: '#c3c2bb', light: 0.36 }), ...nearOnly(number(D.F, D.s(29.12), 2.8, 0.14, '161', '#c9a75f', 0.09))]; })(),
    ...K.flight(Y.a0 + 0.05, Y.a1 - 0.05, I + 0.1, f, 5, 0.3, '#97928a', '#a8a39a'), ...K.fence([[Y.a1 + 0.15, I + 0.1, f], [Y.a1 + 0.15, I + 1.3, 0.2]], 0.9, IRON, { pitch: 0.13 }), ...K.fence([[Y.a0 - 0.1, I + 0.1, f], [Y.a0 - 0.1, I + 1.3, 0.2]], 0.9, IRON, { pitch: 0.13 }),
  ];
};
const landing = (): RoofPart[] => {
  const l0 = 22.2, l1 = 24.35, b1 = W + 1.7, up = f / 5, D = K.front(22.5, 24.2, b1 + 0.03);
  return [
    K.slab(l0, W - 0.02, l1, b1, 0, f - 0.08, '#77716a'), K.slab(l0 - 0.04, W - 0.02, l1 + 0.05, b1 + 0.05, f - 0.09, f, '#948f86'), ...range(4).map((i) => K.slab(l0 - (i + 1) * 0.36, W - 0.02, l0 + 0.1, b1, 0, f - up * (i + 1), '#8b867d')), ...nearOnly(range(4).map((i) => K.slab(l0 - (i + 1) * 0.36, W, l0 - (i + 1) * 0.36 + 0.04, b1, f - up * (i + 1) - 0.05, f - up * (i + 1) + 0.004, '#a8a39a'))),
    ...K.fence([[l0 - 1.5, b1 - 0.05, 0.2], [l0, b1 - 0.05, f], [l1, b1 - 0.05, f], [l1, W + 0.1, f]], 0.95, IRON, { pitch: 0.13, width: 0.025 }), ...nearOnly([D.F.solid([[0, f + 0.12], [1.65, f + 0.12], [1.65, f + 1.0], [0, f + 1.0]], 0, 0.05, '#1f2123'), D.F.solid([[0.05, f + 0.17], [1.6, f + 0.17], [1.6, f + 0.95], [0.05, f + 0.95]], 0.02, 0.06, '#37366f'), ...letters(D.F, 1.05, f + 0.66, 0.13, 'MAPLE LANE', '#c9c7bd', 0.066, 0.95), ...letters(D.F, 1.05, f + 0.45, 0.13, 'SCHOOL', '#c9c7bd', 0.066, 0.95), ...painted(D.F, [[[0.15, f + 0.55], [0.32, f + 0.3], [0.49, f + 0.55], [0.49, f + 0.82], [0.15, f + 0.82]]], '#c2a94e', 0.066)]),
  ];
};
const rear = (): RoofPart[] => {
  const { tall: T, wing: X } = V, Q = K.back(a0, a1, B), E = K.back(X.a0, X.a1, X.b), U = K.west(X.a0, X.b, B), M = '#2f3133', stair = (p: number, q: number, y0: number, y1: number, b: number): RoofPart[] => [...[b - 0.4, b + 0.34].map((u) => K.hull(M, ...[u, u + 0.06].flatMap((v): P3[] => [[p, v, y0 + 0.04], [q, v, y1 + 0.04], [p, v, y0 - 0.16], [q, v, y1 - 0.16]]))), ...nearOnly(range(Math.round((y1 - y0) / 0.24)).map((i) => { const t = (i + 0.5) / Math.round((y1 - y0) / 0.24), a = p + (q - p) * t, y = y0 + (y1 - y0) * t; return K.slab(a - 0.13, b - 0.36, a + 0.13, b + 0.36, y - 0.04, y, M); })), ...K.fence([[p, b - 0.4, y0], [q, b - 0.4, y1]], 0.9, M, { pitch: 0.2 })];
  const stage = (p: number, q: number, y: number, b: number): RoofPart[] => [K.slab(p, b - 0.45, q, B, y - 0.1, y, M), ...K.fence([[p, B, y], [p, b - 0.42, y], [q, b - 0.42, y], [q, B, y]], 0.95, M, { pitch: 0.2 })];
  for (const y of [1.6, 4.9]) K.sash(Q, 19.3, 20.3, y, y + 1.5); K.sash(Q, 26.2, 27.1, 8.2, 9.6, { frame: WHITE }); for (const y of [1.4, 4.2]) { K.sash(E, 26.3, 27.2, y, y + 1.5, { frame: WHITE }); K.sash(E, 28.7, 29.6, y, y + 1.5, { frame: WHITE }); K.sash(U, -136.6, -135.7, y, y + 1.5, { frame: WHITE }); }
  return [
    K.course([[a1, B], [T.a0, B]], 0, T.top, 0.014, '#7f4236', 'brick', DSEAM), ...deck(K, T.a0, B, a1, T.b, T.top, '#4b4c4e', '#8b7c6c', 0.25), K.course([[X.a1, B], [X.a1, X.b], [X.a0, X.b], [X.a0, B]], 0, X.top - 0.1, 0.016, '#6b4236', 'brick', DSEAM), ...deck(K, X.a0, X.b, X.a1, B, X.top, '#4b4c4e', '#5b4d44', 0.1), ...K.fence([[X.a1 - 0.15, B - 0.2, X.top], [X.a1 - 0.15, X.b + 0.15, X.top], [X.a0 + 0.15, X.b + 0.15, X.top], [X.a0 + 0.15, B - 0.2, X.top]], 1.0, '#8b7c68', { pitch: 0.17, width: 0.08 }),
    ...K.door(Q, 21.4, 22.3, 0.15, 2.3, { frame: WHITE, leaf: '#8a9698' }), ...K.door(Q, 23.4, 24.3, 3.85, 5.95, { frame: WHITE, leaf: '#8a9698' }), ...K.door(Q, 25.5, 26.0, 7.5, 9.5, { frame: WHITE, leaf: '#8a9698' }), ...stage(23.1, 25.2, 3.8, B - 0.9), ...stage(24.3, 26.2, 7.4, B - 0.9), ...stair(20.0, 23.1, 0.2, 3.8, B - 0.9), ...stair(21.6, 24.3, 4.4, 7.4, B - 0.9), ...[23.15, 25.15].map((a) => K.slab(a - 0.05, B - 1.32, a + 0.05, B - 1.22, 0, 3.8, M)), K.slab(21.5, B - 1.3, 21.6, B - 0.5, 4.2, 4.4, M),
  ];
};
const yard = (): RoofPart[] => {
  const p = 25.5, q = 27.8, b0 = -111.9, b1 = -110.3, pen = K.front(p, q, b1);
  return [
    ...slats(K, [p, b1], [q, b1], 0.05, 1.2, 1, '#8f7a5c', '#7b684e'), ...slats(K, [p, b0], [p, b1], 0.05, 1.2, 1, '#8f7a5c', '#7b684e'), ...nearOnly([...painted(pen.F, range(15).map((i): Pt[] => [[0.15 + i * 0.15, 0.08], [0.162 + i * 0.15, 0.08], [0.162 + i * 0.15, 1.18], [0.15 + i * 0.15, 1.18]]), '#5d4e3a', 0.026), ...painted(pen.F, scrawl(0.15, 2.1, 0.25, 1.05, 4, 0.05, 121), '#54575a', 0.03)]),
    ...dustbin(K, 26.1, -111.2, '#26364a'), ...dustbin(K, 26.9, -111.2, '#2c3138'), K.paving(Y.a0 + 0.05, I + 1.55, Y.a1 - 0.05, -111.15, '#98938a'), ...shrub(K, 24.9, -111.4, 0.45, 0.7, 61), K.paving(25.55, -112.5, 27.65, -110.75, '#98938a'),
  ];
};

export default {
  osm: NO_163.osm, name: '161 and 163 Beverley Street',
  style: 'blank', wall: RED, roof: TILES, trim: SLATE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(23.05, W), width: 0.95, height: 2.9, shape: 'rect' }, { wall: K.ab(29.3, Y.b), width: 0.95, height: 2.9, shape: 'rect' }],
  roofParts: [...roofs(), ...north(), ...corner(), ...side(), ...south(), ...landing(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
