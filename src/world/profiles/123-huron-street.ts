import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, LINING, nearOnly, painted, range, shrub, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { canted, pillar } from './kit/cecil-south-row.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { H123 as H, NO_123 } from './kit/huron-baldwin-plan.ts';
import { chainLink } from './kit/huron-baldwin-yard.ts';
import { number as digits } from './kit/spadina-bloor-signs.ts';
import { cutRoof, peak, slatted, verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const STUCCO = '#c9c8c4', SEAM = '#bdbcb8', BROWN = '#3f2c28', GREY = '#70767c', RED = { tiles: '#653f38', line: '#53322d' }, SLATE = '#5f6266', TRIM = '#cfcecb', FLAT = '#4d5055', STEP = '#7a3a35';
const K = houseKit(NO_123, { brick: STUCCO, mortar: SEAM, frame: BROWN, sill: BROWN, surface: 'stucco' }), { slab, hull, on } = K, M = H.main, X = H.cross, P = H.porch, R = H.rear, E = H.end;
const F = K.lift(K.front(M.a0, M.a1, M.b1), 0.02), B = K.lift(K.front(H.bay[1]![0], H.bay[2]![0], H.bay[1]![1]), 0.02), N = K.lift(K.west(M.a0, M.b0, M.b1), 0.02), NX = K.lift(K.west(X.a0, X.b0, X.b1), 0.02), S = K.lift(K.east(X.a1, X.b0, -16.5), 0.02);
const win = (W: Side, p: number, q: number, y0: number, y1: number, rail = 0.45): RoofPart => { const l = Math.min(p, q), r = Math.max(p, q); K.sash(W, l + 0.11, r - 0.11, y0 + 0.06, y1 - 0.12, { rail }); return on(W, l, r, y0 - 0.02, y1, 0.025, BROWN); };
const hood = (W: Side, p: number, q: number, y: number): RoofPart[] => { const s0 = Math.min(W.s(p), W.s(q)) - 0.12, s1 = Math.max(W.s(p), W.s(q)) + 0.12, c = (s0 + s1) / 2; return nearOnly([W.F.solid([[s0, y], [s1, y], [s1, y + 0.05], [c, y + 0.32], [s0, y + 0.05]], -0.03, 0.09, TRIM)]); };
const eave = (path: readonly AB[], y: number, out: number): RoofPart[] => [K.course(path, y - 0.2, y + 0.02, out, TRIM), K.course(path, y - 0.24, y - 0.19, out - 0.03, LINING), K.course(path, y - 0.42, y - 0.24, 0.12, TRIM)];

const front = (): RoofPart[] => {
  const G = H.gable, g = K.lift(K.front(G.a - G.half, G.a + G.half, -6.9), 0.05), c = g.s(G.a), arc = range(7).map((i) => { const u = i / 6; return [H.bow[0]![0] - 0.12 + (H.bow[3]![0] - H.bow[0]![0] + 0.24) * u, 6.88 + 0.26 * (1 - (2 * u - 1) ** 2)] as const; }), cap = (b: number, y: number): P3[] => arc.map(([a, h]): P3 => [a, b, h + y]);
  return [
    win(B, -4.12, -3.1, 5.0, 7.0), on(B, -5.4, -4.34, 4.25, 7.0, 0.03, BROWN), on(B, -5.28, -4.46, 6.15, 6.9, 0.05, '#b9bab8'), on(B, -5.28, -4.46, 4.3, 6.05, 0.06, '#35302e'), ...nearOnly([on(B, -5.08, -4.66, 5.1, 5.9, 0.07, GLASS)]), on(B, -4.34, -4.12, 4.3, 7.0, 0.05, TRIM), on(B, -5.65, -2.85, 7.03, 7.2, 0.14, TRIM),
    win(B, -5.42, -4.5, 1.1, 3.25), win(B, -4.12, -3.2, 1.1, 3.25), ...([[0, 1], [2, 3]] as const).map(([i, j]) => { const W = K.lift({ F: K.side(H.bay[i]!, H.bay[j]!).F, s: (x) => x }, 0.03); return win(W, 0.13, 0.6, 1.1, 3.1); }),
    hull(BROWN, ...H.bow.flatMap(([a, b]): P3[] => [[a, b + 0.03, 4.3], [a, b + 0.03, 6.72]])), ...((): RoofPart[] => { const { near, far } = canted(K, H.bow, 0.05); for (const W of [near, far]) K.sash(W, 0.15, 0.56, 4.75, 6.5, { sill: false, rail: 0.3 }); return []; })(), on(K.lift(K.front(-9.3, -8.1, -6.95), 0.03), -9.12, -8.28, 4.3, 6.45, 0.05, '#4c3730'), on(K.lift(K.front(-9.3, -8.1, -6.95), 0.03), -8.92, -8.48, 5.35, 6.2, 0.065, '#a9aaa4'),
    hull(TRIM, ...cap(-6.78, 0), ...cap(-7.42, 0), ...cap(-6.78, -0.18).slice(0, 1), ...cap(-6.78, -0.18).slice(-1), ...cap(-7.42, -0.18).slice(0, 1), ...cap(-7.42, -0.18).slice(-1)),
    ...peak(K, [G.a - G.half, -6.9], [G.a + G.half, -6.9], { at: G.a, half: G.half, foot: G.foot, y: G.y }, G.foot + 0.02, STUCCO, 'stucco', SEAM), ...([-1, 1] as const).flatMap((j) => K.slope([[G.a + j * G.half, -6.45, G.foot], [G.a, -6.45, G.y], [G.a, -11.4, G.y], [G.a + j * G.half, -7.0, G.foot]], RED.tiles, RED.line, 0.13)), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, -6.4, -6.88, TRIM, 0.3),
    g.F.solid([[c - 0.98, 8.12], [c + 0.98, 8.12], [c + 0.98, 9.95], [c - 0.98, 9.95]], -0.03, 0.02, BROWN), ...((): RoofPart[] => { for (const d of [-0.47, 0.47]) K.sash(K.lift(g, 0.02), G.a + d - 0.32, G.a + d + 0.32, 8.25, 9.82, { rail: 0.4, sill: false }); return []; })(),
    ...K.door(F, -8.92, -7.98, P.floor, 3.2, { frame: BROWN, leaf: '#3a322f', panes: [[0.12, 0.42, 0.88, 0.95]] }), win(F, -7.62, -6.86, 1.25, 3.05), ...hood(F, -7.62, -6.86, 3.1), ...hood(F, -9.0, -7.9, 3.56), ...nearOnly(digits(F.F, F.s(-8.45) - 0.24, 3.3, 0.2, '123', '#3a3735', 0.07)),
    ...((): RoofPart[] => { const q = H.room, W = K.lift({ F: K.side(q[2]!, q[3]!).F, s: (x) => x }, 0.03), V = K.lift(K.west(q[0]![0], q[0]![1], q[1]![1]), 0.02); return [win(W, 0.55, 1.35, 1.2, 3.1), win(V, -7.2, -6.5, 1.2, 3.1), ...hood(V, -7.2, -6.5, 3.14)]; })(),
    K.course([[M.a0, X.b1], [M.a0, M.b1]], 0, 0.95, 0.05, GREY, 'rough-stone', '#62686e'), ...K.pipe(F, -6.95, 4.3, 7.4, TRIM),
  ];
};
const porch = (): RoofPart[] => {
  const y = P.y, e = 0.42, white = '#cfcdc7', mid = P.step, col = (a: number, b: number): RoofPart[] => pillar(K, a, b, 1.55, P.beam, white, undefined, 0.15), pier = (a0: number, a1: number, b: number): RoofPart[] => [slab(a0, b - 0.52, a1, b, 0, 1.43, GREY), slab(a0 - 0.05, b - 0.57, a1 + 0.05, b + 0.05, 1.43, 1.56, white)];
  const frieze = (l: AB, r: AB): RoofPart[] => { const W = K.side(l, r), L = W.F.length, n = Math.round(L / 0.17); return [W.F.solid([[0, P.beam], [L, P.beam], [L, y - 0.05], [0, y - 0.05]], -0.16, 0, white), ...nearOnly(range(n - 1).map((i) => W.F.solid([[((i + 1) * L) / n - 0.008, P.beam + 0.03], [((i + 1) * L) / n + 0.008, P.beam + 0.03], [((i + 1) * L) / n + 0.008, y - 0.08], [((i + 1) * L) / n - 0.008, y - 0.08]], 0, 0.006, '#8d8e8c')))]; };
  const top = (a0: number, a1: number, b: number): RoofPart[] => [slab(a0, -7.45, a1, b, y - 0.03, y + 0.09, TRIM), slab(a0 + 0.06, -7.45, a1 - 0.06, b - 0.06, y + 0.08, y + 0.13, '#3f4144'), slab(a0 + 0.1, -7.45, a1 - 0.1, b - 0.1, y - 0.1, y - 0.04, LINING)];
  const [s0, s1] = H.steps, iron = (p: readonly P3[]): RoofPart[] => K.fence(p, 0.98, IRON, { pitch: 0.13, width: 0.018, thick: 0.03 }), d = y + 0.13;
  return [
    slab(P.a0, -7.4, mid, P.b, P.floor - 0.14, P.floor, '#6d3b37'), slab(mid, -7.4, P.a1, P.back, P.floor - 0.14, P.floor, '#6d3b37'), slab(P.a0 + 0.06, -7.4, P.a1 - 0.06, P.back - 0.12, 0, P.floor - 0.14, '#4a4038'),
    ...top(P.a0 - e, mid + 0.1, P.b + e), ...top(mid, P.a1 + e, P.back + e), ...frieze([P.a0, P.b], [mid, P.b]), ...frieze([mid, P.back], [P.a1, P.back]), ...frieze([P.a0, -6.0], [P.a0, P.b]), ...frieze([P.a1, P.back], [P.a1, -7.4]),
    ...pier(P.a0, P.a0 + 0.92, P.b), ...pier(mid - 0.86, mid + 0.02, P.b), ...pier(P.a1 - 0.8, P.a1, P.back), ...[P.a0 + 0.22, P.a0 + 0.7, mid - 0.64, mid - 0.2].flatMap((a) => col(a, P.b - 0.25)), ...[P.a1 - 0.58, P.a1 - 0.2].flatMap((a) => col(a, P.back - 0.25)),
    ...K.fence([[mid, P.back - 0.15, P.floor], [P.a1 - 0.8, P.back - 0.15, P.floor]], 0.72, white, { pitch: 0.11, width: 0.04, thick: 0.05, rail: 0.07 }), ...K.fence([[P.a1 - 0.12, P.back - 0.5, P.floor], [P.a1 - 0.12, -7.4, P.floor]], 0.72, white, { pitch: 0.11, width: 0.04, thick: 0.05, rail: 0.07 }),
    ...K.flight(s0, s1, P.b, P.floor, 5, 0.3, STEP, '#8a4a44'), ...[s0 - 0.03, s1 + 0.03].flatMap((a) => K.fence([[a, P.b, P.floor], [a, P.b + 1.4, 0.05]], 0.85, white, { pitch: 0.2, width: 0.05, thick: 0.06, rail: 0.08 })),
    ...((): RoofPart[] => { const W = K.front(mid, P.a1 - 0.8, P.back - 0.12).F, n = Math.floor((W.length - 0.55) / 0.16); return nearOnly(painted(W, range(n).flatMap((i) => [[[i * 0.16, 0.05], [i * 0.16 + 0.03, 0.05], [i * 0.16 + 0.63, 0.65], [i * 0.16 + 0.6, 0.65]], [[i * 0.16 + 0.6, 0.05], [i * 0.16 + 0.63, 0.05], [i * 0.16 + 0.03, 0.65], [i * 0.16, 0.65]]] as const), '#8a6a5e', 0.01)); })(),
    ...iron([[P.a0 - 0.2, -7.4, d], [P.a0 - 0.2, P.b + 0.2, d], [mid - 0.02, P.b + 0.2, d], [mid - 0.02, P.back + 0.2, d], [P.a1 + 0.2, P.back + 0.2, d], [P.a1 + 0.2, -7.4, d]]), hull('#7d7466', ...[mid - 0.05, mid].flatMap((a): P3[] => [[a, -6.95, d], [a, P.b, d], [a, -6.95, d + 1.75], [a, P.b, d + 1.05]])), ...nearOnly([slab(-8.0, -5.6, -7.1, -5.0, d, d + 0.75, '#2c2d2f')]),
  ];
};
const roof = (): RoofPart[] => {
  const ex = 0.5, f0 = X.c - H.cross.half, f1 = X.c + H.cross.half, dorm = (W: Side, n: (u: number, v: number) => AB, u0: number, u1: number, v: number, v1: number, y0: number, y1: number, face: string, lights: number, wins: boolean): RoofPart[] => {
    const q = (u: number, t: number, y: number): P3 => [...n(u, t), y] as P3; if (wins) K.sash(W, u0 + 0.3, u1 - 0.3, y0 + 0.4, y1 - 0.18, { lights, sill: false });
    return [hull(face, ...[u0, u1].flatMap((u) => [v, v1].flatMap((t) => [q(u, t, y0), q(u, t, y1)]))), hull(TRIM, ...[u0 - 0.2, u1 + 0.2].flatMap((u) => [q(u, v + Math.sign(v - v1) * 0.3, y1), q(u, v + Math.sign(v - v1) * 0.3, y1 + 0.12), q(u, v1, y1 + 0.25), q(u, v1, y1 + 0.35)])), hull(RED.tiles, ...[u0 - 0.15, u1 + 0.15].flatMap((u) => [q(u, v + Math.sign(v - v1) * 0.25, y1 + 0.1), q(u, v + Math.sign(v - v1) * 0.25, y1 + 0.16), q(u, v1, y1 + 0.33), q(u, v1, y1 + 0.4)]))];
  };
  const west = K.lift(K.west(-10.6, -12.8, -10.4), 0.03), east = K.lift(K.east(-1.95, -14.7, -12.4), 0.03), rear = K.lift(K.back(-8.6, -6.4, -22.0), 0.03), chim = { a: -3.6, b: -21.1 };
  return [
    ...cutRoof(K, { eaves: [M.a0 - ex, X.c - 0.1, M.a1 + ex, M.b1 + ex], y0: H.eave, deck: [H.deck.a0, X.c - 0.05, H.deck.a1, H.deck.b1], y1: H.deck.y }, RED.tiles, RED.line, '#8b8f92'), slab(-6.8, -15.2, -6.1, -14.5, H.deck.y, H.deck.y + 0.22, FLAT),
    ...K.pitched('a', X.c, f0, f1, X.a0 - 0.45, X.a1 + 0.5, X.y, H.eave, RED.tiles, RED.line, { thick: 0.16, pitch: 0.2 }),
    ...([[X.a0, -1], [X.a1, 1]] as const).flatMap(([a, k]) => {
      const W = K.lift(k > 0 ? K.east(a, f0, f1) : K.west(a, f0, f1), 0.05), l: AB = k > 0 ? [a, f1] : [a, f0], r: AB = k > 0 ? [a, f0] : [a, f1], o = a + k * 0.5; for (const d of [-0.42, 0.42]) K.sash(K.lift(W, 0.02), X.c + d - 0.3, X.c + d + 0.3, 8.85, 10.25, { rail: 0.4, sill: false });
      return [
        ...peak(K, l, r, { at: X.c, half: X.half, foot: H.eave, y: X.y }, H.eave + 0.02, STUCCO, 'stucco', SEAM), on(W, X.c - 0.86, X.c + 0.86, 8.72, 10.36, 0.02, BROWN), on(W, X.c - 0.95, X.c + 0.95, 10.36, 10.46, 0.2, TRIM), ...nearOnly([-0.86, 0, 0.86].map((d) => on(W, X.c + d - 0.06, X.c + d + 0.06, 10.05, 10.4, 0.2, TRIM))),
        ...([f0, f1] as const).flatMap((f) => [hull(TRIM, ...[o, o - k * 0.07].flatMap((u): P3[] => [[u, f, H.eave + 0.02], [u, X.c, X.y + 0.03], [u, f, H.eave - 0.24], [u, X.c, X.y - 0.3]])), hull(LINING, ...[o - k * 0.05, a].flatMap((u): P3[] => [0.17, 0.2].flatMap((t): P3[] => [[u, X.c, X.y - t], [u, f + Math.sign(X.c - f) * 0.05, H.eave - t + 0.05]])))]),
        hull(TRIM, ...[f0 + 0.05, f1 - 0.05].flatMap((b): P3[] => [[a, b, H.eave - 0.22], [o, b, H.eave - 0.22], [o, b, H.eave], [a, b, H.eave + 0.16]])), slab(Math.min(a, o - k * 0.03), f0 + 0.08, Math.max(a, o - k * 0.03), f1 - 0.08, H.eave - 0.26, H.eave - 0.21, LINING),
      ];
    }),
    ...eave([[M.a0, X.b1], [M.a0, M.b1], [H.bay[0]![0], M.b1], H.bay[1]!, H.bay[2]!, [H.bay[3]![0], M.b1], [M.a1, M.b1], [M.a1, -15.5]], H.eave, 0.54), slab(X.a0 - 0.45, X.b1, M.a0, X.b1 + 0.36, H.eave - 0.22, H.eave - 0.02, TRIM), slab(X.a0 - 0.4, X.b1, M.a0, X.b1 + 0.33, H.eave - 0.27, H.eave - 0.21, LINING), slab(-8.3, X.b0 - 0.75, X.a1 + 0.45, X.b0, H.eave - 0.22, H.eave - 0.02, TRIM), slab(-8.3, X.b0 - 0.7, X.a1 + 0.4, X.b0, H.eave - 0.27, H.eave - 0.21, LINING),
    ...dorm(west, (u, v) => [v, u], -12.75, -10.45, -10.6, -8.6, 8.9, 10.5, BROWN, 2, true), ...dorm(east, (u, v) => [v, u], -14.65, -12.45, -1.95, -3.9, 8.9, 10.5, '#5d3d38', 2, true), ...dorm(rear, (u, v) => [u, v], -8.55, -6.45, -22.0, -20.0, 8.0, 10.6, STUCCO, 1, false), ...K.door(rear, -7.9, -7.0, 8.05, 10.1, { frame: BROWN, leaf: '#4c3730', panes: [[0.15, 0.4, 0.85, 0.93]] }),
    ...K.stack(chim.a, chim.b, 1.05, 0.72, 9.2, 13.2, '#8a4a3a', '#a0665a', '#7a4638', 2), slab(chim.a - 0.62, chim.b - 0.42, chim.a + 0.62, chim.b + 0.42, 9.2, 10.4, '#8f8b80'), ...nearOnly([[-9.2, -10.0], [-3.0, -9.6], [-5.6, -20.6]].map(([a, b]) => slab(a! - 0.09, b! - 0.09, a! + 0.09, b! + 0.09, 9.8, 11.4, '#4a4c4e'))),
  ];
};
const sides = (): RoofPart[] => {
  const W = K.lift(K.front(X.a0, M.a0, X.b1), 0.02), O = K.lift(K.back(-8.3, X.a1, X.b0), 0.02), T = K.lift(K.east(M.a1, M.b0, M.b1), 0.02), D = H.side, white = '#cfcdc7';
  return [
    win(N, -15.3, -14.1, 4.7, 7.0), win(W, -13.05, -11.95, 4.75, 6.95), win(NX, -21.15, -19.95, 5.15, 7.1), win(NX, -19.2, -18.35, 5.2, 7.05), win(NX, -17.55, -16.55, 4.05, 6.6), win(NX, -21.15, -19.95, 1.5, 4.1), win(S, -20.2, -18.1, 5.05, 7.3, 0.35), on(S, -19.23, -19.07, 5.1, 7.2, 0.14, TRIM), win(S, -20.3, -18.7, 1.6, 3.7), win(O, -2.05, -1.45, 5.1, 7.2), win(O, -5.2, -4.2, 4.9, 6.9), win(O, -5.4, -4.2, 1.5, 3.5), win(T, -14.6, -13.6, 4.8, 6.6), win(T, -14.6, -13.6, 1.5, 3.3),
    K.course([[-14.1, X.b0], [X.a0, X.b0], [X.a0, X.b1], [M.a0, X.b1]], 0, 1.0, 0.05, GREY, 'rough-stone', '#62686e'), K.course([[X.a1, -16.5], [X.a1, X.b0], [-8.3, X.b0]], 0, 0.9, 0.05, GREY, 'rough-stone', '#62686e'), ...nearOnly([on(NX, -20.9, -20.2, 0.15, 0.6, 0.07, '#33302f'), on(N, -12.4, -11.6, 0.2, 0.65, 0.07, '#33302f')]),
    ...K.door(NX, -17.55, -16.55, D.floor, 3.1, { frame: BROWN, leaf: '#4c3730' }), slab(D.a, D.b0, X.a0, D.b1, D.floor - 0.12, D.floor, STEP), slab(D.a + 0.06, D.b0 + 0.06, X.a0, D.b1 - 0.02, 0, D.floor - 0.12, '#5b3531'), ...K.flight(D.a, X.a0 - 0.05, D.b1, D.floor, 5, 0.28, STEP, '#8a4a44'),
    ...K.fence([[X.a0 - 0.05, D.b0 + 0.05, D.floor], [D.a + 0.05, D.b0 + 0.05, D.floor], [D.a + 0.05, D.b1, D.floor], [D.a + 0.05, D.b1 + 1.2, 0.1]], 0.95, white, { pitch: 0.12, width: 0.045, thick: 0.05, rail: 0.08 }), ...K.pipe(NX, -21.9, 0.4, 7.4, '#8f9294'), ...K.pipe(N, -15.35, 0.4, 7.4, TRIM),
  ];
};
const back = (): RoofPart[] => {
  const n = K.lift(K.west(R.a0, R.b0, X.b0), 0.02), s = K.lift(K.east(R.a1, R.b0, X.b0), 0.02), en = K.lift(K.west(E.a0, E.b0, R.b0), 0.02), es = K.lift(K.east(E.a1, E.b0, R.b0), 0.02), eb = K.lift(K.back(E.a0, E.a1, E.b0), 0.02), y = R.eave, iron = '#26282a';
  const slope = (a: number, k: 1 | -1, tiles: string, line: string): RoofPart[] => K.slope([[a + k * 0.32, R.b0, y], [a + k * 0.32, X.b0, y], [a - k * 0.05, X.b0, R.top - 0.05], [a - k * 0.05, R.b0, R.top - 0.05]], tiles, line, 0.06), up = K.lift(n, 0.2);
  K.sash(up, -23.9, -22.6, 8.9, 9.95, { lights: 2, sill: false }); K.sash(up, -26.4, -25.6, 8.1, 9.95, { sill: false });
  const x0 = -15.75, x1 = R.a0 - 0.1, run = (b0: number, b1: number, y0: number, y1: number): RoofPart[] => { const c = Math.round(Math.abs(y1 - y0) / 0.24); return [...[x0, x1 - 0.06].map((a) => hull(iron, ...[a, a + 0.05].flatMap((p): P3[] => [[p, b0, y0], [p, b0, y0 - 0.22], [p, b1, y1], [p, b1, y1 - 0.22]]))), ...nearOnly(range(c).map((i) => { const u = (i + 0.5) / c, b = b0 + (b1 - b0) * u, h = y0 + (y1 - y0) * u; return slab(x0, b - 0.13, x1, b + 0.13, h - 0.03, h, iron); })), ...K.fence([[x0, b0, y0], [x0, b1, y1]], 0.95, iron, { pitch: 0.6, width: 0.03, thick: 0.04 })]; };
  const landing = (b0: number, b1: number, h: number): RoofPart[] => [slab(x0, b0, x1, b1, h - 0.08, h, iron), ...K.fence([[x0, b1, h], [x0, b0, h]], 1.0, iron, { pitch: 0.5, width: 0.03, thick: 0.04 })];
  return [
    ...deck(K, R.a0 + 0.2, R.b0, R.in + 0.2, X.b0 + 1.2, R.top, FLAT, TRIM, 0.12), ...slope(R.a0, -1, SLATE, '#4d5054'), ...K.slope([[R.a1 + 0.32, R.b0, y], [R.a1 + 0.32, X.b0, y], [R.in, X.b0, y + 0.85], [R.in, R.b0, y + 0.85]], RED.tiles, RED.line, 0.08), hull(STUCCO, [R.in, R.b0 + 0.02, y], [R.a1 + 0.1, R.b0 + 0.02, y], [R.in, R.b0 + 0.02, y + 0.75], [R.in, R.b0 + 0.1, y], [R.a1 + 0.1, R.b0 + 0.1, y], [R.in, R.b0 + 0.1, y + 0.75]), win(K.lift(K.east(R.in, R.b0, X.b0), 0.02), -26.4, -25.2, 8.75, 9.9), ...eave([[R.a0, R.b0], [R.a0, X.b0]], y, 0.4), ...eave([[R.a1, X.b0], [R.a1, R.b0]], y, 0.3), slab(R.a0 + 0.1, R.b0 - 0.08, R.in - 0.05, R.b0 + 0.05, y, R.top - 0.1, SLATE), slab(R.a0 + 0.1, X.b0 - 0.02, R.a0 + 0.15, X.b0 + 1.0, y, R.top - 0.1, SLATE),
    ...deck(K, E.a0 - 0.2, E.b0 - 0.25, E.a1 + 0.2, R.b0, E.top, FLAT, TRIM, 0.08), win(s, -26.6, -25.7, 5.0, 7.0), win(s, -26.6, -25.7, 1.6, 3.6), win(es, -30.4, -29.3, 5.2, 6.9), win(es, -30.4, -29.3, 1.6, 3.7), win(eb, -13.2, -12.2, 4.95, 6.7), win(eb, -10.8, -9.6, 4.95, 6.7),
    slab(E.a0 - 0.1, E.b0 - 0.95, E.a1 + 0.1, E.b0, 3.75, 3.95, TRIM), ...slatted(K, [E.a1 + 0.05, E.b0 - 0.9], [E.a0 - 0.05, E.b0 - 0.9], 0.95, 4, '#8f897d').map((p) => lift(p, 3.95)), ...nearOnly(painted(eb.F, scrawl(eb.s(-10.0), eb.s(-13.2), 0.6, 2.5, 5, 0.11, 91), '#2e3032', 0.01)), ...nearOnly(painted(eb.F, scrawl(eb.s(-9.0), eb.s(-10.0), 1.4, 2.3, 3, 0.04, 97), '#476c97', 0.012)),
    slab(E.a0 - 0.75, -30.9, E.a0, -29.6, 0, 0.18, '#a09c93'), slab(E.a0 - 0.42, -30.8, E.a0, -29.7, 0.18, 0.34, '#a09c93'), ...K.door(en, -30.7, -29.8, 0.34, 2.6, { frame: BROWN, leaf: '#4c3730', panes: [[0.15, 0.45, 0.85, 0.92]] }),
    ...run(-22.9, -28.0, 0.05, 4.0), ...landing(-29.3, -28.0, 4.0), ...run(-28.0, -25.0, 4.05, 7.75), ...landing(-25.0, -23.9, 7.78), ...[-23.95, -25.0, -28.05, -29.25].map((b) => slab(x0, b - 0.04, x0 + 0.08, b + 0.04, 0, b > -26 ? 7.7 : 3.95, iron)),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-9.2, -2.55, -7.85, 6.7, '#a09c93'), slab(-15.95, -14.35, -14.65, -13.6, 0, 0.12, '#a09c93'), slab(-16.05, -28.0, R.a0, -22.9, 0, 0.12, '#a09c93'), ...[-17.4, -14.4, -11.4, -5.6, -2.6].map((a) => K.bed(a, 6.2)), ...[-13, -9.4, -5.8, -2.2, 1.4].map((b) => K.bed(-18.2, b)),
  ...chainLink(K, [[-9.5, 7, 0], [-18.8, 7, 0], [-18.8, -13.6, 0]]), ...chainLink(K, [[-7.6, 7, 0], [-1.6, 7, 0]]), ...shrub(K, -7.0, -2.9, 0.65, 1.3, 31), ...shrub(K, -10.4, -2.9, 0.5, 0.9, 33), ...shrub(K, -14.4, 5.6, 0.95, 1.8, 35), ...shrub(K, -4.0, 5.9, 0.75, 1.1, 37), ...shrub(K, -5.7, 5.9, 0.7, 1.0, 39),
];
const lift = (p: RoofPart, h: number): RoofPart => (p.type === 'crystal' ? { ...p, corners: p.corners.map(([x, y, z]) => [x, y + h, z] as const) } : p);

export default {
  osm: NO_123.osm, name: '123 Huron Street', style: 'blank', wall: STUCCO, roof: RED.tiles, trim: WHITE, glass: GLASS, surface: 'stucco', mortar: SEAM,
  doors: [{ wall: K.ab(-8.45, M.b1), width: 0.8, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...roof(), ...sides(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
