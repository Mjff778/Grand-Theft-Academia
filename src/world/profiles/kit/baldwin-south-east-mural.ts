import type { RoofPart } from '../../appearance/profile.ts';
import { disc, nearOnly, painted, range, stroke, type Face, type Pt } from './baldwin-north-pieces.ts';

type Line = (s: number) => number;
export const band = (F: Face, s0: number, s1: number, n: number, lo: Line, hi: Line, colour: string, out: number): RoofPart[] => painted(F, range(n).map((i): Pt[] => { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n; return [[a, lo(a)], [b, lo(b)], [b, Math.max(lo(b) + 0.01, hi(b))], [a, Math.max(lo(a) + 0.01, hi(a))]]; }), colour, out);
const seeded = (seed: number): (() => number) => { let q = seed; return () => { q = (q * 48271) % 2147483647; return q / 2147483647; }; };

export type Hole = readonly [s0: number, y0: number, s1: number, y1: number];
const clear = (holes: readonly Hole[], p: Pt[]): boolean => !holes.some(([a, b, c, d]) => p.some(([s, y]) => s > a - 0.02 && s < c + 0.02 && y > b - 0.02 && y < d + 0.02));

export function starryNight(F: Face, length: number, top: number, holes: readonly Hole[]): RoofPart[] {
  const rnd = seeded(907), stars = [[2.15, 6.35, 0.2], [3.95, 6.5, 0.2], [4.15, 5.75, 0.27], [7.15, 6.0, 0.27], [8.05, 5.35, 0.16], [2.75, 4.35, 0.18], [10.45, 5.45, 0.36]] as const;
  const swirls = [[6.75, 4.75, 0.95, 1], [8.0, 4.4, 0.6, -1], ...stars.map(([s, y, r]) => [s, y, r * 2.1, 1] as const)] as const;
  const flow = (s: number, y: number): number => { for (const [cs, cy, r, k] of swirls) { const d = Math.hypot(s - cs, y - cy); if (d < r * 1.25) return Math.atan2(y - cy, s - cs) + k * 1.45; } return 0.34 * Math.sin(s * 1.25 + y * 0.7); };
  const tones = ['#38599b', '#4a72b2', '#a9bfd6', '#c4d0da', '#2d4680', '#8fabd0'], sky: Pt[][][] = tones.map(() => []);
  for (let i = 0; i < 330; i++) {
    const s = 0.12 + rnd() * (length - 0.24), y = 3.3 + rnd() * (top - 3.42), a = flow(s, y), l = 0.16 + rnd() * 0.2, w = 0.045 + rnd() * 0.03, p = stroke([s - l * Math.cos(a), y - l * Math.sin(a), s + l * Math.cos(a), y + l * Math.sin(a), w, w * 0.6]);
    if (p.every(([u, v]) => u > 0.03 && u < length - 0.03 && v < top - 0.05) && !(s < 2.7 && y < 4.05) && clear(holes, p)) sky[Math.min(5, Math.floor(rnd() * 6))]!.push(p);
  }
  const hill: Line = (s) => 2.75 + 0.55 * Math.max(0, Math.sin((s - 4.4) * 0.75)) + 0.85 * Math.max(0, Math.sin((s - 6.9) * 0.62)), ridge: Line = (s) => 2.2 + 0.35 * Math.sin(s * 1.9) + (s > 8.4 ? 0.55 : 0);
  const cut = (n: number, s0: number, s1: number, lo: Line, hi: Line, colour: string, out: number): RoofPart[] => { const list = range(n).map((i): Pt[] => { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n; return [[a, lo(a)], [b, lo(b)], [b, hi(b)], [a, hi(a)]]; }); return painted(F, list.filter((q) => clear(holes, q)), colour, out); };
  const waves = (n: number, s0: number, s1: number, y0: Line, y1: Line, colours: readonly string[], seed: number, out: number): RoofPart[] => { const r = seeded(seed), lists: Pt[][][] = colours.map(() => []); for (let i = 0; i < n; i++) { const s = s0 + r() * (s1 - s0), y = y0(s) + r() * (y1(s) - y0(s)), a = 0.7 * Math.sin(s * 3 + y * 2), l = 0.1 + r() * 0.14, p = stroke([s - l * Math.cos(a), y - l * Math.sin(a), s + l * Math.cos(a), y + l * Math.sin(a), 0.05, 0.03]); if (clear(holes, p) && p.every(([u, v]) => u > s0 && u < s1 && v > 0.06)) lists[Math.floor(r() * colours.length)]!.push(p); } return lists.flatMap((l, i) => painted(F, l, colours[i]!, out)); };
  const tongue = (s: number, y0: number, y1: number, w: number, lean: number): Pt[] => [[s - w, y0], [s + w, y0], [s + w * 0.7 + lean * 0.4, y0 + (y1 - y0) * 0.45], [s + lean, y1], [s - w * 0.8 + lean * 0.4, y0 + (y1 - y0) * 0.4]];
  const cypress = [tongue(3.35, 2.0, 6.5, 0.36, 0.22), tongue(2.95, 2.0, 4.4, 0.25, -0.12), tongue(3.95, 2.0, 4.3, 0.26, 0.14), tongue(4.3, 2.0, 3.7, 0.2, 0.18)];
  const house = (s: number, y: number, w: number, h: number): readonly [Pt[], Pt[]] => [[[s, y], [s + w, y], [s + w, y + h], [s, y + h]], [[s - 0.05, y + h], [s + w + 0.05, y + h], [s + w / 2, y + h + w * 0.55]]], village = [house(5.45, 2.0, 0.36, 0.32), house(5.95, 1.92, 0.3, 0.26), house(7.05, 1.95, 0.3, 0.3)];
  return [
    ...sky.flatMap((l, i) => painted(F, l, tones[i]!, 0.05)),
    ...stars.flatMap(([s, y, r]) => [...painted(F, [disc(s, y, r, 10)].filter((p) => clear(holes, p)), '#d3c98a', 0.056), ...painted(F, [disc(s, y, r * 0.55, 8)].filter((p) => clear(holes, p)), '#cba63f', 0.062)]),
    ...cut(26, 4.5, length - 0.03, ridge, hill, '#3d5f9f', 0.056), ...waves(70, 4.55, length - 0.05, ridge, (s) => hill(s) - 0.06, ['#7f9cc8', '#274079', '#5f82ba'], 311, 0.062), ...cut(24, 6.4, length - 0.03, () => 0.35, ridge, '#2f4f78', 0.056), ...waves(90, 6.45, length - 0.05, () => 0.45, ridge, ['#4d7f78', '#1f3558', '#7ba39a', '#3f66a0'], 733, 0.062),
    ...painted(F, cypress, '#36584a', 0.062), ...nearOnly(painted(F, cypress.flatMap((_, i) => { const [s, y1] = [[3.35, 6.1], [2.95, 4.0], [3.95, 3.95], [4.3, 3.4]][i]!; return range(5).map((j) => { const y = 2.2 + ((y1! - 2.6) * j) / 5, k = j % 2 ? 1 : -1; return stroke([s! + k * 0.14, y, s! - k * 0.05, y + 0.55, 0.05, 0.02]); }); }), '#1f3330', 0.068)),
    ...painted(F, village.map(([w]) => w), '#b9a96a', 0.068), ...painted(F, village.map(([, r]) => r), '#3f7f6e', 0.068), ...painted(F, [[[6.66, 2.0], [6.84, 2.0], [6.75, 3.35]]], '#7fa0a8', 0.068),
    ...cut(14, 2.45, 6.35, () => 0.35, (s) => 1.95 + 0.12 * Math.sin(s * 5), '#a9b7a4', 0.056), ...waves(120, 2.5, 6.3, () => 0.5, () => 1.85, ['#b5493f', '#3f7d58', '#d3d3c9', '#8fb7c0', '#c98a86', '#2c4f3e'], 1271, 0.064),
  ];
}
export function waveWall(F: Face, s0: number, s1: number, lid: Line, holes: readonly Hole[], at: number): RoofPart[] {
  const g = (y: number, k: number, p: number): Line => (s) => Math.min(lid(s) - 0.02, y + 0.13 * Math.sin((s + at) * k + p)), L = [g(4.1, 1.7, 0), g(2.75, 1.5, 1), g(2.25, 1.9, 2.4), g(1.3, 1.4, 0.6)] as const, n = Math.round((s1 - s0) / 0.3);
  const cells = (lo: Line, hi: Line, colour: string, out: number): RoofPart[] => painted(F, range(n).map((i): Pt[] => { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n; return [[a, lo(a)], [b, lo(b)], [b, Math.max(lo(b) + 0.01, hi(b))], [a, Math.max(lo(a) + 0.01, hi(a))]]; }).filter((q) => clear(holes, q)), colour, out), r = seeded(77 + Math.round(at * 10)), foot: Line = () => 0.05;
  const loops = range(Math.round((s1 - s0) * 3)).flatMap((): Pt[][] => { const c = s0 + 0.35 + r() * (s1 - s0 - 0.7), y = 0.75 + r() * 1.2, q = 0.14 + r() * 0.2; return range(7).map((i) => { const t = i * 0.9, u = (i + 1.1) * 0.9; return stroke([c + q * Math.cos(t), y + q * Math.sin(t), c + q * Math.cos(u), y + q * Math.sin(u), 0.035, 0.035]); }); }).filter((p) => clear(holes, p));
  return [...cells(L[1], L[0], '#9c4532', 0.05), ...cells(L[2], L[1], '#c4b274', 0.05), ...cells(L[3], L[2], '#7ba698', 0.05), ...cells(foot, L[3], '#5a7fa8', 0.05), ...painted(F, loops.filter((_, i) => i % 3 !== 2), '#a85a58', 0.058), ...painted(F, loops.filter((_, i) => i % 3 === 2), '#cfd2c8', 0.058)];
}
