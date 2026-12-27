import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { nearOnly } from './near-only.ts';
import * as house from './newman-centre-plan.ts';
import type { AB, Side } from './newman-centre-plan.ts';
import type { Face } from './stonework.ts';

export type P3 = readonly [a: number, b: number, y: number];
export type Pt = readonly [s: number, y: number];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } => F.solid(box(s0, s1, y0, y1), from, out, colour);
export const disc = (s: number, y: number, r: number, n = 8): Pt[] => range(n).map((i) => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]);
export function outer(path: readonly AB[], d: number): AB[] {
  const n = path.slice(1).map((q, i): AB => { const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  return path.map((p, i) => {
    const u = n[Math.max(0, i - 1)]!, v = n[Math.min(n.length - 1, i)]!, k = 1 + u[0] * v[0] + u[1] * v[1];
    return [p[0] + ((u[0] + v[0]) / k) * d, p[1] + ((u[1] + v[1]) / k) * d];
  });
}
export function joinery(frame: string, glass: string, o: { bar?: number; deep?: number; out?: number } = {}) {
  const windows: StripWindow[] = [], rails: RoofPart[] = [], g = o.bar ?? 0.085, deep = o.deep ?? 0.08;
  return {
    add(F: Face, s0: number, s1: number, y0: number, y1: number, w: { rail?: number; lights?: number; tint?: string } = {}): void {
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(w.lights ? { lights: range(w.lights).map(() => 1) } : {}), ...(w.tint ? { glass: w.tint } : {}) });
      if (w.rail) { const y = y0 + (y1 - y0) * w.rail; rails.push(bar(F, s0 + 0.04, s1 - 0.04, y - 0.035, y + 0.035, deep + 0.015, frame, 0)); }
    },
    parts: (): RoofPart[] => [{ type: 'stripWindows', windows, bar: g, deep, out: o.out ?? 0.025, glass, colour: frame }, ...nearOnly(rails)],
  };
}
export const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});
export function finely(parts: readonly RoofPart[], d = 0.3): RoofPart[] {
  const thin = (p: RoofPart): boolean => {
    if (p.type !== 'crystal') return false;
    const [o, ...rest] = p.corners, far = (q: CrystalPoint, r: CrystalPoint): number => Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]);
    if (!o) return false;
    const a = rest.reduce((m, q) => (far(o, q) > far(o, m) ? q : m), o), b = p.corners.reduce((m, q) => (far(a, q) > far(a, m) ? q : m), a), l = far(a, b) || 1;
    return Math.max(...p.corners.map((q) => { const t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1]) + (q[2] - a[2]) * (b[2] - a[2])) / l; return Math.sqrt(Math.max(0, far(a, q) ** 2 - t * t)); })) < d;
  };
  return [...parts.filter((p) => !thin(p)), ...nearOnly(parts.filter(thin))];
}
export function piecesOn({ ab, side }: Pick<typeof house, 'ab' | 'side'>) {
  const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
  const hull = (colour: string, ...corners: readonly (readonly [a: number, b: number, y: number])[]): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: corners.map(([a, b, y]) => at3(a, b, y)) });
  const prism = (outline: readonly AB[], y0: number, y1: number, colour: string): RoofPart & { type: 'crystal' } => hull(colour, ...outline.flatMap(([a, b]) => [[a, b, y0], [a, b, y1]] as const));
  const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
  const course = (path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart =>
    ({ type: 'wallCourse', path: outer(path, out).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true });
  const block4 = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string, surface?: WallSurface, mortar?: string): RoofPart =>
    ({ type: 'wallCourse', path: ([[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]] as AB[]).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: Math.min(a1 - a0, b1 - b0) / 2 - 0.02, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}) });
  function slates(quads: readonly (readonly (readonly [a: number, b: number, y: number])[])[], pitch: number, colour: string, o: { dir?: 'courses' | 'ribs'; width?: number; out?: number } = {}): RoofPart {
    const up = (q: CrystalPoint[]): CrystalPoint[] => {
      let y = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]!; y += (p[2] - r[2]) * (p[0] + r[0]); });
      return y >= 0 ? q : [...q].reverse();
    };
    const flat = (q: (typeof quads)[number]): (typeof quads)[number][] => {
      if (q.length !== 4) return [q];
      const [o, u, v, w] = q as [P3, P3, P3, P3], d = (p: P3): P3 => [p[0] - o[0], p[1] - o[1], p[2] - o[2]], [x, y, z] = [d(u), d(v), d(w)] as const;
      const n: P3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], over = ((n[0] * z[0] + n[1] * z[1] + n[2] * z[2]) / Math.hypot(...n)) * Math.sign(n[2] || 1);
      return Math.abs(over) < 0.004 ? [q] : over < 0 ? [[o, u, v], [o, v, w]] : [[u, v, w], [u, w, o]];
    };
    return { type: 'scoreLines', faces: quads.flatMap(flat).map((q) => up(q.map(([a, b, y]) => at3(a, b, y)))), dir: o.dir ?? 'courses', pitch, width: o.width ?? 0.022, out: o.out ?? 0.014, colour };
  }
  function pitched(along: 'a' | 'b', c: number, c0: number, c1: number, d0: number, d1: number, yRidge: number, yFoot: number, colour: string, line: string, o: { thick?: number; pitch?: number; yFoot1?: number; ribs?: boolean } = {}): RoofPart[] {
    const t = o.thick ?? 0.24, p = (u: number, d: number, y: number): readonly [number, number, number] => (along === 'a' ? [d, u, y] : [u, d, y]);
    const faces = ([[c0, yFoot], [c1, o.yFoot1 ?? yFoot]] as const).map(([u, y]) => [p(u, d0, y), p(u, d1, y), p(c, d1, yRidge), p(c, d0, yRidge)]);
    return [
      ...faces.map((f): RoofPart => hull(colour, ...f, ...f.map(([a, b, y]) => [a, b, y - t] as const))),
      slates(faces, o.pitch ?? 0.23, line, o.ribs ? { dir: 'ribs', width: 0.05, out: 0.04 } : {}),
      ...nearOnly([hull(line, p(c - 0.09, d0, yRidge - 0.07), p(c + 0.09, d0, yRidge - 0.07), p(c, d0, yRidge + 0.07), p(c - 0.09, d1, yRidge - 0.07), p(c + 0.09, d1, yRidge - 0.07), p(c, d1, yRidge + 0.07))]),
    ];
  }
  const wallAt = (l: AB, r: AB, out = 0): Side => { const S = side(l, r); return out === 0 ? S : { s: S.s, F: forward(S.F, out) }; };
  function fence(path: readonly (readonly [a: number, b: number, y: number])[], h: number, colour: string, o: { pitch?: number; foot?: number; thick?: number; width?: number; posts?: boolean; rail?: number } = {}): RoofPart[] {
    const t = o.thick ?? 0.025, foot = o.foot ?? 0.1, deep = o.rail ?? 0.05;
    return path.slice(1).flatMap((q, i): RoofPart[] => {
      const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, da = (t * (q[1] - p[1])) / l, db = (-t * (q[0] - p[0])) / l;
      const rail = (y: number, d: number): RoofPart => hull(colour, ...[p, q].flatMap(([a, b, v]) => [-1, 1].flatMap((k) => [y, y + d].map((u) => [a + k * da, b + k * db, v + u] as const))));
      const face = (u: typeof p, v: typeof p): CrystalPoint[] => [at3(u[0], u[1], u[2] + foot), at3(v[0], v[1], v[2] + foot), at3(v[0], v[1], v[2] + h), at3(u[0], u[1], u[2] + h)];
      return [
        rail(h - deep, deep), ...nearOnly([rail(foot, deep * 0.8), ...(o.posts === false ? [] : [p, q].map(([a, b, v]) => prism([[a - 0.03, b - 0.03], [a + 0.03, b - 0.03], [a + 0.03, b + 0.03], [a - 0.03, b + 0.03]], v, v + h + 0.04, colour)))]),
        { type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch: o.pitch ?? 0.125, width: o.width ?? 0.02, out: 0.004, colour },
      ];
    });
  }
  return { at3, hull, prism, slab, course, block4, slates, pitched, wallAt, fence };
}
export const { at3, hull, prism, slab, course, block4, slates, pitched, wallAt, fence } = piecesOn(house);
