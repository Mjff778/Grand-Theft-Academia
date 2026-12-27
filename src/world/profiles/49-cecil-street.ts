import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { H49 as H, NO_49 } from './kit/cecil-east-plan.ts';
import { pillar, timbers } from './kit/cecil-south-row.ts';
import { bayLights } from './kit/ross-gables.ts';
import { lit, peak } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#6b483c', SEAM = '#836153', STONE = '#a39c8a', SCALES = '#6d2f2b', SCALE_LINE = '#532421', BLACK = '#26282a', PLASTER = '#c3c0b7', WHITE = '#cfcdc6', SLATE = '#6b6d6a', SLATE_LINE = '#5b5d5a';
const K = houseKit(NO_49, { brick: BRICK, mortar: SEAM, frame: BLACK, sill: STONE }), { slab, hull, on } = K, F = H.front, S = K.lift(K.front(H.a0, H.a1, H.wall), 0.02), W = K.lift(K.east(H.end, H.back, H.joint), 0.02);
const head = (R: Side, p: number, q: number, y: number): RoofPart => on(R, p - 0.14, q + 0.14, y + 0.02, y + 0.26, 0.06, STONE);

const front = (): RoofPart[] => {
  const quoins = (p: number, q: number, y0: number, y1: number): RoofPart[] => [on(S, p - 0.24, q + 0.24, y0 - 0.02, y1 + 0.24, 0.04, STONE, 0), ...nearOnly([on(S, p - 0.42, q + 0.42, y1 - 0.5, y1 - 0.22, 0.045, STONE, 0), on(S, p - 0.42, q + 0.42, y0 + 0.22, y0 + 0.5, 0.045, STONE, 0)])];
  const crest = (q: readonly AB[]): RoofPart[] => { const c = (q[1]![0] + q[2]![0]) / 2, T = K.front(q[0]![0], q[3]![0], q[1]![1]); return [
    K.course(q, 4.3, 4.62, 0.07, STONE), K.course(q, 4.62, 4.8, 0.17, STONE), ...nearOnly([K.course(q, 4.52, 4.6, 0.1, '#8b8474')]), hull('#7d796d', ...q.flatMap(([a, b]): P3[] => [[a, b, 4.72], [a, b, 4.84]])),
    ...([[-0.95, -0.62, 5.12], [-0.62, -0.36, 5.0], [-0.36, 0.36, 5.3], [0.36, 0.62, 5.0], [0.62, 0.95, 5.12]] as const).map(([u, v, y]) => on(T, c + u, c + v, 4.78, y, 0.08, STONE, -0.14)), ...([[0, 1], [2, 3]] as const).map(([i, j]) => { const R = K.side(q[i]!, q[j]!), l = R.F.length; return R.F.solid([[0, 4.78], [l, 4.78], [l, i ? 5.18 : 5.05], [0, i ? 5.05 : 5.18]], -0.12, 0.08, STONE); }),
  ]; };
  const bays = H.bays.flatMap((q) => [...bayLights(K, q, [[2.42, 4.24]], { half: 0.44, side: 0.27, frame: BLACK, sill: false, rail: 0.55 }, 0.02), K.course(q, 2.22, 2.4, 0.1, STONE), K.course(q, 2.86, 3.04, 0.025, STONE), K.course(q, 3.46, 3.64, 0.025, STONE), ...crest(q)]);
  const w0 = H.a0 + 0.02, w1 = H.a1 - 0.02, m = (F.y - F.foot) / F.half, up = (y: number): number => (F.y - 0.16 - y) / m, G = K.lift(S, 0.09);
  return [
    ...bays, ...([[169.25, 171.5], [174.65, 176.8]] as const).flatMap(([p, q]) => [...quoins(p, q, 5.95, 7.68), ...lit(K, K.lift(S, 0.05), p, q, 5.95, 7.68, 7.1, BLACK, { lights: 3, sill: STONE, stained: true })]),
    hull(SCALES, ...[H.wall, H.wall - 0.2].flatMap((b): P3[] => [[Math.max(w0, F.a - up(8.2)), b, 8.2], [Math.min(w1, F.a + up(8.2)), b, 8.2], [F.a - up(11.5), b, 11.5], [F.a + up(11.5), b, 11.5]])), ...K.rows([w0, H.wall], [w1, H.wall], 8.2, 11.5, 14, (y) => [Math.max(w0, F.a - up(y) + 0.14), Math.min(w1, F.a + up(y) - 0.14)], { out: 0.06, depth: 0.14, colour: SCALES, kind: 'fishscale', mortar: SCALE_LINE }),
    slab(H.a0 - 0.1, H.wall, H.a1 + 0.2, H.wall + 0.22, 7.98, 8.2, BLACK), ...lit(K, G, 170.9, 172.05, 9.1, 10.7, 10.1, BLACK, { lights: 2 }), ...lit(K, G, 174.05, 175.7, 9.0, 10.6, 10.0, BLACK, { lights: 3 }),
    ...nearOnly([on(S, 173.35, 173.42, 2.0, 8.0, 0.05, '#4d3a33'), ...([[174.7, 175.4], [176.1, 176.8]] as const).flatMap(([p, q]) => [on(S, p - 0.1, q + 0.1, 1.05, 1.3, 0.98, STONE, 0.85), on(S, p, q, 0.3, 1.05, 0.96, '#33302d', 0.85)]), on(S, 171.75, 172.35, 0.3, 0.95, 0.96, '#8b7448', 0.85), on(S, 171.65, 172.45, 0.97, 1.2, 0.98, STONE, 0.85)]),
    ...((): RoofPart[] => { const T = K.lift(K.front(H.bays[0]![1]![0], H.bays[0]![2]![0], -2.0), 0.02), s = T.s(170.98), arc = (r: number): Pt[] => [[s - r, 0.2], [s + r, 0.2], ...range(7).map((i): Pt => [s + r * Math.cos((i * Math.PI) / 6), 0.62 + r * Math.sin((i * Math.PI) / 6)])]; return nearOnly([T.F.solid(arc(0.6), -0.05, 0.02, '#58392f'), T.F.solid(arc(0.44), -0.05, 0.035, '#8b7448'), T.F.solid([[s - 0.1, 1.05], [s + 0.1, 1.05], [s + 0.15, 1.4], [s - 0.15, 1.4]], -0.05, 0.06, STONE)]); })(),
  ];
};
const west = (): RoofPart[] => {
  const oval = (b: number, y: number): RoofPart[] => { const s = W.s(b), at = (r: number, h: number): Pt[] => range(10).map((i) => [s + r * Math.cos(i * 0.6283), y + h * Math.sin(i * 0.6283)]); return [on(W, b - 0.62, b + 0.62, y - 0.1, y + 0.1, 0.03, STONE), on(W, b - 0.1, b + 0.1, y - 0.85, y + 0.85, 0.03, STONE), W.F.solid(at(0.36, 0.55), -0.03, 0.05, BLACK), ...nearOnly(painted(W.F, [at(0.24, 0.42)], '#39424a', 0.056))]; };
  for (const y of [2.68, 6.0]) for (const [p, q] of [[-9.15, -8.52], [-10.3, -9.7]] as const) K.sash(W, p, q, y, y + 1.32);
  K.sash(W, -14.05, -12.3, 5.75, 7.43, { lights: 2 }); K.sash(W, -9.5, -9.0, 8.73, 9.8); K.sash(W, -11.95, -10.2, 8.77, 10.15, { lights: 3, rail: 0.75 }); K.sash(W, -13.1, -12.62, 8.86, 9.95);
  const o = H.oriel, mid = K.lift(K.side(o[1]!, o[2]!), 0.03), R = H.ridge, y0 = 10.45, g = K.lift(W, 0.03), m = (R.y - H.eave) / 5.2, hw = (y: number): number => (R.y - 0.35 - y) / m, c = R.b;
  const V = [H.end, H.joint] as AB, Z = [H.end, H.back] as AB;
  return [
    ...oval(-7.45, 6.85), ...oval(-7.45, 3.35), ...nearOnly([...[4.0, 7.32].flatMap((y) => [head(W, -9.15, -8.52, y), head(W, -10.3, -9.7, y)]), head(W, -14.05, -12.3, 7.43), head(W, -9.5, -9.0, 9.8), head(W, -13.1, -12.62, 9.95)]),
    ...peak(K, V, Z, { at: c, half: 5.25, foot: H.eave, y: R.y }, H.eave - 0.12, BRICK, 'brick', SEAM),
    g.F.solid([[g.s(c) - hw(y0), y0], [g.s(c) + hw(y0), y0], [g.s(c), R.y - 0.38]], -0.05, 0.03, PLASTER),
    ...timbers(K.lift(g, 0.03), [[c - hw(y0) - 0.1, y0, c + hw(y0) + 0.1, y0, 0.2], [c - hw(11.65), 11.65, c + hw(11.65), 11.65, 0.14], [c, y0, c, R.y - 0.5, 0.15], ...([-1, 1] as const).flatMap((j) => [...[0.55, 1.1, 1.65, 2.2].map((x) => [c + j * x, y0, c + j * x, Math.min(11.65, y0 + (hw(y0) - x) * m), 0.12] as const), ...[0.0, 0.45, 0.9].map((x) => [c + j * x, 11.7 + x * 0.1, c + j * (x + 0.62), Math.min(12.35, R.y - 0.5 - (x + 0.62) * m), 0.1] as const)])], 0.05, BLACK),
    hull(PLASTER, ...o.flatMap(([a, b]): P3[] => [[a, b, 1.3], [a, b, 2.42]]), [H.end - 0.1, o[0]![1], 1.3], [H.end - 0.1, o[3]![1], 1.3]), hull(BLACK, ...o.flatMap(([a, b]): P3[] => [[a, b, 2.4], [a, b, 4.42]])), ...bayLights(K, o, [[2.52, 4.28]], { half: 0.88, side: 0.27, at: (o[1]![1] + o[2]![1]) / 2, frame: BLACK, sill: false, lights: 2, rail: 0 }, 0.02),
    K.course(o, 1.24, 1.4, 0.05, BLACK), K.course(o, 2.3, 2.46, 0.06, BLACK), K.course(o, 1.82, 1.92, 0.03, BLACK), ...nearOnly(range(4).map((i) => on(mid, -12.0 - i * 0.6, -12.1 - i * 0.6, 1.35, 2.35, 0.03, BLACK))), K.course(o, 4.34, 4.5, 0.2, BLACK), hull(SLATE, ...o.map(([a, b]): P3 => [a + 0.2, b + (b > -12.9 ? 0.2 : -0.2), 4.5]), [H.end - 0.05, o[0]![1] + 0.2, 4.5], [H.end - 0.05, o[3]![1] - 0.2, 4.5], [H.end - 0.02, -12.4, 5.12], [H.end - 0.02, -13.4, 5.12]),
    ...nearOnly([[-9.95, -9.05], [-13.65, -12.65]].flatMap(([p, q]) => [on(W, p!, q!, 0.38, 1.05, 0.05, '#33302d'), on(W, p! - 0.12, q! + 0.12, 1.07, 1.32, 0.06, STONE)])), ...K.pipe(W, -15.4, 0.3, 8.2, '#8e8b84'), ...K.pipe(W, -6.75, 0.3, 8.0, BLACK),
  ];
};
const roof = (): RoofPart[] => {
  const e = H.wall + 0.38, c = F.half * ((F.y - F.clip) / (F.y - F.foot)), A = F.a, b = H.ridge.b, line = SLATE_LINE, low = K.lift(K.front(A - F.half, A + F.half, e), 0.02), dorm = ([[174.4, 1.15], [171.7, 0.98], [169.3, 0.8]] as const).flatMap(([a, h], i) => {
    const y0 = 9.05, y1 = 11.0, f = -15.75, D = K.lift(K.back(a - h, a + h, f), 0.03), skin = i < 2 ? WHITE : '#3a3d40'; K.sash(D, a - h + 0.18, a + h - 0.18, 9.45, 10.7, { lights: i < 2 ? 3 : 2, frame: WHITE, sill: false }); return [slab(a - h, f, a + h, -13.2, y0, y1, skin), slab(a - h - 0.14, f - 0.2, a + h + 0.14, -13.4, y1, y1 + 0.14, i < 2 ? '#8b8680' : '#2f3235')];
  });
  return [
    ...K.pitched('a', b, H.foot.back, H.foot.front, H.a0 - 0.22, H.end + 0.42, H.ridge.y, H.eave - 0.05, SLATE, line, { thick: 0.18, pitch: 0.2 }),
    ...([-1, 1] as const).flatMap((j) => K.slope([[A + j * F.half, e, F.foot], [A + j * c, e, F.clip], [A, F.tip, F.y], [A, b, F.y], [A + j * F.half, b + 4, F.foot]], SLATE, line, 0.16)), ...K.slope([[A - c, e, F.clip], [A + c, e, F.clip], [A, F.tip, F.y]], SLATE, line, 0.14),
    ...([-1, 1] as const).map((j) => low.F.solid([[low.s(A + j * (F.half + 0.04)), F.foot], [low.s(A + j * c), F.clip + 0.03], [low.s(A + j * c), F.clip - 0.24], [low.s(A + j * (F.half + 0.04)), F.foot - 0.26]], -0.04, 0.04, BLACK)), slab(A - c - 0.05, e - 0.02, A + c + 0.05, e + 0.06, F.clip - 0.2, F.clip + 0.03, BLACK), hull('#3a3c3e', ...[H.wall, e].flatMap((v): P3[] => [[A - c, v, F.clip - 0.16], [A + c, v, F.clip - 0.16], [A - c, v, F.clip - 0.12], [A + c, v, F.clip - 0.12]])),
    ...peak(K, [H.a0, H.back], [H.a0, H.joint], { at: b, half: 5.25, foot: H.eave, y: H.ridge.y }, H.eave - 0.12, BRICK, 'brick', SEAM), ...([[H.end + 0.44, BLACK, 1], [H.a0 - 0.24, WHITE, -1]] as const).flatMap(([a, col, k]) => ([H.foot.front, H.foot.back] as const).map((f) => hull(col, ...[a, a - k * 0.06].flatMap((u): P3[] => [[u, f, H.eave - 0.05], [u, b, H.ridge.y + 0.03], [u, f, H.eave - 0.33], [u, b, H.ridge.y - 0.27]])))),
    slab(H.a0 - 0.2, H.foot.back - 0.02, H.end + 0.4, H.foot.back + 0.05, H.eave - 0.24, H.eave - 0.03, BLACK), slab(H.a0, H.back, H.end, H.back + 0.2, 7.6, H.eave, BRICK), ...dorm, ...K.stack(172.65, -5.1, 1.05, 0.75, 12.4, 15.0, '#7d5040', '#8b6759', '#7b5040', 0), ...nearOnly([[176.2, -9.0], [177.6, -8.2], [170.2, -9.4]].map(([a, d]) => slab(a! - 0.1, d! - 0.1, a! + 0.1, d! + 0.1, 11, d! === -9.4 ? 12.3 : d! === -9.0 ? 12.5 : 11.8, BLACK))),
  ];
};
const loggia = (): RoofPart[] => {
  const L = H.loggia, a0 = H.a1 - 0.05, a1 = L.a1, w = K.lift(K.east(a1, L.b0, L.b1), 0.02), n = K.lift(K.front(a0, a1, L.b1), 0.02), ring: readonly AB[] = [[a0, L.b1], [a1, L.b1], [a1, L.b0]], y = L.floor;
  K.sash(w, -6.35, -3.3, L.sill + 0.08, 7.42, { lights: 4, rail: 0.68, sill: false }); K.sash(n, a0 + 0.2, a1 - 0.18, L.sill + 0.08, 7.42, { lights: 2, rail: 0.68, sill: false });
  return [
    slab(a0, L.b0, a1, L.b1, L.panel, L.top, PLASTER), slab(a0, L.b0, a1 + 0.02, L.b1 + 0.02, L.sill + 0.02, 7.45, BLACK), K.course(ring, L.panel - 0.5, L.panel - 0.02, 0.05, BLACK), K.course(ring, L.panel, L.panel + 0.14, 0.07, BLACK), K.course(ring, L.sill - 0.1, L.sill + 0.04, 0.07, BLACK), K.course(ring, 5.12, 5.24, 0.035, BLACK), K.course(ring, 7.42, L.top + 0.05, 0.08, BLACK), slab(a0, L.b0, a1, L.b1, L.panel - 0.06, L.panel, '#5a4a3f'),
    ...nearOnly([...[-6.45, -5.5, -4.6, -3.75, -3.15].map((b) => on(w, b - 0.06, b + 0.06, L.panel, L.sill, 0.035, BLACK)), ...[a0 + 0.1, a0 + 1.1, a1 - 0.06].map((a) => on(n, a - 0.06, a + 0.06, L.panel, L.sill, 0.035, BLACK))]),
    ...K.slope([[a0 - 0.1, L.b1 + 0.35, 8.55], [a0 - 0.1, L.b0 - 0.1, 8.55], [a1 + 0.4, L.b0 - 0.1, 7.62], [a1 + 0.4, L.b1 + 0.35, 7.62]], SLATE, SLATE_LINE, 0.12), hull(PLASTER, ...[L.b1 + 0.01, L.b1 - 0.1].flatMap((b): P3[] => [[a0, b, L.top], [a1, b, L.top], [a0, b, 8.4]])),
    slab(a0, L.b0, a1, L.b1, 0, y, '#8f8a80'), K.block4(a1 - 0.3, L.b0, a1, L.b1 - 0.45, 0, 2.02, BRICK, 'brick', SEAM), slab(a1 - 0.36, L.b0, a1 + 0.06, L.b1 - 0.45, 2.02, 2.16, STONE), ...pillar(K, a1 - 0.24, L.b1 - 0.24, 2.5, L.panel - 0.48, WHITE, [BRICK, SEAM, STONE], 0.14, 0.46),
    ...K.flight(178.4, 179.8, L.b1, y, 6, 0.28, '#98938a', '#a7a298'), ...K.door(K.lift(K.front(a0, a1, L.b0), 0.02), 178.5, 179.5, y, 3.5, { frame: BLACK, leaf: '#4b3a30', light: 0.4, panes: [[0.2, 0.45, 0.8, 0.95]] }),
  ];
};
const porch = (): RoofPart[] => {
  const P = H.porch, w = H.wall, y = P.floor, e = P.b + 0.4, l = P.a0 - 0.3, r = P.a1 + 0.35, y0 = 4.72, y1 = 5.85, low: P3[] = [[l, w, y0], [l, e, y0], [r, e, y0], [r, w, y0]], top: P3[] = [[H.a0 + 0.35, w + 0.05, y1], [r - 0.95, w + 0.05, y1]], pier = [BRICK, SEAM, STONE] as const;
  return [
    slab(P.a0, w, P.a1, P.b, y - 0.24, y, '#6c675f'), slab(P.a0 + 0.1, w, P.a1 - 0.1, P.b - 0.12, 0, y - 0.24, '#3b3a38'), ...[P.a0 + 0.22, P.a1 - 0.22].flatMap((a) => pillar(K, a, P.b - 0.22, 2.62, P.beam, WHITE, pier, 0.15, 0.46)), ...pillar(K, P.a0 + 0.22, w + 0.3, 2.62, P.beam, WHITE, pier, 0.15, 0.44),
    slab(P.a0, P.b - 0.4, P.a1, P.b - 0.06, P.beam, y0 - 0.02, BLACK), slab(P.a0, w, P.a0 + 0.34, P.b - 0.3, P.beam, y0 - 0.02, BLACK), slab(P.a1 - 0.34, w, P.a1, P.b - 0.3, P.beam, y0 - 0.02, BLACK), slab(l + 0.05, w, r - 0.05, e - 0.05, y0 - 0.06, y0, '#3a3633'),
    hull(SLATE, ...low, ...top, ...low.map(([a, b]): P3 => [a, b, y0 - 0.05])), K.slates([[low[1]!, low[2]!, top[1]!, top[0]!], [low[0]!, low[1]!, top[0]!], [low[2]!, low[3]!, top[1]!]], 0.19, SLATE_LINE), K.course([[l, w], [l, e], [r, e], [r, w]], y0 - 0.14, y0 + 0.02, 0.03, BLACK),
    ...K.flight(167.42, 168.62, P.b, y, 7, 0.27, '#6c675f', '#7d786f'), ...[167.46, 168.58].flatMap((a) => K.fence([[a, P.b, y], [a, P.b + 1.6, 0.2]], 0.92, IRON, { pitch: 0.13, width: 0.04 })), ...K.fence([[168.66, P.b - 0.1, y], [169.15, P.b - 0.1, y]], 0.95, IRON, { pitch: 0.13, width: 0.05 }), ...K.fence([[P.a1 - 0.06, P.b - 0.5, y], [P.a1 - 0.06, w, y]], 0.95, IRON, { pitch: 0.13, width: 0.05 }),
    ...K.fence([[168.7, P.b - 0.08, 0], [169.12, P.b - 0.08, 0]], 1.1, '#7b8580', { pitch: 0.09, width: 0.035, posts: false }), ...K.door(S, 167.85, 168.85, y, 3.75, { frame: BLACK, leaf: '#3f322b', light: 0.45, panes: [[0.2, 0.4, 0.8, 0.95]] }),
  ];
};
const back = (): RoofPart[] => {
  const L = H.lean, B = K.lift(K.back(H.a0, H.end, H.back), 0.02), C = K.lift(K.back(L.a0, L.a1, L.b), 0.08), y0 = 3.2, y1 = 4.95; for (const a of [169.6, 172.6, 176.2, 179.0]) K.sash(B, a - 0.45, a + 0.45, 5.8, 7.4); for (const a of [170.0, 173.0]) K.sash(C, a - 0.5, a + 0.5, 1.2, 2.5, { sill: false });
  return [
    ...K.slope([[L.a0 - 0.2, L.b - 0.25, y0], [L.a1 + 0.1, L.b - 0.25, y0], [L.a1 + 0.1, H.back, y1], [L.a0 - 0.2, H.back, y1]], SLATE, SLATE_LINE, 0.12), K.course([[L.a1, H.back], [L.a1, L.b], [L.a0, L.b], [L.a0, H.back]], 0, 3.1, 0.07, '#6d665c', 'shingle', '#59534a'), hull('#6d665c', [L.a0, L.b, 3.0], [L.a1, L.b, 3.0], [L.a0, H.back, 3.0], [L.a1, H.back, 3.0], [L.a0, H.back, y1 - 0.13], [L.a1, H.back, y1 - 0.13]),
    ...deck(K, L.a1, L.b - 0.4, 179.0, H.back, 5.05, '#5b5e60', BLACK, 0.12), slab(L.a1 + 0.1, L.b - 0.3, 178.9, H.back, 4.85, 4.95, BLACK), slab(L.a1, L.b, 178.8, H.back, 0, 0.3, '#8f8a80'), ...[175.9, 178.5].flatMap((a) => pillar(K, a, L.b + 0.25, 2.3, 4.88, WHITE, [BRICK, SEAM, STONE], 0.14, 0.44)), ...K.door(B, 176.6, 177.5, 0.3, 2.5, { frame: BLACK, leaf: '#4b3a30' }),
  ];
};

export default {
  osm: NO_49.osm, name: '49 Cecil Street', style: 'blank', wall: BRICK, roof: SLATE, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(168.35, H.wall), width: 1.0, height: 3.7, shape: 'rect' }],
  roofParts: [...front(), ...west(), ...roof(), ...loggia(), ...porch(), ...back(), ...shrub(K, 177.3, -0.6, 0.7, 1.9, 21), ...shrub(K, 173.4, -0.9, 0.55, 1.5, 23), ...K.joinery()],
} satisfies BuildingProfile;
