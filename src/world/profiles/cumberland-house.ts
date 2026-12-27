import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import {
  ab, BAY, BAY_B, BOW, CORNICE, E, EAST, EAST_FLAT, EAST_PIER, EAVES, FLIGHT, FLOOR, JOG, LANDING, LINK, N, OVER, PIER, PITCH, RISERS, ROOM, S, S2, STACKS, TREAD, VERANDAH, VEST, VEST_B, W, wall, WING, WING_STEPS, type AB,
} from './kit/cumberland-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#bfa87b', BROWN = '#a8946d';
const STONE = '#b3a88f', RUBBLE = '#a0968a', LIGHT = '#c9c0aa', JOINT = '#7d7468', STEP = '#a39584', CONCRETE = '#b4b0a6';
const WHITE = '#e6e1d4', CREAM = '#d8d0bd', GAP = '#8f8672';
const GREEN = '#1f6354', GUTTER = '#3a4042', METAL = '#738580', SEAM = '#62746f', FLAT = '#85888a', TIN = '#8a939b';
const SHUTTER = '#6d5044', LOUVRE = '#4e382f', DOOR = '#4d2b1f', PANEL = '#392019', GRANITE = '#8f665a', TILE = '#8e4a3c';
const GLASS = '#39444a', IRON = '#212326', CREST = '#3c4a63', POT = '#b5694a', PIPE = '#5a5653';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const poly = (p: readonly AB[]): LocalXZ[] => p.map(([a, b]) => ab(a, b));
const plate = (p: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: poly(p), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => plate([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y0, y1, colour);
const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const solid = (pts: readonly (readonly [a: number, b: number, y: number])[], colour: string): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => at3(a, b, y)) });
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const rubble = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): RoofPart[] => {
  const h = (y1 - y0) / 3;
  return [...[0.52, 0.71, 0.45].map((p, i) => lines(F, s0, s1, y0 + i * h, y0 + (i + 1) * h, t, 'ribs', p, 0.03, JOINT)), ...[1, 2].map((i) => lines(F, s0, s1, y0 + i * h - 0.05, y0 + i * h + 0.05, t, 'courses', y0 + i * h, 0.03, JOINT))];
};
const rod = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0]!, d[2]!) || 1, side = Math.hypot(d[0]!, d[2]!) < 1e-6 ? [r, 0, 0] : [(-d[2]! * r) / l, 0, (d[0]! * r) / l];
  const len = Math.hypot(...d), up = [(-d[0]! * d[1]!) / l / len * r, (l / len) * r, (-d[2]! * d[1]!) / l / len * r], upright = l < 1e-6 || Math.abs(d[1]!) > 0.999 * len;
  const v = upright ? [0, 0, r] : up, u = upright ? [r, 0, 0] : side;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]): CrystalPoint => [c[0] + i! * u[0]! + j! * v[0]!, c[1] + i! * u[1]! + j! * v[1]!, c[2] + i! * u[2]! + j! * v[2]!])) };
};

const sash = (F: Face, s: number, y: number, w: number, h: number, cols = 3, rows = 4, o: { out?: number; rail?: number; frame?: string } = {}): RoofPart[] => {
  const { out = 0.07, rail = 0.5, frame = WHITE } = o, g = 0.08;
  return [
    squareWindow(F, s, y, w, h, 1, 1, frame, GLASS, { out, bar: 2 * g }),
    ...(cols > 1 ? [lines(F, s - w / 2 + g, s + w / 2 - g, y + g, y + h - g, out + 0.055, 'ribs', (w - 2 * g) / cols, 0.035, frame)] : []),
    ...(rows > 1 ? [lines(F, s - w / 2 + g, s + w / 2 - g, y + g, y + h - g, out + 0.055, 'courses', (h - 2 * g) / rows, 0.035, frame, (y + g) % ((h - 2 * g) / rows))] : []),
    ...(rail ? nearOnly([bar(F, s - w / 2, s + w / 2, y + h * rail - 0.04, y + h * rail + 0.04, out + 0.09, frame, 0)]) : []),
  ];
};
const sill = (F: Face, s: number, y: number, w: number, out = 0.18): RoofPart[] => nearOnly([bar(F, s - w / 2, s + w / 2, y - 0.16, y, out, STONE)]);
const hood = (F: Face, s: number, y: number, w: number): RoofPart[] => nearOnly([
  bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y, y + 0.17, 0.05, STONE), bar(F, s - w / 2 - 0.16, s + w / 2 + 0.16, y + 0.17, y + 0.24, 0.13, STONE),
  ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.16) - 0.07, s + k * (w / 2 + 0.16) + 0.07, y + 0.05, y + 0.34, 0.1, RUBBLE)),
]);
const shutters = (F: Face, s: number, y: number, w: number, h: number, leaf = 0.55): RoofPart[] => [-1, 1].flatMap((k) => {
  const c = s + k * (w / 2 + leaf / 2 + 0.02);
  return [F.solid(box(c, leaf, y, y + h), -0.03, 0.07, SHUTTER), ...[[0.07, h * 0.42], [h * 0.47, h - 0.07]].map(([u, v]) => lines(F, c - leaf / 2 + 0.06, c + leaf / 2 - 0.06, y + u!, y + v!, 0.075, 'courses', 0.09, 0.045, LOUVRE))];
});
const UP = { y: 5.95, h: 2.58, w: 1.17 } as const;
const upper = (F: Face, s: number): RoofPart[] => [...sash(F, s, UP.y, UP.w, UP.h), ...sill(F, s, UP.y, UP.w + 1), ...hood(F, s, UP.y + UP.h, UP.w), ...shutters(F, s, UP.y - 0.02, UP.w, UP.h)];
const cooler = (F: Face, s: number, y: number, w = 0.62): RoofPart[] => nearOnly([bar(F, s - w / 2, s + w / 2, y, y + 0.42, 0.42, '#cfd1cd')]);

const underEaves = (F: Face, y: number, reach: number, o: { s0?: number; s1?: number; gap?: number; deep?: number; colour?: string } = {}): RoofPart[] => {
  const { s0 = 0, s1 = F.length, gap = 0.98, deep = 0.3, colour = WHITE } = o;
  return [
    bar(F, s0, s1, y - deep - 0.24, y - deep - 0.02, 0.09, colour), lines(F, s0, s1, y - deep - 0.2, y - deep - 0.08, 0.095, 'ribs', 0.19, 0.08, GAP),
    ...nearOnly([bar(F, s0, s1, y - deep - 0.02, y, 0.05, colour), bar(F, s0, s1, y - deep - 0.6, y - deep - 0.55, 0.04, STONE)]),
    ...corbels(F, s0 + 0.12, s1 - 0.12, y - deep, deep, 0.15, reach * 0.86, gap, colour),
  ];
};
const e0 = W - OVER, e1 = E + OVER, n0 = N - OVER, s2 = S2 + OVER, s1 = S + OVER, jog = JOG + OVER, SOFFIT = EAVES - 0.42;
const FW = wall([W, N], [W, S], [0, 0]), FS = wall([W, S], [JOG, S], [0, 0]), FT = wall([JOG, S2], [E, S2], [0, 0]), FE = wall([E, S2], [E, N], [0, 0]), FN = wall([E, N], [W, N], [0, 0]);
const EDGE: AB[] = [[e0, n0], [e1, n0], [e1, s2], [jog, s2], [jog, s1], [-0.15, s1], [-0.15, S + 0.04], [e0 + 1.75, S + 0.04], [e0 + 1.75, s1], [e0, s1]];
const grow = (p: readonly AB[], d: number): AB[] => p.map(([a, b], i) => {
  const [pa, pb] = p[(i + p.length - 1) % p.length]!, [qa, qb] = p[(i + 1) % p.length]!, u = [a - pa, b - pb], v = [qa - a, qb - b], lu = Math.hypot(...u), lv = Math.hypot(...v), n = [u[1]! / lu, -u[0]! / lu], m = [v[1]! / lv, -v[0]! / lv], k = d / (1 + n[0]! * m[0]! + n[1]! * m[1]!);
  return [a + k * (n[0]! + m[0]!), b + k * (n[1]! + m[1]!)];
});
const mainEaves: RoofPart[] = [
  plate(EDGE, SOFFIT, EAVES - 0.14, WHITE), plate(grow(EDGE, 0.07), EAVES - 0.14, EAVES - 0.01, GUTTER),
  ...underEaves(FW, SOFFIT, OVER), ...underEaves(FN, SOFFIT, OVER, { s0: 0, s1: E - LINK.a1 }), ...underEaves(FN, SOFFIT, OVER, { s0: E - WING.a0, s1: FN.length }), ...underEaves(FE, SOFFIT, OVER), ...underEaves(FT, SOFFIT, OVER),
  ...underEaves(FS, SOFFIT, OVER, { s0: 0, s1: 0.95 }), ...underEaves(FS, SOFFIT, OVER, { s0: FS.length - 0.95, s1: FS.length }),
];

type Plane = (a: number, b: number) => number;
const slope = (p: readonly AB[], h: Plane, colour = METAL, foot = EAVES - 0.1): RoofPart => ({ type: 'crystal', colour, corners: p.flatMap(([a, b]) => [at3(a, b, foot), at3(a, b, h(a, b))]) });
const west: Plane = (a) => EAVES + (a - e0) * PITCH, east: Plane = (a) => EAVES + (e1 - a) * PITCH, north: Plane = (_, b) => EAVES + (b - n0) * PITCH, south: Plane = (_, b) => EAVES + (s2 - b) * PITCH, gable: Plane = (a) => EAVES + (jog - a) * PITCH;
const RIDGE = (e0 + jog) / 2, half = RIDGE - e0;
const seams = (p: readonly AB[], h: Plane, dir: 'ribs' | 'courses', pitch = 0.55): RoofPart => ({ type: 'scoreLines', faces: [p.map(([a, b]) => at3(a, b, h(a, b)))], dir, pitch, width: 0.05, colour: SEAM, out: 0.015 });
const westFace: AB[] = [[e0, n0], [e0, S], [RIDGE, S], [RIDGE, n0 + half]], eastFace: AB[] = [[e1, EAST_FLAT.b0 - 0.1], [e1, n0], [3.3, n0 + e1 - 3.3], [3.3, EAST_FLAT.b0 - 0.1]], southFace: AB[] = [[e1, s2], [e1 - 4.95, 9], [RIDGE, 9], [RIDGE, s2]];
const rake = (h: Plane, a0: number, a1: number): RoofPart[] => {
  const strip = (b0: number, b1: number, d0: number, d1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [a0, a1].flatMap((a) => [b0, b1].flatMap((b) => [at3(a, b, h(a, b) - d0), at3(a, b, h(a, b) - d1)])) });
  const n = 6;
  return [strip(S - 0.05, s1, 0, 0.1, METAL), strip(S - 0.05, s1 - 0.02, 0.08, 0.34, WHITE), strip(s1 - 0.01, s1 + 0.07, -0.02, 0.12, GUTTER), strip(S - 0.05, S + 0.09, 0.62, 0.84, WHITE),
    ...nearOnly(range(n).map((i) => { const a = a0 + ((i + 0.9) * (a1 - a0)) / (n + 0.6), y = h(a, 0) - 0.33; return solid([[a - 0.08, S, y], [a + 0.08, S, y], [a - 0.08, S + 0.62, y], [a + 0.08, S + 0.62, y], [a - 0.08, S, y - 0.32], [a + 0.08, S, y - 0.32], [a - 0.08, S + 0.6, y - 0.14], [a + 0.08, S + 0.6, y - 0.14]], WHITE); }))];
};
const roofs: RoofPart[] = [
  slope(westFace, west), slope([[e0, n0], [e1, n0], [e1 - 3, n0 + 3], [e0 + 3, n0 + 3]], north), slope(eastFace, east),
  slope([[e1, EAST_FLAT.b1 - 0.1], [e1, s2], [e1 - (s2 - EAST_FLAT.b1) - 0.1, EAST_FLAT.b1 - 0.1]], east), slope(southFace, south), slope([[RIDGE, 9], [jog, 9], [jog, S], [RIDGE, S]], gable),
  seams(westFace, west, 'ribs'), seams(eastFace, east, 'ribs'), seams(southFace, south, 'ribs'),
  ...rake(west, e0, RIDGE), ...rake(gable, RIDGE, jog),
  solid([[W, S, SOFFIT - 0.02], [JOG, S, SOFFIT - 0.02], [RIDGE, S, west(RIDGE, 0) - 0.3], [W, S, west(W, 0) - 0.3], [JOG, S, west(W, 0) - 0.3], [W, S - 0.3, SOFFIT - 0.02], [JOG, S - 0.3, SOFFIT - 0.02], [RIDGE, S - 0.3, west(RIDGE, 0) - 0.3]], BRICK),
  ...((s: number): RoofPart[] => [
    { ...FS.solid(archOutline(s, 10.35, 0.92, 11.45, 0.24), -0.05, 0.07, WHITE), glass: GLASS, bands: [{ from: FS.at3(s, 0.07, 10.43), to: FS.at3(s, 0.07, 11.7), width: 0.76 }] },
    ...nearOnly([...ringStones(FS, s, 0.92, 11.45, STONE, { deep: 0.16, rise: 0.24, out: 0.1 }), bar(FS, s - 0.02, s + 0.02, 10.35, 11.6, 0.14, WHITE), bar(FS, s - 0.65, s + 0.65, 10.2, 10.35, 0.14, STONE)]),
  ])(RIDGE - W),
  plate([[EAST_FLAT.a, EAST_FLAT.b0 - 0.1], [E + 0.35, EAST_FLAT.b0 - 0.1], [E + 0.35, EAST_FLAT.b1], [EAST_FLAT.a, EAST_FLAT.b1]], EAST_FLAT.top - 0.14, EAST_FLAT.top + 0.06, '#54695f'), slab(EAST_FLAT.a, EAST_FLAT.b0 + 0.1, E + 0.15, EAST_FLAT.b1 - 0.2, EAST_FLAT.top + 0.05, EAST_FLAT.top + 0.09, FLAT),
];
const pediment = ((b: number, r: number): RoofPart[] => {
  const top = EAVES + 1.02, pts = (a: number, k: number, y: number): [number, number, number][] => [[a, b - r * k, EAVES - 0.12], [a, b + r * k, EAVES - 0.12], [a, b, y]];
  return [solid([...pts(e1 + 0.05, 1, top), ...pts(3.4, 1, top)], METAL), solid([...pts(e1 + 0.12, 1, top - 0.02), ...pts(e1, 1, top - 0.02)], WHITE), solid([...pts(e1 + 0.16, 0.76, top - 0.27), ...pts(e1, 0.76, top - 0.27)], '#bfae8c')];
})(5.35, 1.75);

const MON = { a0: -4.55, a1: 2.75, b0: -1.35, b1: 8.95, eave: 13.75, over: 0.55, ridge: [2.4, 5.2] } as const;
const cresting = (a: number, b0: number, b1: number, y: number, tall: number, finials: readonly number[]): RoofPart[] => {
  const n = Math.round((b1 - b0) / 0.33);
  return nearOnly([slab(a - 0.02, b0, a + 0.02, b1, y + 0.04, y + 0.08, CREST), slab(a - 0.015, b0, a + 0.015, b1, y + tall * 0.55, y + tall * 0.55 + 0.035, CREST),
    ...range(n + 1).map((i) => { const b = b0 + (i * (b1 - b0)) / n; return solid([[a - 0.02, b - 0.05, y], [a + 0.02, b + 0.05, y], [a, b - 0.09, y + tall * 0.62], [a, b + 0.09, y + tall * 0.62], [a, b, y + tall]], CREST); }),
    ...finials.flatMap((b) => [slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, y, y + tall * 2, CREST), slab(a - 0.02, b - 0.13, a + 0.02, b + 0.13, y + tall * 1.45, y + tall * 1.52, CREST)])]);
};
const clerestory: RoofPart[] = ((): RoofPart[] => {
  const { a0, a1, b0, b1, eave, over: o, ridge } = MON, soffit = eave - 0.4, c: AB = [0, 4], mid = (a0 + a1) / 2;
  const L = wall([a0, b0], [a0, b1], c), R = wall([a1, b1], [a1, b0], c), D = wall([a0, b1], [a1, b1], c), U = wall([a1, b0], [a0, b0], c), y = 12.8, h = 0.46;
  const row = (F: Face, at: readonly number[]): RoofPart[] => at.flatMap((s) => [squareWindow(F, s, y, 1.35, h, 1, 1, WHITE, GLASS, { out: 0.05, bar: 0.1 })]);
  const brackets = (F: Face, at: readonly number[]): RoofPart[] => nearOnly(at.map((s) => bar(F, s - 0.07, s + 0.07, soffit - 0.34, soffit, 0.36, WHITE)));
  return [
    slab(a0, b0, a1, b1, EAVES + 0.4, soffit, CREAM), slab(a0 - o, b0 - o, a1 + o, b1 + o, soffit, eave - 0.1, WHITE), slab(a0 - o - 0.05, b0 - o - 0.05, a1 + o + 0.05, b1 + o + 0.05, eave - 0.1, eave, GUTTER),
    solid([[a0 - o, b0 - o, eave - 0.05], [a1 + o, b0 - o, eave - 0.05], [a1 + o, b1 + o, eave - 0.05], [a0 - o, b1 + o, eave - 0.05], [mid, ridge[0], eave + 1.05], [mid, ridge[1], eave + 1.05]], METAL),
    ...row(L, [1.3, 3.8, 6.3, 8.8]), ...row(R, [1.6, 8]), ...row(D, [1.8, 5.5]),
    ...brackets(L, [0.1, 0.42, 2.35, 2.75, 4.85, 5.25, 7.35, 7.75, 9.85, 10.2]), ...brackets(U, [0.1, 7.2]), ...brackets(R, [0.1, 0.42, 5, 5.4, 9.85, 10.2]), ...brackets(D, [0.1, 0.42, 3.5, 3.85, 6.85, 7.2]),
    ...cresting(mid, ridge[0], ridge[1], eave + 1.03, 0.32, [ridge[0], (ridge[0] + ridge[1]) / 2, ridge[1]]), ...cresting(RIDGE, b1 + o + 0.1, s1 - 0.1, west(RIDGE, 0) - 0.02, 0.42, [s1 - 0.12]),
  ];
})();

const dormer = (F: Face, y: number, back: number, r = 0.68): RoofPart[] => {
  const s = F.length / 2, ring = (rr: number) => archOutline(s, y - 0.35, 2 * rr, y, rr, 8);
  return [
    F.solid(ring(r), -back, 0, TIN), { ...F.solid(ring(r - 0.14), -0.05, 0.04, '#9aa3a6'), glass: GLASS, bands: [{ from: F.at3(s, 0.04, y - 0.02), to: F.at3(s, 0.04, y + r), width: 2 * r - 0.3 }] },
    ...ringStones(F, s, 2 * r - 0.3, y, WHITE, { deep: 0.17, out: 0.12, k: 8 }),
    ...nearOnly([...[36, 72, 108, 144].map((q) => { const c = Math.cos((q * Math.PI) / 180), v = Math.sin((q * Math.PI) / 180); return rod(F.at3(s + 0.14 * c, 0.11, y + 0.14 * v), F.at3(s + (r - 0.14) * c, 0.11, y + (r - 0.14) * v), 0.02, WHITE); }), ...ringStones(F, s, 0.24, y, WHITE, { deep: 0.05, out: 0.13, k: 4 })]),
  ];
};
const dormers: RoofPart[] = [
  ...[-1.4, 3.75].flatMap((b) => dormer(wall([-8.9, b - 1], [-8.9, b + 1], [0, b]), 11.12, 2)), ...dormer(wall([6.5, -1.3], [6.5, -3.3], [0, -2.3]), 11.12, 2), ...dormer(wall([2.4, 12.65], [4.4, 12.65], [3.4, 0]), 11.12, 2),
];

const top: RoofPart[] = ((): RoofPart[] => {
  const F = wall([3.35, -5.6], [-4.75, -5.6], [0, 0]), y0 = 12.2, y1 = 13.05, a0 = -1.65, a1 = 1.9, am = (a0 + a1) / 2, b0 = -6.75, b1 = -2.3;
  const sky = solid([[a0, b0, 10.6], [a1, b0, 10.6], [a0, b1, 10.6], [a1, b1, 10.6], [a0, b0, y0], [a1, b0, y0], [a0, b1, y0], [a1, b1, y0], [am, b0, y1], [am, b1, y1]], '#d5dbdb');
  const pane = (i: number, k: 1 | -1) => { const b = b0 + 0.38 + i * 0.74, e = k > 0 ? a1 : a0, p = (t: number): CrystalPoint => at3(e + (am - e) * t, b, y0 + (y1 - y0) * t); return { from: p(0.05), to: p(0.94), width: 0.62 }; };
  return [
    slab(-4.75, -5.6, 3.35, MON.b0 - 0.2, 10.6, 12.02, '#b9bbb4'), slab(-4.95, -5.8, 3.55, MON.b0 - 0.3, 12.02, 12.22, GREEN), slab(-4.8, -5.65, 3.4, MON.b0 - 0.3, 12.2, 12.24, FLAT),
    { ...sky, glass: '#2f3e4a', bands: [...range(6).flatMap((i) => [pane(i, 1), pane(i, -1)]), ...range(4).map((i) => { const a = a0 + 0.44 + i * 0.89; return { from: at3(a, b0, 11.2), to: at3(a, b0, 12.95), width: 0.74 }; })] },
    ...[0.72, 6.25, 7.35].flatMap((s) => sash(F, s, 11.25, 0.8, 0.7, 1, 1, { rail: 0 })), ...cooler(F, 6.3, 11.28, 0.5),
  ];
})();

const stacks: RoofPart[] = STACKS.flatMap(({ a, b, w, d, top: t }, i) => {
  const foot = i === 4 ? 5.2 : EAVES + 0.3, c: AB = [a, b], P: AB[] = [[a - w / 2, b - d / 2], [a + w / 2, b - d / 2], [a + w / 2, b + d / 2], [a - w / 2, b + d / 2]], ring = (y0: number, y1: number, g: number, colour = BROWN): RoofPart => plate(grow(P, g), y0, y1, colour);
  if (i === 5) return [ring(t - 0.12, t, 0.06, STONE)];
  const faces = range(4).map((k) => wall(P[(k + 1) % 4]!, P[k]!, c)), low = t - 1.95;
  return [
    ring(t - 0.44, t - 0.16, 0.1), ring(t - 0.16, t, 0.03, RUBBLE), ...(i === 4 ? [] : [ring(foot - 0.6, low - 0.35, 0.05)]),
    ...nearOnly([
      ring(t - 0.56, t - 0.44, 0.05),
      ...faces.flatMap((F) => { const n = F.length > 0.9 ? 2 : 1, p = F.length / n; return [...range(n + 1).map((j) => bar(F, Math.max(0, j * p - 0.09), Math.min(F.length, j * p + 0.09), low, t - 0.56, 0.05, BROWN, -0.02)), bar(F, 0, F.length, low - 0.1, low, 0.05, BROWN, -0.02), bar(F, 0, F.length, t - 0.76, t - 0.56, 0.05, BROWN, -0.02)]; }),
      ...(i === 4 ? [] : [[-0.25, 0.42, 0.6], [0.22, 0.24, 0.34]]).slice(0, i === 2 ? 2 : 1).map(([off, r, h]) => { const p = ab(a, b + (i === 2 ? off! : 0)); return loft(circle(p, r! * 0.4, 6), t, circle(p, r! * 0.32, 6), t + h!, POT); }),
    ]),
  ];
});

const bow = (d: number, back = W + 0.1): AB[] => {
  const r = 1.5 + d, arc = (c: number, k: 1 | -1): AB[] => [88, 70, 45, 20, 0].map((q): AB => [-11.7 - r * Math.cos((q * Math.PI) / 180), c + k * r * Math.sin((q * Math.PI) / 180)]);
  return [[back, BAY_B[0] - r], ...arc(BAY_B[0], -1), [BAY - d, BAY_B[0] - d], [BAY - d, BAY_B[1] + d], ...arc(BAY_B[1], 1).reverse(), [back, BAY_B[1] + r]];
};
const range2 = (lo: number, d: number, y0: number, y1: number, colour: string): RoofPart[] => [
  plate(bow(d), y0, y1, colour), slab(PIER.a - d, PIER.b - d, WING.a0 + 0.02, BAY_B[0] - 1.4, y0, y1, colour), slab(VEST - d, lo, W + 0.1, VEST_B[1] + d, y0, y1, colour),
];
const cornice: RoofPart[] = [
  ...range2(1.4, 0.44, CORNICE - 0.54, CORNICE - 0.46, CREAM), ...range2(1.4, 0.5, CORNICE - 0.46, CORNICE - 0.08, GREEN), ...range2(1.4, 0.57, CORNICE - 0.08, CORNICE, GREEN), ...range2(1.4, 0.36, CORNICE, CORNICE + 0.03, FLAT),
];
const F1 = wall([BAY, BAY_B[0]], [BAY, BAY_B[1]], [0, -2]), FV = wall([VEST, VEST_B[0]], [VEST, VEST_B[1]], [0, 4]), FVS = wall([VEST, VEST_B[1]], [W, VEST_B[1]], [-10, 4]);
const curves = [0, 1, 2, 6, 7, 8].map((i) => wall(BOW[i]!, BOW[i + 1]!, [-11, -2.3]));
const GS = CORNICE - 0.54;
const spout = (F: Face, s: number, t = 0.08): RoofPart[] => nearOnly([rod(F.at3(s, 0.5, GS + 0.1), F.at3(s, t, GS - 0.75), 0.05, GREEN), rod(F.at3(s, t, GS - 0.72), F.at3(s, t, 0.1), 0.05, GREEN)]);
const console2 = (F: Face, s: number, y: number, h = 0.85, w = 0.2, out = 0.4): RoofPart[] => {
  const prism = (half: number, pts: Pt[]): RoofPart => ({ type: 'crystal', colour: CREAM, corners: [-half, half].flatMap((d) => pts.map(([t, v]) => F.at3(s + d, t, y + v))) });
  const lobe = (t: number, v: number, r: number, n = 7): Pt[] => range(n).map((i) => [t + r * Math.cos((2 * Math.PI * i) / n), v + r * Math.sin((2 * Math.PI * i) / n)]);
  return nearOnly([
    prism(w / 2 + 0.03, [[-0.05, 0], [out + 0.03, 0], [out + 0.03, -0.07], [-0.05, -0.07]]), prism(w / 2, lobe(out * 0.62, -0.07 - out * 0.36, out * 0.38)),
    prism(w / 2 - 0.02, [[-0.05, -0.05], [out * 0.7, -0.05], [out * 0.42, -h * 0.6], [-0.05, -h * 0.85]]), prism(w / 2 - 0.01, lobe(out * 0.24, -h + out * 0.24, out * 0.23, 6)),
  ]);
};
const lowCornice = (F: Face, s0 = 0, s1 = F.length, reach = 0.4): RoofPart[] => [
  bar(F, s0, s1, GS - 0.34, GS - 0.16, 0.09, CREAM), lines(F, s0, s1, GS - 0.32, GS - 0.2, 0.095, 'ribs', 0.15, 0.06, GAP), ...corbels(F, s0 + 0.1, s1 - 0.1, GS - 0.16, 0.16, 0.13, reach, 0.42, CREAM),
];
const fret = (F: Face, s: number, w: number): RoofPart[] => nearOnly([bar(F, s - w / 2, s + w / 2, 4.42, 4.72, 0.05, STONE), lines(F, s - w / 2 + 0.05, s + w / 2 - 0.05, 4.47, 4.67, 0.055, 'ribs', 0.12, 0.05, RUBBLE)]);
const BS = 1.37, BH = 2.96;
const bay: RoofPart[] = [
  plate(bow(0.1), 0, 0.78, RUBBLE), plate(bow(0.15), 0.78, 0.9, STONE), plate(bow(0.1), BS - 0.17, BS, STONE),
  ...rubble(F1, -0.1, F1.length + 0.1, 0.02, 0.78, 0.105), ...curves.flatMap((F) => rubble(F, 0, F.length, 0.02, 0.78, 0.13)),
  ...[1.62, 2.98].flatMap((s) => [...sash(F1, s, BS, 1.1, BH), ...fret(F1, s, 1.05)]), ...[1, 4].flatMap((i) => { const F = curves[i]!; return [...sash(F, F.length / 2, BS, 0.95, BH), ...fret(F, F.length / 2, 0.95)]; }),
  ...curves.flatMap((F) => lowCornice(F)), ...lowCornice(F1), ...[0.22, 0.6, 4, 4.38].flatMap((s) => console2(F1, s, GS)), ...nearOnly([0.22, 0.6, 1.4, 2.3, 3.2, 4, 4.38].map((s) => bar(F1, s - 0.07, s + 0.07, BS - 0.36, BS - 0.16, 0.13, STONE))),
  loft(circle(F1.at(2.3, 0.02), 0.115, 8), BS + 0.4, circle(F1.at(2.3, 0.02), 0.1, 8), 3.8, GRANITE), ...nearOnly([bar(F1, 2.15, 2.45, BS, BS + 0.42, 0.18, STONE), F1.solid([[2.2, 3.78], [2.4, 3.78], [2.49, 4.12], [2.11, 4.12]], -0.1, 0.2, LIGHT), bar(F1, 2.12, 2.48, 4.12, 4.36, 0.1, STONE)]),
  ...sash(F1, 3.1, 0.12, 0.85, 0.56, 2, 1, { out: 0.15, rail: 0 }),
];
const front: RoofPart[] = [
  bar(FV, 1.94, 3.66, FLOOR, 4.42, 0.1, WHITE), bar(FV, 2.13, 3.47, FLOOR, 3.7, 0.13, DOOR), { ...bar(FV, 2.13, 3.47, 3.84, 4.27, 0.12, WHITE) as RoofPart & { type: 'crystal' }, glass: GLASS, bands: [{ from: FV.at3(2.8, 0.12, 3.88), to: FV.at3(2.8, 0.12, 4.23), width: 1.28 }] },
  ...nearOnly([...[0, 1].flatMap((i) => [[1.15, 1.62], [1.78, 2.72], [2.86, 3.52]].map(([u, v]) => bar(FV, 2.27 + i * 0.58, 2.75 + i * 0.58, u!, v!, 0.15, PANEL, 0))), bar(FV, 2.62, 2.98, 3.9, 4.2, 0.16, '#e9e9e4', 0.1), bar(FV, 1.86, 3.74, 4.42, 4.5, 0.18, WHITE)]),
  ...[1.16, 4.44].flatMap((s) => [...sash(FV, s, FLOOR + 0.06, 0.64, 2.42, 1, 4, { rail: 0, out: 0.09 }), ...sash(FV, s, FLOOR + 2.48, 0.64, 1.01, 1, 2, { rail: 0, out: 0.09 })]),
  ...lowCornice(FV, 0.3), ...spout(FV, 0.34), ...lowCornice(FVS, 0, 2), ...[0.42, 0.72, 1.72, 3.88, 4.95, 5.27].flatMap((s) => console2(FV, s, GS)), ...fret(FV, 2.8, 1.7),
  ...nearOnly([1.7, 3.9].flatMap((s) => [FV.solid([[s - 0.09, 2.75], [s + 0.09, 2.75], [s + 0.13, 3.12], [s - 0.13, 3.12]], 0.06, 0.3, '#2a2724'), FV.solid([[s - 0.13, 3.12], [s + 0.13, 3.12], [s, 3.28]], 0.06, 0.3, '#2a2724')])),
];
const loggia: RoofPart[] = ((): RoofPart[] => {
  const o = PIER.a, n = PIER.b, L = wall([o, n], [o, BAY_B[0] - 1.5], [0, -8]), U = wall([WING.a0, n], [o, n], [0, 0]), K = wall([W, BOW[0]![1]], [BOW[0]![0], BOW[0]![1]], [-10, -2]), RN = wall([WING.a0, n], [ROOM.a, n], [0, 0]);
  return [
    slab(o + 0.05, n + 0.05, ROOM.a, BAY_B[0] - 1.4, GS - 0.05, GS, WHITE), slab(o + 0.06, n + 0.06, o + 0.56, BAY_B[0] - 1.4, 4.62, GS - 0.04, WHITE), slab(o + 0.06, n + 0.06, ROOM.a, n + 0.56, 4.62, GS - 0.04, WHITE), bar(RN, 0, RN.length, 4.72, GS, 0.03, WHITE),
    ...lowCornice(L), ...lowCornice(U), ...[0.16, 0.56].flatMap((s) => console2(L, s, GS)), ...[0.2, WING.a0 - ROOM.a - 0.2, U.length - 0.56, U.length - 0.16].flatMap((s) => console2(U, s, GS)), ...console2(L, L.length - 0.3, GS), ...console2(L, L.length - 0.6, GS),
    plate([[o - 0.1, n - 0.1], [ROOM.a, n - 0.1], [ROOM.a, W + 3.4], [-11.7, W + 3.4], [o - 0.1, BAY_B[0] - 1.5]].map(([a, b]): AB => [a!, Math.min(b!, BAY_B[0] - 1.45)]), 0.0, FLOOR, RUBBLE), slab(o - 0.13, n - 0.13, ROOM.a + 0.02, BAY_B[0] - 1.42, FLOOR, FLOOR + 0.03, TILE),
    ...rubble(L, 0.02, L.length, 0.02, FLOOR - 0.02, 0.11), ...rubble(U, U.length - 2.9, U.length + 0.05, 0.02, FLOOR - 0.02, 0.11),
    ...spout(L, 0.12), ...spout(L, L.length - 0.12, 0.2),
    bar(K, 0.35, 1.75, 1.7, 4.5, 0.08, WHITE), bar(K, 0.45, 1.65, 1.8, 4.3, 0.1, '#c9c6ba'),
    ...sash(RN, 2.5, 1.85, 0.98, 2.05), ...sill(RN, 2.5, 1.85, 1.3), ...cooler(RN, 2.5, 3.35), ...nearOnly([bar(RN, 0, RN.length, 0.5, 0.58, 0.04, STONE)]),
  ];
})();

const post = (a: number, b: number, y: number, h = 1): RoofPart => slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, y, y + h, IRON);
const rail = (a0: number, b0: number, y0: number, a1: number, b1: number, y1: number, near = 0.32): RoofPart[] => {
  const l = Math.hypot(a1 - a0, b1 - b0), n = Math.max(1, Math.round(l / near));
  return [rod(at3(a0, b0, y0 + 0.97), at3(a1, b1, y1 + 0.97), 0.028, IRON), ...nearOnly([rod(at3(a0, b0, y0 + 0.12), at3(a1, b1, y1 + 0.12), 0.018, IRON), ...range(n + 1).map((i) => { const t = i / n, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t, y = y0 + (y1 - y0) * t, r = i % n ? 0.013 : 0.026; return slab(a - r, b - r, a + r, b + r, y, y + 0.97, IRON); })])];
};
const foot = LANDING.a0 - (RISERS - 1) * TREAD, landing: RoofPart[] = [
  slab(LANDING.a0, LANDING.b0, VEST, LANDING.b1, 0, FLOOR, STEP), ...range(RISERS - 1).map((i) => slab(LANDING.a0 - (i + 1) * TREAD, FLIGHT[0], LANDING.a0 - i * TREAD + 0.02, FLIGHT[1], 0, (FLOOR * (RISERS - 1 - i)) / RISERS, i % 2 ? STEP : '#9a8b7b')),
  ...FLIGHT.flatMap((b, i) => { const k = b + (i ? -0.08 : 0.08), far = i ? LANDING.b1 - 0.08 : LANDING.b0 + 0.1; return [...rail(LANDING.a0 + 0.08, k, FLOOR, foot + 0.15, k, 0.12), ...rail(LANDING.a0 + 0.08, k, FLOOR, LANDING.a0 + 0.08, far, FLOOR, 0.2)]; }),
  ...rail(LANDING.a0 + 0.08, LANDING.b0 + 0.1, FLOOR, -13.42, LANDING.b0 + 0.1, FLOOR),
];

const verandah: RoofPart[] = ((): RoofPart[] => {
  const { a, b, end } = VERANDAH, top0 = VEST_B[1], y0 = 3.62, y1 = 4.12, y2 = 4.95, o = 0.3, pa = a + 0.12, pb = b - 0.12, mw = W - 1.15, ms = S + 0.75;
  const roof = (p: readonly (readonly [number, number, number])[]): RoofPart => ({ type: 'crystal', colour: TIN, corners: p.flatMap(([u, v, y]) => [at3(u, v, y), at3(u, v, y - 0.09)]) });
  const seam = (p: readonly (readonly [number, number, number])[], pitch: number): RoofPart => ({ type: 'scoreLines', faces: [p.map(([u, v, y]) => at3(u, v, y))], dir: 'ribs', pitch, width: 0.05, colour: '#6c757d', out: 0.02 });
  const west1 = [[a - o, top0, y0], [a - o, b + o, y0], [mw, ms, y1], [mw, top0, y1]] as const, west2 = [[mw, top0, y1], [mw, ms, y1], [W, S, y2], [W, top0, y2]] as const;
  const south1 = [[a - o, b + o, y0], [end + 0.15, b + o, y0], [end + 0.15, ms, y1], [mw, ms, y1]] as const, south2 = [[mw, ms, y1], [end + 0.15, ms, y1], [end - 0.15, S, y2], [W, S, y2]] as const;
  const posts: AB[] = [[pa, top0 + 0.1], ...[8.86, 11.2, 13.55].map((v): AB => [pa, v]), ...range(7).map((i): AB => [pa + (i * (end - 0.12 - pa)) / 6, pb])];
  const scroll = (u: number, v: number, du: number, dv: number): RoofPart => { const w = Math.abs(du) > 0 ? [0, 0.03] : [0.03, 0]; return solid([-1, 1].flatMap((k): [number, number, number][] => [[u + k * w[0]!, v + k * w[1]!, 3.42], [u + du * 0.62 + k * w[0]!, v + dv * 0.62 + k * w[1]!, 3.42], [u + du * 0.55 + k * w[0]!, v + dv * 0.55 + k * w[1]!, 3.28], [u + du * 0.22 + k * w[0]!, v + dv * 0.22 + k * w[1]!, 3.12], [u + k * w[0]!, v + k * w[1]!, 2.98]]), WHITE); };
  const fence = (p: AB, q: AB): RoofPart[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 0.34), h = Math.abs(q[0] - p[0]) > 0.01; const strip = (y: number, z: number, r: number): RoofPart => h ? slab(p[0], p[1] - r, q[0], p[1] + r, y, z, WHITE) : slab(p[0] - r, p[1], p[0] + r, q[1], y, z, WHITE);
    return [strip(1.66, 1.74, 0.04), ...nearOnly([strip(0.98, 1.04, 0.03), ...range(n - 1).map((i) => { const t = (i + 1) / n, u = p[0] + (q[0] - p[0]) * t, v = p[1] + (q[1] - p[1]) * t; const at = (r: number, y: number): [number, number, number][] => [[u - r, v - r, y], [u + r, v - r, y], [u + r, v + r, y], [u - r, v + r, y]]; return solid([...at(0.022, 1.02), ...at(0.05, 1.3), ...at(0.022, 1.68)], WHITE); })])]; };
  const beam = 3.42, FA = wall([a, top0], [a, b], [0, 10]), FB = wall([a, b], [end, b], [-5, 10]), FC = wall([end, b], [end, S2], [-3, 14]);
  return [
    roof(west1), roof(west2), roof(south1), roof(south2), seam(west1, 0.6), seam(west2, 0.6), seam(south1, 0.6), seam(south2, 0.6),
    slab(a - o - 0.05, top0, a - o + 0.06, b + o + 0.05, y0 - 0.12, y0 + 0.02, GUTTER), slab(a - o, b + o - 0.06, end + 0.2, b + o + 0.05, y0 - 0.12, y0 + 0.02, GUTTER), slab(end + 0.05, S2, end + 0.18, b + o, y0 - 0.12, y0 + 0.02, GUTTER),
    slab(pa - 0.08, top0, pa + 0.08, b - 0.04, beam, y0 + 0.02, WHITE), slab(pa, pb - 0.08, end - 0.04, pb + 0.08, beam, y0 + 0.02, WHITE), slab(end - 0.2, S2, end - 0.04, pb, beam, y0 + 0.02, WHITE),
    ...posts.map(([u, v]) => slab(u - 0.085, v - 0.085, u + 0.085, v + 0.085, FLOOR, beam, WHITE)), slab(end - 0.2, S2 + 0.02, end - 0.04, S2 + 0.18, FLOOR, beam, WHITE),
    ...nearOnly([...posts.slice(0, 4).flatMap(([u, v], i) => [scroll(u, v, 0, 1), ...(i ? [scroll(u, v, 0, -1)] : [])]), ...posts.slice(4).flatMap(([u, v], i) => [...(i < 6 ? [scroll(u, v, 1, 0)] : [scroll(u, v, 0, -1)]), ...(i ? [scroll(u, v, -1, 0)] : [scroll(u, v, 0, -1)])]), scroll(end - 0.12, S2 + 0.1, 0, 1)]),
    ...posts.slice(1).flatMap((q, i) => (i === 0 ? fence([pa, top0 + 0.1], q) : fence(posts[i]!, q))), ...fence([end - 0.12, S2 + 0.1], [end - 0.12, pb]),
    plate([[a, top0], [W + 0.1, top0], [W + 0.1, S - 0.1], [JOG, S - 0.1], [JOG, S2 - 0.1], [end, S2 - 0.1], [end, b], [a, b]], FLOOR - 0.06, FLOOR, '#9a9890'), bar(FA, 0, FA.length, 0, FLOOR - 0.06, 0.02, CONCRETE), bar(FB, 0, FB.length, 0, FLOOR - 0.06, 0.02, WHITE), bar(FC, 0, FC.length, 0, FLOOR - 0.06, 0.02, '#7c7a74'),
    ...nearOnly(range(8).map((i) => bar(FB, 0.12 + i * 1.77, 1.75 + i * 1.77, 0.12, 0.68, 0.045, '#d3cec1'))), lines(FC, 0.05, FC.length - 0.05, 0.05, 0.74, 0.03, 'ribs', 0.16, 0.08, WHITE), lines(FC, 0.05, FC.length - 0.05, 0.05, 0.74, 0.035, 'courses', 0.16, 0.08, WHITE),
  ];
})();

const basement = (F: Face, s0: number, s1: number, top = FLOOR): RoofPart[] => [bar(F, s0, s1, 0, top, 0.06, RUBBLE), bar(F, s0, s1, top, top + 0.1, 0.1, STONE), ...rubble(F, s0, s1, 0.02, top, 0.065)];
const course = (F: Face, s0: number, s1: number, y = 5.28): RoofPart => bar(F, s0, s1, y, y + 0.13, 0.06, '#a8916a');
const pipe = (F: Face, s: number, y0: number, y1: number, colour = PIPE): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, y0, y1, 0.16, colour, 0.04), rod(F.at3(s, 0.1, y1 - 0.04), F.at3(s + 0.3, 0.72, y1 + 0.62), 0.05, colour)]);
const tall = (F: Face, s: number, y: number, w: number, h: number): RoofPart[] => [...sash(F, s, y, w, h, 3, 6, { rail: 0.42 }), ...hood(F, s, y + h, w)];
const walls: RoofPart[] = [
  ...[3.45, 7.35, 10.95, 14.5, 17.9].flatMap((s) => upper(FW, s)), ...pipe(FW, 9.72, CORNICE, 9.4), ...tall(FW, 16.45, FLOOR + 0.05, 1.18, 3), course(FW, VEST_B[1] - N, FW.length),
  ...[2.15, 5.2, 8.25].flatMap((s) => upper(FS, s)), ...upper(FT, 3.25), ...cooler(FT, 3.25, 6), ...cooler(FS, 8.25, 6), ...[3.2, 6.5].flatMap((s) => tall(FS, s, FLOOR + 0.05, 1.25, 3)),
  ...tall(FT, 3.25, 1.1, 1.15, 2.9), ...sill(FT, 3.25, 1.1, 1.5), ...shutters(FT, 3.25, 1.05, 1.15, 2.95), course(FS, 0, FS.length), course(FT, 0, FT.length), ...basement(FT, 0.15, FT.length + 0.06), ...pipe(FT, 0.35, 0.1, 9.4),
  ...basement(FE, 0, S2 - EAST.b1), course(FE, 0, S2 - EAST.b1), bar(FE, 3.4, 3.95, FLOOR + 0.1, SOFFIT - 0.55, 0.06, BRICK),
  ...((s: number): RoofPart[] => [{ ...FE.solid(archOutline(s, 6.9, 0.95, 8.35, 0.3), -0.05, 0.07, WHITE), glass: GLASS, bands: [{ from: FE.at3(s, 0.07, 6.98), to: FE.at3(s, 0.07, 8.65), width: 0.8 }] }, ...nearOnly([...ringStones(FE, s, 0.95, 8.35, STONE, { rise: 0.3, deep: 0.18 }), bar(FE, s - 0.7, s + 0.7, 6.74, 6.9, 0.14, STONE), bar(FE, s - 0.47, s + 0.47, 7.6, 7.67, 0.14, WHITE)])])(S2 - 5.35),
  ...[-1, 0, 1].flatMap((k) => { const s = S2 + 2.2 + k * 0.85; return [{ ...FE.solid(archOutline(s, 7.25, 0.55, 8.3), -0.05, 0.07, WHITE), glass: GLASS, bands: [{ from: FE.at3(s, 0.07, 7.32), to: FE.at3(s, 0.07, 8.5), width: 0.42 }] }, ...nearOnly(ringStones(FE, s, 0.55, 8.3, STONE, { deep: 0.14 }))]; }), ...nearOnly([bar(FE, S2 + 0.9, S2 + 3.5, 7.1, 7.25, 0.14, STONE)]),
];

const wing: RoofPart[] = ((): RoofPart[] => {
  const { a0, a1, b, top: t } = WING, c: AB = [2, -9], O = wall([a0, b], [a0, N], c), U = wall([a1, b], [a0, b], c), R = wall([a1, N], [a1, b], c), LN = wall([LINK.a1, LINK.b], [a0, LINK.b], c), y = LINK.top - 0.05, mid = (a0 + LINK.a1) / 2, eo = 0.45;
  const cor = (F: Face, s0: number, s1: number, l: number, r: number): RoofPart[] => [bar(F, s0 - l * 0.45, s1 + r * 0.45, t - 0.22, t, 0.45, WHITE), bar(F, s0 - l * 0.1, s1 + r * 0.1, t - 0.62, t - 0.42, 0.1, WHITE), ...corbels(F, s0 + 0.1, s1 - 0.1, t - 0.42, 0.2, 0.16, 0.36, 0.5, WHITE)];
  const s = (v: number): number => v - b, win = (F: Face, x: number, yy: number, w: number, h: number): RoofPart[] => [...sash(F, x, yy, w, h), ...sill(F, x, yy, w + 0.3)];
  return [
    ...cor(O, 0, s(LINK.b), 1, 0), ...cor(U, 0, U.length, 1, 1), ...cor(R, N - EAST.b0 < 0 ? 0 : 0, R.length, 0, 1),
    ...([[a0 + 0.3, b + 0.3, a1 - 0.3, b + 0.62], [a0 + 0.3, b + 0.3, a0 + 0.62, LINK.b], [a1 - 0.62, b + 0.3, a1 - 0.3, N]] as const).flatMap(([p, q, u, v]) => [slab(p, q, u, v, t - 0.05, t + 0.42, BROWN), slab(p - 0.06, q - 0.06, u + 0.06, v, t + 0.42, t + 0.52, '#3f7d70')]), slab(a0 + 0.6, b + 0.6, a1 - 0.6, N, t, t + 0.05, FLAT),
    slab(4.6, -12.6, 6, -11.2, t + 0.05, t + 0.85, '#b9bcb8'),
    ...nearOnly([bar(U, 0, U.length, 0.55, 0.68, 0.05, STONE), ...[[3.1, 3.3], [3.4, 2.4], [6.4, 4.4]].map(([x, v]) => bar(U, x! - 0.16, x! + 0.16, v!, v! + 0.12, 0.12, '#8b8a84'))]),
    bar(O, s(-13.42), s(-11.28), 0.3, 3.35, 0.08, WHITE), bar(O, s(-13.36), s(-12.52), 0.32, 2.55, 0.12, '#d4d6d4'), ...sash(O, s(-12.94), 2.66, 0.9, 0.68, 3, 1, { rail: 0, out: 0.1 }), ...sash(O, s(-11.8), 1.55, 0.96, 1.8, 3, 4, { out: 0.1 }), ...sash(O, s(-12.94), 1.45, 0.5, 0.95, 1, 1, { rail: 0, out: 0.14, frame: '#d4d6d4' }),
    ...nearOnly([bar(O, s(-13.6), s(-11.1), 3.35, 3.75, 0.03, '#a08a63')]), ...win(O, s(-12.38), 5, 1.02, 1.95), ...cooler(O, s(-12.38), 5.05),
    slab(WING_STEPS.a[0], WING_STEPS.b0, a0, WING_STEPS.b1, 0, WING_STEPS.h[0], CONCRETE), slab(WING_STEPS.a[1], WING_STEPS.b0 + 0.35, WING_STEPS.a[0] + 0.02, WING_STEPS.b1, 0, WING_STEPS.h[1], CONCRETE), ...rail(a0 - 0.12, WING_STEPS.b0 + 0.08, 0.3, WING_STEPS.a[0] + 0.1, WING_STEPS.b0 + 0.08, 0.3, 0.16),
    ...win(R, R.length - 1.75, 1.7, 0.95, 1.55), ...win(R, R.length - 1.75, 5, 0.85, 1.4),
    slab(a0 - eo, LINK.b - eo, LINK.a1 + eo, N, y, y + 0.27, WHITE), slab(a0 - eo - 0.06, LINK.b - eo, LINK.a1 + eo + 0.06, N, y + 0.27, y + 0.38, GUTTER), ...underEaves(O, y, eo, { s0: s(LINK.b), s1: O.length, gap: 0.7, deep: 0.22 }), ...underEaves(LN, y, eo, { gap: 0.7, deep: 0.22 }),
    solid([-1, 1].flatMap((k): [number, number, number][] => [[mid + k * 3.15, LINK.b - eo, y + 0.36], [mid + k * 3.15, -4, y + 0.36]]).concat([[mid, LINK.b - eo, y + 1.6], [mid, -4, y + 1.6]]), METAL),
    solid([[mid - 3.15, LINK.b - eo - 0.05, y + 0.36], [mid + 3.15, LINK.b - eo - 0.05, y + 0.36], [mid, LINK.b - eo - 0.05, y + 1.58], [mid - 3.15, LINK.b - eo + 0.1, y + 0.36], [mid + 3.15, LINK.b - eo + 0.1, y + 0.36], [mid, LINK.b - eo + 0.1, y + 1.58]], WHITE),
    solid([[mid - 2.2, LINK.b - eo - 0.09, y + 0.4], [mid + 2.2, LINK.b - eo - 0.09, y + 0.4], [mid, LINK.b - eo - 0.09, y + 1.28], [mid - 2.2, LINK.b - eo, y + 0.4], [mid + 2.2, LINK.b - eo, y + 0.4], [mid, LINK.b - eo, y + 1.28]], '#b9b5a6'),
    ...[-8.82, -7.42].flatMap((v) => win(O, s(v), 7.75, 0.56, 1.05)), ...pipe(O, s(LINK.b) + 0.1, CORNICE, 8.9),
  ];
})();

const eastWing: RoofPart[] = ((): RoofPart[] => {
  const { a1, b0, b1, room, roomB, notch, top: t, porch } = EAST, y = t - 0.48, c: AB = [9, -3];
  const T = wall([room, roomB], [room, notch[1]], c), Q = wall([E, b1], [a1, b1], c), D = wall([a1, b1], [a1, roomB], c), V = wall([notch[0], b0], [E, b0], c), J = wall([a1, roomB], [room, roomB], c), H = wall([notch[0], notch[1]], [notch[0], b0], c), X = wall([room, b1], [room, roomB], c), Z = wall([a1, b1], [room, b1], c);
  const edge = (d: number): AB[] => [[E, b0 - d], [notch[0] + d, b0 - d], [notch[0] + d, notch[1] - d], [room + d, notch[1] - d], [room + d, b1 + d], [E, b1 + d]];
  const base = (F: Face, s0: number, s1: number): RoofPart[] => basement(F, s0, s1, 0.66), P = EAST_PIER, S0 = 3.3;
  const column = (a: number, b: number): RoofPart[] => { const p = ab(a, b); return [slab(a - 0.28, b - 0.28, a + 0.28, b + 0.28, 0, 1.45, BRICK), slab(a - 0.34, b - 0.34, a + 0.34, b + 0.34, 1.45, 1.62, STONE), loft(circle(p, 0.2, 10), 1.72, circle(p, 0.165, 10), 4.05, LIGHT), ...nearOnly([loft(circle(p, 0.27, 10), 1.62, circle(p, 0.24, 10), 1.76, LIGHT), loft(circle(p, 0.18, 10), 4.03, circle(p, 0.27, 10), 4.2, LIGHT)]), slab(a - 0.27, b - 0.27, a + 0.27, b + 0.27, 4.18, 4.3, LIGHT)]; };
  return [
    plate(edge(0.42), y - 0.07, y, CREAM), plate(edge(0.5), y, t - 0.12, GREEN), plate(edge(0.58), t - 0.12, t, GREEN), plate(edge(0.38), t, t + 0.05, '#8c8884'),
    slab(9.1, -6.9, 13.4, 2, t, t + 0.7, '#9a9d98'), ...([[9.1, -6.9, 13.4, -6.65], [9.1, 1.75, 13.4, 2], [13.15, -6.9, 13.4, 2]] as const).map(([p, q, u, v]) => slab(p - 0.04, q - 0.04, u + 0.04, v + 0.04, t + 0.68, t + 0.86, '#5d9486')),
    ...[T, V, H].flatMap((F) => [bar(F, 0, F.length, 4.38, y, 0.06, CREAM)]), bar(Q, 0, Q.length, 4.38, y, 0.06, CREAM),
    ...base(T, 0, T.length), ...base(V, 0, V.length), ...base(H, 0, H.length), ...base(Q, 0, Q.length), ...nearOnly([bar(J, 0, J.length, 0.3, 0.72, 0.06, RUBBLE)]),
    bar(T, S0 - 2.2, S0 + 2.2, 1.42, 4.28, 0.05, STONE), ...sash(T, S0, 1.62, 1.55, 2.5, 3, 4, { out: 0.08, rail: 0.52 }), ...[-1, 1].flatMap((k) => sash(T, S0 + k * 1.5, 1.62, 0.92, 2.5, 2, 4, { out: 0.08, rail: 0.52 })),
    ...nearOnly([...[-2.08, -0.9, 0.9, 2.08].map((k) => bar(T, S0 + k - 0.11, S0 + k + 0.11, 1.45, 4.2, 0.17, STONE)), bar(T, S0 - 2.2, S0 + 2.2, 4.12, 4.3, 0.19, STONE), bar(T, S0 - 2.3, S0 + 2.3, 1.28, 1.46, 0.24, STONE), ...[-1.9, -0.8, 0.8, 1.9].map((k) => bar(T, S0 + k - 0.12, S0 + k + 0.12, 1.06, 1.28, 0.16, STONE))]),
    ...console2(T, 0.14, y, 0.8, 0.2, 0.42), ...console2(T, T.length - 0.14, y, 0.8, 0.2, 0.42),
    bar(Q, 0.75, 2.75, 0.62, 3.75, 0.08, WHITE), ...[-0.62, 0, 0.62].flatMap((k) => sash(Q, 1.75 + k, 0.72, 0.6, 2.95, 2, 5, { rail: 0, out: 0.1 })),
    plate([[a1, roomB], [room + 0.05, roomB], [room + 0.05, b1 + 0.05], [a1, b1 + 0.05]], 0, porch, STEP), slab(room, roomB + 0.1, room + 0.4, P.b - 0.05, 0, porch / 2, STEP),
    ...([[a1, 1.9, a1 + 1.3, FLOOR], [a1 + 1.3, 1.9, a1 + 1.62, FLOOR - 0.18], [a1 + 1.62, 1.9, a1 + 1.94, FLOOR - 0.36]] as const).map(([p, q, u, h]) => slab(p, q, u, 4.35, porch - 0.02, h, STONE)),
    slab(P.a, P.b, P.a + P.w, P.b + P.w, 0, 0.62, RUBBLE), slab(P.a - 0.05, P.b - 0.05, P.a + P.w + 0.05, P.b + P.w + 0.05, 0.62, 0.74, STONE),
    slab(a1, b1 - 0.62, room - 0.06, b1 - 0.06, 4.3, y, CREAM), slab(room - 0.62, roomB, room - 0.06, b1 - 0.06, 4.3, y, CREAM), slab(a1, roomB, room - 0.1, b1 - 0.1, y - 0.06, y, WHITE),
    ...column(13.3, 5.32), ...column(10.95, 5.32), ...column(14.12, 4.45), ...[0.14, 0.52].flatMap((s) => console2(X, s, y, 0.75, 0.18, 0.4)), ...[Z.length - 0.52, Z.length - 0.14].flatMap((s) => console2(Z, s, y, 0.75, 0.18, 0.4)),
    bar(D, 1.75, 3.65, FLOOR, 4.05, 0.1, WHITE), bar(D, 2.1, 3.3, FLOOR, 3.1, 0.14, '#74442f'), ...sash(D, 2.7, 3.2, 1.75, 0.6, 5, 1, { rail: 0, out: 0.13 }), ...sash(D, 2.7, 2.1, 0.8, 0.7, 3, 2, { rail: 0, out: 0.17, frame: '#74442f' }), ...[0.85, 4.75].flatMap((s) => [...sash(D, s, 1.55, 0.8, 2.4, 1, 3, { rail: 0, out: 0.1 }), ...sill(D, s, 1.55, 1.1)]),
    ...pipe(Q, Q.length - 0.1, 0.05, 4.2, GREEN),
  ];
})();

const escape: RoofPart[] = ((): RoofPart[] => {
  const a0 = E + 0.12, a1 = E + 1.75, b0 = 6.7, b1 = 10.1, L1 = 3.3, L2 = 6.2, L3 = 8.95, m = (a0 + a1) / 2;
  const flight = (p: number, q: number, u: number, y0: number, v: number, y1: number): RoofPart[] => [...[p, q].map((x) => rod(at3(x, u, y0 - 0.05), at3(x, v, y1 - 0.05), 0.05, IRON)), ...nearOnly(range(11).map((i) => { const t = (i + 0.7) / 11.4, b = u + (v - u) * t, y = y0 + (y1 - y0) * t; return slab(p, b - 0.11, q, b + 0.11, y - 0.03, y, IRON); })), ...[p, q].map((x) => rod(at3(x, u, y0 + 0.9), at3(x, v, y1 + 0.9), 0.022, IRON)), ...nearOnly(range(4).flatMap((i) => [p, q].map((x) => { const t = (i + 0.5) / 4, b = u + (v - u) * t, y = y0 + (y1 - y0) * t; return slab(x - 0.012, b - 0.012, x + 0.012, b + 0.012, y, y + 0.9, IRON); })))];
  const deck = (u: number, v: number, y: number): RoofPart[] => [slab(a0, u, a1, v, y - 0.08, y, IRON), ...rail(a1, u, y, a1, v, y, 0.3)];
  return [
    ...[a0, a1].flatMap((a) => [b0, b1].map((b) => slab(a - 0.045, b - 0.045, a + 0.045, b + 0.045, 0, a === a1 ? L3 + 0.95 : L3, IRON))),
    ...deck(b1 - 1, b1, L1), ...deck(b0, b0 + 1, L2), ...deck(b0, b1, L3), ...rail(a0, b1, L3, a1, b1, L3, 0.3), ...rail(a0, b0, L3, a1, b0, L3, 0.3), ...rail(a0, b1, L1, a1, b1, L1, 0.3),
    ...flight(a0 + 0.05, m - 0.05, b0 - 0.15, 0.15, b1 - 1, L1), ...flight(m + 0.05, a1 - 0.05, b1 - 1, L1, b0 + 1, L2), ...flight(a0 + 0.05, m - 0.05, b0 + 1, L2, b1 - 1, L3),
    ...nearOnly([[0.1, L1], [L1, L2], [L2, L3]].flatMap(([u, v]) => [rod(at3(a1, b0, u!), at3(a1, b1, v!), 0.018, IRON), rod(at3(a1, b1, u!), at3(a1, b0, v!), 0.018, IRON), rod(at3(a0, b1, u!), at3(a1, b1, v!), 0.018, IRON), rod(at3(a1, b1, u!), at3(a0, b1, v!), 0.018, IRON)])),
  ];
})();

const wingInside: LocalXZ[] = [ab(4, -12), ab(-2, -8)];
export default {
  osm: 'w141692092',
  name: 'Cumberland House',
  wall: BRICK, roof: METAL, trim: WHITE, glass: GLASS, surface: 'brick', mortar: '#a0906c', style: 'blank',
  wallColours: [

    { parts: [ab(-13.0, 10), ab(-5, 15), ab(-12.8, 4), ab(-4.3, -12.5), ab(-10.5, -8), ab(12, 3)], colour: RUBBLE },
    { parts: [ab(-11.75, 4), ab(-13, -2), ab(0, 5), ab(-6, -9), ab(9, 0)], colour: BRICK }, { parts: [...wingInside, ...STACKS.map(({ a, b }) => ab(a, b))], colour: BROWN },
  ],
  roofParts: [
    ...mainEaves, ...roofs, ...pediment, ...clerestory, ...dormers, ...top, ...stacks, ...cornice, ...bay, ...front, ...loggia, ...landing, ...verandah, ...walls, ...wing, ...eastWing, ...escape,
  ],
} satisfies BuildingProfile;
