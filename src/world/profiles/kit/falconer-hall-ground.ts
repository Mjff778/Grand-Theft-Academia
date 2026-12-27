import type { RoofPart } from '../../appearance/profile.ts';
import { ab, BACK_PAD, DECK, FENCES, FLOOR, GARDEN_STEPS, HEDGES, LAWNS, PORCH, RAILS, RAMP, side, SIGNS, TERRACE, TREADS, WING, type AB } from './falconer-hall-plan.ts';
import { bar, CONCRETE, course, fence, hull, IRON, PLASTERED, range, slab, WORN } from './falconer-hall-pieces.ts';
import { letters } from './baldwin-north-pieces.ts';
import { nearOnly } from './near-only.ts';

const STEP = '#a9a49a', INNER = '#7f827f', FLAG = '#a6a59f';
const GREEN = ['#3f5230', '#455834'] as const, RED = ['#4a302c', '#523531'] as const, TURF = '#788147', JUNIPER = '#4b6236', DARK = '#33452b';
const RED_LEAVES = ['#68433b', '#5a3a33', '#7a5147', '#432a27'], GREEN_LEAVES = ['#506540', '#5c7148', '#3a4c2c', '#67794f'];

function steps(): RoofPart[] {
  const P = PORCH, broad = TREADS.filter((t) => t.half > 1), inner = TREADS.filter((t) => t.half < 1), last = broad[0]!;
  return [
    slab(P.door, P.b - P.half, P.landing, P.b + P.half, FLOOR - 0.16, FLOOR, INNER), ...inner.map((t) => slab(P.door + 0.1, P.b - t.half, t.a, P.b + t.half, 0.02, t.y, INNER)), ...broad.map((t) => slab(P.door + 0.1, P.b - Math.min(t.half, 5), t.a, P.b + t.half, 0, t.y, STEP)),
    ...nearOnly(broad.map((t) => slab(t.a - 0.06, P.b - t.half - 0.005, t.a + 0.02, P.b + t.half + 0.005, t.y - 0.055, t.y + 0.003, WORN))),
    slab(last.a + 0.7, P.b - 2.5, 16.6, P.b + 2.4, 0, 0.035, FLAG),
    ...fence([[13.9, P.b - 0.78, 0.62], [14.75, P.b - 0.95, 0.45], [15.5, P.b - 1.35, 0.15]], 0.95, IRON, { pitch: 9, foot: 0.9, thick: 0.02 }),
  ];
}

function deck(): RoofPart[] {
  const D = DECK, R = RAMP, y = D.y, rail = (path: readonly (readonly [number, number, number])[]): RoofPart[] => fence(path, 0.98, IRON, { pitch: 0.13, foot: 0.12, thick: 0.022 });
  return [
    slab(10.2, D.b0, D.a1, D.b1, 0, y, CONCRETE), slab(-0.3, 18.65, 10.3, D.b1, 0, y, CONCRETE),
    hull(CONCRETE, ...([R.b0, R.b1] as const).flatMap((b) => [[D.a1 - 0.02, b, 0], [D.a1 - 0.02, b, y], [D.a1 + 0.12, b, y], [R.a1, b, 0], [R.a1, b, 0.02]] as const)),
    ...rail([[D.a1 - 0.1, D.b1 - 0.1, y], [D.a1 - 0.1, R.b1, y], [R.a1 - 0.1, R.b1, 0.03]]), ...rail([[D.a1 - 0.1, D.b0 + 0.05, y], [D.a1 - 0.1, R.b0, y], [R.a1 - 0.1, R.b0, 0.03]]), ...rail([[11.2, D.b0 + 0.05, y], [D.a1 - 0.1, D.b0 + 0.05, y]]), ...rail([[-0.2, D.b1 - 0.1, y], [D.a1 - 0.1, D.b1 - 0.1, y]]),
    slab(12.6, 10.3, 13, 11.3, 0, 0.75, '#8d9290'),
  ];
}

function terrace(): RoofPart[] {
  const T = TERRACE, G = GARDEN_STEPS, y = T.y, rise = y / G.n, sides: AB[][] = [[[T.a0, WING.b1 - 0.1], [T.a0, T.b], [G.a0, T.b]], [[G.a1, T.b], [T.a1, T.b], [T.a1, 13.4]]];
  const rail = (path: readonly (readonly [number, number, number])[]): RoofPart[] => fence(path, 0.92, IRON, { pitch: 0.13, foot: 0.1, thick: 0.022 });
  return [
    slab(T.a0 + 0.1, WING.b1 - 0.02, T.a1 - 0.1, T.b - 0.1, y - 0.12, y, FLAG), ...sides.flatMap((r) => [course(r, 0, y + 0.02, 0.03, PLASTERED, { depth: 0.3 }), course(r, y + 0.02, y + 0.12, 0.07, WORN, { depth: 0.3 })]),
    ...rail([[T.a0 + 0.1, 15.2, y + 0.1], [T.a0 + 0.1, T.b - 0.08, y + 0.1], [G.a0, T.b - 0.08, y + 0.1]]), ...rail([[G.a1, T.b - 0.08, y + 0.1], [T.a1 - 0.08, T.b - 0.08, y + 0.1], [T.a1 - 0.08, 13.5, y + 0.1]]),
    ...range(G.n - 1).map((i) => slab(G.a0, T.b - 0.05, G.a1, T.b + G.tread * (i + 1), 0, y - rise * (i + 1), STEP)), slab(G.a0, T.b - 0.35, G.a1, T.b + 0.02, 0, y + 0.002, STEP),
    ...[G.a0 + 0.05, G.a1 - 0.05].flatMap((a) => rail([[a, T.b, y], [a, T.b + G.tread * (G.n - 1), rise]])),
  ];
}

function back(): RoofPart[] {
  const B = BACK_PAD;
  return [slab(B.a0, B.b0, B.a1 - 0.02, B.b1, 0, 0.1, CONCRETE), ...RAILS.flatMap((r) => fence(r.map(([a, b]) => [a, b, 0.02] as const), 1.02, IRON, { pitch: 1.55, width: 0.045, foot: 0.45, thick: 0.024, rail: 0.05 }))];
}

function lawn(): RoofPart[] {
  const turf = LAWNS.map((q) => hull(TURF, ...[0, 0.05].flatMap((y) => q.map(([a, b]) => [a, b, y] as const))));
  return FENCES.flatMap(([p, q]): RoofPart[] => {
    const F = side(p, q).F, n = Math.max(1, Math.round(F.length / 2.7)), w = F.length / n, tall = 0.74;
    return range(n).flatMap((i): RoofPart[] => { const l = i * w + 0.05, r = (i + 1) * w - 0.05; return [bar(F, l, r, tall - 0.045, tall, 0.024, IRON, -0.024), ...nearOnly([bar(F, l, r, 0.4, 0.44, 0.02, IRON, -0.02), bar(F, l, l + 0.045, 0, tall, 0.024, IRON, -0.024), ...[(l + r) / 2 - 0.16, (l + r) / 2 + 0.12, r - 0.045].map((s) => bar(F, s, s + 0.045, 0, tall, 0.024, IRON, -0.024))])]; });
  }).concat(turf);
}

function shrub(a: number, b: number, ra: number, rb: number, h: number, colour: string, k = 0): RoofPart[] {
  const ring = (f: number, y: number, n = h > 1 ? 11 : 7, turn = 0) => range(n).map((i) => { const q = (2 * Math.PI * (i + k + turn)) / n, g = f * (0.92 + 0.16 * Math.abs(Math.sin(i * 2.4 + k * 9))); return [a + ra * g * Math.cos(q), b + rb * g * Math.sin(q), y] as const; });
  const tufts = range(Math.round(26 + 34 * ra * (rb + h))).map((i) => {
    const q = i * 2.39996 + k * 7, v = 0.06 + 0.92 * ((i * 0.754878 + k) % 1), g = 0.94 * (v < 0.4 ? 0.78 + 0.55 * v : Math.sqrt(1 - ((v - 0.4) / 0.66) ** 2)), l = 0.1 + 0.07 * ((i * 0.382) % 1), c = Math.cos(q), d = Math.sin(q), t = i * 1.7, p = [a + ra * g * c, b + rb * g * d, h * v] as const;
    return hull(GREEN_LEAVES[i % 4]!, ...range(4).map((j) => { const u = t + j * 1.5708; return [p[0] - d * l * Math.cos(u), p[1] + c * l * Math.cos(u), p[2] + l * Math.sin(u) * 0.8] as const; }), [p[0] + c * l * 0.7, p[1] + d * l * 0.7, p[2] + l * 0.45] as const, [p[0] - c * l * 0.8, p[1] - d * l * 0.8, p[2] - l * 0.3] as const);
  });
  return [hull(colour, ...ring(0.78, 0), ...ring(1, h * 0.4, h > 1 ? 11 : 7, 0.4), ...ring(0.8, h * 0.78), ...ring(0.36, h, h > 1 ? 7 : 5)), ...nearOnly(tufts)];
}
function planting(): RoofPart[] {
  const hedges = HEDGES.flatMap(({ from: p, to: q, w, h, red }): RoofPart[] => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 1.15), u: AB = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], tint = red ? RED : GREEN, leaves = red ? RED_LEAVES : GREEN_LEAVES;
    const at = (s: number, d: number, y: number) => [p[0] + u[0] * s - u[1] * d, p[1] + u[1] * s + u[0] * d, y] as const, plan = (s: number, d: number): AB => { const c = at(s, d, 0); return [c[0], c[1]]; };
    const lengths = range(n).map((i) => { const s0 = (i * l) / n, s1 = ((i + 1) * l) / n + 0.02, g = w / 2 - 0.05 + 0.04 * ((i * 0.618) % 1), y = h - 0.06 + 0.07 * ((i * 0.382) % 1); return hull(tint[i % 2]!, ...[s0, s1].flatMap((s) => [at(s, -g * 0.86, 0), at(s, g * 0.86, 0), at(s, -g, h * 0.4), at(s, g, h * 0.4), at(s, -g, y - 0.12), at(s, g, y - 0.12), at(s, -g * 0.72, y), at(s, g * 0.72, y)])); });
    const e = w / 2 + 0.01, corners = [plan(0, e), plan(l, e), plan(l, -e), plan(0, -e)], faces = corners.map((c, i) => { const F = side(c, corners[(i + 1) % 4]!).F; return { left: F.at(0, 0), right: F.at(F.length, 0), y0: 0.03, y1: h - 0.05 }; });
    const tufts = range(Math.round(l * w * 11)).map((i) => { const s = l * ((i * 0.618034) % 1), d = e * 0.88 * (2 * ((i * 0.754878) % 1) - 1), r = 0.1 + 0.05 * ((i * 0.382) % 1), t = i * 2.4, y = h - 0.05 - 0.07 * Math.abs(d / e); return hull(leaves[i % 3]!, ...range(4).map((k) => at(s + r * Math.cos(t + k * 1.57), d + r * Math.sin(t + k * 1.57), y + 0.02 * (k % 2))), at(s, d, y + r * 0.7), at(s, d, y - 0.06)); });
    return [...lengths, { type: 'flecks', faces, density: 60, size: 0.17, colours: leaves, out: 0.02 }, ...nearOnly(tufts)];
  });
  return [...hedges, ...([[17.2, 9.0, 1.0, 0.9, 0.85, JUNIPER], [18.1, 7.3, 0.85, 0.8, 0.6, JUNIPER], [18.4, 5.4, 0.8, 1.0, 1.25, JUNIPER], [17.9, 3.3, 0.7, 0.9, 0.55, JUNIPER], [16.3, 1.9, 0.9, 0.8, 0.55, DARK], [14.6, 0.2, 0.7, 1.2, 0.55, JUNIPER], [14.5, -1.7, 0.55, 0.7, 0.5, DARK], [16, 9.9, 1.15, 1.1, 1.5, '#41583a'], [13.6, 10.9, 0.5, 0.6, 0.9, JUNIPER]] as const).flatMap(([a, b, ra, rb, h, c], i) => shrub(a, b, ra, rb, h, c, i * 0.37))];
}

function signs(): RoofPart[] {
  return SIGNS.flatMap(({ at: [a, b], along }, k): RoofPart[] => {
    const P = '#4c5a5e', face = '#d5d8d6', wide = k ? 1.15 : 1.0, top = k ? 1.75 : 1.65, l: AB = along === 'b' ? [a, b + wide / 2] : [a - wide / 2, b], r: AB = along === 'b' ? [a, b - wide / 2] : [a + wide / 2, b];
    return [l, r].flatMap((p, i): RoofPart[] => {
      const F = side(p, i ? l : r).F, w = F.length, text = (y: number, size: number, t: string): RoofPart[] => letters(F, w / 2, y, size, t, '#2f4a5a', 0.036, w - 0.12);
      return [...(i ? [] : [bar(F, -0.06, 0.02, 0, top + 0.08, 0.05, P, -0.05), bar(F, w - 0.02, w + 0.06, 0, top + 0.08, 0.05, P, -0.05), bar(F, 0.02, w - 0.02, 0.62, top, 0.03, face, -0.03)]), ...text(top - 0.3, 0.1, 'FALCONER HALL'), ...text(top - 0.5, 0.07, 'FACULTY OF LAW'), bar(F, 0.08, w - 0.08, top - 0.12, top - 0.09, 0.036, '#5b7f93', 0)];
    });
  });
}
export const grounds = (): RoofPart[] => [...steps(), ...deck(), ...terrace(), ...back(), ...lawn(), ...planting(), ...signs()];
