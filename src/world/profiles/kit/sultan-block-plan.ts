import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';

type Plan = (a: number, b: number) => LocalXZ;
export type Point = readonly [a: number, b: number];
export const ring = (at: Plan, points: readonly Point[]): LocalXZ[] => points.map(([a, b]) => at(a, b));
export const box = (a0: number, a1: number, b0: number, b1: number): Point[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const everything = (r: number): LocalXZ[] => [[-r, -r], [r, -r], [r, r], [-r, r]];

export function rounded(points: readonly Point[], radius: number, steps = 3): Point[] {
  const n = points.length;
  return points.flatMap((p, i): Point[] => {
    const from = points[(i + n - 1) % n]!, to = points[(i + 1) % n]!;
    const l0 = Math.hypot(from[0] - p[0], from[1] - p[1]), l1 = Math.hypot(to[0] - p[0], to[1] - p[1]);
    const r = Math.min(radius, l0 / 2, l1 / 2);
    const s: Point = [p[0] + ((from[0] - p[0]) * r) / l0, p[1] + ((from[1] - p[1]) * r) / l0];
    const e: Point = [p[0] + ((to[0] - p[0]) * r) / l1, p[1] + ((to[1] - p[1]) * r) / l1];
    return Array.from({ length: steps + 1 }, (_, k): Point => {
      const t = k / steps, u = 1 - t;
      return [u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]];
    });
  });
}

export const at1166 = rotatedPlan(16);
export const BAY_1166 = {
  top: 60.7, soffit: 5.4, east: 12.5, shops: 9.5, north: -21.7, south: 20.4, west: -14.1, step: [-8.3, -9.5] as Point,
  plant: { points: box(-2, 8.2, -11, 8.5), top: 65.4 },
};

export const at1132 = rotatedPlan(16.2);
export const BAY_1132 = {
  podium: { points: [[-10.4, -15.2], [11.6, -15.2], [11.6, 8.7], [6.1, 8.7], [6.1, 16.6], [-10.4, 16.6]] as Point[], top: 17 },
  tower: { points: [[-5.4, -14.4], [10.6, -14.4], [10.6, 7.8], [5.4, 7.8], [5.4, 15.8], [-10.4, 15.8], [-10.4, 4], [-5.4, 4]] as Point[], top: 56.5 },
  crown: { points: box(-4.7, 9.3, -8.8, 5.4), top: 64.1 },
};

export const atEight = rotatedPlan(16.4);
export const EIGHT = {
  base: { points: box(-10.7, 10.7, -15.5, 15.5), top: 8.2 },
  upper: { points: box(-10.1, 10.1, -14.9, 14.9), top: 22.6 },
  terrace: { points: box(-8, 8, -12.6, 12.4), top: 26.7 },
  crown: { points: box(-5.9, 6.5, -7, 8), top: 31.4 },
};

export const atSeven = rotatedPlan(16);
export const SEVEN = {
  eave: 7.9, soffitWest: 3.8, soffitNorth: 3.9,
  tower: {
    points: rounded([
      [-21.8, -4.4], [-15.3, -4.4], [-15.3, -6.4], [-1.4, -6.4], [-1.4, -8.6], [13, -8.6], [13, -10.2], [23, -10.2], [23, 11.6], [21.2, 11.6],
      [21.2, 17], [5.4, 17], [5.4, 13.1], [-12, 13.1], [-12, 10.2], [-18, 10.2], [-18, 6], [-21.8, 6],
    ], 2), top: 34.4,
  },
  plant: { points: box(-8.1, 14.4, -2, 8.7), top: 39.4 },
  podium: { points: [[-23.4, -7.4], [22.8, -7.4], [22.8, 17], [5.2, 17], [5.2, 13], [-23.4, 13]] as Point[], top: 11.2 },
  corner: { points: [[-28.2, -13.1], [-27.2, -14.1], [-9.7, -14.1], [-9.7, -7.4], [-23.4, -7.4], [-23.4, 5.4], [-28.2, 5.4]] as Point[] },
  middle: { points: box(-7.8, 5.4, -14.2, -7.4) },
  east: { points: box(5.4, 12.2, -11.8, -7.4), top: 8.6 },
  westGlass: { points: [...rounded([[-23.4, 6.4], [-28.4, 6.4], [-28.4, 12.9], [-23.4, 12.9]], 2.4, 4).slice(5, 15), [-23.4, 12.9], [-23.4, 6.4]] as Point[], top: 11.4 },
  northGlass: { points: [[12.4, -7.4], ...rounded([[12.4, -7.4], [12.4, -14.4], [22.2, -14.4], [22.2, -7.4]], 2.4, 4).slice(5, 15), [22.2, -7.4]] as Point[], top: 12.4 },
  garage: { points: box(22.8, 26.6, -11.7, 16), top: 5.1 },
};

export const atOne = rotatedPlan(16);
export const ONE = {
  base: { points: box(-16, 16, -15.5, 15.5), top: 14 },
  shaft: { half: [15.2, 14.9] as Point, notch: 3.2, top: 65 },
  shoulder: { points: box(-11.6, 11.6, -11.3, 11.3), top: 90 },
  neck: { points: box(-10, 10, -7.5, 8.5), top: 101 },
  crown: { points: box(-8.3, 8.3, -3.4, 5.8), top: 114 },
};
export const atHouses = rotatedPlan(15.6);
export const HOUSES = {
  pavilion: 12.6, centre: 11.4, terrace: 3.6,
  west: box(-15.3, -9.5, 6, 14.1), east: box(9.2, 15, 6, 14.1), main: box(-15.3, 15, -8.4, 12), rear: box(-15.3, 15, -14, -8.4),
  gate: { points: box(-27, -15.3, 12.2, 13.4), top: 9.6, opening: box(-23.7, -18.5, 11, 14.4), clear: 6.4 },
};
