import type { RoofPart } from '../../appearance/profile.ts';
import { dentils, lid, pier, stub, TRIM } from './baldwin-north-end.ts';
import { PAIR_74 as T } from './baldwin-north-end-plan.ts';
import type { Half } from './baldwin-north-halves.ts';
import { IRON, nearOnly, range, type Pt } from './baldwin-north-pieces.ts';

export interface StubPorch { floor: number; at: readonly number[]; tiles: string; line: string; dentils?: boolean; gablet?: number; deck: string; steps: number; rail?: boolean }
export const PIER = '#56483e', PIER_SEAM = '#85766b', CAP = '#93817a';
export function stubPorch(h: Half, o: StubPorch): RoofPart[] {
  const { K, X, slab, H } = h, P = T.porch, b = 5.02, w = h.k > 0 ? 5.62 : 5.56, f = o.floor, S = h.frontOf(0, w, P.b), F = S.F, white = '#bab9b2', iron = { pitch: 0.12, width: 0.018, thick: 0.02 }, all = [0, ...o.at].sort((p, q) => p - q);
  const spans = all.slice(1).map((q, i) => [all[i]! + 0.2, q - 0.2] as const), hang = ([p, q]: readonly [number, number]): RoofPart[] => { const s0 = Math.min(S.s(X(p)), S.s(X(q))), s1 = Math.max(S.s(X(p)), S.s(X(q))), n = 6, y = (u: number): number => 3.3 + 0.14 * (1 - (2 * u - 1) ** 2) ** 0.5; return range(n).map((i) => { const u = i / n, v = (i + 1) / n; return F.solid([[s0 + (s1 - s0) * u, y(u)], [s0 + (s1 - s0) * v, y(v)], [s0 + (s1 - s0) * v, 3.52], [s0 + (s1 - s0) * u, 3.52]] as Pt[], -0.3, -0.24, white); }); };
  const g = o.gablet, e = P.b + 0.04, tip = 4.5, half = 0.83, low = 3.84, back = 3.1;
  return [
    ...lid(h, { d0: 0, d1: w, edge: P.b, wall: T.wall, low: 3.82, high: 4.2, hip1: 0.4, tiles: o.tiles, line: o.line, trim: TRIM, fascia: 0.16, gutter: '#a9a89f' }), slab(0, b - 0.1, w - 0.2, b + 0.08, 3.5, 3.68, white), slab(w - 0.36, T.wall, w - 0.2, b, 3.3, 3.68, white),
    ...(o.dentils ? [...spans.flatMap(hang), ...dentils(S, X(0.05), X(w - 0.05), 3.56, 3.64, '#a5a49b', 0.12, 0.05)] : [slab(0, b - 0.04, w - 0.2, b + 0.04, 3.28, 3.52, white), ...nearOnly(range(30).map((i) => { const s = S.s(X(0.1 + i * 0.18)); return F.solid([[s - 0.008, 3.29], [s + 0.008, 3.29], [s + 0.008, 3.5], [s - 0.008, 3.5]], -0.3, -0.27, '#8f8e85'); }))]),
    ...o.at.flatMap((d) => [...pier(h, d, b, 0.54, 2.42, PIER, PIER_SEAM, CAP), ...stub(h, d, b, 2.42, 3.32, 0.13, white)]),
    ...(g ? [...([-1, 1] as const).flatMap((j) => h.slopeOf([[g + j * half, e, low], [g, e, tip], [g, back - 0.4, tip], [g + j * half, back + 0.6, low]], o.tiles, o.line, 0.07)), H('#4c3f37', [g - half + 0.1, e - 0.05, low], [g + half - 0.1, e - 0.05, low], [g, e - 0.05, tip - 0.07], [g - half + 0.1, e - 0.12, low], [g + half - 0.1, e - 0.12, low], [g, e - 0.12, tip - 0.07])] : []),
    slab(0, T.wall - 0.05, w - 0.25, 5.14, 0, f - 0.04, '#7b6a60'), slab(0, T.wall - 0.05, w - 0.23, 5.17, f - 0.04, f, o.deck), ...(o.steps > 0 ? K.flight(...h.span(0.29, 1.64), 5.17, f, o.steps, 0.29, o.deck, '#94857b') : []),
    ...(o.rail ? [...K.fence([[X(all[1]! + 0.3), b, f], [X(all[2]! - 0.3), b, f]], 0.95, IRON, iron), ...K.fence([[X(w - 0.3), b - 0.3, f], [X(w - 0.3), T.wall + 0.1, f]], 0.95, IRON, iron)] : []),
  ];
}
export const middle = (h: Half): RoofPart[] => [...pier(h, 0.02, 5.02, 0.54, 2.42, PIER, PIER_SEAM, CAP), ...stub(h, 0.02, 5.02, 2.42, 3.32, 0.13, '#bab9b2')];
