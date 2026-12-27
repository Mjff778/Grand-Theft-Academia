import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, range, type Kit, type P3 } from './baldwin-north-pieces.ts';

const seeded = (seed: number): (() => number) => { let q = 97 + seed * 131; return () => { q = (q * 48271) % 2147483647; return q / 2147483647; }; };
const round = (a: number, b: number, r: number, y: number, n: number, t0: number): P3[] => range(n).map((i) => { const t = t0 + (i * 2 * Math.PI) / n; return [a + r * Math.cos(t), b + r * Math.sin(t), y]; });

export function cedar(K: Kit, a: number, b: number, r: number, h: number, seed: number, tints: readonly [string, string, string] = ['#39492a', '#46572f', '#2c3a22']): RoofPart[] {
  const rnd = seeded(seed), shape = [[0.03, 0.72], [0.18, 1], [0.45, 0.9], [0.72, 0.62], [0.92, 0.25]] as const, at = (v: number): number => { const i = Math.max(0, shape.findIndex(([y]) => y >= v) - 1), [y0, r0] = shape[i]!, [y1, r1] = shape[i + 1]!; return r * (r0 + ((v - y0) / (y1 - y0)) * (r1 - r0)); };
  return [
    K.hull(tints[2], ...shape.flatMap(([y, q], i) => round(a, b, r * q * 0.92, h * y, 8, seed + i * 0.4)), [a, b, h]),
    ...nearOnly(range(Math.round(h * r * 26)).map((): RoofPart => {
      const v = 0.05 + rnd() * 0.86, t = rnd() * 6.283, q = at(v) * 0.9, y = h * v, l = 0.16 + rnd() * 0.16, c: P3 = [a + q * Math.cos(t), b + q * Math.sin(t), y], u = -Math.sin(t) * l * 0.5, w = Math.cos(t) * l * 0.5;
      return K.hull(tints[Math.floor(rnd() * 3)]!, [c[0] + u, c[1] + w, y], [c[0] - u, c[1] - w, y], [c[0] + 0.12 * Math.cos(t), c[1] + 0.12 * Math.sin(t), y + 0.05], [c[0], c[1], y - 0.12], [c[0] + 0.07 * Math.cos(t), c[1] + 0.07 * Math.sin(t), y + l * 1.9]);
    })),
  ];
}
export function spruce(K: Kit, a: number, b: number, r: number, y0: number, h: number, seed: number): RoofPart[] {
  const rnd = seeded(seed), tiers = 9, tints = ['#34462f', '#3e5236', '#2b3b28'] as const;
  return [
    K.hull('#5d5145', ...round(a, b, 0.17, 0, 6, 0), ...round(a, b, 0.1, y0 + (h - y0) * 0.4, 6, 0)),
    ...range(tiers).flatMap((i): RoofPart[] => {
      const v = i / tiers, y = y0 + (h - y0) * v ** 0.92, q = r * (1 - v) ** 0.85 + 0.1, up = ((h - y0) / tiers) * 1.75, n = 7, boughs = range(n).map((j) => { const t = seed + i * 0.9 + (j * 2 * Math.PI) / n, l = q * (0.72 + rnd() * 0.5); return [t, l] as const; });
      return [
        K.hull(tints[i % 3]!, ...round(a, b, q * 0.55, y + up * 0.12, 6, i), [a, b, Math.min(h, y + up)]),
        ...boughs.map(([t, l], j): RoofPart => { const c = Math.cos(t), s = Math.sin(t), w = l * 0.3, p = (k: number, d: number, z: number): P3 => [a + c * k - s * d, b + s * k + c * d, z]; return K.hull(tints[(i + j) % 3]!, p(0.05, 0, y + up * 0.42), p(l * 0.6, w, y + up * 0.02), p(l * 0.6, -w, y + up * 0.02), p(l, 0, y - 0.12), p(l * 0.55, 0, y + up * 0.24)); }),
      ];
    }),
  ];
}
