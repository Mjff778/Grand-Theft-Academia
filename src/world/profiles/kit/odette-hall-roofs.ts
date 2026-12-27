import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, BOARD, CREAM, DARK, FRAME, hull, LEAD, LEAD_DARK, prism, range, SLATE, SLATE_LINE, slates, type Pt } from './odette-hall-pieces.ts';
import { COLUMNS, GABLE, GABLES, NORTHERN, PITCH, RANGE, ROOF, side, slopeAt } from './odette-hall-plan.ts';

type P3 = readonly [a: number, b: number, y: number];
const { w: W, e: E, n: N, s: S } = RANGE, { ridge: R, c: C, eave: Y, out: O } = ROOF, G = GABLE, OVER = 0.38, THICK = 0.26;

function range_(): RoofPart[] {
  const parts: RoofPart[] = [], rows: P3[][] = [];
  for (const k of [1, -1] as const) {
    const foot = k > 0 ? S + O : N - O, y = R - PITCH * Math.abs(foot - C), f: P3[] = [[W, foot, y], [E + OVER, foot, y], [E + OVER, C, R], [W, C, R]];
    parts.push(hull(SLATE, ...f, ...f.map(([a, b, v]): P3 => [a, b, v - THICK]))); rows.push(f);
  }
  const cap = (a0: number, a1: number): RoofPart => hull(DARK, ...[a0, a1].flatMap((a): P3[] => [[a, C - 0.42, R - 0.3], [a, C + 0.42, R - 0.3], [a, C - 0.38, R - 0.06], [a, C + 0.38, R - 0.06], [a, C, R + 0.22]]));
  parts.push(cap(W, E + OVER - 0.02), slates(rows, 0.25, SLATE_LINE));
  const ends = [W, GABLES[0] - G.half, GABLES[0] + G.half, GABLES[1] - G.half, GABLES[1] + G.half, E + 0.02];
  const gutter = (a0: number, a1: number, k: number): RoofPart => { const b = k > 0 ? S : N; return hull(DARK, ...[a0, a1].flatMap((a): P3[] => [[a, b + k * 0.02, Y - 0.22], [a, b + k * (O - 0.1), Y - 0.22], [a, b + k * (O + 0.06), Y - 0.13], [a, b + k * (O + 0.06), Y - 0.02], [a, b + k * 0.02, Y - 0.02]])); };
  for (const i of [0, 2, 4]) parts.push(gutter(ends[i]!, ends[i + 1]!, 1));
  parts.push(gutter(W, E + 0.02, -1));
  return parts;
}

function cross(m: number): RoofPart[] {
  const peak = G.peak + 0.02, k = (peak - G.top) / G.half, w = G.half + 0.3, y = peak - k * w, front = G.front - 0.08, back = slopeAt(y, 1), l: P3 = [m - w, front, y], r: P3 = [m + w, front, y], top: P3 = [m, front, peak], end: P3 = [m, C, peak], lb: P3 = [m - w, back, y], rb: P3 = [m + w, back, y];
  const eaves = [-1, 1].map((q) => hull(DARK, ...[front - 0.02, back].flatMap((b): P3[] => [[m + q * (G.half + 0.02), b, y - 0.08], [m + q * (w + 0.04), b, y - 0.06], [m + q * (w + 0.04), b, y + 0.04], [m + q * (G.half + 0.02), b, y + 0.04]])));
  return [
    hull(SLATE, l, r, top, end, lb, rb), ...eaves, slates([[l, top, end, lb], [r, top, end, rb]], 0.25, SLATE_LINE),
    hull(DARK, ...[front - 0.1, C + 0.6].flatMap((b): P3[] => [[m - 0.24, b, peak - 0.32], [m + 0.24, b, peak - 0.32], [m, b, peak + 0.16]])),
  ];
}

const lights: StripWindow[] = [];
function dormer(a: number, k: 1 | -1): RoofPart[] {
  const wall = k > 0 ? S : N, f = wall + k * 0.12, half = 0.72, foot = 11.5, peak = 13.05, w = 0.86, low = peak - ((peak - foot) / half) * w, lip = f + k * 0.24, Q = k > 0 ? side([a - half, f], [a + half, f]) : side([a + half, f], [a - half, f]);
  const F = Q.F, c = half, line = (d: number, y: number): Pt => [c + d, y], tri = (e: number, t0: number, t1: number, colour: string): RoofPart => F.solid([line(-w + e, low + e * 0.4), line(w - e, low + e * 0.4), line(0, peak - e * 1.6)], t0, t1, colour);
  lights.push({ left: F.at(c - 0.5, 0.02), right: F.at(c + 0.5, 0.02), y: 10.06, height: 1.18, lights: [1, 1] });
  return [
    prism([[a - half, f], [a + half, f], [a + half, slopeAt(foot, k) - k * 0.1], [a - half, slopeAt(foot, k) - k * 0.1]], Y - 0.1, foot - 0.1, CREAM),
    hull(SLATE, [a - w, lip, low], [a + w, lip, low], [a, lip, peak], [a - w, slopeAt(low, k), low], [a + w, slopeAt(low, k), low], [a, slopeAt(peak, k), peak]),
    tri(0.09, 0.2, 0.262, BOARD),
    ...nearOnly([
      ...[1, -1].map((q) => F.solid([line(q * (w + 0.03), low - 0.06), line(q * (w - 0.17), low - 0.06), line(0, peak - 0.3), line(0, peak + 0.05)], 0.2, 0.31, CREAM)),
      ...range(4).map((i) => { const y = 11.62 + i * 0.24, d = ((peak - y) / (peak - foot)) * half - 0.16; return d > 0.05 ? bar(F, c - d, c + d, y, y + 0.03, 0.272, '#847b66') : bar(F, c - 0.05, c + 0.05, y - 0.1, y - 0.09, 0.272, '#847b66'); }),
      bar(F, c - half + 0.03, c + half - 0.03, 11.32, 11.5, 0.24, CREAM), bar(F, c - 0.62, c + 0.62, 9.96, 10.05, 0.1, CREAM), bar(F, c - 0.46, c + 0.46, 10.62, 10.68, 0.12, FRAME, 0),
      ...[1, -1].map((q) => bar(F, ...([c + q * 0.52, c + q * 0.72].sort((m, n) => m - n) as [number, number]), 10, 11.4, 0.05, CREAM)),
      hull(DARK, ...[lip + k * 0.02, slopeAt(peak, k)].flatMap((b): P3[] => [[a - 0.07, b, peak - 0.08], [a + 0.07, b, peak - 0.08], [a, b, peak + 0.05]])),
    ]),
  ];
}

const ring = (m: number, across: number, y: number, n = 8): P3[] => { const r = across / 2 / Math.cos(Math.PI / n); return range(n).map((i): P3 => { const q = ((i + 0.5) * 2 * Math.PI) / n; return [m + r * Math.cos(q), C + r * Math.sin(q), y]; }); };
function spirelet(m: number, vane: boolean): RoofPart[] {
  const drum = 1.46, y1 = 17.35, y2 = 18.62, y3 = 18.78, tip = 22.1, loft = (a: P3[], b: P3[], colour: string): RoofPart => hull(colour, ...a, ...b), posts = ring(m, drum - 0.12, 0), fine: RoofPart[] = [];
  const centre: P3 = [m, C, 0], rod = (p: P3, q: P3, r: number, colour: string): RoofPart => hull(colour, ...[p, q].flatMap(([a, b, y]): P3[] => (Math.abs(p[2] - q[2]) > 0.01 ? [[a - r, b - r, y], [a + r, b - r, y], [a + r, b + r, y], [a - r, b + r, y]] : Math.abs(p[0] - q[0]) > 0.01 ? [[a, b - r, y - r], [a, b + r, y - r], [a, b + r, y + r], [a, b - r, y + r]] : [[a - r, b, y - r], [a + r, b, y - r], [a + r, b, y + r], [a - r, b, y + r]])));
  const parts: RoofPart[] = [
    loft(ring(m, drum + 0.12, 15), ring(m, drum, y1 - 0.62), LEAD_DARK), loft(ring(m, drum, y1 - 0.62), ring(m, drum, y1), LEAD_DARK), loft(ring(m, drum + 0.1, y1), ring(m, drum + 0.06, y1 + 0.09), LEAD),
    ...posts.map(([a, b]) => prism([[a - 0.075, b - 0.075], [a + 0.075, b - 0.075], [a + 0.075, b + 0.075], [a - 0.075, b + 0.075]], y1 + 0.05, y2, LEAD_DARK)),
    loft(ring(m, drum + 0.06, y2 - 0.12), ring(m, 1.76, y3), LEAD_DARK), hull(LEAD, ...ring(m, 1.78, y3), [m, C, tip]),
    rod([m, C, tip - 0.1], [m, C, tip + 1.2], 0.028, vane ? '#c9cdcf' : DARK),
  ];
  const eight = ring(m, drum - 0.02, 0);
  eight.forEach(([a, b], i) => {
    const [p, q] = eight[(i + 1) % 8]!, at = (u: number, y: number, g = 0): P3 => [a + (p - a) * u + (a + p - 2 * centre[0]) * g, b + (q - b) * u + (b + q - 2 * centre[1]) * g, y];
    for (const [u, v] of [[0, 0.36], [1, 0.64]] as const) fine.push(hull(LEAD_DARK, at(u, y2 - 0.34), at(u, y2), at(v, y2), at((u + v) / 2, y2 - 0.12), at(u, y2 - 0.34, -0.05), at(u, y2, -0.05), at(v, y2, -0.05)));
    fine.push(hull('#4c5159', ...[0.006, 0.02].flatMap((g) => [at(0.26, y1 - 0.5, g), at(0.74, y1 - 0.5, g), at(0.74, y1 - 0.18, g), at(0.5, y1 - 0.07, g), at(0.26, y1 - 0.18, g)])));
  });
  const cone = (y: number): number => (1.78 * (tip - y)) / (tip - y3);
  for (const y of range(6).map((i) => y3 + 0.42 + i * 0.44)) fine.push(loft(ring(m, cone(y) + 0.012, y), ring(m, cone(y) + 0.004, y + 0.025), LEAD_DARK));
  fine.push(loft(ring(m, 0.36, tip - 0.62), ring(m, 0.12, tip + 0.02), LEAD), loft(ring(m, 0.2, tip + 0.02, 6), ring(m, 0.16, tip + 0.16, 6), LEAD));
  if (vane) fine.push(rod([m - 0.24, C, tip + 0.3], [m + 0.24, C, tip + 0.3], 0.018, '#c9cdcf'), rod([m, C - 0.24, tip + 0.3], [m, C + 0.24, tip + 0.3], 0.018, '#c9cdcf'), hull('#c9cdcf', ...[-0.012, 0.012].flatMap((d): P3[] => [[m - 0.62, C + d, tip + 0.56], [m, C + d, tip + 0.56], [m, C + d, tip + 0.88], [m - 0.62, C + d, tip + 0.88]])));
  else {
    const y = tip + 0.86, o = range(8).map((i): P3 => [m + 0.16 * Math.cos((i * Math.PI) / 4), C, y + 0.16 * Math.sin((i * Math.PI) / 4)]);
    parts.push(rod([m - 0.36, C, y], [m + 0.36, C, y], 0.026, DARK)); fine.push(...o.map((p, i) => hull(DARK, ...[p, o[(i + 1) % 8]!].flatMap(([a, b, v]): P3[] => [[a, b - 0.02, v], [a, b + 0.02, v], [m + (a - m) * 0.8, b, y + (v - y) * 0.8]]))));
  }
  return [...parts, ...nearOnly(fine)];
}

export const roofs = (): RoofPart[] => {
  const parts = [...range_(), ...GABLES.flatMap(cross), ...[...COLUMNS.middle, ...COLUMNS.east].flatMap((a) => dormer(a, 1)), ...NORTHERN.flatMap((a) => dormer(a, -1)), spirelet(GABLES[0], true), spirelet(GABLES[1], false)].flat();
  return [...parts, { type: 'stripWindows', windows: lights, bar: 0.07, deep: 0.075, out: 0.02, colour: FRAME, glass: '#39434c' }];
};
