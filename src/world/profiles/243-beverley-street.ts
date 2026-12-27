import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { BAY_243, H243 as H, NO_243 } from './kit/beverley-east-plan.ts';
import { row, scrolled } from './kit/beverley-south-pieces.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { canted, timbers } from './kit/cecil-south-row.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const GREY = '#8c8f93', SEAM = '#83868a', MOULD = '#9b9ea1', BOARD = '#85837f', DUSK = '#6b6a68', RED = '#872f33', LINE = '#6f2529', SIDING = '#7f8488', BRICK = '#7d4a3b', JOINT = '#6d4538', FLAT = '#4b4f53', ROUGH = '#75706a';
const K = houseKit(NO_243, { brick: GREY, mortar: SEAM, frame: WHITE, sill: false, surface: 'stucco', shade: '#55585b' }), { slab, hull } = K, { gable: G, ridge: R, porch: P, pier: C, back, flat: L, deck: D, wing: W, block: Z, steps: Q } = H, f = P.floor, m = (G.y - G.foot) / G.half;
const F = K.lift(K.front(0, 5.1, 0), 0.03), S = K.lift(K.east(5.1, back, 0), 0.03), N = K.lift(K.west(0, back, 0), 0.03), up = (a: number): number => G.y - m * Math.abs(a - G.a);

const framed = (V: Side, p: number, q: number, y0: number, y1: number, d = 0.13): RoofPart[] => { K.sash(K.lift(V, 0.03), p, q, y0, y1, { rail: 0.46 }); return [K.on(V, p - d, q + d, y0 - 0.02, y1 + 0.14, 0.03, MOULD), K.on(V, p - d - 0.09, q + d + 0.09, y1 + 0.14, y1 + 0.24, 0.12, MOULD), K.on(V, p - d - 0.09, q + d + 0.09, y0 - 0.12, y0 - 0.02, 0.12, MOULD), ...nearOnly([K.on(V, (p + q) / 2 - 0.07, (p + q) / 2 + 0.07, y1, y1 + 0.24, 0.15, MOULD)])]; };

const roof = (): RoofPart[] => {
  const low = 5.35, y = up(low), e = H.eave, x = 4.35;
  return [
    ...K.slope([[-0.3, 0.3, e], [2.25, 0.3, e], [G.a, R.b, R.y], [-0.3, R.b, R.y]], RED, LINE, 0.14), ...K.slope([[G.a, G.tip, G.y], [low, G.tip, y], [low, back, y], [x, back, up(x)], [G.a, R.b, G.y]], RED, LINE, 0.12), ...K.slope([[-0.3, R.b, R.y], [G.a, R.b, R.y], [x, back, e], [-0.3, back, e]], RED, LINE, 0.14), ...K.slope([[G.a, G.tip, G.y], [G.a - G.half, G.tip, G.foot], [G.a - G.half, -0.2, G.foot], [G.a, R.b, G.y]], RED, LINE, 0.12),
    slab(-0.34, -0.1, 1.55, 0.34, e - 0.12, e + 0.05, '#5b3a33'), slab(-0.25, 0, 1.5, 0.26, 8.75, 8.93, MOULD), hull(GREY, ...[-0.0, 0.2].flatMap((a): P3[] => [[a, 0, 8.9], [a, R.b, R.y - 0.15], [a, back, 8.9]])), hull(GREY, ...[-0.02, -0.25].flatMap((b): P3[] => [[2.4, b, 8.85], [4.9, b, 7.2], [G.a, b, G.y - 0.2], [4.0, b, 7.2]])),
    hull(GREY, ...[C.b, -0.1].flatMap((b): P3[] => [[C.a0, b, 7.1], [C.a1, b, 7.1], [C.a0, b, up(C.a0) - 0.15], [C.a1, b, up(C.a1) - 0.15], [G.a, b, G.y - 0.2]])), ...verge(K, G.a, G.half + 0.03, G.foot, G.y + 0.02, G.tip + 0.04, 0, '#7f3a3a', 0.12, DUSK), ...verge(K, G.a, G.half - 0.05, G.foot, G.y - 0.14, G.tip, 0.6, BOARD, 0.2, DUSK),
    slab(0, L.b, 5.1, back + 0.05, L.y - 0.04, L.y + 0.1, FLAT), slab(-0.05, L.b - 0.06, 5.15, L.b + 0.1, L.y - 0.1, L.y + 0.22, '#c1c2c0'), ...deck(K, 0.1, D.b, 5.0, L.b, D.y, '#b5b1a5', SIDING, 0.06), ...K.fence([[0.18, L.b, D.y], [0.18, D.b + 0.08, D.y], [4.92, D.b + 0.08, D.y], [4.92, L.b, D.y]], 0.95, '#a7a59c', { pitch: 0.15, width: 0.11 }),
    ...deck(K, 0.3, W.b, 5.0, D.b, W.y, FLAT, '#8b8d8c', 0.1), ...K.pitched('b', 2.55, -0.25, 5.35, Z.b - 0.35, W.b + 0.2, Z.ridge, Z.eave - 0.05, RED, LINE, { thick: 0.12, pitch: 0.24 }), ...[Z.b, W.b - 0.02].map((b) => hull(BRICK, ...[b, b + (b === Z.b ? 0.2 : -0.2)].flatMap((v): P3[] => [[0, v, 6.55], [5.1, v, 6.55], [2.55, v, Z.ridge - 0.14]]))), ...([-1, 1] as const).map((j) => hull(WHITE, ...[Z.b - 0.36, Z.b - 0.42].flatMap((b): P3[] => [[2.55 + j * 2.82, b, Z.eave - 0.05], [2.55, b, Z.ridge + 0.02], [2.55 + j * 2.82, b, Z.eave - 0.25], [2.55, b, Z.ridge - 0.2]]))),
    ...K.stack(4.75, -4.2, 0.5, 0.7, 7.6, 12.3, '#9a9c9d', '#8d8f90', '#a7a9aa', 1),
  ];
};
const woodwork = (): RoofPart[] => {
  const V = K.lift(K.front(0, 5.1, 0.62), 0), T = K.front(0, 5.1, G.tip - 0.12), y = 9.42, w = 0.7, at = V.s(G.a);
  return [
    V.F.solid([[at - w, y + 0.3], [at + w, y + 0.3], [at, G.y - 0.32]], 0.3, 0.42, BOARD), ...timbers(K.lift(V, 0.42), range(5).flatMap((i) => { const x = 0.12 + i * 0.13; return [[G.a - x * 0.05, y + 0.42 + i * 0.27, G.a - x, y + 0.36 + i * 0.12, 0.025], [G.a + x * 0.05, y + 0.42 + i * 0.27, G.a + x, y + 0.36 + i * 0.12, 0.025]] as const; }), 0.015, DUSK),
    K.on(V, G.a - w - 0.1, G.a + w + 0.1, y + 0.24, y + 0.34, 0.46, MOULD), K.on(V, G.a - w - 0.15, G.a + w + 0.15, y - 0.03, y + 0.04, 0.46, MOULD), K.on(V, G.a - w, G.a + w, y, y + 0.26, 0.3, DUSK), ...row(K.lift(V, 0.36).F, at - w, at + w, y + 0.03, y + 0.26, 0.15, 0.07, 0.08, MOULD), K.on(V, C.a0 - 0.05, C.a1 + 0.05, 9.0, 9.14, 0.16, MOULD), ...row(V.F, V.s(C.a0), V.s(C.a1), 9.14, 9.34, 0.2, 0.12, 0.1, DUSK),
    ...([-1, 1] as const).flatMap((j) => { const p = j < 0 ? C.a0 : C.a1, q = G.a + j * 1.5, a = Math.min(p, q), b = Math.max(p, q); return [
      hull(BOARD, ...[0.02, 0.3].flatMap((v): P3[] => [[p, v, 8.05], [q, v, 8.05], [q, v, Math.max(8.06, up(q) - 0.2)], [p, v, up(p) - 0.2]])), ...nearOnly(range(4).map((i) => { const s = p + j * (0.12 + i * 0.15); return K.on(K.lift(F, 0.3), s - 0.01, s + 0.01, 8.1, Math.max(8.15, up(s) - 0.3), 0, DUSK, -0.02); })),
      K.on(T, a, b, 8.03, 8.11, 0, MOULD, -0.9), K.on(T, a, b, 7.78, 7.85, 0, MOULD, -0.9), ...row(T.F, T.s(a), T.s(b), 7.84, 8.04, 0.13, 0.06, -0.02, MOULD),
      ...nearOnly(range(6).map((i) => { const t = (i * Math.PI) / 2 / 5, r = 0.62, x = p + j * r * Math.cos(t), v = 7.78 - r * Math.sin(t); return hull(i % 2 ? BOARD : MOULD, ...[0.72, 0.8].flatMap((b2): P3[] => [[p + j * 0.05, b2, 7.76], [p + j * 0.05, b2, 7.7], [x, b2, v + 0.05], [x - j * 0.05, b2, v]])); })),
    ]; }),
  ];
};
const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, BAY_243, 0.03), n = near.F.length / 2, r = far.F.length / 2, out: RoofPart[] = [];
  for (const [y0, y1] of [[4.7, 6.45], [1.97, 3.55]] as const) { out.push(...framed(mid, 2.8, 3.5, y0, y1), ...framed(near, n - 0.2, n + 0.2, y0, y1, 0.08), ...framed(far, r - 0.2, r + 0.2, y0, y1, 0.08), K.course(BAY_243, y0 - 0.14, y0 - 0.04, 0.09, MOULD), K.course(BAY_243, y1 + 0.13, y1 + 0.22, 0.09, MOULD)); }
  return [
    ...out, ...framed(mid, 2.95, 3.6, 7.72, 8.98, 0.1), ...framed(F, 0.5, 1.2, 4.55, 6.17), ...framed(F, 0.42, 1.42, 7.45, 8.62, 0.08), K.on(F, 0.9, 0.95, 7.45, 8.62, 0.12, WHITE), K.course([[-0.0, 0], [1.75, 0]], 7.24, 7.34, 0.05, MOULD), K.course(BAY_243, 7.05, 7.17, 0.07, MOULD),
    K.course([...BAY_243, [5.1, 0]], 0, 1.08, 0.07, ROUGH, 'rough-stone', '#625e59'), K.course([...BAY_243, [5.1, 0]], 1.08, 1.2, 0.1, MOULD), K.on(mid, 2.85, 3.5, 0.3, 0.8, 0.09, '#24272a'), ...K.pipe(F, 5.02, 0.2, 7.2, '#b9bab8', 0.3), K.on(F, 4.94, 5.1, 1.2, 7.2, 0.02, MOULD),
    K.on(F, 0.2, 1.62, f, 3.36, 0.03, MOULD), K.on(F, 0.14, 1.66, 3.36, 3.46, 0.12, MOULD), ...K.door(K.lift(F, 0.03), 0.33, 1.03, f, 3.16, { frame: WHITE, leaf: '#c0c1c1', panes: [[0.24, 0.4, 0.76, 0.92]], knob: 'r' }), K.on(F, 1.08, 1.34, 1.6, 3.12, 0.06, WHITE), K.on(F, 1.12, 1.3, 1.65, 3.07, 0.075, GLASS), ...houseNumber(F.F, F.s(0.68), 3.2, 0.11, '243', '#2c2e30', 0.05),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b, y } = P, q0 = a0 - 0.12, q1 = a1 + 0.14, e = b + 0.32, high = y + 0.62;
  return [
    slab(0, 0, a1, b, 0, f, '#8f8c86'), ...[a0 + 0.24, a1 - 0.14].flatMap((a) => [slab(a - 0.12, b - 0.28, a + 0.12, b - 0.04, f, 3.5, GREY), slab(a - 0.17, b - 0.33, a + 0.17, b + 0.01, f, f + 0.2, MOULD), slab(a - 0.17, b - 0.33, a + 0.17, b + 0.01, 3.3, 3.42, MOULD)]), slab(a0, b - 0.3, a1, b, 3.46, 3.68, MOULD), slab(a0, 0, a0 + 0.2, b - 0.1, 3.46, 3.68, MOULD), slab(a1 - 0.2, 0, a1, b - 0.1, 3.46, 3.68, MOULD), slab(q0 + 0.05, 0, q1 - 0.05, e - 0.05, 3.66, 3.72, '#a9afba'),
    hull(RED, [q0, e, y], [q1, e, y], [q0, 0, y], [q1, 0, y], [q0 + 0.42, 0, high], [q1 - 0.3, 0, high], [q0, e, y - 0.1], [q1, e, y - 0.1], [q0, 0, y - 0.1], [q1, 0, y - 0.1]), K.slates([[[q0, e, y], [q1, e, y], [q1 - 0.3, 0, high], [q0 + 0.42, 0, high]], [[q0, 0, y], [q0, e, y], [q0 + 0.42, 0, high]]], 0.17, LINE), slab(q0, e - 0.05, q1, e + 0.03, y - 0.16, y - 0.02, '#4e3230'), slab(q0 - 0.02, 0, q0 + 0.04, e, y - 0.16, y - 0.02, '#4e3230'),
    ...K.flight(Q.a0, Q.a1, b, f, Q.n, Q.tread, '#8d8a83'), ...[Q.a0 - 0.05, Q.a1 + 0.05].flatMap((a) => K.fence([[a, b, f], [a, b + Q.tread * 4 - 0.02, 0.22]], 0.95, IRON, { pitch: 0.12 })), ...K.fence([[a0 + 0.24, 0.05, f], [a0 + 0.24, b - 0.3, f]], 0.95, IRON, { pitch: 0.12 }),
  ];
};
const rest = (): RoofPart[] => {
  const E = K.lift(K.back(0, 5.1, Z.b), 0.03), X = K.lift(K.east(5.1, Z.b, W.b), 0.03), Y = K.lift(K.back(0, 5.1, L.b), 0.03), J = K.lift(K.east(5.0, W.b, L.b), 0.03);
  for (const [y0, y1] of [[2.15, 3.35], [5.35, 6.5]] as const) { for (const a of [1.5, 4.0]) K.sash(E, a - 0.42, a + 0.42, y0, y1, { sill: '#8b867d' }); K.sash(X, -24.6, -23.8, y0, y1, { sill: '#8b867d' }); }
  for (const b of [-3.0, -6.6]) for (const y of [2.1, 4.9]) { K.sash(S, b - 0.4, b + 0.4, y, y + 1.5); K.sash(N, b - 0.4, b + 0.4, y, y + 1.5); } for (const b of [-14.2, -18.6]) for (const y of [1.8, 4.4]) K.sash(J, b - 0.4, b + 0.4, y, y + 1.4); K.sash(Y, 2.9, 3.7, 8.2, 8.85, { rail: 0 });
  const wall = [[5.1, W.b], [5.1, Z.b], [0, Z.b], [0, W.b]] as const;
  return [
    K.course(wall, 0, 6.62, 0.02, BRICK, 'brick', JOINT), ...K.rows([5.1, Z.b], [0, Z.b], 6.6, Z.ridge - 0.2, 5, (y) => { const h = ((Z.ridge - 0.12 - y) / (Z.ridge - Z.eave)) * 2.8; return [Math.max(0, 2.55 - h), Math.min(5.1, 2.55 + h)]; }, { colour: BRICK, kind: 'brick', mortar: JOINT, out: 0.02 }), K.course([[0, L.b], [0, 0]], 7.3, 8.94, 0.03, SIDING, 'siding', '#73787c'), K.course([[5.0, L.b], [5.0, D.b], [0.1, D.b], [0.1, L.b]], 5.4, D.y - 0.06, 0.03, SIDING, 'siding', '#73787c'),
    hull('#77705f', [0.3, Z.b, 2.75], [4.6, Z.b, 2.75], [0.3, Z.b - 2.0, 2.4], [4.6, Z.b - 2.0, 2.4], [0.3, Z.b, 2.67], [4.6, Z.b, 2.67], [0.3, Z.b - 2.0, 2.32], [4.6, Z.b - 2.0, 2.32]), ...[0.4, 2.4, 4.5].map((a) => slab(a - 0.05, Z.b - 1.95, a + 0.05, Z.b - 1.85, 0, 2.36, '#8d8573')), ...K.door(E, 2.25, 3.1, 0.05, 2.1, { frame: WHITE, leaf: '#8f8d86' }),
    ...scrolled(K, [[1.8, 1.5, 0.1], [5.0, 1.5, 0.1], [5.0, 0.1, 0.1]], 1.0), ...dustbin(K, 3.0, 1.95, '#2c2f33'), ...dustbin(K, 3.75, 1.95, '#2f5a3a'), ...shrub(K, 2.2, 1.05, 0.25, 0.4, 2430), ...shrub(K, 4.5, 1.1, 0.28, 0.45, 2431),
    slab(5.12, -3.0, 5.22, -2.9, 0, 2.3, '#77705f'), slab(6.98, -3.0, 7.08, -2.9, 0, 2.3, '#77705f'), slab(5.12, -3.04, 7.08, -2.86, 2.24, 2.36, '#77705f'),
  ];
};
export default {
  osm: NO_243.osm, name: '243 Beverley Street', style: 'blank', wall: GREY, roof: RED, trim: MOULD, glass: GLASS, surface: 'stucco', mortar: SEAM,
  doors: [{ wall: K.ab(0.68, 0), width: 0.75, height: 2.0, shape: 'rect' }], roofParts: [...roof(), ...woodwork(), ...front(), ...porch(), ...rest(), ...yards(K, NO_243, [WALK, EARTH, '#82695e']), ...K.joinery()],
} satisfies BuildingProfile;
