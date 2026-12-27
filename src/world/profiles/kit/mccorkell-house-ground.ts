import type { RoofPart } from '../../appearance/profile.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { ab, BACK, BEDS, GATE, HEDGES, KERBS, LAWNS, NW, onRing, PATIO, PLAQUE, PORCH, range, SHRUBS, side, SIGN, SWELLS, WALK, WSIGN, type AB, type Hedge, type P3 } from './mccorkell-house-plan.ts';
import { bar, disc, hull, IRON, prism, slab, type Pt } from './mccorkell-house-pieces.ts';
import type { Face } from './stonework.ts';

const CONCRETE = '#a19d93', JOINT = '#87837a', PAVER = '#9c9183', LIME = '#b3aa98', LIME_DARK = '#978f7f', PALE = '#d3d5d6', BLUE = '#4f7cc4', INK = '#3a3c40';
const GREEN = [['#5f7135', '#6c8040', '#52632e'], ['#33462b', '#3d5232', '#2b3c25']] as const;

function hedge({ p, q, w, h, kind }: Hedge, n: number): RoofPart[] {
  let seed = 71 + n * 211; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: AB = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], tint = GREEN[kind], at = (s: number, t: number, y: number): P3 => [p[0] + u[0] * s - u[1] * t, p[1] + u[1] * s + u[0] * t, y];
  const k = Math.max(1, Math.round(l / 1.5)), cut = range(k + 1).map((i) => { const s = (i * l) / k, g = 0.92 + rnd() * 0.14, e = i === 0 || i === k ? 0.86 : 1; return [[-0.44, -0.1], [-0.5, 0.45], [-0.4, 0.93], [-0.15, 1], [0.15, 1], [0.4, 0.93], [0.5, 0.45], [0.44, -0.1]].map(([t, y]) => at(s, t! * w * e * g, y! * h * (e * 0.5 + 0.5) * (y! > 0.5 ? g : 1))); });
  return [
    ...range(k).map((i) => hull(tint[2], ...cut[i]!, ...cut[i + 1]!)),
    ...nearOnly(range(Math.round(l * 34)).map((): RoofPart => {
      const s = 0.05 + rnd() * (l - 0.1), side0 = rnd(), t = side0 < 0.36 ? -1 : side0 < 0.72 ? 1 : 0, y = t ? (0.15 + rnd() * 0.8) * h : h, c = at(s, t ? t * w * 0.49 : (rnd() - 0.5) * w * 0.8, y), g = 0.055 + rnd() * 0.06, m = tint[Math.floor(rnd() * 3)]!, z = rnd() * 3;
      return hull(m, ...range(4).map((i): P3 => { const a = z + (i * Math.PI) / 2; return [c[0] + g * Math.cos(a), c[1] + g * Math.sin(a), y + g * 0.6 * Math.sin(a * 2 + z)]; }), [c[0], c[1], y + g * 0.7], [c[0], c[1], y - g * 0.6]);
    })),
  ];
}
function shrub([a, b, r, h]: (typeof SHRUBS)[number], n: number): RoofPart[] {
  let seed = 37 + n * 97; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, ring = (q: number, y: number): P3[] => range(7).map((i) => { const t = (i * 2 * Math.PI) / 7 + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; });
  return [hull('#4a5530', ...ring(r * 0.35, -0.1), ...ring(r * 0.75, h * 0.5), ...ring(r * 0.55, h * 0.8), ...ring(r * 0.2, h * 0.92)), ...nearOnly(range(60).map((i): RoofPart => { const t = rnd() * 6.28, v = 0.15 + rnd() * 0.85, q = r * (1.1 - Math.abs(v - 0.55) * 0.9), g = 0.06 + rnd() * 0.06, c: P3 = [a + q * Math.cos(t), b + q * Math.sin(t), v * h]; return hull(GREEN[0][i % 3]!, ...range(4).map((k): P3 => { const u = t + (k * Math.PI) / 2; return [c[0] + g * Math.cos(u), c[1] + g * Math.sin(u), c[2] + g * 0.6 * Math.sin(u * 2)]; }), [c[0], c[1], c[2] + g * 0.8], [c[0], c[1], c[2] - g * 0.7]); }))];
}
const sign = (F: Face, code: string, name: readonly [string, string], place: readonly [string, string]): RoofPart[] => { const L = F.length, size = 0.115; return [
  bar(F, 0, L, 1.0, 2.14, 0.05, PALE, -0.05), ...[0.08, L - 0.22].map((s) => bar(F, s, s + 0.14, -0.1, 2.1, -0.05, INK, -0.13)), bar(F, -0.02, L + 0.02, -0.1, 0.18, 0.16, CONCRETE, -0.3),
  ...nearOnly([...([[code, 1.93, 0.15, BLUE], [name[0], 1.75, size, INK], [name[1], 1.59, size, INK], [place[0], 1.24, size * 0.95, INK], [place[1], 1.08, size * 0.95, INK]] as const).flatMap(([t, y, z, c]) => lettering(F, 0.06, y, z, t, c, { bold: 0.25, t: 0.03, deep: 0.05 })), bar(F, 0.06, L, 1.51, 1.53, 0.07, BLUE), bar(F, 0.06, 0.48, 1.42, 1.45, 0.07, INK), ...lettering(F, -0.02, 2.17, 0.26, 'M', BLUE, { bold: 0.22, t: -0.05, deep: 0.08 })]),
]; };
const digits = (F: Face, s: number, y: number, z: number): RoofPart[] => {
  const six: Pt[][] = [[[0.6, 0.98], [0.3, 1.02]], [[0.3, 1.02], [0.03, 0.62]], [[0.03, 0.62], [0.03, 0.2]], [[0.03, 0.2], [0.3, 0]], [[0.3, 0], [0.6, 0.2]], [[0.6, 0.2], [0.6, 0.42]], [[0.6, 0.42], [0.3, 0.6]], [[0.3, 0.6], [0.03, 0.42]]], h = 0.11;
  const draw = (at: (p: Pt) => Pt): RoofPart[] => six.map(([p, q]) => { const [u, v] = [at(p!), at(q!)], l = Math.hypot(v[0] - u[0], v[1] - u[1]), du = ((v[0] - u[0]) / l) * h, dv = ((v[1] - u[1]) / l) * h; return F.solid(([[u[0] - dv, u[1] + du], [v[0] - dv, v[1] + du], [v[0] + dv, v[1] - du], [u[0] + dv, u[1] - du]] as Pt[]).map(([m, n]) => [s + m * z, y + n * z]), 0.03, 0.08, BLUE); });
  return nearOnly([...draw(([u, v]) => [0.63 - u, 1.02 - v]), ...draw(([u, v]) => [0.95 + u, v])]);
};
const plaque = (): RoofPart[] => { const [a, b] = PLAQUE, at = (y: number, d: number): P3[] => [[a - 0.45, b + d, y], [a + 0.45, b + d, y]]; return [slab(a - 0.04, b - 0.04, a + 0.04, b + 0.04, -0.1, 0.85, IRON), hull('#5d3036', ...at(0.72, 0.24), ...at(0.77, 0.26), ...at(1.2, -0.2), ...at(1.25, -0.18)), ...nearOnly(range(6).map((i) => { const k = 0.18 + i * 0.13, y = 0.77 + 0.48 * k, d = 0.26 - 0.44 * k; return hull('#a58f7c', [a - 0.34, b + d, y + 0.004], [a + 0.34, b + d, y + 0.004], [a - 0.34, b + d - 0.03, y + 0.036], [a + 0.34, b + d - 0.03, y + 0.036], [a, b + d - 0.01, y - 0.01]); }))]; };
const TURF = '#6d8140', SOIL = '#55473a';
const lawns = (): RoofPart[] => [
  ...LAWNS.map((q): RoofPart => ({ type: 'block', outline: q.map(([a, b]) => ab(a, b)), y: 0, height: 0.05, colour: TURF })), ...BEDS.map((q): RoofPart => ({ type: 'block', outline: q.map(([a, b]) => ab(a, b)), y: 0, height: 0.075, colour: SOIL })),
  ...SWELLS.map((c) => hull(TURF, ...([[1.35, 0.035], [0.98, 0.09], [0.68, 0.125]] as const).flatMap(([r, y]) => onRing(r, 9, c, 0.4).map(([a, b]): P3 => [a, b, y])))),
  ...KERBS.flatMap(([p, q]) => [slab(18.8, p, 19.08, q, -0.1, 0.14, '#aaa59b'), ...nearOnly(range(Math.round((q - p) / 1.5)).map((i) => slab(18.79, p + i * 1.5, 19.09, p + i * 1.5 + 0.015, 0, 0.142, JOINT)))]),
];
function front(): RoofPart[] {
  const a0 = PORCH.a + PORCH.tread * (PORCH.risers - 1), { a1, b0, b1, foot } = WALK, n = 6;

  return [
    hull(CONCRETE, ...[-0.15, 0.03].flatMap((y): P3[] => [[a0 - 0.04, b0 - 0.05, y], [a0 + 1, b0, y], [a0 + 1.6, b1, y], [a0 + 0.5, foot, y], [a0 - 0.04, foot, y]])), slab(a0 + 0.9, b0, a1, b1, -0.15, 0.03, CONCRETE), ...nearOnly(range(n).map((i) => { const a = a0 + 1.7 + (i * (a1 - a0 - 1.7)) / n; return slab(a, b0, a + 0.03, b1, 0.01, 0.036, JOINT); })),
    ...HEDGES.flatMap(hedge), ...SHRUBS.flatMap(shrub),
    ...sign(side([SIGN[0], SIGN[1] + 0.46], [SIGN[0], SIGN[1] - 0.46]).F, 'H2', ['MCCORKELL', 'HOUSE'], ['2 ELMSLEY', 'PLACE']), ...sign(side([WSIGN[0], WSIGN[1] - 0.46], [WSIGN[0], WSIGN[1] + 0.46]).F, 'H', ['SULLIVAN', 'HOUSE'], ['ST JOSEPH', 'STREET']), ...digits(side([WSIGN[0], WSIGN[1] - 0.46], [WSIGN[0], WSIGN[1] + 0.46]).F, 0.22, 1.93, 0.15), ...plaque(),
  ];
}
function back(): RoofPart[] {
  const { a0, a1, b0, b1, wall, w0, strip } = PATIO, top = 0.13, l = NW.a0, step = (r: readonly [number, number, number, number], y: number): RoofPart => slab(r[0], r[1], r[2], r[3], -0.15, y, CONCRETE), hoop: AB = [-12.9, -11.7], board = side([hoop[0] - 0.685, hoop[1]], [hoop[0] + 0.685, hoop[1]]).F;
  const lines = (n: number, m: number): RoofPart[] => [...range(n - 1).map((i) => { const a = a0 + ((i + 1) * (a1 - a0)) / n; return slab(a - 0.015, b0, a + 0.015, b1, top - 0.02, top + 0.006, JOINT); }), ...range(m - 1).map((i) => { const b = b0 + ((i + 1) * (b1 - b0)) / m; return slab(a0, b - 0.015, a1, b + 0.015, top - 0.02, top + 0.006, JOINT); })];
  const F = side([l, BACK.b - 1], [l, BACK.b + 1]).F, h = 0.92, x = l - BACK.out;
  return [
    slab(a0, b0, a1, b1, -0.15, top, PAVER), ...nearOnly(lines(12, 17)), slab(a0 - wall - 0.03, w0 - 0.03, a0 + 0.03, b1 + 0.03, -0.15, 0.24, CONCRETE), { type: 'wallCourse', path: ([[a0, w0], [a0 - wall, w0], [a0 - wall, b1], [a0, b1], [a0, w0]] as AB[]).map(([a, b]) => ab(a, b)), y: 0.22, height: 0.24, depth: 0.2, colour: '#5c3a36', surface: 'brick', mortar: '#a59d92' }, slab(a0 - wall - 0.06, w0 - 0.06, a0 + 0.06, b1 + 0.06, 0.45, 0.6, CONCRETE),
    slab(a0 - wall, b1, a1, strip, -0.15, top, CONCRETE), slab(a1 - 0.02, b1 - 0.02, x - 0.45, strip, -0.15, top, CONCRETE), slab(a1, -12, a1 + 1.15, -10, -0.15, 0.14, CONCRETE),
    slab(hoop[0] - 0.07, hoop[1] - 0.72, hoop[0] + 0.07, hoop[1] - 0.58, 0, 2.9, '#8f9391'), hull('#8f9391', ...[-0.05, 0.05].flatMap((d): P3[] => [[hoop[0] + d, hoop[1] - 0.72, 2.75], [hoop[0] + d, hoop[1] - 0.58, 2.6], [hoop[0] + d, hoop[1] - 0.04, 3.35], [hoop[0] + d, hoop[1] - 0.04, 3.2]])),
    board.solid([[0, 2.9], [1.37, 2.9], ...range(7).map((i): Pt => [0.685 + 0.685 * Math.cos((i * Math.PI) / 6), 3.2 + 0.68 * Math.sin((i * Math.PI) / 6)])], -0.04, 0, '#d5d6d4'), ...nearOnly(range(10).map((i) => { const p = (k: number, r: number): AB => [hoop[0] + r * Math.cos((k * Math.PI) / 5), hoop[1] + 0.38 + r * Math.sin((k * Math.PI) / 5)]; return hull('#b0552c', ...[p(i, 0.21), p(i, 0.25), p(i + 1, 0.21), p(i + 1, 0.25)].flatMap(([a, b]): P3[] => [[a, b, 3.03], [a, b, 3.07]])); })), ...nearOnly([slab(hoop[0] - 0.1, hoop[1], hoop[0] + 0.1, hoop[1] + 0.16, 3.0, 3.08, '#b0552c')]),
    step([x, BACK.b - BACK.half, l + 0.05, BACK.b + BACK.half], BACK.top), step([x - 0.5, BACK.b - BACK.half, x + 0.05, BACK.b + BACK.half], 0.2),
    ...nearOnly([-1, 1].flatMap((k) => { const b = BACK.b + k * (BACK.half - 0.06); return [slab(x + 0.03, b - 0.02, x + 0.07, b + 0.02, BACK.top, BACK.top + h, IRON), slab(x + 0.03, b - 0.02, l, b + 0.02, BACK.top + h - 0.04, BACK.top + h, IRON), slab(x + 0.03, b - 0.012, l, b + 0.012, BACK.top + 0.45, BACK.top + 0.48, IRON)]; })), ...nearOnly([bar(F, 0.4, 1.6, BACK.top, BACK.top + 0.015, 0.7, '#3a3835', 0.1)]),
  ];
}
function gate(): RoofPart[] {
  const { b, piers, posts } = GATE, oct = (r: number, c: AB): AB[] => onRing(r, 8, c, Math.PI / 8), PLATE = '#8f8c84';
  const pier = (a: number): RoofPart[] => {
    const c: AB = [a, b], lens = (r: number, y0: number, y1: number, col: string): RoofPart => prism(oct(r, c), y0, y1, col), S = side([a - 0.13, b + 0.31], [a + 0.13, b + 0.31]).F;
    return [
      slab(a - 0.45, b - 0.45, a + 0.45, b + 0.45, -0.2, 0.12, LIME_DARK), lens(0.42, 0.1, 0.34, LIME), hull(LIME, ...oct(0.42, c).map(([p, q]): P3 => [p, q, 0.34]), ...oct(0.34, c).map(([p, q]): P3 => [p, q, 0.46])), lens(0.335, 0.4, 1.86, LIME), lens(0.39, 1.8, 1.9, LIME), lens(0.36, 1.88, 2.22, LIME), lens(0.44, 2.2, 2.34, LIME), hull(LIME, ...oct(0.44, c).map(([p, q]): P3 => [p, q, 2.34]), ...oct(0.2, c).map(([p, q]): P3 => [p, q, 2.44])),
      lens(0.09, 2.42, 2.52, INK), hull('#aab3ad', ...oct(0.12, c).map(([p, q]): P3 => [p, q, 2.5]), ...oct(0.23, c).map(([p, q]): P3 => [p, q, 2.76]), ...oct(0.24, c).map(([p, q]): P3 => [p, q, 2.82])),
      ...nearOnly([...[0.85, 1.32].map((y) => lens(0.338, y, y + 0.012, LIME_DARK)), ...[-1, 1].flatMap((k) => { const G = k > 0 ? S : side([a + 0.13, b - 0.31], [a - 0.13, b - 0.31]).F; return [G.solid([[0.02, 1.95], [0.24, 1.95], [0.24, 2.15], [0.02, 2.15]], 0, 0.035, LIME_DARK), ...range(4).map((i) => { const q = (i * Math.PI) / 2 + Math.PI / 4; return G.solid(disc(0.13 + 0.05 * Math.cos(q), 2.05 + 0.05 * Math.sin(q), 0.035, 6), 0.02, 0.06, LIME); })]; })]),
    ];
  };
  const post = (a: number, b: number = GATE.b): RoofPart[] => {
    const r = 0.17, sq = (d: number, y0: number, y1: number, e = d): RoofPart => hull(IRON, ...[-1, 1].flatMap((i) => [-1, 1].flatMap((j): P3[] => [[a + i * d, b + j * d, y0], [a + i * e, b + j * e, y1]])));
    return [
      slab(a - 0.43, b - 0.43, a + 0.43, b + 0.43, -0.2, 0.11, PLATE), ...[-1, 1].flatMap((i) => [-1, 1].map((j) => slab(a + i * r - 0.03, b + j * r - 0.03, a + i * r + 0.03, b + j * r + 0.03, 0.1, 1.86, IRON))), sq(0.25, 1.84, 1.92), sq(0.2, 1.92, 2.04, 0.05),
      ...nearOnly([...[0.12, 0.95, 1.52].map((y) => sq(0.21, y, y + 0.05)), sq(0.04, 2.02, 2.16, 0.015), sq(0.012, 0.15, 1.84)]),
    ];
  };
  const leaf = (p: AB, q: AB, low: number, high: number, crest: boolean): RoofPart[] => {
    const F = side(p, q).F, L = F.length, n = 8, top = (s: number): number => low + (high - low) * (1 - s / L) ** 2, bars = Math.round(L / 0.16), t = 0.02;
    const swoop = (d: number, w: number): RoofPart[] => range(n).map((i) => { const [u, v] = [(i * L) / n, ((i + 1) * L) / n], pts: Pt[] = [[u, top(u) - d], [v, top(v) - d], [v, top(v) - d + w], [u, top(u) - d + w]]; return F.solid(pts, -t, t, IRON); });
    return [
      bar(F, 0, L, 0.2, 0.27, 0.028, IRON, -0.028), ...swoop(0, 0.055), bar(F, -0.03, 0.03, 0.12, high + 0.1, 0.03, IRON, -0.03), bar(F, L - 0.03, L + 0.03, 0.12, low + 0.1, 0.03, IRON, -0.03),
      ...nearOnly([...swoop(0.16, 0.035), ...range(bars - 1).flatMap((i) => { const s = ((i + 1) * L) / bars, y = top(s); return [bar(F, s - 0.011, s + 0.011, 0.14, y + 0.12, 0.011, IRON, -0.011), F.solid([[s - 0.03, y + 0.13], [s, y + 0.1], [s + 0.03, y + 0.13], [s, y + 0.23]], -0.012, 0.012, IRON)]; }), ...(crest ? [F.solid(disc(L - 0.02, 0.62, 0.21, 8), -0.045, 0.045, IRON), F.solid(disc(L - 0.02, 0.62, 0.13, 8), -0.055, 0.055, '#8a7440')] : [])]),
    ];
  };
  const [l, r] = posts, [w, e] = piers;
  return [...piers.flatMap(pier), ...posts.flatMap((a) => post(a)), ...leaf([l + 0.22, b - 0.1], [l - 0.02, b - 2.65], 0.98, 1.6, true), ...leaf([r - 0.22, b - 0.1], [r + 0.02, b - 2.65], 0.98, 1.6, false), ...leaf([w + 0.36, b - 0.1], [w + 0.5, b - 1.0], 1.5, 1.52, false), ...leaf([e - 0.36, b - 0.1], [e - 0.5, b - 1.0], 1.5, 1.52, false)];
}
export const grounds = (): RoofPart[] => [...lawns(), ...front(), ...back(), ...gate()];
