import type { RoofPart } from '../../appearance/profile.ts';
import { ab, BENCH, COURT, ev, FENCES, FLOOR_B0 as PLAN_B0, GATES, LAWN, PLANTERS, POSTS, rect, SEATS, SHRUBS, side, SIGN, TREADS, WING, type AB } from './flavelle-house-plan.ts';
import { bar, BRICK, CONCRETE, disc, fence, GREEN, hull, IRON, MORTAR, prism, range, STONE, WORN, type P3 } from './flavelle-house-pieces.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const GRANITE = '#a9a69d', PAVING = '#8b8a86', EARTH = '#4a3d33', BLUE = '#4f7488', RAIL = '#647a8a', FRAME = '#6f8580';

const steps = (): RoofPart[] => [...[[0, 0.12], [1, 0.24]].map(([k, y]): RoofPart => prism(rect(TREADS[2 - k!]!.a, PLAN_B0 - 0.1, WING.a0, PLAN_B0 + 0.1), -0.1, y! - 0.005, GRANITE)), ...TREADS.flatMap(({ a, b1, y }, i): RoofPart[] => {
  const FLOOR_B0 = PLAN_B0 - 0.1;
  const slab = (o: AB[], colour: string): RoofPart => ({ type: 'block', outline: o.map(([p, q]) => ab(p, q)), y: y - 0.12, height: 0.12, colour });
  return i ? [slab(rect(a, FLOOR_B0, TREADS[i - 1]!.a, b1), GRANITE), slab(rect(TREADS[i - 1]!.a, TREADS[i - 1]!.b1, WING.a0 - 2.47, b1), GRANITE)]
    : [slab(rect(a, FLOOR_B0, WING.a0, LAWN.cols[0] + 3.6), PAVING), slab(rect(a, LAWN.cols[0] + 3.6, WING.a0 - 2.47, b1), PAVING), ...nearOnly([hull(GRANITE, ...rect(a - 0.012, FLOOR_B0, a + 0.34, b1).flatMap(([p, q]): P3[] => [[p, q, y - 0.12], [p, q, y + 0.006]])), hull(GRANITE, ...rect(a, b1 - 0.34, WING.a0 - 2.47, b1 + 0.012).flatMap(([p, q]): P3[] => [[p, q, y - 0.12], [p, q, y + 0.006]]))])];
})];

function level(p: AB, q: AB, y: number, h: number): RoofPart[] {
  const F = side(p, q).F, L = F.length, n = Math.max(1, Math.round(L / 1.3));
  return [...range(n + 1).map((i) => bar(F, (i * L) / n - 0.03, (i * L) / n + 0.03, y, y + h, 0.03, RAIL, -0.03)), bar(F, 0, L, y + h - 0.05, y + h, 0.03, RAIL, -0.03), ...nearOnly(range(4).map((i) => bar(F, 0, L, y + 0.08 + i * 0.195, y + 0.125 + i * 0.195, 0.018, RAIL, -0.018)))];
}
function court(): RoofPart[] {
  const { a0, b0, b1, gap0, gap1, wall } = COURT, w = 0.45, low = (o: AB[]): RoofPart => prism(o, -0.3, wall, CONCRETE), g0 = -20.25, g1 = -17.95, n = 5, B0 = -17.4, B1 = -12.75;
  const slope = (b: number): P3[] => [[g0, b, 0.42], [g1, b, 1.28], [g1, b, 0]];
  return [
    low([[a0, b0 + 0.5], [a0 + 0.5, b0], [a0 + 0.62, b0 + w], [a0 + w, b0 + 0.62]]), low(rect(a0, b0 + 0.5, a0 + w, gap0)), low(rect(a0, gap1, a0 + w, b1 - 0.02)), low(rect(a0 + 0.5, b0, -14.7, b0 + w)), low(rect(a0 + w, gap0 - w, -17.7, gap0)), low(rect(a0 + w, gap1, -17.9, gap1 + 0.3)),
    prism(rect(a0 + w, b0 + w, WING.a0 - 0.02, gap0 - w), 0, 0.14, EARTH), prism(rect(a0 + w, gap1 + 0.3, WING.a0 - 0.02, b1 - 0.02), 0, 0.14, EARTH),
    hull(FRAME, ...slope(B0), ...slope(B1), [g0, B0, 0], [g0, B1, 0]), ...range(n).map((i) => { const p = B0 + 0.06 + (i * (B1 - B0 - 0.12)) / n, q = p + (B1 - B0 - 0.12) / n - 0.08, y = (a: number): number => 0.42 + ((a - g0) * 0.86) / (g1 - g0) + 0.012; return hull(BLUE, ...[p, q].flatMap((b): P3[] => [[g0 + 0.09, b, y(g0 + 0.09)], [g1 - 0.09, b, y(g1 - 0.09)], [g0 + 0.09, b, y(g0 + 0.09) - 0.03], [g1 - 0.09, b, y(g1 - 0.09) - 0.03]])); }),
    hull(CONCRETE, ...[B1, B1 + 0.2].flatMap((b): P3[] => [[g0 - 0.35, b, 0], [g0 - 0.35, b, 0.42], [g1 + 0.1, b, 1.42], [g1 + 0.1, b, 0]])),
    ...([[[a0 + 0.24, gap1 + 0.05], [a0 + 0.24, -8.4]], [[a0 + 0.24, -8.4], [-18.2, -8.4]], [[-18.2, -8.4], [-18.2, gap1 + 0.05]]] as [AB, AB][]).flatMap(([p, q]) => level(p, q, wall - 0.05, 0.95)),
    ...[[-19.9, -20.6, 0.55, 0.7, 1], [-18.2, -21, 0.6, 0.8, 0], [-16.5, -20.8, 0.6, 0.75, 1], [-20.2, -18.9, 0.45, 0.6, 0], [-16.6, -18.6, 0.6, 0.9, 0], [-19.9, -7.4, 0.55, 0.8, 0], [-18.6, -6.9, 0.6, 0.85, 1], [-17.2, -7.6, 0.5, 0.6, 0]].flatMap(([a, b, r, h, k], i) => shrub([a!, b!], r!, h!, k as 0 | 1, i + 40)),
  ];
}

const seats = (): RoofPart[] => SEATS.flatMap(({ a0, a1, b }): RoofPart[] => {
  const n = Math.round((a1 - a0) / 1.75), l = (a1 - a0) / n;
  return [prism(rect(a0, b - 0.24, a1, b + 0.24), -0.3, 0.45, '#bdb7a9'), ...nearOnly(range(n + 1).map((i) => { const a = Math.min(a1 - 0.02, Math.max(a0 + 0.02, a0 + i * l)); return prism(rect(a - 0.025, b - 0.255, a + 0.025, b + 0.255), 0.16, 0.462, '#33332f'); }))];
});

function post([a, b]: AB): RoofPart[] {
  const ring = (r: number, y: number, n = 8): P3[] => range(n).map((i) => { const q = ((i + 0.5) * 2 * Math.PI) / n; return [a + r * Math.cos(q), b + r * Math.sin(q), y]; }), PALE = '#d5cfb6';
  return [
    prism(rect(a - 0.45, b - 0.45, a + 0.45, b + 0.45), -0.3, 0.12, CONCRETE), hull(GREEN, ...ring(0.27, 0.12), ...ring(0.25, 0.32)), hull(GREEN, ...ring(0.17, 0.32), ...ring(0.12, 1.0)), hull(GREEN, ...ring(0.08, 1.0), ...ring(0.055, 3.5)),
    { ...hull(GREEN, ...ring(0.17, 3.62, 4), ...ring(0.36, 4.12, 4)), colour: PALE }, hull(GREEN, ...ring(0.4, 4.12, 4), ...ring(0.4, 4.17, 4), ...ring(0.14, 4.42, 4)),
    ...nearOnly([hull(GREEN, ...ring(0.13, 0.98), ...ring(0.13, 1.06)), hull(GREEN, ...ring(0.09, 3.44), ...ring(0.18, 3.62, 4)), hull(GREEN, ...ring(0.05, 4.4), ...ring(0.02, 4.66)), ...range(4).map((i) => { const [p, q] = [ring(0.175, 3.62, 4)[i]!, ring(0.37, 4.12, 4)[i]!], e = 0.022; return hull(GREEN, ...[p, q].flatMap(([x, z, y]): P3[] => [[x - e, z - e, y], [x + e, z - e, y], [x + e, z + e, y], [x - e, z + e, y]])); })]),
  ];
}

function shrub([a, b]: AB, r: number, h: number, kind: 0 | 1 | 2, n: number): RoofPart[] {
  let seed = 97 + n * 131; const rnd = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, tint = [['#33462b', '#3d5231', '#2b3b25'], ['#6f8a35', '#7f9a3f', '#5d762f'], ['#3a5030', '#456038', '#304428']][kind]!;
  const ring = (q: number, y: number, k: number): P3[] => range(k).map((i) => { const t = (i * 2 * Math.PI) / k + y; return [a + q * Math.cos(t), b + q * Math.sin(t), y]; }), tufts = Math.round((kind === 2 ? 40 : 58) * (0.5 + 0.6 * r));
  return [
    hull(tint[2]!, ...ring(r * 0.78, 0, 9), ...ring(r * 0.93, h * 0.3, 10), ...ring(r * 0.86, h * 0.6, 10), ...ring(r * 0.6, h * 0.84, 8), ...ring(r * 0.25, h * 0.96, 5)),
    ...nearOnly(range(tufts).map((): RoofPart => {
      const t = rnd() * 6.28, v = rnd(), q = r * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, v - 0.35) / 0.68) ** 2)) * 0.95, y = h * (0.08 + v * 0.92), c: P3 = [a + q * Math.cos(t), b + q * Math.sin(t), y], l = (kind === 2 ? 0.1 : 0.12) + rnd() * 0.12;
      return hull(tint[Math.floor(rnd() * 3)]!, ...range(4).map((i): P3 => { const u = i * 1.571 + v * 9; return [c[0] + l * Math.cos(u) * Math.abs(Math.sin(t)), c[1] + l * Math.cos(u) * Math.abs(Math.cos(t)), y + l * Math.sin(u)]; }), [c[0] + 0.1 * Math.cos(t), c[1] + 0.1 * Math.sin(t), y + 0.07], [c[0] - 0.09 * Math.cos(t), c[1] - 0.09 * Math.sin(t), y - 0.04]);
    })),
  ];
}

function forecourt(): RoofPart[] {
  const planter = ([a, b]: AB, i: number): RoofPart[] => { const o = (r: number): AB[] => { const d = (29.9 * Math.PI) / 180; return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([p, q]): AB => [a + r * (p * Math.cos(d) - q * Math.sin(d)), b + r * (p * Math.sin(d) + q * Math.cos(d))]); };
    return [prism(o(0.5), -0.15, 0.5, '#a8a59c'), prism(o(0.44), 0.5, 0.52, EARTH), ...shrub([a, b], 0.52, 0.42, 1, 70 + i).map((p) => lift(p, 0.42))]; };
  const S = side(ev(3.5, -4.75), ev(2.3, -5.05)), F = S.F, name = (t: string, y: number, h: number, s = 0.12): RoofPart[] => lettering(F, s, y, h, t, '#e9e9e4', { t: 0, deep: 0.055, bold: 0.17 });
  const bench = side(ev(4.2, -0.75), ev(2.6, -0.75)).F;
  return [
    ...PLANTERS.flatMap(planter), prism(rect(SIGN[0] - 0.46, SIGN[1] - 0.46, SIGN[0] + 0.46, SIGN[1] + 0.46), -0.1, 0.12, EARTH),
    ...[0.03, F.length - 0.03].map((s) => bar(F, s - 0.035, s + 0.035, 0, 1.7, 0.035, '#3a3f45', -0.035)), bar(F, 0.05, F.length - 0.05, 0.5, 1.62, 0.03, '#25355a', -0.03),
    ...nearOnly([...([[0.62, 1.52], [0.72, 0.95], [0.6, 0.88]] as const).map(([w, y]) => bar(F, 0.09, 0.09 + w, y, y + 0.032, 0.04, '#cfd3da', 0)), ...name('FLAVELLE', 1.29, 0.17, 0.09), ...name('HOUSE', 1.05, 0.17, 0.09), ...digits78(F, 0.1, 0.6, 0.18), bar(F, 0.42, 1.05, 0.67, 0.71, 0.04, '#cfd3da', 0)]),
    ...(() => { const G = side(...BENCH).F, STEEL = '#3f5468', L = G.length; return [bar(G, 0, L, 0.42, 0.46, 0.25, STEEL, -0.2), G.solid([[0, 0.5], [L, 0.5], [L, 0.88], [0, 0.88]], -0.27, -0.23, STEEL), ...[0.12, L - 0.12].flatMap((s) => [bar(G, s - 0.02, s + 0.02, 0, 0.62, 0.22, IRON, 0.18), bar(G, s - 0.02, s + 0.02, 0, 0.88, -0.2, IRON, -0.24), bar(G, s - 0.02, s + 0.02, 0.6, 0.64, 0.22, IRON, -0.24)])]; })(),
    bar(bench, 0, 1.55, 0.4, 0.45, 0.45, '#3b4540', 0.02), bar(bench, 0, 1.55, 0.55, 0.85, 0.06, '#3b4540', 0.02), ...[0.08, 1.47].map((s) => bar(bench, s - 0.03, s + 0.03, 0, 0.6, 0.45, IRON, 0.02)),
  ];
}
const lift = (p: RoofPart, h: number): RoofPart => p.type === 'crystal' ? { ...p, corners: p.corners.map(([x, y, z]) => [x, y + h, z] as [number, number, number]) } : p.type === 'fineRelief' ? { ...p, solids: p.solids.map((s) => ({ ...s, corners: s.corners.map(([x, y, z]) => [x, y + h, z] as [number, number, number]) })) } : p;
const digits78 = (F: ReturnType<typeof side>['F'], s: number, y: number, h: number): RoofPart[] => {
  const t0 = 0.034, t1 = 0.047, g = h * 0.07, c = '#e9e9e4';
  return [bar(F, s, s + 0.55 * h, y + h - 2 * g, y + h, t1, c, t0), F.solid([[s + 0.55 * h - 2 * g, y + h], [s + 0.55 * h, y + h], [s + 0.28 * h, y], [s + 0.28 * h - 2 * g, y]], t0, t1, c), ...[0, 0.47, 0.93].map((k) => bar(F, s + 0.8 * h, s + 1.35 * h, y + k * h, y + k * h + 2 * g, t1, c, t0)), ...[0.8, 1.35 - 0.14].map((k) => bar(F, s + k * h, s + k * h + 2 * g, y, y + h, t1, c, t0))];
};

const hoop = (F: ReturnType<typeof side>['F'], s: number, y: number, r: number): RoofPart[] => { const p = disc(s, y, r), q = disc(s, y, r - 0.03); return range(8).map((i) => F.solid([p[i]!, p[(i + 1) % 8]!, q[(i + 1) % 8]!, q[i]!], -0.016, 0.016, IRON)); };
function gates(): RoofPart[] {
  const pier = ([a, b]: AB): RoofPart[] => {
    const sq = (r: number, y0: number, y1: number, c: string): RoofPart => prism(rect(a - r, b - r, a + r, b + r), y0, y1, c), ring = (r: number, y: number, n = 10): P3[] => range(n).map((i) => [a + r * Math.cos((2 * Math.PI * i) / n), b + r * Math.sin((2 * Math.PI * i) / n), y]);
    const o = rect(a - 0.46, b - 0.46, a + 0.46, b + 0.46), path = [o[0]!, o[3]!, o[2]!, o[1]!, o[0]!].map(([p, q]) => ab(p, q));
    return [
      sq(0.54, -0.3, 0.34, STONE), { type: 'wallCourse', path, y: 0.34, height: 2.16, depth: 0.42, colour: BRICK, surface: 'brick', mortar: MORTAR }, sq(0.49, 2.18, 2.32, STONE), sq(0.52, 2.5, 2.6, STONE), sq(0.62, 2.6, 2.76, STONE), hull(WORN, ...rect(a - 0.6, b - 0.6, a + 0.6, b + 0.6).map(([p, q]): P3 => [p, q, 2.76]), ...rect(a - 0.3, b - 0.3, a + 0.3, b + 0.3).map(([p, q]): P3 => [p, q, 2.98])),
      hull(STONE, ...ring(0.2, 2.96), ...ring(0.1, 3.08)), hull(STONE, ...ring(0.1, 3.06), ...ring(0.3, 3.3), ...ring(0.31, 3.42)), hull(WORN, ...ring(0.36, 3.42), ...ring(0.36, 3.48), ...ring(0.12, 3.62)), ...nearOnly([hull(STONE, ...ring(0.07, 3.6, 6), ...ring(0.09, 3.7, 6), ...ring(0.02, 3.82, 6))]),
    ];
  };
  return GATES.flatMap(([n, s], g) => {
    const l = Math.hypot(s[0] - n[0], s[1] - n[1]), u: AB = [(s[0] - n[0]) / l, (s[1] - n[1]) / l], inward: AB = [-Math.abs(u[1]), u[1] > 0 ? u[0] : -u[0]];
    const leaf = (p: AB, k: number): RoofPart[] => {
      const at = (d: number): AB => [p[0] + k * u[0] * 0.52 + inward[0] * d + k * u[0] * 0.12 * d, p[1] + k * u[1] * 0.52 + inward[1] * d + k * u[1] * 0.12 * d], F = side(at(0.1), at(1.75)).F, L = F.length, H = 1.95;
      return [
        ...fence([[...at(0.1), 0.05], [...at(1.75), 0.05]], H, IRON, { pitch: 0.13, foot: 0.08, thick: 0.022, width: 0.022 }), bar(F, 0, 0.06, 0, H + 0.35, 0.03, IRON, -0.03),
        ...nearOnly([bar(F, 0, L, 0.85, 0.9, 0.024, IRON, -0.024), F.solid([[0.04, H + 0.32], [0.1, H + 0.32], [L, H + 0.05], [L, H]], -0.02, 0.02, IRON), ...[0.35, 0.82, 1.3].flatMap((s) => [...hoop(F, s, 1.42, 0.2), ...hoop(F, s, 1.42, 0.09), ...hoop(F, s, 0.48, 0.15)])]),
      ];
    };
    return [...pier(n), ...pier(s), ...leaf(n, 1), ...leaf(s, -1), ...(g ? (() => { const F = side([n[0] + 0.46, n[1] + 0.46], [n[0] + 0.46, n[1] - 0.46]).F; return nearOnly([bar(F, 0.24, 0.68, 1.5, 1.8, 0.03, '#23262a', 0), ...digits78(F, 0.36, 1.56, 0.16)]); })() : [])];
  });
}
const fences = (): RoofPart[] => FENCES.flatMap((path) => path.slice(1).flatMap((q, i): RoofPart[] => {
  const F = side(path[i]!, q).F, L = F.length;
  return [bar(F, -0.02, L + 0.02, -0.3, 0.12, 0.14, CONCRETE, -0.14), bar(F, 0, L, 1.08, 1.12, 0.02, IRON, -0.02), bar(F, 0, L, 0.24, 0.28, 0.02, IRON, -0.02), bar(F, -0.03, 0.03, 0, 1.3, 0.03, IRON, -0.03), { type: 'scoreLines', faces: [[F.at3(0, 0, 0.12), F.at3(L, 0, 0.12), F.at3(L, 0, 1.24), F.at3(0, 0, 1.24)], [F.at3(0, 0, 1.24), F.at3(L, 0, 1.24), F.at3(L, 0, 0.12), F.at3(0, 0, 0.12)]], dir: 'ribs', pitch: 0.13, width: 0.022, out: 0.004, colour: IRON }];
}));

export const grounds = (): RoofPart[] => [...steps(), ...court(), ...seats(), ...POSTS.flatMap(post), ...forecourt(), ...gates(), ...fences(), ...SHRUBS.flatMap(({ p, r, h, kind }, i) => shrub(p, r, h, kind, i))];
