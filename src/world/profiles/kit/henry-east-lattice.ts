import type { RoofPart } from '../../appearance/profile.ts';
import { bar, nearOnly, range } from './baldwin-north-pieces.ts';
import { porchPost } from './baldwin-south-pieces.ts';
import { balusters } from './cecil-south-row.ts';
import { BUFF, HEAD } from './henry-west-buff.ts';
import type { MiddleHouse } from './henry-west-middle.ts';
import { MID } from './henry-west-south-plan.ts';

export const SLATE = '#73797c';
const WHITE = '#c0bfba';
export function dentilBand(h: MiddleHouse): RoofPart[] {
  const { attic: S, X } = h, d1 = 1.0, y0 = 7.45, y1 = 7.78, n = 7;
  return [bar(S.F, ...span(S.s(X(0)), S.s(X(d1))), y0, y1, 0.02, HEAD), ...[[y0 - 0.06, y0], [y1, y1 + 0.06]].map(([a, b]) => bar(S.F, ...span(S.s(X(0)), S.s(X(d1 + 0.08))), a!, b!, 0.045, BUFF)), ...nearOnly(range(n).map((i) => { const d = 0.07 + (i * d1) / n; return bar(S.F, ...span(S.s(X(d - 0.035)), S.s(X(d + 0.035))), y0, y1, 0.045, BUFF); }))];
}
const span = (p: number, q: number): [number, number] => (p < q ? [p, q] : [q, p]);
export function latticePorch(h: MiddleHouse, o: { posts: readonly number[]; steps: readonly [number, number]; back?: boolean }): RoofPart[] {
  const { K, X, slab, W } = h, b = h.F + 0.02, edge = h.F + 0.16, y = MID.floor, F = h.T.frontOf(0, MID.post, b), s0 = Math.min(F.s(X(0.05)), F.s(X(MID.post - 0.05))), w = MID.post - 0.1, y0 = 3.08, y1 = 3.5, m = (y0 + y1) / 2, line = (u0: number, u1: number, v0: number, v1: number): RoofPart => F.F.solid([[s0 + u0, v0], [s0 + u1, v0], [s0 + u1, v1], [s0 + u0, v1]], -0.022, 0.022, WHITE);
  const square = (u: number): RoofPart[] => [line(u - 0.018, u + 0.018, y0, y1), line(u + 0.2, u + 0.236, y0, y1), line(u + 0.02, u + 0.2, m + 0.05, m + 0.085), line(u + 0.02, u + 0.2, m - 0.12, m - 0.085), line(u + 0.1, u + 0.13, m - 0.1, m + 0.07)];
  return [
    slab(0, W, MID.deck, edge, 0, y, SLATE), ...nearOnly(range(12).map((i) => K.on(h.T.frontOf(0, MID.deck, edge), X(0.1 + i * 0.235), X(0.112 + i * 0.235), 0.02, y - 0.05, 0.006, '#5b6164'))), ...K.flight(...h.span(...o.steps), edge, y, 3, 0.29, '#81868a', '#979b9d'),
    ...o.posts.flatMap((d) => porchPost(K, X(d), b, y, y + 0.95, 3.5, SLATE, 0.075)), ...(o.back ? porchPost(K, X(MID.post), W + 0.14, y, y + 0.95, 3.5, SLATE, 0.05) : []), slab(0, b - 0.06, MID.post + 0.08, b + 0.06, y1, MID.ledge.y0, SLATE),
    line(0, w, y0, y0 + 0.045), line(0, w, y1 - 0.04, y1 + 0.02), ...nearOnly([...square(0.06), ...square(0.32), ...square(w - 0.55), ...square(w - 0.29), ...[0.68, 0.81, 0.94].flatMap((u) => [line(u - 0.012, u + 0.012, y0, y1), line(u - 0.032, u + 0.032, m - 0.05, m + 0.05)])]),
    ...([[0, 1], [w, -1]] as const).flatMap(([u, k]) => [F.F.solid([[s0 + u, y0], [s0 + u + k * 0.27, y0], [s0 + u + k * 0.2, y0 - 0.1], [s0 + u + k * 0.08, y0 - 0.17], [s0 + u, y0 - 0.34]], -0.03, 0.03, WHITE)]),
    ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.4, SLATE, SLATE),
  ];
}
