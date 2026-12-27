import type { RoofPart } from '../../appearance/profile.ts';
import { TALL as T } from './baldwin-north-east-plan.ts';
import { halfHouse, type Half } from './baldwin-north-halves.ts';
import { CONCRETE, IRON, LINING, nearOnly, range, WHITE, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { frieze } from './baldwin-south-pieces.ts';

export interface BayPaint { wall: string; seam: string; tiles: string; line: string; board: string; sash: string; plate: string | false; ring: string }
export const GREEN = '#2f5244', LEAD = '#4c5357';
export function bayHalf(house: House, k: 1 | -1, bay: readonly AB[], C: BayPaint) {
  const h = halfHouse(house, T.party, k, { brick: C.wall, mortar: C.seam, frame: C.sash, sill: WHITE, surface: 'painted-brick', shade: '#2b2523' }), { X, H, K, slab, span } = h, i = k > 0 ? 1 : 0, end = T.end[i], wing = T.wing.end[i], S = T.roof, G = T.gable, wall = h.frontOf(0, end, T.front);
  const free = (l: AB, r: AB): Side => ({ F: K.side(l, r).F, s: (x) => x }), left = free(bay[0]!, bay[1]!), mid = K.side(bay[1]!, bay[2]!), right = free(bay[2]!, bay[3]!);
  const roofs = (gutter: string, free1: { colour?: string; kind?: 'siding' | 'painted-brick'; mortar?: string }): RoofPart[] => [
    ...h.roof(S, end, C.tiles, C.line, { open: [G.half, T.front - 0.1], free: { b0: T.back, b1: T.front, y0: 5.9, over: 0.18, ...free1 } }), ...h.gableHalf(G, T.front, 6.95, G.half - 0.08, S, { tiles: C.tiles, line: C.line, board: C.board, deep: 0.34, over: T.over }),
    slab(G.half, T.front, end + 0.18, S.front[0] - 0.01, 6.88, 7.0, '#bcbbb3'), slab(G.half, T.front, end + 0.16, S.front[0] - 0.05, 6.86, 6.88, LINING), slab(G.half, S.front[0] - 0.04, end + 0.18, S.front[0], 6.9, 7.12, '#bcbbb3'), slab(G.half - 0.1, T.front, G.half + 0.1, T.front + T.over + 0.04, 6.66, 6.92, C.board), K.gutter(...span(G.half + 0.05, end + 0.2), S.front[0], S.front[1] + 0.02, gutter),
    ...h.wing({ ...T.wing, end: wing }, T.back, S, C.tiles, C.line, gutter, '#bcbbb3'), slab(wing, T.back - 0.26, end, T.back, 5.88, 6.0, gutter),
    H('#55585a', ...[T.tail.b[i] - 0.15, T.wing.b].flatMap((b, j): P3[] => [[0, b, T.tail.top - 0.02], [wing + 0.1, b, T.tail.top - 0.02], [0, b, T.tail.top + 0.08 + j * 0.45], [wing + 0.1, b, T.tail.top + 0.08 + j * 0.45]])),
  ];
  const front = (o: { rail: number; edge: string; foot: string }): RoofPart[] => {
    const n = left.F.length, ring = (d: number, y: number): P3[] => [[bay[0]![0] - d, T.front, y], [bay[1]![0] - d * 0.5, bay[1]![1] + d, y], [bay[2]![0] + d * 0.5, bay[2]![1] + d, y], [bay[3]![0] + d, T.front, y]], top: P3[] = [[bay[0]![0] + 0.35, T.front, 4.36], [bay[1]![0] + 0.2, T.front + 0.25, 4.36], [bay[2]![0] - 0.2, T.front + 0.25, 4.36], [bay[3]![0] - 0.35, T.front, 4.36]], low = ring(0.36, 3.8);
    const lit = (S1: Side, p: number, q: number): RoofPart[] => h.headed(S1, p, q, 1.05, 2.95, { fill: C.plate || '#a9a49a', plate: C.plate, ring: C.ring, rail: o.rail, d: 0.07 }), c = (bay[1]![0] + bay[2]![0]) / 2;
    return [
      ...lit(mid, c - 0.46, c + 0.46), ...lit(left, n / 2 - 0.2, n / 2 + 0.2), ...lit(right, right.F.length / 2 - 0.2, right.F.length / 2 + 0.2), K.hull('#bcbbb3', ...ring(0.05, 3.5), ...ring(0.3, 3.68), ...ring(0.3, 3.74)), K.hull(o.edge, ...ring(0.34, 3.72), ...low), K.hull(LEAD, ...low, ...top),
      ...nearOnly([K.slates([[low[1]!, low[2]!, top[2]!, top[1]!], [low[0]!, low[1]!, top[1]!, top[0]!], [low[2]!, low[3]!, top[3]!, top[2]!]], 0.45, '#3d4347', { dir: 'ribs', width: 0.03 })]),
      K.course([...bay], 0, 0.45, 0.04, o.foot, 'rough-stone', '#4c4843'),
    ];
  };
  const porch = (o: { reach: number; post: 'turned' | 'square'; trim: string }): RoofPart[] => {
    const P = T.porch, e = 2.95, low = 3.55, top = 4.42, w = o.reach, f = P.floor, roof: P3[] = [[0, e, low], [w, e, low], [w - 0.15, T.front, top], [0, T.front, top]], at = w - 0.24, S1 = h.frontOf(0, at, P.b), back = (y: number): number => e - ((y - low) / (top - low)) * (e - T.front), tip: P3[] = [[0.86, e + 0.05, 3.62], [0, e + 0.05, 4.36], [0, back(4.34) - 0.05, 4.36], [0.86, back(3.68), 3.62]];
    return [
      H(C.tiles, ...roof, ...roof.map(([d, b, y]): P3 => [d, b, y - 0.08])), K.slates([roof.map(([d, b, y]): P3 => [X(d), b, y])], 0.16, C.line), K.gutter(...span(0, w), e, low + 0.01, GREEN), slab(0, T.front, w - 0.04, e - 0.03, low - 0.14, low - 0.1, LINING), slab(0, e - 0.1, w, e - 0.02, low - 0.14, low - 0.02, o.trim),
      H(o.trim, [w - 0.14, T.front, low - 0.1], [w - 0.04, e - 0.05, low - 0.1], [w - 0.14, T.front, top - 0.08], [w - 0.2, T.front, low - 0.1], [w - 0.1, e - 0.05, low - 0.1], [w - 0.2, T.front, top - 0.08]), slab(0, P.b - 0.05, at + 0.06, P.b + 0.05, 3.32, 3.42, o.trim),
      ...frieze(S1, X(0.05), X(at - 0.05), 2.98, 3.32, '#b9b8ae', { pitch: 0.13, bracket: 0.12 }), ...([[0.05, 1], [at - 0.05, -1]] as const).flatMap(([d, j]) => nearOnly(range(4).map((q) => { const t0 = (q * Math.PI) / 8, t1 = ((q + 0.8) * Math.PI) / 8, s = (r: number, t: number): readonly [number, number] => [S1.s(X(d + j * r * Math.cos(t))), 2.98 - r * Math.sin(t)]; return S1.F.solid([s(0.03, t0), s(0.3, t0), s(0.3, t1), s(0.03, t1)], -0.02, 0.02, GREEN); }))),
      slab(0, P.b - 0.03, at, P.b + 0.03, 2.94, 2.99, GREEN), ...post(h, at, o.post),
      H(C.tiles, ...tip, ...tip.map(([d, b, y]): P3 => [d, b, y - 0.06])), H('#b4b3a8', [0, e + 0.03, 3.58], [0.76, e + 0.03, 3.58], [0, e + 0.03, 4.26], [0, e - 0.04, 3.58], [0.76, e - 0.04, 3.58], [0, e - 0.04, 4.26]), H(GREEN, ...[e + 0.09, e + 0.04].flatMap((b): P3[] => [[0.88, b, 3.64], [0, b, 4.39], [0.88, b, 3.55], [0, b, 4.27]])), H(GREEN, ...[e + 0.08, e].flatMap((b): P3[] => [[0, b, 3.53], [0.86, b, 3.53], [0, b, 3.6], [0.86, b, 3.6]])),
      ...nearOnly(range(4).map((q) => { const y = 3.7 + q * 0.13, d = 0.76 * (1 - (y - 3.58) / 0.68); return slab(0, e + 0.02, d, e + 0.045, y, y + 0.012, '#7d7c73'); })),
      slab(0, T.front - 0.05, w - 0.1, 2.85, 0, f, '#8f8b82'),
    ];
  };
  const rear = (): RoofPart[] => {
    const N = h.backOf(0, wing, T.wing.b), E = h.outside(wing, T.wing.b, T.back), Q = h.backOf(0, wing, T.tail.b[i]), q = { frame: WHITE, sill: WHITE };
    K.sash(N, X(0.8), X(1.7), 3.9, 5.4, q); K.sash(N, X(2.5), X(3.3), 3.9, 5.4, q); K.sash(E, -12.4, -11.5, 3.7, 5.1, q); K.sash(E, -10.4, -9.4, 1.1, 2.6, q); K.sash(Q, X(0.6), X(1.6), 1.1, 2.3, { ...q, rail: 0, lights: 2 });
    return [...K.door(Q, X(2.4), X(3.3), 0.02, 2.1, { frame: WHITE, leaf: '#6c6f6b' }), ...K.pipe(E, T.wing.b + 0.3, 0.2, T.wing.eave - 0.1, WHITE), slab(2.3, T.tail.b[i] - 0.8, 3.4, T.tail.b[i], 0, 0.1, CONCRETE)];
  };
  return { ...h, h, C, end, wall, mid, left, right, roofs, front, porch, rear };
}
export const post = (h: Half, d: number, kind: 'turned' | 'square'): RoofPart[] => {
  const { K, X } = h, a = X(d), b = T.porch.b, f = T.porch.floor, box = (r: number, y0: number, y1: number, c: string): RoofPart => K.slab(a - r, b - r, a + r, b + r, y0, y1, c), P = '#b9b8ae';
  return kind === 'square' ? [box(0.09, f, 3.32, P)] : [box(0.075, f, 1.1, GREEN), box(0.045, 1.1, 2.6, P), box(0.07, 2.55, 3.32, P), ...nearOnly([[1.1, 1.22, 0.085], [1.3, 1.36, 0.07], [1.42, 2.1, 0.062], [2.12, 2.18, 0.075], [2.3, 2.36, 0.07], [2.44, 2.56, 0.08]].map(([y0, y1, r]) => box(r!, y0!, y1!, P)))];
};
export function steps(h: Half): RoofPart[] {
  const { K, H } = h, f = T.porch.floor, rail = (a: number): RoofPart[] => K.fence([[a, 2.7, f], [a, 4.0, 0.02]], 0.85, IRON, { pitch: 0.13, width: 0.018, thick: 0.02 });
  return [...post(h, 0, 'turned'), ...K.flight(124.35, 126.15, 2.85, f, 4, 0.29, CONCRETE), ...rail(124.3), ...rail(126.2), H('#b4b3a8', ...[-0.03, 0.03].flatMap((d): P3[] => [[d, T.front, f], [d, 2.5, f], [d, T.front, 2.35], [d, 2.5, 1.75]])), H(GREEN, ...[-0.05, 0.05].flatMap((d): P3[] => [[d, T.front, 2.35], [d, 2.52, 1.75], [d, T.front, 2.42], [d, 2.52, 1.82]]))];
}
