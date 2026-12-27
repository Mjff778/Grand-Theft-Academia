import type { RoofPart } from '../../appearance/profile.ts';
import { BOWED as T } from './baldwin-north-east-plan.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { bar, CONCRETE, LINING, nearOnly, range, WHITE, type P3, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';

export interface BowedPaint { wall: string; seam: string; surface: 'stucco' | 'painted-brick'; mansard: string; slates?: string; trim: string; side: string; sideSeam: string }
export const DECK = '#5b5d5e';
export function bowedHalf(house: House, k: 1 | -1, C: BowedPaint) {
  const h = halfHouse(house, T.party, k, { brick: C.wall, mortar: C.seam, frame: WHITE, sill: false, surface: C.surface, shade: '#3b352c' }), { X, H, K, slab, line } = h, inner = T.end - T.fire, wall = h.frontOf(0, T.bay[0][0], T.wall);
  const [p0, p1, p2, p3] = T.bay, seg = (p: readonly [number, number], q: readonly [number, number]): Side => { const [l, r] = line(p, q); return K.side(l!, r!); }, near = seg(p0, p1), mid = seg(p1, p2), far = seg(p2, p3);
  const foot = [[0, T.wall], ...T.bay, [inner, T.wall]] as const, curb = [[0, 0.85], ...T.curb.slice(0, 4), [inner, 0.8]] as const;
  const face = (): RoofPart[] => {
    const framed = (S: Side, d0: number, d1: number, rail: number): RoofPart[] => { const p = X(d0), q = X(d1); K.sash(S, p, q, 1.05, 2.9, { rail }); const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), F = S.F; return [bar(F, s0 - 0.13, s1 + 0.13, 0.98, 3.02, 0.02, C.trim), bar(F, s0 - 0.13, s1 + 0.13, 2.92, 3.06, 0.07, C.trim), ...nearOnly([s0 - 0.13, s1 + 0.05].map((s) => bar(F, s, s + 0.08, 1.0, 2.95, 0.07, C.trim))), bar(F, s0 - 0.17, s1 + 0.17, 0.88, 0.99, 0.13, C.trim)]; };
    const path = line([0, T.wall], ...T.bay, [T.end, T.wall]), bracket = (S: Side, d: number): RoofPart[] => { const s = S.s(X(d)), F = S.F; return nearOnly([F.solid([[s - 0.05, 4.02], [s + 0.05, 4.02], [s + 0.07, 4.4], [s - 0.07, 4.4]], -0.02, 0.09, C.trim), bar(F, s - 0.07, s + 0.07, 4.2, 4.42, 0.16, C.trim)]); };
    return [
      ...framed(mid, 3.19, 4.39, 0.5), ...framed(far, 5.05, 5.62, 0.5), ...framed(near, 2.16, 2.74, 0.5), K.course(path, 4.38, 4.52, 0.12, C.trim), K.course(path, 4.52, 4.68, 0.24, C.trim), K.course(path, 4.26, 4.36, 0.04, C.trim),
      ...[0.22, 0.56, 1.55].flatMap((d) => bracket(wall, d)), ...bracket(mid, 3.0), ...bracket(mid, 4.8), ...bracket(far, 6.0), ...bracket(near, 2.0),
    ];
  };
  const mansard = (): RoofPart[] => {
    const y0 = T.foot, y1 = T.top, faces = foot.slice(1).map((q, i) => { const p = foot[i]!, t = curb[i]!, u = curb[i + 1]!; return [[p[0], p[1], y0], [q[0], q[1], y0], [u[0], u[1], y1], [t[0], t[1], y1]] as P3[]; }), rear = T.rear + 0.05, W = T.end;
    const rim = (d: number, y: number): P3[] => curb.map(([p, b], i): P3 => [p + (i === 0 || i === curb.length - 1 ? 0 : i < 3 ? -d * 0.5 : d * 0.5), b + d, y]), low = rim(0.05, y1 - 0.02), high = rim(0.16, y1 + 0.14), up = rim(0.16, y1 + 0.2), inn = rim(-0.25, y1);
    return [
      ...faces.map((q) => H(C.mansard, ...q, ...q.map(([d, b, y]): P3 => [d, b - 0.35, y]))), ...(C.slates ? [K.slates(faces.map((q) => q.map(([d, b, y]): P3 => [X(d), b, y])), 0.2, C.slates)] : []),
      ...range(curb.length - 1).map((i) => H(C.trim, low[i]!, low[i + 1]!, high[i]!, high[i + 1]!, up[i]!, up[i + 1]!, inn[i]!, inn[i + 1]!, [inn[i]![0], inn[i]![1], y1 + 0.2], [inn[i + 1]![0], inn[i + 1]![1], y1 + 0.2])),
      H(DECK, ...[0, inner + 0.05].flatMap((d): P3[] => [[d, 0.85, y1 + 0.17], [d, 0.85, 6.4], [d, T.back - 0.25, rear], [d, T.back - 0.25, 6.45]])), H(DECK, ...[y1, y1 + 0.17].flatMap((y): P3[] => [[2.1, 0.8, y], [3.05, 1.6, y], [4.65, 1.6, y], [5.5, 0.8, y]])),
      H(C.side, ...[inner, W + 0.02].flatMap((d): P3[] => [[d, T.wall + 0.18, 4.6], [d, 0.98, y1 + 0.3], [d, 0.4, y1 + 0.34], [d, T.back, rear + 0.3], [d, T.back, 4.6]])), H('#4a4643', ...[inner - 0.04, W + 0.06].flatMap((d): P3[] => [[d, 1.02, y1 + 0.28], [d, 1.02, y1 + 0.36], [d, 0.4, y1 + 0.42], [d, T.back - 0.05, rear + 0.38], [d, T.back - 0.05, rear + 0.3]])),
      H(C.wall, ...[inner, W + 0.02].flatMap((d): P3[] => [[d, T.wall - 0.1, 3.72], [d, T.wall + 0.1, 3.72], [d, T.wall + 0.42, 4.5], [d, T.wall + 0.42, 5.05], [d, T.wall + 0.1, 5.2], [d, T.wall - 0.1, 5.2]])), K.course(line([W, T.wall], [W, T.back]), 0, 4.62, 0.012, C.side, 'brick', C.sideSeam),
      K.gutter(...h.span(0, W), T.back - 0.34, rear, '#c0c0ba', 1),
    ];
  };
  const dormers = (square: boolean): RoofPart[] => {
    const D = T.dormer, c = D.d, b = D.b, S = h.frontOf(c - 1, c + 1, b), P = h.frontOf(0, 1.3, 1.32), y = 6.2, peak = 6.98, w = 0.62;
    const white = C.trim, arch = (Q: Side, at: number): RoofPart[] => [...K.arched(Q, at, 4.95, 0.6, 1.08, { ring: white, sill: white, frame: WHITE }), ...nearOnly([bar(Q.F, Q.s(at) - 0.06, Q.s(at) + 0.06, 6.02, 6.26, 0.12, white), ...[-0.42, 0.34].map((d) => bar(Q.F, Q.s(at) + d, Q.s(at) + d + 0.08, 4.95, 5.7, 0.06, white))])];
    const chevron = (d0: number, y2: number, d1: number, y3: number, v: number): RoofPart => H(white, ...[v, v - 0.32].flatMap((t): P3[] => [[d0, t, y2], [d1, t, y3], [d0, t, y2 - 0.2], [d1, t, y3 - 0.22]]));
    if (square) K.sash(P, X(0.24), X(0.86), 4.95, 6.06, { frame: WHITE });
    return [
      H(C.mansard, ...[b, 1.3].flatMap((t): P3[] => [[c - w, t, 4.72], [c + w, t, 4.72], [c - w, t, y], [c + w, t, y], [c, t, peak - 0.14]])), chevron(c - 0.84, y, c, peak, b + 0.2), chevron(c + 0.84, y, c, peak, b + 0.2), H(DECK, ...[b + 0.18, 1.2].flatMap((t): P3[] => [[c - 0.84, t, y], [c, t, peak], [c + 0.84, t, y], [c, t, peak - 0.1]])), ...arch(S, X(c)), slab(c - 0.78, b - 0.1, c + 0.78, b + 0.16, 4.68, 4.8, white), ...[-1, 1].map((j) => slab(c + j * 0.84 - 0.12, b - 0.1, c + j * 0.84 + 0.12, b + 0.2, y - 0.2, y - 0.08, white)),
      H(square ? white : C.mansard, ...[1.32, 0.6].flatMap((t): P3[] => [[0, t, 4.72], [1.12, t, 4.72], [1.12, t, y], [0.5, t, 6.82], [0, t, 6.82]])), chevron(1.36, y + 0.02, 0.5, 6.98, 1.5), H(white, ...[1.5, 1.18].flatMap((t): P3[] => [[0, t, 6.98], [0.52, t, 6.98], [0, t, 6.76], [0.52, t, 6.76]])), H(DECK, ...[1.5, 0.5].flatMap((t): P3[] => [[0, t, 7.0], [0.5, t, 7.0], [1.36, t, y + 0.04], [0, t, 6.9]])),
      slab(0, 1.2, 1.3, 1.46, 4.68, 4.8, white), slab(1.24, 1.2, 1.46, 1.5, y - 0.18, y - 0.06, white), ...(square ? [bar(P.F, P.s(X(0.55)) - 0.4, P.s(X(0.55)) + 0.4, 4.85, 6.16, 0.02, white)] : arch(P, X(0.52))),
    ];
  };
  const porch = (o: { tiles: string; line: string; leaf: string }): RoofPart[] => {
    const Q = T.porch, e = Q.b + 0.1, roof: P3[] = [[0, e, Q.y + 0.04], [Q.d, e, Q.y + 0.04], [Q.d - 0.35, T.wall, Q.wall + 0.1], [0, T.wall, Q.wall + 0.1]], hip: P3[] = [[Q.d, e, Q.y + 0.04], [Q.d, 1.5, Q.y + 0.04], [Q.d - 0.35, T.wall, Q.wall + 0.1]], place = (q: P3[]): P3[] => q.map(([d, b, y]) => [X(d), b, y]);
    return [
      H(o.tiles, ...roof, ...hip, [0, T.wall, Q.y + 0.1]), K.slates([place(roof), place(hip)], 0.17, o.line), slab(0, e - 0.08, Q.d + 0.02, e, Q.y - 0.14, Q.y + 0.03, C.trim), slab(0, T.wall, Q.d - 0.05, e - 0.04, Q.y - 0.06, Q.y - 0.02, LINING), K.gutter(...h.span(0, Q.d + 0.02), e, Q.y + 0.03, C.trim),
      ...K.door(wall, X(0.4), X(1.66), Q.floor, 3.04, { frame: C.trim, leaf: o.leaf, light: 0.5, knob: k > 0 ? 'l' : 'r' }), ...nearOnly([...[[0.52, 0.6], [1.0, 1.06], [1.46, 1.54]].map(([p, q]) => h.on(wall, X(p!), X(q!), 0.56, 2.44, 0.11, '#c4c3bc')), ...[0.58, 1.35, 2.36].map((y) => h.on(wall, X(0.52), X(1.54), y, y + 0.08, 0.11, '#c4c3bc'))]),
      slab(0, T.wall - 0.05, 1.85, 2.05, 0, Q.floor, CONCRETE), ...K.flight(...h.span(0.1, 1.6), 2.05, Q.floor, 3, 0.28, CONCRETE),
    ];
  };
  const rear = (tiles: string, rows: string): RoofPart[] => {
    const W = T.wing, [p, q] = h.span(W.d0, W.d1), N = h.backOf(W.d0, W.d1, W.b), B = h.backOf(W.d1, T.end, T.back);
    K.sash(N, X(0.9), X(1.8), 1.2, 2.6); K.sash(N, X(3.2), X(4.1), 3.2, 4.3); K.sash(N, X(1.2), X(2.1), 3.2, 4.3); K.sash(B, X(5.1), X(5.9), 4.6, 5.9); K.sash(B, X(5.1), X(5.9), 1.2, 2.8);
    return [
      ...K.pitched('a', W.ridge, W.b - 0.2, T.back + 0.05, p - 0.12, q + 0.12, W.y, W.eave, tiles, rows, { yFoot1: 5.25, thick: 0.14 }), ...[p + 0.1, q - 0.1].map((a) => K.hull(C.wall, ...[a - 0.08, a + 0.08].flatMap((v): P3[] => [[v, W.b, W.eave - 0.1], [v, T.back, W.eave - 0.1], [v, T.back, 5.1], [v, W.ridge, W.y - 0.14]]))),
      ...K.door(N, X(3.0), X(3.9), 0.02, 2.1, { frame: WHITE, leaf: '#6b665c', panes: [[0.2, 0.55, 0.8, 0.92]] }), K.gutter(p - 0.12, q + 0.12, W.b - 0.2, W.eave + 0.02, WHITE, -1),
    ];
  };
  return { ...h, h, wall, face, mansard, dormers, porch, rear };
}
