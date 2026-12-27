import { range, stroke, type Pt } from './baldwin-north-pieces.ts';
import { chance } from './cecil-south-lane.ts';

export function scrawl(s0: number, s1: number, y0: number, y1: number, n: number, w: number, seed: number): Pt[][] {
  const steps = 7, w1 = (s1 - s0) / (n + 0.8), mid = (y0 + y1) / 2, h = (y1 - y0) / 2;
  const at = (i: number): Pt => {
    const k = Math.min(n - 1, Math.floor(i / steps)), u = i / steps - k, tall = 0.45 + 0.55 * chance(seed + k), wide = w1 * (0.3 + 0.7 * chance(seed + k + 20)), x = s0 + w1 * 0.6 + (w1 * i) / steps;
    const kind = Math.floor(chance(seed + k + 40) * 3), [du, v] = kind === 0 ? [Math.cos(u * 6.28) - 1, Math.sin(u * 6.28)] : kind === 1 ? [Math.sin(u * 9.4) * 0.4, u < 0.5 ? u * 4 * tall : 4 * tall * (1 - u)] : [Math.sin(u * 3.14) * 0.9, Math.sin(u * 12.6) * (1 - u * 0.4)];
    return [x + wide * du * 0.5, mid + h * tall * v * 0.9];
  };
  return range(n * steps).map((i) => { const [x0, v0] = at(i), [x1, v1] = at(i + 1); return stroke([x0, v0, x1, v1, w, w]); });
}
