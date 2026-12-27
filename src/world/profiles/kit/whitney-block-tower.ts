import type { FacadeRule, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { loft, type Face } from './stonework.ts';
import { ab, TOWER, type AB } from './whitney-block-plan.ts';
import { bar, cap, CARVED, course, cut, dressed, DRESS, frieze, hood, pointed, range, STONE, UPPER, wall, type Row, type Wall, type Way } from './whitney-block-stone.ts';

const { b: B, lower, upper, shoulder, corner, drum, crown } = TOWER;
const WAYS: readonly Way[] = ['n', 'e', 's', 'w'];
const FOOT: Record<Way, number> = { n: 28.4, e: 5.6, s: 28.4, w: 0 };
const side = (way: Way, d: number, length: number, off = 0, depth = 0.4): Wall => {
  const line = way === 'n' ? B - d : way === 's' ? B + d : way === 'e' ? d : -d, c = way === 'n' || way === 's' ? off : B + off;
  return wall(way, line, c, length, depth);
};
interface Storey extends Row { head?: 'low' }
const LOWER: readonly Storey[] = [
  { sill: 0.3, w: 1.2, h: 1.15 }, { sill: 2.9, w: 1.2, h: 2.7, head: 'low' }, ...range(5).map((i) => ({ sill: UPPER.sill + i * UPPER.pitch, w: 1.2, h: UPPER.h })),
  { sill: 28, w: 1.2, h: 1.5 }, { sill: 31.3, w: 1.2, h: 2.3 }, { sill: 35.25, w: 1.2, h: 2.3 }, { sill: 39.3, w: 1.2, h: 2.3 }, { sill: 43.5, w: 1.2, h: 2.3, head: 'low' },
];
const HIGH: readonly Storey[] = [{ sill: 48.75, w: 1.3, h: 1 }, { sill: 51.5, w: 1.3, h: 2.2 }, { sill: 55.5, w: 1.3, h: 3.1, shape: 'pointed' }];
const EDGE: readonly Row[] = [...LOWER.slice(0, 9), { sill: 35.25, w: 1.15, h: 2.3 }].map((r) => ({ ...r, w: 1.15 })), EDGE_HIGH: readonly Row[] = [{ sill: 43, w: 0.8, h: 2.1 }, { sill: 48.4, w: 0.8, h: 1.9 }, { sill: 52, w: 0.8, h: 1.9 }];
const seen = (way: Way) => (r: Row): boolean => r.sill > FOOT[way] - 0.01 && !(FOOT[way] === 28.4 && r.sill < 31);

const SPAN = 2 * lower.wide, HSPAN = 2 * upper.wide, DSPAN = 2 * (drum.half - drum.cut), CSPAN = 2 * (crown.half - crown.cut);
const CORNER = corner.half - lower.wide, CORNER_AT = (corner.half + lower.wide) / 2, SHOULDER = shoulder.half - upper.wide, SHOULDER_AT = (shoulder.half + upper.wide) / 2;
export const towerWindows: readonly FacadeRule[] = WAYS.flatMap((way) => {
  const low = [side(way, lower.arm, SPAN)], high = [side(way, upper.arm, HSPAN)], mid = [side(way, drum.half, DSPAN)], top = [side(way, crown.half, CSPAN)];
  return [
    ...LOWER.filter(seen(way)).flatMap((r) => [cut(low, 0.9, r), cut(low, 3.8, r)]), ...HIGH.flatMap((r) => [cut(high, 0, r), cut(high, 3.73, r)]),
    ...[cut(mid, 0, { sill: 62.4, w: 1.3, h: 1.15 }), cut(mid, 3.6, { sill: 62.4, w: 1.3, h: 1.15 }), cut(top, 0, { sill: 66.8, w: 1.2, h: 1.1 }), cut(top, 3.4, { sill: 66.8, w: 1.2, h: 1.1 })],
    ...[-1, 1].flatMap((d) => [
      ...EDGE.filter(seen(way)).map((r) => cut([side(way, corner.half, CORNER, d * CORNER_AT)], 0, r)), ...EDGE_HIGH.map((r) => cut([side(way, shoulder.half, SHOULDER, d * SHOULDER_AT)], 0, r)),
    ]),
  ];
});

const INNER = 2.27;
const figure = (F: Face, s: number, t: number, y: number, h: number): RoofPart[] => {
  const ring = (r: number, k: number) => range(6).map((i) => F.at(s + 1.25 * r * Math.cos((i * Math.PI) / 3), t + k + r * 0.8 * Math.sin((i * Math.PI) / 3)));
  return nearOnly([
    loft(ring(0.42, 0), y - 0.35, ring(0.36, 0), y, DRESS), loft(ring(0.3, 0), y, ring(0.27, 0), y + h * 0.5, DRESS), loft(ring(0.3, 0), y + h * 0.45, ring(0.34, 0), y + h * 0.78, DRESS),
    loft(ring(0.34, 0), y + h * 0.78, ring(0.12, 0), y + h * 0.86, DRESS), loft(ring(0.16, 0), y + h * 0.84, ring(0.12, 0), y + h, DRESS), loft(ring(0.1, 0.28), y + h * 0.4, ring(0.1, 0.24), y + h * 0.7, CARVED),
  ]);
};
const brackets = (F: Face, s0: number, s1: number, y: number): RoofPart[] => frieze(F, s0, s1, y, 0.9, 'lancet', 0.5);

const towerFace = (way: Way): RoofPart[] => {
  const low = side(way, lower.arm, SPAN).F, high = side(way, upper.arm, HSPAN).F, mid = side(way, drum.half, DSPAN).F, top = side(way, crown.half, CSPAN).F, y0 = FOOT[way] ? FOOT[way] - 0.2 : 0;
  const bays = (o: number): [number, number][] => [[-o + 0.05, -INNER - 0.45], [-INNER + 0.45, INNER - 0.45], [INNER + 0.45, o - 0.05]];
  return [
    ...[-1, 1].flatMap((d) => [
      course(low, d * 5.45 - 0.55, d * 5.45 + 0.55, y0, 48.6, 0.4), course(low, d * INNER - 0.42, d * INNER + 0.42, y0, 48.1, 0.42), ...cap(low, d * 5.45, 1.1, 48.6, 0.4),
      course(high, d * 5.3 - 0.5, d * 5.3 + 0.5, 48.1, 62, 0.4), course(high, d * INNER - 0.4, d * INNER + 0.4, 48.1, 62, 0.4), ...cap(high, d * 5.3, 1, 62, 0.4), ...cap(high, d * INNER, 0.8, 62, 0.4),
      course(mid, d * 4.95 - 0.4, d * 4.95 + 0.4, 61.6, 66.3, 0.35), course(mid, d * INNER - 0.4, d * INNER + 0.4, 61.6, 66.3, 0.35),
      course(top, d * 4.68 - 0.37, d * 4.68 + 0.37, 65.9, 70.75, 0.3), course(top, d * INNER - 0.4, d * INNER + 0.4, 65.9, 70.75, 0.3),
      ...figure(low, d * INNER, 0.05, 48.55, 2.1),
    ]),
    ...bays(4.9).flatMap(([s0, s1]) => [...(FOOT[way] < 20 ? frieze(low, s0, s1, 26.3, 1.05) : []), ...frieze(low, s0, s1, 46.3, 1.25, 'lancet', 0.42), ...frieze(high, s0, s1, 60.25, 0.8, 'foil', 0.6)]),
    course(low, -lower.wide - 0.05, lower.wide + 0.05, 47.75, 48.12, 0.24, DRESS), course(high, -upper.wide - 0.05, upper.wide + 0.05, 61.2, 61.62, 0.24, DRESS),
    course(mid, -5.35, 5.35, 65.5, 65.92, 0.22, DRESS), course(top, -5.05, 5.05, 69.75, 70.22, 0.2, DRESS),
    ...nearOnly([
      ...LOWER.filter(seen(way)).flatMap((r) => [[0, 1.65], [-3.8, 0.78], [3.8, 0.78]].flatMap(([s, k]) => dressed(low, s!, k!, r.sill, r.h, r.h > 2))),
      ...LOWER.filter((r) => r.head && seen(way)(r)).flatMap((r) => [-3.8, -0.9, 0.9, 3.8].flatMap((s) => [...pointed(low, s, 1.2, r.sill + r.h, 0.38), ...hood(low, s, 0.68, r.sill + r.h - 0.2, 0.42, 0.13, 0.18)])),
      bar(low, -0.09, 0.09, y0 + 0.2, 45.6, 0.12),
      ...HIGH.flatMap((r) => [0, -3.73, 3.73].flatMap((s) => (r.shape ? [bar(high, s - 0.85, s + 0.85, r.sill - 0.26, r.sill + 0.012, 0.15), bar(high, s - 0.6, s + 0.6, r.sill + 1.4, r.sill + 1.48, -0.2, '#23272a', -0.32)] : dressed(high, s, 0.85, r.sill, r.h, r.h > 2)))),
      ...[0, -3.73, 3.73].flatMap((s) => [...hood(high, s, 0.7, 57.45, 1.35, 0.24, 0.22), bar(high, s - 1.2, s - 0.7, 57.2, 57.45, 0.2), bar(high, s + 0.7, s + 1.2, 57.2, 57.45, 0.2)]),
      ...bays(4.8).flatMap(([s0, s1]) => {
        const n = Math.round((s1 - s0) / 0.62), g = (s1 - s0) / n, e = 0.045;
        return [bar(high, s0, s1, 59.0, 60.2, 0.04, CARVED), ...range(n).flatMap((i) => [0, 1].flatMap((j) => { const a = s0 + i * g, y = 59.0 + j * 0.6; return [[a, a + g], [a + g, a]].map(([p, q]) => high.solid([[p! - e, y], [p! + e, y], [q! + e, y + 0.6], [q! - e, y + 0.6]], 0, 0.1, DRESS)); }))];
      }),
      ...[0, -3.6, 3.6].flatMap((s) => [...dressed(mid, s, 0.9, 62.4, 1.15, false), ...pointed(mid, s, 1.3, 63.55, 0.5), ...hood(mid, s, 0.78, 63.25, 0.62, 0.15, 0.18)]),
      ...[0, -3.4, 3.4].flatMap((s) => dressed(top, s, 0.8, 66.8, 1.1, false)),
    ]),
    ...bays(4.55).flatMap(([s0, s1]) => [...frieze(mid, s0, s1, 64.4, 0.95, 'foil', 0.7), ...brackets(top, s0, Math.min(s1, 4.3), 68.75)]),
    ...[-1, 1].flatMap((d) => {
      const c = side(way, corner.half, CORNER, d * CORNER_AT).F, h = side(way, shoulder.half, SHOULDER, d * SHOULDER_AT).F;
      return [
        course(c, -CORNER / 2, CORNER / 2 + 0.02, 38.9, 39.25, 0.16, DRESS), course(c, -CORNER / 2, CORNER / 2 + 0.02, 39.6, 39.92, 0.2, DRESS), course(h, -SHOULDER / 2, SHOULDER / 2 + 0.02, 54.9, 55.2, 0.14, DRESS), course(h, -SHOULDER / 2, SHOULDER / 2 + 0.02, 55.85, 56.22, 0.2, DRESS),
        ...nearOnly([...EDGE.filter(seen(way)).flatMap((r) => dressed(c, 0, 0.75, r.sill, r.h, r.h > 2)), ...EDGE_HIGH.flatMap((r) => dressed(h, 0, 0.55, r.sill, r.h, false))]),
      ];
    }),
  ];
};
const turrets = (): RoofPart[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => {
  const p = (d: number, e: number): AB => [i! * (d + e), B + j! * (d - e)], ring = (d0: number, d1: number, e: number) => [p(d0, -e), p(d0, e), p(d1, e), p(d1, -e)].map((q) => ab(...q));
  const seat = ab(...p(6.25, 0)), local = (r: number) => range(6).map((k) => [seat[0] + r * Math.cos((k * Math.PI) / 3), seat[1] + r * Math.sin((k * Math.PI) / 3)] as const);
  return [
    loft(ring(5.2, 7.4, 0.62), 55.5, ring(5.2, 7.4, 0.62), 59.6, STONE), loft(ring(5.2, 7.4, 0.62), 59.6, ring(5.2, 6.85, 0.62), 60.4, DRESS), loft(ring(5.2, 6.85, 0.58), 60, ring(5.2, 6.8, 0.58), 65.4, STONE), loft(ring(5.2, 6.95, 0.72), 65.4, ring(5.2, 6.8, 0.62), 66.05, DRESS),
    ...nearOnly([loft(local(0.55), 66, local(0.5), 66.8, DRESS), loft(local(0.42), 66.8, local(0.34), 67.95, DRESS), loft(local(0.2), 67.9, local(0.15), 68.45, DRESS)]),
  ];
});
const COPPER = '#86ab9b';
const roof = (): RoofPart[] => {
  const ring = (h: number) => ([[-h, -h], [h, -h], [h, h], [-h, h]] as const).map(([a, b]) => ab(a, B + b)), round = (r: number) => range(10).map((i) => ab(r * Math.cos((i * Math.PI) / 5), B + r * Math.sin((i * Math.PI) / 5)));
  return [loft(ring(4.6), 70.1, ring(1.2), 71.3, COPPER), loft(round(0.95), 70.9, round(0.95), 71.7, '#5b625f'), loft(round(0.95), 71.7, round(0.4), 72.15, '#5b625f')];
};
export const tower = (): RoofPart[] => [...WAYS.flatMap(towerFace), ...turrets(), ...roof()];
