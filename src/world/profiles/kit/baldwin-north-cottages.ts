import type { RoofPart } from '../../appearance/profile.ts';
import { turned } from './baldwin-north-gables.ts';
import { halfHouse, louvre, scallops, type Half } from './baldwin-north-halves.ts';
import { ROOF_W, type Cottages } from './baldwin-north-east-plan.ts';
import { CONCRETE, LINING, nearOnly, WHITE, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';

export interface CottagePaint { brick: string; seam: string; gable?: string; gableSeam?: string; tiles: string; line: string; board: string; gutter: string; frame: string }
export function cottageHalf(house: House, T: Cottages, k: 1 | -1, C: CottagePaint, o: { reach: number; free?: { over: number; colour?: string; kind?: 'siding' | 'painted-brick'; mortar?: string }; scrolls?: boolean }) {
  const h = halfHouse(house, T.party, k, { brick: C.gable ?? C.brick, mortar: C.gableSeam ?? C.seam, frame: C.frame, sill: WHITE, surface: 'painted-brick', shade: '#2b2523' }), { X, slab, K, H, span } = h, i = k > 0 ? 1 : 0;
  const step = T.step[i], end = T.end[i], wing = T.wing.end[i], S = ROOF_W, G = T.gable, block = h.frontOf(step, end, T.block), mid = h.frontOf(0, step, T.mid), cheek = h.inside(step, T.mid, T.block), b = T.mid + T.over;
  const roofs = (): RoofPart[] => [
    ...h.roof(S, o.reach, C.tiles, C.line, { open: [G.half, T.mid - 0.1], ...(o.free ? { free: { b0: T.back, b1: T.block, y0: 5.72, ...o.free } } : {}) }),
    ...h.gableHalf(G, T.mid, 6.2, Math.min(step, G.half - 0.06), S, { tiles: C.tiles, line: C.line, board: C.board, deep: 0.27, over: T.over }), slab(G.half - 0.1, T.mid, G.half + 0.12, b + 0.04, G.foot - 0.36, G.foot - 0.12, C.board),
    ...(o.scrolls ? scallops(h, G, b + 0.01, 0.27, 0.36, G.half - 0.12, 8, 0.155, C.board, C.gable ?? C.brick) : []),
    slab(G.half + 0.02, T.mid, o.reach, S.front[0] - 0.02, 6.16, 6.26, C.board), slab(G.half + 0.04, T.mid, o.reach, S.front[0] - 0.05, 6.14, 6.16, LINING), K.gutter(...span(G.half + 0.02, o.reach + (o.free?.over ?? 0)), S.front[0], S.front[1] + 0.02, C.gutter),
    ...h.wing({ ...T.wing, end: wing }, T.back, S, C.tiles, C.line, C.gutter, C.board), slab(wing, T.back - 0.26, o.reach, T.back, 5.72, 5.84, C.gutter),
  ];
  const base = (colour: string, seam: string, foot: string, y: number, stone: 'rough-stone' | 'painted-brick' = 'rough-stone'): RoofPart[] => [
    K.course(h.line([step, T.mid], [step, T.block], [end, T.block]), y, 3.55, 0.012, colour, 'painted-brick', seam), K.course(h.line([0, T.mid], [step, T.mid]), 0, 3.6, 0.012, colour, 'painted-brick', seam), K.course(h.line([step, T.mid], [step, T.block], [end, T.block]), 0, y, 0.05, foot, stone, '#4c4843'),
  ];
  const rear = (): RoofPart[] => {
    const N = h.backOf(0, wing, T.wing.b), E = h.outside(wing, T.wing.b, T.back), q = { frame: WHITE, sill: WHITE };
    K.sash(N, X(0.9), X(1.8), 3.7, 5.2, q); K.sash(N, X(2.9), X(3.8), 3.7, 5.2, q); K.sash(N, X(0.9), X(2.0), 1.1, 2.6, { ...q, rail: 0, lights: 2 }); K.sash(E, -12.4, -11.5, 3.7, 5.1, q); K.sash(E, -10.2, -9.2, 1.1, 2.6, q);
    return [...K.door(N, X(3.0), X(3.9), 0.02, 2.15, { frame: WHITE, leaf: '#5f625e', panes: [[0.2, 0.55, 0.8, 0.92]] }), ...K.pipe(E, T.wing.b + 0.3, 0.2, T.wing.eave - 0.1, C.gutter), slab(2.9, T.wing.b - 0.9, 4.0, T.wing.b, 0, 0.1, CONCRETE)];
  };
  return { ...h, h, T, C, step, end, block, mid, cheek, roofs, base, rear };
}
export type Cottage = ReturnType<typeof cottageHalf>;
export const vent = (h: Half, b: number, c: number, ring: string): RoofPart[] => louvre(h, c, b, 6.98, 0.6, 0.93, { frame: '#c3c2bb', slats: '#8d8d87', ring, sill: ring });

export function hippedPorch(c: Cottage, o: { post: string; tiles: string; line: string; rail: string; reach: number }): RoofPart[] {
  const { X, H, K, slab, T } = c, f = T.floor, low = 2.92, top = 4.36, e = 4.98, w = o.reach, roof: P3[] = [[0, e, low], [w, e, low], [w - 0.95, T.mid, top], [0, T.mid, top]], hip: P3[] = [[w, e, low], [w, T.block, low], [w - 0.95, T.mid, top]], place = (q: P3[]): P3[] => q.map(([d, b, y]) => [X(d), b, y]);
  const at = c.step - 0.08, posts = (d: number, colour: string): RoofPart => slab(d - 0.06, 4.66, d + 0.06, 4.78, f, 2.6, colour), rail = (p: P3, q: P3): RoofPart[] => K.fence(place([p, q]), 0.72, o.rail, { pitch: 0.13, width: 0.045, thick: 0.03, rail: 0.06 });
  return [
    H(o.tiles, ...roof, ...hip, [0, T.mid, low + 0.3], [w - 0.4, T.mid, low + 0.05]), K.slates([place(roof), place(hip)], 0.17, o.line), K.gutter(...c.span(0, w), e, low - 0.02, '#3a2f2b'), slab(0, T.mid, w - 0.1, e - 0.04, low - 0.12, low - 0.08, LINING),
    slab(0, 4.66, at + 0.06, 4.78, 2.57, low - 0.1, WHITE), slab(at - 0.06, T.block, at + 0.06, 4.7, 2.57, low - 0.1, WHITE), posts(at, o.post),
    slab(0, T.mid - 0.05, at + 0.1, 4.85, 0, f - 0.05, '#6d675e'), slab(0, T.mid - 0.05, at + 0.12, 4.88, f - 0.05, f, '#7b7469'), ...K.flight(...c.span(0.04, 0.96), 4.88, f, 4, 0.28, CONCRETE), ...rail([at, 2.75, f], [at, 4.66, f]), ...rail([1.02, 4.72, f], [at, 4.72, f]),
  ];
}
export function columnPorch(c: Cottage, o: { pier: string; seam: string; reach: number; roof: string }): RoofPart[] {
  const { X, K, slab, T } = c, f = T.floor, w = o.reach, d = w - 0.36, b = 4.55, column = (p: number): RoofPart[] => [...turned(K, X(p), b, [[1.6, 0.125], [1.68, 0.105], [2.3, 0.105], [3.18, 0.085], [3.24, 0.12], [3.32, 0.12]], '#c3c2ba', 8), slab(p - 0.15, b - 0.15, p + 0.15, b + 0.15, 3.3, 3.37, '#c3c2ba')];
  const pier = (p: number, q: number): RoofPart[] => [K.block4(Math.min(X(p), X(q)), b - 0.23, Math.max(X(p), X(q)), b + 0.23, 0, 1.48, o.pier, 'painted-brick', o.seam), slab(p - 0.04, b - 0.27, q + 0.04, b + 0.27, 1.48, 1.6, '#8f8a80')];
  return [
    slab(0, T.mid, w, 4.8, 3.7, 3.83, o.roof), slab(0, T.mid, w - 0.06, 4.75, 3.62, 3.7, '#b3b2aa'), slab(0, T.mid, w - 0.1, 4.7, 3.6, 3.62, LINING), slab(0, b - 0.11, w - 0.2, b + 0.11, 3.36, 3.62, '#bdbcb4'), slab(w - 0.46, T.mid, w - 0.24, b - 0.1, 3.36, 3.62, '#bdbcb4'),
    ...column(d), ...pier(d - 0.23, d + 0.23), slab(0, T.mid - 0.05, d + 0.22, 4.78, 0, f, CONCRETE),
  ];
}
export const middle = (c: Cottage, pier: string, seam: string): RoofPart[] => { const { K, T, H } = c, a = T.party + 0.08, b = 4.55; return [
  ...turned(K, a, b, [[1.6, 0.125], [1.68, 0.105], [2.3, 0.105], [3.18, 0.085], [3.24, 0.12], [3.32, 0.12]], '#c3c2ba', 8), K.block4(a - 0.23, b - 0.23, a + 0.23, b + 0.23, 0, 1.48, pier, 'painted-brick', seam), K.slab(a - 0.27, b - 0.27, a + 0.27, b + 0.27, 1.48, 1.6, '#8f8a80'),
  H('#b9b8b0', ...[0.02, 0.1].flatMap((d): P3[] => [[d, T.mid, 0.5], [d, 4.3, 0.5], [d, T.mid, 2.5], [d, 4.3, 1.35]])),
]; };
export function broad(c: Cottage, p: number, q: number, y0: number, y1: number, mullions: readonly (readonly [number, number])[], rails: readonly (readonly [number, number, number])[], o: { frame?: string; trim?: string; out?: number } = {}): RoofPart[] {
  const S = c.block, trim = o.trim ?? WHITE;
  c.K.sash(S, p, q, y0, y1, { rail: 0, sill: false, frame: o.frame ?? WHITE });
  return [c.on(S, p - 0.09, q + 0.09, y0 - 0.09, y1 + 0.09, 0.02, trim), c.on(S, p - 0.14, q + 0.14, y0 - 0.17, y0 - 0.06, 0.11, trim), ...mullions.map(([u, v]) => c.on(S, u, v, y0, y1, 0.1, trim, 0)), ...nearOnly(rails.map(([u, v, y]) => c.on(S, u, v, y - 0.03, y + 0.03, 0.095, o.frame ?? WHITE, 0)))];
}
