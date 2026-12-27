import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, range, type P3 } from './baldwin-north-pieces.ts';
import { frieze, porchPost } from './baldwin-south-pieces.ts';
import { stoop, type BayKit } from './spadina-willcocks-bays.ts';
import { WALL } from './spadina-willcocks-plan.ts';

export function pairPorch(h: BayKit, a0: number, a1: number, floor: number, o: { paint: string; step: string; worn: string; tiles: string; line: string; rail: string; hip: 1 | -1 }): RoofPart[] {
  const { K } = h, { hull, slab } = K, b = 0.05, top = 4.15, e = b + 0.28, n = 6, tread = 0.27, F = K.front(a0, a1, b), steps = [a0 + 0.12, a1 - 0.12] as const, foot = b + tread * (n - 1);
  const p = o.hip > 0 ? a0 : a0 - 0.2, q = o.hip > 0 ? a1 + 0.2 : a1, hi0 = o.hip > 0 ? a0 : a0 + 0.75, hi1 = o.hip > 0 ? a1 - 0.75 : a1, y0 = top + 0.12, y1 = 5.1;
  const face: P3[] = [[p, e, y0], [q, e, y0], [hi1, WALL, y1], [hi0, WALL, y1]], end: P3[] = o.hip > 0 ? [[q, e, y0], [q, WALL, y0], [hi1, WALL, y1]] : [[p, WALL, y0], [p, e, y0], [hi0, WALL, y1]];
  return [
    hull(o.tiles, ...face, ...end, [p, WALL, y0], [q, WALL, y0]), K.slates([face, end], 0.19, o.line), slab(p + 0.05, WALL, q - 0.05, e - 0.06, top, y0, o.paint), slab(a0, b - 0.06, a1, b + 0.06, top - 0.16, top, o.paint), ...frieze(F, a0 + 0.08, a1 - 0.08, top - 0.5, top - 0.14, o.paint, { pitch: 0.15, bracket: 0.4, out: 0.025 }),
    ...[a0 + 0.08, a1 - 0.08].flatMap((a) => porchPost(K, a, b, floor, floor + 0.95, top - 0.1, o.paint)), ...stoop(K, a0, a1, floor, b - WALL + 0.06, n, o.step, o.worn, tread),
    ...steps.flatMap((a): RoofPart[] => [hull(o.rail, ...[a - 0.03, a + 0.03].flatMap((v): P3[] => [[v, b, floor + 0.88], [v, foot, 1.05], [v, b, floor + 0.78], [v, foot, 0.95]])), hull(o.rail, ...[a - 0.03, a + 0.03].flatMap((v): P3[] => [[v, b, floor + 0.2], [v, foot, 0.38], [v, b, floor + 0.12], [v, foot, 0.3]])), slab(a - 0.05, foot - 0.02, a + 0.05, foot + 0.08, 0, 1.12, o.rail)]),
    ...nearOnly(steps.flatMap((a) => range(7).map((i) => { const t = (i + 0.7) / 7.6, v = b + (foot - b) * t, y = floor + (0.2 - floor) * t; return slab(a - 0.018, v - 0.018, a + 0.018, v + 0.018, y + 0.12, y + 0.82, o.rail); }))),
  ];
}
