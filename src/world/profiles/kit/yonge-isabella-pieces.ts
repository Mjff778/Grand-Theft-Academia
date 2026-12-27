import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, GLASS, letters, painted, range, stroke, type Face, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { archOutline } from './stonework.ts';


export function lit(F: Face, s: number, y0: number, w: number, y1: number, rise: number, frame: string, o: { glass?: string; out?: number; bar?: number; rail?: boolean; k?: number } = {}): RoofPart[] {
  const { glass = GLASS, out = 0.06, rail = true, k = 6 } = o, b = o.bar ?? 0.075;
  return [
    { ...F.solid(archOutline(s, y0, w, y1 - rise, rise, k), -0.05, out, frame), glass, bands: [{ from: F.at3(s, out, y0 + b), to: F.at3(s, out, y1 - rise + b * 0.2), width: w - 2 * b }] },
    ...painted(F, [archOutline(s, y1 - rise, w - 2 * b, y1 - rise, rise - b, k).slice(0, k + 1)], glass, out + 0.008), ...(rail ? painted(F, [[[s - w / 2, (y0 + y1) / 2 - 0.035], [s + w / 2, (y0 + y1) / 2 - 0.035], [s + w / 2, (y0 + y1) / 2 + 0.035], [s - w / 2, (y0 + y1) / 2 + 0.035]]], frame, out + 0.012) : []),
  ];
}
export function rowlock(F: Face, s: number, w: number, y: number, rise: number, deep: number, colour: string, o: { n?: number; other?: string; out?: number } = {}): RoofPart[] {
  const n = o.n ?? 9, at = (g: number, t: number): Pt => [s - (w / 2 + g) * Math.cos(t), y + (rise + g) * Math.sin(t)], quad = (i: number): Pt[] => { const t0 = (Math.PI * i) / n + 0.02, t1 = (Math.PI * (i + 1)) / n - 0.02; return [at(0.02, t0), at(0.02, t1), at(deep, t1), at(deep, t0)]; };
  return o.other ? [...painted(F, range(n).filter((i) => i % 2 === 0).map(quad), colour, o.out ?? 0.02), ...painted(F, range(n).filter((i) => i % 2).map(quad), o.other, o.out ?? 0.02)] : painted(F, range(n).map(quad), colour, o.out ?? 0.02);
}
export function hoodedDormer(S: Side, at: number, y0: number, w: number, y1: number, deep: number, o: { case: string; frame: string; roof: string; pane?: number; glass?: string }): RoofPart[] {
  const F = S.F, s = S.s(at), r = w / 2, spring = y1 - r * 0.72, pane = o.pane ?? w * 0.54, top = archOutline(s, y0, w, spring, r * 0.72, 6), hood = archOutline(s, spring - 0.06, w + 0.24, spring, r * 0.72 + 0.12, 6);
  return [
    F.solid(top, -deep, 0, o.case), F.solid(hood, -deep, -0.02, o.roof), ...lit(F, s, y0 + 0.16, pane, y1 - 0.16, pane * 0.42, o.frame, { glass: o.glass, out: 0.04, bar: 0.05 }),
    ...range(6).map((i) => { const q = (g: number, k: number): Pt => [s - (r + g) * Math.cos((k * Math.PI) / 6), spring + (r * 0.72 + g) * Math.sin((k * Math.PI) / 6)]; return F.solid([q(-0.06, i), q(-0.06, i + 1), q(0.12, i + 1), q(0.12, i)], 0, 0.14, o.case); }),
    ...[-1, 1].flatMap((k) => [F.solid([[s + k * (r - 0.02), y0], [s + k * (r + 0.16), y0], [s + k * (r + 0.03), y0 + 0.5], [s + k * (r - 0.02), y0 + 0.5]], -0.15, 0.06, o.case), bar(F, s + k * (r + 0.02) - 0.11, s + k * (r + 0.02) + 0.11, spring - 0.14, spring + 0.02, 0.16, o.case)]), bar(F, s - r - 0.04, s + r + 0.04, y0 - 0.02, y0 + 0.08, 0.1, o.case),
  ];
}
export function gate(F: Face, s0: number, s1: number, y0: number, y1: number, colour: string, out: number, o: { step?: number; width?: number } = {}): RoofPart[] {
  const step = o.step ?? 0.42, w = o.width ?? 0.03, n = Math.round((s1 - s0) / step), d = (s1 - s0) / n, m = Math.max(1, Math.round((y1 - y0) / (d * 2.4))), h = (y1 - y0) / m;
  return painted(F, [...range(n).flatMap((i) => range(m).flatMap((j) => { const p = s0 + i * d, v = y0 + j * h; return [stroke([p, v, p + d, v + h, w, w]), stroke([p, v + h, p + d, v, w, w])]; })), ...range(Math.floor(n / 2) + 1).map((i) => stroke([s0 + i * 2 * d, y0, s0 + i * 2 * d, y1, w, w]))], colour, out);
}
export interface Board { s0: number; s1: number; y0: number; y1: number; out: number; ground: string; edge?: string }
export function board(F: Face, b: Board, lines: readonly { text: string; size: number; y: number; ink: string; c?: number; room?: number; bold?: number }[] = []): RoofPart[] {
  return [
    ...(b.edge ? [bar(F, b.s0 - 0.05, b.s1 + 0.05, b.y0 - 0.05, b.y1 + 0.05, b.out - 0.03, b.edge)] : []), bar(F, b.s0, b.s1, b.y0, b.y1, b.out, b.ground),
    ...lines.flatMap((l) => letters(F, l.c ?? (b.s0 + b.s1) / 2, l.y, l.size, l.text, l.ink, b.out + 0.012, l.room ?? b.s1 - b.s0 - 0.3, l.bold ?? 0.2)),
  ];
}
export const spot = (F: Face, s: number, y: number, r: number, colour: string, out: number, n = 10): RoofPart[] => painted(F, [disc(s, y, r, n)], colour, out);
export const patches = (F: Face, list: readonly (readonly [number, number, number, number])[], colour: string, out: number): RoofPart[] => painted(F, list.map(([a, b, y0, y1]): Pt[] => [[a, y0], [b, y0], [b, y1], [a, y1]]), colour, out);
export const roundSign = (F: Face, s: number, y: number, r: number, t: number, colour: string, edge: string): RoofPart[] => [
  { type: 'crystal', colour: edge, corners: [s - 0.06, s + 0.06].flatMap((u) => disc(t, y, r, 10).map(([q, v]) => F.at3(u, q, v))) }, { type: 'crystal', colour, corners: [s - 0.075, s + 0.075].flatMap((u) => disc(t, y, r - 0.05, 10).map(([q, v]) => F.at3(u, q, v))) }, bar(F, s - 0.02, s + 0.02, y + r - 0.02, y + r + 0.03, t + 0.1, '#2b2c2e'),
];
export function bush(K: Kit, a: number, b: number, r: number, h: number, seed: number, tints: readonly [string, string, string] = ['#36452a', '#475a35', '#57693f'], foot = 0): RoofPart[] {
  const wild = (i: number): number => { const v = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return v - Math.floor(v); };
  return range(4).map((m): RoofPart => {
    const k = m ? 0.62 : 0.9, t = m * 2.1 + seed, da = m ? 0.5 * r * Math.cos(t) : 0, db = m ? 0.4 * r * Math.sin(t) : 0, top = h * (m ? 0.78 + 0.3 * wild(m) : 0.86), ring = (q: number, y: number, n: number, turn: number): P3[] => range(n).map((i) => { const u = turn + (i * 6.283) / n, j = 0.84 + 0.32 * wild(i + m * 7 + q * 30); return [a + da + q * k * r * j * Math.cos(u), b + db + q * k * r * j * Math.sin(u), foot + y * (0.94 + 0.12 * wild(i * 3 + m))]; });
    return K.hull(tints[m % 3]!, ...ring(0.75, 0.02, 6, t), ...ring(1, top * 0.45, 7, t + 0.4), ...ring(0.72, top * 0.85, 6, t + 0.9), ...ring(0.3, top, 3, t));
  });
}
export function flatRoof(K: Kit, [a0, b0, a1, b1]: readonly [number, number, number, number], y: number, colour: string, coping: string, sides = 'nesw', h = 0.25, w = 0.22): RoofPart[] {
  const run: Record<string, readonly [number, number, number, number]> = { n: [a0, b0, a1, b0 + w], s: [a0, b1 - w, a1, b1], w: [a0, b0, a0 + w, b1], e: [a1 - w, b0, a1, b1] };
  return [K.slab(a0, b0, a1, b1, y, y + 0.06, colour), ...[...sides].map((k) => { const [p, q, r, s] = run[k]!; return K.slab(p, q, r, s, y, y + h, coping); })];
}
export const plant = (K: Kit, a: number, b: number, w: number, d: number, y: number, h: number, colour = '#8b8d8a'): RoofPart[] => [K.slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y, y + h, colour), K.slab(a - w * 0.38, b + d / 2 - 0.05, a + w * 0.38, b + d / 2 + 0.03, y + h * 0.2, y + h * 0.8, '#55585a')];
