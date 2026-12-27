import type { RoofPart } from '../../appearance/profile.ts';
import { disc, nearOnly, painted, range, stroke, type Face, type Pt } from './baldwin-north-pieces.ts';
import { chance } from './cecil-south-lane.ts';

export interface Burner { fill: string; shade: string; line: string; light: string }
type Stick = readonly [number, number, number, number, number, number];
export function burner(F: Face, s0: number, s1: number, y0: number, y1: number, n: number, seed: number, C: Burner, out = 0.03): RoofPart[] {
  const w = (s1 - s0) / n, h = y1 - y0, sticks = range(n).flatMap((i): Stick[] => {
    const x = s0 + w * (i + 0.5), r = (k: number): number => chance(seed * 13 + i * 7 + k), lean = (r(1) - 0.35) * w * 0.55, lo = y0 + r(2) * h * 0.18, hi = y1 - r(3) * h * 0.2, t = w * (0.42 + r(4) * 0.14), mid = lo + (hi - lo) * (0.4 + r(5) * 0.25), k = r(6) < 0.5 ? 1 : -1;
    return [[x - lean / 2 - k * w * 0.14, lo, x + lean / 2 - k * w * 0.14, hi, t, t * 0.8], [x - k * w * 0.2, mid, x + k * w * 0.42, mid + (r(7) - 0.4) * h * 0.5, t * 0.7, t * 0.95], ...(r(8) < 0.65 ? [[x + k * w * 0.1, r(9) < 0.5 ? hi - t * 0.2 : mid, x + k * w * 0.4, r(9) < 0.5 ? hi - h * 0.16 : lo + h * 0.04, t * 0.75, t * 0.6] as const] : [])];
  });
  const at = (grow: number, dx = 0, dy = 0): Pt[][] => sticks.map(([a, b, c, d, u, v]) => stroke([a + dx, b + dy, c + dx, d + dy, u, v], grow));
  return nearOnly([
    ...painted(F, at(0.075, 0.07, -0.06), C.line, out), ...painted(F, at(0.03, 0.08, -0.07), C.shade, out + 0.004), ...painted(F, at(0.035), C.line, out + 0.008), ...painted(F, at(0), C.fill, out + 0.012),
    ...painted(F, sticks.filter((_, i) => i % 2 === 0).map(([a, b, c, d, u]) => stroke([a - u * 0.22, b + 0.12, c - u * 0.22, d - 0.12, 0.035, 0.05])), C.light, out + 0.016),
  ]);
}
export const clouds = (F: Face, s0: number, s1: number, rows: readonly (readonly [y: number, r: number, colour: string])[], seed: number, out: number): RoofPart[] => nearOnly(rows.flatMap(([y, r, colour], j) => {
  const n = Math.max(1, Math.round((s1 - s0) / (r * 1.25)));
  return painted(F, range(n).map((i) => { const c = s0 + ((i + 0.5) * (s1 - s0)) / n, q = r * (0.75 + 0.4 * chance(seed + j * 31 + i)); return disc(Math.min(s1 - q, Math.max(s0 + q, c)), Math.max(q + 0.02, y + (chance(seed + j * 17 + i * 3) - 0.5) * r), q, 7); }), colour, out + j * 0.004);
}));
export const peaks = (F: Face, s0: number, s1: number, y0: number, y1: number, rise: number, n: number, colour: string, out: number): RoofPart[] => {
  const w = (s1 - s0) / n;
  return painted(F, [[[s0, y0], [s1, y0], [s1, y1], [s0, y1]], ...range(n).map((i): Pt[] => [[s0 + w * i, y1 - 0.01], [s0 + w * (i + 1), y1 - 0.01], [s0 + w * (i + 0.35 + 0.3 * chance(i + n)), y1 + rise * (0.6 + 0.4 * chance(i * 5 + n))]])], colour, out);
};
