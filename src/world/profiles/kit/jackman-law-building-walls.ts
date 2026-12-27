import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { range, type Frame, type XZ } from './jackman-law-building-plan.ts';
import { nearOnly } from './near-only.ts';

export const FINS = ['#a89f95', '#b0a79c', '#9f978d', '#b6ada2', '#a9a198'] as const;
export const PANEL = '#b3a894', PANEL_DARK = '#7d6858';
export const BRONZE = '#6c5a45', STEEL = '#7d766b', SPANDREL = '#2b3036', MULLION = '#33373b', GLASS = '#39434d', JOINT = '#5d5546';
export const FRAME = '#62543f';

export interface Storey { y0: number; y1: number; sill: number; head: number;  joint?: number }
export type Window = readonly [from: number, to: number];
export function rhythm(fins: readonly number[], rows: readonly (readonly [number, number, number, number])[]): { upper: Window; lower: Window }[] {
  return rows.map(([a, b, c, d], i) => {
    const p = fins[i]!, w = fins[i + 1]! - p, k = (x: number): number => (x - p) / w;
    return { upper: [k(a), k(b)], lower: [k(c), k(d)] };
  });
}

const HALF = 0.15;
export function fin(F: Frame, s: number, ys: readonly number[], gap: number, seed: number): RoofPart[] {
  const foot = F.box(s - HALF, s + HALF, -0.1, 0.6, ys[0]! - 0.02, ys[0]!, '#a6979f');
  return [...nearOnly([foot]), ...ys.slice(1).map((y, i) => {
    const a = ys[i]!;
    return F.box(s - HALF, s + HALF, -0.12, 0.6, a === gap ? a + 0.035 : a, y === gap ? y - 0.035 : y, FINS[(seed * 7 + i * 3 + ((seed * seed) % 5)) % FINS.length]!);
  })];
}

export function bay(F: Frame, w: Window, y: Storey, o: { panel?: string; s0?: number; s1?: number; blade?: boolean } = {}): RoofPart[] {
  const lo = o.s0 ?? HALF - 0.02, hi = o.s1 ?? F.len - HALF + 0.02, panel = o.panel ?? PANEL;
  let a = Math.max(lo, w[0] * F.len), b = Math.min(hi, w[1] * F.len);
  if (a - lo < 0.12) a = lo;
  if (hi - b < 0.12) b = hi;
  const out: RoofPart[] = [], near: RoofPart[] = [];
  if (b - a < 0.2) return [F.box(lo, hi, -0.21, 0, y.y0, y.y1, panel), ...nearOnly(y.joint === undefined ? [] : [F.box(lo, hi, -0.01, 0.005, y.joint - 0.014, y.joint + 0.014, JOINT)])];
  if (a > lo) out.push(F.box(lo, a, -0.21, 0, y.y0, y.y1, panel));
  if (b < hi) out.push(F.box(b, hi, -0.21, 0, y.y0, y.y1, panel));
  if (y.sill > y.y0) out.push(F.box(a, b, -0.21, -0.09, y.y0, y.sill, SPANDREL));
  if (y.head < y.y1) out.push(F.box(a, b, -0.21, -0.09, y.head, y.y1, SPANDREL));
  const at = (s: number) => { const p = F.p(s, -0.16, 0); return [p[0], p[2]] as const; };
  const windows: RoofPart = { type: 'stripWindows', colour: FRAME, glass: GLASS, bar: 0.06, deep: 0.09, out: 0.05, windows: [{ left: at(a), right: at(b), y: y.sill, height: y.head - y.sill }] };
  out.push(windows);
  if (b - a < 0.66) for (const v of [0.73, 1.91]) if (y.sill + v < y.head - 0.3) near.push(F.box(a, b, -0.12, -0.06, y.sill + v - 0.03, y.sill + v + 0.03, FRAME));
  if (y.joint !== undefined) for (const [p, q] of [[lo, a], [b, hi]] as const) if (q - p > 0.12) for (const v of [y.joint, y.y0 + 0.015]) near.push(F.box(p, q, -0.01, 0.005, v - 0.014, v + 0.014, JOINT));
  if (o.blade !== false && (a > lo || b < hi)) { const s = a > lo && (b >= hi || a - lo > hi - b) ? a : b; near.push(F.box(s - 0.02, s + 0.02, 0, 0.3, y.y0 + 0.02, y.y1 - 0.02, BRONZE)); }
  return [...out, ...nearOnly(near)];
}

export function rod(F: Frame, a: readonly [s: number, t: number, y: number], b: readonly [s: number, t: number, y: number], r: number, colour: string): RoofPart {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), e = d.map((v) => v / l) as [number, number, number];
  const side: [number, number, number] = Math.abs(e[2]) > 0.95 ? [1, 0, 0] : [-e[1] / Math.hypot(e[0], e[1]), e[0] / Math.hypot(e[0], e[1]), 0];
  const up: [number, number, number] = [e[1] * side[2] - e[2] * side[1], e[2] * side[0] - e[0] * side[2], e[0] * side[1] - e[1] * side[0]];
  return { type: 'crystal', colour, corners: [a, b].flatMap((q) => ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).map(([i, j]) => F.p(q[0] + (side[0] * i + up[0] * j) * r, q[1] + (side[1] * i + up[1] * j) * r, q[2] + (side[2] * i + up[2] * j) * r))) };
}
export const STONE = '#9f9385', MORTAR = '#a99f90';
const TONES = ['#a4988a', '#ada192', '#998e81'] as const, COURSES = [0.17, 0.08, 0.2, 0.11, 0.07, 0.18, 0.09, 0.15];
const chance = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function moulds(tall: number, tone: number, wide: number): ReliefBar[][] {
  const k = tall / COURSES.reduce((a, b) => a + b, 0);
  return range(4).map((m) => {
    let y = 0;
    return COURSES.flatMap((c, j) => {
      const bars: ReliefBar[] = [], h = c * k, shift = (chance(j, 9) - 0.5) * 0.18;
      for (let s = 0, i = 0; s < wide - 0.01; i++) {
        let w = 0.18 + 0.4 * chance(m * 17 + i, j * 5 + 1) + c * 1.1;
        if (wide - s - w < 0.24) w = wide - s;
        if ((i + j * 2 + m + (chance(m * 13 + i, j * 3 + 7) < 0.3 ? 1 : 0)) % 3 === tone) bars.push([s + shift + 0.006, y + 0.006, w - 0.012, h - 0.012, 0.012 + 0.022 * chance(i + m, j)]);
        s += w;
      }
      y += h;
      return bars;
    });
  });
}
export function stone(c: XZ, path: readonly XZ[], y: number, height: number, depth = 0.2, colour: string = STONE): RoofPart[] {
  const P = path.map((p) => [p[0] - c[0], p[1] - c[1]] as const), out: RoofPart[] = [{ type: 'wallCourse', path: P, y, height, depth, surface: 'rough-stone', mortar: MORTAR, colour }];
  const rows = Math.max(1, Math.round(height / 1.05)), rowHeight = height / rows;
  const dir = (i: number): number => Math.atan2(P[i + 1]![1] - P[i]![1], P[i + 1]![0] - P[i]![0]);
  const sharp = (i: number): boolean => i === 0 || i === P.length - 1 || Math.abs(Math.sin(dir(i) - dir(i - 1))) > 0.15;
  P.slice(1).forEach((q, i) => {
    const p = P[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = sharp(i) ? 0.09 : 0, b = sharp(i + 1) ? 0.09 : 0;
    if (l - a - b < 0.7) return;
    const at = (s: number) => [p[0] + ((q[0] - p[0]) * s) / l, p[1] + ((q[1] - p[1]) * s) / l] as const;
    const wide = l - a - b < 3.2 ? 1.2 : 2.4;
    TONES.forEach((tone, t) => out.push({ type: 'reliefPanels', from: at(a), to: at(l - b), y, width: wide, rows, rowHeight, colour: tone, panels: moulds(rowHeight, t, wide) }));
  });
  return out;
}

export const drum = (c: XZ, at: XZ, r: number, y0: number, y1: number, colour: string, n = 12, r1 = r): RoofPart =>
  ({ type: 'crystal', colour, corners: [[y0, r], [y1, r1]].flatMap(([y, q]) => range(n).map((i) => [at[0] - c[0] + q! * Math.cos((i * 2 * Math.PI) / n), y!, at[1] - c[1] + q! * Math.sin((i * 2 * Math.PI) / n)] as const)) });
