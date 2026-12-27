import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { dentils, gabledRoof, lid } from './baldwin-north-end.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { bar, nearOnly, painted, stroke, WHITE, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { backWindows, lowRoof, pickets } from './baldwin-south-east.ts';
import { PAIR_85 as T } from './baldwin-south-end-plan.ts';

export interface ScalePaint {
  wall: string; seam: string; surface: WallSurface; scales: string; scaleSeam: string; board: string; stone: string; tiles: string; line: string; cornice: string; block: string; eaves: string;
  side: { colour: string; kind: WallSurface; mortar: string }; porch: { tiles: string; line: string }; dormer: readonly [reach: number, p: number, q: number, frame: string];
}
export function scaleHouse(house: House, k: 1 | -1, C: ScalePaint) {
  const i = k > 0 ? 1 : 0, h = halfHouse(house, T.party, k, { brick: C.wall, mortar: C.seam, frame: WHITE, sill: C.stone, surface: C.surface, shade: '#3a3330' }), { K, X, H, slab, span } = h;
  const end = T.end[i]!, G = T.gable[i]!, [b0, b1] = T.bay[i]!, wall = h.frontOf(0, end, T.wall), bay = h.frontOf(b0, b1, T.front), P = T.porch, reach = P.reach[i]!, top = T.roof.ridge[1];

  const roofs = (): RoofPart[] => {
    const m = (G.y - G.foot) / G.half, [p, q] = span(b0, b1), c = X(G.d), f = T.flat, back: P3[] = [[0, f, top], [end, f, top], [end, T.back - 0.15, 7.15], [0, T.back - 0.15, 7.15]], path = h.line([b0, T.wall], [b0, T.front], [b1, T.front], [b1, T.wall]);
    return [
      ...gabledRoof(h, { S: T.roof, end, G, b: T.front, y0: 7.03, wall: [b0, b1], over: 0.42, board: C.board, deep: 0.27, tiles: C.tiles, line: C.line, gutter: C.eaves, free: { over: 0.1, b0: T.back, b1: T.wall, y0: 7.03, ...C.side, colour: C.side.colour } }),
      ...K.rows([p, T.front], [q, T.front], 7.12, G.y - 0.42, 13, (y) => { const w = Math.max(0, (G.y - 0.2 - y) / m); return [Math.max(p, c - w), Math.min(q, c + w)]; }, { out: 0.03, depth: 0.1, colour: C.scales, kind: 'fishscale', mortar: C.scaleSeam }),
      slab(0, f, end + 0.1, T.roof.ridge[0] + 0.04, top - 0.12, top + 0.02, '#66696a'), ...h.slopeOf(back, C.tiles, C.line), H(C.side.colour, ...[end - 0.02, end - 0.2].flatMap((d): P3[] => [[d, f, top - 0.1], [d, f, 7.0], [d, T.back, 7.0], [d, T.back, 7.08]])),
      K.course(path, 6.74, 6.86, 0.07, C.cornice), K.course(path, 6.94, 7.08, 0.19, C.cornice), K.course(path, 6.86, 6.94, 0.05, C.wall), ...dentils(bay, X(b0 + 0.02), X(b1 - 0.02), 6.85, 6.95, C.block, 0.2, 0.15),
      ...lowRoof(h, 0, 4.6, T.wing.b, T.back + 0.2, T.wing.top + 0.02, '#3f4245', '#a9a8a1'), ...lowRoof(h, 0, 4.6, T.tail.b, T.wing.b, T.tail.top + 0.02, '#7a5a4c', '#a9a8a1'), ...pickets(K, [[X(0.1), T.tail.b + 0.1], [X(4.5), T.tail.b + 0.1], [X(4.5), T.wing.b - 0.1]], T.tail.top + 0.07, 0.95, '#6e4d3c', { pitch: 0.16 }),
      ...nearOnly([[0.55, 0.5], [1.05, 0.5]].flatMap(([d]) => ([-1, 1] as const).map((j) => { const S = h.frontOf(G.d - 2, G.d + 2, T.front + 0.48), s = S.s(X(G.d + j * d!)), y = G.y - 0.2 - m * d!; return bar(S.F, s - 0.05, s + 0.05, y - 0.05, y + 0.06, 0.04, C.block, 0); }))),
    ];
  };
  const dormer = (): RoofPart[] => {
    const [e, p, q, frame] = C.dormer, b = 2.1; K.sash(h.frontOf(0, e, b), X(p), X(q), 8.27, 8.95, { rail: 0, lights: 2, frame, sill: false });
    return [slab(0, 0.6, e, b, 7.9, 9.08, C.surface === 'brick' ? '#8f8b80' : '#6d5a4d'), slab(0, 0.4, e + 0.16, b + 0.24, 9.08, 9.22, '#8b8b85'), slab(0, 0.4, e + 0.13, b + 0.2, 9.03, 9.08, '#5e4a3e')];
  };
  const porch = (base: string, floor: string, trim: string): RoofPart[] => {
    const S = h.frontOf(0, 2, P.b + 0.03), s = (d: number): number => S.s(X(d)), y = 4.55, foot = 3.72, w = 1.5;
    return [
      ...lid(h, { d0: 0, d1: reach, edge: P.b, wall: T.wall, low: P.low, high: P.high, hip1: 0.55, tiles: C.porch.tiles, line: C.porch.line, trim, fascia: 0.34, gutter: '#a7a69e' }), slab(0, P.post - 0.14, end + 0.05, P.post + 0.14, 3.12, 3.3, trim),
      H(C.porch.tiles, [0, P.b + 0.1, y], [w, P.b + 0.1, foot], [0, 2.6, y], [w, 4.55, foot], [0, P.b + 0.1, y - 0.08], [w, P.b + 0.1, foot - 0.08]), S.F.solid([[s(0), 3.62], [s(w - 0.1), 3.62], [s(0), y - 0.1]], -0.1, 0.02, C.scales), ...nearOnly([S.F.solid(stroke([s(-0.02), y - 0.06, s(w), foot - 0.05, 0.1, 0.1]), 0, 0.09, C.board), ...[3.72, 3.86, 4.0, 4.14, 4.28].flatMap((v) => painted(S.F, [stroke([s(0), v, s(Math.max(0.05, ((y - 0.14 - v) / (y - foot)) * w)), v, 0.018, 0.018])], C.scaleSeam, 0.026))]),
      slab(0, T.wall - 0.05, end, P.b - 0.08, 0, P.floor - 0.06, base), slab(0, T.wall - 0.05, end + 0.03, P.b - 0.04, P.floor - 0.06, P.floor, floor), ...h.flight(...span(0, P.stairs[i]!), P.b - 0.04, P.floor, 4, 0.29, '#8f8c82'),
    ];
  };
  const rear = (): RoofPart[] => {
    const N = h.backOf(0, 4.6, T.wing.b), Q = h.backOf(0, 4.6, T.tail.b), U = h.outside(end, T.back, T.wall);
    backWindows(h, N, [[0.8, 0.9, 5.45, 6.0]]); backWindows(h, Q, [[0.5, 1.0, 3.2, 4.5], [2.6, 1.0, 3.2, 4.5], [0.5, 1.0, 0.9, 2.2]]); K.sash(U, -5.4, -4.6, 4.4, 5.8); K.sash(U, -2.2, -1.4, 1.2, 2.6);
    return K.door(Q, X(2.6), X(3.5), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] });
  };
  return { ...h, h, G, end, wall, bay, roofs, dormer, porch, rear };
}
