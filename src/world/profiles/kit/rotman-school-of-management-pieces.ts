import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import { nearOnly } from './near-only.ts';
import { ab, rect, wall, type AB } from './rotman-school-of-management-plan.ts';
import { face, type Face } from './stonework.ts';


export const BRICK = '#836657';
export const MORTAR = '#a69588';
export const STONE = '#cbc2b4', STONE_LINE = '#a89f91';
export const METAL = '#6d767b', SEAM = '#565e63', FASCIA = '#666f74';
export const ROOF = '#8b97a2', ROOF_SEAM = '#75818c';
export const FRAME = '#7d8588';
export const GLASS = '#3b474d', BLIND = '#7f918c', SKY = '#4c5d66';
export const CANOPY = '#a3bdbd', STEEL = '#6f7a80', PAVER = '#b3a48f', FELT = '#a9a196', DARK = '#23282b';
export const UNDER = '#b8d4fa', CEILING = '#a6a6d6';

export type Solid = RoofPart & { type: 'crystal' };
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const p3 = ([a, b]: AB, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const hull = (pts: readonly (readonly [a: number, b: number, y: number])[], colour: string): Solid => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => p3([a, b], y)) });
export const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block(rect(a0, b0, a1, b1), y0, y1, colour);

export interface Front { F: Face; s(v: number): number; p: AB; q: AB }
const front = (F: Face, p: AB, q: AB): Front => { const i = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? 0 : 1; return { F, p, q, s: (v) => ((v - p[i]) / (q[i] - p[i])) * F.length }; };
const behind = (p: AB, q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 + (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 - (3 * (q[0] - p[0])) / l]; };
export const onWall = (p: AB, q: AB): Front => front(wall(p, q, behind(p, q)), p, q);
export const drawn = (p: AB, q: AB): Front => front(face(ab(...p), ab(...q), ab(...behind(p, q))), p, q);

export const bar = ({ F, s }: Front, v0: number, v1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => {
  const s0 = Math.min(s(v0), s(v1)), s1 = Math.max(s(v0), s(v1));
  return F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
};
export const course = (W: Front, y0: number, y1: number, out: number, colour: string, e = 0): Solid => W.F.solid([[-e, y0], [W.F.length + e, y0], [W.F.length + e, y1], [-e, y1]], -0.05, out, colour);

export interface Strip { v0: number; v1: number; y0: number; y1: number; n: number; rows?: readonly number[]; glass?: string; lights?: readonly number[] }
export function strips(W: Front, list: readonly Strip[], o: { out?: number; frame?: string; bar?: number; deep?: number } = {}): RoofPart[] {
  const { out = 0.03, frame = FRAME, bar: wide = 0.07, deep = 0.08 } = o, { F, s } = W;
  const windows = list.map(({ v0, v1, y0, y1, n, glass = GLASS, lights }): StripWindow => {
    const s0 = Math.min(s(v0), s(v1)), s1 = Math.max(s(v0), s(v1));
    return { left: F.at(s0, 0), right: F.at(s1, 0), y: +y0.toFixed(2), height: +(y1 - y0).toFixed(2), lights: lights ?? range(n).map(() => 1), glass };
  });
  return [
    { type: 'stripWindows', windows, bar: wide, deep: out + deep, out, colour: frame },
    ...nearOnly(list.flatMap(({ v0, v1, rows = [] }) => rows.map((y) => bar(W, v0, v1, y - 0.03, y + 0.03, out + deep * 0.8, frame)))),
  ];
}

export const joints = (faces: readonly CrystalPoint[][], pitch: number, colour: string, dir: 'courses' | 'ribs' = 'courses', o: { start?: number; width?: number; out?: number } = {}): RoofPart =>
  ({ type: 'scoreLines', dir, pitch, width: o.width ?? 0.03, start: o.start ?? 0, out: o.out ?? 0.02, colour, faces: [...faces] });
export const stretch = ({ F, s }: Front, v0: number, v1: number, y0: number, y1: number, t = 0): CrystalPoint[] => {
  const s0 = Math.min(s(v0), s(v1)), s1 = Math.max(s(v0), s(v1));
  return [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
};
export const whole = (W: Front, y0: number, y1: number, t = 0): CrystalPoint[] => [W.F.at3(0, t, y0), W.F.at3(W.F.length, t, y0), W.F.at3(W.F.length, t, y1), W.F.at3(0, t, y1)];

export function sheet(pts: readonly (readonly [a: number, b: number, y: number])[], o: { colour?: string; thick?: number; seam?: number } = {}): RoofPart[] {
  const { colour = ROOF, thick = 0.12, seam = 0.6 } = o, top = pts.map(([a, b, y]) => p3([a, b], y));
  return [
    { type: 'crystal', colour, corners: [...top, ...pts.map(([a, b, y]) => p3([a, b], y - thick))] },
    ...(seam ? [{ type: 'scoreLines' as const, dir: 'ribs' as const, pitch: seam, width: 0.04, out: 0.02, colour: ROOF_SEAM, faces: [top] }] : []),
  ];
}
export const strut = (p: readonly [a: number, b: number, y: number], q: readonly [a: number, b: number, y: number], w: number, h: number, colour: string): Solid => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, na = (-(q[1] - p[1]) / l) * (w / 2), nb = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([a, b, y]) => [p3([a + na, b + nb], y - h / 2), p3([a - na, b - nb], y - h / 2), p3([a + na, b + nb], y + h / 2), p3([a - na, b - nb], y + h / 2)]) };
};
export const lamp = (W: Front, v: number, y: number): RoofPart[] => nearOnly([
  bar(W, v - 0.04, v + 0.04, y - 0.32, y - 0.22, 0.42, DARK), bar(W, v - 0.09, v + 0.09, y - 0.42, y - 0.12, 0.07, DARK),
  { type: 'crystal', colour: '#d9d8cf', corners: range(3).flatMap((k) => { const r = [0.14, 0.2, 0.12][k]!, h = [-0.18, 0, 0.16][k]!; return range(6).map((i) => W.F.at3(W.s(v) + r * Math.cos((i * Math.PI) / 3), 0.4 + r * Math.sin((i * Math.PI) / 3), y + h)); }) },
]);
