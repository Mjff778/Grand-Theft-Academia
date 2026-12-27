import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { loft } from './stonework.ts';
import { LANTERN, RAMP, rect, uv, type UV } from './birge-carnegie-library-plan.ts';
import { alongV, bar, box, CEMENT, GRANITE, hull, IRON, plan, range, STEEL, VOID, WEATHER, type UV3 } from './birge-carnegie-library-pieces.ts';


const LANTERN_STONE = '#b3aea2', BENCH = '#a7aba6', BED = '#5a6b3a';
const square = (c: UV, r: number): UV[] => rect(c[0] - r, c[1] - r, c[0] + r, c[1] + r);

const lantern = (): RoofPart[] => {
  const at = LANTERN, tier = (y: number, r: number, body: number, to: number): RoofPart[] => [
    loft(plan(square(at, r * 0.8)), y - 0.06, plan(square(at, r)), y + 0.05, LANTERN_STONE), loft(plan(square(at, r)), y + 0.05, plan(square(at, body)), y + 0.24, LANTERN_STONE),
    ...nearOnly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => hull(LANTERN_STONE, ...([[0.72, 1, 0.04], [1, 0.72, 0.04], [0.72, 0.72, 0.1], [1, 1, 0.04], [1.05, 1.05, 0.2]] as const).map(([p, q, h]): UV3 => [at[0] + a! * r * p, at[1] + b! * r * q, y + h])))),
    loft(plan(square(at, body)), y + 0.2, plan(square(at, body * 0.95)), to, LANTERN_STONE),
  ];
  return [
    loft(plan(square(at, 1.08)), 1.1, plan(square(at, 1.02)), 1.27, LANTERN_STONE), loft(plan(square(at, 1.05)), 0, plan(square(at, 1.05)), 0.32, LANTERN_STONE), loft(plan(square(at, 1.02)), 0.3, plan(square(at, 1.02)), 1.15, LANTERN_STONE),
    loft(plan(square(at, 0.65)), 1.24, plan(square(at, 0.62)), 2.12, LANTERN_STONE), ...nearOnly([-1, 1].flatMap((d) => [box(at[0] - 0.36, at[1] + d * 0.66 - 0.02, at[0] + 0.36, at[1] + d * 0.66 + 0.02, 1.4, 1.98, '#9a8a6c')])),
    ...tier(2.1, 0.84, 0.46, 2.8), ...tier(2.78, 0.68, 0.38, 3.44), ...tier(3.42, 0.55, 0.16, 3.72),
    ...range(4).map((i) => loft(plan(square(at, 0.17 - i * 0.02)), 3.72 + i * 0.2, plan(square(at, 0.12 - i * 0.02)), 3.88 + i * 0.2, LANTERN_STONE)), loft(plan(square(at, 0.05)), 3.7, [uv(...at)], 4.78, LANTERN_STONE),
    ...([[-2.1, -2.1, 2.1, -1.35], [-2.1, 1.35, 2.1, 2.1], [-2.1, -1.36, -1.35, 1.36], [1.35, -1.36, 2.1, 1.36]] as const).map(([a, b, c, d]) => box(at[0] + a, at[1] + b, at[0] + c, at[1] + d, 0, 0.42, BED)),
  ];
};
const bench = (u: number, v: number): RoofPart[] => [
  ...[-0.7, 0.7].map((d) => box(u + d - 0.09, v - 0.22, u + d + 0.09, v + 0.24, 0, 0.4, WEATHER)), box(u - 0.95, v - 0.26, u + 0.95, v + 0.22, 0.4, 0.47, BENCH),
  ...nearOnly([...[0, 1].map((i) => hull(BENCH, ...([-0.95, 0.95] as const).flatMap((d): UV3[] => [[u + d, v + 0.24 + i * 0.05, 0.6 + i * 0.18], [u + d, v + 0.28 + i * 0.05, 0.6 + i * 0.18], [u + d, v + 0.27 + i * 0.05, 0.73 + i * 0.18], [u + d, v + 0.31 + i * 0.05, 0.73 + i * 0.18]]))),
    ...[-0.7, 0.7].map((d) => hull(BENCH, [u + d - 0.04, v + 0.2, 0.42], [u + d + 0.04, v + 0.2, 0.42], [u + d - 0.04, v + 0.32, 0.92], [u + d + 0.04, v + 0.32, 0.92], [u + d - 0.04, v + 0.27, 0.42], [u + d + 0.04, v + 0.27, 0.42]))]),
];

const railing = (a: UV, b: UV, y0: number, y1: number, h = 0.98): RoofPart[] => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)), at = (f: number): UV3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, y0 + (y1 - y0) * f];
  const rail = (y: number, r: number, colour: string): RoofPart => hull(colour, ...[at(0), at(1)].flatMap(([u, v, f]): UV3[] => [[u - r, v - r, f + y - r], [u + r, v + r, f + y - r], [u - r, v - r, f + y + r], [u + r, v + r, f + y + r], [u + r, v - r, f + y], [u - r, v + r, f + y]]));
  const bars = Math.round(L / 0.16);
  return nearOnly([
    rail(h, 0.028, STEEL), rail(0.12, 0.016, IRON), rail(h - 0.12, 0.016, IRON),
    ...range(n + 1).map((i) => { const [u, v, f] = at(i / n); return hull(IRON, ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([p, q]): UV3[] => [[u + p * 0.022, v + q * 0.022, f - 0.02], [u + p * 0.022, v + q * 0.022, f + h]])); }),
    ...range(bars).map((i) => { const [u, v, f] = at((i + 0.5) / bars); return hull(IRON, ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([p, q]): UV3[] => [[u + p * 0.008, v + q * 0.008, f + 0.12], [u + p * 0.008, v + q * 0.008, f + h - 0.12]])); }),
  ]);
};

const ramp = (): RoofPart[] => {
  const { u0, u1, foot, v0, v1, y } = RAMP, n = 15, run = (foot - u1) / n, south = 4, a = 10.35, b = 11.85;
  return [
    box(u0 - 0.02, v0, u1, v1, 0, y, CEMENT),
    ...range(n).map((i) => box(u1 + i * run, v0, u1 + (i + 1) * run, v1, 0, y * (1 - (i + 0.5) / n), CEMENT)),
    ...[v0 - 0.14, v1].map((v) => hull(CEMENT, ...[v, v + 0.14].flatMap((q): UV3[] => [[u1, q, 0], [foot, q, 0], [u1, q, y + 0.14], [foot, q, 0.14]]))), box(u0, v0 - 0.14, u1, v0, 0, y + 0.14, CEMENT), box(u0, v1, a - 0.02, v1 + 0.14, 0, y + 0.14, CEMENT), ...railing([u0 + 0.1, v1 + 0.07], [a - 0.05, v1 + 0.07], y + 0.12, y + 0.12),
    ...railing([u0 + 0.1, v0 - 0.07], [u1, v0 - 0.07], y + 0.12, y + 0.12), ...railing([u1, v0 - 0.07], [foot, v0 - 0.07], y + 0.12, 0.12), ...railing([u1, v1 + 0.07], [foot, v1 + 0.07], y + 0.12, 0.12),
    ...range(south).map((i) => box(a, v1 + i * 0.34, b, v1 + (i + 1) * 0.34, 0, (y * (south - i)) / (south + 1), CEMENT)),
    ...[a - 0.05, b + 0.05].flatMap((u) => railing([u, v1 + 0.05], [u, v1 + south * 0.34 + 0.25], y, 0.12)),
  ];
};

const well = (u0: number, v0: number, u1: number, v1: number): RoofPart[] => [
  box(u0, v0, u1, v1, 0, 0.05, VOID), ...[[u0, v0, u1, v0 + 0.16], [u0, v1 - 0.16, u1, v1], [u0, v0, u0 + 0.16, v1], [u1 - 0.16, v0, u1, v1]].map(([a, b, c, d]) => box(a!, b!, c!, d!, 0, 0.16, CEMENT)),
];
const bollard = (u: number, v: number): RoofPart[] => [hull('#b3aea2', ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).flatMap(([a, b]): UV3[] => [[u + a * 0.42, v + b * 0.36, 0], [u + a * 0.3, v + b * 0.3, 1.22 + b * 0.1]]))];

export const ground = (): RoofPart[] => [
  ...[13.2, 14.1].map((v) => box(11.92, v - 0.035, 11.99, v + 0.035, 0, 1.95, IRON)), box(11.91, 13.15, 12, 14.15, 0.85, 1.9, '#d9dbd9'),
  ...lantern(), ...bench(-13.05, -14.7), ...bench(-7.2, -15.1), ...ramp(),
  ...well(9.1, 5.3, 10.5, 8.9), ...well(9.1, 14.4, 10.5, 18.7), ...well(12.4, 0.85, 15.9, 1.95), ...well(16.3, 0.85, 20.9, 1.95),
  ...([[22.75, -10.6], [22.75, -0.9], [21.3, 3.2]] as const).flatMap(([u, v]) => bollard(u, v)),
  box(22.02, -5.6, 22.42, -4, 0, 0.33, GRANITE), box(22.4, -5.7, 22.8, -3.9, 0, 0.165, GRANITE), box(22.78, -5.85, 23.3, -3.75, -0.16, 0.02, GRANITE),
  ...nearOnly([bar(alongV(22, -6.9, -2.7, 'e'), -5.5, -4.1, 0.05, 0.37, 0.05, GRANITE)]),
];
