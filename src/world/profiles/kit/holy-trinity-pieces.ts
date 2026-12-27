import type { RoofPart } from '../../appearance/profile.ts';
import { turned } from './baldwin-north-gables.ts';
import { bar, disc, GLASS, nearOnly, painted, range, ringStones, type Face, type Kit, type P3, type Pt } from './baldwin-north-pieces.ts';

export const STONE = '#a9a496', BRICK = '#784131', JOINT = '#6a3a2d', WHITE = '#c9c8c4', METAL = '#48423f', OAK = '#6f4a2c', OAK_LINE = '#523520', GOLD = '#9c8a55', SMOKE = '#3c4650';
export const arch = (s: number, y0: number, w: number, spring: number, n = 10): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], ...range(n + 1).map((i): Pt => [s + (w / 2) * Math.cos((i * Math.PI) / n), spring + (w / 2) * Math.sin((i * Math.PI) / n)])];

export function portal(F: Face, s: number, w: number, y0: number, head: number, spring: number, o: { cols?: number; rows?: number } = {}): RoofPart[] {
  const cols = o.cols ?? 2, rows = o.rows ?? 5, half = w / 2, r = half - 0.07, leaf = half / cols;
  return [
    F.solid(arch(s, y0, w, spring), -0.05, 0.03, OAK_LINE), F.solid(arch(s, spring + 0.03, w - 0.14, spring + 0.031), 0, 0.04, GLASS), bar(F, s - half, s + half, head, spring + 0.05, 0.08, OAK_LINE), bar(F, s - half + 0.05, s + half - 0.05, y0 + 0.02, head, 0.05, OAK),
    ...nearOnly([
      bar(F, s - 0.015, s + 0.015, y0, head, 0.06, OAK_LINE), ...[-1, 1].flatMap((k) => range(cols * rows).map((i) => { const u = s + k * (leaf * ((i % cols) + 0.5)), v = y0 + 0.12 + ((Math.floor(i / cols) + 0.5) * (head - y0 - 0.2)) / rows, q = (head - y0 - 0.2) / rows / 2 - 0.05; return bar(F, u - leaf / 2 + 0.05, u + leaf / 2 - 0.05, v - q, v + q, 0.07, '#7d5533'); })), ...[-0.07, 0.07].map((d) => bar(F, s + d - 0.02, s + d + 0.02, y0 + 1.0, y0 + 1.4, 0.13, '#2a2826')),
      ...range(5).map((i) => { const x = -r + ((i + 1) * 2 * r) / 6; return bar(F, s + x - 0.022, s + x + 0.022, spring + 0.05, spring + Math.sqrt(r * r - x * x), 0.055, OAK_LINE); }), ...range(8).map((i) => { const t0 = (i * Math.PI) / 8, t1 = ((i + 1) * Math.PI) / 8, at = (q: number, t: number): Pt => [s + q * Math.cos(t), spring + q * Math.sin(t)]; return F.solid([at(r * 0.66, t0), at(r * 0.7, t0), at(r * 0.7, t1), at(r * 0.66, t1)], 0, 0.055, OAK_LINE); }),
    ]),
  ];
}
export function greatWindow(F: Face, s: number, y0: number, spring: number, r: number, o: { deep: number; jamb?: number; out?: number } = { deep: 0.9 }): RoofPart[] {
  const w = (2 * r - 0.5) / 3, u = r / 2.4, out = o.out ?? 0.14, g = o.jamb ?? 0.62, h = spring - 0.86 * u;
  return [
    F.solid(arch(s, y0, 2 * r, spring, 14), -0.05, 0.05, WHITE), ...[-1, 0, 1].map((k) => F.solid(arch(s + k * (w + 0.12), y0 + 0.14, w, h, 8), 0, 0.075, SMOKE)), F.solid(disc(s, spring + 1.42 * u, 0.55 * u, 12), 0, 0.075, SMOKE), ...[-1, 1].map((k) => F.solid(disc(s + k * 1.27 * u, spring + 0.86 * u, 0.36 * u, 10), 0, 0.075, SMOKE)),
    ...nearOnly([...painted(F, [-1, 1].map((k) => disc(s + k * 0.76 * u, spring + 0.5 * u, 0.13 * u, 4)), SMOKE, 0.075), ...range(Math.floor((h - y0) / 0.62)).flatMap((i) => [-1, 0, 1].map((k) => bar(F, s + k * (w + 0.12) - w / 2, s + k * (w + 0.12) + w / 2, y0 + 0.62 * (i + 1), y0 + 0.62 * (i + 1) + 0.035, 0.09, '#8d9091')))]),
    ...ringStones(F, s, 2 * r, spring, STONE, { deep: o.deep, out, k: 15, t0: 0 }), ...[-1, 1].flatMap((k) => { const at = (p: number, q: number, v0: number, v1: number, t: number): RoofPart => bar(F, Math.min(s + k * p, s + k * q), Math.max(s + k * p, s + k * q), v0, v1, t, STONE); return [at(r, r + g, y0, spring, out), ...nearOnly(range(Math.floor((spring - y0) / 0.62)).map((i) => at(r + g - 0.02, r + g + 0.2, y0 + 0.62 * i + 0.08, y0 + 0.62 * i + 0.38, out - 0.03)))]; }),
  ];
}
export function slit(F: Face, s: number, y0: number, w: number, h: number, n = 1): RoofPart[] {
  const g = 0.2, W = n * w + (n - 1) * g, spring = y0 + h - w / 2, at = range(n).map((i) => s - W / 2 + w / 2 + i * (w + g));
  return [
    ...at.flatMap((c) => [F.solid(arch(c, y0, w + 0.14, spring, 6), -0.05, 0.03, WHITE), F.solid(arch(c, y0 + 0.07, w - 0.04, spring, 6), 0, 0.05, GLASS)]), bar(F, s - W / 2 - 0.24, s + W / 2 + 0.24, y0 - 0.16, y0, 0.14, STONE),
    ...nearOnly([...at.flatMap((c) => ringStones(F, c, w + 0.14, spring, '#6d3b31', { deep: 0.16, out: 0.05, k: 7, t0: 0 })), ...[-1, 1].map((k) => bar(F, Math.min(s + k * (W / 2 + 0.08), s + k * (W / 2 + 0.34)), Math.max(s + k * (W / 2 + 0.08), s + k * (W / 2 + 0.34)), spring - 0.1, spring + 0.05, 0.06, STONE)), ...at.slice(1).map((c) => bar(F, c - w / 2 - g / 2 - 0.045, c - w / 2 - g / 2 + 0.045, y0, spring, 0.13, STONE, 0.02))]),
  ];
}
export function corbels(F: Face, s0: number, s1: number, y: number, n: number, colour = BRICK): RoofPart[] {
  const w = (s1 - s0) / n; return [bar(F, s0, s1, y - 0.12, y, 0.07, colour), ...nearOnly(range(n).flatMap((i) => [bar(F, s0 + w * i, s0 + w * i + w * 0.22, y - 0.42, y - 0.1, 0.07, colour), F.solid(arch(s0 + w * (i + 0.61), y - 0.36, w * 0.74, y - 0.32, 6), 0, 0.012, '#55302a')]))];
}
export function cross(K: Kit, a: number, b: number, y: number, h: number, colour = GOLD): RoofPart[] {
  const t = h * 0.032, box = (u0: number, u1: number, v0: number, v1: number, k = 0): RoofPart => K.hull(colour, ...[b - t, b + t].flatMap((d): P3[] => [[a + u0, d, y + v0 + k], [a + u1, d, y + v0 - k], [a + u1, d, y + v1 - k], [a + u0, d, y + v1 + k]]));
  return [box(-t, t, 0, h), box(-h * 0.13, h * 0.13, h * 0.8, h * 0.865), box(-h * 0.29, h * 0.29, h * 0.6, h * 0.67), box(-h * 0.14, h * 0.14, h * 0.24, h * 0.305, h * 0.05)];
}
export function lantern(K: Kit, a: number, b: number, y: number): RoofPart[] {
  const r = 1.72, at = (i: number): readonly [number, number] => { const t = ((i + 0.5) * Math.PI) / 4; return [a + r * Math.cos(t), b + r * Math.sin(t)]; };
  return [
    ...turned(K, a, b, [[y - 0.1, 2.12], [y + 0.75, 1.9], [y + 0.9, r], [y + 2.72, r]], WHITE, 8), ...turned(K, a, b, [[y + 2.7, r + 0.1], [y + 2.86, r + 0.24], [y + 2.98, r + 0.24]], '#bfbeba', 8), ...turned(K, a, b, [[y + 2.98, 1.92], [y + 3.5, 1.84], [y + 4.0, 1.56], [y + 4.42, 1.08], [y + 4.68, 0.5], [y + 4.78, 0.08]], METAL, 16), ...cross(K, a, b, y + 4.7, 1.5),
    ...range(8).flatMap((i) => { const F = K.side(at(i + 1), at(i)).F, s = F.length / 2; return [F.solid(arch(s, y + 1.12, 0.52, y + 2.0, 6), -0.03, 0.03, '#5d6f70'), ...nearOnly([...ringStones(F, s, 0.56, y + 2.0, '#dcdbd7', { deep: 0.11, out: 0.06, k: 5, t0: 0 }), bar(F, 0, 0.12, y + 0.9, y + 2.7, 0.05, '#d6d5d1')])]; }),
  ];
}
