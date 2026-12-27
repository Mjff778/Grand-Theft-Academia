import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { exact, FENCE, strip, type AB } from './munk-school-observatory-plan.ts';
import { at3, IRON, plane, range } from './munk-school-observatory-walls.ts';
import { nearOnly } from './near-only.ts';
import { loft } from './stonework.ts';

const POST = '#a5a196', EARTH = '#7d776c', PLAQUE = '#5c241c', PLAQUE_LINE = '#8f6a55', NUMBER = '#5c5a55';
const HEDGE = ['#2b3a1f', '#30401f', '#283620'], LEAVES = ['#2f4120', '#364a23', '#2a391d', '#3f5429', '#24321b', '#31441f'];
const TOP = 1.5, RAIL = 1.45, FOOT = 0.13;
let seed = 11; const chance = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };

interface Line { l: number; at(s: number, t: number): AB }
const line = (p: AB, q: AB): Line => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l; return { l, at: (s, t) => [p[0] + u * s + v * t, p[1] + v * s - u * t] }; };
const box = (L: Line, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string, end = y1): RoofPart =>
  ({ type: 'crystal', colour, corners: ([[s0, y0, y1], [s1, y0, end]] as const).flatMap(([s, lo, hi]) => [t0, t1].flatMap((t) => { const [a, b] = L.at(s, t); return [at3(a, b, lo), at3(a, b, hi)]; })) });

function post(L: Line, s: number, top: number, h: number = FENCE.post): RoofPart[] {
  const ringed = (r: number, k: number): [number, number][] => ([[1, k], [k, 1], [-k, 1], [-1, k], [-1, -k], [-k, -1], [k, -1], [1, -k]] as const).map(([x, y]) => exact(...L.at(s + r * x, r * y)) as [number, number]);
  const cap = [[h, 0.8, -0.32], [h * 0.97, 0.62, -0.19], [h * 0.8, 0.5, -0.07], [h * 0.42, 0.45, 0]] as const;
  return [box(L, s - h, s + h, -h, h, 0, top - 0.32, POST), { type: 'crystal', colour: POST, corners: cap.flatMap(([r, k, y]) => ringed(r, k).map(([x, z]): CrystalPoint => [x, top + y, z])) }];
}

function railing(L: Line, s0: number, s1: number, y: number): RoofPart[] {
  const n = Math.round((s1 - s0) / 0.14), step = (s1 - s0) / n, face = (t: number): CrystalPoint[] => { const [p, q] = [L.at(s0, t), L.at(s1, t)]; return [at3(...p, FOOT), at3(...q, FOOT), at3(...q, y + 0.06), at3(...p, y + 0.06)]; };
  const spike = (s: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [[-0.014, 0], [0.014, 0], [-0.026, 0.035], [0.026, 0.035], [0, 0.13]].flatMap(([d, up]) => [-0.012, 0.012].map((t) => at3(...L.at(s + d!, t), y + 0.03 + up!))) });
  return [
    box(L, s0, s1, -0.025, 0.025, y - 0.05, y, IRON), box(L, s0, s1, -0.02, 0.02, FOOT, FOOT + 0.045, IRON),
    { type: 'scoreLines', dir: 'ribs', pitch: step, width: 0.024, out: 0.004, colour: IRON, faces: [face(0), face(0).reverse()] },
    ...nearOnly(range(n - 1).map((i) => spike(s0 + (i + 1) * step))),
  ];
}

function hedge(L: Line, s0: number, s1: number, deep = 0.85, top = TOP): RoofPart[] {
  const n = Math.max(1, Math.round((s1 - s0) / 0.7)), step = (s1 - s0) / n, near = -0.2, far = near - deep, hs = range(n + 1).map(() => top + (chance() - 0.6) * 0.1), leaves: RoofPart[] = [];
  const body = (i: number): RoofPart => ({ type: 'crystal', colour: HEDGE[Math.floor(chance() * HEDGE.length)]!, corners: [i, i + 1].flatMap((j) => ([[far, 0.1], [near, 0.1], [far, hs[j]! - 0.1], [near, hs[j]! - 0.07], [far + 0.12, hs[j]!], [near - 0.09, hs[j]!]] as const).map(([t, y]) => at3(...L.at(s0 + j * step, t), y))) });
  const tuft = (s: number, t: number, y: number, r: number, face: number): void => {
    const turn = chance() * 6.28, rim = range(5).map((i) => { const a = turn + i * 1.257, q = r * (0.65 + chance() * 0.55); return [q * Math.cos(a), q * Math.sin(a)] as const; });
    const place = (u: number, v: number, o: number): CrystalPoint => (face ? at3(...L.at(s + u, t + face * o), y + v) : at3(...L.at(s + u, t + v), y + o));
    leaves.push({ type: 'crystal', colour: LEAVES[Math.floor(chance() * LEAVES.length)]!, corners: [...rim.map(([u, v]) => place(u, v, (chance() - 0.5) * 0.02)), place(r * (chance() - 0.5) * 0.6, r * (chance() - 0.5) * 0.6, 0.05 + chance() * 0.025)] });
  };
  const l = s1 - s0, inside = (d: number): number => s0 + d + chance() * (l - 2 * d);
  for (const _ of range(Math.round(l * 14 * (top / TOP)))) tuft(inside(0.1), near, 0.2 + chance() * (top - 0.33), 0.12 + chance() * 0.08, 1);
  for (const _ of range(Math.round(l * 3 * (top / TOP)))) tuft(inside(0.1), far, 0.25 + chance() * (top - 0.4), 0.11 + chance() * 0.08, -1);
  for (const _ of range(Math.round(l * 8))) tuft(inside(0.06), near - 0.05 - chance() * (deep - 0.12), top - 0.045, 0.13 + chance() * 0.08, 0);
  for (const [s, k] of [[s0, -1], [s1, 1]] as const) for (const _ of range(Math.round(deep * 9))) { const c = L.at(s, near - 0.08 - chance() * (deep - 0.16)), y = 0.25 + chance() * (top - 0.4), r = 0.09 + chance() * 0.06, u = L.at(s + 1, 0), v = L.at(s, 0), d = [u[0] - v[0], u[1] - v[1]] as const, e = [-d[1], d[0]] as const; leaves.push({ type: 'crystal', colour: LEAVES[Math.floor(chance() * LEAVES.length)]!, corners: [...range(5).map((i) => { const a = i * 1.257 + r * 40, q = r * (0.7 + chance() * 0.5); return at3(c[0] + e[0] * q * Math.cos(a), c[1] + e[1] * q * Math.cos(a), y + q * Math.sin(a)); }), at3(c[0] + d[0] * k * 0.06, c[1] + d[1] * k * 0.06, y)] }); }
  return [...range(n).map(body), ...nearOnly(leaves)];
}

const DIGITS: readonly (readonly (readonly number[])[])[] = [
  [[0, 0.95, 0.5, 0.95], [0.5, 0.95, 0.25, 0.55], [0.25, 0.55, 0.5, 0.3], [0.5, 0.3, 0, 0.05]], [[0.25, 0, 0.25, 1]], [[0.5, 0.95, 0.05, 0.95], [0.05, 0.95, 0.05, 0.55], [0.05, 0.55, 0.5, 0.35], [0.5, 0.35, 0, 0.05]],
];

export const fence = (): RoofPart[] => {
  const out: RoofPart[] = [], h: number = FENCE.post, [west, east, cut, devonshire] = FENCE.runs as readonly [readonly AB[], readonly AB[], readonly AB[], readonly AB[]];
  const earth = (run: readonly AB[]): void => { out.push({ type: 'block', outline: strip(run, 0.2).map(([a, b]) => exact(a, b)), y: 0, height: 0.125, colour: EARTH }); };
  const bays = (run: readonly AB[], planted: readonly (readonly [from: number, to: number])[], first = true): void => {
    const L = line(run[0]!, run.at(-1)!), s = run.map((p) => Math.hypot(p[0] - run[0]![0], p[1] - run[0]![1])); earth(run);
    s.forEach((q, i) => { if (i || first) out.push(...post(L, q, 1.85)); if (i) out.push(...railing(L, s[i - 1]! + h - 0.01, q - h + 0.01, RAIL)); });
    for (const [i, j] of planted) out.push(...hedge(L, s[i]!, s[j]!));
  };
  bays(west, [[0, 5]]); bays(east, [[0, 1], [2, 6]]); bays(devonshire, [[0, 10]]); bays(cut, [], false);
  out.push(...hedge(line(cut[0]!, cut[1]!), 0.1, 3.2));
  const P = line(east[1]!, east[2]!); out.push(...hedge(P, 0.15, 0.95, 0.6, 1.05), ...hedge(P, 2.0, 2.65, 0.6, 0.95));
  const s = 1.55; out.push(box(P, s - 0.36, s + 0.36, 0.03, 0.06, 0.55, 1.33, PLAQUE));
  out.push(...nearOnly(range(9).map((i) => box(P, s - 0.28 + (i ? 0 : 0.1), s + 0.28 - (i ? (i * 0.037) % 0.09 : 0.1), 0.055, 0.064, 1.22 - i * 0.068, 1.245 - i * 0.068, PLAQUE_LINE))));
  const F = plane([west.at(-1)![0] + h, west.at(-1)![1] - h], [west.at(-1)![0] - h, west.at(-1)![1] - h]), k = 0.14;
  out.push(...nearOnly(DIGITS.flatMap((d, i) => d.map(([a, b, c, e]) => { const l = Math.hypot(c! - a!, e! - b!), u = (-(e! - b!) / l) * 0.09, v = ((c! - a!) / l) * 0.09, p = (x: number, y: number): [number, number] => [0.055 + (i * 0.6 + x) * k, 1.28 + y * k]; return F.solid([p(a! + u, b! + v), p(c! + u, e! + v), p(c! - u, e! - v), p(a! - u, b! - v)], -0.04, 0.012, NUMBER); }))));
  for (const [p, q] of [[[west.at(-1)![0] + 0.23, west[0]![1] + 0.12], [west.at(-1)![0] + 0.1, west[0]![1] + 1.4]], [[east[0]![0] - 0.23, east[0]![1] + 0.12], [east[0]![0] - 0.1, east[0]![1] + 1.4]]] as const) {
    const L = line(p, q); out.push(...railing(L, 0.03, L.l - 0.03, 1.38), ...[0.02, L.l - 0.02].map((e, i) => box(L, e - 0.025, e + 0.025, -0.025, 0.025, 0.03, i ? 1.5 : 1.72, IRON)), ...nearOnly([box(L, 0.03, L.l * 0.45, -0.015, 0.015, 1.64, 1.68, IRON, 1.5), box(L, L.l * 0.45, L.l - 0.03, -0.015, 0.015, 1.46, 1.5, IRON)]));
  }
  out.push(...post(line(east.at(-1)!, FENCE.corner), Math.hypot(FENCE.corner[0] - east.at(-1)![0], FENCE.corner[1] - east.at(-1)![1]), 1.5, 0.24));
  const [m0, m1] = FENCE.low as unknown as readonly [AB, AB], low = line(m0, m1); earth(FENCE.low); out.push(...railing(low, h - 0.01, low.l - h + 0.01, 1.12), ...post(low, low.l, 1.5, 0.15));
  return out;
};
