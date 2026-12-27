import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, gridWall, range, type UV } from './ej-pratt-library-plan.ts';
import { nearOnly } from './near-only.ts';
import { circle, type Face } from './stonework.ts';


export const STONE = '#b9b2a4', TONES: Readonly<Record<string, string>> = { P: '#c3bfb4', L: '#bdb7a9', D: '#b0a99b', K: '#a69f90' }, SEAM = '#cfcabd';
export const PEBBLED = '#a29a89', PEBBLES = ['#c4bca9', '#7d7566', '#8f7f69'], CONCRETE = '#a5a196', SLABS = '#9d998f', PAVING = '#a9a69e';
export const PLASTER = '#cdc4db', FRAME = '#2b2a28', GLASS = '#3b4a4c', IRON = '#2a2c2d', RAIL = '#5d6864', WOOD = '#7a5138';
export const LEAF = ['#4a5a2e', '#3f4f28', '#566634', '#5f6f3c'] as const;

export const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
export const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], y: y0, height: y1 - y0, colour });
export const flat = (outline: readonly UV[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([u, v]) => at(u, v)), y: y0, height: y1 - y0, colour });
export const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });
export function wall(l: UV, r: UV): Face {
  const n = Math.hypot(r[0] - l[0], r[1] - l[1]), du = (r[0] - l[0]) / n, dv = (r[1] - l[1]) / n;
  return gridWall(l, r, [(l[0] + r[0]) / 2 + dv, (l[1] + r[1]) / 2 - du]);
}
export const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
export const pebbles = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): FleckFace => ({ left: F.at(s0, t), right: F.at(s1, t), y0, y1 });

export function bar(p: CrystalPoint, q: CrystalPoint, half: number, colour: string): RoofPart {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
  if (l < 0.02) return hull([p, q].flatMap(([x, y, z]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): CrystalPoint => [x + a! * half, y, z + b! * half])), colour);
  const nx = ((q[2] - p[2]) / l) * half, nz = (-(q[0] - p[0]) / l) * half;
  return hull([p, q].flatMap(([x, y, z]) => [-1, 1].flatMap((k) => [-half, half].map((d): CrystalPoint => [x + nx * k, y + d, z + nz * k]))), colour);
}
export const post = ([x, y, z]: CrystalPoint, h: number, half: number, colour: string): RoofPart => hull(circle([x, z], half * 1.4, 4, Math.PI / 4).flatMap(([u, w]): CrystalPoint[] => [[u, y, w], [u, y + h, w]]), colour);
export function rail(points: readonly CrystalPoint[], h: number, colour: string, o: { lower?: readonly number[]; gap?: number; half?: number } = {}): RoofPart[] {
  const { lower = [], gap = 1.5, half = 0.024 } = o, up = ([x, y, z]: CrystalPoint, d: number): CrystalPoint => [x, y + d, z], fine: RoofPart[] = [], out: RoofPart[] = [];
  points.slice(1).forEach((q, i) => {
    const p = points[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / gap));
    out.push(bar(up(p, h), up(q, h), half, colour));
    for (const y of lower) fine.push(bar(up(p, y), up(q, y), half * 0.7, colour));
    for (const k of range(i ? n : n + 1)) { const f = (i ? k + 1 : k) / n; fine.push(post([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f], h + 0.03, half, colour)); }
  });
  return [...out, ...nearOnly(fine)];
}
export function bush(u: number, v: number, y: number, r: number, h: number, k: number, colour: string = LEAF[k % LEAF.length]!): RoofPart {
  const rim = (grow: number, up: number): CrystalPoint[] => range(7).map((i) => { const q = ((i + chance(k, i + 4) * 0.7) / 7) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return at3(u + Math.cos(q) * g, y + h * up * (0.92 + 0.16 * chance(k, i + 9)), v + Math.sin(q) * g); });
  return hull([...rim(0.75, 0), ...rim(1, 0.45), ...rim(0.55, 0.95)], colour);
}
export function bench(c: UV, f: UV, w: number, y = 0, wood = WOOD): RoofPart[] {
  const p = (a: number, b: number, h: number): CrystalPoint => at3(c[0] - f[1] * a + f[0] * b, y + h, c[1] + f[0] * a + f[1] * b);
  const cube = (a0: number, a1: number, b0: number, b1: number, y0: number, y1: number, colour: string, lean = 0): RoofPart => hull([a0, a1].flatMap((a) => [b0, b1].flatMap((b) => [p(a, b, y0), p(a, b - lean, y1)])), colour);
  return [
    cube(-w / 2, w / 2, -0.2, 0.26, 0.4, 0.45, wood), cube(-w / 2, w / 2, -0.29, -0.25, 0.52, 0.88, wood, 0.08),
    ...nearOnly([-w / 2 + 0.12, 0, w / 2 - 0.12].flatMap((a) => [cube(a - 0.025, a + 0.025, 0.14, 0.2, 0, 0.4, IRON), cube(a - 0.025, a + 0.025, -0.3, -0.23, 0, 0.9, IRON, 0.08), cube(a - 0.025, a + 0.025, -0.24, 0.24, 0.34, 0.4, IRON)])),
    ...nearOnly(range(3).map((i) => cube(-w / 2, w / 2, -0.25 - i * 0.022, -0.235 - i * 0.022, 0.615 + i * 0.1, 0.635 + i * 0.1, '#3a2a20'))),
  ];
}

export const sheet = (p: UV, q: UV, y0: number, y1: number): FleckFace[] => [{ left: at(...p), right: at(...q), y0, y1 }, { left: at(...q), right: at(...p), y0, y1 }];
export const crown = (u: number, v: number, r: number, y0: number, y1: number, n: number, k: number): FleckFace[] => range(n).flatMap((i) => { const q = ((i + chance(k, i) * 0.6) / n) * Math.PI, a = Math.cos(q) * r, b = Math.sin(q) * r; return sheet([u - a, v - b], [u + a, v + b], y0, y1); });
