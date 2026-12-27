import type { RoofPart } from '../../appearance/profile.ts';
import * as plan from './daniels-building-plan.ts';
import { arch, archRing, halfAt, lines, sloped, strokes } from './emmanuel-college-stone.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, piecesOn, range, type Pt } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

export const BRICK = '#a4967d', MORTAR = '#8d8169', HOOD = '#92856c', STRING = '#887b63', SILL = '#9f9179', FOOT = '#928672', STEP = '#a59c8b';
export const SLATE = '#41464b', SLATE2 = '#33383d', FLASHING = '#b9bec0', PIPE = '#c3c5c2', LOUVRE = '#4e463b', DEEP = '#2a2825';
export const FRAME = '#3a3c3f', GLASS = '#3d474e', LEAD = '#50565a', OAK = '#4b3b2e', GREEN = '#2f3d37', IRON = '#2a2d2f';
export { arch, archRing, bar, box, disc, halfAt, lines, range, sloped, strokes };
export const { at3, hull, prism, slab, course, block4, slates, pitched, wallAt, fence } = piecesOn(plan);
export const SIDES = [-1, 1] as const;

export const brick = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.02, depth = 0.3): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), depth, colour: BRICK, surface: 'brick', mortar: MORTAR });
export const gable = (F: Face, s: number, half: number, y0: number, apex: number, out = 0.02, depth = 0.35, step = 0.32): RoofPart[] => {
  const n = Math.max(2, Math.round((apex - y0) / step)), h = (apex - y0) / n;
  return range(n - 1).map((i) => { const w = half * (1 - (i + 0.62) / n); return brick(F, s - w, s + w, y0 + i * h, y0 + (i + 1) * h, out, depth); });
};
export const rake = (F: Face, pts: readonly Pt[], o: { thick?: number; colour?: string; up?: number; down?: number; out?: number } = {}): RoofPart[] => {
  const { thick = 0.35, colour = FLASHING, up = 0.12, down = 0.12, out = 0.12 } = o;
  return pts.slice(1).map((q, i) => {
    const p = pts[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let n: Pt = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    if (n[1] < 0) n = [-n[0], -n[1]];
    return F.solid([[p[0] - n[0] * down, p[1] - n[1] * down], [q[0] - n[0] * down, q[1] - n[1] * down], [q[0] + n[0] * up, q[1] + n[1] * up], [p[0] + n[0] * up, p[1] + n[1] * up]], -thick, out, colour);
  });
};

export interface Lancet { hood?: boolean; out?: number; rise?: number; dark?: boolean; sill?: boolean; rail?: boolean; k?: number }
export const lancet = (F: Face, s: number, w: number, sill: number, apex: number, o: Lancet = {}): RoofPart[] => {
  const { rise = w * 1.55, out = 0, k = 3 } = o, y = apex - rise, p = arch(s, w, y, rise, 0, k), g = 0.075;
  return [
    { type: 'stripWindows', windows: [{ left: F.at(s - w, out), right: F.at(s + w, out), y: sill, height: +(y + rise * 0.93 - sill).toFixed(3) }], bar: g, deep: 0.095, out: 0.065, glass: o.dark ? DEEP : GLASS, colour: o.dark ? HOOD : FRAME },
    ...nearOnly([
      ...range(2 * k).map((i) => { const e = i < k ? s - w : s + w; return F.solid([p[i]!, p[i + 1]!, [e, p[i + 1]![1]], [e, p[i]![1]]], out - 0.02, out + 0.1, BRICK); }),
      ...archRing(F, s, w - g, y, rise - g * 1.2, g, out, out + 0.095, o.dark ? HOOD : FRAME, k),
      ...(o.dark || o.rail === false ? [] : [bar(F, s - w + 0.03, s + w - 0.03, sill + (apex - sill) * 0.42, sill + (apex - sill) * 0.42 + 0.07, out + 0.105, FRAME, out), bar(F, s - 0.022, s + 0.022, sill + (apex - sill) * 0.44, apex - 0.15, out + 0.08, FRAME, out)]),
      ...(o.sill === false ? [] : [sloped(F, s - w - 0.14, s + w + 0.14, sill - 0.2, out + 0.17, sill + 0.02, out + 0.07, SILL, 0.08)]),
      ...(o.hood ? archRing(F, s, w + 0.1, y, rise + 0.14, 0.13, out - 0.02, out + 0.13, HOOD, k) : []),
    ]),
  ];
};
export const row = (F: Face, s: number, offsets: readonly number[], w: number, sill: number, apex: number, o: Lancet = {}): RoofPart[] => offsets.flatMap((d) => lancet(F, s + d, w, sill, apex, o));
export const bigArch = (F: Face, s: number, half: number, y: number, rise: number, out = 0): RoofPart[] => nearOnly([
  ...archRing(F, s, half, y, rise, 0.17, out - 0.02, out + 0.14, HOOD, 5), ...SIDES.map((d) => bar(F, s + d * (half + 0.09) - 0.14, s + d * (half + 0.09) + 0.14, y - 0.16, y + 0.03, out + 0.16, STRING)),
]);
export const string = (F: Face, s0: number, s1: number, y: number, out = 0.1, h = 0.16): RoofPart => bar(F, s0, s1, y - h / 2, y + h / 2, out, STRING);
export const PLINTH = 1.05, BANDS = [3.2, 5.1, 7.35] as const;
export const strings = (F: Face, s0: number, s1: number, o: { bands?: readonly number[]; open?: readonly (readonly [number, number])[] } = {}): RoofPart[] => {
  const pieces = (y: number): (readonly [number, number])[] => {
    if (y !== BANDS[0] && y !== BANDS[2]) return [[s0, s1]];
    const out: [number, number][] = []; let from = s0;
    for (const [p, q] of o.open ?? []) { if (p > from + 0.1) out.push([from, p]); from = Math.max(from, q); }
    if (s1 > from + 0.1) out.push([from, s1]);
    return out;
  };
  return nearOnly([
    bar(F, s0, s1, 0, 0.42, 0.13, FOOT), sloped(F, s0, s1, PLINTH - 0.2, 0.15, PLINTH + 0.04, 0.02, STRING, 0.1),
    ...(o.bands ?? BANDS).flatMap((y) => pieces(y).map(([p, q]) => string(F, p, q, y, y === BANDS[1] ? 0.13 : 0.09, y === BANDS[1] ? 0.2 : 0.14))),
  ]);
};
export const eaves = (F: Face, s0: number, s1: number, y: number, gaps: readonly (readonly [number, number])[] = []): RoofPart[] => {
  const out: [number, number][] = []; let from = s0;
  for (const [p, q] of gaps) { out.push([from, p]); from = q; }
  out.push([from, s1]);
  return nearOnly(out.filter(([p, q]) => q - p > 0.2).flatMap(([p, q]) => {
    const n = Math.max(1, Math.floor((q - p) / 0.44)), g = (q - p) / n;
    return [bar(F, p, q, y - 0.16, y - 0.02, 0.3, PIPE, 0.12), bar(F, p, q, y - 0.55, y - 0.14, 0.15, BRICK), ...range(n).map((i) => bar(F, p + (i + 0.25) * g, p + (i + 0.75) * g, y - 0.86, y - 0.54, 0.13, HOOD))];
  }));
};
export const pipe = (F: Face, s: number, y1: number, out = 0.2): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, 0.2, y1, out, PIPE, out - 0.11), bar(F, s - 0.13, s + 0.13, y1 - 0.3, y1, out + 0.05, PIPE, out - 0.14)]);
export const buttress = (F: Face, s: number, half: number, stages: readonly (readonly [top: number, out: number])[]): RoofPart[] => stages.flatMap(([top, out], i): RoofPart[] => {
  const y0 = stages[i + 1]?.[0] ?? 0, inner = i ? stages[i - 1]![1] : 0;
  return [
    { type: 'wallCourse', path: [F.at(s - half, -0.02), F.at(s - half, out), F.at(s + half, out), F.at(s + half, -0.02)], y: y0, height: top - y0, depth: Math.min(0.3, half * 0.8), colour: BRICK, surface: 'brick', mortar: MORTAR },
    ...nearOnly([sloped(F, s - half - 0.05, s + half + 0.05, top - 0.04, out + 0.06, top + Math.max(0.3, (out - inner) * 1.9), inner, SILL, 0.1), ...(i === stages.length - 1 ? [bar(F, s - half - 0.07, s + half + 0.07, 0, 0.42, out + 0.1, FOOT)] : [])]),
  ];
});

export type Slope = (y: number) => number;
export interface Dormer { half: number; shoulder: number; apex: number; foot: number; slope: Slope; knees?: number }
export const dormer = (F: Face, s: number, { half, shoulder, apex, foot, slope, knees = 0.26 }: Dormer): RoofPart[] => {
  const back = (y: number): number => -Math.max(0.4, slope(y) + 0.25), e = half + 0.14, drop = shoulder - (0.14 * (apex - shoulder)) / half;
  return [
    brick(F, s - half, s + half, foot, shoulder), ...gable(F, s, half, shoulder, apex, 0.02, 0.3, 0.3),
    ...SIDES.map((d): RoofPart => ({ type: 'crystal', colour: HOOD, corners: [half - 0.12, half - 0.01].flatMap((w) => [F.at3(s + d * w, -0.05, foot), F.at3(s + d * w, -0.05, shoulder), F.at3(s + d * w, back(foot), foot), F.at3(s + d * w, back(shoulder), shoulder)]) })),
    ...SIDES.map((d): RoofPart => ({ type: 'crystal', colour: SLATE, corners: [0, 0.12].flatMap((u) => [F.at3(s, -0.2, apex + u - 0.06), F.at3(s, back(apex), apex + u - 0.06), F.at3(s + d * e, -0.2, drop + u - 0.06), F.at3(s + d * e, back(drop), drop + u - 0.06)]) })),
    ...rake(F, [[s - half - 0.02, shoulder], [s, apex], [s + half + 0.02, shoulder]], { thick: 0.42, up: 0.1, down: 0.1 }),
    ...nearOnly(SIDES.flatMap((d) => [bar(F, s + d * half - knees * 0.75, s + d * half + knees * 0.75, shoulder - 0.34, shoulder + 0.06, 0.13, SILL), bar(F, s + d * half - knees * 0.75, s + d * half + knees * 0.75, shoulder + 0.05, shoulder + 0.13, 0.16, FLASHING)])),
  ];
};
export const ring8 = (a: number, b: number, r: number, y: number): [number, number, number][] => range(8).map((i) => [a + r * Math.cos(((i + 0.5) * Math.PI) / 4), b + r * Math.sin(((i + 0.5) * Math.PI) / 4), y]);
export const chimney = (a: number, b: number, w: number, d: number, y0: number, top: number): RoofPart[] => {
  const p = w / 2, q = d / 2, neck = top - 2.1;
  if (w / d > 1.4) return [block4(a - p, b - q, a + p, b + q, y0, top - 0.4, BRICK, 'brick', MORTAR), slab(a - p - 0.1, b - q - 0.1, a + p + 0.1, b + q + 0.1, top - 0.42, top, HOOD)];
  const r = Math.min(p, q) * 1.04;
  return [
    block4(a - p, b - q, a + p, b + q, y0, neck, BRICK, 'brick', MORTAR), hull(HOOD, ...rect4(a, b, p + 0.06, q + 0.06, neck - 0.02), ...ring8(a, b, r, neck + 0.3)), hull(BRICK, ...ring8(a, b, r * 0.94, neck + 0.2), ...ring8(a, b, r * 0.94, top - 0.7)),
    hull(HOOD, ...ring8(a, b, r * 0.96, top - 0.72), ...ring8(a, b, r * 1.3, top - 0.35)), hull(BRICK, ...ring8(a, b, r * 1.3, top - 0.36), ...ring8(a, b, r * 1.3, top - 0.16)), hull('#4d4a45', ...ring8(a, b, r * 1.36, top - 0.18), ...ring8(a, b, r * 1.2, top)),
  ];
};
const rect4 = (a: number, b: number, p: number, q: number, y: number): [number, number, number][] => [[a - p, b - q, y], [a + p, b - q, y], [a + p, b + q, y], [a - p, b + q, y]];
export const rose = (F: Face, s: number, y: number, r: number, stone = 0.32): RoofPart[] => {
  const p = (q: number, k: number): Pt => [s + q * Math.cos((k * Math.PI) / 7), y + q * Math.sin((k * Math.PI) / 7)];
  return [
    { ...F.solid(disc(s, y, r + stone * 0.8, 14), -0.02, 0.1, HOOD), glass: '#465058', bands: [{ from: F.at3(s, 0.1, y - r), to: F.at3(s, 0.1, y + r), width: 2 * r }] },
    ...nearOnly([
      ...range(14).map((i) => F.solid([p(r * 0.96, i), p(r * 0.96, i + 1), p(r + stone, i + 1), p(r + stone, i)], 0, 0.24, i % 2 ? HOOD : SILL)),
      ...range(4).map((i) => { const q = (i * Math.PI) / 4, u = Math.cos(q), v = Math.sin(q), h = 0.025; return F.solid([[s - r * u + h * v, y - r * v - h * u], [s + r * u + h * v, y + r * v - h * u], [s + r * u - h * v, y + r * v + h * u], [s - r * u - h * v, y - r * v + h * u]], 0.1, 0.19, LEAD); }),
      F.solid(disc(s, y, r * 0.24, 8), 0.1, 0.21, LEAD),
    ]),
  ];
};
export const pinnacle = (a: number, b: number, half: number, y0: number, y1: number, tip: number, colour: string, cap = colour): RoofPart[] => [
  prism(plan.rect(a - half, b - half, a + half, b + half), y0, y1, colour), slab(a - half - 0.07, b - half - 0.07, a + half + 0.07, b + half + 0.07, y1 - 0.02, y1 + 0.12, cap),
  hull(cap, [a - half, b - half, y1 + 0.1], [a + half, b - half, y1 + 0.1], [a + half, b + half, y1 + 0.1], [a - half, b + half, y1 + 0.1], [a, b, tip]),
];
