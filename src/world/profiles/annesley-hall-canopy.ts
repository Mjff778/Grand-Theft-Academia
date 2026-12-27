import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { HOOD, place } from './kit/annesley-hall-canopy-plan.ts';
import { nearOnly } from './kit/near-only.ts';

const BLACK = '#26282b', UNDER = '#202226', EDGE = '#5b4038', COPPER = '#3f3532', IRON = '#26343b', GLOW = '#d9c489';
type D3 = readonly [d: number, t: number, y: number];
const at = ([d, t, y]: D3): CrystalPoint => { const p = place(d, t); return [p[0], y, p[1]]; };
const hull = (colour: string, ...p: readonly D3[]): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: p.map(at) });
const box = (d0: number, d1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart & { type: 'crystal' } => hull(colour, ...[d0, d1].flatMap((d) => [t0, t1].flatMap((t) => [[d, t, y0], [d, t, y1]] as const)));
const LINE = [[0, 6.47], [0.4, 6.42], [0.78, 6.26], [1.08, 6.03], [1.32, 5.79], [1.55, 5.6], [1.78, 5.51], [1.95, 5.49]] as const;
const { front, half, inner, back, under, top } = HOOD, range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const strip = (k: number, t0: number, t1: number, thick: number, lift: number, colour: string): RoofPart[] => LINE.slice(1).map(([d1, y1], i) => { const [d0, y0] = LINE[i]!; return hull(colour, ...[t0, t1].flatMap((t) => [[k * d0, t, y0 + lift], [k * d1, t, y1 + lift], [k * d1, t, y1 + lift - thick], [k * d0, t, y0 + lift - thick]] as const)); });
const hoop = (d: number, y: number, t: number, r: number): RoofPart[] => range(6).map((i) => { const p = (j: number, q: number): readonly [number, number] => [d + q * Math.cos((Math.PI * j) / 3), y + q * Math.sin((Math.PI * j) / 3)]; return hull(IRON, ...[t - 0.018, t + 0.018].flatMap((u) => ([p(i, r), p(i + 1, r), p(i + 1, r - 0.028), p(i, r - 0.028)] as const).map(([a, b]) => [a, u, b] as const))); });
const rail = (q: number): readonly [number, number] => [1.24 * Math.cos(q), 5.42 + 0.72 * Math.sin(q)];

const column = (k: number): RoofPart[] => {
  const c = k * 1.28, t = 1.5, post = (d: number, u: number): RoofPart => box(c + d - 0.022, c + d + 0.022, t + u - 0.022, t + u + 0.022, 2.0, 5.2, IRON);
  return [
    post(-0.09, 0), post(0.09, 0), box(c - 0.16, c + 0.16, t - 0.1, t + 0.1, 4.5, 4.58, IRON), box(c - 0.17, c + 0.17, t - 0.09, t + 0.09, 2.0, 2.06, IRON),
    ...[-1, 1].map((s) => hull(BLACK, [c - 0.03, t, 4.55], [c + 0.03, t, 4.55], [c - 0.03, t + s * 0.06, 4.55], [c + 0.03, t + s * 0.06, 4.55], [c - 0.03, t + s * 0.55, 5.22], [c + 0.03, t + s * 0.55, 5.22], [c - 0.03, t + s * 0.42, 5.22], [c + 0.03, t + s * 0.42, 5.22])),
    ...nearOnly([...[2.22, 2.42, 3.2, 3.4, 4.2, 4.38].flatMap((y) => hoop(c, y, t, 0.075)), ...hoop(c, 3.3, t, 0.065), ...[-1, 1].flatMap((s) => [...hoop(c + s * 0.17, 2.12, t, 0.07), ...hoop(c + s * 0.42, 4.98, t, 0.12)])]),
  ];
};
const lantern = (): RoofPart[] => {
  const t = 1.7, ring = (r: number, y: number): D3[] => range(8).map((i) => [r * Math.cos((Math.PI * i) / 4), t + r * Math.sin((Math.PI * i) / 4), y]);
  return [hull(GLOW, ...ring(0.13, 5.2), ...ring(0.13, 4.88), ...ring(0.07, 4.76)), hull(BLACK, ...ring(0.2, 5.2), ...ring(0.2, 5.25), ...ring(0.12, 5.36), ...ring(0.04, 5.56)), ...nearOnly([box(-0.018, 0.018, t - 0.018, t + 0.018, 5.5, 6.4, BLACK)])];
};

export default {
  osm: 'w240453482',
  name: 'Annesley Hall front door canopy',
  wall: UNDER, roof: UNDER, trim: EDGE,
  style: 'blank',
  roofParts: [
    ...[-1, 1].flatMap((k): RoofPart[] => [
      ...strip(k, 0.02, front, 0.07, 0, BLACK), ...strip(k, front - 0.06, front + 0.05, 0.13, 0.05, EDGE),
      box(k * inner, k * half, back, front - 0.02, under, top, BLACK), hull(COPPER, ...[back - 0.3, front + 0.05].flatMap((t) => [[k * 1.93, t, 5.5], [k * 1.93, t, 5.42], [k * 2.08, t, 5.4], [k * 2.24, t, 5.16], [k * 2.21, t, 5.14]] as const)),
      hull(UNDER, ...[back, front - 0.04].flatMap((t) => [[k * inner, t, top], [k * (inner + 0.05), t, top], [k * (inner + 0.05), t, 5.86]] as const)),
      ...column(k),
    ]),
    ...nearOnly([0.9, 1.35, 1.8, 2.25].flatMap((t) => [-1, 1].flatMap((k) => strip(k, t - 0.015, t + 0.015, 0.05, -0.07, IRON).slice(0, 5)))),
    ...nearOnly(range(12).map((i) => { const [p, q] = [rail((Math.PI * i) / 12), rail((Math.PI * (i + 1)) / 12)]; return hull(IRON, ...[front - 0.13, front - 0.09].flatMap((t) => [[p[0], t, p[1]], [q[0], t, q[1]], [q[0], t, q[1] - 0.04], [p[0], t, p[1] - 0.04]] as const)); })),
    ...nearOnly([0.32, 0.9, Math.PI / 2, Math.PI - 0.9, Math.PI - 0.32].flatMap((q) => { const [d, y] = rail(q); return hoop(d, y + 0.1, front - 0.105, 0.09); })),
    ...lantern(),
  ],
} satisfies BuildingProfile;
