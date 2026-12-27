import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WindowAt } from '../../appearance/street-profile.ts';
import { disc, forward, letters, painted, range, ringStones, roundWindow, stroke, type Face, type Pt } from './baldwin-north-pieces.ts';
import { GLYPHS } from './lettering.ts';
import { archOutline, face } from './stonework.ts';

export { archOutline, disc, face, forward, letters, painted, range, ringStones, roundWindow, stroke, type Face, type Pt };

export type Box = readonly [s0: number, s1: number, y0: number, y1: number];
type Surface = 'brick' | 'painted-brick' | 'rough-stone' | 'stone' | 'panel' | 'siding' | 'stucco';
export function coat(f: Face, [s0, s1, y0, y1]: Box, holes: readonly Box[], colour: string, mortar: string, surface: Surface = 'brick', out = 0.07): RoofPart[] {
  const edges = [...new Set([s0, s1, ...holes.flatMap(([a, b]) => [a, b])])].filter((s) => s >= s0 && s <= s1).sort((p, q) => p - q);
  return edges.slice(1).flatMap((b, i) => {
    const a = edges[i]!, mid = (a + b) / 2, cuts = holes.filter((h) => h[0] < mid && h[1] > mid).sort((p, q) => p[2] - q[2]);
    const ys = [y0, ...cuts.flatMap((h) => [h[2], h[3]]), y1];
    return range(ys.length / 2).map((k): [number, number] => [ys[2 * k]!, ys[2 * k + 1]!]).filter(([p, q]) => q - p > 0.02)
      .map(([p, q]): RoofPart => ({ type: 'wallCourse', path: [f.at(a, out), f.at(b, out)], y: +p.toFixed(2), height: +(q - p).toFixed(2), depth: out + 0.02, surface, mortar, colour }));
  });
}
export function bent(F: Face, knots: readonly (readonly [s: number, out: number])[]): Face {
  const dev = (s: number): number => { const i = Math.max(1, knots.findIndex(([k], j) => j > 0 && (s <= k || j === knots.length - 1))), [a, p] = knots[i - 1]!, [b, q] = knots[i]!; return p + ((q - p) * Math.min(1, Math.max(0, s - a) / (b - a))); };
  const at = (s: number, t: number): LocalXZ => F.at(s, t + dev(s)), at3 = (s: number, t: number, y: number) => F.at3(s, t + dev(s), y);
  const rect = (s0: number, s1: number, t0: number, t1: number): LocalXZ[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
  return {
    ...F, at, at3, rect, slab: (s0, s1, t0, t1, y, height, colour) => ({ type: 'block', outline: rect(s0, s1, t0, t1), y: +y.toFixed(2), height: +height.toFixed(2), colour }),
    solid: (pts, t0, t1, colour) => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => at3(s, t, y))) }),
  };
}
export type Light = readonly [at: number, width: number, y0: number, y1: number];
export const hole = ([at, width, y0, y1]: Light): Box => [at - width / 2 - 0.05, at + width / 2 + 0.05, y0 - 0.05, y1 + 0.05];
export const win = (foot: number, [at, width, y0, y1]: Light, extra: Partial<WindowAt> = {}): WindowAt => ({ at, width, height: +(y1 - y0).toFixed(2), sill: +(y0 - foot).toFixed(2), ...extra });
export const panes = (f: Face, list: readonly Light[], frame: string, glass: string, lights: readonly number[] = [1], out = 0.05): RoofPart =>
  ({ type: 'stripWindows', colour: frame, glass, windows: list.map(([at, width, y0, y1]) => ({ left: f.at(at - width / 2, out), right: f.at(at + width / 2, out), y: +y0.toFixed(2), height: +(y1 - y0).toFixed(2), lights })) });

export const line = (f: Face, pts: readonly Pt[], width: number, colour: string, out = 0.08): RoofPart[] => painted(f, pts.slice(1).map((q, i) => stroke([...pts[i]!, ...q, width, width] as [number, number, number, number, number, number], width * 0.2)), colour, out);
const DIGITS: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>> = {
  1: [[0.12, 0.8, 0.32, 1], [0.32, 1, 0.32, 0]],
  2: [[0, 0.82, 0.2, 1], [0.2, 1, 0.55, 0.9], [0.55, 0.9, 0.55, 0.6], [0.55, 0.6, 0, 0], [0, 0, 0.6, 0]],
  3: [[0, 0.9, 0.3, 1], [0.3, 1, 0.55, 0.8], [0.55, 0.8, 0.28, 0.54], [0.28, 0.54, 0.58, 0.28], [0.58, 0.28, 0.3, 0], [0.3, 0, 0, 0.1]],
  5: [[0.55, 1, 0.08, 1], [0.08, 1, 0.03, 0.56], [0.03, 0.56, 0.58, 0.45], [0.58, 0.45, 0.58, 0.2], [0.58, 0.2, 0.35, 0], [0.35, 0, 0, 0.08]],
  6: [[0.5, 1, 0.15, 0.7], [0.15, 0.7, 0.02, 0.3], [0.02, 0.3, 0.3, 0], [0.3, 0, 0.58, 0.28], [0.58, 0.28, 0.3, 0.55], [0.3, 0.55, 0.05, 0.4]],
  7: [[0, 1, 0.6, 1], [0.6, 1, 0.22, 0]],
  9: [[0.1, 0, 0.45, 0.3], [0.45, 0.3, 0.58, 0.7], [0.58, 0.7, 0.3, 1], [0.3, 1, 0.02, 0.72], [0.02, 0.72, 0.3, 0.45], [0.3, 0.45, 0.55, 0.6]],
};
export const numerals = (f: Face, s: number, y: number, size: number, text: string, colour: string, out = 0.1): RoofPart[] =>
  painted(f, [...text].flatMap((c, i) => (DIGITS[c] ?? []).map(([u0, v0, u1, v1]) => stroke([s + (i * 0.85 + u0) * size, y + v0 * size, s + (i * 0.85 + u1) * size, y + v1 * size, size * 0.17, size * 0.17]))), colour, out);

const SPRAY = 'SKOZERANUSTOKEZ';
export function tag(f: Face, s: number, y: number, n: number, size: number, fill: string, ink = '', turn = 0, out = 0.1, bold = 0.16): RoofPart[] {
  const marks = range(n).flatMap((k) => {
    const g = GLYPHS[SPRAY[(turn + k * 4) % SPRAY.length]!]!, lean = (((turn + k * 3) % 5) - 1.5) * 0.09, up = k % 2 ? 0.1 : 0;
    const at = (u: number, v: number): [number, number] => [s + (k * 0.82 + (u / g.w) * 0.6 + v * lean) * size, y + (v + up + (u - 0.3) * 0.12) * size];
    return g.strokes.map(([u0, v0, u1, v1]) => [...at(u0, v0), ...at(u1, v1), bold * size, bold * size * 1.15] as [number, number, number, number, number, number]);
  });
  return [...(ink ? painted(f, marks.map((m) => stroke(m, size * 0.09)), ink, out) : []), ...painted(f, marks.map((m) => stroke(m, size * 0.02)), fill, out + 0.01)];
}
export const climb = (f: Face, s: number, y: number, n: number, size: number, fill: string, turn = 0, out = 0.1): RoofPart[] => range(n).flatMap((k) => tag(f, s + (k % 2) * size * 0.2, y + k * size * 1.12, 1, size, fill, '', turn + k * 5, out, 0.11));
export function stave(f: Face, s: number, y: number, length: number, gap: number, wave: number, colour: string, notes: readonly number[], out = 0.09): RoofPart[] {
  const n = Math.max(3, Math.round(length / 0.45)), at = (k: number): Pt => [s + (length * k) / n, y + wave * Math.sin((k / n) * Math.PI * 1.6)];
  return [
    ...range(5).flatMap((j) => line(f, range(n + 1).map((k): Pt => { const [p, q] = at(k); return [p, q + j * gap]; }), 0.022, colour, out)),
    ...notes.flatMap((u, i) => { const p = s + u * length, q = y + wave * Math.sin(u * Math.PI * 1.6) + (i % 3) * gap; return [...painted(f, [disc(p, q, gap * 0.75, 6)], colour, out), ...line(f, [[p + gap * 0.6, q], [p + gap * 0.6, q + gap * 4], [p + gap * 1.7, q + gap * 3.2]], 0.03, colour, out)]; }),
  ];
}

export function hung(f: Face, s: number, [t0, t1]: readonly [number, number], [y0, y1]: readonly [number, number], thick: number, edge: string): { box: RoofPart[]; left: Face; right: Face; width: number } {
  const h = thick / 2, mid: LocalXZ = f.at(s, (t0 + t1) / 2);
  return {
    box: [f.slab(s - h, s + h, t0, t1, y0, y1 - y0, edge), ...(t0 > 0.05 ? [f.slab(s - 0.03, s + 0.03, 0, t0, y1 - 0.35, 0.06, '#3a3a3a'), f.slab(s - 0.03, s + 0.03, 0, t0, y0 + 0.3, 0.06, '#3a3a3a')] : [])],
    left: face(f.at(s - h, t0), f.at(s - h, t1), mid), right: face(f.at(s + h, t1), f.at(s + h, t0), mid), width: t1 - t0,
  };
}
export const patch = (f: Face, boxes: readonly Box[], colour: string, out = 0.03): RoofPart[] => painted(f, boxes.map(([a, b, y0, y1]): Pt[] => [[a, y0], [b, y0], [b, y1], [a, y1]]), colour, out);
