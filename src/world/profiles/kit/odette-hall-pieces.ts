import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import { ab, side, type AB } from './odette-hall-plan.ts';
import type { Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export { bar, box, range, type Pt };

export const BRICK = '#a79b83', MORTAR = '#94897a', BRICKS = ['#9b8e75', '#b2a78f', '#93876f', '#ada087', '#a0927a'] as const;
export const STONE = '#a59c88', WEATHER = '#8c8473', HEAD = '#958970', SHADE = '#4d463b';
export const FRAME = '#8d8375', CREAM = '#b0a68d', BOARD = '#9a9079', GLASS = '#2c333a', PANES = ['#39434c', '#2c333a', '#4a555d', '#333c43'] as const;
export const SLATE = '#5a5855', SLATE_LINE = '#4b4a48', DARK = '#37373a', COPPER = '#6d8c7d', COPPER_LINE = '#9fae9f';
export const PALE = '#b5ab99', PALE_LINE = '#9f9684', TEAL = '#86a5a0', TEAL_FRAME = '#40544f';
export const LEAD = '#868c94', LEAD_DARK = '#656b73', IRON = '#232528', POST = '#42464b', CONCRETE = '#a19b91', STEP = '#8d877d', WOOD = '#775237', BRASS = '#9b8a60', LEAF = ['#3d4b2e', '#465533', '#36432a'] as const;

export const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
export const brick = (F: Face, path: readonly Pt[], y0: number, y1: number, depth: number, closed = true): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]): LocalXZ => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour: BRICK, closed });

const windows: StripWindow[] = [], fine: RoofPart[] = [];
export function sash(F: Face, s0: number, s1: number, [y0, y1]: readonly [number, number], o: { lights?: readonly number[]; rows?: number; glass?: string; head?: boolean; sill?: boolean; rail?: number } = {}): void {
  const { lights = [1, 1], rows = 4, head = true, sill = true } = o, h = y1 - y0, k = Math.round(s0 * 7.3 + y0 * 11.9 + F.length * 3);
  windows.push({ left: F.at(s0, 0.02), right: F.at(s1, 0.02), y: y0, height: h, lights, glass: o.glass ?? PANES[Math.floor(chance(k) * PANES.length)]! });
  for (const i of range(rows - 1)) { const y = o.rail ?? y0 + (h * (i + 1)) / rows, mid = rows === 2 || i === rows / 2 - 1; fine.push(bar(F, s0 + 0.05, s1 - 0.05, y - (mid ? 0.035 : 0.015), y + (mid ? 0.035 : 0.015), mid ? 0.1 : 0.085, FRAME, 0)); }
  fine.push(bar(F, s0 - 0.02, s1 + 0.02, y1 - 0.01, y1 + 0.045, 0.1, SHADE, 0));
  if (head) fine.push(bar(F, s0 - 0.09, s1 + 0.09, y1 + 0.045, y1 + 0.27, 0.035, HEAD), ...range(Math.floor((s1 - s0 + 0.18) / 0.15)).map((i) => bar(F, s0 - 0.09 + 0.14 + i * 0.15, s0 - 0.09 + 0.155 + i * 0.15, y1 + 0.045, y1 + 0.27, 0.045, MORTAR)));
  if (sill) fine.push(bar(F, s0 - 0.1, s1 + 0.1, y0 - 0.1, y0, 0.12, STONE));
}
export const joinery = (): RoofPart[] => [{ type: 'stripWindows', windows, bar: 0.085, deep: 0.075, out: 0.018, glass: GLASS, colour: FRAME }, ...nearOnly(fine)];

export function lancet(half: number, spring: number, rise: number, n = 6): Pt[] {
  const R = (half * half + rise * rise) / (2 * half), end = Math.asin(Math.min(1, rise / R));
  return range(n + 1).map((i) => { const q = (end * i) / n; return [half - R + R * Math.cos(q), spring + R * Math.sin(q)]; });
}
export const pointed = (s: number, y: number, half: number, spring: number, rise: number, n = 6): Pt[] => { const e = lancet(half, spring, rise, n); return [...e.map(([d, v]): Pt => [s + d, v]), ...[...e].reverse().slice(1).map(([d, v]): Pt => [s - d, v]), [s - half, y], [s + half, y]]; };
export const band = (F: Face, s: number, inner: readonly Pt[], outer: readonly Pt[], t0: number, t1: number, colour: string): RoofPart[] =>
  [1, -1].flatMap((k) => inner.slice(1).map((q, i) => { const p = inner[i]!, u = outer[i]!, v = outer[i + 1]!; return F.solid([p, u, v, q].map(([d, y]): Pt => [s + k * d, y]), t0, t1, colour); }));

export function bush([a, b]: AB, r: number, h: number, k: number): RoofPart {
  const ring = (grow: number, up: number): [number, number, number][] => range(8).map((i) => { const q = ((i + chance(k, i + 4) * 0.6) / 8) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return [a + Math.cos(q) * g, b + Math.sin(q) * g, h * up * (0.92 + 0.16 * chance(k, i + 9))]; });
  return hull(LEAF[k % 3]!, ...ring(0.85, 0), ...ring(1, 0.4), ...ring(0.86, 0.75), ...ring(0.45, 0.97));
}
