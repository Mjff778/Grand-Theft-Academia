import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, type P3 } from './baldwin-north-pieces.ts';
import type { HenryHouse } from './henry-west-bays.ts';

export function firstCrest(T: HenryHouse, trim: string, shade: string): RoofPart[] {
  const { rake, bracket, spindles, cut } = T, y = 9.0, x0 = 0.93, x1 = 1.72;
  return [
    ...bracket(0.98, 7.75, 1.86, 8.92, 0.17, trim), ...spindles(x0, x1, y, y + 0.32, trim, 4), ...cut([[x0, y + 0.32], [Math.max(x0, x1 - 0.2), y + 0.32], [x0, rake(x0) - 0.42]], shade, -0.05, 0.0),
    ...nearOnly([0.12, 0.5, 0.88].flatMap((t) => { const r = 0.74 * (1 - t * 0.28), a = t * 1.35, dx = Math.cos(a) * r, dy = Math.sin(a) * r; return cut([[x0, y + 0.32], [x0 + dx - 0.03, y + 0.32 + dy * 0.72 + 0.03], [x0 + dx + 0.03, y + 0.32 + dy * 0.72 - 0.02]], trim, 0, 0.03); })),
    ...cut([[0.8, 7.7], [0.98, 7.7], [0.98, 9.35], [0.8, 9.35]], trim, -0.36, -0.28),
  ];
}
export function firstDormer(T: HenryHouse, o: { face: string; side: string; trim: string; edge: string; frame: string; tiles: string; line: string }): RoofPart[] {
  const { K, X, H, slab } = T, b = 3.95, foot = 9.5, y = 11.15, half = 1.45, F = K.lift(T.frontOf(0, 1.3, b), 0.03), m = (y - foot) / half, e = b + 0.3;
  K.sash(F, X(0.24), X(0.94), 8.62, 9.92, { frame: o.frame, sill: o.trim });
  return [
    slab(0, 1.4, 1.22, b - 0.04, 8.0, foot + 0.1, o.side), slab(0, b - 0.1, 1.22, b, 8.0, foot + 0.2, o.face), H(o.face, ...[b, b - 0.12].flatMap((v): P3[] => [[0, v, foot], [1.25, v, foot], [1.25, v, y - m * 1.25 - 0.12], [0, v, y - 0.12]])),
    ...T.slopeOf([[half, e, foot], [0, e, y], [0, 1.0, y], [half, 2.3, foot]], o.tiles, o.line, 0.1), H(o.trim, ...[e + 0.02, e - 0.04].flatMap((v): P3[] => [[half + 0.02, v, foot + 0.01], [0, v, y + 0.01], [half + 0.02, v, foot - 0.22], [0, v, y - 0.26]])),
    H(o.edge, ...[e + 0.05, e - 0.02].flatMap((v): P3[] => [[half + 0.05, v, foot + 0.05], [0, v, y + 0.05], [half + 0.05, v, foot - 0.03], [0, v, y - 0.04]])), ...nearOnly([K.on(F, X(0.02), X(1.2), 10.02, 10.1, 0.08, o.trim), K.on(F, X(0.02), X(1.2), 8.42, 8.5, 0.1, o.trim)]),
  ];
}
