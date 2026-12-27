import type { RoofPart } from '../../appearance/profile.ts';
import { frontAt, turned, type Slopes } from './baldwin-north-gables.ts';
import { nearOnly, painted, range, stroke, type Face, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';

export const GALVANIZED = '#8e9290', LAWN_WIRE = '#5f6a60';

export function halfGable(K: Kit, k: 1 | -1, G: { a: number; half: number; y: number; foot: number }, b: number, y0: number, edge: number, main: Slopes, o: { tiles: string; line: string; board: string; deep: number; over?: number; behind?: number }): RoofPart[] {
  const m = (G.y - G.foot) / G.half, over = o.over ?? 0.4, X = (d: number): number => G.a + k * d, meet = (y: number): number => frontAt(main, Math.min(y, main.ridge[1] - 0.02)) - 0.15, under = (d: number): number => Math.max(y0 + 0.01, G.y - 0.1 - m * d);
  const slope: P3[] = [[X(G.half), b + over, G.foot], [X(0), b + over, G.y], [X(0), meet(G.y), G.y], [X(G.half), Math.min(b, meet(G.foot)), G.foot]], v = b + over + 0.04;
  return [
    ...K.slope(slope, o.tiles, o.line, 0.12), K.hull(K.brick, ...[b - (o.behind ?? 0.02), b - 0.2].flatMap((t): P3[] => [[X(0), t, y0], [X(edge), t, y0], [X(edge), t, under(edge)], [X(0), t, G.y - 0.1]])),
    ...K.rows(k > 0 ? [G.a, b] : [X(edge), b], k > 0 ? [X(edge), b] : [G.a, b], y0, G.y - 0.35, Math.round((G.y - 0.35 - y0) / 0.24), (y) => { const h = Math.max(0, Math.min(edge, (G.y - 0.14 - y) / m)); return [Math.min(X(0), X(h)), Math.max(X(0), X(h))]; }),
    K.hull(o.board, ...[v, v - 0.06].flatMap((t): P3[] => [[X(G.half + 0.02), t, G.foot - 0.02], [X(0), t, G.y + 0.01], [X(G.half + 0.02), t, G.foot - o.deep], [X(0), t, G.y - o.deep * 1.1]])),
  ];
}
export const porchPost = (K: Kit, a: number, b: number, y0: number, waist: number, y1: number, colour: string, r = 0.065): RoofPart[] => {
  const h = y1 - waist - 0.3, y = waist + 0.02;
  return [K.slab(a - r, b - r, a + r, b + r, y0, waist, colour), K.slab(a - r * 0.62, b - r * 0.62, a + r * 0.62, b + r * 0.62, waist, y1 - 0.26, colour), K.slab(a - r, b - r, a + r, b + r, y1 - 0.3, y1, colour),
    ...nearOnly(turned(K, a, b, [[y, r * 0.8], [y + 0.07, r * 1.15], [y + 0.14, r * 0.7], [y + 0.26, r * 1.0], [y + h * 0.72, r * 0.68], [y + h * 0.8, r * 1.1], [y + h * 0.88, r * 0.7], [y + h * 0.97, r * 1.15]], colour, 6))];
};
export function frieze(S: Side, p: number, q: number, y0: number, y1: number, colour: string, o: { pitch?: number; bracket?: number; out?: number } = {}): RoofPart[] {
  const F = S.F, s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), t = o.out ?? 0.02, n = Math.max(2, Math.round((s1 - s0) / (o.pitch ?? 0.1))), r = o.bracket ?? 0.22, box = (a: number, b: number, c: number, d: number, u = t): RoofPart => F.solid([[a, c], [b, c], [b, d], [a, d]], -u, u, colour);
  return [
    box(s0, s1, y1 - 0.05, y1), box(s0, s1, y0, y0 + 0.05),
    ...nearOnly([...range(n - 1).map((i) => { const s = s0 + ((i + 1) * (s1 - s0)) / n; return box(s - 0.014, s + 0.014, y0 + 0.04, y1 - 0.04, 0.012); }), ...([[s0, 1], [s1, -1]] as const).flatMap(([s, k]) => [
      F.solid([[s, y0], [s + k * r, y0], [s + k * r * 0.72, y0 - r * 0.3], [s, y0 - r * 0.45]], -t, t, colour), F.solid([[s, y0 - r * 0.4], [s + k * r * 0.45, y0 - r * 0.36], [s + k * r * 0.16, y0 - r * 0.75], [s, y0 - r]], -t, t, colour)])]),
  ];
}
export const wireFence = (K: Kit, path: readonly AB[], h: number, colour = GALVANIZED): RoofPart[] => [
  ...K.fence(path.map(([a, b]) => [a, b, 0.02] as const), h, colour, { pitch: 0.11, width: 0.009, thick: 0.035 }),
  { type: 'scoreLines', dir: 'courses', pitch: 0.11, width: 0.009, out: 0.006, colour, faces: path.slice(1).flatMap((q, i) => { const p = path[i]!, f = [K.at3(p[0], p[1], 0.06), K.at3(q[0], q[1], 0.06), K.at3(q[0], q[1], h - 0.03), K.at3(p[0], p[1], h - 0.03)]; return [f, [...f].reverse()]; }) },
];
export const dustbin = (K: Kit, a: number, b: number, colour = '#26364a'): RoofPart[] => {
  const at = (w: number, d0: number, d1: number, y: number): P3[] => [[a - w, b - d0, y], [a + w, b - d0, y], [a + w, b + d1, y], [a - w, b + d1, y]];
  return nearOnly([K.hull(colour, ...at(0.22, 0.24, 0.2, 0.04), ...at(0.28, 0.3, 0.32, 0.94)), K.hull(colour, ...at(0.3, 0.34, 0.36, 0.95), ...at(0.29, 0.33, 0.33, 1.02), ...at(0.2, 0.24, 0.1, 1.07)), ...[-0.24, 0.24].map((d) => K.slab(a + d - 0.03, b - 0.34, a + d + 0.03, b - 0.12, 0, 0.2, '#1a1b1c'))]);
};
export const coat = (K: Kit, l: AB, r: AB, y0: number, y1: number, colour: string, mortar: string, kind: 'painted-brick' | 'brick' | 'siding' | 'rough-stone' = 'painted-brick', out = 0.03): RoofPart => K.course([l, r], y0, y1, out, colour, kind, mortar, { closed: true });
const DIGITS: Record<string, { w: number; at: readonly Pt[] }> = {
  0: { w: 0.5, at: [[0.25, 0], [0.02, 0.25], [0.02, 0.75], [0.25, 1], [0.48, 0.75], [0.48, 0.25], [0.25, 0]] },
  1: { w: 0.24, at: [[0, 0.8], [0.18, 1], [0.18, 0]] },
  2: { w: 0.56, at: [[0, 0.8], [0.2, 1], [0.5, 0.9], [0.52, 0.65], [0, 0], [0.56, 0]] },
  3: { w: 0.55, at: [[0, 0.92], [0.3, 1], [0.52, 0.8], [0.22, 0.53], [0.55, 0.28], [0.32, 0], [0, 0.08]] },
  5: { w: 0.55, at: [[0.52, 1], [0.06, 1], [0.03, 0.56], [0.36, 0.62], [0.55, 0.36], [0.36, 0.02], [0, 0.08]] },
  4: { w: 0.58, at: [[0.4, 0], [0.4, 1], [0, 0.3], [0.58, 0.3]] },
  6: { w: 0.55, at: [[0.5, 0.95], [0.2, 0.75], [0.03, 0.35], [0.26, 0], [0.53, 0.3], [0.28, 0.56], [0.06, 0.36]] },
  7: { w: 0.52, at: [[0, 1], [0.52, 1], [0.16, 0]] },
  8: { w: 0.54, at: [[0.27, 0.54], [0.04, 0.78], [0.27, 1], [0.5, 0.78], [0.27, 0.54], [0.02, 0.26], [0.27, 0], [0.52, 0.26], [0.27, 0.54]] },
  9: { w: 0.55, at: [[0.53, 0.66], [0.27, 0.44], [0.02, 0.68], [0.24, 1], [0.53, 0.8], [0.5, 0.35], [0.24, 0]] },
};
export function houseNumber(F: Face, c: number, y: number, size: number, text: string, colour: string, out: number, bold = 0.15): RoofPart[] {
  const wide = [...text].reduce((n, d) => n + DIGITS[d]!.w + 0.22, -0.22) * size, w = bold * size, shapes: Pt[][] = [];
  let u = c - wide / 2;
  for (const d of text) { const { w: own, at } = DIGITS[d]!; at.slice(1).forEach(([x, h], i) => { const p = at[i]!; shapes.push(stroke([u + p[0] * size, y + p[1] * size, u + x * size, y + h * size, w, w], 0)); }); u += (own + 0.22) * size; }
  return nearOnly(painted(F, shapes, colour, out));
}
