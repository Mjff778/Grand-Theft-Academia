import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, type ES } from './loretto-college-plan.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';


export const BRICK = '#6f5344', MORTAR = '#847a6e';
export const STONE = '#a39c8d', STONES = ['#9b9384', '#aaa395', '#9f9685'] as const, JOINT = '#857d6f', LEDGE = '#989183', CASE = '#a9a291', DRIP = '#4d463c';
export const FRAME = '#4d4739', SILL = '#4c483e', SHADE = '#3b322b', PANES = ['#46545b', '#3a464c', '#566469', '#6e7a7c'] as const, DARK_GLASS = '#2b3331';
export const FASCIA = '#504f4f', STUCCO = '#85765f', GRANITE = '#8c8e8c', YELLOW = '#c4a53a', IRON = '#24262a', CONCRETE = '#a7a398', COPPER = '#8fab9d', BRONZE = '#5a4d3f';

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
export const box = (e0: number, s0: number, e1: number, s1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [at(e0, s0), at(e1, s0), at(e1, s1), at(e0, s1)], y: y0, height: y1 - y0, colour });
export const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });
export const lay = (F: Face, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart => F.slab(s0, s1, t0, t1, y0, y1 - y0, colour);
export const bar = (a: readonly [e: number, s: number, y: number], b: readonly [e: number, s: number, y: number], r: number, colour: string): RoofPart => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, flat = Math.hypot(d[0], d[1]);
  const u: [number, number, number] = flat < 1e-6 ? [1, 0, 0] : [-d[1] / flat, d[0] / flat, 0], l = Math.hypot(flat, d[2]);
  const v = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l] as const;
  return hull([a, b].flatMap((p) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([m, n]) => at3(p[0] + u[0] * m! + v[0] * n!, p[2] + u[2] * m! + v[2] * n!, p[1] + u[1] * m! + v[1] * n!))), colour);
};
export function rail(path: readonly (readonly [e: number, s: number, y: number])[], high: number, gap: number, o: { colour?: string; r?: number; low?: boolean } = {}): RoofPart[] {
  const { colour = IRON, r = 0.025, low = true } = o, parts: RoofPart[] = [], fine: RoofPart[] = [];
  path.slice(1).forEach((b, i) => {
    const a = path[i]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
    parts.push(bar([a[0], a[1], a[2] + high], [b[0], b[1], b[2] + high], r, colour));
    if (low) fine.push(bar([a[0], a[1], a[2] + 0.1], [b[0], b[1], b[2] + 0.1], 0.014, colour));
    for (const k of range(n + (i === path.length - 2 ? 1 : 0))) { const q = k / n, e = a[0] + (b[0] - a[0]) * q, s = a[1] + (b[1] - a[1]) * q, y = a[2] + (b[2] - a[2]) * q; fine.push(bar([e, s, y], [e, s, y + high], 0.012, colour)); }
  });
  return [...parts, ...nearOnly(fine)];
}
export function bush(e: number, s: number, y: number, r: number, h: number, k: number, colour: string): RoofPart {
  const ring = (grow: number, up: number): CrystalPoint[] => range(6).map((i) => { const q = ((i + chance(k, i + 4) * 0.7) / 6) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return at3(e + Math.cos(q) * g, y + h * up * (0.92 + 0.16 * chance(k, i + 9)), s + Math.sin(q) * g); });
  return hull([...ring(0.8, 0), ...ring(1, 0.45), ...ring(0.5, 0.95)], colour);
}
export const patch = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart => ({ type: 'wallCourse', path: [F.at(s0, 0.055), F.at(s1, 0.055)], y: y0, height: y1 - y0, depth: 0.12, surface: 'brick', mortar: MORTAR, colour: BRICK });
export function rock([e, s]: ES, a: number, b: number, h: number, y: number, k: number, colour: string, turn = chance(k, 21) * 1.2 - 0.6): RoofPart {
  const c = Math.cos(turn), z = Math.sin(turn), p = (u: number, v: number, up: number): CrystalPoint => at3(e + u * c - v * z, y + up, s + u * z + v * c);
  const ring = (grow: number, up: number, n: number, seed: number): CrystalPoint[] => range(n).map((i) => { const q = ((i + 0.6 * chance(k, seed + i)) / n) * Math.PI * 2, g = grow * (0.78 + 0.3 * chance(k, seed + 9 + i)); return p((Math.cos(q) * a * g) / 2, (Math.sin(q) * b * g) / 2, up * h * (0.85 + 0.3 * chance(k, seed + 20 + i))); });
  return hull([...ring(0.92, 0, 7, 1), ...ring(1.08, 0.38, 8, 2), ...ring(0.86, 0.72, 7, 4), ...ring(0.45, 0.95, 5, 3)], colour);
}

export interface Panes { list: StripWindow[]; fine: RoofPart[] }
const PROUD = 0.035;
export function metalWindow(P: Panes, F: Face, s: number, y: number, w: number, h: number, lights: number, bars: readonly number[], k: number, o: { sill?: boolean; glass?: string } = {}): void {
  const g = chance(k, 5);
  P.list.push({ left: F.at(s - w / 2, PROUD), right: F.at(s + w / 2, PROUD), y, height: h, lights: range(lights).map(() => 1), glass: o.glass ?? PANES[g < 0.4 ? 0 : g < 0.7 ? 1 : g < 0.9 ? 2 : 3]! });
  P.fine.push(...bars.map((q) => lay(F, s - w / 2, s + w / 2, 0, PROUD + 0.058, y + q * h - 0.025, y + q * h + 0.025, FRAME)), lay(F, s - w / 2 - 0.01, s + w / 2 + 0.01, 0, PROUD + 0.09, y + h, y + h + 0.06, SHADE));
  if (o.sill ?? true) P.fine.push(lay(F, s - w / 2 - 0.09, s + w / 2 + 0.09, 0, 0.13, y - 0.07, y, SILL));
}
export const windowParts = (P: Panes): RoofPart[] => [{ type: 'stripWindows', windows: P.list, bar: 0.06, deep: 0.065, out: 0.018, colour: FRAME }, ...nearOnly(P.fine)];
