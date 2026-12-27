import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, BLACK, CONCRETE, EDGE, even, FRAME, GRANITE, on3, pipe, prism, range, run, slab, STEEL, uprights } from './woodsworth-college-residence-pieces.ts';
import { PLINTH, RAMP, REVEAL, SIGN, SKYLIGHT, SW, TABLES, W, wall, WS, YARD, type AB } from './woodsworth-college-residence-plan.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';

const at3 = ([a, b]: AB, y: number): CrystalPoint => on3(a, b, y);
export function yard(): RoofPart[] {
  const { w, n, s, y, riser, tread } = YARD, foot = (k: number): number => w - tread * (3 - k), inner = W + REVEAL - 0.02;
  const steps = [0, 1, 2].map((k) => slab(foot(k), n + 0.02 * k, w + 0.15, s + tread * (3 - k) * 0.6, 0, riser * (k + 1), CONCRETE));
  const { n: rn, s: rs, flat, foot: end } = RAMP;
  return [
    ...steps, ...nearOnly([0, 1, 2, 3].map((k) => slab(foot(k) - 0.01, n + 0.02 * k, foot(k) + 0.03, s + tread * (3 - k) * 0.6, riser * (k + 1) - 0.035, riser * (k + 1) + 0.006, EDGE))),
    slab(w, n, inner, WS - REVEAL + 0.02, 0, y, CONCRETE), slab(w, WS - REVEAL, SW + REVEAL - 0.02, s, 0, y, CONCRETE),
    slab(w + 0.35, n + 0.35, W - 0.15, 15.3, y - 0.1, y + 0.03, '#6f7d4b'), slab(w + 0.5, 15.6, W - 0.15, 19.9, y - 0.1, y + 0.015, '#7c8386'),
    ...nearOnly([...range(14).map((i) => slab(w + 0.5, 15.75 + i * 0.3, W - 0.15, 15.8 + i * 0.3, y, y + 0.022, '#565c5f')), ...range(26).map((i) => { const a = -27.9 + 1.4 * ((i * 0.37) % 1), b = -2.6 + i * 0.69; return prism([[a - 0.16, b], [a, b - 0.17], [a + 0.18, b], [a, b + 0.15]], y, y + 0.24, i % 3 ? '#77874a' : '#8b9458'); })]),
    slab(-25.6, s - 0.05, flat, rs, 0, y, CONCRETE), { type: 'crystal', colour: CONCRETE, corners: [rn, rs].flatMap((b) => [on3(flat - 0.02, b, y), on3(flat - 0.02, b, 0), on3(end, b, 0.015), on3(end, b, 0)]) },
    slab(w - 0.9, s + 0.75, -25.5, s + 1.15, 0, 0.62, GRANITE),
    ...nearOnly([
      ...rail([[w - 1, s + 0.35, 0], [w + 0.35, s + 0.35, y], [-26.4, s + 0.35, y]]),
      ...rail([[-25.5, rs - 0.08, y], [flat, rs - 0.08, y], [end, rs - 0.08, 0.02]]),
      slab(-28.5, 12.4, -28.42, 13.5, y, 1.95, '#b9bdbc'), slab(-28.53, 12.45, -28.4, 13.45, 1.25, 1.85, '#dfe1df'),
    ]),
  ];
}
function rail(places: readonly (readonly [a: number, b: number, y: number])[]): RoofPart[] {
  const head = places.map(([a, b, y]) => on3(a, b, y + 0.92));
  return [...run(head, 0.028, STEEL), ...places.slice(1).flatMap(([a1, b1, y1], i) => { const [a0, b0, y0] = places[i]!, n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / 1.6)); return range(n + 1).map((k) => { const q = k / n, a = a0 + (a1 - a0) * q, b = b0 + (b1 - b0) * q, y = y0 + (y1 - y0) * q; return pipe(on3(a, b, y - 0.02), on3(a, b, y + 0.92), 0.024, STEEL, 4); }); })];
}
export function pavement(): RoofPart[] {
  const wedge = (ring: readonly AB[], ys: readonly number[], grow = 0.05): RoofPart => ({ type: 'crystal', colour: GRANITE, corners: ring.flatMap(([a, b], i) => { const [ca, cb] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k]!, 0) / ring.length) as [number, number], g = 1 + grow / 0.6, h = 1 + grow / 7; return [at3([ca + (a - ca) * g, cb + (b - cb) * h], 0.14), at3([ca + (a - ca) * (g - 0.12), cb + (b - cb) * h], ys[i]!)]; }) });
  const F = wall(SIGN[0]!, SIGN[3]!, SIGN[1]!), text = 'UNIVERSITY OF TORONTO', size = 0.36, s = (F.length - textWidth(text, size)) / 2;
  const [p0, p1, p2, p3] = PLINTH as readonly [AB, AB, AB, AB], mid: AB = [(p0[0] + p1[0] + p2[0] + p3[0]) / 4 + 0.05, (p0[1] + p1[1] + p2[1] + p3[1]) / 4 + 0.9];
  const H = 7.2, leg = (i: number, y: number): CrystalPoint => { const q = 1 - y / (H * 1.12), c = Math.PI / 4 + (i * Math.PI) / 2; return on3(mid[0] + 0.52 * q * Math.cos(c), mid[1] + 0.52 * q * Math.sin(c), 0.9 + y); };
  return [
    wedge(SIGN, [1.28, 1.28, 1.18, 1.18]), wedge(PLINTH, [0.88, 0.88, 1, 1]),
    ...nearOnly(lettering(F, s, 0.55, size, text, '#665c51', { t: 0.08, deep: 0.03, bold: 0.12 })), uprights(F, even(0, F.length, 5).slice(1, 5), 0.16, 1.2, 0.07, '#7b6d5f', 0.03),
    prism(range(8).map((i) => [mid[0] + 0.62 * Math.cos((i * Math.PI) / 4), mid[1] + 0.62 * Math.sin((i * Math.PI) / 4)] as const), 0.85, 1.1, CONCRETE),
    ...range(4).map((i) => pipe(leg(i, 0), leg(i, H), 0.075, BLACK, 4)), ...nearOnly(range(9).flatMap((k) => range(4).map((i) => pipe(leg(i, 0.5 + k * 0.78), leg((i + 1) % 4, 0.5 + k * 0.78), 0.04, BLACK, 4)))),
  ];
}
export function court(): RoofPart[] {
  const { w, e, n, s, top } = SKYLIGHT, glass = wall([w, s], [e, s], [6, 15.6]);
  const bench = (a: number, b: number, l: number): RoofPart[] => [slab(a - 0.24, b, a + 0.24, b + l, 0.1, 0.45, CONCRETE), slab(a - 0.16, b + 0.1, a + 0.16, b + l - 0.1, 0, 0.1, FRAME)];
  const planter = (a: number, b: number): RoofPart[] => [slab(a - 0.45, b - 0.45, a + 0.45, b + 0.45, 0, 0.75, CONCRETE), ...nearOnly(range(9).map((i): RoofPart => { const q = (i * 2 * Math.PI) / 9, r = i % 2 ? 0.3 : 0.62; return { type: 'crystal', colour: i % 3 ? '#8d9a45' : '#8a6a58', corners: [on3(a - 0.1, b - 0.1, 0.7), on3(a + 0.1, b - 0.1, 0.7), on3(a, b + 0.12, 0.7), on3(a + r * Math.cos(q), b + r * Math.sin(q), 1.25 + (i % 3) * 0.12)] }; }))];
  return [
    slab(w - 0.06, n - 0.06, e + 0.06, s + 0.06, 0, top + 0.02, FRAME),
    { type: 'crystal', colour: FRAME, corners: [on3(w, n, top), on3(e, n, top), on3(w, s, top), on3(e, s, top), on3(w, n, top + 0.22), on3(e, n, top + 0.22), on3(w, s, top + 0.03), on3(e, s, top + 0.03)], glass: '#6fa5ab', bands: range(8).map((i) => { const a = w + (i + 0.5) * ((e - w) / 8); return { from: on3(a, n + 0.05, top + 0.215), to: on3(a, s - 0.05, top + 0.035), width: (e - w) / 8 - 0.09 }; }) },
    ...nearOnly([bar(glass, 0, glass.length, 0, 0.05, 0.1, EDGE)]),
    ...bench(-9.7, 11.4, 2.6), ...bench(-9.7, 17.6, 2.6), ...bench(-9.7, 21.4, 2.2), ...planter(-9.8, 14.8), ...planter(-9.8, 20.8), ...planter(-3.2, 10.2),
    ...TABLES.flatMap(([a, b], i) => {
      const t = 0.5 + i * 0.7, on = (r: number, q: number, y: number): CrystalPoint => on3(a + r * Math.cos(q + t), b + r * Math.sin(q + t), y);
      return [
        prism(range(10).map((k) => [a + 0.62 * Math.cos((k * Math.PI) / 5), b + 0.62 * Math.sin((k * Math.PI) / 5)] as const), 0.7, 0.78, '#8d8f8d'), slab(a - 0.4, b - 0.4, a + 0.4, b + 0.4, 0, 0.7, '#6d7173'), pipe(on3(a, b, 0.7), on3(a, b, 2.75), 0.045, BLACK),
        ...[0, 1].map((k): RoofPart => ({ type: 'crystal', colour: '#c4cde2', corners: [on(0.1, k * Math.PI + Math.PI / 2, 2.55), on(0.1, k * Math.PI - Math.PI / 2, 2.55), on(1.5, k * Math.PI + 0.62, 2.95), on(1.5, k * Math.PI - 0.62, 2.95), on(0.1, k * Math.PI + Math.PI / 2, 2.6), on(1.5, k * Math.PI + 0.62, 3)] })),
        ...nearOnly(range(3).flatMap((k) => { const q = (k * 2 * Math.PI) / 3 + t; return [prism(range(6).map((j) => [a + 1.15 * Math.cos(q) + 0.2 * Math.cos((j * Math.PI) / 3), b + 1.15 * Math.sin(q) + 0.2 * Math.sin((j * Math.PI) / 3)] as const), 0.42, 0.47, '#5c5f60'), pipe(on3(a + 1.15 * Math.cos(q), b + 1.15 * Math.sin(q), 0), on3(a + 1.15 * Math.cos(q), b + 1.15 * Math.sin(q), 0.42), 0.03, BLACK)]; })),
      ];
    }),
  ];
}
