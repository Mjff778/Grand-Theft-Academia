import type { RoofPart } from '../../appearance/profile.ts';
import { crown, dormer, turned } from './baldwin-north-gables.ts';
import { GLASS, houseKit, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { ROW_C as T } from './baldwin-south-plan.ts';

export const TRIM = '#cbcac3', WARM = '#c3bda9', CAP = '#8f918d', OLD_BRICK = '#6d4738', OLD_MORTAR = '#96806f';
export interface RowPaint { wall: string; seam: string; tiles: string; line: string; dormer: string; side: string }
export interface RowPlan { a0: number; a1: number; bay: readonly [number, number, number, number]; dormer: number; window: readonly [number, number]; door: readonly [number, number]; steps: readonly [number, number]; porch: readonly [number, number] }

export function rowHouse(house: House, C: RowPaint, Z: RowPlan) {
  const K = houseKit(house, { brick: C.wall, mortar: C.seam, frame: TRIM, sill: TRIM, surface: 'painted-brick', shade: '#26221f' }), { hull, slab, sash, on, front } = K, P = T.porch, E = T.eave, R = T.top, f = P.floor, wall = front(Z.a0, Z.a1, T.b1), slopeAt = (y: number): number => E.b - ((y - E.y) / (R.y - E.y)) * (E.b - R.b);

  const bay = (o: { transom?: boolean; low?: boolean } = {}): RoofPart[] => {
    const [c0, f0, f1, c1] = Z.bay, b = 2.1, w = T.b1, ring = (d: number, y: number): P3[] => [[c0 - d, w - 0.02, y], [f0 - d * 0.5, b + d, y], [f1 + d * 0.5, b + d, y], [c1 + d, w - 0.02, y]], faces = [K.side([c0, w], [f0, b]), K.side([f0, b], [f1, b]), K.side([f1, b], [c1, w])], bare = { rail: 0, sill: false as const };
    faces.forEach((S, i) => {
      const at: Side = { F: S.F, s: (x) => x }, n = S.F.length, m = i === 1 ? 0.07 : 0.1, y0 = 5.16, y1 = o.transom ? 6.52 : 6.84;
      if (o.transom) sash(at, m, n - m, 6.58, 6.86, bare);
      if (o.low && i === 1) { sash(at, m, n - m, 5.66, y1, bare); sash(at, m, n - m, y0, 5.6, { ...bare, lights: 2 }); } else sash(at, m, n - m, y0, y1, { sill: false, rail: i === 1 && !o.transom ? 0 : 0.5 });
    });
    return [hull(TRIM, ...ring(0, 4.98), ...ring(0, 7.24)), hull(TRIM, ...ring(0, 4.84), ...ring(0.05, 4.9), ...ring(0.06, 5.04)), ...nearOnly([hull('#b4b3ab', ...ring(0.02, 6.98), ...ring(0.02, 7.02))])];
  };
  const roofs = (face: (S: Side, c: number) => RoofPart[], p = Z.a0, q = Z.a1): RoofPart[] => {
    const c = Z.dormer, h = 0.84, S = front(c - h, c + h, 1.9);
    return [
      hull(C.tiles, ...[p, q].flatMap((a): P3[] => [[a, E.b, E.y - 0.02], [a, E.b, E.y + 0.06], [a, R.b, R.y + 0.05], [a, R.b - 0.1, 7.3]])), K.slates([[[p, E.b, E.y + 0.06], [q, E.b, E.y + 0.06], [q, R.b, R.y + 0.05], [p, R.b, R.y + 0.05]]], 0.17, C.line), slab(p, T.b0, q, R.b + 0.02, R.y - 0.02, R.y + 0.07, '#5d6061'),
      hull(TRIM, ...[p, q].flatMap((a): P3[] => [[a, T.b1 - 0.02, 6.86], [a, T.b1 + 0.08, 6.86], [a, E.b - 0.05, 7.24], [a, E.b - 0.05, 7.33], [a, T.b1 - 0.02, 7.33]])), K.gutter(p, q, E.b, E.y + 0.03, '#3b2f29'),
      ...dormer(K, c - h, c + h, 1.9, 0.5, 7.9, 9.72, 10.36, { side: C.side, tiles: C.tiles, line: C.line, trim: TRIM, over: 0.38, face: C.dormer, feet: 0.05 }), hull(TRIM, ...[1.92, 2.34].flatMap((b): P3[] => [[c - h - 0.34, b, 9.58], [c - h + 0.22, b, 9.58], [c - h - 0.34, b, 9.7], [c - h + 0.22, b, 9.76]])), hull(TRIM, ...[1.92, 2.34].flatMap((b): P3[] => [[c + h + 0.34, b, 9.58], [c + h - 0.22, b, 9.58], [c + h + 0.34, b, 9.7], [c + h - 0.22, b, 9.76]])),
      ...face(S, c),
    ];
  };
  const fireWall = (p: number, q: number, paint: string, seam: string, top: string, cap = CAP): RoofPart[] => {
    const s = 9, F = 2.42, y0 = 5.36, h = 0.17, step = (F - T.b1) / s, rise = (b: number): number => 8.5 + ((F - b) / (F - R.b)) * 2.0, side = (y0a: number, y1a: number, b0a: number, b1a: number, c: string, m: string, kind: 'brick' | 'painted-brick'): RoofPart => K.block4(p, b0a, q, b1a, y0a, y1a, c, kind, m);
    return [
      ...range(s).map((i) => slab(p, T.b1 - 0.1, q, T.b1 + step * (i + 1), y0 + i * h, y0 + (i + 1) * h - (i % 2 ? 0 : 0.03), paint)), side(y0 + s * h, 8.42, R.b, F, paint, seam, 'painted-brick'),
      hull(top, ...[p, q].flatMap((a): P3[] => [[a, F, 8.4], [a, F, 8.5], [a, R.b, rise(R.b)], [a, R.b, 8.4]])), side(R.y - 0.1, rise(R.b), T.b0, R.b, top, OLD_MORTAR, 'brick'), hull(cap, ...[p - 0.03, q + 0.03].flatMap((a): P3[] => [[a, F + 0.04, 8.48], [a, F + 0.04, 8.56], [a, R.b, rise(R.b) + 0.08], [a, R.b, rise(R.b)]])), slab(p - 0.03, T.b0, q + 0.03, R.b, rise(R.b), rise(R.b) + 0.07, cap),
      ...nearOnly(range(s).map((i) => slab(p - 0.005, T.b1, q + 0.005, T.b1 + step * (i + 1) + 0.005, y0 + (i + 1) * h - 0.03, y0 + (i + 1) * h, seam))),
    ];
  };
  const column = (a: number, paint: string, seam: string): RoofPart[] => [K.block4(a - 0.26, P.post - 0.26, a + 0.26, P.post + 0.26, 0, 2.36, paint, 'painted-brick', seam), slab(a - 0.33, P.post - 0.33, a + 0.33, P.post + 0.33, 2.34, 2.48, CAP), ...turned(K, a, P.post, [[2.48, 0.19], [2.54, 0.19], [2.56, 0.16], [3.0, 0.158], [3.66, 0.132], [3.68, 0.17], [3.74, 0.18]], TRIM, 10), slab(a - 0.19, P.post - 0.19, a + 0.19, P.post + 0.19, 3.73, 3.82, TRIM)];
  const gable = (a: number): RoofPart[] => { const h = 1.05, e = 3.62, meet = 2.0; return [...([-1, 1] as const).flatMap((k) => K.slope([[a + k * h, e + 0.04, P.eave - 0.02], [a, e + 0.04, 5.12], [a, meet, 5.12], [a + k * h, e - 0.3, P.eave - 0.02]], C.tiles, C.line, 0.08)), hull(WARM, ...[e, e - 0.08].flatMap((b): P3[] => [[a - h + 0.1, b, P.eave - 0.04], [a + h - 0.1, b, P.eave - 0.04], [a, b, 5.0]])), ...K.barge(a - h, a + h, P.eave - 0.02, [a, 5.13], e + 0.08, TRIM, 0.12, 0.05)]; };
  const porch = (o: { rail: readonly [number, number]; steps: string; worn: string; door: string; glazed: boolean; cellar: boolean }): RoofPart[] => {
    const [p, q] = Z.porch, e = 3.62, b = P.b, y = P.eave, [d0, d1] = Z.door, [w0, w1] = Z.window, [s0, s1] = Z.steps, [r0, r1] = o.rail, roof: P3[] = [[p - 0.0, e, y], [q, e, y], [q, T.b1, P.wall], [p, T.b1, P.wall]];
    sash(wall, w0, w1, 2.76, 3.74, { rail: 0, sill: false }); sash(wall, w0, w1, 2.08, 2.7, { rail: 0, lights: 2, sill: false });
    return [
      hull(C.tiles, ...roof, ...roof.map(([a, v, h]): P3 => [a, v, h - 0.1])), K.slates([roof], 0.2, C.line), slab(p, P.post - 0.17, q, P.post + 0.17, P.beam, y - 0.1, TRIM), ...nearOnly([slab(p, P.post + 0.17, q, P.post + 0.2, P.beam + 0.13, P.beam + 0.17, '#b1b0a8')]), slab(p, T.b1, q, e - 0.02, y - 0.16, y - 0.07, WARM), K.gutter(p, q, e, y, '#3b2f29'),
      slab(p, T.b1 - 0.05, q, b, f - 0.16, f, '#77756d'), slab(p, b - 0.06, q, b + 0.03, f - 0.3, f - 0.02, TRIM), slab(p + 0.02, T.b1 - 0.05, q - 0.02, b - 0.45, 0, f - 0.14, o.cellar ? '#2c2a28' : '#6f6a61'), ...K.flight(s0, s1, b, f, 8, 0.27, o.steps, o.worn),
      ...K.fence([[r0, P.post, f], [r1, P.post, f]], 0.72, TRIM, { pitch: 0.13, width: 0.045, thick: 0.05, posts: false, foot: 0.08 }),
      ...K.door(wall, d0, d1, f + 0.08, 3.46, { frame: TRIM, leaf: o.door, light: o.glazed ? 0 : 0.0, panes: o.glazed ? [[0.16, 0.2, 0.84, 0.94]] : [[0.24, 0.78, 0.76, 0.88]], knob: 'r' }), slab(d0 - 0.08, T.b1, d1 + 0.08, T.b1 + 0.3, f, f + 0.08, '#8b887e'), ...crown(wall, d0, d1, 3.46, 0.12, TRIM, C.wall), ...crown(wall, w0, w1, 3.76, 0.1, TRIM, C.wall), on(wall, w0 - 0.08, w1 + 0.08, 1.96, 2.08, 0.12, CAP), ...nearOnly([on(wall, d1 + 0.22, d1 + 0.5, 2.62, 2.78, 0.12, '#26282a')]),
      ...(o.cellar ? nearOnly([on(front(r0, r1, b - 0.45), (r0 + r1) / 2 - 0.42, (r0 + r1) / 2 + 0.42, 0.02, f - 0.2, 0.04, '#77736a'), ...range(2).flatMap((i) => range(2).map((j) => on(front(r0, r1, b - 0.45), (r0 + r1) / 2 - 0.34 + i * 0.36, (r0 + r1) / 2 - 0.04 + i * 0.36, 0.42 + j * 0.34, 0.7 + j * 0.34, 0.06, GLASS)))]) : []),
    ];
  };
  const newel = (a: number): RoofPart[] => { const b = P.b + 0.02, z = b + 1.85; return [slab(a - 0.08, b - 0.12, a + 0.08, b + 0.04, f - 0.3, f + 0.92, TRIM), ...nearOnly([slab(a - 0.11, b - 0.15, a + 0.11, b + 0.07, f + 0.92, f + 0.98, TRIM), ...turned(K, a, b - 0.04, [[f + 0.98, 0.05], [f + 1.06, 0.11], [f + 1.14, 0.12], [f + 1.24, 0.05]], TRIM, 8), slab(a - 0.05, z - 0.1, a + 0.05, z, 0, 0.95, TRIM)]), hull(TRIM, ...[-0.03, 0.03].flatMap((d): P3[] => [[a + d, b, f + 0.72], [a + d, z, 0.86], [a + d, b, f + 0.8], [a + d, z, 0.94]])), ...nearOnly(range(6).map((i) => { const t = (i + 0.8) / 7, y1 = f + 0.72 - t * (f - 0.14); return slab(a - 0.018, b + t * (z - b) - 0.018, a + 0.018, b + t * (z - b) + 0.018, Math.max(0, y1 - 0.74), y1, TRIM); }))]; };
  const light = (kind: 'slider' | 'pair', o: { box?: boolean; frame?: string } = {}) => (S: Side, c: number): RoofPart[] => {
    const frame = o.frame ?? TRIM, k = { sill: false as const, frame };
    if (kind === 'slider') { sash(S, c - 0.68, c + 0.68, 8.72, 9.56, { ...k, rail: 0 }); sash(S, c - 0.68, c + 0.68, 8.12, 8.66, { ...k, rail: 0, lights: 2 }); } else for (const j of [-0.37, 0.37]) sash(S, c + j - 0.3, c + j + 0.3, 8.14, 9.56, { ...k, rail: 0.48 });
    return [on(S, c - 0.86, c + 0.86, 7.94, 8.1, 0.1, C.dormer), ...(o.box ? nearOnly([on(S, c + 0.12, c + 0.62, 8.18, 8.5, 0.34, '#bfc0bb'), ...range(5).map((i) => on(S, c + 0.17, c + 0.57, 8.22 + i * 0.05, 8.235 + i * 0.05, 0.35, '#6d6f6d'))]) : [])];
  };
  const wing = (p: number, q: number, b: number, top: number, roof: string): RoofPart[] => {
    const N = K.back(p, q, b), W = K.west(p, b, T.b0), S = K.east(q, b, T.b0), y = top - 2.4, m = (b + T.b0) / 2, path: AB[] = [[q, T.b0], [q, b], [p, b], [p, T.b0]];
    sash(N, p + 0.6, p + 1.5, y, y + 1.4); if (q - p > 3) sash(N, q - 1.4, q - 0.6, y, y + 1.4); sash(N, p + 0.6, p + 1.6, 1.2, 2.6); for (const F of [W, S]) { sash(F, m - 0.4, m + 0.4, y, y + 1.4); sash(F, m - 0.4, m + 0.4, 1.4, 2.8); }
    return [slab(p, b, q, T.b0 + 0.05, top - 0.02, top + 0.05, roof), K.course(path, top - 0.05, top + 0.22, 0.02, OLD_BRICK, 'brick', OLD_MORTAR, { depth: 0.22 }), K.course(path, top + 0.22, top + 0.27, 0.04, '#b9bab5', undefined, undefined, { depth: 0.26 })];
  };
  const raw = (path: readonly AB[], y0: number, y1: number): RoofPart => K.course(path, y0, y1, 0.02, OLD_BRICK, 'brick', OLD_MORTAR);
  return { K, wall, slopeAt, bay, roofs, fireWall, column, gable, porch, newel, light, wing, raw, C, Z };
}

