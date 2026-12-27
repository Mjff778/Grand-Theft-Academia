import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { NO_522, U522 as U } from './elm-street-plan.ts';
import { letters, numerals, panes, type Light } from './shop-walls.ts';

export const CONCRETE = '#aaa397', FRAME = '#3d4144', ROOF = '#8b8984';
const BRONZE = '#6b6258', GLASS = '#55636c', DARK = '#2f3437', GRANITE = '#9c968c', SOFFIT = '#9b9ea9', K = houseKit(NO_522, { brick: CONCRETE, mortar: '#8d877c', frame: FRAME, sill: false }), { slab, hull, course } = K, D = U.deep;
const ring = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]];

function cage(): RoofPart[] {
  const sides: [Side, number][] = [[K.front(U.a0, U.a1, U.b1 - D), 11], [K.back(U.a0, U.a1, U.b0 + D), 11], [K.east(U.a1 - D, U.b0, U.b1), 15], [K.west(U.a0 + D, U.b0, U.b1), 15]], y = (k: number): number => U.sill + U.floor * k;
  return [
    ...sides.flatMap(([S, n]) => { const w = len(S) / n; return [
      sheet(S, D, len(S) - D, U.sill, U.top, { w: w - 0.42, h: 2.62, every: w, floor: U.floor, sill: 0.5, start: w / 2 - D }, FRAME),
      ...range(n - 1).map((i) => bar(S.F, (i + 1) * w - 0.19, (i + 1) * w + 0.19, U.sill, U.top, D - 0.03, CONCRETE, 0)), ...range(3).flatMap((k) => [bar(S.F, D, len(S) - D, y(k) + 2.05, y(k) + 2.12, 0.18, DARK, 0.1)]),
    ]; }),
    ...([[U.a0, U.b0], [U.a1, U.b0], [U.a1, U.b1], [U.a0, U.b1]] as const).map(([a, b]) => slab(Math.min(a, a + (a > 200 ? -D : D)), Math.min(b, b + (b > 60 ? -D : D)), Math.max(a, a + (a > 200 ? -D : D)), Math.max(b, b + (b > 60 ? -D : D)), U.sill, U.top, CONCRETE)),
    ...range(U.floors).map((k) => course(ring(U.a0, U.b0, U.a1, U.b1), y(k) + (k ? -0.72 : -0.1), y(k) + 0.42, 0, CONCRETE, undefined, undefined, { depth: D })), course(ring(U.a0, U.b0, U.a1, U.b1), U.top - 0.95, U.top + 0.75, 0, CONCRETE, undefined, undefined, { depth: D + 0.4 }),
    course(ring(U.a0, U.b0, U.a1, U.b1), U.clear - 0.05, U.sill, 0.45, '#b1aa9e', undefined, undefined, { depth: 1.5 }),
  ];
}
function piers(): RoofPart[] {
  const at = (p: number, q: number, n: number): number[] => range(n).map((i) => p + 0.75 + ((q - p - 1.5) * i) / (n - 1)), as = at(U.a0, U.a1, 3), bs = at(U.b0, U.b1, 4), spots = [...as.flatMap((a) => [[a, bs[0]!], [a, bs[3]!]]), ...[as[0]!, as[2]!].flatMap((a) => [[a, bs[1]!], [a, bs[2]!]])];
  return spots.flatMap(([a, b]) => [
    hull('#b1aa9e', ...([[1.3, U.terrace - 0.05], [0.82, U.clear - 0.55]] as const).flatMap(([r, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [a! + u! * r, b! + v! * r, y]))), slab(a! - 0.62, b! - 0.62, a! + 0.62, b! + 0.62, U.clear - 0.6, U.clear - 0.1, '#5a564f'),
  ]);
}
function below(): RoofPart[] {
  const g = { a0: 189.6, a1: 212, b0: 44, b1: 78.4 }, l = { a0: 192, a1: 209.6, b0: 47.5, b1: 75.5 }, T = U.terrace, y1 = 5.75, y2 = 7.35, sides = (o: typeof g): Side[] => [K.front(o.a0, o.a1, o.b1), K.back(o.a0, o.a1, o.b0), K.east(o.a1, o.b0, o.b1), K.west(o.a0, o.b0, o.b1)], [, , E, W] = sides(l) as [Side, Side, Side, Side];
  const steps = (k: 1 | -1, edge: number, p: number, q: number): RoofPart[] => range(4).map((i) => { const h = T - 0.18 * (i + 1), a = edge + k * 0.3 * (i + 1); return slab(Math.min(edge - k * 0.1, a), p, Math.max(edge - k * 0.1, a), q, 0, h, '#aca69b'); });
  return [
    slab(U.a0 - 0.4, U.b0 - 0.4, U.a1 + 0.4, U.b1 + 0.4, U.clear - 0.12, U.clear - 0.02, SOFFIT),
    ...range(8).map((i) => slab(U.a0 + 1.2, U.b0 + 3.6 + i * 5.55, U.a1 - 1.2, U.b0 + 3.85 + i * 5.55, U.clear - 0.45, U.clear - 0.1, '#8d8f99')), ...range(6).map((i) => slab(U.a0 + 3.5 + i * 5.4, U.b0 + 1.2, U.a0 + 3.75 + i * 5.4, U.b1 - 1.2, U.clear - 0.44, U.clear - 0.1, '#8d8f99')),
    slab(g.a0, g.b0, g.a1, g.b1, y1, y2, BRONZE), slab(g.a0 + 0.3, g.b0 + 0.3, g.a1 - 0.3, g.b1 - 0.3, y2, U.clear, DARK), ...sides({ a0: g.a0 + 0.3, b0: g.b0 + 0.3, a1: g.a1 - 0.3, b1: g.b1 - 0.3 }).map((S) => ribbon(S, 0.1, len(S) - 0.1, y2 + 0.05, U.clear - 0.4, Math.round(len(S) / 2.8), FRAME, GLASS, 0.04)),
    slab(l.a0, l.b0, l.a1, l.b1, T, y1, '#4b463f'), ...sides(l).map((S, i) => ribbon(S, i === 3 ? 9.5 : 0.1, len(S) - 0.1, T + 0.05, y1 - 0.25, Math.round((len(S) - (i === 3 ? 9.5 : 0)) / 2.4), FRAME, GLASS, 0.04)), band(W, 0, 9.4, T, y1, 0.08, '#a59e92', { surface: 'panel', mortar: '#8a8479' }),
    ...[E, W].flatMap((S, i) => { const c = i ? 18.5 : 14.2; return [bar(S.F, c - 3.1, c + 3.1, 3.55, 4.35, 0.5, '#24282b'), panes(S.F, range(4).map((k): Light => [c - 2.1 + k * 1.4, 1.25, T, 3.5]), '#7d7a73', '#3b454b', [1], 0.1), ...numerals(S.F, c - 2.7, 3.78, 0.36, '522', '#e4e2da', 0.53), ...letters(S.F, c + 0.75, 3.78, 0.36, 'UNIVERSITY', '#e4e2da', 0.53, 3.6)]; }), bar(E.F, 1.2, 7.4, 3.95, 4.75, 0.3, '#b32a2e'), ...letters(E.F, 4.3, 4.14, 0.42, 'SCOTCH BANK', '#efece4', 0.33, 5.4),
    slab(U.a0 + 0.1, U.b0 - 0.5, U.a1 + 0.9, U.b1, 0, T, GRANITE), ...steps(1, U.a1 + 0.9, 55.5, 67), ...steps(-1, U.a0 + 0.1, 58, 72), ...[54.9, 67.1].map((b) => slab(U.a1 + 0.8, b, U.a1 + 2, b + 0.5, 0, T + 0.1, '#a7a196')),
    ...([[187, 38.3, 201, 40.2], [204.6, 38.3, 215, 40.2], [185.9, 44.5, 188.3, 52.5], [214, 45, 217, 50.5]] as const).flatMap(([a0, b0, a1, b1]) => [slab(a0, b0, a1, b1, T, T + 0.55, '#a7a196'), slab(a0 + 0.2, b0 + 0.2, a1 - 0.2, b1 - 0.2, T + 0.5, T + 0.68, '#57613a')]), ...[0.5, 0.95].map((h) => slab(U.a0 + 0.3, U.b0 - 0.42, U.a1 + 0.8, U.b0 - 0.37, T + h, T + h + 0.05, '#77797a')),
  ];
}
export const university = (): RoofPart[] => {
  const c = U.core, plant: Side[] = [K.front(c.a0, c.a1, c.b1), K.back(c.a0, c.a1, c.b0), K.east(c.a1, c.b0, c.b1), K.west(c.a0, c.b0, c.b1)];
  return [...cage(), ...piers(), ...below(), ...plant.map((S) => band(S, 0, len(S), U.top + 0.6, c.top + 0.2, 0.1, '#a9a9a4', { surface: 'metal' })), slab(207.5, 47, 211, 50.5, U.top, U.top + 2.2, '#8f8d87')];
};
