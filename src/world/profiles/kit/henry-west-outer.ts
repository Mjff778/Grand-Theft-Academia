import type { RoofPart } from '../../appearance/profile.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { bar, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { tall } from './baldwin-north-end.ts';
import { henryHouse } from './henry-west-bays.ts';
import { groundBay, slanted } from './henry-west-ground.ts';
import type { Front } from './henry-west-plan.ts';
import { groundLine, OUTER_BAY as B, OUTER_PORCH as P } from './henry-west-south-plan.ts';

export const DEEP_RED = '#87443c', SEAM = '#753930', WHITE = '#c0beb9', STONE = '#8b867d', PARAPET = '#96604f';
export const COAT = { colour: '#9b9e9d', kind: 'siding' as const, mortar: '#8a8d8c' };
export function outerHouse(house: House, h: Front) {
  const T = henryHouse(house, h, { brick: DEEP_RED, mortar: SEAM, relief: '#713a33', kind: 'painted-brick', trim: WHITE, gutter: '#b1b0ac', tiles: '#6d7073', line: '#5b5e61', frame: WHITE, sill: WHITE, base: STONE }), { K, X, H, slab, c } = T, E = h.end, W = h.wall, q = groundBay(T.T, B, W), wall = K.lift(T.frontOf(0, E, W), 0.06);
  const plain = { frame: WHITE, sill: WHITE };
  function front(o: { stained: boolean }): RoofPart[] {
    const [n0, n1] = slanted(q.near, 0.46), [f0, f1] = slanted(q.far, 0.46), m = (B.f0 + B.f1) / 2, up = (d: number, w: number): RoofPart[] => tall(T.T, wall, X(d - w / 2), X(d + w / 2), 4.45, 6.6, { ...plain, transom: 6.02, rail: 5.15, stained: o.stained });
    K.sash(T.attic, X(c - 0.26), X(c + 0.26), 7.95, 8.75, { rail: 0 });
    return [
      ...T.walls([], 0.5), K.course(q.path, 0.5, B.top, 0.06, DEEP_RED, 'painted-brick', SEAM), K.course(q.path, 0, 0.55, 0.1, STONE, 'rough-stone', '#757067'), ...up(0.94, 0.8), ...up(3.0, 0.66), ...up(4.24, 0.66),
      ...tall(T.T, q.mid, X(m - 0.46), X(m + 0.46), 1.15, 3.35, { ...plain, transom: 2.82, rail: 1.7, stained: o.stained }), ...tall(T.T, q.near, n0, n1, 1.15, 3.35, { ...plain, transom: 2.82, rail: 1.7 }), ...tall(T.T, q.far, f0, f1, 1.15, 3.35, { ...plain, transom: 2.82, rail: 1.7 }),
      ...T.bricks(T.attic, X(c - 1.3), X(c + 1.3), 7.42, 7.66, 0.13),
    ];
  }
  function brim(): RoofPart[] {
    const out = (g: number): AB[] => [[B.in - g * 0.9, W], [B.f0 - g * 0.45, B.b + g], [B.f1 + g * 0.45, B.b + g], [B.out + g * 0.9, W]], at = (g: number, y: number): P3[] => out(g).map(([d, b]): P3 => [d, b, y]), [l0, l1, l2, l3] = groundLine(B, W);
    return [
      H(WHITE, ...at(0.06, 3.42), ...at(0.4, 3.86)), H(WHITE, ...at(0.4, 3.85), ...at(0.4, 3.98)), H('#a9a8a4', ...at(0.44, 3.93), ...at(0.44, 4.02)), H('#77787a', ...at(0.4, 4.0), [B.in, W, 4.24], [B.out, W, 4.24]),
      ...nearOnly(([[l0, l1], [l1, l2], [l2, l3]] as [AB, AB][]).flatMap(([p, r]) => range(5).map((i) => { const t = (i + 0.5) / 5, d = p[0] + (r[0] - p[0]) * t, b = p[1] + (r[1] - p[1]) * t, nd = (r[1] - p[1]) / Math.hypot(r[0] - p[0], r[1] - p[1]), nb = (r[0] - p[0]) / Math.hypot(r[0] - p[0], r[1] - p[1]); return H('#9c9b97', ...[-0.012, 0.012].flatMap((s): P3[] => [[d + nb * s - nd * 0.06, b + nd * s + nb * 0.08, 3.46], [d + nb * s - nd * 0.38, b + nd * s + nb * 0.4, 3.84], [d + nb * s, b + nd * s, 3.6]])); }))),
    ];
  }
  function porch(o: { posts: readonly number[]; step: string; worn: string }): RoofPart[] {
    const y = h.floor, e = P.b, g = 0.3, d1 = P.d + 0.55, q0: P3[] = [[0, e + g, P.low], [d1, e + g, P.low], [P.d - 0.55, W, P.high], [0, W, P.high]], cheek: P3[] = [[d1, e + g, P.low], [d1, W, P.low], [P.d - 0.55, W, P.high]], F = K.lift(T.frontOf(0, P.d, e), 0), bb = 5.42;
    return [
      slab(0, W, P.d, e, 0, y, '#8a6257'), K.block4(...(([p, r]) => [p, e - 0.2, r, e] as const)(T.span(0, P.d)), 0, 1.02, PARAPET, 'brick', '#83503f'), slab(0, e - 0.26, P.d + 0.05, e + 0.06, 1.02, 1.12, '#8a4a40'), slab(P.d - 0.2, W, P.d, bb - 0.15, 0, 1.02, PARAPET),
      ...[1, 2].map((i) => slab(P.d - 0.1, bb, P.d + 0.32 * i, e - 0.02, 0, y - (y / 3) * i, o.step)), ...nearOnly([slab(P.d - 0.06, bb + 0.02, P.d + 0.012, e - 0.04, y - 0.05, y + 0.004, o.worn), ...[1, 2].map((i) => slab(P.d + 0.32 * i - 0.05, bb + 0.02, P.d + 0.32 * i + 0.012, e - 0.04, y - (y / 3) * i - 0.05, y - (y / 3) * i + 0.004, o.worn))]),
      ...o.posts.map((d) => slab(d - 0.075, e - 0.18, d + 0.075, e - 0.03, 1.1, 2.55, WHITE)), slab(0, e - 0.2, P.d + 0.08, e, 2.52, 2.86, WHITE), slab(P.d - 0.08, W, P.d + 0.08, e - 0.05, 2.7, 2.86, WHITE), slab(0, W, d1, e + g - 0.04, P.low - 0.1, P.low - 0.05, '#aab2c4'), slab(0, e + g - 0.05, d1, e + g, P.low - 0.12, P.low + 0.02, WHITE), slab(d1 - 0.05, W, d1, e + g, P.low - 0.12, P.low + 0.02, WHITE),
      H('#6d7073', ...q0, ...cheek, [0, W, P.low], [0, e + g, P.low - 0.04], [d1, W, P.low - 0.04]), K.slates([q0, cheek].map((f) => f.map(([d, b, z]): P3 => [X(d), b, z])), 0.2, '#5b5e61'), K.gutter(...T.span(0, d1), e + g, P.low + 0.02, '#a9a8a4'),
      ...T.slopeOf([[1.0, e + g + 0.05, 3.02], [0, e + g + 0.05, 3.72], [0, 5.0, 3.72], [1.0, 6.75, 3.02]], '#6d7073', '#5b5e61', 0.08), H(WHITE, ...[e + g - 0.05, e + g - 0.2].flatMap((b): P3[] => [[0, b, 2.98], [0.9, b, 2.98], [0, b, 3.6]])), H(WHITE, ...[e + g + 0.09, e + g + 0.02].flatMap((b): P3[] => [[1.03, b, 3.0], [0, b, 3.73], [1.0, b, 2.9], [0, b, 3.58]])), slab(0, e + g - 0.06, 1.0, e + g + 0.06, 2.93, 3.02, WHITE),
      ...nearOnly(range(4).map((i) => bar(F.F, ...((s: number): [number, number] => [s - 0.008, s + 0.008])(F.s(X(0.12 + i * 0.2))), 3.04, 3.5 - i * 0.13, g - 0.035, '#a3a29e', g - 0.06))),
    ];
  }
  const shutter = (S: Side, p: number, r: number, y0: number, y1: number): RoofPart[] => { const s0 = Math.min(S.s(p), S.s(r)), s1 = Math.max(S.s(p), S.s(r)), n = Math.floor((y1 - y0 - 0.16) / 0.11); return [bar(S.F, s0, s1, y0, y1, 0.05, '#c2c4c5'), ...nearOnly(range(n).map((i) => bar(S.F, s0 + 0.035, s1 - 0.035, y0 + 0.09 + i * 0.11, y0 + 0.115 + i * 0.11, 0.056, '#9b9da0')))]; };
  return { ...T, q, wall, front, brim, porch, shutter };
}
