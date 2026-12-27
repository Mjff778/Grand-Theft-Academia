import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import {
  ab, BOX, CHIMNEY, DOOR, DOORSTEP, E, EAVES, GABLE, GYM_EAVES, GYM_SOFFIT, JOIN, N, OVER, RIDGE, S, SIDE_EAST, SIDE_WEST, SOFFIT, STONE_BAND, STRING, W, wall, YARD, type AB,
} from './kit/graduate-students-union-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, face, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#71483d', MORTAR = '#867569', DARK_BRICK = '#5c3a32', JOINT = '#94837a';
const STONE = '#b9b3a6', WHITE = '#e4e0d4', SHADE = '#d3d1cb';
const ROOF = '#3f4341', METAL = '#26282a', LEAD = '#3b3e41', MEMBRANE = '#a3a7a8';
const GLASS = '#343d43', BLACK = '#1f2122', IRON = '#232426', PANEL = '#b79a77', COOLER = '#cfd0cb', GRILLE = '#6e716f';
const TIMBER = '#7d7467', GAP = '#4c463d', KERB = '#8f8b83', PAVER = '#8d766a', CONCRETE = '#a8a49b', STEEL = '#777c80';
const NAVY = '#1b2a4a', GOLD = '#d9a93a', OCHRE = '#8a7341', RED = '#a02a2c', SOIL = '#4b4036';
const IVY = ['#33472a', '#3d5330', '#2c3f25', '#465c35'] as const, SHRUB = ['#4a5c37', '#3f5230'] as const, CEDAR = '#3a4d31';

type Pt = readonly [s: number, y: number];
type P3 = readonly [a: number, b: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid(box(s0, s1, y0, y1), from, out, colour);
const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const solid = (pts: readonly P3[], colour: string): RoofPart => ({ type: 'crystal', colour, corners: pts.map(([a, b, y]) => at3(a, b, y)) });
const plate = (p: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: p.map(([a, b]): LocalXZ => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => plate([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y0, y1, colour);
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const masonry = (F: Face, path: readonly (readonly [s: number, out: number])[], y0: number, y1: number, depth = 0.12): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour: BRICK });
const rod = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, flat = Math.hypot(d[0], d[2]), len = Math.hypot(...d);
  const u = flat < 1e-4 ? [r, 0, 0] : [(-d[2] * r) / flat, 0, (d[0] * r) / flat], v = flat < 1e-4 ? [0, 0, r] : [((-d[0] * d[1]) / flat / len) * r, (flat / len) * r, ((-d[2] * d[1]) / flat / len) * r];
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]): CrystalPoint => [c[0] + i! * u[0]! + j! * v[0]!, c[1] + i! * u[1]! + j! * v[1]!, c[2] + i! * u[2]! + j! * v[2]!])) };
};

const mid: AB = [0, 0];
const FS = wall([W, S], [E, S], mid), FW = wall([W, JOIN], [W, S], mid), GW = wall([W, N], [W, JOIN], mid), FE = wall([E, S], [E, JOIN], mid), GE = wall([E, JOIN], [E, N], mid);
const BW = wall([W, BOX.b], [W, N], [0, -16]), BN = wall([E, BOX.b], [W, BOX.b], [0, -16]), BE = wall([E, N], [E, BOX.b], [0, -16]), GN = wall([E, N], [W, N], mid);
const west = (n: number): number => FW.length - n, gymWest = (n: number): number => GW.length - (n - (S - JOIN)), gymEast = (n: number): number => n - (S - JOIN);

const light = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, o: { out?: number; frame?: string; edge?: number } = {}): RoofPart[] => {
  const { out = 0.06, frame = WHITE, edge = 0.07 } = o, u = s - w / 2 + edge, v = s + w / 2 - edge, y0 = y + edge, y1 = y + h - edge;
  return [
    squareWindow(F, s, y, w, h, 1, 1, frame, GLASS, { out, bar: 2 * edge }),
    ...(cols > 1 ? [lines(F, u, v, y0, y1, out + 0.055, 'ribs', (v - u) / cols, 0.035, frame, 0)] : []),
    ...(rows > 1 ? [lines(F, u, v, y0, y1, out + 0.055, 'courses', (y1 - y0) / rows, 0.035, frame, y0 % ((y1 - y0) / rows))] : []),
  ];
};
const lights = (F: Face, s: number, y: number, w: number, h: number, n: number, cols: number, rows: number, o: { out?: number; edge?: number; mullion?: number } = {}): RoofPart[] => {
  const { out = 0.07, edge = 0.07, mullion = 0.16 } = o, one = (w - 2 * edge - (n - 1) * mullion) / n, u = (i: number): number => s - w / 2 + edge + i * (one + mullion), y0 = y + edge, y1 = y + h - edge;
  return [
    squareWindow(F, s, y, w, h, 1, 1, WHITE, GLASS, { out, bar: 2 * edge }), ...nearOnly(range(n - 1).map((i) => bar(F, u(i) + one, u(i + 1), y0 - 0.02, y1 + 0.02, out + 0.09, WHITE, out - 0.02))),
    ...range(n).flatMap((i) => [...(cols > 1 ? [lines(F, u(i), u(i) + one, y0, y1, out + 0.055, 'ribs', one / cols, 0.035, WHITE)] : []), ...(rows > 1 ? [lines(F, u(i), u(i) + one, y0, y1, out + 0.055, 'courses', (y1 - y0) / rows, 0.035, WHITE, y0 % ((y1 - y0) / rows))] : [])]),
  ];
};
const fan = (F: Face, s: number, y: number, w: number, rise = 0.14, k = 9): RoofPart[] => {
  const at = (u: number, v: number): Pt => [s + (u * w * (1 + 0.16 * v)) / 2, y + rise * (1 - u * u) + v * 0.3], g = 0.014 / w;
  return nearOnly([...range(4).map((i) => { const u0 = -1 + i / 2, u1 = u0 + 0.5; return F.solid([at(u0, 0), at(u1, 0), at(u1, 1), at(u0, 1)], -0.03, 0.022, DARK_BRICK); }), ...range(k - 1).map((i) => { const u = -1 + (2 * (i + 1)) / k; return F.solid([at(u - g, 0.02), at(u + g, 0.02), at(u + g, 0.98), at(u - g, 0.98)], 0, 0.034, JOINT); })]);
};
const cooler = (F: Face, s: number, y: number, w = 0.72, h = 0.56, out = 0.7): RoofPart[] => nearOnly([
  bar(F, s - w / 2, s + w / 2, y, y + h, out, COOLER), bar(F, s - w / 2 + 0.06, s + w / 2 - 0.06, y + 0.06, y + h - 0.06, out + 0.02, GRILLE), ...range(3).map((i) => bar(F, s - w / 2 + ((i + 1) * w) / 4 - 0.02, s - w / 2 + ((i + 1) * w) / 4 + 0.02, y, y + h, out + 0.04, COOLER)),
]);

const eW = W - OVER, eE = E + OVER, eS = S + OVER, eN = N - OVER;
const HOUSE_WEST = S - 5.9, HOUSE_EAST = S - 6.5, GYM_WEST = SIDE_WEST.b - SIDE_WEST.half, GYM_EAST = SIDE_EAST.b - SIDE_EAST.half;
const eaves = (a0: number, b0: number, a1: number, b1: number, soffit: number, top: number): RoofPart => slab(a0, b0, a1, b1, soffit, top - 0.08, SHADE);
const gutter = (a0: number, b0: number, a1: number, b1: number, top: number): RoofPart => slab(a0, b0, a1, b1, top - 0.16, top + 0.02, METAL);
const allEaves: RoofPart[] = [
  eaves(eW, HOUSE_WEST, W + 0.1, eS, SOFFIT, EAVES), eaves(W + 0.1, S - 0.1, GABLE.a0, eS, SOFFIT, EAVES), eaves(GABLE.a1, S - 0.1, E - 0.1, eS, SOFFIT, EAVES), eaves(E - 0.1, HOUSE_EAST, eE, eS, SOFFIT, EAVES),
  gutter(eW - 0.1, HOUSE_WEST - 0.04, eW + 0.02, eS + 0.1, EAVES), gutter(eW, eS - 0.02, GABLE.a0 - 0.02, eS + 0.1, EAVES), gutter(GABLE.a1 + 0.02, eS - 0.02, eE, eS + 0.1, EAVES), gutter(eE - 0.02, HOUSE_EAST - 0.04, eE + 0.1, eS + 0.1, EAVES),
  gutter(eW, HOUSE_WEST - 0.06, W, HOUSE_WEST + 0.02, EAVES), gutter(E, HOUSE_EAST - 0.06, eE, HOUSE_EAST + 0.02, EAVES), gutter(GABLE.a0 - 0.08, S + GABLE.out, GABLE.a0, eS, EAVES), gutter(GABLE.a1, S + GABLE.out, GABLE.a1 + 0.08, eS, EAVES),
  eaves(eW, eN, W + 0.1, GYM_WEST, GYM_SOFFIT, GYM_EAVES), eaves(W + 0.1, eN, E - 0.1, N + 0.1, GYM_SOFFIT, GYM_EAVES), eaves(E - 0.1, eN, eE, GYM_EAST, GYM_SOFFIT, GYM_EAVES),
  gutter(eW - 0.1, eN - 0.1, eW + 0.02, GYM_WEST, GYM_EAVES), gutter(eW, eN - 0.1, eE, eN + 0.02, GYM_EAVES), gutter(eE - 0.02, eN - 0.1, eE + 0.1, GYM_EAST, GYM_EAVES), gutter(eW, GYM_WEST - 0.08, W, GYM_WEST, GYM_EAVES), gutter(E, GYM_EAST - 0.08, eE, GYM_EAST, GYM_EAVES),
];
const brackets = (F: Face, s0: number, s1: number): RoofPart[] => corbels(F, s0, s1, STRING[1], SOFFIT - STRING[1], 0.13, OVER - 0.12, 0.56, WHITE);
const string = (F: Face, s0: number, s1: number, t = 0): RoofPart[] => [bar(F, s0, s1, STRING[0], STRING[1], t + 0.09, WHITE), ...nearOnly([bar(F, s0, s1, STRING[1] - 0.07, STRING[1], t + 0.13, WHITE)])];
const underEaves: RoofPart[] = [
  ...string(FS, -0.09, 4.17), ...string(FS, 8.44, FS.length + 0.09), ...string(FW, west(3.95), west(-0.09)), ...string(FE, -0.09, 6.45),
  ...brackets(FS, 0.12, 3.95), ...brackets(FS, 8.68, FS.length - 0.12), ...brackets(FW, west(3.7), west(0.12)), ...brackets(FE, 0.12, 6.2),
];

type Plane = (a: number, b: number) => number;
const RA = (W + E) / 2, REACH = RA - eW, P = (RIDGE - EAVES) / REACH, G = (RIDGE - GYM_EAVES) / REACH, hipS = eS - REACH, hipN = eN + REACH;
const slope = (p: readonly AB[], h: Plane, foot: number): RoofPart => solid(p.flatMap(([a, b]): P3[] => [[a, b, foot], [a, b, Math.max(h(a, b), foot + 0.02)]]), ROOF);
const pw: Plane = (a) => EAVES + (a - eW) * P, pe: Plane = (a) => EAVES + (eE - a) * P, ps: Plane = (_, b) => EAVES + (eS - b) * P;
const gw: Plane = (a) => GYM_EAVES + (a - eW) * G, ge: Plane = (a) => GYM_EAVES + (eE - a) * G, gn: Plane = (_, b) => GYM_EAVES + (b - eN) * G;
const hipAt = (a: number): number => eS - (a < RA ? a - eW : eE - a);
const planes: [AB[], Plane, number][] = [
  [[[W, S], [W, JOIN], [RA, JOIN], [RA, hipS]], pw, EAVES - 0.1], [[[eW, eS], [eW, HOUSE_WEST], [W, HOUSE_WEST], [W, S]], pw, EAVES - 0.1],
  [[[E, JOIN], [E, S], [RA, hipS], [RA, JOIN]], pe, EAVES - 0.1], [[[eE, HOUSE_EAST], [eE, eS], [E, S], [E, HOUSE_EAST]], pe, EAVES - 0.1],
  [[[eW, eS], [GABLE.a0, eS], [GABLE.a0, hipAt(GABLE.a0)]], ps, EAVES - 0.1], [[[GABLE.a1, eS], [eE, eS], [GABLE.a1, hipAt(GABLE.a1)]], ps, EAVES - 0.1],
  [[[GABLE.a0, S - 0.3], [GABLE.a1, S - 0.3], [GABLE.a1, hipAt(GABLE.a1)], [RA, hipS], [GABLE.a0, hipAt(GABLE.a0)]], ps, EAVES - 0.1],
  [[[W, JOIN], [W, N], [RA, hipN], [RA, JOIN]], gw, GYM_EAVES - 0.1], [[[eW, GYM_WEST], [eW, eN], [W, N], [W, GYM_WEST]], gw, GYM_EAVES - 0.1],
  [[[E, N], [E, JOIN], [RA, JOIN], [RA, hipN]], ge, GYM_EAVES - 0.1], [[[eE, eN], [eE, GYM_EAST], [E, GYM_EAST], [E, N]], ge, GYM_EAVES - 0.1],
  [[[eE, eN], [eW, eN], [RA, hipN]], gn, GYM_EAVES - 0.1],
];
const roofs: RoofPart[] = [
  ...planes.map(([p, h, foot]) => slope(p, h, foot)),
  solid([[RA, hipN, RIDGE], [RA, hipN - 1.1, RIDGE], [RA - 1.1, hipN - 1.1, RIDGE - 1.1 * G], [RA + 1.1, hipN - 1.1, RIDGE - 1.1 * G], [RA, hipN - 0.2, RIDGE - 0.6]], ROOF),
  ...nearOnly([solid([-1.14, -1].flatMap((d): P3[] => [[RA, hipN + d, RIDGE - 0.1], [RA - 0.85, hipN + d, RIDGE - 0.57], [RA + 0.85, hipN + d, RIDGE - 0.57]]), METAL)]),
  slab(RA - 0.62, 3.7, RA - 0.42, 3.9, 10, 10.75, '#c9cbc8'),
];

const CURVE = [[1, 0], [0.9, 0.05], [0.78, 0.17], [0.66, 0.36], [0.52, 0.63], [0.37, 0.85], [0.2, 0.97], [0, 1]] as const;
const reach = (h: number): number => { const i = Math.max(1, CURVE.findIndex(([, v]) => v >= h)), [u0, v0] = CURVE[i - 1]!, [u1, v1] = CURVE[i]!; return u0 + ((u1 - u0) * (h - v0)) / (v1 - v0); };
const curved = (F: Face, s: number, half: number, foot: number, crown: number, o: { over: number; wide: number; t0?: number }): RoofPart[] => {
  const rise = crown - foot, n = 7, h = rise / n, pts = [...CURVE.map(([u, v]): Pt => [s - u * o.wide, foot + v * rise]), ...[...CURVE].reverse().slice(1).map(([u, v]): Pt => [s + u * o.wide, foot + v * rise])];
  return [
    ...range(n).map((i): RoofPart => { const w = half * reach((i + 0.5) / n); return { ...masonry(F, [[s - w, 0], [s + w, 0]], foot + i * h, foot + (i + 1) * h, 0.4), closed: false } as RoofPart; }),
    ...pts.slice(1).map((q, i): RoofPart => { const p = pts[i]!; return { type: 'crystal', colour: METAL, corners: [o.t0 ?? -0.9, o.over].flatMap((t) => [F.at3(p[0], t, p[1] - 0.05), F.at3(q[0], t, q[1] - 0.05), F.at3(p[0], t, p[1] + 0.13), F.at3(q[0], t, q[1] + 0.13)]) }; }),
    ...nearOnly(pts.slice(1).map((q, i): RoofPart => { const p = pts[i]!; return { type: 'crystal', colour: LEAD, corners: [0, o.over * 0.55].flatMap((t) => [F.at3(p[0], t, p[1] - 0.14), F.at3(q[0], t, q[1] - 0.14), F.at3(p[0], t, p[1]), F.at3(q[0], t, q[1])]) }; })),
  ];
};
const behindGable = (F: Face, s: number, half: number, foot: number, crown: number, eave: number, pitch: number): RoofPart[] => {
  const back = (y: number): number => -((y - eave) / pitch - OVER), top = crown - 0.06;
  return [
    { type: 'crystal', colour: ROOF, corners: [F.at3(s - half, -0.3, foot), F.at3(s + half, -0.3, foot), F.at3(s, -0.3, top), F.at3(s - half, back(foot), foot), F.at3(s + half, back(foot), foot), F.at3(s, back(top), top), F.at3(s - half, back(foot), foot - 0.12), F.at3(s + half, back(foot), foot - 0.12), F.at3(s - half, -0.3, foot - 0.12), F.at3(s + half, -0.3, foot - 0.12)] },
    ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: BRICK, corners: [half - 0.1, half - 0.3].flatMap((u) => [F.at3(s + k * u, -0.3, eave), F.at3(s + k * u, -0.3, foot), F.at3(s + k * u, back(foot) - 0.1, foot), F.at3(s + k * u, -0.6, eave)]) })),
  ];
};
const front: RoofPart[] = ((): RoofPart[] => {
  const c = (GABLE.a0 + GABLE.a1) / 2 - W, half = (GABLE.a1 - GABLE.a0) / 2, o = GABLE.out, inner = half - GABLE.pier, y = 6.16;
  const pier = (k: number): RoofPart[] => {
    const s0 = k < 0 ? c - half : c + inner, s1 = s0 + GABLE.pier, m = (s0 + s1) / 2;
    return [
      masonry(FS, [[s0, 0], [s0, o], [s1, o], [s1, 0]], 5.46, GABLE.piers - 0.08), bar(FS, s0 - 0.04, s1 + 0.04, GABLE.piers - 0.08, GABLE.piers + 0.02, o + 0.04, LEAD, -0.5), bar(FS, s0, s1, GABLE.foot - 0.1, GABLE.piers - 0.08, 0.05, BRICK, -0.44),
      bar(FS, s0 - 0.02, s1 + 0.02, 7.82, 8.1, o + 0.03, STONE), bar(FS, s0 - 0.06, s1 + 0.06, 6.05, STRING[1], o + 0.07, WHITE),
      ...nearOnly([bar(FS, s0 - 0.03, s1 + 0.03, 5.36, 5.46, o + 0.03, DARK_BRICK), ...[0.25, 0.2, 0.14, 0.08].map((w, i) => bar(FS, m - w, m + w, 5.36 - (i + 1) * 0.11, 5.36 - i * 0.11, o - 0.02 - i * 0.045, DARK_BRICK))]),
    ];
  };
  return [
    ...curved(FS, c, inner, GABLE.foot, GABLE.crown, { over: 0.24, wide: inner }), ...behindGable(FS, c, half - 0.1, GABLE.foot - 0.25, GABLE.crown - 0.1, EAVES, P), ...pier(-1), ...pier(1),
    bar(FS, c - inner, c + inner, 7.82, 8.1, 0.04, STONE), bar(FS, c - inner - 0.02, c + inner + 0.02, 6.04, y, 0.13, STONE),
    bar(FS, c - 1.36, c + 1.36, y, 7.82, 0.04, WHITE), ...lights(FS, c, y + 0.02, 2.66, 1.62, 3, 3, 4),
  ];
})();
const westGable: RoofPart[] = ((): RoofPart[] => {
  const { b, half, foot, crown } = SIDE_WEST, F = wall([W, b - half], [W, b + half], mid), c = F.length / 2, x = (n: number): number => F.length - (n - (S - b - half)), y = 6.16, door = x(8.25);
  return [
    ...curved(F, c, half, foot, crown, { over: 0.32, wide: half + 0.22 }), ...behindGable(F, c, half + 0.12, foot - 0.02, crown - 0.03, GYM_EAVES, G),
    bar(F, x(8.95), x(5.55), 7.76, 8.06, 0.05, STONE), bar(F, x(8.68), x(6.02), y, 7.76, 0.04, WHITE), ...lights(F, x(6.93), y + 0.02, 1.76, 1.55, 2, 2, 2), bar(F, x(7.8), x(5.95), y - 0.14, y, 0.14, STONE),
    ...light(F, door, 7.02, 0.8, 0.72, 2, 1, { out: 0.07 }), bar(F, door - 0.45, door + 0.45, 5.02, 7.02, 0.06, WHITE), ...light(F, door, 6.02, 0.66, 0.92, 1, 1, { out: 0.09 }), ...nearOnly([bar(F, door + 0.26, door + 0.32, 5.95, 6.05, 0.15, STEEL)]),
    ...cooler(F, x(7.3), y + 0.02, 0.7, 0.5, 0.62), ...nearOnly([bar(F, x(8.62), x(8.28), 7.72, 7.98, 0.3, '#8d8f8c')]),
  ];
})();
const eastGable: RoofPart[] = ((): RoofPart[] => {
  const { b, half, foot, crown } = SIDE_EAST, F = wall([E, b + half], [E, b - half], mid), c = F.length / 2;
  return [
    ...curved(F, c, half, foot, crown, { over: 0.32, wide: half + 0.2 }), ...behindGable(F, c, half + 0.1, foot - 0.02, crown - 0.03, GYM_EAVES, G),
    bar(F, 0.1, F.length - 0.1, 7.76, 8.06, 0.05, STONE), bar(F, c - 1.15, c + 1.15, 6.16, 7.76, 0.04, WHITE), ...lights(F, c, 6.18, 2.2, 1.55, 2, 2, 2), bar(F, c - 1.22, c + 1.22, 6.02, 6.16, 0.14, STONE),
  ];
})();

const stack: RoofPart[] = ((): RoofPart[] => {
  const { a0, a1, b0, b1, top } = CHIMNEY, o = 0.25, lo = [5.8, 3.6] as const, up = [5.6, 3.95] as const;
  const ring = (d: number, y0: number, y1: number, colour: string): RoofPart => slab(a0 - d, b0 - d, a1 + d, b1 + d, y0, y1, colour);
  return [
    masonry(FW, [[west(lo[0]), 0], [west(lo[0]), o], [west(lo[1]), o], [west(lo[1]), 0]], 0, 4.62, 0.2), masonry(FW, [[west(up[0]), 0], [west(up[0]), o], [west(up[1]), o], [west(up[1]), 0]], 4.62, SOFFIT, 0.2),
    FW.solid([[west(up[1]) - 0.02, 4.62], [west(lo[1]), 4.62], [west(up[1]) - 0.02, 5.35]], -0.03, o - 0.01, '#6f584c'), ...string(FW, west(up[0]) - 0.04, west(up[1]) + 0.04, o),
    ...nearOnly([bar(FW, west(lo[1]) - 0.3, west(lo[1]) + 0.05, 4.42, 4.62, o + 0.05, DARK_BRICK), bar(FW, west(up[1]) - 0.24, west(up[1]) + 0.03, 5.62, 5.78, o + 0.04, DARK_BRICK)]),
    slab(a0 - 0.16, b0 - 0.1, a1 + 0.08, b1 + 0.1, EAVES, EAVES + 0.42, METAL), ring(0.06, top - 0.62, top - 0.52, DARK_BRICK), ring(0.05, top - 0.3, top - 0.2, BRICK), ring(0.11, top - 0.2, top, DARK_BRICK), ring(-0.06, top, top + 0.06, '#8d8579'),
    slab(a0 + 0.35, b0 + 0.35, a1 - 0.35, b1 - 0.35, top + 0.06, top + 0.32, LEAD),
  ];
})();

const quoins: RoofPart[] = range(13).flatMap((i): RoofPart[] => {
  const y0 = 1.05 + i * 0.378, w = 0.72, o = 0.055, L = FS.length;
  return [
    masonry(FS, [[-o, -w], [-o, o], [w, o]], y0, y0 + 0.31), masonry(FS, [[L - w, o], [L + o, o], [L + o, -w]], y0, y0 + 0.31),
    ...nearOnly([bar(FS, 0, w, y0 + 0.31, y0 + 0.378, 0.016, '#4a3029'), bar(FS, L - w, L, y0 + 0.31, y0 + 0.378, 0.016, '#4a3029'), bar(FW, west(w), west(0), y0 + 0.31, y0 + 0.378, 0.016, '#4a3029'), bar(FE, 0, w, y0 + 0.31, y0 + 0.378, 0.016, '#4a3029')]),
  ];
});
const band = (F: Face, s0: number, s1: number): RoofPart => bar(F, s0, s1, STONE_BAND[0], STONE_BAND[1], 0.04, STONE);
const cellar = (F: Face, s0: number, s1: number, y0: number): RoofPart[] => {
  const w = s1 - s0, s = (s0 + s1) / 2, top = STONE_BAND[1] - 0.02;
  return [squareWindow(F, s, y0, w, top - y0, 1, 1, SHADE, GLASS, { out: 0.04, bar: 0.1 }), ...nearOnly([...range(Math.round(w / 0.16)).map((i, _, all) => { const x = s0 + ((i + 0.5) * w) / all.length; return bar(F, x - 0.01, x + 0.01, y0, top, 0.13, IRON, 0.1); })]), ...fan(F, s, top + 0.02, w, 0.1, Math.round(w / 0.115))];
};
const walls: RoofPart[] = [
  ...quoins,
  ...[[-0.04, 1.16], [2.42, 2.6], [3.82, 4.95], [6.04, 6.5], [7.95, 8.5], [11.1, FS.length + 0.04]].map(([p, q]) => band(FS, p!, q!)), ...[[1.16, 2.42], [2.6, 3.82], [4.95, 6.04], [6.5, 7.95]].flatMap(([p, q]) => cellar(FS, p!, q!, 0.22)),
  band(FW, west(1.17), west(-0.04)), band(FW, west(3.6), west(2.85)), ...cellar(FW, west(2), west(1.17), 0.3), bar(FW, west(2.85), west(2), 0.3, 1, 0.05, WHITE), ...nearOnly([bar(FW, west(2.6), west(2.25), 0.42, 0.85, 0.08, GRILLE)]), ...fan(FW, west(2.42), 1.04, 0.86, 0.08, 7),
  bar(FW, west(2.84), west(1.2), 2.36, 3.92, 0.035, WHITE), ...lights(FW, west(2.02), 2.38, 1.6, 1.52, 2, 2, 4, { out: 0.06 }), ...nearOnly([bar(FW, west(2.8), west(1.24), 3.08, 3.18, 0.14, WHITE)]),
  bar(FW, west(3.0), west(1.05), 2.18, 2.36, 0.12, STONE), ...fan(FW, west(2.02), 3.94, 1.64, 0.16, 15), ...cooler(FW, west(2.44), 3.2, 0.78, 0.6, 0.75),
  band(FE, -0.04, 1.35), band(FE, 3.75, 6.6), bar(FE, 2.25, 3.4, 3.98, 5.52, 0.035, WHITE), ...lights(FE, 2.825, 4, 1.12, 1.5, 2, 1, 2, { out: 0.06 }), bar(FE, 2.12, 3.53, 3.82, 3.98, 0.12, STONE), ...fan(FE, 2.83, 5.54, 1.15, 0.14, 11),
  ...[1.85, 3.15].flatMap((s) => [bar(FE, s - 0.48, s + 0.48, 0.05, 2.25, 0.04, BLACK), ...nearOnly(range(6).map((i) => bar(FE, s - 0.4 + i * 0.16 - 0.012, s - 0.4 + i * 0.16 + 0.012, 0.08, 2.2, 0.1, IRON))), ...fan(FE, s, 2.27, 0.96, 0.1, 9)]), ...nearOnly([bar(FE, 2.7, 2.95, 3.1, 3.3, 0.28, '#3f4143')]),
];
const pipe = (F: Face, s: number, top: number, soffit: number): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, 0.1, top, 0.16, METAL, 0.05), rod(F.at3(s, 0.11, top - 0.04), F.at3(s, OVER - 0.08, soffit - 0.28), 0.05, METAL), rod(F.at3(s, OVER - 0.08, soffit - 0.3), F.at3(s, OVER - 0.08, soffit + 0.1), 0.05, METAL)]);
const pipes: RoofPart[] = [...pipe(FW, west(0.86), 5.85, SOFFIT), ...pipe(FE, 0.86, 5.85, SOFFIT), ...pipe(GW, gymWest(12.15), 5.6, GYM_SOFFIT), ...pipe(GW, gymWest(25.5), 5.6, GYM_SOFFIT)];

const bay = (s: number): RoofPart[] => {
  const foot = 2.26, head = 3.9, plan = (d: number): [number, number][] => [[s - 1.3 - d, 0], [s - 1.3 - d, 0.06 + d * 0.4], [s - 0.52 - d * 0.6, 0.5 + d], [s + 0.52 + d * 0.6, 0.5 + d], [s + 1.3 + d, 0.06 + d * 0.4], [s + 1.3 + d, 0]];
  const layer = (d: number, y0: number, y1: number, colour: string, d1 = d): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: [...plan(d).map(([u, t]) => FS.at3(u, t - (t ? 0 : 0.05), y0)), ...plan(d1).map(([u, t]) => FS.at3(u, t - (t ? 0 : 0.05), y1))] });
  const p = plan(0), inside = FS.at(s, -1), facets = [[1, 2], [2, 3], [3, 4]].map(([i, j]) => face([...FS.at3(...p[i!]!, 0)].filter((_, k) => k !== 1) as unknown as LocalXZ, [...FS.at3(...p[j!]!, 0)].filter((_, k) => k !== 1) as unknown as LocalXZ, inside));
  const h = head - foot, e = 0.09;
  return [
    layer(-0.14, 1.96, 2.06, WHITE, -0.02), layer(0.07, 2.06, 2.17, WHITE), layer(0.03, 2.17, foot, WHITE), layer(0.02, head, 3.98, WHITE), layer(0.1, 3.98, 4.07, WHITE), layer(0.14, 4.07, 4.11, LEAD),
    { type: 'crystal', colour: LEAD, corners: [...plan(0.14).map(([u, t]) => FS.at3(u, t, 4.1)), FS.at3(s - 1.05, -0.03, 4.4), FS.at3(s + 1.05, -0.03, 4.4)] },
    { ...layer(0, foot, head, WHITE), glass: GLASS, bands: facets.map((F) => ({ from: F.at3(F.length / 2, 0, foot + e), to: F.at3(F.length / 2, 0, head - e), width: F.length - 2 * e })) },
    ...facets.flatMap((F) => [lines(F, e, F.length - e, foot + e, head - e, 0.055, 'ribs', (F.length - 2 * e) / 3, 0.035, WHITE), lines(F, e, F.length - e, foot + e, head - e, 0.055, 'courses', (h - 2 * e) / 4, 0.035, WHITE, (foot + e) % ((h - 2 * e) / 4))]),
    ...nearOnly([-0.55, 0.55].map((k): RoofPart => ({ type: 'crystal', colour: WHITE, corners: [s + k - 0.11, s + k + 0.11].flatMap((u) => [FS.at3(u, -0.03, 1.86), FS.at3(u, -0.03, 1.97), FS.at3(u, 0.4, 1.97), FS.at3(u, 0.28, 1.88)]) }))), ...fan(FS, s, 4.4, 2.3, 0.2, 21),
  ];
};
const pub: RoofPart[] = nearOnly(lettering(FS, 2.52 - textWidth('PUB', 0.24) / 2, 3.12, 0.24, 'PUB', '#b8b09a', { t: 0.55, deep: 0.05, bold: 0.2 }));

const doorway: RoofPart[] = ((): RoofPart[] => {
  const c = DOOR - W, y0 = DOORSTEP.top, cap = 3.56, half = 1.25, inner = 0.85, spring = 4.14, w = 3.04, rise = 0.42;
  const pilaster = (k: number): RoofPart[] => {
    const s0 = k < 0 ? c - half : c + inner, s1 = s0 + half - inner;
    return [bar(FS, s0, s1, y0, cap, 0.2, WHITE), ...nearOnly([bar(FS, s0 - 0.03, s1 + 0.03, y0, y0 + 0.14, 0.24, WHITE), bar(FS, s0 - 0.03, s1 + 0.03, cap - 0.3, cap - 0.25, 0.22, WHITE), bar(FS, s0 - 0.04, s1 + 0.04, cap - 0.13, cap - 0.07, 0.24, WHITE), bar(FS, s0 - 0.07, s1 + 0.07, cap - 0.07, cap, 0.28, WHITE)])];
  };
  return [
    ...pilaster(-1), ...pilaster(1), bar(FS, c - half, c + half, cap, 3.9, 0.2, WHITE), ...nearOnly([bar(FS, c - half - 0.02, c + half + 0.02, cap + 0.09, cap + 0.12, 0.225, SHADE), bar(FS, c - half - 0.03, c + half + 0.03, cap + 0.16, cap + 0.2, 0.24, WHITE)]),
    bar(FS, c - 1.36, c + 1.36, 3.9, 4, 0.3, WHITE), bar(FS, c - w / 2, c + w / 2, 4, spring, 0.46, WHITE), FS.solid(archOutline(c, spring - 0.02, w - 0.5, spring, rise - 0.12, 8), -0.05, 0.24, SHADE),
    ...ringStones(FS, c, w - 0.36, spring, WHITE, { deep: 0.18, out: 0.46, k: 10, rise: rise - 0.16 }), ...ringStones(FS, c, w + 0.02, spring + 0.01, LEAD, { deep: 0.04, out: 0.5, k: 10, rise: rise + 0.02 }),
    bar(FS, c - inner, c + inner, y0, 2.68, 0.05, BLACK), squareWindow(FS, c, 1.36, 0.82, 1.06, 1, 1, BLACK, GLASS, { out: 0.07, bar: 0.1 }), lines(FS, c - 0.36, c + 0.36, 1.41, 2.37, 0.125, 'ribs', 0.24, 0.025, BLACK), lines(FS, c - 0.36, c + 0.36, 1.41, 2.37, 0.125, 'courses', 0.32, 0.025, BLACK, 1.41 % 0.32),
    ...[-0.67, 0.67].map((k) => squareWindow(FS, c + k, 1.36, 0.22, 1.06, 1, 1, BLACK, GLASS, { out: 0.06, bar: 0.06 })), ...nearOnly([bar(FS, c - 0.5, c + 0.5, y0, 2.55, 0.075, '#2b2d2f'), bar(FS, c - 0.46, c + 0.46, y0 + 0.03, y0 + 0.08, 0.1, STEEL), bar(FS, c - 0.42, c - 0.38, 1.25, 1.65, 0.16, STEEL)]),
    bar(FS, c - inner, c + inner, 2.68, 3.56, 0.05, WHITE), ...lights(FS, c, 2.72, 1.6, 0.78, 3, 2, 2, { edge: 0.05, mullion: 0.12 }),
    slab(DOOR - DOORSTEP.half, S - 0.05, DOOR + DOORSTEP.half, S + DOORSTEP.out, 0, DOORSTEP.top, '#a2978d'),
  ];
})();

const GYM = [10.75, 14.7, 18.75, 22.9] as const, PIERS = [12.65, 16.7, 20.8, 25] as const;
const gymWindow = (F: Face, s: number): RoofPart[] => {
  const y = 4.08, w = 1.4, spring = 5.62, rise = 0.24;
  return [
    { ...F.solid(archOutline(s, y, w, spring, rise), -0.05, 0.06, WHITE), glass: GLASS, bands: [{ from: F.at3(s, 0.06, y + 0.07), to: F.at3(s, 0.06, spring + rise), width: w - 0.16 }] },
    ...nearOnly([...ringStones(F, s, w - 0.14, spring, WHITE, { deep: 0.08, rise: rise - 0.05, out: 0.13 }), bar(F, s - 0.04, s + 0.04, y, spring + rise - 0.04, 0.15, WHITE), bar(F, s - w / 2, s + w / 2, 4.88, 4.96, 0.15, WHITE), ...[-0.34, 0.34].map((k) => bar(F, s + k - 0.015, s + k + 0.015, 4.96, spring + 0.14, 0.13, WHITE))]),
    bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y - 0.16, y, 0.13, STONE), ...fan(F, s, spring + 0.02, w + 0.04, rise, 13),
  ];
};
const pierAt = (F: Face, s: number): RoofPart[] => [masonry(F, [[s - 0.32, 0], [s - 0.32, 0.26], [s + 0.32, 0.26], [s + 0.32, 0]], 0, 5.95), ...nearOnly([bar(F, s - 0.36, s + 0.36, 5.95, 6.05, 0.3, STONE), bar(F, s - 0.24, s + 0.24, 6.05, 6.2, 0.18, DARK_BRICK)])];
const gym: RoofPart[] = [
  ...GYM.flatMap((n) => gymWindow(GW, gymWest(n))), ...PIERS.flatMap((n) => pierAt(GW, gymWest(n))),
  ...GYM.slice(1).flatMap((n) => { const s = gymWest(n); return [bar(GW, s - 0.62, s + 0.62, 1.5, 3.86, 0.035, PANEL), ...nearOnly([bar(GW, s - 0.68, s - 0.6, 1.45, 3.88, 0.06, '#8d7355'), bar(GW, s + 0.6, s + 0.68, 1.45, 3.88, 0.06, '#8d7355'), bar(GW, s - 0.68, s + 0.68, 2.66, 2.72, 0.06, '#8d7355'), bar(GW, s - 0.74, s + 0.74, 1.34, 1.47, 0.1, STONE)])]; }),
  ...cooler(GW, gymWest(18.75), 3.1, 0.75, 0.55, 0.6), ...light(GW, gymWest(22.9), 2.75, 0.7, 0.9, 1, 1),
  ...nearOnly([rod(GW.at3(gymWest(12.05), 0.08, 1.05), GW.at3(gymWest(12.05), 0.08, 6.1), 0.03, '#b7a23c'), rod(GW.at3(gymWest(12.05), 0.08, 1.05), GW.at3(gymWest(9.6), 0.08, 1.05), 0.03, '#b7a23c'), rod(GW.at3(gymWest(9.6), 0.08, 0.05), GW.at3(gymWest(9.6), 0.08, 1.05), 0.03, '#b7a23c')]),
  ...GYM.slice(0).flatMap((n) => gymWindow(GE, gymEast(n + 0.3))), ...PIERS.flatMap((n) => pierAt(GE, gymEast(n + 0.3))),
  ...((c: CrystalPoint): RoofPart[] => nearOnly([rod(at3(eW + 0.15, S - 11, 6.6), c, 0.03, STEEL), { type: 'crystal', colour: '#a9aba8', corners: [...circle([0, 0], 0.3, 10).map(([u, v]): CrystalPoint => [c[0] + u, c[1] + v, c[2] + 0.02 - v * 0.25]), ...circle([0, 0], 0.2, 10).map(([u, v]): CrystalPoint => [c[0] + u - 0.02, c[1] + v, c[2] - 0.1 - v * 0.25])] }]))(at3(eW - 0.1, S - 11, 7.25)),
  bar(GN, 0, GN.length, BOX.top, BOX.top + 0.22, 0.05, LEAD),
];

const north: RoofPart[] = ((): RoofPart[] => {
  const t = BOX.top, b0 = BOX.b, door = BW.length - 1.5, L = BW.length, step = 0.6;
  return [
    slab(W, b0, E, N, t - 0.02, t + 0.06, MEMBRANE), ...([[W - 0.06, b0 - 0.06, E + 0.06, b0 + 0.24], [W - 0.06, b0, W + 0.24, N], [E - 0.24, b0, E + 0.06, N]] as const).map(([p, q, u, v]) => slab(p, q, u, v, t - 0.08, t + 0.22, '#8b8e8e')),
    ...[[-2.6, -15.3], [4.4, -15.5]].flatMap(([a, b]) => [slab(a! - 0.45, b! - 0.4, a! + 0.45, b! + 0.4, t, t + 0.35, '#8f9394'), slab(a! - 0.3, b! - 0.25, a! + 0.3, b! + 0.25, t + 0.35, t + 0.42, '#5a6165')]), ...nearOnly([slab(1.95, -17.3, 2.15, -17.1, t, t + 0.55, STEEL), slab(2.4, -16.6, 2.6, -16.4, t, t + 0.4, STEEL)]),
    bar(BW, door - 0.55, door + 0.55, step, 2.85, 0.05, WHITE), ...light(BW, door, 1.65, 0.6, 0.85, 1, 1, { out: 0.08 }), ...nearOnly([bar(BW, door + 0.34, door + 0.4, 1.5, 1.62, 0.13, STEEL)]), ...light(BW, L - 3.6, 1.6, 0.9, 1.2, 1, 2),
    ...[2.4, 9.6].flatMap((s) => [...light(BN, s, 1.7, 1.1, 1.1, 2, 1), bar(BN, s - 0.65, s + 0.65, 1.56, 1.7, 0.1, STONE)]), bar(BN, 5.4, 6.7, 0.05, 2.25, 0.05, STEEL), ...nearOnly([bar(BN, 6.03, 6.07, 0.05, 2.25, 0.07, GRILLE)]), ...light(BE, 2.4, 1.7, 1, 1.1, 2, 1),
    slab(W - 1.2, N - 2.15, W + 0.05, N - 0.35, 0, step, CONCRETE), ...range(3).map((i) => slab(W - 1.2, N - 2.45 - i * 0.3, W + 0.05, N - 2.1 - i * 0.3, 0, step - (i + 1) * 0.15, CONCRETE)),
    ...[0.55, 0.95].map((h) => rod(at3(W - 1.15, N - 0.4, step + h), at3(W - 1.15, N - 2.1, step + h), 0.022, STEEL)), rod(at3(W - 1.15, N - 2.1, step + 0.95), at3(W - 1.15, N - 3, 1), 0.022, STEEL), ...[[0.4, step], [1.25, step], [2.1, step], [3, 0]].map(([d, y]) => rod(at3(W - 1.15, N - d!, y!), at3(W - 1.15, N - d!, y! + 0.97), 0.022, STEEL)),
  ];
})();

const escape: RoofPart[] = ((): RoofPart[] => {
  const at = (n: number, out: number, y: number): CrystalPoint => at3(W - out, S - n, y), r = 0.024, I = 0.12, O = 1.12, MID = 2.65, TOP = 5;
  const deck = (n0: number, n1: number, y: number, o1 = O + 0.1): RoofPart => slab(W - o1, S - n1, W - I + 0.06, S - n0, y - 0.07, y, IRON);
  const post = (n: number, out: number, y0: number, y1: number, w = 0.04): RoofPart => slab(W - out - w, S - n - w, W - out + w, S - n + w, y0, y1, IRON);
  const rail = (p: readonly [n: number, out: number, y: number], q: readonly [n: number, out: number, y: number]): RoofPart[] => { const at1 = (h: number): RoofPart => rod(at(p[0], p[1], p[2] + h), at(q[0], q[1], q[2] + h), r, IRON); return [at1(0.98), ...nearOnly([at1(0.5)])]; };
  const flight = (n0: number, y0: number, n1: number, y1: number, k: number): RoofPart[] => [
    ...[I, O].flatMap((o) => [rod(at(n0, o, y0 + 0.02), at(n1, o, y1 - 0.06), 0.055, IRON), ...rail([n0, o, y0], [n1, o, y1]), ...nearOnly([0, 0.5].map((t) => rod(at(n0 + (n1 - n0) * t, o, y0 + (y1 - y0) * t), at(n0 + (n1 - n0) * t, o, y0 + (y1 - y0) * t + 0.98), r, IRON)))]),
    ...range(k).map((i) => { const y = y0 + ((i + 1) * (y1 - y0)) / (k + 1), n = n0 + ((i + 1) * (n1 - n0)) / (k + 1); return slab(W - O, S - n - 0.13, W - I, S - n + 0.13, y - 0.035, y, IRON); }),
  ];
  const cross = (n0: number, n1: number, out: number, y0: number, y1: number): RoofPart[] => nearOnly([rod(at(n0, out, y0), at(n1, out, y1), 0.012, IRON), rod(at(n1, out, y0), at(n0, out, y1), 0.012, IRON)]);
  const LOW = 1, w = 1.25, door = west(6.95);
  return [
    ...flight(2.95, 0, 5, MID, 12), deck(5, 5.95, MID), ...flight(5.95, MID, 7.75, TOP, 11), deck(7.75, 9, TOP),
    ...[5.05, 5.9].flatMap((n) => [post(n, O, 0, MID + 0.98), post(n, I + 0.03, 0, MID)]), ...[7.8, 8.95].flatMap((n) => [post(n, O + 0.06, 0, TOP + 0.98), post(n, I + 0.03, 0, n > 8 ? TOP + 0.98 : TOP)]),
    ...rail([5, O, MID], [5.95, O, MID]), ...rail([7.75, O + 0.06, TOP], [9, O + 0.06, TOP]), ...rail([8.95, O + 0.06, TOP], [8.95, I, TOP]),
    ...cross(5.05, 5.9, O, 0.1, MID - 0.1), ...cross(7.8, 8.95, O + 0.06, 1.1, 3), ...cross(7.8, 8.95, O + 0.06, 3, TOP - 0.1),
    bar(FW, door - 0.55, door + 0.55 > FW.length ? FW.length : door + 0.55, LOW, 3.42, 0.05, WHITE), ...light(FW, door + 0.02, 3.0, 0.9, 0.4, 1, 1, { out: 0.07, edge: 0.05 }), ...nearOnly([bar(FW, door - 0.42, door + 0.46, LOW + 0.04, 2.92, 0.08, '#d6cfbd'), bar(FW, door - 0.36, door - 0.3, 1.95, 2.07, 0.14, STEEL)]), ...fan(FW, door, 3.44, 1.1, 0.12, 9),
    slab(W - w, S - 9, W - 0.02, S - 6.1, LOW - 0.08, LOW, IRON), ...range(5).map((i) => slab(W - w, S - 9.28 - i * 0.28, W - 0.12, S - 8.98 - i * 0.28, LOW - (i + 1) * 0.167 - 0.05, LOW - (i + 1) * 0.167, IRON)),
    ...[0.15, w - 0.05].flatMap((o) => [rod(at(9, o, LOW - 0.1), at(10.45, o, 0.02), 0.045, IRON), ...rail([9, o, LOW], [10.4, o, 0.1])]), ...rail([6.15, w - 0.05, LOW], [9, w - 0.05, LOW]), ...rail([6.15, w - 0.05, LOW], [6.15, 0.05, LOW]), ...[6.15, 7.1].map((n) => post(n, w - 0.05, 0, LOW + 0.98, 0.025)), post(10.4, w - 0.05, 0, 1.08, 0.025), post(10.4, 0.15, 0, 1.08, 0.025),
  ];
})();

const noise = (i: number): number => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const clump = (a: number, b: number, y: number, ra: number, rb: number, h: number, colour: string, seed: number, small = false): RoofPart => solid(
  (small ? [[0, 0.6, 3], [0.5, 1, 5], [1, 0.4, 3]] : [[0, 0.8, 6], [0.45, 1, 7], [0.82, 0.72, 5], [1, 0.2, 3]]).flatMap(([v, r, k], j) => range(k!).map((i): P3 => { const q = ((i + noise(seed + j * 5)) * 2 * Math.PI) / k!, m = r! * (0.82 + 0.3 * noise(seed + j * 9 + i)); return [a + ra * m * Math.cos(q), b + rb * m * Math.sin(q), y + h * v! * (0.94 + 0.1 * noise(seed + i * 3 + j))]; })), colour);
const creeper = (p: AB, q: AB, h: number, r: number, seed: number, y = 0.17): RoofPart[] => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 0.27)), rows = Math.max(1, Math.round(h / 0.33)), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, at = (s: number, t: number): AB => [p[0] + u[0] * s - u[1] * t, p[1] + u[1] * s + u[0] * t];
  const ends = (d: number, e: number, yy: number): P3[] => ([[-e, -d], [l + e, -d], [l + e, d], [-e, d]] as const).map(([s, t]): P3 => [...at(s, t), yy]);
  return [solid([...ends(r * 0.75, 0, y), ...ends(r, 0.06, y + h * 0.55), ...ends(r * 0.55, 0, y + h * 0.94)], IVY[2]), ...nearOnly(range(n).flatMap((i) => range(rows + 1).flatMap((k) => (k === rows ? [0] : [-1, 1]).map((side) => {
    const z = seed * 97 + i * 13 + k * 5 + side, [a, b] = at(((i + 0.2 + 0.6 * noise(z)) * l) / n, side * r * (0.72 + 0.2 * noise(z + 3))), m = 0.15 + 0.07 * noise(z + 1);
    return clump(a, b, y + (k === rows ? h * 0.86 : (k + 0.25 * noise(z + 2)) * (h / rows) - 0.03), m, m, 0.2 + 0.1 * noise(z + 4), IVY[Math.floor(noise(z + 6) * 4)]!, z, true);
  }))))];
};
const yard: RoofPart[] = ((): RoofPart[] => {
  const { a0, walk, a1, b, top } = YARD, f0 = a0 + 0.3, f1 = walk - 0.2, fb = b - 0.45, TOPS = 1.12;
  const FF = wall([f0, fb], [f1, fb], [0, 15]), WF = wall([f0, S + 0.55], [f0, fb], [0, 15]), EF = wall([f1, fb], [f1, S + 1.7], [0, 15]);
  const fence = (F: Face, posts: number): RoofPart[] => {
    const L = F.length, y0 = top + 0.06, y1 = TOPS - 0.22, strips = (t: number, G: Face): RoofPart[] => [lines(G, 0.05, L - 0.05, y0, y1, t, 'ribs', 0.155, 0.035, GAP), lines(G, 0.05, L - 0.05, y1 + 0.03, TOPS - 0.05, t, 'ribs', 0.09, 0.045, GAP)];
    const back = face(F.at(L, -0.06), F.at(0, -0.06), F.at(L / 2, 1));
    return [bar(F, 0, L, y0, TOPS - 0.04, 0, TIMBER, -0.06), ...strips(0, F), ...strips(0, back), bar(F, 0, L, TOPS - 0.05, TOPS, 0.04, TIMBER, -0.1), ...nearOnly([bar(F, 0, L, y1 - 0.02, y1 + 0.03, 0.03, TIMBER, -0.09)]),
      ...range(posts).flatMap((i) => { const s = (i * L) / (posts - 1); return [bar(F, s - 0.055, s + 0.055, top, TOPS + 0.07, 0.03, TIMBER, -0.09), ...nearOnly([bar(F, s - 0.08, s + 0.08, TOPS + 0.07, TOPS + 0.11, 0.055, '#8b8173', -0.115)])]; })];
  };
  const word = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number, bold = 0.22): RoofPart[] => nearOnly(lettering(F, s - textWidth(text, size) / 2, y, size, text, colour, { t, deep: 0.05, bold }));
  const board = (F: Face, s: number): RoofPart[] => [bar(F, s - 0.85, s + 0.85, 0.24, 1.14, 0.1, OCHRE, 0.03), ...word(F, s, 0.76, 0.24, 'GSU PUB', GOLD, 0.1), ...word(F, s + 0.05, 0.42, 0.13, 'HARVEST NOON', '#b5592a', 0.1, 0.22)];
  const oval = (s: number, y: number, w: number, h: number, t0: number, t1: number, colour: string): RoofPart => FF.solid(circle([s, y], 1, 20).map(([u, v]): Pt => [s + ((u - s) * w) / 2, y + ((v - y) * h) / 2]), t0, t1, colour);
  const L = FF.length;
  return [
    slab(a0 + 0.16, S - 0.05, walk, b - 0.16, 0, top, PAVER), slab(walk, S - 0.05, a1 - 0.1, b - 0.16, 0, top, CONCRETE), slab(a0, b - 0.6, walk - 0.05, b, 0, top + 0.04, KERB), slab(a0, S + 0.4, a0 + 0.5, b - 0.55, 0, top + 0.04, KERB), slab(walk - 0.02, b - 0.2, a1, b + 0.05, 0, top, CONCRETE), slab(walk, b, a1, b + 0.42, -0.1, 0.01, KERB),
    ...fence(FF, 5), ...fence(WF, 3), ...fence(EF, 3), ...board(WF, WF.length - 1.15), ...board(EF, 1.5),
    bar(FF, 0.95, 2.2, 0.3, 1.02, 0.09, RED, 0.03), ...word(FF, 1.575, 0.78, 0.17, 'GSU PUB', '#eadfd2', 0.09), ...nearOnly([bar(FF, 1.02, 1.62, 0.42, 0.7, 0.11, BLACK), bar(FF, 1.06, 1.58, 0.46, 0.66, 0.12, RED), ...range(4).map((i) => bar(FF, 1.72, 2.06, 0.44 + i * 0.08, 0.47 + i * 0.08, 0.11, '#e5d4c8'))]),
    oval(L - 2.35, 0.7, 2.02, 0.9, 0.03, 0.08, GOLD), oval(L - 2.35, 0.7, 1.92, 0.82, 0.03, 0.1, NAVY), ...word(FF, L - 2.35, 0.86, 0.16, 'GSU PUB', GOLD, 0.1),
    ...nearOnly([FF.solid([[L - 2.42, 0.62], [L - 2.2, 0.7], [L - 2.08, 0.42], [L - 2.27, 0.36]], 0.09, 0.13, '#c98f86'), oval(L - 2.42, 0.68, 0.36, 0.24, 0.09, 0.135, '#ece7de'), ...[-1, 1].flatMap((k) => range(3).map((i) => bar(FF, L - 2.35 + k * 0.55 - 0.18 + i * 0.03, L - 2.35 + k * 0.55 + 0.18 - i * 0.03, 0.64 - i * 0.08, 0.68 - i * 0.08, 0.12, '#dcd8cc')))]),
    ...creeper([f0, S + 0.65], [f0, S + 3.3], 1.2, 0.26, 1), ...creeper([f0, fb - 0.35], [f0, fb], 1.22, 0.26, 2), ...creeper([f0, fb], [f0 + 0.85, fb], 1.22, 0.26, 3), ...creeper([f0 + 2.4, fb], [f0 + 4.5, fb], 1.18, 0.24, 4),
    ...creeper([f0, S + 3.3], [f0, fb - 0.35], 0.24, 0.13, 5, 1.02), ...creeper([f0 + 0.85, fb], [f0 + 2.4, fb], 0.24, 0.13, 6, 1.02), ...creeper([f0 + 4.5, fb], [f1 - 1.6, fb], 0.24, 0.12, 7, 1.04), ...creeper([f0 + 4.3, fb + 0.06], [f0 + 5.5, fb + 0.06], 0.5, 0.12, 8, 0.16),
    ...([[-3.9, 16.2], [-0.6, 16.4]] as const).flatMap(([u, v]) => [slab(u - 0.8, v - 0.36, u + 0.8, v + 0.36, 0.82, 0.88, TIMBER), ...[-0.68, 0.68].flatMap((d) => [slab(u - 0.8, v + d - 0.13, u + 0.8, v + d + 0.13, 0.55, 0.6, TIMBER)]), ...nearOnly([-0.55, 0.55].flatMap((d) => [slab(u + d - 0.04, v - 0.72, u + d + 0.04, v + 0.72, 0.48, 0.55, TIMBER), rod(at3(u + d, v - 0.5, 0.15), at3(u + d, v - 0.15, 0.82), 0.04, TIMBER), rod(at3(u + d, v + 0.5, 0.15), at3(u + d, v + 0.15, 0.82), 0.04, TIMBER)]))]),
  ];
})();
const forecourt: RoofPart[] = ((): RoofPart[] => {
  const { walk, a1, b, top } = YARD, F = wall([a1 + 0.25, S + 2.35], [a1 + 1.45, S + 2.35], [6, 10]), c = F.length / 2, cap = (s: number): RoofPart => bar(F, s - 0.05, s + 0.05, 0, 2.15, 0.05, '#3c4146');
  const name = (text: string, y: number, size = 0.135): RoofPart[] => nearOnly(lettering(F, 0.17, y, size, text, '#e8eaee', { t: 0.03, deep: 0.05, bold: 0.22 }));
  return [
    slab(a1 - 0.05, S + 0.9, 8.1, b - 0.1, -0.1, 0.06, SOIL), slab(a1 - 0.05, b - 0.15, 8.1, b + 0.05, -0.1, 0.1, KERB),
    ...range(9).map((i) => clump(6.05 + (i % 3) * 0.8, S + 3.35 + Math.floor(i / 3) * 0.95, 0.02, 0.52, 0.55, 0.52 + noise(i + 20) * 0.2, SHRUB[1], i * 11 + 300, true)),
    ...nearOnly(range(63).map((i) => { const c = Math.floor(i / 7), q = i * 2.4, m = i % 7 === 6 ? 0 : 0.4; return clump(6.05 + (c % 3) * 0.8 + m * Math.cos(q), S + 3.35 + Math.floor(c / 3) * 0.95 + m * Math.sin(q), m ? 0.12 + noise(i) * 0.25 : 0.42, 0.24, 0.24, 0.3 + noise(i + 7) * 0.08, [...SHRUB, '#55683f'][i % 3]!, i * 3 + 700, true); })),
    slab(a1 - 0.75, S + 2.7, a1 + 0.3, S + 4.1, 0, 0.55, '#a29d92'), slab(a1 - 0.63, S + 2.82, a1 + 0.18, S + 3.98, 0.55, 0.57, SOIL), clump(a1 - 0.2, S + 3.4, 0.5, 0.45, 0.5, 0.45, '#7c8a4a', 501),
    solid([[4.35, S + 1.2, top], [5.05, S + 1.2, top], [4.35, S + 2.25, top], [5.05, S + 2.25, top], [4.35, S + 1.2, 1.12], [5.05, S + 1.2, 1], [4.35, S + 2.25, 1.12], [5.05, S + 2.25, 1], [4.42, S + 1.2, 1.3], [4.72, S + 1.2, 1.3], [4.42, S + 2.25, 1.3], [4.72, S + 2.25, 1.3]], '#7f868b'),
    ...([[W + 8.05, 1.55], [W + 11.75, 1.5]] as const).flatMap(([a, h], i) => [plate(circle([a, S + 0.62], 0.27, 8), top, 0.5, '#5d5045'), solid([...circle([a, S + 0.62], 0.33, 7, i).map(([u, v]): P3 => [u, v, 0.62]), ...circle([a, S + 0.62], 0.24, 6, 1).map(([u, v]): P3 => [u, v, 0.48]), [a, S + 0.62, h + 0.35]], CEDAR)]),
    cap(0.02), cap(F.length - 0.02), bar(F, 0.08, F.length - 0.08, 0.72, 2.05, 0.03, NAVY, -0.03), ...name('GRADUATE', 1.45), ...name('STUDENTS', 1.2), ...name('UNION', 0.95), ...nearOnly([bar(F, c + 0.04, F.length - 0.14, 1.84, 1.88, 0.05, '#e8eaee'), bar(F, c - 0.1, c - 0.02, 1.78, 1.94, 0.05, '#e8eaee')]),
    ...nearOnly([bar(FS, 7.98, 8.24, 2.05, 2.18, 0.05, '#ddd3cd')]), slab(walk + 0.02, S + 0.3, walk + 0.05, b - 0.3, 0, top + 0.004, '#8f8a80'),
  ];
})();

export default {
  osm: 'w34116297',
  name: "Graduate Students' Union",
  wall: BRICK, roof: ROOF, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR, style: 'blank',
  wallColours: [{ parts: [ab(0, 17), ab(DOOR, S + 0.2)], colour: KERB }],
  doors: [{ wall: ab(DOOR, S), width: 1.4, height: 2.3, shape: 'rect' }],
  roofParts: [
    ...allEaves, ...underEaves, ...roofs, ...front, ...westGable, ...eastGable, ...stack, ...walls, ...pipes, ...bay(2.52), ...bay(6.27), ...pub, ...doorway, ...gym, ...north, ...escape, ...yard, ...forecourt,
  ],
} satisfies BuildingProfile;
