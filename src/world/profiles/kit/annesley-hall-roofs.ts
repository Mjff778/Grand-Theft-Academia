import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { ab, ANNEX, BACK, LINK, MAIN, NE, NE_DECK, NORTH, octagon, RIDGE, SE, SE_RIDGE, SE_TOP, side, SOUTH, STUB, TOWER, WALL_TOP, type AB, type Side } from './annesley-hall-plan.ts';
import { bar, brick, BRICK, BARS, chimney, course, DARK, DECK, disc, forward, GLASS, GREEN, hull, LEAD, MORTAR, PIPE, prism, range, RIDGE_LINE, SASH, SASHES, ROW, SHADE, SLATE, SLATE_LINE, slates, slit, STONE, WORN, type Pt } from './annesley-hall-pieces.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

type P = readonly [a: number, b: number, y: number];
const EAVE = 11.3, OUT = 0.45, HALF = 0.42;
export const EAST_A = 5.5;

type Edge = readonly Pt[];
const arch = (r: number, y: number, rise = r, k = 5): Pt[] => range(k + 1).map((i) => { const q = (Math.PI / 2) * (i / k); return [r * Math.cos(q), y + rise * Math.sin(q)]; });
export function shaped(F: Face, c: number, foot: number, half: number, edge: Edge, o: { thick?: number; cope?: number; out?: number; ledge?: readonly [d: number, y: number] } = {}): RoofPart[] {
  const deep = o.thick ?? HALF, cope = o.cope ?? 0.17, proud = o.out ?? 0.07, fine: Pt[] = [];
  edge.forEach((p, i) => { if (!i) { fine.push(p); return; } const q = edge[i - 1]!, n = Math.max(1, Math.ceil(Math.max(Math.abs(p[0] - q[0]) / 0.2, (p[1] - q[1]) / 0.6))); for (const j of range(n)) fine.push([q[0] + ((p[0] - q[0]) * (j + 1)) / n, q[1] + ((p[1] - q[1]) * (j + 1)) / n]); });
  const y0 = edge[0]![1], strip = (d: number, lo: number, hi: number): RoofPart[] => (d > 0.04 && hi - lo > 0.003 ? [brick(F, [[c - d, 0], [c + d, 0]], lo, hi + 0.004, deep, false), brick(F, [[c + d, -deep], [c - d, -deep]], lo, hi + 0.004, 0.12, false)] : []);
  return [
    ...(y0 > foot ? strip(half, foot, y0) : []),
    ...fine.slice(1).flatMap((p, i) => strip((fine[i]![0] + p[0]) / 2 - 0.05, fine[i]![1], p[1])),
    ...[1, -1].flatMap((k) => edge.slice(1).map((p, i) => {
      const q = edge[i]!, l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, nd = (p[1] - q[1]) / l, ny = -(p[0] - q[0]) / l, s = (d: number): number => c + k * Math.max(0, d);
      return F.solid([[s(q[0] + 0.03 * nd), q[1] + 0.03 * ny], [s(p[0] + 0.03 * nd), p[1] + 0.03 * ny], [s(p[0] - cope * nd), p[1] - cope * ny], [s(q[0] - cope * nd), q[1] - cope * ny]], -deep - 0.05, proud, STONE);
    })),
    ...(o.ledge ? [1, -1].map((k) => { const [d, y] = o.ledge!; return bar(F, ...([c + k * (d - 0.32), c + k * (d + 0.12)].sort((m, n) => m - n) as [number, number]), y - 0.1, y + 0.06, proud + 0.05, STONE, -deep - 0.08); }) : []),
  ];
}
function kneeler(F: Face, c: number, k: number, d: number, y0: number, y1: number, w = 0.6, over = 0.3): RoofPart[] {
  const at = (p: number, q: number): [number, number] => [c + k * p, c + k * q].sort((m, n) => m - n) as [number, number], [s0, s1] = at(d + over - w, d + over), [c0, c1] = at(d + over - w - 0.06, d + over + 0.08), s = (q: number): number => c + k * q;
  return [
    { type: 'wallCourse', path: [[s0, 0.02], [s1, 0.02], [s1, -HALF - 0.04], [s0, -HALF - 0.04], [s0, 0.02]].map(([p, t]) => F.at(p!, t!)), y: y0, height: y1 - y0 - 0.38, depth: 0.22, colour: BRICK, surface: 'brick', mortar: MORTAR },
    bar(F, c0, c1, y1 - 0.4, y1 - 0.18, 0.1, STONE, -HALF - 0.1), F.solid([[c0 + 0.03, y1 - 0.18], [c1 - 0.03, y1 - 0.18], [c1 - 0.14, y1], [c0 + 0.14, y1]], -HALF, 0.02, WORN),
    F.solid([[s(d - 0.12), y0 - 0.55], [s(d + 0.05), y0 - 0.55], [s(d + over + 0.03), y0 - 0.12], [s(d + over + 0.03), y0], [s(d - 0.12), y0]], -HALF, 0.06, STONE),
  ];
}
const BIG = (h: number): Edge => [[h - 0.32, 13.12], [h - 0.65, 13.2], [h - 1.15, 13.55], [h - 1.62, 14.08], [h - 2.05, 14.72], [h - 2.42, 15.35], [1.46, 15.86], [1.22, 15.88], ...arch(1.22, 15.92, 1.2, 6)];
const great = (S: Side, mid: number, h: number): RoofPart[] => {
  const c = S.s(mid), F = S.F;
  return [...shaped(F, c, WALL_TOP, h, BIG(h), { ledge: [1.42, 15.9] }), ...[1, -1].flatMap((k) => kneeler(F, c, k, h, 11, 13.25)), ...slit(F, c, 14.05, 15.3, 0.32), ...nearOnly([1, -1].map((k) => bar(F, ...([c + k * 1.62, c + k * 1.95].sort((m, n) => m - n) as [number, number]), 14.5, 14.95, 0.05, STONE)))];
};
const charles = (): RoofPart[] => {
  const S = side([SE.a0, SE.b1], [SE.a1, SE.b1]), F = S.F, c = S.s(SE.mid), h = (SE.a1 - SE.a0) / 2;
  const edge: Edge = [[h - 0.3, 10.1], [3.05, 10.22], [2.5, 10.55], [2, 11], [1.62, 11.5], [1.36, 12], [1.3, 12.36], [0.98, 12.42], [0.92, 12.95], [0.86, 13.08], ...arch(0.86, 13.1, 0.88, 6)];
  return [
    ...shaped(F, c, SE_TOP, h, edge, { ledge: [1.02, 13.08] }), ...[1, -1].flatMap((k) => kneeler(F, c, k, h, 8.85, 10.25, 0.6, 0.22)), ...slit(F, c - 0.12, 9.95, 11.25, 0.26, false),
    ...nearOnly([1, -1].flatMap((k) => [F.solid(disc(c + k * 1.22, 12.32, 0.2), -HALF - 0.06, 0.09, STONE), F.solid(disc(c + k * 1.0, 12.84, 0.13), -HALF - 0.06, 0.09, STONE)])),
  ];
};
const annex = (): RoofPart[] => {
  const h = (ANNEX.b1 - ANNEX.b0) / 2, edge: Edge = [[h - 0.05, 5.72], [1.85, 5.78], [1.4, 6.08], [1.02, 6.55], [0.76, 7.2], [0.62, 7.27], ...arch(0.58, 7.3, 0.5, 5)];
  const end = (S: Side, front: boolean): RoofPart[] => { const c = S.s(ANNEX.mid); return [...shaped(S.F, c, ANNEX.top, h, edge, { ledge: [0.72, 7.27], cope: 0.13 }), ...[1, -1].flatMap((k) => bar(S.F, ...([c + k * (h - 0.35), c + k * (h + 0.12)].sort((m, n) => m - n) as [number, number]), 5.4, 5.75, 0.08, STONE, -HALF - 0.05)), ...(front ? slit(S.F, c, 6.05, 6.9, 0.24) : [])]; };
  return [...end(side([ANNEX.a0, ANNEX.b0], [ANNEX.a0, ANNEX.b1]), true), ...end(side([ANNEX.a1, ANNEX.b1], [ANNEX.a1, ANNEX.b0]), false)];
};

const FACES: (readonly P[])[] = [];
const lay = (...f: P[]): void => { FACES.push(f); };
const line = (...ends: readonly (readonly [P, P])[]): RoofPart[] => nearOnly(ends.map(([p, q]) => hull(RIDGE_LINE, ...[p, q].flatMap(([a, b, y]) => [[a - 0.09, b - 0.09, y - 0.03], [a + 0.09, b + 0.09, y - 0.03], [a - 0.09, b + 0.09, y - 0.03], [a + 0.09, b - 0.09, y - 0.03], [a, b, y + 0.07]] as const))));
function eaves(S: Side, p: number, q: number, yWall: number, yEdge = EAVE, out = OUT): RoofPart[] {
  const [s0, s1] = [S.s(p), S.s(q)].sort((m, n) => m - n) as [number, number], F = S.F, n = Math.max(1, Math.round((s1 - s0) / 0.62));
  const body: RoofPart = { type: 'crystal', colour: SLATE, corners: [s0, s1].flatMap((s) => [F.at3(s, -0.06, yEdge - 0.14), F.at3(s, -0.06, yWall + ((yWall - yEdge) * 0.06) / out), F.at3(s, out, yEdge), F.at3(s, out, yEdge - 0.14)]) };
  return [body, bar(F, s0, s1, yEdge - 0.13, yEdge - 0.01, out + 0.11, PIPE, out), ...nearOnly(range(n).map((i) => { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; return F.solid([[s - 0.045, yEdge - 0.3], [s + 0.045, yEdge - 0.3], [s + 0.045, yEdge - 0.13], [s - 0.045, yEdge - 0.13]], 0.02, out - 0.06, SASH); }))];
}
const foot = (ridge: number, run: number, edge = EAVE, out = OUT): number => edge + ((ridge - edge) * out) / (run + out);
const kN = foot(RIDGE, NORTH.b1 - NORTH.mid), kS0 = foot(RIDGE, SOUTH.mid - SOUTH.b0), kS1 = foot(RIDGE, SOUTH.b1 - SOUTH.mid);
const TOP = { a0: -5.75, a1: -0.5 } as const, kW = foot(RIDGE, TOP.a0 - MAIN.a0), kE = foot(RIDGE, MAIN.a1 - TOP.a1);
const slopes = (): RoofPart[] => {
  const w = NORTH.a0 + HALF, e = EAST_A - HALF, sw = SOUTH.a0 + HALF, N = NORTH, S = SOUTH, y = WALL_TOP - 0.05;
  lay([w, N.b1, kN], [MAIN.a0, N.b1, kN], [TOP.a0, N.mid, RIDGE], [w, N.mid, RIDGE]); lay([w, N.b0, kN], [e, N.b0, kN], [e, N.mid, RIDGE], [w, N.mid, RIDGE]); lay([TOP.a1, N.mid, RIDGE], [e, N.mid, RIDGE], [e, N.b1, kN]);
  lay([sw, S.b1, kS1], [e, S.b1, kS1], [e, S.mid, RIDGE], [sw, S.mid, RIDGE]); lay([sw, S.b0, kS0], [MAIN.a0, S.b0, kS0], [TOP.a0, S.mid, RIDGE], [sw, S.mid, RIDGE]); lay([TOP.a1, S.mid, RIDGE], [e, S.mid, RIDGE], [e, S.b0, kS0]);
  lay([MAIN.a0, N.b1, kW], [MAIN.a0, S.b0, kW], [TOP.a0, S.mid, RIDGE], [TOP.a0, N.mid, RIDGE]); lay([MAIN.a1, N.b1, kE], [MAIN.a1, S.b0, kE], [TOP.a1, S.mid, RIDGE], [TOP.a1, N.mid, RIDGE]);
  const main = (b: number): P[] => [[MAIN.a0, b, y], [MAIN.a0, b, kW], [TOP.a0, b, RIDGE], [TOP.a1, b, RIDGE], [MAIN.a1, b, kE], [MAIN.a1, b, y]];
  return [
    ...[[w, e]].flatMap(([p, q]) => [hull(SLATE, ...[p!, q!].flatMap((a): P[] => [[a, N.b0, y], [a, N.b0, kN], [a, N.mid, RIDGE], [a, N.b1, kN], [a, N.b1, y]]))]),
    hull(SLATE, ...[sw, e].flatMap((a): P[] => [[a, S.b0, y], [a, S.b0, kS0], [a, S.mid, RIDGE], [a, S.b1, kS1], [a, S.b1, y]])),
    hull(SLATE, ...main(N.b1), ...main(S.b0)),
    hull(SLATE, ...main(N.b1), [TOP.a0, N.mid, RIDGE], [TOP.a1, N.mid, RIDGE], [TOP.a0, N.mid, y], [TOP.a1, N.mid, y]), hull(SLATE, ...main(S.b0), [TOP.a0, S.mid, RIDGE], [TOP.a1, S.mid, RIDGE], [TOP.a0, S.mid, y], [TOP.a1, S.mid, y]),
    prism([[TOP.a0 + 0.05, N.mid], [TOP.a1 - 0.05, N.mid], [TOP.a1 - 0.05, S.mid], [TOP.a0 + 0.05, S.mid]], RIDGE - 0.1, RIDGE + 0.05, DECK),
    ...line([[w, N.mid, RIDGE], [TOP.a0, N.mid, RIDGE]], [[TOP.a1, N.mid, RIDGE], [e, N.mid, RIDGE]], [[sw, S.mid, RIDGE], [TOP.a0, S.mid, RIDGE]], [[TOP.a1, S.mid, RIDGE], [e, S.mid, RIDGE]], [[TOP.a0, N.mid, RIDGE], [TOP.a0, S.mid, RIDGE]], [[TOP.a1, N.mid, RIDGE], [TOP.a1, S.mid, RIDGE]]),
  ];
};
const skylight = (p: (u: number, v: number, up: number) => P, w: number, l: number, h = 0.12): RoofPart[] => [hull(BARS, ...[-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [p((i * w) / 2, (j * l) / 2, -0.05), p((i * w) / 2, (j * l) / 2, h)]))), ...nearOnly([hull(DARK, ...[-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [p(i * (w / 2 - 0.09), j * (l / 2 - 0.09), h - 0.02), p(i * (w / 2 - 0.09), j * (l / 2 - 0.09), h + 0.02)])))])];
const flatTop = (): RoofPart[] => {
  const y = RIDGE + 0.05, [a0, a1, b0, b1] = [-4.1, -1.9, 3.8, 6.6];
  return [
    prism([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y - 0.02, y + 0.55, LEAD), hull('#a39d8f', [a0 - 0.12, b0 - 0.12, y + 0.55], [a1 + 0.12, b0 - 0.12, y + 0.55], [a1 + 0.12, b1 + 0.12, y + 0.55], [a0 - 0.12, b1 + 0.12, y + 0.55], [(a0 + a1) / 2, b0 + 1.1, y + 1.45], [(a0 + a1) / 2, b1 - 1.1, y + 1.45]),
    ...skylight((u, v, up) => [-3.2 + u, -6.5 + v, y + up], 1.1, 0.9, 0.28), ...nearOnly([[-3.35, -1.9], [-1.4, 9.2], [-4.6, 13.2]].map(([a, b]) => prism([[a! - 0.13, b! - 0.13], [a! + 0.13, b! - 0.13], [a! + 0.13, b! + 0.13], [a! - 0.13, b! + 0.13]], y - 0.02, y + 0.5, LEAD))),
    ...chimney(-6, 10.8, -5.2, 11.6, 14.6, 17),
  ];
};

interface Slope { wall: number; rise: number }
function hood(F: Face, c: number, half: number, low: number, ridge: number, R: Slope, front = 0.3): RoofPart[] {
  const back = (y: number): number => -Math.max(front + 0.2, (y - R.wall) / R.rise), h = half - 0.06, b0 = back(low), b1 = back(ridge), out: RoofPart[] = [];
  const q = (s: number, t: number, y: number): P => { const [x, , z] = F.at3(s, t, y), r = (17 * Math.PI) / 180; return [x * Math.cos(r) - z * Math.sin(r), x * Math.sin(r) + z * Math.cos(r), y]; };
  out.push(hull(BRICK, ...[-1, 1].flatMap((k) => [q(c + k * h, -front, WALL_TOP - 0.4), q(c + k * h, -front, low), q(c + k * h, b0, low), q(c + k * h, -front - 0.1, WALL_TOP - 0.4)])));
  out.push(hull(SLATE, ...[-1, 1].flatMap((k) => [q(c + k * (h + 0.08), -front, low - 0.06), q(c + k * (h + 0.08), b0, low - 0.06), q(c + k * (h + 0.08), -front, low + 0.02), q(c + k * (h + 0.08), b0, low + 0.02)]), q(c, -front, ridge), q(c, b1, ridge)));
  for (const k of [-1, 1]) lay(q(c + k * (h + 0.08), -front, low + 0.02), q(c + k * (h + 0.08), b0, low + 0.02), q(c, b1, ridge), q(c, -front, ridge));
  return [...out, ...line([q(c, -front, ridge), q(c, b1, ridge)])];
}
const SMALL = (half: number): Edge => [[half - 0.27, 13.12], [half - 0.4, 13.2], [0.62, 13.72], [0.5, 14.3], [0.46, 14.42], [0.4, 14.5], ...arch(0.4, 14.52, 0.46, 5)];
function curly(S: Side, at: number, R: Slope, half = 1.24, edge = SMALL(half)): RoofPart[] {
  const c = S.s(at), F = S.F;
  SASHES.add(F, c, ROW.third);
  return [
    ...shaped(F, c, WALL_TOP, half, edge, { thick: 0.3, cope: 0.13, out: 0.06, ledge: [0.47, 14.45] }), ...hood(F, c, half, 12.75, 14.15, R),
    ...[-1, 1].flatMap((k) => { const [p, q] = [c + k * (half - 0.3), c + k * (half + 0.1)].sort((m, n) => m - n) as [number, number], [u, v] = [c + k * (half - 0.05), c + k * (half + 0.1)].sort((m, n) => m - n) as [number, number]; return [bar(F, p, q, 12.4, 12.95, 0.03, BRICK, -0.36), F.solid([[p - 0.04, 12.95], [q + 0.04, 12.95], [q + 0.02, 13.12], [(p + q) / 2 + 0.06, 13.3], [(p + q) / 2 - 0.06, 13.3], [p - 0.02, 13.12]], -0.4, 0.08, STONE), F.solid([[u, 12.05], [v, 12.3], [v, 12.42], [u, 12.42]].map(([s, y]): Pt => [k > 0 ? s! : u + v - s!, y!]), -0.34, 0.05, STONE)]; }),
    ...nearOnly([bar(F, c - 0.09, c + 0.09, 13.25, 13.75, 0.02, SHADE), bar(F, c - 0.2, c + 0.2, 13.75, 13.86, 0.05, STONE), bar(F, c - 0.2, c + 0.2, 13.14, 13.25, 0.06, STONE), F.solid(disc(c, 14.58, 0.13), -0.02, 0.05, STONE)]),
  ];
}
function plain(S: Side, at: number, R: Slope, o: { half?: number; low?: number; peak?: number; tablet?: boolean; n?: number; w?: number; row?: typeof ROW.third } = {}): RoofPart[] {
  const { half = 1.2, low = 12.45, peak = 14.1, tablet = true, n = 2, w = 0.76, row = ROW.third } = o, c = S.s(at), F = S.F;
  SASHES.add(F, c, row, n, w);
  return [
    ...shaped(F, c, WALL_TOP - 0.1, half, [[half, low], [0, peak]], { thick: 0.3, cope: 0.1, out: 0.05 }), ...hood(F, c, half - 0.1, low - 0.12, peak - 0.2, R),
    ...nearOnly([...[-1, 1].map((k) => bar(F, ...([c + k * (half - 0.22), c + k * (half + 0.1)].sort((m, q) => m - q) as [number, number]), low - 0.28, low + 0.04, 0.07, STONE, -0.32)), ...(tablet ? [bar(F, c - 0.27, c + 0.27, peak - 1.05, peak - 0.92, 0.06, STONE), bar(F, c - 0.1, c + 0.1, peak - 0.92, peak - 0.6, 0.015, SHADE)] : [])]),
  ];
}
const WEST_AT = [-2.65, 1.5, 5.87, 10.15] as const, EAST_AT = [-2.4, 3.9, 9.6] as const;
const between = (lo: number, hi: number, at: readonly number[], half: number): [number, number][] => { const cut = [lo, ...at.flatMap((c) => [c - half, c + half]), hi]; return range(cut.length / 2).map((i) => [cut[2 * i]!, cut[2 * i + 1]!]); };
const dormers = (): RoofPart[] => {
  const west = side([MAIN.a0, NORTH.b1], [MAIN.a0, SOUTH.b0]), east = side([MAIN.a1, SOUTH.b0], [MAIN.a1, NORTH.b1]), nn = side([NORTH.a1, NORTH.b0], [NORTH.a0, NORTH.b0]), ns = side([NORTH.a0, NORTH.b1], [MAIN.a0, NORTH.b1]);
  const ss = side([SOUTH.a0, SOUTH.b1], [SOUTH.a1, SOUTH.b1]), sn = side([MAIN.a0, SOUTH.b0], [SOUTH.a0, SOUTH.b0]);
  const rise = (wall: number): number => (wall - EAVE) / OUT, W = { wall: kW, rise: rise(kW) }, E = { wall: kE, rise: rise(kE) }, N = { wall: kN, rise: rise(kN) }, S = { wall: kS1, rise: rise(kS1) };
  const big = nn.s(-2.95), F = nn.F, half = 2.55;
  SASHES.add(F, big - 1.05, ROW.third); SASHES.add(F, big + 1.05, ROW.third);
  const tail = ss.s(-3.0), T = ss.F;
  SASHES.add(T, ss.s(-2.82), ROW.third, 2, 0.66);
  return [
    ...WEST_AT.flatMap((b) => curly(west, b, W)), ...between(NORTH.b1, SOUTH.b0, WEST_AT, 1.24).flatMap(([p, q]) => eaves(west, p, q, kW)),
    ...EAST_AT.flatMap((b) => plain(east, b, E)), ...between(NORTH.b1, SOUTH.b0, EAST_AT, 1.2).flatMap(([p, q]) => eaves(east, p, q, kE)),
    ...eaves(ns, NORTH.a0 + HALF, MAIN.a0, kN), ...eaves(sn, SOUTH.a0 + HALF, MAIN.a0, kS0),
    ...plain(ss, -7.75, S, { half: 1.48, low: 12.75, peak: 14.4 }), ...eaves(ss, SOUTH.a0 + HALF, -9.23, kS1), ...eaves(ss, -6.27, -4.2, kS1), ...eaves(ss, TOWER.a + TOWER.r, EAST_A - HALF, kS1),
    brick(T, [[ss.s(-4.2), 0], [ss.s(TOWER.a - TOWER.r + 0.1), 0]], WALL_TOP, 12.3, 0.3, false), T.solid([[ss.s(-4.32), 12.3], [ss.s(-1.9), 12.3], [ss.s(-1.9), 12.46], [ss.s(-4.32), 12.46]], -1.1, 0.16, LEAD),
    T.solid([[ss.s(-4.18), 11.3], [ss.s(-1.9), 11.3], [ss.s(-1.9), 12.3], [ss.s(-4.18), 12.3]], -1, -0.3, BRICK), ...nearOnly([bar(T, tail - 0.02, tail, 12.28, 12.3, 0.02, LEAD)]),
    ...plain(nn, -13.7, N), ...eaves(nn, NORTH.a0 + HALF, -14.9, kN), ...eaves(nn, -12.5, -5.5, kN), ...eaves(nn, -0.4, NE.a0, kN),
    ...shaped(F, big, WALL_TOP, half, [[half - 0.1, 12.6], [2.1, 12.75], [1.6, 13.2], [1.2, 13.85], [1, 14.45], [0.85, 14.5], ...arch(0.82, 14.52, 0.66, 5)], { thick: 0.35, ledge: [0.98, 14.48] }), ...hood(F, big, half, 12.4, 14.7, N, 0.35), ...slit(F, big, 13.1, 13.9, 0.24),
    ...nearOnly([-1, 1].map((k) => bar(F, ...([big + k * (half - 0.35), big + k * (half + 0.1)].sort((m, q) => m - q) as [number, number]), 12.2, 12.65, 0.08, STONE, -0.4))),
  ];
};

const wings = (): RoofPart[] => {
  const e = 11.2, k = foot(NE_DECK, 3.8, e), y = WALL_TOP - 0.15, D = { a0: 8.8, a1: 16.3, b0: -14.8, b1: -11.2 } as const, Q = NE, R = { wall: k, rise: (k - e) / OUT };
  const S = side([Q.a0, Q.b1], [Q.a1, Q.b1]), E = side([Q.a1, Q.b1], [Q.a1, Q.b0]), N = side([Q.a1, Q.b0], [Q.a0, Q.b0]), W = side([Q.a0, Q.b0], [Q.a0, NORTH.b0]);
  const deck: P[] = [[D.a0, D.b0, NE_DECK], [D.a1, D.b0, NE_DECK], [D.a1, D.b1, NE_DECK], [D.a0, D.b1, NE_DECK]], low: P[] = [[Q.a0, Q.b0, k], [Q.a1, Q.b0, k], [Q.a1, Q.b1, k], [Q.a0, Q.b1, k]];
  low.forEach((p, i) => { const j = (i + 1) % 4; lay(p, low[j]!, deck[j]!, deck[i]!); });
  const cross = (at: number, half: number, peak: number): RoofPart[] => plain(N, at, R, { half, low: 12, peak });
  const r = SE.mid - 0.1, eS = 8.72, w0 = foot(SE_RIDGE, r - SE.a0, eS), w1 = foot(SE_RIDGE, SE.a1 - r, eS), end = SE.b1 - HALF, start = 19.2;
  const SW = side([SE.a0, SOUTH.b1], [SE.a0, SE.b1]), SEe = side([SE.a1, SE.b1], [SE.a1, SE.b0]), SN = side([SE.a1, SE.b0], [EAST_A, SE.b0]);
  lay([SE.a0, SOUTH.b1, w0], [SE.a0, end, w0], [r, end, SE_RIDGE], [r, start, SE_RIDGE]); lay([SE.a1, SE.b0, w1], [SE.a1, end, w1], [r, end, SE_RIDGE], [r, SE.b0, SE_RIDGE]);
  const east = (u: number, b: number): ((x: number, v: number, up: number) => P) => (x, v, up) => { const s = (SE_RIDGE - w1) / (SE.a1 - r); return [u + v * 0.72 + up * 0.7, b + x, w1 + (SE.a1 - u - v * 0.72) * s + up * 0.7]; };
  const west = (u: number, b: number): ((x: number, v: number, up: number) => P) => (x, v, up) => { const s = (SE_RIDGE - w0) / (r - SE.a0); return [u + v * 0.72 - up * 0.7, b + x, w0 + (u + v * 0.72 - SE.a0) * s + up * 0.7]; };
  const ar = 7.2, ay = 5.05, a = foot(ar, 2.15, ay, 0.35), l = foot(7.15, 3.4, 4.35, 0.35), An = side([ANNEX.a1, ANNEX.b0], [ANNEX.a0, ANNEX.b0]), As = side([ANNEX.a0, ANNEX.b1], [LINK.a0, ANNEX.b1]), Lw = side([LINK.a0, ANNEX.b1], [LINK.a0, LINK.b1]), Le = side([LINK.a1, LINK.b1], [LINK.a1, ANNEX.b1]);
  lay([ANNEX.a0 + HALF, ANNEX.b0, a], [ANNEX.a1 - HALF, ANNEX.b0, a], [ANNEX.a1 - HALF, ANNEX.mid, ar], [ANNEX.a0 + HALF, ANNEX.mid, ar]); lay([ANNEX.a0 + HALF, ANNEX.b1, a], [ANNEX.a1 - HALF, ANNEX.b1, a], [ANNEX.a1 - HALF, ANNEX.mid, ar], [ANNEX.a0 + HALF, ANNEX.mid, ar]);
  lay([LINK.a0, ANNEX.b1, l], [LINK.a0, LINK.b1, l], [LINK.mid, LINK.b1, 7.15], [LINK.mid, ANNEX.mid, 7.15]); lay([LINK.a1, ANNEX.b1, l], [LINK.a1, LINK.b1, l], [LINK.mid, LINK.b1, 7.15], [LINK.mid, ANNEX.mid, 7.15]);
  const { a0: b0a, a1: b1a, b0: bb0, b1: bb1, top: bt } = BACK;
  return [
    hull(SLATE, ...low, ...deck, ...low.map(([p, q]): P => [p, q, y])), prism([[D.a0 + 0.05, D.b0 + 0.05], [D.a1 - 0.05, D.b0 + 0.05], [D.a1 - 0.05, D.b1 - 0.05], [D.a0 + 0.05, D.b1 - 0.05]], NE_DECK - 0.1, NE_DECK + 0.05, '#8d9091'),
    ...line(...deck.map((p, i): [P, P] => [p, deck[(i + 1) % 4]!]), ...([1, 2] as const).map((i): [P, P] => [low[i]!, deck[i]!])), ...skylight((u, v, up) => [13.6 + u, -13.4 + v, NE_DECK + 0.05 + up], 0.9, 0.9, 0.3), ...nearOnly([prism([[15.1, -13.3], [15.5, -13.3], [15.5, -12.9], [15.1, -12.9]], NE_DECK, NE_DECK + 0.55, LEAD)]),
    ...plain(S, 8.85, R, { low: 12.3, peak: 13.9 }), ...plain(S, 18.5, R, { low: 12.3, peak: 13.9 }), ...plain(E, -12.6, R, { low: 12.3, peak: 13.9 }), ...cross(7.05, 2.3, 13.75), ...cross(18.25, 2.25, 13.7),
    ...between(EAST_A + 0.3, Q.a1 + OUT, [8.85, 18.5], 1.2).flatMap(([p, q]) => eaves(S, p, q, k, e)), ...between(Q.b0, Q.b1 + OUT, [-12.6], 1.2).flatMap(([p, q]) => eaves(E, p, q, k, e)), ...eaves(N, 9.35, 16, k, e), ...eaves(W, Q.b0, NORTH.b0, k, e),
    hull(SLATE, [SE.a0, start, SE_TOP - 0.05], [SE.a0, start, w0], [r, start, SE_RIDGE], [r, start, SE_TOP - 0.05], [SE.a0, end, SE_TOP - 0.05], [SE.a0, end, w0], [r, end, SE_RIDGE], [r, end, SE_TOP - 0.05]),
    hull(SLATE, ...[SE.b0 + 0.25, end].flatMap((b): P[] => [[r, b, SE_TOP - 0.05], [r, b, SE_RIDGE], [SE.a1, b, w1], [SE.a1, b, SE_TOP - 0.05]])),
    SN.F.solid([[SN.s(SE.a1), SE_TOP - 0.05], [SN.s(SE.a1), w1 - 0.05], [SN.s(EAST_A), SE_RIDGE - 0.35], [SN.s(EAST_A), SE_TOP - 0.05]], -0.3, 0.002, BRICK),
    ...line([[r, SE.b0 + 0.25, SE_RIDGE], [r, end, SE_RIDGE]]), ...eaves(SW, TOWER.b + TOWER.r, end, w0, eS), ...eaves(SEe, end, SE.b0, w1, eS),
    ...[19.1, 23.2, 26.1].flatMap((b) => skylight(east(6.75, b), 0.95, 1.35, 0.1)), ...skylight(west(3.55, 26.1), 0.95, 1.35, 0.1),
    hull(SLATE, ...[ANNEX.a0 + HALF, ANNEX.a1 - HALF].flatMap((p): P[] => [[p, ANNEX.b0, 5], [p, ANNEX.b0, a], [p, ANNEX.mid, ar], [p, ANNEX.b1, a], [p, ANNEX.b1, 5]])), ...line([[ANNEX.a0 + HALF, ANNEX.mid, ar], [ANNEX.a1 - HALF, ANNEX.mid, ar]], [[LINK.mid, ANNEX.mid, 7.15], [LINK.mid, LINK.b1, 7.15]]),
    hull(SLATE, ...[ANNEX.b1, LINK.b1].flatMap((b): P[] => [[LINK.a0, b, 4.3], [LINK.a0, b, l], [LINK.mid, b, 7.15], [LINK.a1, b, l], [LINK.a1, b, 4.3]]), [LINK.mid, ANNEX.mid, 7.15], [LINK.mid, ANNEX.mid, 4.3]),
    ...eaves(An, ANNEX.a1 - HALF, ANNEX.a0 + HALF, a, ay, 0.35), ...eaves(As, ANNEX.a0 + HALF, LINK.a0, a, ay, 0.35), ...eaves(Lw, ANNEX.b1, LINK.b1, l, 4.35, 0.35), ...eaves(Le, ANNEX.b1, LINK.b1, l, 4.35, 0.35),
    prism([[STUB.a0, STUB.b0], [STUB.a1, STUB.b0], [STUB.a1, STUB.b1], [STUB.a0, STUB.b1]], STUB.top - 0.1, STUB.top + 0.03, DECK), course([[STUB.a1, STUB.b1], [STUB.a1, STUB.b0], [STUB.a0, STUB.b0], [STUB.a0, STUB.b1]], STUB.top, STUB.top + 0.35, 0.0, BRICK, 'brick', MORTAR, { depth: 0.3 }), course([[STUB.a1, STUB.b1], [STUB.a1, STUB.b0], [STUB.a0, STUB.b0], [STUB.a0, STUB.b1]], STUB.top + 0.35, STUB.top + 0.45, 0.06, STONE, undefined, undefined, { depth: 0.42 }),
    ...skylight((u, v, up) => [18.6 + u, -19.3 + v, STUB.top + 0.03 + up], 1.1, 0.8, 0.25),
    hull(LEAD, [b0a, bb0 - 0.1, bt], [b1a + 0.15, bb0 - 0.1, bt], [b1a + 0.15, bb1 + 0.1, bt], [b0a, bb1 + 0.1, bt], [b0a, bb0 + 0.7, bt + 0.6], [b1a - 0.9, bb0 + 0.7, bt + 0.6], [b1a - 0.9, bb1 - 0.7, bt + 0.6], [b0a, bb1 - 0.7, bt + 0.6]),
  ];
};

const at = (p: readonly AB[]): LocalXZ[] => p.map(([a, b]) => ab(a, b));
const ringed = (r0: number, y0: number, r1: number, y1: number, colour: string): RoofPart => hull(colour, ...octagon(r0).map(([a, b]): P => [a, b, y0]), ...octagon(r1).map(([a, b]): P => [a, b, y1]));
const round8 = (r: number, y: number, h: number, depth: number): RoofPart => { const o = octagon(r); return { type: 'wallCourse', path: at([...o, o[0]!]).reverse(), y, height: h, depth, colour: BRICK, surface: 'brick', mortar: MORTAR }; };
const BATTER: readonly Pt[] = [[1.72, 14.45], [1.6, 14.7], [1.5, 15], [1.42, 15.35], [1.36, 15.75], [1.32, 16.35]];
const drumAt = (y: number): number => { const i = Math.max(1, BATTER.findIndex(([, v]) => v >= y)), [r0, y0] = BATTER[i - 1]!, [r1, y1] = BATTER[i]!; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); };
export const cap = (): RoofPart[] => {
  const step = 0.19, lean = (i: number): Face => { const o = octagon(1.33), l = o[(i + 1) % 8]!, r = o[i]!; return side(l, r).F; };
  const pier = (i: number): RoofPart[] => {
    const q = Math.PI / 8 + (i * Math.PI) / 4, u = [Math.cos(q), Math.sin(q)] as const, v = [-u[1], u[0]] as const, p = (d: number, w: number, y: number): P => [TOWER.a + u[0] * d + v[0] * w, TOWER.b + u[1] * d + v[1] * w, y], d = (y: number): number => drumAt(y) / Math.cos(Math.PI / 8);
    const lift = (y0: number, y1: number, w: number, more: number, colour: string): RoofPart => hull(colour, ...[y0, y1].flatMap((y) => [-w, w].flatMap((s) => [p(d(y) - 0.15, s, y), p(d(y) + more, s, y)])));
    return [...nearOnly([lift(14.5, 14.78, 0.17, 0.2, STONE), hull(STONE, ...[-0.13, 0.13].flatMap((w) => [p(d(14.75) - 0.1, w, 14.72), p(d(14.75) + 0.2, w, 14.72), p(d(15.1) + 0.12, w, 15.05), p(d(15.3) + 0.04, w, 15.35), p(d(15.3) - 0.1, w, 15.35)]))]), lift(15.3, 16.35, 0.12, 0.07, SHADE)];
  };
  return [
    ringed(1.93, 12.98, 2.2, 13.3, WORN), ringed(2.24, 13.3, 2.2, 13.46, STONE), round8(1.98, 13.46, 0.84, 0.4), ringed(2.08, 14.3, 1.9, 14.46, WORN),
    ...range(10).map((i) => round8(drumAt(14.45 + (i + 0.5) * step), 14.45 + i * step, step + 0.01, 0.3)), ...range(8).flatMap(pier),
    ...range(8).flatMap((i) => { const F = forward(lean(i), -0.02), s = F.length / 2, y = 15.92; return nearOnly([F.solid(disc(s, y, 0.3, 10), -0.05, 0.05, SHADE), F.solid(disc(s, y, 0.23, 10), 0, 0.08, SASH), F.solid(disc(s, y, 0.17, 10), 0.02, 0.09, GLASS), bar(F, s - 0.17, s + 0.17, y - 0.015, y + 0.015, 0.1, SASH, 0.05), bar(F, s - 0.015, s + 0.015, y - 0.17, y + 0.17, 0.1, SASH, 0.05), ...([[0, 1], [1, 0], [0, -1], [-1, 0]] as const).map(([u, v]) => bar(F, s + u * 0.3 - 0.06, s + u * 0.3 + 0.06, y + v * 0.3 - 0.06, y + v * 0.3 + 0.06, 0.09, STONE))]); }),
    ringed(1.36, 16.3, 1.46, 16.72, GREEN), ringed(1.5, 16.72, 1.78, 16.98, GREEN), ringed(1.8, 16.98, 1.84, 17.14, GREEN), ringed(1.84, 17.14, 1.56, 17.4, GREEN),
    hull(SLATE, ...([[1.5, 17.36], [1.47, 17.7], [1.34, 18.1], [1.1, 18.48], [0.78, 18.78], [0.42, 18.98], [0.2, 19.05]] as const).flatMap(([r, y]) => octagon(r).map(([a, b]): P => [a, b, y]))),
    ...nearOnly(range(8).flatMap((i) => ([[1.5, 17.4], [1.47, 17.7], [1.34, 18.1], [1.1, 18.48], [0.78, 18.78], [0.42, 18.98]] as const).slice(1).map(([r1, y1], j) => { const [r0, y0] = ([[1.5, 17.4], [1.47, 17.7], [1.34, 18.1], [1.1, 18.48], [0.78, 18.78], [0.42, 18.98]] as const)[j]!, p = octagon(r0)[i]!, q = octagon(r1)[i]!; return hull(LEAD, ...([[p, y0], [q, y1]] as const).flatMap(([[a, b], y]): P[] => [[a - 0.035, b - 0.035, y], [a + 0.035, b - 0.035, y], [a + 0.035, b + 0.035, y], [a - 0.035, b + 0.035, y], [a, b, y + 0.05]])); }))),
    hull(LEAD, ...([[0.26, 19], [0.3, 19.12], [0.14, 19.3], [0.17, 19.45], [0.1, 19.65], [0.02, 20.6]] as const).flatMap(([r, y]) => octagon(r).map(([a, b]): P => [a, b, y]))),
  ];
};

const chimneys = (): RoofPart[] => [
  ...chimney(5.42, -7.68, 6.42, -6.7, 0, 17.5), ...chimney(15.4, -8.5, 16.45, -7.6, 11, 16.6), ...chimney(-15, -13.1, -14, -12.1, 11.2, 16.9), ...chimney(-10.3, 19.5, -9.25, 20.45, 11.2, 16.9),
  ...chimney(4.25, 28.1, 5.5, 29, 10.8, 18.05),
];
export const roofs = (): RoofPart[] => {
  const w = NORTH, s = SOUTH, parts = [
    ...slopes(), ...flatTop(), ...dormers(), ...wings(), ...cap(), ...chimneys(), ...charles(), ...annex(),
    ...great(side([w.a0, w.b0], [w.a0, w.b1]), w.mid, (w.b1 - w.b0) / 2), ...great(side([s.a0, s.b0], [s.a0, s.b1]), s.mid, (s.b1 - s.b0) / 2),
    ...great(side([EAST_A, w.b1], [EAST_A, w.b0]), w.mid, (w.b1 - w.b0) / 2), ...great(side([EAST_A, s.b1], [EAST_A, s.b0]), s.mid, (s.b1 - s.b0) / 2),
    ...[[-1, 1], [1, 1], [-1, -1]].map(([i, j]) => { const o = octagon(TOWER.r + 0.02), c: AB = [TOWER.a + i! * TOWER.r, TOWER.b + j! * TOWER.r], near = [...o].sort((p, q) => Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(q[0] - c[0], q[1] - c[1])).slice(0, 2); return hull(STONE, [c[0], c[1], TOWER.foot - 0.02], ...near.map(([a, b]): P => [a, b, TOWER.foot - 0.02]), ...near.map(([a, b]): P => [a, b, TOWER.foot + 1.2])); }),
  ];
  return [...parts, slates(FACES, 0.24, SLATE_LINE)];
};
