import type { RoofPart } from '../../appearance/profile.ts';
import { bar, IRON, nearOnly, painted, range, ringStones, stroke, type Face, type Kit, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { archOutline } from './stonework.ts';

export const WOODWORK = '#3f3027';

export interface Hip { a0: number; a1: number; b0: number; b1: number; y: number; ridge: { a: number; b0: number; b1: number; y: number } }
export function hipped(K: Kit, { a0, a1, b0, b1, y, ridge: r }: Hip, tiles: string, line: string, board: string, soffit: string, deep = 0.22): RoofPart[] {
  const e: P3[] = [[a0, b1, y], [a1, b1, y], [a1, b0, y], [a0, b0, y]], n: P3 = [r.a, r.b1, r.y], s: P3 = [r.a, r.b0, r.y];
  return [
    K.hull(tiles, ...e, n, s, ...e.map(([a, b, h]): P3 => [a, b, h - 0.04])), K.slates([[e[0]!, e[1]!, n], [e[1]!, e[2]!, s, n], [e[3]!, e[0]!, n, s], [e[2]!, e[3]!, s]], 0.2, line),
    K.slab(a0, b0, a1, b1, y - deep, y - 0.04, board), K.slab(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, y - deep - 0.02, y - deep + 0.01, soffit),
  ];
}
export function foliage(F: Face, s: number, y: number, w: number, h: number, light: string, dark: string, out: number, within: (x: number, v: number) => boolean = () => true, seed = 1): RoofPart[] {
  let q = seed * 7919; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const one = (n: number, r: number, t: number): Pt[][] => range(n).flatMap((): Pt[][] => {
    const x = (rnd() - 0.5) * w, v = rnd() * h, d = rnd() * 6.283, l = r * (0.6 + rnd() * 0.7), p = [0, 1, 2].map((i): Pt => [x + Math.cos(d + i * 1.1) * l * i * 0.6, v + Math.sin(d + i * 1.1) * l * i * 0.6]);
    return p.every(([u, k]) => Math.abs(u) < w / 2 && k > 0 && k < h && within(u, k)) ? p.slice(1).map((b, i) => stroke([s + p[i]![0], y + p[i]![1], s + b[0], y + b[1], t, t * 0.7])) : [];
  });
  const n = Math.round(w * h * 42);
  return nearOnly([...painted(F, one(n, 0.13, 0.05), dark, out), ...painted(F, one(n, 0.12, 0.04), light, out + 0.004)]);
}
export const tympanum = (F: Face, s: number, spring: number, w: number, rise: number, ground: string, light: string, dark: string, out: number, seed: number): RoofPart[] => [
  F.solid(archOutline(s, spring - 0.02, w, spring, rise, 8), -0.05, out, ground), ...foliage(F, s, spring, w, rise, light, dark, out + 0.004, (x, v) => (x / (w / 2 - 0.04)) ** 2 + (v / (rise - 0.04)) ** 2 < 0.94, seed),
];
export function voussoirs(F: Face, s: number, w: number, spring: number, rise: number, colours: readonly [string, string], deep: number, out: number, k = 11): RoofPart[] {
  return nearOnly(ringStones(F, s, w, spring, colours[0], { deep, out, k, t0: -0.02, rise }).map((p, i) => (i % 2 && p.type === 'crystal' ? { ...p, colour: colours[1] } : p)));
}
export function scrolled(K: Kit, path: readonly P3[], h: number, o: { band?: number; colour?: string } = {}): RoofPart[] {
  const colour = o.colour ?? IRON, t = o.band ?? 0.17;
  return [
    ...K.fence(path, h, colour, { pitch: 0.13 }),
    ...nearOnly(path.slice(1).flatMap((q, i): RoofPart[] => {
      const p = path[i]!, S = K.side([p[0], p[1]], [q[0], q[1]]), L = S.F.length, y = p[2] + h, m = Math.max(1, Math.round(L / 0.26));
      if (Math.abs(q[2] - p[2]) > 0.02) return [];
      return [bar(S.F, 0, L, y - t - 0.03, y - t, 0.018, colour, -0.018), ...painted(S.F, range(m).flatMap((j) => { const c = ((j + 0.5) * L) / m, r = t * 0.32, v = y - t / 2 - 0.02; return range(4).map((k) => stroke([c + r * Math.cos(k * 1.57 + 0.6), v + r * Math.sin(k * 1.57 + 0.6), c + r * Math.cos(k * 1.57 + 2.17), v + r * Math.sin(k * 1.57 + 2.17), 0.016, 0.016])); }), colour, 0.012)];
    })),
  ];
}
export const row = (F: Face, s0: number, s1: number, y0: number, y1: number, pitch: number, w: number, out: number, colour: string): RoofPart[] => { const n = Math.max(1, Math.round((s1 - s0) / pitch)); return nearOnly(range(n).map((i) => { const c = s0 + ((i + 0.5) * (s1 - s0)) / n; return bar(F, c - w / 2, c + w / 2, y0, y1, out, colour); })); };
export const ledge = (K: Kit, path: readonly AB[], y0: number, y1: number, out: number, colour: string): RoofPart[] => { const h = y1 - y0; return [K.course(path, y0 + h * 0.5, y1, out, colour), K.course(path, y0, y0 + h * 0.52, out * 0.55, colour)]; };
