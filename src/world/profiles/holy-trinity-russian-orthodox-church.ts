import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { bar, disc, GLASS, houseKit, IRON, nearOnly, painted, range, ringStones, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { CHURCH as C, NO_23 } from './kit/henry-east-plan.ts';
import { arch, BRICK, corbels, cross, greatWindow, JOINT, lantern, METAL, portal, slit, STONE, WHITE } from './kit/holy-trinity-pieces.ts';

const K = houseKit(NO_23, { brick: BRICK, mortar: JOINT, frame: WHITE, sill: STONE }), { slab, hull, course } = K, m = C.mid, T = C.tower, stone = (path: readonly (readonly [number, number])[], y0: number, y1: number, out: number): RoofPart => course(path, y0, y1, out, STONE);
const wall = K.front(T.n1, T.s0, C.wall), porch = K.front(T.n1, T.s0, C.porch), W = wall.F, P = porch.F, w = (a: number): number => wall.s(a), p = (a: number): number => porch.s(a);
const DOORS = [m - 2.75, m, m + 2.75], fy = C.floor, DARK = '#40302a', ROOF = '#a4a8a4', LEAD = '#8f918d';

function tower(a0: number, a1: number, out: 1 | -1): RoofPart[] {
  const F = K.front(a0, a1, C.front).F, L = F.length, c = L / 2, side = out > 0 ? K.east(a1, T.b, C.front) : K.west(a0, T.b, C.front), inner = out > 0 ? K.west(a0, C.porch, C.front) : K.east(a1, C.porch, C.front), high = out > 0 ? K.west(a0, C.wall, C.front) : K.east(a1, C.wall, C.front);
  const strip = (p0: readonly [number, number], p1: readonly [number, number], y0: number, y1: number): RoofPart => course([p0, p1], y0, y1, 0.08, BRICK, 'brick', JOINT), ring = [[a0, C.front], [a1, C.front], [a1, T.b], [a0, T.b], [a0, C.front]] as const;
  const S = side.F, sc = S.length / 2, I = high.F, ic = I.length / 2;
  return [
    strip([a0, C.front], [a0 + 0.72, C.front], 4.6, 15.9), strip([a1 - 0.72, C.front], [a1, C.front], 4.6, 15.9), ...corbels(F, 0.72, L - 0.72, 15.72, 5), stone(ring, 15.86, 16.06, 0.16), slab(a0, T.b, a1, C.front, 15.88, 16.0, LEAD),
    ...slit(F, c, 12.3, 0.42, 1.65), ...slit(F, c, 8.55, 0.44, 1.85), ...slit(F, c, 5.2, 0.4, 1.6, 2), ...([[0.72, 1.05], [1.45, L - 1.45], [L - 1.05, L - 0.72]] as const).map(([s0, s1]) => bar(F, s0, s1, 7.72, 7.88, 0.05, STONE)),
    ...slit(S, sc, 12.3, 0.42, 1.65), ...slit(S, sc, 8.55, 0.44, 1.85), ...slit(S, sc, 5.2, 0.4, 1.6), ...corbels(S, 0.6, S.length - 0.6, 15.72, 5), ...slit(I, ic + 0.6, 12.3, 0.36, 1.5), ...slit(I, ic + 0.6, 8.9, 0.36, 1.6), ...corbels(I, 0.4, I.length - 0.6, 15.72, 6),
    ...portal(F, c, 1.9, 0.1, 2.35, 2.45), ...ringStones(F, c, 1.94, 2.45, '#6d3b31', { deep: 0.42, out: 0.07, k: 13, t0: 0 }), ...nearOnly(ringStones(F, c, 2.8, 2.45, '#8a4f42', { deep: 0.08, out: 0.09, k: 13, t0: 0 })), ...[-1, 1].map((k) => bar(F, c + k * 1.17 - 0.2, c + k * 1.17 + 0.2, 2.28, 2.5, 0.09, STONE)),
    ...[[0, c - 0.97], [c + 0.97, L]].map(([s0, s1]) => bar(F, s0! - (s0 ? 0 : 0.1), s1! + (s0 ? 0.1 : 0), 0, 0.95, 0.12, STONE)), bar(S, 0, S.length, 0, 0.95, 0.12, STONE), bar(inner.F, 0, inner.F.length, 0, 0.95, 0.12, STONE), bar(F, c - 0.97, c + 0.97, 0, 0.12, 0.3, '#8f8b81'),
    ...nearOnly([bar(F, c - 0.09, c + 0.09, 4.02, 4.32, 0.2, '#2b2a28', 0.05)]), ...lantern(K, (a0 + a1) / 2, (T.b + C.front) / 2, 16.0),
  ];
}

const front = (): RoofPart[] => {
  const L = P.length, spring = 4.28, n = 19, g = L / n;
  return [
    ...([[-4.21, -3.62], [-1.88, -0.87], [0.87, 1.88], [3.62, 4.21]] as const).map(([u, v]) => bar(P, p(m + u), p(m + v), fy - 0.05, spring, 0.09, STONE)), ...DOORS.flatMap((a) => [...ringStones(P, p(a), 1.76, spring, STONE, { deep: 0.6, out: 0.14, k: 11, t0: 0 }), ...portal(P, p(a), 1.76, fy, 3.98, spring)]),
    ...nearOnly([-1, 1].flatMap((k) => range(4).map((i) => bar(P, Math.min(p(m + k * 4.18), p(m + k * 4.42)), Math.max(p(m + k * 4.18), p(m + k * 4.42)), fy + 0.15 + i * 0.68, fy + 0.5 + i * 0.68, 0.06, STONE)))),
    ...[-1, 1].flatMap((k) => { const s = p(m + k * 4.66); return [bar(P, s - 0.26, s + 0.26, 2.62, 3.4, 0.05, STONE), F0(s), bar(P, s - 0.32, s + 0.32, 2.5, 2.64, 0.12, STONE)]; }),
    bar(P, 0, p(m - 4.2), spring - 0.12, spring + 0.1, 0.1, STONE), bar(P, p(m + 4.2), L, spring - 0.12, spring + 0.1, 0.1, STONE), ...[-1, 1].map((k) => bar(P, p(m + k * 4.6) - 0.12, p(m + k * 4.6) + 0.12, 5.55, 5.75, 0.05, STONE)), ...[-1.375, 1.375].flatMap((d) => nearOnly([bar(P, p(m + d) - 0.09, p(m + d) + 0.09, 5.3, 5.66, 0.3, '#2b2a28', 0.1), bar(P, p(m + d) - 0.02, p(m + d) + 0.02, 5.66, 5.85, 0.16, '#2b2a28')])), bar(P, p(m - 1.375) - 0.22, p(m - 1.375) + 0.22, 2.75, 3.4, 0.11, '#5b3230'),
    stone([[T.n1, C.porch], [T.s0, C.porch]], 6.12, 6.34, 0.14), slab(T.n1, C.porch - 0.3, T.s0, C.porch, 6.3, 7.06, BRICK), slab(T.n1, C.porch - 0.36, T.s0, C.porch + 0.1, 7.05, 7.24, STONE), ...range(n).map((i) => P.solid(arch(g * (i + 0.5), 6.42, 0.3, 6.72, 6), 0, 0.012, '#3f2c27')), ...nearOnly(range(n + 1).map((i) => bar(P, Math.max(0, g * i - 0.05), Math.min(L, g * i + 0.05), 6.66, 6.74, 0.03, STONE))),
  ];
};
const F0 = (s: number): RoofPart => P.solid(arch(s, 2.66, 0.24, 3.2, 6), 0, 0.07, GLASS);

const gable = (): RoofPart[] => {
  const b = C.wall, rows = K.rows([T.n1, b], [T.s0, b], C.roof - 0.05, 16.35, 7, (y) => (y < 15.02 ? [T.n1, T.s0] : [m - 3.7 + ((y - 15) / 1.4) * 2.65, m + 3.7 - ((y - 15) / 1.4) * 2.65]), { out: 0, depth: 0.35 });
  const cope = (k: number): RoofPart => hull(STONE, ...[b + 0.12, b - 0.45].flatMap((v): P3[] => [[m + k * 3.75, v, 14.98], [m + k * 3.75, v, 15.16], [m + k * 0.98, v, 16.42], [m + k * 0.98, v, 16.6]]));
  return [
    ...rows, hull(BRICK, ...[b - 0.03, b - 0.3].flatMap((v): P3[] => [[m - 3.72, v, 15.0], [m + 3.72, v, 15.0], [m - 1.0, v, 16.42], [m + 1.0, v, 16.42]])), ...[-1, 1].flatMap((k) => [cope(k), slab(Math.min(m + k * 3.7, k < 0 ? T.n1 : T.s0), b - 0.45, Math.max(m + k * 3.7, k < 0 ? T.n1 : T.s0), b + 0.12, 14.98, 15.16, STONE)]), slab(m - 1.02, b - 0.4, m + 1.02, b, 16.3, 16.72, BRICK), slab(m - 1.1, b - 0.45, m + 1.1, b + 0.12, 16.7, 16.88, STONE), ...cross(K, m, b - 0.16, 16.86, 1.75),
    ...greatWindow(W, w(m), 6.4, 10.62, 2.38, { deep: 0.92 }), bar(W, 0, w(m) - 3.2, 10.5, 10.72, 0.07, STONE), bar(W, w(m) + 3.2, W.length, 10.5, 10.72, 0.07, STONE),
    ...nearOnly([-1, 1].flatMap((k) => range(7).map((i) => { const d = 1.35 + i * 0.52, y = Math.max(14.6, 16.02 - (d - 1.0) * 0.5); return W.solid(arch(w(m + k * d), y - 0.3, 0.36, y - 0.12, 6), 0, 0.03, '#5d342c'); }))),
    W.solid(arch(w(m), 14.4, 1.7, 15.2, 12), -0.05, 0.06, STONE), W.solid(arch(w(m), 14.5, 1.5, 15.2, 12), 0, 0.08, '#b79a4e'), ...nearOnly([...painted(W, [[-0.48, '#36568a'], [0, '#8a3a3c'], [0.48, '#46724f']].map(([d]) => disc(w(m) + (d as number), 15.02, 0.2, 8)), '#c9a45c', 0.09), ...([[-0.48, '#36568a'], [0, '#8a3a3c'], [0.48, '#46724f']] as const).flatMap(([d, colour]) => [W.solid([[w(m) + d - 0.21, 14.55], [w(m) + d + 0.21, 14.55], [w(m) + d + 0.13, 14.96], [w(m) + d - 0.13, 14.96]], 0, 0.092, colour), W.solid(disc(w(m) + d, 15.04, 0.09, 6), 0, 0.1, '#8c6446')]), bar(W, w(m) - 0.5, w(m) + 0.5, 14.55, 14.7, 0.1, '#c4bba4')]),
  ];
};

function flank(a: number, k: 1 | -1): RoofPart[] {
  const S = k > 0 ? K.east(a, C.back, C.wall) : K.west(a, C.back, C.wall), F = S.F, d = C.dome.b, [l, r] = k > 0 ? [[a, C.wall], [a, C.back]] as const : [[a, C.back], [a, C.wall]] as const, rise = 1.15, half = 6.2, u = k > 0 ? [a - 0.35, a + 0.1] : [a - 0.1, a + 0.35];
  for (const b of [-2.9, -16.3]) K.sash(K.lift(S, 0), b - 0.7, b + 0.7, 7.5, 9.0, { lights: 2 }); K.sash(S, 0.05 - 0.75, 0.05 - 0.05, 7.5, 9.0); for (const b of [-2.9, -6.6, -12.6, -16.3]) { K.sash(S, b - 0.55, b + 0.55, 5.1, 6.7, { lights: 2 }); K.sash(S, b - 0.45, b + 0.45, 1.4, 3.1); }
  return [
    ...K.rows(l, r, C.rim, C.rim + rise, 5, (y) => { const h = half * (1 - (y - C.rim) / rise) + 0.25; return [d - h, d + h]; }, { out: 0, depth: 0.3 }), ...[-1, 1].map((j) => hull(STONE, ...u.flatMap((v): P3[] => [[v, d + j * half, C.rim - 0.02], [v, d + j * half, C.rim + 0.16], [v, d, C.rim + rise], [v, d, C.rim + rise + 0.18]]))),
    hull(BRICK, ...[a - k * 0.03, a - k * 0.28].flatMap((v): P3[] => [[v, d - half, C.rim], [v, d + half, C.rim], [v, d, C.rim + rise + 0.02]])), ...greatWindow(F, S.s(d), 7.4, 10.3, 1.95, { deep: 0.3, jamb: 0.22, out: 0.08 }), stone([l, r], 4.4, 4.64, 0.06), stone([l, r], 0, 0.6, 0.08),
  ];
}

const dome = (): RoofPart[] => {
  const D = C.dome, n = 24, h = D.y1 - D.y0, ring = range(7).map((i): [number, number] => { const t = (i / 6) * 1.5; return [D.y0 + h * Math.sin(t), D.r * Math.cos(t)]; });
  return [...turned(K, m, D.b, [[C.roof, D.r + 0.45], [D.y0 - 0.1, D.r + 0.4], [D.y0 + 0.05, D.r]], '#8f918e', n), ...turned(K, m, D.b, ring, METAL, n), ...turned(K, m, D.b, [[D.y1 - 0.1, 0.42], [D.y1 + 0.12, 0.4], [D.y1 + 0.3, 0.26], [D.y1 + 0.55, 0.05]], '#a08a52', 8),
    ...range(8).map((i) => { const t = ((i + 0.5) * Math.PI) / 4, u = Math.cos(t), v = Math.sin(t), at = (r: number, s: number, y: number): P3 => [m + u * r - v * s, D.b + v * r + u * s, y]; return hull('#b4b3ad', at(D.r + 0.12, -0.3, D.y0), at(D.r + 0.12, 0.3, D.y0), at(D.r + 0.12, -0.3, D.y0 + 0.75), at(D.r + 0.12, 0.3, D.y0 + 0.75), at(D.r + 0.12, 0, D.y0 + 1.0), at(D.r - 0.9, -0.3, D.y0), at(D.r - 0.9, 0.3, D.y0), at(D.r - 0.9, 0, D.y0 + 1.0)); })];
};

const wing = (): RoofPart[] => {
  const [a0, a1, b0, b1] = [T.n0, T.s1, C.end, C.back], S = K.back(a0, a1, b0), F = S.F, G = C.garage, south = K.east(G.a1, G.b0, G.b1), end = K.back(C.a0, C.a1, b1), wd = (a: number, r: number, y0: number, y1: number, lights = 1): void => K.sash(S, a - r, a + r, y0, y1, { lights });
  for (const [a, r, n] of [[88.4, 0.45, 1], [89.9, 0.45, 1], [93.0, 0.65, 2], [96.4, 0.85, 2], [100.6, 0.45, 1], [103.2, 0.45, 1]] as const) wd(a, r, 6.0, 7.4, n); for (const a of [88.6, 95.2, 99.4, 102.0]) wd(a, 0.55, 3.0, 4.7); for (const a of [96.4, 98.0]) wd(a, 0.45, 0.35, 1.0);
  return [
    slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1, C.low - 0.02, C.low + 0.08, ROOF), course([[a0, b1], [a0, b0], [a1, b0], [a1, b1]].slice().reverse() as unknown as readonly (readonly [number, number])[], C.low - 0.25, C.low + 0.12, 0.12, '#77716a'), ...[a0, a1].map((a) => hull(BRICK, ...[a - 0.15, a + 0.15].flatMap((v): P3[] => [[v, b1, C.low], [v, b0 + 0.05, C.low], [v, b1, C.low + 1.1], [v, b0 + 2.4, C.low + 0.35], [v, b0 + 0.05, C.low + 0.3]]))),
    bar(F, S.s(91.4) - 0.62, S.s(91.4) + 0.62, 3.6, C.low, 0.3, BRICK), bar(F, S.s(97.4) - 0.62, S.s(97.4) + 0.62, 2.4, 4.7, 0.08, '#81493d'), bar(F, S.s(97.4) - 0.75, S.s(97.4) + 0.75, 4.7, 4.85, 0.16, '#8f8c86'),
    ...[90.5, 96.4, 102.2].map((a) => slab(a - 0.45, b1 - 1.4, a + 0.45, b1 - 0.6, C.low, C.low + 0.7, '#b3b4b0')),
    ...((): RoofPart[] => { const s = end.s(m), y = 10.4, E = end.F; return [E.solid(arch(s, y - 0.2, 3.6, y, 12), -0.05, 0.05, WHITE), E.solid(arch(s, y - 0.06, 3.3, y, 12), 0, 0.07, '#3c4650'), ...nearOnly(range(4).map((i) => { const t = ((i + 1) * Math.PI) / 5; return E.solid([[s - 0.04, y], [s + 0.04, y], [s + 1.65 * Math.cos(t) + 0.04, y + 1.65 * Math.sin(t)], [s + 1.65 * Math.cos(t) - 0.04, y + 1.65 * Math.sin(t)]] as Pt[], 0, 0.09, WHITE); }))]; })(),
    ...nearOnly([...range(11).map((i) => slab(103.5 - i * 0.28 - 0.14, b0 - 1.0, 103.5 - i * 0.28 + 0.14, b0 - 0.1, 2.9 - i * 0.26, 2.94 - i * 0.26, IRON)), slab(103.6, b0 - 1.0, 105.0, b0 - 0.05, 2.94, 3.0, IRON), ...K.fence([[105.0, b0 - 0.98, 3.0], [103.6, b0 - 0.98, 3.0], [100.6, b0 - 0.98, 0.15]], 0.95, IRON, { pitch: 0.3, width: 0.02 })]), ...K.door(S, 103.9, 104.8, 3.0, 5.0, { frame: DARK, leaf: '#4a3a33' }),
    slab(G.a0 + 0.05, G.b0 + 0.05, G.a1 - 0.05, G.b1 - 0.05, G.top - 0.02, G.top + 0.06, '#7d736a'), stone([[G.a0, G.b1], [G.a1, G.b1], [G.a1, G.b0], [G.a0, G.b0], [G.a0, G.b1]], G.top - 0.35, G.top + 0.1, 0.05), course([[G.a0, G.b0], [G.a0, G.b1]], 0, 1.9, 0.03, '#8d867b', 'stone', '#7c766c'), bar(south.F, 0.45, south.F.length - 0.45, 0, 2.3, 0.04, WHITE), bar(south.F, 0.6, south.F.length - 0.6, 0.02, 2.15, 0.06, '#2d2e30'), ...nearOnly(range(3).map((i) => bar(south.F, 0.6, south.F.length - 0.6, 0.53 * (i + 1) - 0.012, 0.53 * (i + 1) + 0.012, 0.07, '#1f2021'))),
  ];
};

const steps = (): RoofPart[] => {
  const n = 9, up = fy / n, edge = 5.75, tread = 0.4, half = 4.94, S = '#97938a';
  const rail = (a: number): RoofPart[] => K.fence([[a, edge - 0.3, fy], [a, edge, fy], [a, edge + tread * (n - 1), up]], 0.9, IRON, { pitch: 0.8, width: 0.04, thick: 0.045 });
  return [
    slab(m - half, C.porch - 0.05, m + half, edge, 0, fy, S), ...range(n - 1).map((i) => { const h = half + 0.09 * (i + 1); return slab(m - h, edge - 0.15, m + h, edge + tread * (i + 1), 0, fy - up * (i + 1), S); }), ...nearOnly(range(n).map((i) => slab(m - half - 0.09 * i + 0.02, edge + tread * i - 0.06, m + half + 0.09 * i - 0.02, edge + tread * i + 0.01, fy - up * i - 0.05, fy - up * i + 0.004, '#aaa69c'))),
    ...rail(m - 1.3), ...rail(m + 1.3), slab(87.0, C.porch, 105.9, 12.25, 0, 0.1, '#99958c'),
    ...K.fence([[87.2, 12.1, 0.02], [m - 1.6, 12.1, 0.02]], 1.35, IRON, { pitch: 0.17, width: 0.02, thick: 0.03 }), ...K.fence([[m + 1.6, 12.1, 0.02], [105.8, 12.1, 0.02]], 1.35, IRON, { pitch: 0.17, width: 0.02, thick: 0.03 }), ...[-1, 1].map((k) => slab(m + k * 1.6 - 0.05, 12.05, m + k * 1.6 + 0.05, 12.15, 0, 1.6, IRON)),
  ];
};

const doors = [...DOORS.map((a) => ({ wall: K.ab(a, C.porch), width: 1.6, height: 4.0, shape: 'rect' as const })), ...[(T.n0 + T.n1) / 2, (T.s0 + T.s1) / 2].map((a) => ({ wall: K.ab(a, C.front), width: 1.7, height: 2.5, shape: 'rect' as const }))];
export default {
  osm: NO_23.osm, name: 'Holy Trinity Russian Orthodox Church', style: 'blank', wall: BRICK, roof: ROOF, trim: STONE, glass: GLASS, surface: 'brick', mortar: JOINT, doors,
  roofParts: [
    ...tower(T.n0, T.n1, -1), ...tower(T.s0, T.s1, 1), ...front(), ...gable(), ...flank(C.a0, -1), ...flank(C.a1, 1), ...dome(), ...wing(), ...steps(),
    course([[C.a1, C.wall], [C.a1, C.back], [C.a0, C.back], [C.a0, C.wall]], C.roof - 0.1, C.rim, 0.02, BRICK, 'brick', JOINT, { depth: 0.32 }), stone([[C.a1, C.wall], [C.a1, C.back], [C.a0, C.back], [C.a0, C.wall]], C.rim - 0.02, C.rim + 0.14, 0.1), slab(C.a0 + 0.3, C.back + 0.3, C.a1 - 0.3, C.wall - 0.3, C.roof - 0.02, C.roof + 0.06, ROOF), slab(T.n1, C.wall, T.s0, C.porch - 0.3, C.deck - 0.02, C.deck + 0.05, '#8b8982'),
    ...K.stack(91.75, -0.75, 0.75, 0.75, C.roof, 16.9, BRICK, JOINT, STONE, 0), ...K.joinery(),
  ],
} satisfies BuildingProfile;
