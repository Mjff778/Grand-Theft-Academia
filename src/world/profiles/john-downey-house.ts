import type { BuildingProfile, DoorSpec, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, corbels, face, ringStones, roundWindow, type Face } from './kit/stonework.ts';
import { ab, BAY, BENCH, BREAST, GABLE, MAIN, PORCH, rect, STACK, STEPS, wall, WING, type AB } from './kit/john-downey-house-plan.ts';

const BRICK = '#8a4636', MORTAR = '#6e3529', DARKBRICK = '#724038', PIER = '#954936';
const TILE = '#8f3c2a', TILELINE = '#552016';
const BROWN = '#7c5a51', ROUGH = '#765850', SILL = '#54443f';
const PALE = '#b5a78f', PALELINE = '#94866f', WOOD = '#363b42', SASH = '#2d3035', GLASS = '#2f3839', LEAD = '#48504e';
const SLATE = '#3f4346', WINGSLATE = '#596166', GUTTER = '#6f6a66', METAL = '#c9ccca', IRON = '#212224', DOOR = '#5b2f25', BLACKSTONE = '#33373a', PAVING = '#b9b6ae';

type Solid = RoofPart & { type: 'crystal' };
type Pt = [number, number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const inner = (p: AB, q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 + (0.5 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 - (0.5 * (q[0] - p[0])) / l]; };
const frame = (p: AB, q: AB): Face => wall(p, q, inner(p, q));
const free = (p: AB, q: AB): Face => face(ab(...p), ab(...q), ab(...inner(p, q)));
const p3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block(rect(a0, b0, a1, b1), y0, y1, colour);
const hull = (pts: readonly (readonly [a: number, b: number, y: number])[], colour: string): Solid => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => p3(a, b, y)) });
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const field = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
const win = (F: Face, s0: number, s1: number, y0: number, y1: number, lights?: readonly number[]): StripWindow => ({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: +(y1 - y0).toFixed(3), ...(lights ? { lights } : {}) });
const skin = (path: LocalXZ[], y0: number, y1: number, depth: number, colour: string, surface: 'brick' | 'fishscale' | 'rough-stone', mortar: string, closed = true): RoofPart => ({ type: 'wallCourse', path, y: y0, height: +(y1 - y0).toFixed(3), depth, surface, mortar, colour, closed });

const M = MAIN, W1 = frame([M.w, M.n], BAY[0]!), B1 = frame(BAY[0]!, BAY[1]!), B2 = frame(BAY[1]!, BAY[2]!), B3 = frame(BAY[2]!, BAY[3]!), W2 = frame(BAY[3]!, [M.w, M.s]);
const S1 = frame([M.w, M.s], [PORCH.w, M.s]), SU = frame([M.w, M.s], [WING.w, M.s]), N1 = frame([M.e, M.n], [M.w, M.n]), sN = (a: number): number => M.e - a, sS = (a: number): number => a - M.w;
const FRONT: readonly AB[] = [[M.w, M.n], ...BAY, [M.w, M.s]];
const offset = (line: readonly AB[], d: number): AB[] => line.map((p, i) => {
  const dirs = [[line[i - 1], p], [p, line[i + 1]]].flatMap(([u, v]) => { if (!u || !v) return []; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [[(v[0] - u[0]) / l, (v[1] - u[1]) / l] as const]; });
  const n = dirs.map(([x, y]) => [-y, x] as const), sx = n.reduce((t, q) => t + q[0], 0), sy = n.reduce((t, q) => t + q[1], 0), k = d / (sx * n[0]![0] + sy * n[0]![1]);
  return [p[0] + sx * k, p[1] + sy * k];
});
const ROUND: readonly AB[] = [[M.e, M.n], ...FRONT, [PORCH.w, M.s]], UPPERROUND: readonly AB[] = [[M.e, M.n], ...FRONT, [WING.w, M.s]];
const course = (line: readonly AB[], y0: number, y1: number, out: number, colour: string): RoofPart[] => { const b = offset(line, -0.06), f = offset(line, out); return range(line.length - 1).map((i) => block([b[i]!, b[i + 1]!, f[i + 1]!, f[i]!], y0, y1, colour)); };
const line2 = (line: readonly AB[], out: number): LocalXZ[] => offset(line, out).map(([a, b]) => ab(a, b));
const COURSES: RoofPart[] = [
  skin(line2(ROUND, 0.09), 0, 1.38, 0.14, ROUGH, 'rough-stone', '#4c3731'), ...nearOnly([...course(ROUND, 1.36, 1.44, 0.07, BROWN), ...course(ROUND, 1.72, 1.79, 0.05, BRICK)]), ...course(ROUND, 2.3, 2.5, 0.1, SILL), ...course(UPPERROUND, 6.03, 6.2, 0.1, SILL),
  ...course(BAY, 4.76, 5.1, 0.05, BROWN), ...nearOnly([...course(BAY, 5.32, 5.46, 0.08, BRICK), ...course(BAY, 5.24, 5.32, 0.04, PIER), bar(W2, 0.25, 0.6, 3.95, 4.05, 0.06, BRICK), bar(W2, 2.75, W2.length, 3.95, 4.05, 0.06, BRICK), ...course(BAY, 7.42, 7.52, 0.06, PIER)]),
];
const WEAVE: RoofPart[] = nearOnly([[B1, 0.1, 1.6], [B3, 0.35, 1.7]].flatMap((v) => { const [F, s0, s1] = v as [Face, number, number]; return range(9).flatMap((i) => [1, -1].map((k): RoofPart => { const c = s0 + 0.1 + ((i + 0.5) * (s1 - s0 - 0.2)) / 9, h = 0.34, y = 8.0; return F.solid([[c - 0.012 - k * 0.12, y - h], [c + 0.012 - k * 0.12, y - h], [c + 0.012 + k * 0.12, y + h], [c - 0.012 + k * 0.12, y + h]], -0.02, 0.014, MORTAR); })); }));

const windows: StripWindow[] = [], dressings: RoofPart[] = [];
const sash = (F: Face, s0: number, s1: number, y0: number, y1: number, o: { sill?: boolean; head?: 'flat' | 'arch' | 'none' } = {}): void => {
  windows.push(win(F, s0, s1, y0, y1)); const m = (y0 + y1) / 2, c = (s0 + s1) / 2;
  dressings.push(...nearOnly([bar(F, s0 + 0.03, s1 - 0.03, m - 0.035, m + 0.035, 0.1, SASH, 0.02)]));
  if (o.sill) dressings.push(...nearOnly([bar(F, s0 - 0.12, s1 + 0.12, y0 - 0.18, y0, 0.12, SILL)]));
  if (o.head === 'flat') dressings.push(...nearOnly([bar(F, s0 - 0.12, s1 + 0.12, y1, y1 + 0.26, 0.045, SILL)]));
  if (o.head === 'arch') dressings.push(...nearOnly(ringStones(F, c, s1 - s0, y1 - 0.02, PIER, { deep: 0.24, out: 0.05, k: 6, rise: 0.14 })));
};
const arched = (F: Face, c: number, w: number, y0: number, h: number, ring: number, bars = false): RoofPart[] => [
  ...roundWindow(F, c, y0, w, h, SASH, GLASS, { out: 0.06, bar: 0.08, k: 6, bars }), ...nearOnly(ringStones(F, c, w, y0 + h - w / 2, PIER, { deep: ring, out: 0.045, k: 10 })),
  ...nearOnly(range(ring > 0.4 ? 2 : 1).flatMap((i) => ringStones(F, c, w + 2 * (0.17 + i * 0.19), y0 + h - w / 2, MORTAR, { deep: 0.018, out: 0.052, k: 10, t0: 0.03 }))),
];
sash(B1, 0.2, 0.86, 2.5, 4.76); sash(B2, 0.14, 1.34, 2.5, 4.76); sash(B3, 0.5, 1.28, 2.5, 4.76);
sash(B1, 0.22, 0.82, 6.2, 7.38); sash(B3, 0.55, 1.3, 6.2, 7.38);
sash(S1, sS(-20.7), sS(-19.85), 2.32, 4.7, { sill: true, head: 'arch' }); sash(S1, sS(-16.85), sS(-16.05), 3.0, 4.08, { sill: true, head: 'flat' }); sash(SU, sS(-14.5), sS(-13.78), 6.2, 8.2, { head: 'arch' });
sash(N1, sN(-12.2), sN(-11.3), 2.5, 4.6, { head: 'flat', sill: true }); sash(N1, sN(-11.9), sN(-10.9), 6.2, 7.9, { head: 'arch' });
const ARCHES: RoofPart[] = [
  ...arched(W2, 1.78, 1.34, 2.5, 2.2, 0.62, true), ...nearOnly(ringStones(W2, 1.78, 1.34 + 1.24, 2.5 + 2.2 - 0.67, BRICK, { deep: 0.1, out: 0.09, k: 12 })), ...arched(W2, 1.84, 1.44, 6.2, 1.98, 0.4, true), ...arched(B2, 0.74, 1.08, 6.2, 1.98, 0.36),
  ...arched(N1, sN(-17.15), 1.2, 6.2, 2.0, 0.26), ...arched(N1, sN(-14.45), 1.05, 5.95, 1.95, 0.26),
];
const CELLAR: RoofPart[] = [[S1, sS(-20.3)], [N1, sN(-19)]].flatMap((v) => { const [F, c] = v as [Face, number]; return nearOnly([F.solid(archOutline(c, 0.22, 1.0, 0.72, 0.2, 5), 0, 0.13, '#5d6468'),bar(F, c - 0.03, c + 0.03, 0.25, 0.9, 0.16, '#b9bdbd', 0.1), ...ringStones(F, c, 1.0, 0.72, PIER, { deep: 0.2, out: 0.14, rise: 0.2, k: 6 })]); });

const roofY = (b: number): number => M.ridge - Math.abs(b - M.mid) * M.slope;
const GF = free([GABLE.w, M.n], [GABLE.w, M.s]), gs = (b: number): number => b - M.n, GW = GABLE.w, GY = GABLE.foot + 0.34, STEP = 0.3;
const GWIN = { s0: gs(-20.94), s1: gs(-16.84), y0: 9.75, y1: 11.62 } as const;
const TILES: RoofPart[] = [
  hull([[GW + 0.03, M.n, GY], [GW + 0.03, M.s, GY], [M.w + 0.4, M.n, GY], [M.w + 0.4, M.s, GY], [GW + 0.03, M.n, roofY(M.n) - 0.1], [GW + 0.03, M.s, roofY(M.s) - 0.1], [M.w + 0.4, M.n, roofY(M.n) - 0.1], [M.w + 0.4, M.s, roofY(M.s) - 0.1], [GW + 0.03, M.mid, M.ridge - 0.1], [M.w + 0.4, M.mid, M.ridge - 0.1]], TILE),
  ...range(17).flatMap((i): RoofPart[] => {
    const y0 = GY + i * STEP, y1 = y0 + STEP, half = Math.min(4.65, (M.ridge - 0.25 - (y0 + y1) / 2) / M.slope); if (half < 0.15) return [];
    const run = (p: number, q: number): RoofPart[] => (q - p > 0.05 ? [skin([ab(GW, p), ab(GW, q)], y0, y1, 0.05, TILE, 'fishscale', TILELINE, false)] : []);
    return run(M.mid - half, M.mid + half);
  }),
];
const rake = (k: 1 | -1, a0: number, a1: number, d0: number, d1: number, colour: string, b1 = 5.05): Solid => hull([a0, a1].flatMap((a) => [[0, d0], [0, d1], [b1, d0], [b1, d1]].map(([d, h]) => [a, M.mid + k * d!, M.ridge - d! * M.slope + h!] as const)), colour);
const RAKES: RoofPart[] = ([1, -1] as const).flatMap((k) => [
  rake(k, GABLE.rake, GABLE.rake + 0.1, -0.78, 0.02, WOOD), rake(k, GABLE.rake - 0.1, GABLE.rake + 0.05, 0.03, 0.12, METAL), rake(k, GABLE.rake + 0.08, GW + 0.02, -0.16, -0.08, WOOD), ...nearOnly([rake(k, GABLE.rake - 0.07, GABLE.rake + 0.1, -0.2, 0.04, '#2f343a')]),
  ...nearOnly([0.55, 2.55, 4.75].map((d) => hull([[d - 0.09, -0.72], [d + 0.09, -0.9], [d + 0.09, -0.14], [d - 0.09, 0.02]].flatMap(([x, h]) => [GABLE.rake - 0.09, GABLE.rake + 0.02].map((a) => [a, M.mid + k * x!, M.ridge - d * M.slope + h! + (d - x!) * 0] as const)), '#41474f'))),
]);
const FLARE: readonly Pt[] = [[0.02, 5.3], [0.1, 5.46], [0.13, 6.9], [0.28, 7.6], [0.55, 8.2], [0.96, 8.92], [0.96, 9.72]];
const G = GWIN, gc = (G.s0 + G.s1) / 2;
const GABLEPARTS: RoofPart[] = [
  bar(GF, G.s0, G.s1, G.y0, G.y1, 0.09, WOOD, 0), bar(GF, G.s0 - 0.08, G.s1 + 0.08, G.y0 - 0.09, G.y0 + 0.03, 0.2, WOOD, 0), GF.solid([[G.s0 - 0.08, G.y1 - 0.03], [G.s1 + 0.08, G.y1 - 0.03], [G.s1 + 0.08, G.y1 + 0.08], [gc, G.y1 + 0.24], [G.s0 - 0.08, G.y1 + 0.08]], 0, 0.18, WOOD),
  { type: 'stripWindows', colour: SASH, glass: GLASS, bar: 0.07, deep: 0.14, out: 0.1, windows: [win(GF, G.s0 + 0.24, G.s0 + 1.18, G.y0 + 0.1, G.y1 - 0.36), win(GF, G.s0 + 1.32, G.s1 - 1.32, G.y0 + 0.1, G.y1 - 0.36, [1, 1]), win(GF, G.s1 - 1.18, G.s1 - 0.24, G.y0 + 0.1, G.y1 - 0.36)] },
  ...nearOnly([...[G.s0 + 1.25, G.s1 - 1.25].flatMap((s) => [bar(GF, s - 0.06, s + 0.06, G.y0 + 0.1, G.y1 - 0.4, 0.22, WOOD, 0.08), bar(GF, s - 0.13, s + 0.13, G.y1 - 0.42, G.y1 - 0.3, 0.26, WOOD, 0.08)]), ...[G.s0 + 0.71, G.s1 - 0.71].map((s) => bar(GF, s - 0.46, s + 0.46, 10.6, 10.66, 0.15, SASH, 0.1))]),
  box(GW - 0.02, M.n + 0.3, M.w + 0.2, M.s - 0.3, GABLE.foot, GY, WOOD), box(GW - 0.16, M.n + 0.32, GW + 0.1, M.s - 0.32, GY - 0.14, GY + 0.02, WOOD), ...nearOnly([...corbels(GF, 0.55, GF.length - 0.55, GABLE.foot - 0.13, 0.2, 0.16, 0.08, 0.5, WOOD), ...range(42).map((i) => bar(GF, 0.45 + i * 0.205, 0.55 + i * 0.205, GABLE.foot + 0.1, GABLE.foot + 0.18, 0.06, WOOD, 0))]),
  ...[[M.n - 0.04, M.n + 0.3], [M.s - 0.3, M.s + 0.04]].flatMap(([b0, b1]) => FLARE.slice(1).map(([o1, y1], i) => { const [o0, y0] = FLARE[i]!; return hull([b0!, b1!].flatMap((b) => [[M.w + 0.05, y0], [M.w - o0, y0], [M.w - o1, y1], [M.w + 0.05, y1]].map(([a, y]) => [a!, b, y!] as const)), PIER); })),
];

const EAVE = 5.05;
const slates = (pts: readonly (readonly [a: number, b: number, y: number])[], thick: number, colour: string, line: string): RoofPart[] => {
  const ring = pts.map(([a, b, y]) => p3(a, b, y + 0.012));
  return [{ type: 'crystal', colour, corners: pts.flatMap(([a, b, y]) => [p3(a, b, y), p3(a, b, y - thick)]) }, { type: 'scoreLines', dir: 'courses', pitch: 0.22, width: 0.025, out: 0.01, colour: line, faces: [ring] }];
};
const eaveB = (k: 1 | -1): number => M.mid + k * EAVE, eaveY = M.ridge - EAVE * M.slope;
const ROOFS: RoofPart[] = [
  hull([M.w + 0.3, M.e].flatMap((a) => [[M.n, M.plate - 0.05], [M.s, M.plate - 0.05], [M.s, roofY(M.s) - 0.14], [M.n, roofY(M.n) - 0.14], [M.mid, M.ridge - 0.14]].map(([b, y]) => [a, b!, y!] as const)), BRICK),
  ...slates([[GABLE.rake + 0.02, eaveB(1), eaveY], [M.e + 0.12, eaveB(1), eaveY], [M.e + 0.12, M.mid, M.ridge], [GABLE.rake + 0.02, M.mid, M.ridge]], 0.13, SLATE, '#2c2f31'), ...slates([[M.e + 0.12, eaveB(-1), eaveY], [GABLE.rake + 0.02, eaveB(-1), eaveY], [GABLE.rake + 0.02, M.mid, M.ridge], [M.e + 0.12, M.mid, M.ridge]], 0.13, SLATE, '#2c2f31'),
  box(GABLE.rake, M.mid - 0.12, M.e + 0.12, M.mid + 0.12, M.ridge - 0.1, M.ridge + 0.05, METAL),
  ...nearOnly([box(GW, M.s + 0.32, WING.w - 0.3, M.s + 0.46, eaveY - 0.18, eaveY - 0.04, GUTTER), box(GW, M.n - 0.46, M.e, M.n - 0.32, eaveY - 0.18, eaveY - 0.04, GUTTER), bar(N1, sN(-18.25), sN(-18.15), 0.1, 9.3, 0.17, GUTTER, 0.06)]),
];
const wingY = (a: number): number => WING.ridge - Math.abs(a - WING.mid) * WING.slope;
const WW = WING.w - 0.3, valley = (y: number): number => M.mid + (M.ridge - y) / M.slope;
const WS = frame([WING.w, WING.s], [M.e, WING.s]), WF = frame([WING.w, PORCH.s - 6.25], [WING.w, WING.s]);
const COPE = WING.s + 0.02;
const WINGROOF: RoofPart[] = [
  hull([valley(WING.ridge) - 0.2, WING.s].flatMap((b) => [[WING.w, WING.plate - 0.05], [M.e, WING.plate - 0.05], [M.e, wingY(M.e) - 0.13], [WING.w, wingY(WING.w) - 0.13], [WING.mid, WING.ridge - 0.13]].map(([a, y]) => [a!, b, y!] as const)), DARKBRICK),
  ...slates([[WW, valley(wingY(WW)), wingY(WW)], [WW, WING.s - 0.1, wingY(WW)], [WING.mid, WING.s - 0.1, WING.ridge], [WING.mid, valley(WING.ridge), WING.ridge]], 0.12, WINGSLATE, '#424a4e'), ...slates([[M.e + 0.12, WING.s - 0.1, wingY(M.e + 0.12)], [M.e + 0.12, valley(wingY(M.e + 0.12)), wingY(M.e + 0.12)], [WING.mid, valley(WING.ridge), WING.ridge], [WING.mid, WING.s - 0.1, WING.ridge]], 0.12, WINGSLATE, '#424a4e'),
  box(WING.mid - 0.1, valley(WING.ridge), WING.mid + 0.1, WING.s - 0.1, WING.ridge - 0.08, WING.ridge + 0.05, METAL), hull([[WW, valley(wingY(WW)), wingY(WW) + 0.03], [WW + 0.16, valley(wingY(WW)), wingY(WW) + 0.18], [WING.mid, valley(WING.ridge) - 0.02, WING.ridge + 0.04], [WING.mid + 0.16, valley(WING.ridge) - 0.02, WING.ridge + 0.02], [WW, valley(wingY(WW)) + 0.02, wingY(WW) - 0.05]], METAL),
  ...([-1, 1] as const).map((k) => { const e = k < 0 ? WING.w - 0.32 : M.e + 0.1, d = Math.abs(e - WING.mid); return hull([COPE - 0.62, COPE + 0.04].flatMap((b) => [[WING.mid, WING.ridge + 0.5], [WING.mid, WING.ridge + 0.32], [e, WING.ridge - d * WING.slope + 0.5], [e, WING.ridge - d * WING.slope + 0.32]].map(([a, y]) => [a!, b, y!] as const)), PALE); }),
  ...([-1, 1] as const).map((k) => { const e = k < 0 ? WING.w : M.e, d = Math.abs(e - WING.mid); return hull([COPE - 0.55, COPE - 0.02].flatMap((b) => [[WING.mid, WING.ridge + 0.34], [WING.mid, WING.plate], [e, WING.ridge - d * WING.slope + 0.34], [e, WING.plate]].map(([a, y]) => [a!, b, y!] as const)), DARKBRICK); }),
  box(WW + 0.02, M.s - 0.2, WW + 0.16, WING.s - 0.65, wingY(WW) - 0.2, wingY(WW) - 0.06, GUTTER), ...nearOnly(range(9).map((i) => { const u = (i + 1) / 10, a = WING.w - 0.32 + u * 2.87; return box(a - 0.015, COPE - 0.63, a + 0.015, COPE + 0.05, wingY(a) + 0.4, wingY(a) + 0.53, PALELINE); })),
];

const OL: readonly AB[] = [[-22.0, M.s], [-20.95, -13.45], [-19.05, -13.45], [-18.75, M.s]];
const grown = (d: number): AB[] => { const o = offset(OL, d); return [[o[0]![0], M.s], o[1]!, o[2]!, [o[3]![0], M.s]]; };
const close = (l: readonly AB[]): AB[] => [...l, [l[3]![0], M.s - 0.06], [l[0]![0], M.s - 0.06]];
const OF = range(3).map((i) => free(OL[i]!, OL[i + 1]!));
const flared = (d0: number, y0: number, d1: number, y1: number, colour: string): Solid => hull([...close(grown(d0)).map(([a, b]) => [a, b, y0] as const), ...close(grown(d1)).map(([a, b]) => [a, b, y1] as const)], colour);
const ORIEL: RoofPart[] = [
  block(close(grown(0)), 6.05, 8.4, WOOD), flared(0.02, 8.3, 0.2, 8.75, WOOD), block(close(grown(0.24)), 8.72, 8.88, WOOD), block(close(grown(0.2)), 8.87, 8.95, '#8b9396'), block(close(grown(0.06)), 6.02, 6.2, WOOD),
  flared(0.2, 5.12, 0.04, 6.05, TILE), flared(-0.45, 4.8, 0.14, 5.14, '#2c2a2a'),
  { type: 'stripWindows', colour: WOOD, glass: LEAD, bar: 0.09, deep: 0.08, out: 0.03, windows: [[OF[0]!, [1, 1]], [OF[1]!, [1, 1, 1]], [OF[2]!, [1]]].flatMap((v) => { const [F, l] = v as [Face, number[]]; return [win(F, 0.08, F.length - 0.06, 6.22, 7.68, l), win(F, 0.08, F.length - 0.06, 7.7, 8.28, l)]; }) },
  ...nearOnly(range(3).map((i): RoofPart => { const u = (i + 1) / 4, lo = grown(0.2 - 0.16 * u), F = free(lo[1]!, lo[2]!); return bar(F, 0, F.length, 5.12 + 0.93 * u, 5.14 + 0.93 * u, 0.015, TILELINE); })),
];
const dormer = (c: number, k: 1 | -1): RoofPart[] => {
  const f = 4.12, half = 0.98, foot = roofY(M.mid + k * f) - 0.05, eave = 11.15, top = 12.24, F = k > 0 ? free([c - half, M.mid + f], [c + half, M.mid + f]) : free([c + half, M.mid - f], [c - half, M.mid - f]);
  const d = (y: number): number => (M.ridge - y) / M.slope, bk = (y: number): number => M.mid + k * d(y), out = M.mid + k * (f + 0.22);
  return [
    hull([c - half, c + half].flatMap((a) => [[M.mid + k * f, foot], [M.mid + k * f, eave], [bk(eave) - k * 0.1, eave], [bk(foot) - k * 0.1, foot - 0.1]].map(([b, y]) => [a, b!, y!] as const)), WOOD),
    F.solid([[-0.1, eave], [2 * half + 0.1, eave], [half, top - 0.12]], -0.9, 0.02, TILE),
    ...([-1, 1] as const).flatMap((s) => slates(s * k > 0 ? [[c + s * (half + 0.2), out, eave - 0.12], [c + s * (half + 0.2), bk(eave - 0.12), eave - 0.12], [c, bk(top), top], [c, out, top]] : [[c + s * (half + 0.2), bk(eave - 0.12), eave - 0.12], [c + s * (half + 0.2), out, eave - 0.12], [c, out, top], [c, bk(top), top]], 0.1, SLATE, '#2c2f31')),
    ...([-1, 1] as const).map((s) => F.solid([[half, top - 0.02], [half, top - 0.28], [half + s * (half + 0.2), eave - 0.4], [half + s * (half + 0.2), eave - 0.14]], 0.12, 0.22, WOOD)),
    { type: 'stripWindows', colour: SASH, glass: GLASS, bar: 0.08, deep: 0.07, windows: [win(F, 0.25, 2 * half - 0.25, foot + 0.18, eave - 0.1, [1, 1])] },
  ];
};

const P = PORCH, PW = frame([P.w, M.s], [P.w, P.s]), PS = frame([P.w, P.s], [WING.w, P.s]), sP = (b: number): number => b - M.s, PLINE: readonly AB[] = [[P.w, M.s], [P.w, P.s], [WING.w, P.s]];
const DC = sP(-13.28), DW = 1.5, DY = STEPS.top, SPRING = 3.62;
const pointed = (c: number, w: number, spring: number, rise: number, k = 4): Pt[] => [...range(k + 1).map((i): Pt => { const u = i / k; return [c - (w / 2) * Math.cos((Math.PI / 2) * u) ** 0.85, spring + rise * Math.sin((Math.PI / 2) * u)]; }), ...range(k).map((i): Pt => { const u = 1 - (i + 1) / k; return [c + (w / 2) * Math.cos((Math.PI / 2) * u) ** 0.85, spring + rise * Math.sin((Math.PI / 2) * u)]; })];
const pointedRing = (F: Face, c: number, w: number, spring: number, rise: number, deep: number, out: number, colour: string, k = 4): RoofPart[] => { const i = pointed(c, w, spring, rise, k), o = pointed(c, w + 2 * deep, spring, rise + deep * 1.15, k); return range(i.length - 1).map((n) => F.solid([i[n]!, i[n + 1]!, o[n + 1]!, o[n]!], -0.05, out, colour)); };
const quoins = (F: Face, s: number, dir: 1 | -1, y0: number, y1: number, w: number, out: number, step = 0.32): RoofPart[] => nearOnly(range(Math.floor((y1 - y0) / step / 2)).map((i) => bar(F, Math.min(s, s + dir * w), Math.max(s, s + dir * w), y0 + (2 * i + 0.4) * step, y0 + (2 * i + 1.4) * step, out, PALE)));
const mullioned = (F: Face, s0: number, s1: number, y0: number, y1: number, lights: readonly number[], thick: readonly number[]): RoofPart[] => {
  const all = lights.reduce((p, q) => p + q, 0), free0 = s1 - s0 - 0.36 - thick.reduce((p, q) => p + q, 0), k = free0 / all, m = y0 + (y1 - y0) * 0.52, wins: StripWindow[] = []; let s = s0 + 0.18;
  lights.forEach((l, i) => { wins.push(win(F, s, s + l * k, y0 + 0.16, m - 0.05), win(F, s, s + l * k, m + 0.05, y1 - 0.16)); s += l * k + (thick[i] ?? 0); });
  return [bar(F, s0, s1, y0, y1, 0.05, PALE), { type: 'stripWindows', colour: '#6d6250', glass: '#343c3b', bar: 0.04, deep: 0.075, out: 0.06, windows: wins }, bar(F, s0 - 0.08, s1 + 0.08, y0 - 0.12, y0 + 0.02, 0.12, PALE), { type: 'scoreLines', dir: 'ribs', pitch: 0.115, width: 0.012, out: 0.066, colour: '#6f7672', faces: wins.map((v) => { const w = Math.hypot(v.right[0] - v.left[0], v.right[1] - v.left[1]), c = Math.hypot(v.left[0] - F.at(0, 0)[0], v.left[1] - F.at(0, 0)[1]); return field(F, c + 0.04, c + w - 0.04, v.y + 0.04, v.y + v.height - 0.04); }) }, { type: 'scoreLines', dir: 'courses', pitch: 0.15, width: 0.012, out: 0.066, colour: '#6f7672', faces: wins.map((v) => { const w = Math.hypot(v.right[0] - v.left[0], v.right[1] - v.left[1]), c = Math.hypot(v.left[0] - F.at(0, 0)[0], v.left[1] - F.at(0, 0)[1]); return field(F, c + 0.04, c + w - 0.04, v.y + 0.04, v.y + v.height - 0.04); }) }];
};
const PORCHPARTS: RoofPart[] = [
  ...nearOnly([...course(PLINE, 4.98, 5.08, 0.12, PALE), ...course(PLINE, 5.62, 5.74, 0.14, PALE)]), ...course(PLINE, 5.1, 5.42, 0.03, PALE), ...course(PLINE, 5.74, 5.86, 0.24, PALE), box(P.w - 0.1, M.s, WING.w, P.s + 0.1, P.top - 0.02, P.top + 0.06, '#a08568'),
  ...nearOnly(range(26).map((i) => bar(PW, 0.2 + i * 0.235, 0.32 + i * 0.235, 5.16 + (i % 2) * 0.07, 5.3 + (i % 3) * 0.03, 0.08, PALELINE, 0))),
  PW.solid([[DC - DW / 2, DY], [DC + DW / 2, DY], ...pointed(DC, DW, SPRING, 0.95).reverse()], -0.05, 0.02, DOOR), ...nearOnly([...pointedRing(PW, DC, DW, SPRING, 0.95, 0.2, 0.09, PALE), ...pointedRing(PW, DC, DW + 0.4, SPRING, 1.17, 0.06, 0.13, PALELINE), bar(PW, DC - DW / 2 - 0.2, DC - DW / 2, DY, SPRING, 0.09, PALE), bar(PW, DC + DW / 2, DC + DW / 2 + 0.2, DY, SPRING, 0.09, PALE)]), ...quoins(PW, DC + DW / 2 + 0.2, 1, DY, SPRING, 0.14, 0.05),
  ...nearOnly([bar(PW, DC - 0.012, DC + 0.012, DY + 0.05, SPRING + 0.85, 0.03, '#2f1813', 0), ...[-0.62, -0.42, -0.22, 0.22, 0.42, 0.62].map((d) => bar(PW, DC + d - 0.008, DC + d + 0.008, DY + 0.05, SPRING + 0.1, 0.028, '#47241c', 0)), ...[-0.06, 0.06].map((d) => bar(PW, DC + d - 0.02, DC + d + 0.02, DY + 1.0, DY + 1.2, 0.08, '#b89b5a', 0)), bar(PW, DC - DW / 2, DC + DW / 2, DY + 0.02, DY + 0.16, 0.035, '#47241c', 0)]),
  { type: 'stripWindows', colour: '#3d211a', glass: '#9aa39d', bar: 0.03, deep: 0.05, out: 0.035, windows: [win(PW, DC - 0.42, DC - 0.24, DY + 1.3, DY + 1.78), win(PW, DC + 0.24, DC + 0.42, DY + 1.3, DY + 1.78)] },
  ...mullioned(PW, sP(-11.98), sP(-8.28), 2.5, 4.68, [0.62, 0.62, 0.62, 0.62, 0.62], [0.24, 0.1, 0.1, 0.24]), ...quoins(PW, sP(-11.98), -1, 2.5, 4.68, 0.14, 0.05), ...quoins(PW, sP(-8.28), 1, 2.5, 4.68, 0.14, 0.05), ...mullioned(PS, 0.55, 1.65, 2.5, 4.68, [0.5, 0.5], [0.1]),
  ...nearOnly(course(PLINE, 1.3, 1.42, 0.05, DARKBRICK)),
];
const LANCETS: RoofPart[] = [-14.0 + 0.12, -11.65, -9.42].flatMap((b): RoofPart[] => {
  const c = b - (P.s - 6.25), y0 = 7.42, sp = 8.45, rim: Pt[] = [[c - 0.36, y0], [c + 0.36, y0], ...pointed(c, 0.72, sp, 0.62, 3).reverse()], pane: Pt[] = [[c - 0.17, y0 + 0.13], [c + 0.17, y0 + 0.13], ...pointed(c, 0.34, sp, 0.38, 3).reverse()];
  return [WF.solid(rim, -0.05, 0.05, PALE), { ...WF.solid(pane, -0.05, 0.055, '#5b5140'), glass: '#343c3b', bands: [{ from: WF.at3(c, 0.055, y0 + 0.15), to: WF.at3(c, 0.055, sp + 0.36), width: 0.3 }] }, ...nearOnly([...[-1, 1].flatMap((k) => range(3).map((i) => bar(WF, c + k * 0.36 - (k < 0 ? 0.1 : 0), c + k * 0.36 + (k > 0 ? 0.1 : 0), y0 + 0.12 + i * 0.36, y0 + 0.3 + i * 0.36, 0.045, PALE))), bar(WF, c - 0.17, c - 0.08, sp + 0.03, sp + 0.13, 0.115, PALE, 0.05), bar(WF, c + 0.08, c + 0.17, sp + 0.03, sp + 0.13, 0.115, PALE, 0.05)])];
});
const BR = BREAST, ST = STACK, CW = frame([BR.w, WING.s], [BR.w, BR.s]), CS = frame([BR.w, BR.s], [BR.e, BR.s]);
const CHIMNEY: RoofPart[] = [
  ...nearOnly([bar(WF, 0.25, WF.length - 0.05, 9.24, 9.36, 0.06, PALE), bar(WF, 1.28, 1.38, P.top, 9.3, 0.1, '#5f6a75', 0.02), bar(CW, 0, CW.length + 0.02, 5.0, 5.1, 0.05, DARKBRICK), bar(CS, -0.02, CS.length + 0.02, 5.0, 5.1, 0.05, DARKBRICK)]),
  box(WING.w - 0.22, WING.s - 0.5, WING.w + 0.35, WING.s + 0.2, P.top, 9.0, DARKBRICK), box(WING.w - 0.3, WING.s - 0.53, WING.w + 0.2, WING.s + 0.24, 7.55, 7.7, PALE), hull([[WING.w - 0.3, WING.s - 0.56, 8.95], [WING.w - 0.3, WING.s + 0.26, 8.95], [WING.w - 0.3, WING.s - 0.15, 9.75], [WING.w + 0.3, WING.s - 0.56, 8.95], [WING.w + 0.3, WING.s + 0.26, 8.95], [WING.w + 0.3, WING.s - 0.15, 9.75]], PALE), box(WING.w - 0.34, WING.s - 0.62, WING.w + 0.2, WING.s + 0.04, 9.9, 10.25, PALE),
  ...([[BR.w, ST.w], [BR.e, ST.e]] as const).map(([p, q]) => hull([[p - Math.sign(q - p) * 0.08, 9.75], [p - Math.sign(q - p) * 0.08, 9.9], [q, 9.75], [q, 10.85]].flatMap(([a, y]) => [WING.s - 0.05, BR.s + 0.08].map((b) => [a!, b, y!] as const)), PALE)), hull([[ST.w, 9.75], [ST.e, 9.75], [ST.w, 10.85], [ST.e, 10.85]].flatMap(([a, y]) => [[WING.s - 0.05, y], [ST.s, y], [BR.s + 0.08, Math.min(y!, 9.95)]].map(([b, h]) => [a!, b!, h!] as const)), DARKBRICK),
  ...nearOnly(range(4).flatMap((i) => [[BR.w, ST.w], [BR.e, ST.e]].map(([p, q]) => { const u = (i + 0.6) / 4.4, a = p! + (q! - p!) * u, y = 9.9 + 0.95 * u; return box(a - 0.02, WING.s - 0.05, a + 0.02, BR.s + 0.09, y - 0.05, y + 0.035, PALELINE); }))),
  box(ST.w, ST.n - 0.02, ST.e, ST.s, 10.2, ST.top - 0.5, DARKBRICK), box(ST.w - 0.05, ST.n - 0.07, ST.e + 0.05, ST.s + 0.05, ST.top - 1.15, ST.top - 1.03, PALE), box(ST.w - 0.06, ST.n - 0.08, ST.e + 0.06, ST.s + 0.06, ST.top - 0.55, ST.top - 0.16, DARKBRICK), box(ST.w - 0.12, ST.n - 0.14, ST.e + 0.12, ST.s + 0.12, ST.top - 0.18, ST.top, PALE),
  bar(CS, 0.95, 2.25, 6.3, 7.3, 0.06, PALE), CS.solid([[0.95, 7.28], [2.25, 7.28], [1.6, 8.1]], -0.05, 0.06, PALE), ...nearOnly([...ringStones(CS, 1.6, 0.44, 7.2, PALELINE, { deep: 0.07, out: 0.1, k: 8 }), ...[1.27, 1.6, 1.93].map((s) => bar(CS, s - 0.09, s + 0.09, 6.42, 7.0, 0.075, '#8f7d66', 0))]),
];

const Z = STEPS, TR = (i: number): number => (Z.top * (Z.n - 1 - i)) / Z.n;
const run3 = (p: AB, y0: number, q: AB, y1: number, h0: number, h1: number, t: number, colour: string): Solid => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: Pt = [(-(q[1] - p[1]) / l) * (t / 2), ((q[0] - p[0]) / l) * (t / 2)]; return hull([[p, y0], [q, y1]].flatMap(([r, y]) => [1, -1].flatMap((k) => [h0, h1].map((h) => [(r as AB)[0] + k * n[0], (r as AB)[1] + k * n[1], (y as number) + h] as const))), colour); };
const FENCE = free([Z.w - 0.08, M.s], [Z.w - 0.08, Z.s + (Z.n - 1) * Z.tread]);
const HEDGE = [[-14.05, -12.9, 0.62, 0.75], [-12.95, -11.7, 0.74, 0.9], [-11.75, -10.6, 0.66, 0.8], [-10.65, -9.45, 0.72, 0.85]] as const;
const FOOTB = Z.s + (Z.n - 1) * Z.tread;
const TERRACE: RoofPart[] = [
  box(Z.w, M.s, Z.e, Z.s, 0, Z.top - 0.12, '#1f2123'), box(Z.w - 0.02, M.s, Z.e, Z.s + 0.02, Z.top - 0.13, Z.top, PAVING), box(Z.w + 0.05, Z.s - 0.1, Z.e, Z.s + 0.02, 1.4, Z.top - 0.1, PAVING), ...range(Z.n - 1).map((i) => box(Z.w + 0.05, Z.s + i * Z.tread, Z.e - 0.05, Z.s + (i + 1) * Z.tread, 0, TR(i), i % 2 ? '#aeaba3' : PAVING)), ...range(Z.n - 1).map((i) => box(Z.w - 0.02, Z.s + i * Z.tread, Z.w + 0.05, Z.s + (i + 1) * Z.tread, 0, TR(i) - 0.03, '#1f2123')),
  run3([Z.w - 0.08, M.s], Z.top, [Z.w - 0.08, FOOTB], Z.top, 1.0, 1.05, 0.05, IRON),
  { type: 'scoreLines', dir: 'ribs', pitch: 0.11, width: 0.028, out: 0.01, colour: IRON, faces: [field(FENCE, 0, FENCE.length, 0.05, Z.top + 1.02)] }, { type: 'scoreLines', dir: 'ribs', pitch: 0.11, width: 0.028, out: 0.01, colour: IRON, faces: [[...field(FENCE, 0, FENCE.length, 0.05, Z.top + 1.02)].reverse()] },
  ...nearOnly([run3([Z.e - 0.12, Z.s], Z.top, [Z.e - 0.12, FOOTB], TR(Z.n - 1), 0.88, 0.93, 0.05, IRON), run3([Z.w + 0.1, Z.s], Z.top, [Z.w + 0.1, FOOTB], TR(Z.n - 1), 0.88, 0.93, 0.05, IRON), box(Z.e - 0.15, Z.s - 0.03, Z.e - 0.09, Z.s + 0.03, Z.top - 0.02, Z.top + 0.93, IRON), box(Z.e - 0.15, FOOTB - 0.05, Z.e - 0.09, FOOTB + 0.01, 0, 0.92, IRON)]),
  ...HEDGE.flatMap(([b0, b1, h, d]) => { const pts = [0, 1].flatMap((u) => [[-18.55, 0], [-18.6, h - 0.1], [-18.85, h], [-18.55 - d + 0.12, h - 0.06], [-18.55 - d, h * 0.5], [-18.5 - d, 0]].map(([a, y]) => [a!, u ? b1 : b0, y!] as const)); return [hull(pts, '#3d4a2b')]; }),
  ...nearOnly([{ type: 'flecks', faces: HEDGE.flatMap(([b0, b1, h, d]) => { const F = free([-18.55 - d, b0], [-18.55 - d, b1]); return [{ left: F.at(0, 0.02), right: F.at(F.length, 0.02), y0: 0.03, y1: h }]; }), density: 45, size: 0.13, colours: ['#4d5f33', '#33402a', '#66713f'] }]),
  box(...BENCH, 0, 0.45, BLACKSTONE),
];
const FA = -23.62, FB = -24.55, FM = (FA + FB) / 2, FLIGHTS = [[-17.6, 0, -13.3, 3.15], [-13.3, 3.15, -16.6, 6.15]] as const;
const FIRE: RoofPart[] = nearOnly([
  ...FLIGHTS.flatMap(([a0, y0, a1, y1]) => [FA - 0.02, FB].flatMap((b) => [run3([a0, b], y0, [a1, b], y1, -0.22, -0.02, 0.04, IRON), run3([a0, b], y0, [a1, b], y1, 0.92, 0.97, 0.04, IRON)]).concat(range(14).map((i) => { const u = (i + 0.5) / 14, a = a0 + (a1 - a0) * u, y = y0 + (y1 - y0) * u; return hull([[a - 0.13, FB, y], [a + 0.13, FB, y], [a - 0.13, FA, y], [a + 0.13, FA, y + 0.03], [a - 0.13, FB, y + 0.03]].map((q) => q as unknown as readonly [number, number, number]), IRON); }))),
  box(-13.4, FB, -12.2, FA, 3.08, 3.15, IRON), box(-17.9, FB, -16.5, FA, 6.08, 6.15, IRON), ...[[-12.25, 0], [-17.85, 0], [-13.35, 0]].map(([a]) => box(a!, FB, a! + 0.06, FB + 0.06, 0, a! < -17 ? 7.1 : 4.1, IRON)),
  box(-13.4, FB, -12.2, FB + 0.04, 4.05, 4.1, IRON), box(-17.9, FB, -16.5, FB + 0.04, 7.05, 7.1, IRON), box(-17.9, FB, -17.86, FA, 7.05, 7.1, IRON), box(-12.24, FB, -12.2, FA, 4.05, 4.1, IRON),
  ...[-16.35, -15.95].map((a) => box(a, FM + 0.42, a + 0.05, FM + 0.47, 6.1, 10.3, IRON)), ...range(12).map((i) => box(-16.33, FM + 0.43, -15.93, FM + 0.46, 6.4 + i * 0.32, 6.43 + i * 0.32, IRON)),
]);

const DOORS: DoorSpec[] = [{ wall: ab(P.w, -13.28), width: 1.5, height: 2.6, shape: 'rect' }];

export default {
  osm: 'w28516684',
  name: 'John Downey House',
  wall: BRICK, roof: SLATE, trim: SILL, glass: GLASS, style: 'blank', surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [ab(-10.5, -11), ab(-10.5, -7), ab(-14.2, -10)], minLength: 0.1, colour: DARKBRICK }],
  doors: DOORS,
  roofParts: [
    ...COURSES, ...WEAVE, { type: 'stripWindows', colour: SASH, glass: GLASS, bar: 0.09, deep: 0.07, out: 0.045, windows }, ...dressings, ...ARCHES, ...CELLAR, ...TILES, ...RAKES, ...GABLEPARTS, ...ROOFS, ...WINGROOF,
    ...ORIEL, ...dormer(-16.2, 1), ...dormer(-15.3, -1), ...PORCHPARTS, ...LANCETS, ...CHIMNEY, ...TERRACE, ...FIRE,
  ],
} satisfies BuildingProfile;
