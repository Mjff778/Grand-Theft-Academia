import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, corner, side, TURN, type AB, type P3 } from './falconer-hall-plan.ts';
import { nearOnly } from './near-only.ts';
import { bar, disc, forward, outer, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export { bar, disc, forward, outer, range, type Pt };

export const BRICK = '#5c4d46', MORTAR = '#766a61', SHADE = '#463b36';
export const STONE = '#b0a797', WORN = '#8e877a', MULLION = '#a29a8a', CONCRETE = '#a8a298', BASE = '#a99d88';
export const SLATE = '#5e5d5a', SLATE_LINE = '#484847', RIDGE = '#55585a', DECK = '#a2a6a4', LEAD = '#7d8284', GRAVEL = '#77736b';
export const COPPER = '#748c81', GUTTER = '#33373a';
export const TIMBER = '#5f4235', TIMBER_DARK = '#4c342b', PLASTER = '#cdc4b2', OAK = '#8d7a5c', DOOR = '#2e2622';
export const SASH = '#dbd4c0', GLASS = '#2a2f35', CURTAIN = '#2d4052', POT = '#b48f6c', IRON = '#26282a', GRILLE = '#cfc7b1', AC = '#c9cbca';
export const PLASTERED = '#8f949a';

const rot = (p: AB): LocalXZ => { const t = (TURN * Math.PI) / 180; return [p[0] * Math.cos(t) + p[1] * Math.sin(t), p[1] * Math.cos(t) - p[0] * Math.sin(t)]; };
export const BRICKWORK = { surface: 'brick', mortar: MORTAR } as const;
interface Course { surface?: WallSurface; mortar?: string; depth?: number; closed?: boolean }
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, o: Course = {}): RoofPart {
  const off = outer(path, out);
  return {
    type: 'wallCourse', path: path.map((p, i): LocalXZ => { const c = corner(...p), d = rot([off[i]![0] - p[0], off[i]![1] - p[1]]); return [c[0] + d[0], c[1] + d[1]]; }),
    y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(o.surface ? { surface: o.surface } : {}), ...(o.mortar ? { mortar: o.mortar } : {}), closed: o.closed ?? true,
  };
}
export const nearBand = (path: readonly AB[], y0: number, y1: number, out: number, colour: string): RoofPart[] => nearOnly(path.slice(1).map((q, i) => { const F = side(path[i]!, q).F, g = path.length > 2 ? out * 0.42 : 0; return bar(F, -g, F.length + g, y0, y1, out, colour); }));
export const brick = (F: Face, s0: number, s1: number, y0: number, y1: number, o: { out?: number; depth?: number; closed?: boolean } = {}): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, o.out ?? 0), F.at(s1, o.out ?? 0)], y: y0, height: y1 - y0, depth: o.depth ?? 0.3, colour: BRICK, ...BRICKWORK, closed: o.closed ?? true });
export const stack = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, g = 0): RoofPart => ({
  type: 'wallCourse', path: ([[a0 - g, b0 - g], [a0 - g, b1 + g], [a1 + g, b1 + g], [a1 + g, b0 - g], [a0 - g, b0 - g]] as AB[]).map(([a, b]) => ab(a, b)),
  y: y0, height: y1 - y0, depth: Math.min(a1 - a0, b1 - b0) / 2 + g - 0.02, colour: BRICK, ...BRICKWORK,
});
export const onPlan = (F: Face, s: number, t: number, y: number): P3 => { const [x, , z] = F.at3(s, t, 0), r = (TURN * Math.PI) / 180; return [x * Math.cos(r) - z * Math.sin(r), x * Math.sin(r) + z * Math.cos(r), y]; };
const span = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);

export type Edge = readonly Pt[];
export function gable(F: Face, c: number, y0: number, left: Edge, right: Edge, o: { thick?: number; cope?: number; out?: number } = {}): RoofPart[] {
  const deep = o.thick ?? 0.36, cope = o.cope ?? 0.15, proud = o.out ?? 0.07, top = Math.max(...left.map((p) => p[1])), h = 0.235, n = Math.ceil((top - y0) / h);
  const reach = (edge: Edge, y: number): number => { let d = 0; edge.slice(1).forEach((p, i) => { const q = edge[i]!; if (y >= Math.min(p[1], q[1]) && y <= Math.max(p[1], q[1]) && p[1] !== q[1]) d = Math.max(d, q[0] + ((p[0] - q[0]) * (y - q[1])) / (p[1] - q[1])); }); return y <= edge[0]![1] ? edge[0]![0] : d; };
  return [
    ...range(n).flatMap((i): RoofPart[] => { const lo = y0 + i * h, hi = Math.min(top, lo + h), l = reach(left, hi - 0.02), r = reach(right, hi - 0.02); return l + r > 0.1 ? [brick(F, c - l, c + r, lo, hi + 0.003, { depth: deep, closed: false })] : []; }),
    ...([[left, -1], [right, 1]] as const).flatMap(([edge, k]) => edge.slice(1).flatMap((p, i): RoofPart[] => {
      const q = edge[i]!, l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (Math.abs(p[0] - q[0]) < 0.02) return [];
      const nd = (p[1] - q[1]) / l, ny = -(p[0] - q[0]) / l, at = (e: Pt, d: number): Pt => [c + k * Math.max(0, e[0] + nd * d), e[1] + ny * d];
      return [F.solid([at(q, 0.03), at(p, 0.03), at(p, -cope), at(q, -cope)], -deep - 0.05, proud, WORN)];
    })),
  ];
}
export const corbel = (F: Face, s: number, k: number, y: number, over = 0.32, h = 0.62): RoofPart => F.solid([[s - k * 0.2, y - h], [s + k * 0.03, y - h], [s + k * over, y - 0.16], [s + k * over, y], [s - k * 0.2, y]], -0.34, 0.05, STONE);

const FACES: (readonly P3[])[] = [];
export const lay = (...f: P3[]): void => { FACES.push(f); };
export const slating = (): RoofPart => slates(FACES, 0.24, SLATE_LINE, { width: 0.022 });
export const ridge = (...ends: readonly (readonly [P3, P3])[]): RoofPart[] => ends.map(([p, q]) => hull(RIDGE, ...[p, q].flatMap(([a, b, y]) => [[a - 0.1, b - 0.1, y - 0.06], [a + 0.1, b + 0.1, y - 0.06], [a - 0.1, b + 0.1, y - 0.06], [a + 0.1, b - 0.1, y - 0.06], [a, b, y + 0.07]] as const)));
export function slope(p: P3, q: P3, r: P3, s: P3, y0: number, rule = true): RoofPart {
  if (rule) lay(p, q, r, s);
  return hull(SLATE, p, q, r, s, ...[p, q, r, s].map(([a, b]): P3 => [a, b, y0]));
}
export function gutter(S: { F: Face; s(at: number): number }, p: number, q: number, out: number, y: number): RoofPart[] {
  const [s0, s1] = span(S.s(p), S.s(q));
  return [bar(S.F, s0, s1, y - 0.15, y + 0.01, out + 0.09, GUTTER, out - 0.04), ...nearOnly([bar(S.F, s0, s1, y - 0.2, y - 0.12, out, GUTTER, 0)])];
}
export function verge(F: Face, peak: Pt, foot: Pt, t0: number, t1: number, colour: string, deep = 0.3): RoofPart[] {
  const l = Math.hypot(foot[0] - peak[0], foot[1] - peak[1]), down = (deep * l) / Math.abs(foot[0] - peak[0]), low = (d: number): Pt[] => [[peak[0], peak[1] - d], [foot[0], foot[1] - d]];
  const slabOf = (d0: number, d1: number, u0: number, u1: number, c: string): RoofPart & { type: 'crystal' } => F.solid([...low(d0), ...low(d1).reverse()], u0, u1, c);
  return [slabOf(0, 0.2, t0, t1, SLATE), slabOf(0.05, down, t1 - 0.12, t1 + 0.02, colour), ...nearOnly([slabOf(0.05, down * 0.42, t1, t1 + 0.06, colour), slabOf(0.2, 0.26, t0, t1 - 0.1, TIMBER_DARK)])];
}

const pots = (places: readonly AB[], y: number, h: number): RoofPart[] => places.flatMap(([a, b]) => { const r = (g: number, n = 8): AB[] => range(n).map((i) => [a + g * Math.cos((2 * Math.PI * (i + 0.5)) / n), b + g * Math.sin((2 * Math.PI * (i + 0.5)) / n)]); return [prism(r(0.15), y - 0.05, y + h, POT), ...nearOnly([prism(r(0.18), y + h - 0.12, y + h - 0.02, POT), prism(r(0.1, 6), y + h - 0.02, y + h + 0.015, '#3a332d')])]; });
export function chimney(a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, o: { pots?: readonly AB[]; pot?: number; cut?: number; plain?: boolean; waist?: number } = {}): RoofPart[] {
  const head = y1 - (o.plain ? 0.35 : 0.95), out: RoofPart[] = [];
  const eight = (g: number, lo: number, hi: number): RoofPart => { const k = o.cut!, [l, r, t, b] = [a0 - g, a1 + g, b0 - g, b1 + g]; return { type: 'wallCourse', path: ([[l, t + k], [l, b - k], [l + k, b], [r - k, b], [r, b - k], [r, t + k], [r - k, t], [l + k, t], [l, t + k]] as AB[]).map(([a, q]) => ab(a, q)), y: lo, height: hi - lo, depth: Math.min(a1 - a0, b1 - b0) / 2 + g - 0.04, colour: BRICK, ...BRICKWORK }; };
  const ring = (g: number, lo: number, hi: number): RoofPart => (o.cut ? eight(g, lo, hi) : stack(a0, b0, a1, b1, lo, hi, g));
  if (o.waist) out.push(stack(a0, b0, a1, b1, y0, o.waist, 0.1), slab(a0 - 0.13, b0 - 0.13, a1 + 0.13, b1 + 0.13, o.waist, o.waist + 0.12, WORN), ring(0, o.waist, head)); else out.push(ring(0, y0, head));
  out.push(...(o.plain ? [ring(0.04, head, y1)] : [ring(0.06, head, head + 0.2), ring(0, head + 0.2, head + 0.52), ring(0.07, head + 0.52, head + 0.68), ring(0.13, head + 0.68, y1)]), slab(a0 - 0.02, b0 - 0.02, a1 + 0.02, b1 + 0.02, y1 - 0.02, y1 + 0.05, WORN));
  return [...out, ...pots(o.pots ?? [], y1, o.pot ?? 0.75)];
}

export interface Win {
  n?: number; gap?: number; post?: string;
  transom?: number; over?: readonly [number, number]; under?: readonly [number, number];
  stone?: 'quoins' | 'ears' | 'lintel' | 'sill' | 'none';
  ac?: number | readonly number[]; low?: boolean; glass?: string; rail?: number;
  thin?: boolean; slight?: boolean;
}
export interface Tone { stone: string; worn: string; post: string; sash: string }
function joinery(tone: Tone) {
  const { stone: STONE, worn: WORN, sash: SASH } = tone;
  const windows: StripWindow[] = [], fine: RoofPart[] = [];
  return {
    tone,
    add(F: Face, s0: number, s1: number, y0: number, y1: number, o: Win = {}): void {
      const n = o.n ?? 1, gap = o.gap ?? 0.15, w = (s1 - s0 - (n - 1) * gap) / n, post = o.post ?? tone.post, f = o.slight ? 0.045 : 0.065, line = (l: number, r: number, lo: number, hi: number, out: number, c = SASH): void => { fine.push(bar(F, l, r, lo, hi, out, c, 0)); };
      const panes = (l: number, r: number, lo: number, hi: number, [cols, rows]: readonly [number, number]): void => {
        for (const k of range(cols - 1)) { const m = l + ((k + 1) * (r - l)) / cols; line(m - 0.014, m + 0.014, lo, hi, 0.085); }
        for (const k of range(rows - 1)) { const y = lo + ((k + 1) * (hi - lo)) / rows; line(l, r, y - 0.014, y + 0.014, 0.085); }
      };
      windows.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, lights: range(n).map(() => 1), ...(o.glass ? { glass: o.glass } : {}) });
      for (const i of range(n)) {
        const l = s0 + i * (w + gap), r = l + w, mid = o.transom ?? y1, half = o.transom ? (o.slight ? 0.02 : 0.06) : 0;
        if (i) line(l - gap, l, y0, y1, 0.15, post);
        for (const [lo, hi] of o.transom ? [[y0, mid - half], [mid + half, y1]] as const : [[y0, y1]] as const) {
          line(l, l + f, lo, hi, 0.11); line(r - f, r, lo, hi, 0.11); line(l, r, lo, lo + f, 0.115); line(l, r, hi - f, hi, 0.115);
        }
        if (o.rail) line(l, r, o.rail - 0.035, o.rail + 0.035, 0.12);
        if (o.over && o.transom) panes(l + f, r - f, mid + half, y1 - f, o.over);
        if (o.under) panes(l + f, r - f, y0 + f, mid - half, o.under);
        if (o.ac === i || (Array.isArray(o.ac) && o.ac.includes(i))) { const m = (l + r) / 2, y = o.low ? y0 + 0.05 : (o.transom ? mid : y1 - 0.55) + 0.08; fine.push(bar(F, m - 0.27, m + 0.27, y, y + 0.42, 0.34, AC, 0.05), ...range(5).map((k) => bar(F, m - 0.23, m + 0.23, y + 0.06 + k * 0.065, y + 0.085 + k * 0.065, 0.35, '#8d9092', 0.32))); }
      }
      if (o.transom) line(s0, s1, o.transom - (o.slight ? 0.03 : 0.06), o.transom + (o.slight ? 0.03 : 0.06), 0.14, post);
      const kind = o.stone ?? 'quoins', head = o.thin ? 0.14 : 0.2;
      if (kind === 'none') return;
      const j = o.thin ? 0.09 : 0.17, e = j + 0.03;
      fine.push(bar(F, s0 - e - 0.04, s1 + e + 0.04, y0 - 0.17, y0 - 0.02, 0.17, WORN), bar(F, s0 - e, s1 + e, y0 - 0.04, y0 + 0.01, 0.13, STONE));
      if (kind === 'sill') return;
      if (kind === 'ears') { fine.push(bar(F, s0 - 0.08, s1 + 0.08, y0, y1 + 0.2, 0.06, STONE, 0), ...[[y0 - 0.02, y0 + 0.17], [y1 - 0.07, y1 + 0.2]].flatMap(([p, q]) => [span(s0 - 0.27, s0), span(s1, s1 + 0.27)].map(([l, r]) => bar(F, l, r, p!, q!, 0.065, STONE)))); return; }
      fine.push(bar(F, s0 - e, s1 + e, y1, y1 + head, 0.075, STONE), bar(F, s0 - e - 0.04, s1 + e + 0.04, y1 + head - 0.03, y1 + head + 0.05, 0.13, WORN), ...[span(s0 - j, s0), span(s1, s1 + j)].map(([l, r]) => bar(F, l, r, y0, y1, 0.07, STONE)));
      if (kind === 'quoins') { const m = Math.max(2, Math.round((y1 - y0) / 0.62)), h = (y1 - y0 + head) / m; for (const i of range(m)) for (const [l, r] of [span(s0 - 0.36, s0 - 0.1), span(s1 + 0.1, s1 + 0.36)]) fine.push(bar(F, l, r, y0 + (i + 0.38) * h, y0 + (i + 0.92) * h, 0.066, STONE)); }
    },
    parts: (): RoofPart[] => [{ type: 'stripWindows', windows, bar: 0.05, deep: 0.09, out: 0.06, glass: GLASS, colour: SASH }, ...nearOnly(fine)],
  };
}
export const SASHES = joinery({ stone: STONE, worn: WORN, post: MULLION, sash: SASH });
export const FRONT = joinery({ stone: '#9a8f7f', worn: '#7b7265', post: '#8e8575', sash: '#c3baa6' });
export const DARK = joinery({ stone: '#9a8f7f', worn: '#7b7265', post: '#39444c', sash: '#46525a' });
export function grille(F: Face, s0: number, s1: number, y0: number, y1: number, colour = GRILLE): RoofPart[] {
  const n = Math.max(3, Math.round((s1 - s0) / 0.115));
  SASHES.add(F, s0, s1, y0, y1, { stone: 'none' });
  return nearOnly([...range(n + 1).map((i) => { const s = s0 + (i * (s1 - s0)) / n; return bar(F, s - 0.013, s + 0.013, y0, y1, 0.17, colour, 0.14); }), ...[y0 + 0.05, y1 - 0.06].map((y) => bar(F, s0, s1, y, y + 0.03, 0.15, colour, 0.12)), bar(F, s0 - 0.05, s1 + 0.05, y1, y1 + 0.24, 0.025, SHADE)]);
}
export const pipe = (F: Face, s: number, y0: number, y1: number, colour = GUTTER): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, y0, y1, 0.15, colour, 0.05), ...range(Math.floor((y1 - y0) / 2.1) + 1).map((i) => bar(F, s - 0.075, s + 0.075, y0 + 0.4 + i * 2.1, y0 + 0.46 + i * 2.1, 0.165, colour)), bar(F, s - 0.12, s + 0.12, y1 - 0.02, y1 + 0.24, 0.22, colour, 0.02)]);

export function timbered(F: Face, outline: readonly Pt[], o: { pitch?: number; out?: number; rails?: readonly number[]; hole?: readonly [s0: number, s1: number, y0: number, y1: number]; stud?: number } = {}): RoofPart[] {
  const s = outline.map((p) => p[0]), y = outline.map((p) => p[1]), s0 = Math.min(...s), s1 = Math.max(...s), y0 = Math.min(...y), out = o.out ?? 0.05, w = o.stud ?? 0.085, n = Math.max(2, Math.round((s1 - s0) / (o.pitch ?? 0.36)));
  const top = (u: number): number => { let m = y0; outline.forEach((p, i) => { const q = outline[(i + 1) % outline.length]!; if (Math.abs(p[0] - q[0]) > 1e-6 && u >= Math.min(p[0], q[0]) - 1e-6 && u <= Math.max(p[0], q[0]) + 1e-6) m = Math.max(m, p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0])); }); return m; };
  const studs = range(n + 1).flatMap((i): RoofPart[] => {
    const m = Math.min(s1 - w + 0.012, Math.max(s0 + w - 0.012, s0 + (i * (s1 - s0)) / n)), hi = Math.min(top(m - w), top(m + w)), h = o.hole, inside = h && m > h[0] - w && m < h[1] + w;
    return (inside ? [[y0, h[2]], [h[3], hi]] as const : [[y0, hi]] as const).filter(([l, u]) => u - l > 0.12).map(([l, u]) => bar(F, m - w, m + w, l, u, out + 0.035, TIMBER, 0));
  });
  return [F.solid(outline, -0.25, out, PLASTER), ...studs, ...(o.rails ?? []).map((v) => { const at = range(41).map((i) => s0 + (i * (s1 - s0)) / 40).filter((u) => top(u) >= v + 0.12); return bar(F, Math.min(...at) - 0.012, Math.max(...at) + 0.012, v - 0.015, v + 0.17, out + 0.05, TIMBER, 0); })];
}
