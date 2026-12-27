import type { RoofPart } from '../../appearance/profile.ts';
import { about, bayOf, column, lid } from './baldwin-north-end.ts';
import type { Bay } from './baldwin-north-end-plan.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { IRON, LINING, nearOnly, painted, range, WHITE, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { backWindows } from './baldwin-south-east.ts';
import { PAIR_67 as T } from './baldwin-south-end-plan.ts';

export interface HipPaint { boards: string; groove: string; tiles: string; line: string; low: { tiles: string; line: string } }
export const BRICK = '#5b473b', SEAM = '#75614f', CREAM = '#bdb5a2';
export function hippedHouse(house: House, k: 1 | -1, C: HipPaint) {
  const i = k > 0 ? 1 : 0, h = halfHouse(house, T.party, k, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8f8a80', surface: 'brick' }), { K, X, H, slab } = h, end = T.end[i]!, wall = h.frontOf(0, end, T.wall), B = T.bay[i]!, D = T.dormer[i]!, R = T.roof, reach = T.porch.reach[i]!, f = T.porch.floor;
  const slope = (b: number): number => T.eave + ((R.edge - b) / (R.edge - R.ridge[0])) * (R.y - T.eave), hex = (d: number, w: number, n: number, b0: number, b1: number): Bay => [[d - w, b0], [d - n, b1], [d + n, b0 + (b1 - b0)], [d + w, b0]];

  const roof = (): RoofPart[] => {
    const e = end + R.over, y = T.eave, [r0, r1] = R.ridge, q: P3[] = [[0, R.edge, y], [e, R.edge, y], [e, R.b0, y], [0, R.b0, y]], top: P3[] = [[0, r0, R.y], [R.flat, r0, R.y], [R.flat, r1, R.y], [0, r1, R.y]], P = (p: P3): P3 => [X(p[0]), p[1], p[2]], G = -5.55, w = 1.35;
    return [
      H(C.tiles, ...q, ...q.map(([d, b, v]): P3 => [d, b, v - 0.08]), ...top), K.slates([[q[0]!, q[1]!, top[1]!, top[0]!].map(P), [q[1]!, q[2]!, top[2]!, top[1]!].map(P), [q[3]!, q[2]!, top[2]!, top[3]!].map(P)], 0.22, C.line),
      slab(0, T.wall, e, R.edge - 0.02, y - 0.16, y - 0.08, C.boards), slab(0, T.wall, e, R.edge - 0.05, y - 0.18, y - 0.16, LINING), slab(end, R.b0 + 0.05, e, T.wall, y - 0.16, y - 0.08, C.boards), K.gutter(...h.span(0, e), R.edge, y + 0.02, '#46322b'),
      H(C.tiles, [e + 0.05, G - w, y - 0.02], [e + 0.05, G + w, y - 0.02], [e + 0.05, G, y + 1.75], [2.4, G - 0.05, y + 1.75], [2.4, G + 0.05, y + 1.75]), H(C.boards, ...[e + 0.06, e + 0.09].flatMap((d): P3[] => [[d, G - w + 0.25, y], [d, G + w - 0.25, y], [d, G, y + 1.45]])),
      K.course(h.line([0, T.wall], [end, T.wall]), 7.14, 7.66, 0.05, C.boards), ...nearOnly(painted(wall.F, range(Math.floor(end / 0.2)).map((j): Pt[] => [[0.1 + j * 0.2, 7.16], [0.118 + j * 0.2, 7.16], [0.118 + j * 0.2, 7.64], [0.1 + j * 0.2, 7.64]]), C.groove, 0.056)),
    ];
  };
  const dormer = (): RoofPart[] => {
    const Y = hex(D.d, D.half, 0.62, 1.6, 2.3), S = bayOf(h, Y), y0 = slope(2.3) - 0.06, y1 = 9.38, o = D.half + 0.3, back = 0.1, edge: P3[] = [[D.d - o, back, y1], [D.d - o, 1.62, y1], [D.d - 0.74, 2.58, y1], [D.d + 0.74, 2.58, y1], [D.d + o, 1.62, y1], [D.d + o, back, y1]];
    K.sash(S.mid, X(D.d - 0.44), X(D.d + 0.44), 8.46, 9.27, { sill: false }); K.sash(S.near, ...about(S.near, 0.29), 8.46, 9.27, { sill: false }); K.sash(S.far, ...about(S.far, 0.29), 8.46, 9.27, { sill: false });
    return [H(WHITE, ...[...Y, [D.d + D.half, 0.2] as const, [D.d - D.half, 0.2] as const].flatMap(([d, b]): P3[] => [[d, b, y0], [d, b, y1]])), H(C.tiles, ...edge, ...edge.map(([d, b, y]): P3 => [d, b, y + 0.09]), [D.d, 1.3, 10.8], [D.d, -0.1, 10.8]), K.course(S.path, y0 - 0.03, y0 + 0.08, 0.06, WHITE)];
  };
  const oriel = (): RoofPart[] => {
    const Y = hex(B.d, 1.02, 0.56, T.wall, T.front), S = bayOf(h, Y), at = (g: number, y: number): P3[] => [[B.d - 1.02 - g, T.wall - 0.05, y], [B.d - 0.56 - g * 0.6, T.front + g, y], [B.d + 0.56 + g * 0.6, T.front + g, y], [B.d + 1.02 + g, T.wall - 0.05, y]];
    K.sash(S.mid, X(B.d - 0.42), X(B.d + 0.42), 5.32, 6.72, { sill: false }); K.sash(S.near, ...about(S.near, 0.25), 5.32, 6.72, { sill: false }); K.sash(S.far, ...about(S.far, 0.25), 5.32, 6.72, { sill: false });
    return [H(WHITE, ...at(0, 5.1), ...at(0, 6.82)), H('#c8c7c1', ...at(0.16, 6.82), ...at(0.16, 6.98)), H(C.boards, ...at(0.02, 6.98), ...at(0.02, 7.66)), H('#c3c2bc', ...at(0.08, 5.02), ...at(0.08, 5.16))];
  };
  const porch = (at: readonly number[], base: string): RoofPart[] => {
    const P = T.porch, [p, q] = T.stairs[i]!, S = h.frontOf(0, reach, P.b), rail = (d: number): RoofPart[] => K.fence([[X(d), P.b - 0.05, f], [X(d), P.b + 1.4, 0.1]], 0.92, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.05 });
    return [
      ...lid(h, { d0: 0, d1: reach, edge: P.b, wall: T.wall, low: P.low, high: P.high, hip1: 0.7, tiles: C.low.tiles, line: C.low.line, trim: C.boards, fascia: 0.55, gutter: '#46322b' }), ...nearOnly(painted(S.F, range(Math.floor(reach / 0.2)).map((j): Pt[] => [[0.1 + j * 0.2, P.low - 0.53], [0.118 + j * 0.2, P.low - 0.53], [0.118 + j * 0.2, P.low - 0.1], [0.1 + j * 0.2, P.low - 0.1]]), C.groove, 0.016)),
      ...at.flatMap((d) => column(h, d, P.post, f, 3.58, 0.17, CREAM)), slab(0, T.wall - 0.05, end + 0.02, P.b - 0.08, 0, f - 0.07, base), slab(0, T.wall - 0.05, end + 0.05, P.b, f - 0.07, f, '#8f8a80'), ...h.flight(...h.span(p, q), P.b, f, 6, 0.28, '#97876b', '#a8997c'), ...rail(p - 0.04), ...rail(q + 0.04),
    ];
  };
  const rear = (): RoofPart[] => {
    const N = h.backOf(0, end, T.back), U = h.outside(end, T.back, T.wall);
    backWindows(h, N, [[0.8, 0.9, 4.9, 6.4], [3.2, 0.9, 4.9, 6.4], [3.6, 0.9, 1.7, 3.2]], { sill: '#8f8a80' }); for (const b of [-10.6, -8.6, 0.2]) { K.sash(U, b, b + 0.85, 4.9, 6.4); K.sash(U, b, b + 0.85, 1.7, 3.2); }
    return [K.gutter(...h.span(0, end + R.over), R.b0, T.eave + 0.02, '#46322b', -1), ...K.pipe(U, T.back + 0.3, 0.1, 7.6, '#46322b')];
  };
  return { ...h, h, end, wall, roof, dormer, oriel, porch, rear };
}
