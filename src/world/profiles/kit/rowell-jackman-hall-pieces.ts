import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, BACK, BAYS, corner, HALF, NORTH, on3, rect, SBAY, SOUTH, wall, type AB } from './rowell-jackman-hall-plan.ts';
import type { Face } from './stonework.ts';

export const BRICK = '#8c7058', MORTAR = '#a8937c', BIGJOINT = '#ab967f', FLECK = '#776150', FLECK2 = '#84654b', STONE = '#b1aca2', COPE = '#bbb4a7', CAP = '#3e4143', JOINT = '#8f8a81';
export const PANEL = '#94908e', PANELJOINT = '#5c5957', SPANDREL = '#64615f', BEIGE = '#8a7f74', FRAME = '#7b736b', MULLION = '#4d504f', LOUVRE = '#5c4a40', IRON = '#3b3432', VENT = '#5a524a';
export const MARBLE = '#a9a9a6', DOOR = '#5f5148', CONCRETE = '#b1aca2', BENCH = '#a19c93', GRAVEL = '#85827a', WHITE = '#d3d4d1', STEEL = '#8e9293', DARK = '#2b2e30', LAMP = '#cfd8c6', LETTER = '#4b463f';
export const GLASSES = ['#b9bab4', '#8a9092', '#c6c5bd', '#626a6d', '#a3a7a5', '#777f82'] as const, STRIPGLASS = '#73848a', DOORGLASS = '#39403f';
export const LEAF = '#4a5a30', LEAF2 = '#55673a', LEAF3 = '#3f4e2a';

export const up = (u: number): number => +(u - 0.4).toFixed(3);
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const even = (s0: number, s1: number, n: number): number[] => range(n + 1).map((i) => s0 + ((s1 - s0) * i) / n);
export const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
export const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, t1: number, colour: string, t0 = -0.05): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
export const board = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, back = -0.1): RoofPart & { type: 'crystal' } =>
  ({ type: 'crystal', colour, corners: [F.at3(s0, out, y0), F.at3(s1, out, y0), F.at3(s1, out, y1), F.at3(s0, out, y1), F.at3((s0 + s1) / 2, back, (y0 + y1) / 2)] });
export const sheet = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, glass: string, frame = FRAME): RoofPart =>
  ({ ...board(F, s0, s1, y0, y1, out, frame, out - 0.3), glass, bands: [{ from: F.at3((s0 + s1) / 2, out, y0 + 0.04), to: F.at3((s0 + s1) / 2, out, y1 - 0.04), width: s1 - s0 - 0.08 }] });
export const lines = (F: Face, s0: number, s1: number, ys: readonly number[], h: number, colour: string, t: number): RoofPart[] => ys.map((y) =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y - h), F.at3(s1, t, y - h), F.at3(s1, t, y + h), F.at3(s0, t, y + h)]], dir: 'courses', pitch: 90, width: h, start: y, colour, out: 0.015 }));
export const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.05): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.015 });
export const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
export const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const outward = (p: AB, q: AB): AB => { const d = [q[0] - p[0], q[1] - p[1]] as const, l = Math.hypot(...d); return [-d[1] / l, d[0] / l]; };
const O = ab(0, 0);
const kept = (p: AB): LocalXZ => {
  if (p[0] === -HALF && p[1] === BACK) {
    const [k, l, m, n] = [corner([SBAY.a1, BACK]), corner([-HALF + 0.1, BACK]), corner([-HALF, NORTH]), corner([-HALF, BAYS[0]![0]])], u = [l[0] - k[0], l[1] - k[1]] as const, v = [n[0] - m[0], n[1] - m[1]] as const;
    const q = ((m[0] - k[0]) * v[1] - (m[1] - k[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
    return [k[0] + u[0] * q, k[1] + u[1] * q];
  }
  if (p[1] !== SOUTH || Math.abs(p[0]) >= HALF) return corner(p);
  const l = corner([-HALF, SOUTH]), r = corner([HALF, SOUTH]), q = (p[0] + HALF) / (2 * HALF);
  return [l[0] + (r[0] - l[0]) * q, l[1] + (r[1] - l[1]) * q];
};
const moved = (p: AB, d: AB): LocalXZ => { const c = kept(p), e = ab(d[0], d[1]); return [c[0] + e[0] - O[0], c[1] + e[1] - O[1]]; };
export function outset(path: readonly AB[], t: number, closed = false): LocalXZ[] {
  const n = path.length, at = (i: number): AB | undefined => (closed ? path[(i + n) % n] : path[i]);
  const pts = path.map((p, i) => { const q = at(i - 1), r = at(i + 1), u = q && outward(q, p), v = r && outward(p, r); return moved(p, [t * ((u?.[0] ?? 0) + (v?.[0] ?? 0)), t * ((u?.[1] ?? 0) + (v?.[1] ?? 0))]); });
  return closed ? [...pts, pts[0]!] : pts;
}
export const clad = (path: readonly AB[], y0: number, y1: number, out: number, colour: string, o: { closed?: boolean; brick?: boolean; deep?: number; ends?: boolean } = {}): RoofPart =>
  ({ type: 'wallCourse', path: outset(path, out, o.closed), y: y0, height: +(y1 - y0).toFixed(3), depth: o.deep ?? out + 0.06, colour, ...(o.brick ? { surface: 'brick' as const, mortar: MORTAR } : {}), ...(o.ends === false ? { closed: false } : {}) });
export const upstand = (path: readonly AB[], y0: number, y1: number, colour: string, closed = false, deep = 0.3): RoofPart[] =>
  (closed ? path : path.slice(0, -1)).map((p, i) => { const q = path[(i + 1) % path.length]!, [na, nb] = outward(p, q); return { type: 'block', outline: [moved(p, [-na * 0.02, -nb * 0.02]), moved(q, [-na * 0.02, -nb * 0.02]), moved(q, [-na * deep, -nb * deep]), moved(p, [-na * deep, -nb * deep])], y: y0, height: +(y1 - y0).toFixed(3), colour }; });
export const coping = (path: readonly AB[], y: number, closed = false, pale = 0.23): RoofPart[] =>
  [...(pale ? [clad(path, y - 0.06 - pale, y - 0.06, 0.05, COPE, { closed })] : []), clad(path, y - 0.06, y + 0.02, 0.06, CAP, { closed, ends: false })];

export interface Front { F: Face; s(g: number): number }
export const northWall = (b: number, a0: number, a1: number): Front => ({ F: wall([a1, b], [a0, b], [(a0 + a1) / 2, b + 3]), s: (a) => a1 - a });
export const southWall = (b: number, a0: number, a1: number): Front => ({ F: wall([a0, b], [a1, b], [(a0 + a1) / 2, b - 3]), s: (a) => a - a0 });
export const westWall = (a: number, b0: number, b1: number): Front => ({ F: wall([a, b0], [a, b1], [a + 3, (b0 + b1) / 2]), s: (b) => b - b0 });
export const eastWall = (a: number, b0: number, b1: number): Front => ({ F: wall([a, b1], [a, b0], [a - 3, (b0 + b1) / 2]), s: (b) => b1 - b });

export const PANES: StripWindow[] = [];
let count = 0;
export const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, lights?: readonly number[], glass?: string): void => {
  count += 1;
  PANES.push({ left: F.at(s0, 0.02), right: F.at(s1, 0.02), y: y0, height: +(y1 - y0).toFixed(3), glass: glass ?? GLASSES[(count * 7 + (count >> 2)) % GLASSES.length]!, ...(lights ? { lights } : {}) });
};
export function strip(W: Front, g: number, H: number, w: number, low: boolean): RoofPart[] {
  const { F } = W, s = W.s(g), a = s - w / 2, b = s + w / 2, y = up(H), wide = w > 1.5, lights = wide ? [1, 1] : undefined;
  const [open, foot, base] = low ? [1.15, 1.6, 2.98] : [1.13, 1.72, 2.79], sill = 4.35, joint = low ? 2.1 : 2.27, bars = (d: number): RoofPart => bar(F, a, b, y - d - 0.03, y - d + 0.03, 0.12, FRAME, 0.02);
  pane(F, a, b, y - foot, y, lights); pane(F, a, b, y - sill, y - base, lights);
  return [
    board(F, a, b, y - (low ? 2.63 : base) - 0.02, y - foot + 0.02, 0.07, SPANDREL), ...(low ? [board(F, a, b, y - base - 0.02, y - 2.63, 0.075, BEIGE)] : []),
    ...nearOnly([
      bars(open), bars(joint), bars(low ? 3.8 : 3.72), bar(F, a - 0.03, b + 0.03, y - sill - 0.05, y - sill + 0.02, 0.12, CAP),
      ...(wide ? [bar(F, s - 0.05, s + 0.05, y - base, y - foot, 0.11, FRAME, 0.02)] : []),
      ...[y - foot + 0.18, ...(low ? [] : [y - sill + 0.2])].map((v) => bar(F, a + 0.06, b - 0.06, v, v + 0.03, 0.1, IRON, 0.06)),
    ]),
    ...(low ? balcony(F, s, w, y - sill - 0.18) : []),
  ];
}
function balcony(F: Face, s: number, w: number, y0: number): RoofPart[] {
  const h = 0.72, out = 0.34, l = s - w / 2 - 0.2, r = s + w / 2 + 0.2, at = (u: number, t: number, y: number): CrystalPoint => F.at3(u, t, y);
  return nearOnly([
    ...even(y0, y0 + h, 3).flatMap((y, i) => [bar(F, l, r, y - 0.02, y + 0.02, out, IRON, out - 0.04), ...(i % 3 ? [] : [l, r].map((u) => bar(F, u - 0.02, u + 0.02, y - 0.02, y + 0.02, out, IRON, 0)))]),
    ...[l, r].flatMap((u, i) => [bar(F, u - 0.02, u + 0.02, y0, y0 + h, out + 0.02, IRON, out - 0.03), ...[0.12, 0.36, 0.62].map((v) => bar(F, u - (i ? -0.01 : 0.11), u + (i ? 0.11 : -0.01), y0 + v - 0.05, y0 + v + 0.05, out - 0.02, IRON, out - 0.16))]),
    ...[-0.05, 0.05].map((d) => pipe(at(s + d, out + 0.02, y0 - 0.2), at(s + d, out + 0.02, y0 + h + 0.02), 0.014, STEEL, 4)),
  ]);
}
export function small(W: Front, g: number, y1: number, w: number, h = 1.45): RoofPart[] {
  const { F } = W, s = W.s(g), y = up(y1);
  pane(F, s - w / 2, s + w / 2, y - h, y, w > 1.5 ? [1, 1] : undefined);
  return nearOnly([bar(F, s - w / 2, s + w / 2, y - 1.03, y - 0.97, 0.12, FRAME, 0.02)]);
}
export const vents = (W: Front, at: readonly (readonly [g: number, u: number])[], size = 0.15): RoofPart[] =>
  nearOnly(at.map(([g, u]) => board(W.F, W.s(g) - size / 2, W.s(g) + size / 2, up(u) - size / 2, up(u) + size / 2, 0.05, VENT)));
export const spot = (F: Face, s: number, t: number): LocalXZ => { const [x, , z] = F.at3(s, t, 0); return [x, z]; };
export { ab, on3 };
