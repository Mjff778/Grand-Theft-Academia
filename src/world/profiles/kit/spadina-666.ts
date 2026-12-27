import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { NO_666, T666 as T } from './spadina-sussex-plan.ts';
import { panes, type Light } from './shop-walls.ts';

export const CONCRETE = '#b3aea3', BROWN = '#4d3830', RAIL = '#6d6e74', FRAME = '#8d8a83', GLASS = '#46525b';
const MORTAR = '#6a554b', LINE = '#9a948a', SOFFIT = '#a9acb8', K = houseKit(NO_666, { brick: BROWN, mortar: MORTAR, frame: FRAME, sill: false }), { slab, hull } = K;
function balconies(k: 1 | -1): RoofPart[] {
  const wall = k > 0 ? T.front : T.back, edge = k > 0 ? T.edge : T.rear, lo = Math.min(wall, edge), hi = Math.max(wall, edge), p0 = Math.min(edge - k * 0.12, edge - k * 0.05), p1 = Math.max(edge - k * 0.12, edge - k * 0.05);
  const F = (k > 0 ? K.front(T.c0, T.c1, edge - 0.05) : K.back(T.c0, T.c1, edge + 0.05)).F, L = T.c1 - T.c0;
  return [
    ...range(24).flatMap((i): RoofPart[] => { const y = T.first + i * T.floor; return [slab(T.c0, lo, T.c1, hi, y - 0.2, y, SOFFIT), slab(T.c0, p0, T.c1, p1, y + 0.1, y + 1.08, RAIL)]; }),
    ...T.fins.map((a) => slab(a - 0.12, lo, a + 0.12, k > 0 ? hi + 0.06 : hi, 0, T.top, CONCRETE)).map((p, i) => (k > 0 ? p : slab(T.fins[i]! - 0.12, lo - 0.06, T.fins[i]! + 0.12, hi, 0, T.top, CONCRETE))), slab(T.c0 - 0.1, lo - (k > 0 ? 0 : 0.1), T.c1 + 0.1, hi + (k > 0 ? 0.1 : 0), T.top - 0.35, T.top + 0.25, CONCRETE),
    ...nearOnly(range(k > 0 ? 4 : 2).flatMap((i) => { const y = T.first + i * T.floor; return painted(F, range(Math.floor(L / 0.42)).map((j): Pt[] => { const s = 0.2 + j * 0.42; return [[s, y + 0.12], [s + 0.09, y + 0.12], [s + 0.09, y + 1.06], [s, y + 1.06]]; }), '#55565b', 0.02); })),
  ];
}
function flank(S: Side): RoofPart[] {
  const F = S.F, L = F.length, top = T.end.top, out = 0.12, cols = [0.95, 2.25, 3.75, 5.2].map((s) => (s * L) / 6.4), rows = range(23);
  return [
    { type: 'wallCourse', path: [F.at(0, 0.07), F.at(L, 0.07)], y: 0, height: top, depth: 0.09, colour: BROWN, surface: 'brick', mortar: MORTAR, closed: false },
    ...cols.map((c, i): RoofPart => ({ ...bar(F, c - 0.36, c + 0.36, 3.3, top - 0.6, out, '#3b2c27'), glass: i % 2 ? '#a7adac' : GLASS, bands: rows.map((r) => { const y = T.first + r * T.floor + 0.65; return { from: F.at3(c, out, y), to: F.at3(c, out, y + 1.45), width: 0.5 }; }) })),
    panes(F, cols.map((c): Light => [c, 0.6, 0.9, 2.5]), FRAME, GLASS, [1], 0.09), ...nearOnly(painted(F, rows.map((r): Pt[] => { const y = T.first + r * T.floor; return [[0, y - 0.1], [L, y - 0.1], [L, y + 0.08], [0, y + 0.08]]; }), LINE, 0.15)),
  ];
}
function ground(): RoofPart[] {
  const E = K.front(T.c0, T.c1, T.front), W = K.back(T.c0, T.c1, T.back), F = E.F, s = E.s, bay = (i: number): [number, number] => [T.fins[i]! + 0.2, T.fins[i + 1]! - 0.2];
  const lights = (S: Side, i: number, n: number, y0: number, y1: number): Light[] => { const [p, q] = bay(i), g = (q - p) / n; return range(n).map((j) => [S.s(p + (j + 0.5) * g), g - 0.06, y0, y1]); };
  const lobby = bay(4), door = (lobby[0] + lobby[1]) / 2 - 0.6, white = '#cfcbc0';
  return [
    ...[0, 1, 2, 3, 6, 7].flatMap((i) => { const [p, q] = bay(i); return [bar(F, s(p), s(q), 2.62, 3.0, 0.1, CONCRETE), bar(F, s(p), s(q), 0.66, 0.74, 0.14, '#8e867a')]; }),
    panes(F, [...[0, 1, 2, 3, 6, 7].flatMap((i) => lights(E, i, 4, 1.2, 2.6)), ...[0, 1, 2, 3, 6, 7].flatMap((i) => lights(E, i, 4, 0.76, 1.16))], '#6e6a62', GLASS, [1], 0.06), panes(F, lights(E, 5, 3, 0.5, 2.9), '#8b8b88', GLASS, [1], 0.06),
    panes(F, [[s(door - 1.75), 1.5, 0.15, 2.9], [s(door + 2.35), 2.3, 0.15, 2.9]], white, GLASS, [1, 1], 0.06), bar(F, s(door - 0.95), s(door + 0.95), 0.1, 2.9, 0.1, white), ...[-0.45, 0.45].map((d) => bar(F, s(door + d - 0.33), s(door + d + 0.33), 0.35, 2.15, 0.13, GLASS)), bar(F, s(door - 0.8), s(door + 0.8), 2.3, 2.8, 0.13, GLASS),
    slab(T.c0, T.front, T.c1, T.edge + 0.5, 0, 0.12, '#b3aea3'),
    ...nearOnly([hull('#c6c1b6', ...([[116.6, 0.12], [111.2, 0.12]] as const).flatMap(([a, y]): P3[] => [[a, T.edge + 0.75, y], [a, T.edge + 0.85, y], [a, T.edge + 0.75, y + 0.95], [a, T.edge + 0.85, y + 0.95]]))]),
    panes(W.F, [0, 1, 2, 3].flatMap((i) => lights(W, i, 3, 1.1, 2.6).slice(i % 2, 3)), '#8b8b88', GLASS, [1], 0.06), panes(W.F, lights(W, 5, 4, 0.2, 2.8), white, GLASS, [1], 0.06), ...[4, 6].map((i) => bar(W.F, W.s(bay(i)[0] + 2.2), W.s(bay(i)[0] + 1), 0.05, 2.3, 0.1, '#5a5550')),
    ...range(6).map((i) => { const a = (j: number): number => 109 + j * 3, b = (j: number): number => T.rear - 0.15 - 0.85 * Math.sin((Math.PI * j) / 6); return hull('#d2cfc6', ...[2.75, 3.25].flatMap((y): P3[] => [[a(i), T.rear + 0.2, y], [a(i + 1), T.rear + 0.2, y], [a(i + 1), b(i + 1), y], [a(i), b(i), y]])); }),
  ];
}
export function tower(): RoofPart[] {
  const { b0, b1, top } = T.end, y = T.top;
  return [
    ...balconies(1), ...balconies(-1), ...ground(),
    ...([[T.a0, T.c0], [T.c1, T.a1]] as const).flatMap(([p, q]) => [...flank(K.front(p, q, b1)), ...flank(K.back(p, q, b0)), slab(p, b0, q, b1, top, top + 0.35, CONCRETE)]),
    K.course([[T.a0 + 0.35, b0], [T.a0, b0], [T.a0, b1], [T.a0 + 0.35, b1]], 0, top + 0.4, 0.2, CONCRETE, 'panel', '#a09888'), K.course([[T.a1 - 0.35, b1], [T.a1, b1], [T.a1, b0], [T.a1 - 0.35, b0]], 0, top + 0.4, 0.2, CONCRETE, 'panel', '#a09888'),
    slab(T.plant.a0 - 0.15, T.plant.b0 - 0.15, T.plant.a1 + 0.15, T.plant.b1 + 0.15, y, T.plant.top + 0.1, '#a8a196'), slab(92, -26, 96, -21, y, y + 2, '#8f8d88'), slab(120.5, -26, 124.5, -22, y, y + 1.6, '#8f8d88'),
  ];
}
