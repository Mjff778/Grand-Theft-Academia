import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, range, type Kit, type P3 } from './baldwin-north-pieces.ts';

type Tints = readonly [string, string, string];
export const COPPER: Tints = ['#7a5844', '#8a6750', '#644636'], YEW: Tints = ['#3c4f2c', '#4a5f35', '#31432a'], LAVENDER: Tints = ['#77708f', '#867fa0', '#5f6a55'];
export function hedge(K: Kit, a0: number, b0: number, a1: number, b1: number, h: number, seed: number, tints: Tints = YEW, w = 0.7): RoofPart[] {
  let q = 53 + seed * 149; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const L = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(L / 1.3)), u = (a1 - a0) / L, v = (b1 - b0) / L, at = (s: number, t: number, y: number): P3 => [a0 + u * s - v * t, b0 + v * s + u * t, y];
  return range(n).flatMap((i): RoofPart[] => {
    const s0 = (i * L) / n - 0.08, s1 = ((i + 1) * L) / n + 0.08, top = h * (0.93 + rnd() * 0.12), k = (w / 2) * (0.9 + rnd() * 0.2), body = [s0, s1].flatMap((s) => [-1, 1].flatMap((j): P3[] => [at(s, j * k * 0.86, 0), at(s, j * k, h * 0.4), at(s, j * k * 0.9, top - 0.12), at(s, j * k * 0.5, top)]));
    return [K.hull(tints[2], ...body), ...nearOnly(range(Math.round((s1 - s0) * (9 + h * 11))).map((): RoofPart => {
      const s = s0 + rnd() * (s1 - s0), j = rnd() < 0.5 ? -1 : 1, up = rnd() < 0.28, y = up ? top : h * (0.08 + rnd() * 0.86), t = up ? (rnd() - 0.5) * k * 1.6 : j * k * 0.95, l = 0.1 + rnd() * 0.12, e = rnd() * 6;
      return K.hull(tints[Math.floor(rnd() * 3)]!, ...range(4).map((m): P3 => { const c = l * Math.cos(e + m * 1.571), d = l * Math.sin(e + m * 1.571); return up ? at(s + c, t + d, y) : at(s + c, t, y + d); }), up ? at(s, t, y + 0.07) : at(s, t + j * 0.09, y + 0.03));
    }))];
  });
}
export function tub(K: Kit, a: number, b: number, w: number, d: number, h: number, pot: string, seed: number, blooms: readonly string[]): RoofPart[] {
  let q = 31 + seed * 113; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; }, ring = (k: number, y: number): P3[] => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => [a + (i * w * k) / 2, b + (j * d * k) / 2, y]);
  return [
    K.hull(pot, ...ring(0.86, 0), ...ring(1, h)), K.hull('#4f6334', ...ring(0.9, h - 0.02), ...ring(0.8, h + 0.16)),
    ...nearOnly(range(Math.round(w * d * 60 + 8)).map((): RoofPart => { const x = a + (rnd() - 0.5) * w * 0.95, z = b + (rnd() - 0.5) * d * 0.95, y = h + 0.17 + rnd() * 0.16, r = 0.05; return K.hull(blooms[Math.floor(rnd() * blooms.length)]!, [x - r, z, y], [x + r, z, y], [x, z - r, y], [x, z + r, y], [x, z, y + 0.06], [x, z, y - 0.05]); })),
  ];
}
