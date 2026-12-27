import type { RoofPart } from '../../appearance/profile.ts';
import { about, bayOf, gabledRoof, type Peak } from './baldwin-north-end.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { bar, disc, nearOnly, range, stroke, WHITE, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import type { Bay } from './baldwin-north-end-plan.ts';
import { backWindows, deck, loft, lowRoof, pickets } from './baldwin-south-east.ts';
import { PAIR_97 as T } from './baldwin-south-east-plan.ts';

export interface FretPaint { wall: string; seam: string; hood: string; tiles: string; line: string; side: { colour: string; mortar: string }; back: string; rail: string }
export function fretHouse(house: House, k: 1 | -1, Y: Bay, C: FretPaint, o: { mid: readonly [number, number] }) {
  const i = k > 0 ? 1 : 0, h = halfHouse(house, T.party, k, { brick: C.wall, mortar: C.seam, frame: WHITE, sill: C.hood, surface: 'painted-brick', shade: C.hood }), { K, X, slab, H } = h, end = T.end[i]!, G: Peak = T.gable[1 - i]!, wall = h.frontOf(0, end, T.wall), bay = bayOf(h, Y), mid = Y[1][1], b = mid + 0.36, edge = mid + 0.5;

  const fret = (): RoofPart[] => {
    const S = h.frontOf(G.d - 2.2, G.d + 2.2, b), F = S.F, m = (G.y - G.foot) / G.half, up = (x: number): number => G.y - 0.2 - m * x, y1 = 8.12, y0 = 7.76, foot = 6.9;
    return ([-1, 1] as const).flatMap((j): RoofPart[] => {
      const n = Math.abs((j > 0 ? Y[2][0] : Y[1][0]) - G.d), at = (x: number): number => S.s(X(G.d + j * x)), out = (G.y - 0.2 - y1) / m, w = Math.min(0.95, out - n + 0.05), rays = range(6).map((q) => { const t = 0.12 + (q * 1.3) / 5, l = 1 / (Math.cos(t) / (w - 0.1) + Math.sin(t) / (y0 - foot - 0.12)); return stroke([at(n + 0.09 + 0.1 * Math.cos(t)), y0 - 0.05 - 0.1 * Math.sin(t), at(n + 0.09 + l * Math.cos(t)), y0 - 0.05 - l * Math.sin(t), 0.03, 0.05]); });
      const hang = range(6).map((q) => { const u = (q + 0.5) / 6; return disc(at(n + 0.05 + w * (1 - u)), foot + 0.06 + (y0 - foot - 0.1) * (1 - u) - 0.02, 0.06, 6); });
      return [
        F.solid([[at(n), y1], [at(out), y1], [at(n), up(n)]], -0.05, 0, '#c3c2bb'), bar(F, at(n) < at(n + w) ? at(n) : at(n + w), at(n) < at(n + w) ? at(n + w) : at(n), y1 - 0.06, y1 + 0.03, 0.05, WHITE, -0.06), bar(F, Math.min(at(n), at(n + w)), Math.max(at(n), at(n + w)), y0 - 0.05, y0 + 0.02, 0.05, WHITE, -0.06), F.solid([[at(n), foot], [at(n + 0.07), foot + 0.06], [at(n + 0.07), y0], [at(n), y0]], -0.05, 0.03, WHITE),
        F.solid(stroke([at(n + 0.03), foot + 0.03, at(n + w), y0 - 0.02, 0.08, 0.08]), -0.05, 0.03, WHITE),
        ...nearOnly([...range(5).map((q) => { const s = at(n + 0.1 + (q * (w - 0.18)) / 4); return bar(F, s - 0.035, s + 0.035, y0, y1 - 0.04, 0.03, WHITE, -0.04); }), ...rays.map((p) => F.solid(p, -0.03, 0.01, WHITE)), ...hang.map((p) => F.solid(p, -0.04, 0.02, WHITE))]),
        H('#bdbcb5', ...[0, 0.06].flatMap((t): P3[] => { const d = G.d + j * (Math.min(1.5, G.half - 0.34) + t); return [[d, 3.95, 7.6], [d, edge - 0.08, 7.6], [d, 3.95, 6.7], [d, 4.05, 6.65]]; })),
      ];
    });
  };
  const bays = (): RoofPart[] => {
    const inner: P3[] = [[G.d - 1.3, T.wall, 8.12], [Y[1][0], mid - 0.02, 8.12], [Y[2][0], mid - 0.02, 8.12], [G.d + 1.3, T.wall, 8.12]], q = { fill: WHITE, ring: C.hood, rise: 0.12, d: 0.05 }, [p0, p1] = o.mid;
    return [
      H(C.wall, ...Y.map(([d, v], n): P3 => [d, n === 1 || n === 2 ? v - 0.02 : v, 7.0]), ...inner), ...([-1, 1] as const).map((j) => H('#b0b1ae', ...[T.wall + 0.02, mid - 0.01].flatMap((v): P3[] => [0.14, 0.17].flatMap((t): P3[] => [[G.d, v, G.y - t], [G.d + j * (G.half - 0.04), v, G.y - t - ((G.y - G.foot) / G.half) * (G.half - 0.04)]])))), ...h.headed(bay.mid, X(p0), X(p1), 4.62, 6.48, { ...q, rail: 0.36 }), ...h.headed(bay.near, ...about(bay.near, 0.24), 4.62, 6.3, { ...q, rail: 0.42 }), ...h.headed(bay.far, ...about(bay.far, 0.24), 4.62, 6.3, { ...q, rail: 0.42 }),
      ...K.arched(bay.mid, X(G.d), 7.62, 0.62, 1.2, { ring: C.hood, sill: C.hood, frame: WHITE }), on(bay.mid, X(G.d - 0.28), X(G.d + 0.28), 8.1, 8.16, 0.09), ...nearOnly([K.course(bay.path, 6.02, 6.08, 0.03, C.hood), K.course(h.line([0, T.wall], Y[0]), 6.32, 6.38, 0.03, C.hood), K.course(h.line(Y[3], [end, T.wall]), 6.02, 6.08, 0.03, C.hood)]),
    ];
  };
  const on = (S: Parameters<typeof K.on>[0], p: number, r: number, y0: number, y1: number, out: number): RoofPart => K.on(S, p, r, y0, y1, out, WHITE, 0);
  const roofs = (): RoofPart[] => [
    ...gabledRoof(h, { S: T.roof, end, G, b: mid, y0: 7.0, wall: [Y[1][0], Y[2][0]], over: 0.5, board: '#bbbab3', deep: 0.26, tiles: C.tiles, line: C.line, gutter: '#a9a8a1', free: { over: 0.12, b0: T.back, b1: T.wall, y0: 7.0, colour: C.side.colour, kind: 'brick', mortar: C.side.mortar } }),
    ...loft(h, T.loft.d, T.loft.b0[i]!, T.loft.b1, 7.2, T.loft.top, { wall: '#b7b6af', seam: '#8f8e88', edge: '#c3c2bb', deck: '#4a4846' }), ...lowRoof(h, 0, end - (k > 0 ? 0.1 : 0), T.wing.b, T.back + 0.2, T.wing.top, '#4d5257', '#b3b2ab'), ...lowRoof(h, 0, end - (k > 0 ? 0.15 : 0), T.tail.b, T.wing.b + 0.2, T.tail.top, k > 0 ? '#43454a' : '#4d5257', '#b3b2ab'),
    ...(k > 0 ? [H('#b7b6af', ...[-0.03, 0.02].flatMap((d): P3[] => [T.loft.b0[1], T.loft.b0[0]].flatMap((b): P3[] => [[d, b, 7.3], [d, b, T.loft.top - 0.15]])))] : []),
    K.course(h.line([end - (k > 0 ? 0.1 : 0), T.back], [end - (k > 0 ? 0.1 : 0), T.wing.b], [0, T.wing.b]), 0, T.wing.top - 0.12, 0.012, C.back, 'painted-brick', '#8f8776'),
    ...([[[[end - (k > 0 ? 0.15 : 0), T.tail.b], [0, T.tail.b]], 0.012], [[[end - (k > 0 ? 0.15 : 0), T.wing.b], [end - (k > 0 ? 0.15 : 0), T.tail.b]], k > 0 ? 0.012 : 0.09]] as const).map(([p, out]) => K.course(h.line(...p), 0, T.tail.top - 0.12, out, C.back, 'painted-brick', '#8f8776')),
  ];
  const balcony = (): RoofPart[] => {
    const P = T.porch, f = P.y1, e = end - 0.02;
    return [...deck(h, 0, e, T.wall, P.b, P.y0, P.y1, { fascia: '#bdbcb5', edge: '#4a4642', floor: '#6b675f', seam: '#85847e' }), ...pickets(K, [[X(0.06), P.b - 0.1], [X(end / 2), P.b - 0.1], [X(e - 0.08), P.b - 0.1], [X(e - 0.08), T.wall + 0.1]], f, 1.05, C.rail, { pitch: 0.15, width: 0.045 })];
  };
  const post = (d0: number, d1: number, y0: number): RoofPart[] => { const [p, r] = h.span(d0, d1), e = T.porch.front; return [K.block4(p, e - 0.46, r, e, y0, T.porch.y0 - 0.1, '#8f5a47', 'brick', '#b3a294'), K.slab(p - 0.05, e - 0.51, r + 0.05, e + 0.05, T.porch.y0 - 0.1, T.porch.y0 + 0.01, '#a19d93')]; };
  const rear = (): RoofPart[] => {
    const L = h.backOf(0, T.loft.d, T.loft.b0[i]!), N = h.backOf(0, end, T.wing.b), Q = h.backOf(0, end - 0.15, T.tail.b), U = h.outside(end - (k > 0 ? 0.1 : 0), T.wing.b, T.back);
    backWindows(h, L, [[0.7, 1.0, 8.3, 9.7], [3.2, 1.0, 8.3, 9.7]]); backWindows(h, N, [[0.8, 0.9, 5.0, 6.5], [3.6, 0.9, 5.0, 6.5]]); backWindows(h, Q, [[0.7, 1.0, 1.1, 2.6]]); K.sash(U, -13.0, -12.1, 4.9, 6.4); K.sash(U, -10.4, -9.5, 4.9, 6.4);
    return K.door(Q, X(3.2), X(4.1), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] });
  };
  return { ...h, h, G, end, wall, bay, fret, bays, roofs, balcony, post, rear };
}
