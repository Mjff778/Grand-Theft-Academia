import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, gridWall, range, type AB } from './edward-johnson-building-plan.ts';
import { GLYPHS, type Stroke } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { circle, face, type Face } from './stonework.ts';


export const BRICK = '#855d48', MORTAR = '#a3968a', CONCRETE = '#9a9186', COLUMN = '#a59b8d', TRIM = '#b9ad9e', PALE = '#bfc3be', WALLS = '#bfbdb2', STEP = '#93897e', SLOT = '#45403b';
export const ALU = '#b4b3ae', PANEL = '#292a2f', GLASS = '#3c474d', GALVANISED = '#a2a6a4', LINING = '#a89fae', BRONZE = '#857c70', IRON = '#26282b', RED = '#a04552', NAVY = '#2b3560', COPING = '#d6d5cf';
export const FELT = '#646b60', GRAVEL = '#7b7b70', SHEET = '#bcc5c2';
export const SOIL = '#4d4335', LEAF = ['#4a5a2e', '#3f4f28', '#566634', '#6b7a3c'] as const;

export const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
export const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y: y0, height: +(y1 - y0).toFixed(3), colour });
export const flat = (outline: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => at(a, b)), y: y0, height: +(y1 - y0).toFixed(3), colour });
export const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });
export const alongB = (section: readonly (readonly [number, number])[], b0: number, b1: number, colour: string): RoofPart => hull([b0, b1].flatMap((b) => section.map(([a, y]) => at3(a, y, b))), colour);
export const alongA = (section: readonly (readonly [number, number])[], a0: number, a1: number, colour: string): RoofPart => hull([a0, a1].flatMap((a) => section.map(([b, y]) => at3(a, y, b))), colour);

const behind = (l: AB, r: AB): AB => { const n = Math.hypot(r[0] - l[0], r[1] - l[1]); return [(l[0] + r[0]) / 2 + (r[1] - l[1]) / n, (l[1] + r[1]) / 2 - (r[0] - l[0]) / n]; };
export const wall = (l: AB, r: AB): Face => gridWall(l, r, behind(l, r));
export const line = (l: AB, r: AB): Face => face(at(...l), at(...r), at(...behind(l, r)));
export const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];

export function bar(p: CrystalPoint, q: CrystalPoint, half: number, colour: string): RoofPart {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
  if (l < 0.02) return hull([p, q].flatMap(([x, y, z]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): CrystalPoint => [x + a! * half, y, z + b! * half])), colour);
  const nx = ((q[2] - p[2]) / l) * half, nz = (-(q[0] - p[0]) / l) * half;
  return hull([p, q].flatMap(([x, y, z]) => [-1, 1].flatMap((k) => [-half, half].map((d): CrystalPoint => [x + nx * k, y + d, z + nz * k]))), colour);
}
export const post = ([x, y, z]: CrystalPoint, h: number, half: number, colour: string): RoofPart => hull(circle([x, z], half * 1.4, 4, Math.PI / 4).flatMap(([u, w]): CrystalPoint[] => [[u, y, w], [u, y + h, w]]), colour);
export const lift = ([x, y, z]: CrystalPoint, d: number): CrystalPoint => [x, y + d, z];
export const turned = ([x, y, z]: CrystalPoint, rings: readonly (readonly [h: number, r: number])[], n: number, colour: string): RoofPart => hull(rings.flatMap(([h, r]) => circle([x, z], r, n).map(([u, w]): CrystalPoint => [u, y + h, w])), colour);

export function rail(points: readonly CrystalPoint[], h: number, colour: string, o: { lower?: readonly number[]; gap?: number; half?: number; thin?: number } = {}): RoofPart[] {
  const { lower = [], gap = 1.5, half = 0.024, thin = half * 0.7 } = o, fine: RoofPart[] = [], out: RoofPart[] = [];
  points.slice(1).forEach((q, i) => {
    const p = points[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / gap));
    out.push(bar(lift(p, h), lift(q, h), half, colour));
    for (const y of lower) fine.push(bar(lift(p, y), lift(q, y), thin, colour));
    for (const k of range(i ? n : n + 1)) { const f = (i ? k + 1 : k) / n; fine.push(post([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f], h, half, colour)); }
  });
  return [...out, ...nearOnly(fine)];
}

export function strokes(F: Face, s0: number, s1: number, y: number, h: number, width: number, marks: readonly Stroke[], colour: string, t0: number, t1: number, bold: number): RoofPart[] {
  const k = (s1 - s0) / width, w = (bold * h) / 2;
  return marks.map(([u0, v0, u1, v1]) => {
    const x0 = s0 + u0 * k, y0 = y + v0 * h, x1 = s0 + u1 * k, y1 = y + v1 * h, l = Math.hypot(x1 - x0, y1 - y0), dx = ((x1 - x0) / l) * w, dy = ((y1 - y0) / l) * w;
    return F.solid([[x0 - dy - dx * 0.6, y0 + dx - dy * 0.6], [x1 - dy + dx * 0.6, y1 + dx + dy * 0.6], [x1 + dy + dx * 0.6, y1 - dx + dy * 0.6], [x0 + dy - dx * 0.6, y0 - dx - dy * 0.6]], t0, t1, colour);
  });
}
const EIGHT: { w: number; strokes: readonly Stroke[] } = { w: 0.65, strokes: [[0.1, 0.52, 0.55, 0.52], [0.1, 0.52, 0.05, 0.8], [0.05, 0.8, 0.2, 1], [0.2, 1, 0.45, 1], [0.45, 1, 0.6, 0.8], [0.6, 0.8, 0.55, 0.52], [0.1, 0.52, 0, 0.25], [0, 0.25, 0.18, 0], [0.18, 0, 0.47, 0], [0.47, 0, 0.65, 0.25], [0.65, 0.25, 0.55, 0.52]] };
export function letters(F: Face, s0: number, s1: number, y: number, h: number, text: string, colour: string, t0: number, t1: number, bold = 0.17, serif = 0): RoofPart[] {
  const marks: Stroke[] = []; let u = 0;
  for (const c of text) { const g = c === '8' ? EIGHT : GLYPHS[c]; if (!g) { u += 0.45; continue; } marks.push(...g.strokes.flatMap(([a, b, d, e]): Stroke[] => [[a + u, b, d + u, e], ...(serif && Math.abs(e - b) > 0.6 && Math.abs(d - a) < 0.45 ? [[a, b], [d, e]].filter(([, v]) => v === 0 || v === 1).map(([x, v]): Stroke => [x! + u - serif, v! === 0 ? 0.03 : 0.97, x! + u + serif, v! === 0 ? 0.03 : 0.97]) : [])])); u += g.w + 0.22; }
  return strokes(F, s0, s1, y, h, u - 0.22, marks, colour, t0, t1, bold);
}

export function bush(a: number, b: number, y: number, r: number, h: number, k: number, colour: string = LEAF[k % LEAF.length]!): RoofPart {
  const rim = (grow: number, up: number): CrystalPoint[] => range(7).map((i) => { const q = ((i + chance(k, i + 4) * 0.7) / 7) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return at3(a + Math.cos(q) * g, y + h * up * (0.92 + 0.16 * chance(k, i + 9)), b + Math.sin(q) * g); });
  return hull([...rim(0.75, 0), ...rim(1, 0.45), ...rim(0.55, 0.95)], colour);
}
export function shrub(a: number, b: number, y: number, r: number, h: number, k: number, leaves: readonly string[], size = 0.13): RoofPart[] {
  const tufts = range(Math.round(12 + 50 * r * (r + h))).map((i): RoofPart => {
    const q = chance(k * 7 + i, 1) * Math.PI * 2, v = chance(k * 5 + i, 2), g = r * Math.sqrt(Math.max(0.03, 1 - Math.max(0, (v - 0.35) / 0.68) ** 2)) * (0.86 + 0.2 * chance(k + i, 3)), ca = Math.cos(q), sb = Math.sin(q), l = size * (0.7 + 0.6 * r) * (0.65 + 0.8 * chance(k * 3 + i, 4));
    const c = [a + g * ca, y + h * (0.06 + 0.96 * v), b + g * sb] as const, turn = chance(k + i, 5) * 3;
    return hull([...range(4).map((j) => { const u = turn + (j * Math.PI) / 2; return at3(c[0] - sb * l * Math.cos(u), c[1] + l * Math.sin(u) * 0.8, c[2] + ca * l * Math.cos(u)); }), at3(c[0] + ca * l * 0.6, c[1] + l * 0.4, c[2] + sb * l * 0.6), at3(c[0] - ca * l * 0.8, c[1] - l * 0.3, c[2] - sb * l * 0.8)], leaves[Math.floor(chance(k + i, 6) * leaves.length)]!);
  });
  const core = [(leaves[0] ?? '#3f4f28')].map((c) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('')}`)[0]!;
  return [bush(a, b, y, r * 0.8, h * 0.82, k, core), ...nearOnly(tufts)];
}
export const foliage = (faces: FleckFace[], density: number, size: number, colours: string[]): RoofPart => ({ type: 'flecks', faces, density, size, colours, out: 0.006 });
export const sheet = (p: AB, q: AB, y0: number, y1: number): FleckFace[] => [{ left: at(...p), right: at(...q), y0, y1 }, { left: at(...q), right: at(...p), y0, y1 }];
export const crown = (a: number, b: number, r: number, y0: number, y1: number, n: number, k: number): FleckFace[] => range(n).flatMap((i) => { const q = ((i + chance(k, i) * 0.6) / n) * Math.PI, u = Math.cos(q) * r, v = Math.sin(q) * r; return sheet([a - u, b - v], [a + u, b + v], y0, y1); });
