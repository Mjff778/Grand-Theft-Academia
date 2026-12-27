import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { GABLE, NE, NW, range, SE, side, SOUTH, STACK, TOP, TOP_N, WEST, WING, type AB, type P3, type Side } from './mccorkell-house-plan.ts';
import { bar, BEAM, brick, BRICK, DECK, eaves, FRAME, GLASS, horn, hull, lay, PEBBLE, pipe, PLASTER, ridge, SASHES, shingles, SLATE, stack, STONE, TRIM, TRIM_LIGHT, verge, WORN, type Pt } from './mccorkell-house-pieces.ts';

interface Gable { S: Side; mid: number; apex: number; l: Pt; r: Pt; verge: number; back: number }
const under = (g: Gable, s: number, d: number): number => { const [p, q] = s < g.mid ? [g.l, g.r] : [g.r, g.l]; void q; const k = (g.apex - p[1]) / Math.abs(g.mid - p[0]); return g.apex - Math.abs(s - g.mid) * k - d * Math.hypot(1, k); };
function filling(g: Gable, s0: number, s1: number, y0: number, t0: number, t1: number, colour: string, d = 0.3): RoofPart {
  const pts: Pt[] = [[s0, y0], [s1, y0], [s1, Math.max(y0 + 0.02, under(g, s1, d))], ...(s0 < g.mid && s1 > g.mid ? [[g.mid, under(g, g.mid, d)] as Pt] : []), [s0, Math.max(y0 + 0.02, under(g, s0, d))]];
  return g.S.F.solid(pts, t0, t1, colour);
}
const studs = (g: Gable, at: readonly number[], y0: number, t: number, w = 0.13, colour: string = TRIM): RoofPart[] => at.map((s) => filling(g, s - w / 2, s + w / 2, y0, t - 0.02, t + 0.045, colour));
const rail = (g: Gable, y: number, t: number, h = 0.15, s0 = -99, s1 = 99): RoofPart => { const reach = (k: -1 | 1): number => { const p = k < 0 ? g.l : g.r, m = (g.apex - p[1]) / Math.abs(g.mid - p[0]); return (g.apex - y - h - 0.3 * Math.hypot(1, m)) / m; }; return bar(g.S.F, Math.max(s0, g.mid - reach(-1)), Math.min(s1, g.mid + reach(1)), y, y + h, t + 0.05, TRIM, t - 0.02); };
function boards(g: Gable, deep = 0.42): RoofPart[] {
  const F = g.S.F, soffit = (p: Pt): RoofPart => { const k = Math.sign(p[0] - g.mid); return F.solid([[g.mid, g.apex - 0.36], [p[0] - k * 0.05, p[1] - 0.3], [p[0] - k * 0.1, p[1] - 0.42], [g.mid, g.apex - 0.52]], g.back, g.verge - 0.05, TRIM_LIGHT); };
  return [...verge(F, [g.mid, g.apex], g.l, g.verge, deep), ...verge(F, [g.mid, g.apex], g.r, g.verge, deep), soffit(g.l), soffit(g.r)];
}
const over = (q: readonly P3[], t = 0.14): RoofPart => hull(SLATE, ...q, ...q.map(([a, b, y]): P3 => [a, b, y - t]));
const tent = (along: 'a' | 'b', c: number, y: number, d0: number, d1: number, face: number, l: Pt, r: Pt): RoofPart[] => {
  const p = (u: number, d: number, v: number): P3 => (along === 'a' ? [d, u, v] : [u, d, v]);
  lay(p(l[0], d0, l[1]), p(l[0], d1, l[1]), p(c, d1, y), p(c, d0, y)); lay(p(r[0], d0, r[1]), p(r[0], d1, r[1]), p(c, d1, y), p(c, d0, y));
  return [hull(SLATE, ...[d0, face].flatMap((d) => [p(l[0], d, l[1]), p(r[0], d, r[1]), p(c, d, y), p(l[0] * 0.98 + c * 0.02, d, l[1] - 0.09), p(r[0] * 0.98 + c * 0.02, d, r[1] - 0.09)])), ...[l, r].map((e) => over([p(e[0], face, e[1]), p(e[0], d1, e[1]), p(c, d1, y), p(c, face, y)]))];
};

const YR = 13.8, R1: P3 = [-5.23, 4.38, YR], R2: P3 = [0.77, 4.38, YR], FLAT = 10.9, EAVE = 8.35;
const KE = 1.052, KS = 1.03, KW = 1.15, E1 = 5.95;
const eastY = (a: number): number => EAVE + (E1 - a) * KE, eastA = (y: number): number => E1 - (y - EAVE) / KE;
const W: P3 = [eastA(12.66), 7.68, 12.66], KH = 1.1, SB = 11.61, A0 = -2.55;
const westA = (y: number): number => R1[0] - (YR - y) / KW, WE = -10.8;
function main(): RoofPart[] {
  const sb = 4.38 + (YR - EAVE) / KS, nb = 1.7, w = westA(EAVE), wy = YR - (R1[0] - WE) * KW;
  lay([w, sb, EAVE], [E1, sb, EAVE], R2, R1); lay([E1, sb, EAVE], [E1, nb, EAVE], [eastA(FLAT), nb, FLAT], R2); lay([E1, SB, EAVE], [E1, 7, EAVE], [W[0], 5.56, W[2]], W); lay([A0, SB, EAVE], [E1, SB, EAVE], W);
  lay([A0, 6, EAVE], [A0, SB, EAVE], W, [W[0], 5.56, W[2]]); lay([WE, 3, wy], [WE, sb, wy], R1, [westA(FLAT), nb, FLAT]);
  lay([westA(FLAT), nb, FLAT], [eastA(FLAT), nb, FLAT], R2, R1);
  return [
    hull(SLATE, R1, R2, [w, sb, EAVE], [E1, sb, EAVE], [E1, nb, EAVE], [w, nb, EAVE], [westA(FLAT), nb, FLAT], [eastA(FLAT), nb, FLAT]),
    hull(SLATE, W, [W[0], 4.9, W[2]], [E1, SB, EAVE], [A0, SB, EAVE], [E1, 4.9, EAVE], [A0, 4.9, EAVE], [E1, SB, EAVE - 0.08], [A0, SB, EAVE - 0.08], [E1, 4.9, EAVE - 0.08], [A0, 4.9, EAVE - 0.08]),
    hull(SLATE, [westA(FLAT), -0.7, FLAT], [westA(FLAT), 4.3, FLAT], [NW.mid, -0.7, FLAT], [NW.mid, 4.3, FLAT], [WE, -2, wy], [WE, 4.3, wy], [NW.mid, -2, wy], [NW.mid, 4.3, wy], [WE, -2, wy - 0.09], [WE, 4.3, wy - 0.09]),
    ...ridge([R1, R2], [R1, [w, sb, EAVE]], [R2, [E1, sb, EAVE]], [[W[0], 5.4, W[2]], W], [W, [E1, SB, EAVE]], [W, [A0 + 1.2, SB - 1.2, EAVE + 1.25]], [[westA(FLAT), -0.7, FLAT], [WE, -2, wy]]),
    ...horn(R1[0], R1[1], R1[2] + 0.02, -1, 0), ...horn(R2[0], R2[1], R2[2] + 0.02, 1, 0), ...horn(W[0], W[1], W[2] + 0.02, 0, 1),
  ];
}
function north(): RoofPart[] {
  const a1 = eastA(FLAT), e = 6.25, nb = -8.98, ny = 7.72, wa = -8.38, wy = 6.12, gy = FLAT + 0.12;
  lay([1.35, nb, ny], [4.4, nb, ny], [a1, -6.95, FLAT], [NW.mid, -6.95, FLAT]); lay([e, 1.7, eastY(e)], [e, -4.4, eastY(e)], [a1, -6, FLAT], [a1, 1.7, FLAT]);
  lay([wa, nb, wy], [wa, -0.7, wy], [NW.mid, -0.7, gy], [NW.mid, nb, gy]); lay([NW.mid, nb, gy], [NW.mid, -5.4, gy], [1.4, nb, ny]);
  return [
    hull(SLATE, [NW.mid, -6.95, FLAT], [a1, -6.95, FLAT], [a1, 1.75, FLAT], [NW.mid, 1.75, FLAT], [1.35, nb, ny], [4.4, nb, ny], [e, -4.4, eastY(e)], [e, 1.75, eastY(e)], [NW.mid, 1.75, ny], [NW.mid, -6.95, ny], [4.4, nb, ny - 0.09], [1.35, nb, ny - 0.09]),
    hull(DECK, ...([[NW.mid, -6.9], [a1 - 0.05, -6.9], [a1 - 0.05, 1.72], [NW.mid, 1.72]] as AB[]).flatMap(([a, b]): P3[] => [[a, b, FLAT - 0.05], [a, b, FLAT + 0.03]])),
    hull(DECK, ...([[westA(FLAT) + 0.05, -0.65], [NW.mid + 0.1, -0.65], [NW.mid + 0.1, 1.72], [westA(FLAT) + 0.05, 1.72]] as AB[]).flatMap(([a, b]): P3[] => [[a, b, FLAT - 0.05], [a, b, FLAT + 0.028]])),
    hull(SLATE, ...[-8.55, -0.6].flatMap((b): P3[] => [[wa, b, wy], [NW.mid, b, gy], [wa, b, wy - 0.09], [NW.mid, b, wy]])),
    hull(SLATE, [NW.mid, -8.55, gy], [NW.mid, -5.4, gy], [1.0, -8.55, ny + 0.4], [NW.mid, -8.55, ny], [1.0, -8.55, ny], [NW.mid, -5.4, ny]), over([[NW.mid, nb, gy], [1.4, nb, ny], [1.4, -8.5, ny], [NW.mid, -8.5, gy]]), over([[NW.mid, nb, gy], [wa, nb, wy], [wa, -8.5, wy], [NW.mid, -8.5, gy]]),
    ...ridge([[a1, -6.95, FLAT], [a1, 1.7, FLAT]], [[NW.mid, -6.95, FLAT], [a1, -6.95, FLAT]], [[NW.mid, nb, gy], [NW.mid, -0.7, gy]]),
    ...nearOnly(([[-5.8, 1.9, 12.1], [-2.3, 1.9, 12.1], [-8, 4, 10.7], [2.6, 2.2, 11.4]] as const).map(([a, b, y]) => hull(TRIM_LIGHT, ...[-0.14, 0.14].flatMap((d) => [-0.14, 0.14].flatMap((c): P3[] => [[a + d, b + c, y - 0.3], [a + d, b + c, y + 0.35]]))))),
  ];
}

function fan(g: Gable, l: number, r: number, c: number, y: number, y0: number, t: number): RoofPart[] {
  const F = g.S.F, w = 2.5, on = (q: number, d: number): Pt => [c - (w / 2 + d) * Math.cos(q), y0 + 0.42 + (0.52 + d) * Math.sin(q)];
  const ray = (q: number): RoofPart | null => {
    const u = -Math.cos(q), v = Math.sin(q), at = (d: number): Pt => [c + u * (w / 2 + d), y0 + 0.42 + v * (0.52 + d)];
    let d = 0.2; while (d < 4 && at(d)[1] < under(g, at(d)[0], 0.4)) d += 0.05;
    const a = on(q, 0.12), z = at(d), n = Math.hypot(z[0] - a[0], z[1] - a[1]); if (n < 0.25) return null;
    const du = ((z[1] - a[1]) / n) * 0.055, dv = ((z[0] - a[0]) / n) * 0.055;
    return F.solid([[a[0] - du, a[1] + dv], [a[0] + du, a[1] - dv], [z[0] + du, z[1] - dv], [z[0] - du, z[1] + dv]], t - 0.02, t + 0.045, BEAM);
  };
  const arch = range(9).map((i): Pt => on((Math.PI * i) / 8, 0.02)), o = (v: Pt): Pt => [v[0] + (v[0] - c) * 0.07, v[1] + 0.09];
  return [
    ...boards(g), filling(g, l, r, y + 0.2, -0.5, t, PLASTER),
    bar(F, l - 0.1, r + 0.1, y - 0.12, y + 0.32, t + 0.12, TRIM, -0.3), ...nearOnly([bar(F, l - 0.14, r + 0.14, y + 0.22, y + 0.34, t + 0.2, TRIM_LIGHT), bar(F, l - 0.05, r + 0.05, y - 0.32, y - 0.12, t + 0.02, TRIM), bar(F, l - 0.1, r + 0.1, y + 0.02, y + 0.1, t + 0.16, TRIM_LIGHT)]), bar(F, l, r, y - 0.4, y - 0.12, t - 0.04, TRIM, -0.3),
    ...nearOnly([...studs(g, [l + 0.12, l + 0.92, r - 1.33, r - 0.63], y + 0.32, t, 0.12, BEAM), bar(F, l + (y0 - y) * 0.92, r - (y0 - y) * 0.92, y0 - 0.24, y0 - 0.1, t + 0.05, BEAM, t - 0.02), ...[-1.13, -0.56, 0.02, 0.6, 1.12].map((d) => bar(F, c + d - 0.055, c + d + 0.055, y + 0.32, y0 - 0.22, t + 0.045, BEAM, t - 0.02)), ...[0.22, 0.6, 0.98, 1.35, 1.73, 2.1, 2.5, 2.92].map(ray).filter((p) => p !== null)]),
    { ...F.solid([...arch, [c + w / 2 + 0.02, y0], [c - w / 2 - 0.02, y0]], t - 0.05, t + 0.02, FRAME), glass: GLASS, bands: [-1, 0, 1].map((k) => ({ from: F.at3(c + k * 0.83, t + 0.02, y0 + 0.08), to: F.at3(c + k * 0.83, t + 0.02, y0 + (k ? 0.68 : 0.76)), width: 0.68 })) },
    ...nearOnly([...arch.slice(1).map((p, i) => { const q = arch[i]!; return F.solid([q, p, o(p), o(q)], t, t + 0.11, FRAME); }), ...[-1, 1].flatMap((k) => [bar(F, c + k * 0.42 - 0.05, c + k * 0.42 + 0.05, y0, y0 + 0.78, t + 0.09, FRAME, t), bar(F, ...([c + k * 1.27, c + k * 1.17].sort((m, n) => m - n) as [number, number]), y0, y0 + 0.44, t + 0.1, FRAME, t)]), bar(F, c - w / 2 - 0.1, c + w / 2 + 0.1, y0 - 0.1, y0 + 0.02, t + 0.13, FRAME, t)]),
  ];
}
function south(): RoofPart[] {
  const S = side([-10.31, SOUTH.b1], [-3, SOUTH.b1]), s = S.s, g: Gable = { S, mid: s(-6.76), apex: 12.26, l: [0, 8.42], r: [s(-3), 8.41], verge: 0.62, back: -0.4 };
  return [...tent('b', -6.76, 12.26, 6.42, 12.62, 11.9, [-10.31, 8.42], [-3, 8.41]), ...ridge([[-6.76, 6.4, 12.26], [-6.76, 12.55, 12.26]]), ...horn(-6.76, 12.55, 12.28, 0, 1), ...fan(g, s(-9.42), s(-3.72), s(-6.62), 8.4, 9.42, 0.36)];
}
function east(): RoofPart[] {
  const P: AB = [GABLE.pier, 7.05], S = side(P, [GABLE.pier, -1.96]), s = S.s, F = S.F, t = 0.02, g: Gable = { S, mid: s(2.6), apex: 12.13, l: [0, 7.6], r: [s(-1.96), 7.62], verge: 0.42, back: -0.7 };
  const l = s(6.63), p1 = s(GABLE.p1), p0 = s(GABLE.p0), e = s(-1.5);
  SASHES.add({ ...F, at: (u, v) => F.at(u, v + t + 0.01), solid: (q, u, v, c) => F.solid(q, u + t + 0.01, v + t + 0.01, c) }, s(4.2), s(1.8), 8.93, 10.24, { lights: 3, rail: 9.58, sill: false });
  return [
    ...tent('a', 2.6, 12.13, 2.2, 7.05, 5.72, [-1.96, 7.62], [7.05, 7.6]), ...ridge([[2.4, 2.6, 12.13], [6.98, 2.6, 12.13]]), ...horn(6.98, 2.6, 12.15, 1, 0),
    ...boards(g), filling(g, l, p1 + 0.02, 7.95, -0.95, t, PEBBLE), filling(g, p0 - 0.02, e, 7.95, -0.6, t, PEBBLE),
    F.solid([[p1, 7.4], [p0, 7.4], [p0, under(g, p0, 0.3)], [p1, under(g, p1, 0.3)]], -0.9, 0.02, BRICK), brick(F, [[p1, 0.05], [p0, 0.05]], 7.4, under(g, p0, 0.34), 0.2, false), ...range(6).map((i) => { const y = under(g, p0, 0.34) + i * 0.24, q = p1 + Math.max(0.12, (p0 - p1) * (1 - (i + 1) / 6.4)); return brick(F, [[p1, 0.05], [q, 0.05]], y, y + 0.243, 0.2, false); }),
    bar(F, l - 0.05, p1, 7.72, 8.02, 0.1, TRIM, -0.95), bar(F, p0, e + 0.05, 7.72, 8.02, 0.1, TRIM, -0.6), ...nearOnly([bar(F, l - 0.08, p1, 7.95, 8.06, 0.17, TRIM_LIGHT), bar(F, p0, e + 0.08, 7.95, 8.06, 0.17, TRIM_LIGHT), bar(F, l - 0.05, p1, 7.72, 7.79, 0.14, TRIM_LIGHT)]),
    ...nearOnly([...studs(g, [6.52, 5.69, 4.95, 4.32].map(s), 8.02, t), ...studs(g, [s(-0.59), s(0.08)], 8.02, t), rail(g, 8.36, t, 0.12, l, p1), rail(g, 8.74, t, 0.16, l, p1), rail(g, 10.26, t, 0.16, s(4.95), p1), rail(g, 8.62, t, 0.12, p0, e), ...[4.16, 3.37, 2.59, 1.86].map(s).map((u) => bar(F, u - 0.06, u + 0.06, 8.02, 8.76, t + 0.045, TRIM, t - 0.02)), ...studs(g, [3.75, 2.9, 2.2].map(s), 10.4, t), ...studs(g, [s(4.32), s(1.7) - 0.1], 8.8, t, 0.11)]),
    ...nearOnly([bar(F, s(4.35), s(1.76), 8.83, 8.92, 0.14, FRAME)]),
  ];
}
function northEast(): RoofPart[] {
  const S = side([NE.a1, -4.05], [NE.a1, -8.62]), s = S.s, F = S.F, t = 0.42, g: Gable = { S, mid: s(NE.mid), apex: 11.0, l: [0, 7.86], r: [s(-8.62), 8.02], verge: 1.02, back: -0.2 };
  const l = s(-4.75), r = s(-8.3);
  const N = side([WING.a1 + 0.4, WING.b0], [3.5, WING.b0]), n = N.s, G = N.F, w: Gable = { S: N, mid: n(WING.mid), apex: 11.0, l: [0, 7.68], r: [n(3.5), 7.42], verge: 0.52, back: -0.3 };
  return [
    ...tent('a', NE.mid, 11.0, 2.6, 10.38, 9.25, [-4.02, 7.84], [-8.62, 8.0]), ...ridge([[3.3, NE.mid, 11.0], [10.35, NE.mid, 11.0]]), ...horn(10.36, NE.mid, 11.02, 1, 0),
    ...boards(g), filling(g, l, r, 8.3, -0.3, t, PEBBLE), bar(F, l - 0.05, r + 0.05, 8.02, 8.36, t + 0.1, TRIM, -0.1), ...nearOnly([...studs(g, [-5.4, -6.1, NE.mid, -7.4, -8].map(s), 8.34, t), rail(g, 9.05, t, 0.13), rail(g, 9.8, t, 0.13), bar(F, l - 0.08, r + 0.08, 8.28, 8.38, t + 0.16, TRIM_LIGHT)]),
    ...tent('b', WING.mid, 11.0, -6.6, -12.1, -11.5, [3.5, 7.42], [9.15, 7.68]), ...ridge([[WING.mid, -12.05, 11.0], [WING.mid, -7, 11.0]]), ...boards(w), filling(w, n(8.75), n(4), 7.4, -0.3, 0.05, PEBBLE), bar(G, n(8.8), n(3.95), 7.2, 7.55, 0.14, TRIM, -0.1),
    ...nearOnly([...studs(w, [8.1, 7.3, 6.4, 5.5, 4.7].map(n), 7.55, 0.05), rail(w, 8.6, 0.05, 0.13), rail(w, 9.7, 0.05, 0.13)]),
  ];
}
function west(): RoofPart[] {
  const S = side([WEST.a0, 2.35], [WEST.a0, 10.45]), s = S.s, g: Gable = { S, mid: s(WEST.mid), apex: 12.2, l: [0, 7.5], r: [s(10.45), 7.5], verge: 0.42, back: -0.4 };
  const N = side([1.4, NW.b0], [-8.38, NW.b0]), n = N.s, G = N.F, w: Gable = { S: N, mid: n(NW.mid), apex: 11.02, l: [0, 7.72], r: [n(-8.38), 6.12], verge: 0.38, back: -0.2 };
  return [
    ...tent('a', WEST.mid, 12.2, -6.5, -12.42, -11.9, [2.35, 7.5], [10.45, 7.5]), ...ridge([[-12.38, WEST.mid, 12.2], [-6.8, WEST.mid, 12.2]]), ...horn(-12.38, WEST.mid, 12.22, -1, 0), ...fan(g, s(2.75), s(9.9), g.mid, 7.72, 8.75, 0.14),
    ...boards(w, 0.3), G.solid([[n(0.95), 7.4], [n(-7.9), 6.1], [n(NW.mid), 10.75]], -0.3, -0.02, BRICK), ...range(21).flatMap((i): RoofPart[] => { const y = 6.05 + i * 0.235, r = Math.min(n(-7.98), w.mid + (10.62 - y) / 0.774 - 0.05), l = y < 7.5 ? n(NW.mid) : w.mid - (10.62 - y) / 0.957 + 0.05; return r - l > 0.1 ? [brick(G, [[l, 0.0], [r, 0.0]], y, Math.min(y + 0.238, 10.6), 0.2, false)] : []; }),
  ];
}

function dormers(): RoofPart[] {
  const b = 11.14, S = side([-0.41, b], [2.46, b]), F = S.F, s = S.s, peak: P3 = [1.05, 9.99, 11.94], [l, r, f, y] = [-0.63, 2.75, 11.41, 10.44];
  SASHES.add(F, s(-0.36), s(2.41), 9.2, 10.24, { lights: 4, upper: 2, sill: false });
  const X = side([-5.6, 9.35], [-0.6, 9.35]), shed: P3[] = [[-6.7, 6.82, 11.29], [0.3, 6.82, 11.29], [-0.95, 10.72, 10.45], [-5.25, 10.72, 10.45]];
  SASHES.add(X.F, X.s(-3.2), X.s(-2.15), 9.35, 10.2, { lights: 2, sill: false });
  lay([l, f, y], [r, f, y], peak); lay([r, f, y], [r, 9.0, y], [1.05, 8.3, 11.94], peak); lay([l, 9.0, y], [l, f, y], peak, [1.05, 8.3, 11.94]); lay(...shed);
  return [
    hull(SLATE, peak, [1.05, 8.2, 11.94], [l, f, y], [r, f, y], [l, 8.6, y], [r, 8.6, y], [l, f, y - 0.1], [r, f, y - 0.1], [l, 8.6, y - 0.1], [r, 8.6, y - 0.1]), ...ridge([peak, [l, f, y]], [peak, [r, f, y]], [peak, [1.05, 8.4, 11.94]]), ...horn(1.05, 9.99, 11.96, 0, 1, 0.8),
    hull(SLATE, ...([[-0.41, b - 0.02], [2.46, b - 0.02], [2.46, 8.4], [-0.41, 8.4]] as AB[]).flatMap(([a, c]): P3[] => [[a, c, 8.5], [a, c, 10.36]])),
    ...eaves([[l, 8.9], [l, f], [r, f], [r, 8.9]].map(([a, c]): AB => [a!, c!]), y + 0.02, 0.18), ...nearOnly([bar(F, -0.02, s(2.48), 9.02, 9.2, 0.12, TRIM), bar(F, 0, s(2.46), 10.24, 10.36, 0.12, TRIM)]),
    hull(SLATE, ...shed, ...shed.map(([a, c, v]): P3 => [a, c, v - 0.12])), hull(TRIM_LIGHT, ...([[-5.4, 9.3], [-0.6, 9.3], [-0.6, 7.2], [-5.4, 7.2]] as AB[]).flatMap(([a, c]): P3[] => [[a, c, 7.9], [a, c, 10.55]])), ...eaves([[-5.25, 10.72], [-0.95, 10.72]], 10.47, 0.16),
  ];
}
function chimneys(): RoofPart[] {
  const { a0, a1, b0, b1, top } = STACK, m = (a0 + a1) / 2;
  const S = side([a0, b1], [a1, b1]), pot = (a: number, b: number, y: number): RoofPart => hull(SLATE, ...range(8).flatMap((i): P3[] => { const q = (i * Math.PI) / 4; return [[a + 0.15 * Math.cos(q), b + 0.15 * Math.sin(q), y], [a + 0.12 * Math.cos(q), b + 0.12 * Math.sin(q), y + 0.35]]; }));
  return [
    stack(a0, b0, a1, b1, 6.2, top - 0.6), stack(a0, b0, a1, b1, top - 0.6, top - 0.42, 0.05), stack(a0, b0, a1, b1, top - 0.42, top - 0.2, 0.1), hull(TRIM, ...[-1, 1].flatMap((k) => [-1, 1].flatMap((j): P3[] => [[m + k * ((a1 - a0) / 2 + 0.14), (b0 + b1) / 2 + j * ((b1 - b0) / 2 + 0.14), top - 0.2], [m + k * ((a1 - a0) / 2 + 0.14), (b0 + b1) / 2 + j * ((b1 - b0) / 2 + 0.14), top - 0.05], [m + k * ((a1 - a0) / 2), (b0 + b1) / 2 + j * ((b1 - b0) / 2), top]]))), pot(m, b0 + 0.35, top - 0.02), pot(m, b1 - 0.35, top - 0.02),
    hull(WORN, [a0 - 0.3, b1 + 0.34, 6.35], [a1 + 0.02, b1 + 0.34, 6.35], [a0 - 0.3, b1 - 0.02, 7.0], [a1 + 0.02, b1 - 0.02, 7.0], [a0 - 0.3, b1 - 0.02, 6.3], [a1 + 0.02, b1 - 0.02, 6.3]), brick(S.F, [[-0.3, 0.32], [a1 - a0, 0.32]], TOP_N - 2.4, 6.36, 0.4), ...nearOnly([bar(S.F, -0.05, a1 - a0 + 0.05, 9.0, 9.1, 0.03, STONE)]),
  ];
}
const edges = (): RoofPart[] => [
  ...eaves([[A0, 9.7], [A0, SB], [3.75, SB]], EAVE), ...eaves([[E1, 9.35], [E1, 6.9]], EAVE), ...eaves([[6.25, -1.85], [6.25, -4.02], [8.55, -4.02]], 8.05, 0.24), ...eaves([[9.15, -8.7], [9.15, -11.95]], 7.68), ...eaves([[3.5, -12], [3.5, -8.98], [1.2, -8.98]], 7.5, 0.26),
  ...eaves([[-8.38, -8.95], [-8.38, -1.6]], 6.14, 0.2), ...eaves([[-8.4, -2], [WE, -2], [WE, 2.5]], 7.42, 0.2), ...eaves([[-6.9, 2.35], [-12.3, 2.35]].map(([a, b]): AB => [a!, b!]), 7.5, 0.24), ...eaves([[-12.3, 10.45], [-10.31, 10.45], [-10.31, 12.4]], 7.55, 0.26),
  ...pipe(side([SE.a0, SE.b1], [SE.a1, SE.b1]).F, 3.5 - SE.a0, 0.1, TOP - 0.25), ...pipe(side([SE.a1, SE.b1], [SE.a1, GABLE.b1]).F, SE.b1 - 6.95, 5.6, TOP - 0.1),
  hull(TRIM_LIGHT, ...([[A0 + 0.1, 11], [A0 + 0.1, SB - 0.05], [4, SB - 0.05], [4, 11]] as AB[]).flatMap(([a, b]): P3[] => [[a, b, EAVE - 0.34], [a, b, EAVE - 0.2]])),
];
export const roofs = (): RoofPart[] => { const parts = [...main(), ...north(), ...south(), ...east(), ...northEast(), ...west(), ...dormers(), ...chimneys(), ...edges()]; return [...parts, shingles()]; };
