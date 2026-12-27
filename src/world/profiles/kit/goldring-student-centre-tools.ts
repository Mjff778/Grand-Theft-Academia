import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, type UV } from './goldring-student-centre-plan.ts';
import { nearOnly } from './near-only.ts';

export type Box = readonly [u0: number, v0: number, u1: number, v1: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
export const box = ([u0, v0, u1, v1]: Box, y0: number, y1: number, colour: string): RoofPart => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, colour);
export const poly = (ring: readonly UV[], y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: ring.map((p) => at(p[0], p[1])), y: y0, height: Math.round((y1 - y0) * 1e4) / 1e4, colour });
export const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });
export function bar(a: CrystalPoint, b: CrystalPoint, w: number, colour: string): RoofPart {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, l = Math.hypot(...d), e = [d[0] / l, d[1] / l, d[2] / l] as const;
  const flat = Math.hypot(e[0], e[2]), side = flat < 1e-6 ? [1, 0, 0] as const : [-e[2] / flat, 0, e[0] / flat] as const;
  const up = [e[1] * side[2] - e[2] * side[1], e[2] * side[0] - e[0] * side[2], e[0] * side[1] - e[1] * side[0]] as const, h = w / 2;
  return hull([a, b].flatMap((p) => ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([m, n]) =>
    at3(p[0] + (side[0] * m + up[0] * n) * h, p[1] + (side[1] * m + up[1] * n) * h, p[2] + (side[2] * m + up[2] * n) * h))), colour);
}

export interface Front { p(s: number, t: number): UV }
export const facingS = (u0: number, v: number): Front => ({ p: (s, t) => [u0 + s, v + t] });
export const facingN = (u1: number, v: number): Front => ({ p: (s, t) => [u1 - s, v - t] });
export const facingE = (u: number, v1: number): Front => ({ p: (s, t) => [u + t, v1 - s] });
export const facingW = (u: number, v0: number): Front => ({ p: (s, t) => [u - t, v0 + s] });
export function facing(a: UV, b: UV): Front & { length: number } {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  return { length: l, p: (s, t) => [a[0] + x * s - z * t, a[1] + z * s + x * t] };
}
export const slab = (F: Front, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart =>
  poly([F.p(s0, t0), F.p(s1, t0), F.p(s1, t1), F.p(s0, t1)], y0, y1, colour);
export const face = (F: Front, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] =>
  ([[s0, y0], [s1, y0], [s1, y1], [s0, y1]] as const).map(([s, y]) => { const p = F.p(s, t); return at3(p[0], y, p[1]); });
export const pane = (F: Front, s0: number, s1: number, y0: number, y1: number, t = 0, lights?: readonly number[], glass?: string): StripWindow =>
  ({ left: at(...F.p(s0, t)), right: at(...F.p(s1, t)), y: y0, height: y1 - y0, ...(lights ? { lights } : {}), ...(glass ? { glass } : {}) });
export const strip = (windows: StripWindow[], colour: string, o: { bar?: number; deep?: number; out?: number; glass?: string } = {}): RoofPart => ({ type: 'stripWindows', windows, colour, ...o });
export const level = (faces: CrystalPoint[][], ys: number[], width: number, colour: string, out = 0.02): RoofPart[] =>
  ys.map((y) => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width, out, colour }));
export const upright = (F: Front, ss: readonly number[], y0: number, y1: number, width: number, colour: string, t = 0): RoofPart =>
  ({ type: 'scoreLines', faces: ss.map((s) => face(F, s - width / 2 - 0.005, s + width / 2 + 0.005, y0, y1, t)), dir: 'ribs', pitch: 5, width, out: 0.02, colour });
export const even = (n: number): number[] => Array.from({ length: n }, () => 1);

export interface Opening { s0: number; s1: number; y0: number; y1: number }
export function wall(F: Front, s0: number, s1: number, y0: number, y1: number, deep: number, open: readonly Opening[], colour: string): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap((o) => [o.y0, o.y1])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b), out: RoofPart[] = [];
  const runs = (a: number, b: number): [number, number][] => {
    const holes = open.filter((o) => o.y0 < b - 1e-6 && o.y1 > a + 1e-6).sort((m, n) => m.s0 - n.s0), r: [number, number][] = [];
    let s = s0;
    for (const o of holes) { if (o.s0 > s + 0.01) r.push([s, o.s0]); s = Math.max(s, o.s1); }
    if (s1 > s + 0.01) r.push([s, s1]);
    return r;
  };
  for (let k = 0; k + 1 < cuts.length; k++) for (const [a, b] of runs(cuts[k]!, cuts[k + 1]!)) out.push(slab(F, a, b, -deep, 0, cuts[k]!, cuts[k + 1]!, colour));
  return out;
}
export function glassRail(a: UV, b: UV, y: number, o: { gap?: number; height?: number; rail: string; edge: string }): RoofPart[] {
  const F = facing(a, b), { height = 1.05, gap = 1.6 } = o, n = Math.max(1, Math.round(F.length / gap));
  return [
    slab(F, 0, F.length, -0.03, 0.03, y + height - 0.05, y + height, o.edge), slab(F, 0, F.length, -0.1, -0.03, y + height - 0.17, y + height - 0.11, o.rail),
    ...nearOnly([slab(F, 0, F.length, -0.03, 0.03, y + 0.05, y + 0.1, o.edge),
      ...range(n + 1).map((k) => { const s = 0.04 + (k * (F.length - 0.08)) / n; return slab(F, s - 0.03, s + 0.03, -0.1, -0.03, y - 0.02, y + height - 0.05, o.rail); })]),
  ];
}
