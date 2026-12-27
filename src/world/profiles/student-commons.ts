import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, ringStones, squareWindow, type Face } from './kit/stonework.ts';
import { ab, ARCH, bay, BAYS, BOX, CORNICE, DECK, front, HEAD, LANDING, lower, N, pier, piers, PORCH, PORTAL, R0, R1, R2, RANGE, recess, RECESSES, RISER, S, STAIR, TOWER, W, wall, WELL, type AB, type Side, type Stretch } from './kit/student-commons-plan.ts';

const BRICK = '#936656', MORTAR = '#a8937f', FLAT = '#966c5c', GROOVE = '#4f3228', SOOTY = '#785b4f', RANGEBRICK = '#715e53', SHADOW = '#2f2723';
const STONE = '#bdb19a', PALESTONE = '#cbc2ae', JOINT = '#93866f', WHITE = '#dcdad3', SOFFIT = '#a9a8a3';
const FRAME = '#33383a', BARS = '#63676a', GLASS = '#647a88', GREENGLASS = '#4b665c', CELADON = '#86a897', WOOD = '#6d4329', DARKWOOD = '#4c2d1d';
const CONCRETE = '#d3c9b7', CLAD = '#bcbec0', CLADJOINT = '#8d9092', RIBBED = '#a9b1aa', STEEL = '#b9bdbd', IRON = '#2a2c2e', LOUVRE = '#5f7d6c', YELLOW = '#c9a43a';
const DECKING = '#aaa69b', PAVED = '#d6cfc4', PLANTED = '#565239', TIMBER = '#8f745a', DUCT = '#cfcfc9', PLANT = '#bfb5a2', PAVER = '#8c887e';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } =>
  F.solid([[Math.min(s0, s1), y0], [Math.max(s0, s1), y0], [Math.max(s0, s1), y1], [Math.min(s0, s1), y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y0, y1, colour);
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const marks = (F: Face, at: readonly (readonly [s0: number, s1: number])[], y: number, h: number, colour: string, t = 0): RoofPart =>
  ({ type: 'scoreLines', faces: at.map(([p, q]) => [F.at3(p, t, y - h), F.at3(q, t, y - h), F.at3(q, t, y + h), F.at3(p, t, y + h)]), dir: 'courses', pitch: 50, width: h, start: y, colour, out: 0.012 });
const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch: number, width: number, colour: string): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(Math.min(s0, s1), t, y0 - width), F.at3(Math.max(s0, s1), t, y0 - width), F.at3(Math.max(s0, s1), t, y1), F.at3(Math.min(s0, s1), t, y1)]], dir: 'courses', pitch, width, colour, start: y0, out: 0.012 });
const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.03): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

interface Lights { cols?: number; rails?: readonly number[]; frame?: string; bars?: string; glass?: string; out?: number; bar?: number }
const win = (F: Face, s: number, y0: number, y1: number, w: number, { cols = 1, rails = [], frame = FRAME, bars = frame === FRAME ? BARS : frame, glass = GLASS, out = 0.05, bar: b = 0.075 }: Lights = {}): RoofPart[] => {
  const u0 = s - w / 2, front = out + 0.055;
  return [
    squareWindow(F, s, y0, w, y1 - y0, 1, 1, frame, glass, { out, bar: b }), ...(cols > 1 ? [uprights(F, range(cols - 1).map((i) => u0 + ((i + 1) * w) / cols), y0 + 0.03, y1 - 0.03, front, bars, 0.07)] : []),
    ...rails.map((v) => marks(F, [[u0 + 0.03, u0 + w - 0.03]], v, 0.07, bars, front)), marks(F, [[u0, u0 + w]], y1 - 0.1, 0.09, SHADOW, front + 0.004),
  ];
};
const small = (F: Face, s: number, y0: number, y1: number, w: number, sill: boolean): RoofPart[] => [
  ...win(F, s, y0, y1, w), ...(sill ? nearOnly([bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.17, y0, 0.1, STONE)]) : []),
  uprights(F, range(Math.floor((w + 0.2) / 0.1)).map((i) => s - w / 2 - 0.05 + i * 0.1), y1 + 0.01, y1 + 0.27, 0.05, '#7a4a3b', 0.018),
];
const UPPER = [7.01, 8.4] as const, LOWER = [4.08, 5.8] as const;
const pairs = (F: Face, s: number, gap: number, w: number): RoofPart[] => [-1, 1].flatMap((k) => [...small(F, s + (k * gap) / 2, ...UPPER, w, true), ...small(F, s + (k * gap) / 2, ...LOWER, w, false)]);

const tall = (side: Side): RoofPart[] => BAYS[side].flatMap(({ w }, i) => {
  const { F } = bay(side, i), c = F.length / 2, end = w < 3, sides = R2 - R1;
  const top = side === 'e' ? 3 : 2, mull = 0.56, tw = (w - (top - 1) * mull) / top, at = range(top).map((k) => tw / 2 + k * (tw + mull));
  const ledge = (y0: number, y1: number, out: number): RoofPart => bar(F, -0.06, w + 0.06, y0, y1, sides + out, STONE);
  return [
    ...at.flatMap((s) => win(F, s, 14.76, 17.46, tw, { rails: [15.42] })), ...nearOnly([bar(F, 0, w, 17.42, 17.74, 0.06, SHADOW)]),
    ...at.slice(1).flatMap((s) => { const m = s - tw / 2 - mull / 2; return nearOnly([bar(F, m - mull / 2, m + mull / 2, 14.72, 17.5, 0.16, side === 'n' ? SOOTY : FLAT), F.solid([[m - 0.2, 17.02], [m + 0.2, 17.02], [m + 0.27, 17.4], [m + 0.27, 17.75], [m - 0.27, 17.75], [m - 0.27, 17.4]], 0, 0.27, PALESTONE), bar(F, m - 0.15, m + 0.15, 16.9, 17.02, 0.23, STONE)]); }),
    ...(end ? [-0.76, 0.76].flatMap((d) => win(F, c + d, 10.22, 13.33, 1.12, { rails: [12.09] })) : win(F, c, 10.22, 13.33, w, { cols: w > 4 ? 4 : 3, rails: [12.09] })),
    ...nearOnly([ledge(14.55, 14.73, 0.05), ledge(10.0, 10.19, 0.05), ledge(13.37, 13.55, 0.03), ledge(13.55, 13.66, 0.09), ledge(14.68, 14.73, 0.09), ledge(10.14, 10.19, 0.09)]),
    marks(F, [[0, w]], 14.5, 0.09, SHADOW), marks(F, [[0, w]], 9.95, 0.09, SHADOW),
  ];
});
const dress = (side: Side, gaps: readonly (readonly [number, number])[] = []): RoofPart[] => {
  const belts: [Face, number, number][] = [];
  const cut = (u0: number, u1: number): [number, number][] => { const sign = Math.sign(u1 - u0); let at = u0; const out: [number, number][] = []; for (const [g0, g1] of gaps) if ((g0 - at) * sign >= -0.01 && (u1 - g1) * sign >= -0.01) { if (Math.abs(g0 - at) > 0.05) out.push([at, g0]); at = g1; } return Math.abs(u1 - at) > 0.05 ? [...out, [at, u1]] : out; };
  const parts: RoofPart[] = [];
  piers(side).forEach(([u0, u1], i, all) => {
    const P = pier(side, i), s0 = P.s(u0) - (i === 0 && side !== 'n' ? 0.08 : 0.05), s1 = P.s(u1) + (i === all.length - 1 && side !== 'e' ? 0.08 : 0.05);
    parts.push(bar(P.F, s0, s1, 17.86, 18.27, 0.06, STONE, -0.26), ...nearOnly([bar(P.F, s0 - 0.07, s1 + 0.07, 18.25, 18.38, 0.14, PALESTONE, -0.26), bar(P.F, s0 - 0.02, s1 + 0.02, 17.82, 17.9, 0.1, STONE, -0.26)]));
    parts.push(courses(P.F, s0, s1, 1.5, 3.36, 0.05, 0.445, 0.055, GROOVE)); belts.push([P.F, s0 - 0.05, s1 + 0.05]);
  });
  RECESSES[side].forEach(([u0, u1], r) => {
    const R = recess(side, r), O = lower(side, r), l = R.F.length, bays = BAYS[side].filter((b) => b.r === r), k = Math.sign(u1 - u0);
    parts.push(bar(R.F, 0, l, 17.7, 18.12, 0.1, STONE, -0.3), ...nearOnly([bar(R.F, 0, l, 18.08, 18.21, 0.17, PALESTONE, -0.3)]), bar(R.F, 0, l, 18.2, DECK + 0.1, 0.08, side === 'n' ? SOOTY : FLAT, -0.3), marks(R.F, [[0, l]], 18.03, 0.05, JOINT, 0.1));
    const edges = [u0, ...bays.flatMap((b) => [b.u - (k * b.w) / 2, b.u + (k * b.w) / 2]), u1];
    range(edges.length / 2).forEach((i) => {
      const p = R.s(edges[2 * i]!), q = R.s(edges[2 * i + 1]!), e0 = i === 0 ? 0 : 0.04, e1 = 2 * i + 2 === edges.length ? 0 : 0.04;
      parts.push(...nearOnly([bar(R.F, p - e0, q + e1, 17.23, 17.72, 0.11, STONE, -0.28), bar(R.F, p - e0, q + e1, 9.4, 9.79, 0.11, STONE, -0.28)]));
      parts.push(...nearOnly([[17.6, 17.72, 0.18], [17.46, 17.54, 0.16], [17.32, 17.39, 0.14], [9.4, 9.5, 0.14]].map(([y0, y1, out]) => bar(R.F, p - e0 * 2, q + e1 * 2, y0!, y1!, out!, STONE, -0.28))));
    });
    parts.push(bar(O.F, 0, l, 8.82, 9.41, 0.05, STONE, -0.4), ...nearOnly([bar(O.F, 0, l, 9.08, 9.41, 0.1, STONE, -0.4)]), marks(O.F, [[0, l]], 9.04, 0.05, JOINT, 0.05), marks(O.F, [[0, l]], 8.93, 0.035, JOINT, 0.05), marks(O.F, [[0, l]], 8.77, 0.08, SHADOW),
      uprights(O.F, range(Math.floor(l / 1.3)).map((i) => 0.9 + i * 1.3).filter((s) => s < l - 0.2), 9.1, 9.4, 0.1, JOINT, 0.015));
    for (const [p, q] of cut(u0, u1)) { const s0 = O.s(p), s1 = O.s(q); belts.push([O.F, s0, s1]); parts.push(courses(O.F, s0, s1, 1.5, 3.36, 0.05, 0.445, 0.055, GROOVE)); }
  });
  for (const [F, s0, s1] of belts) parts.push(bar(F, s0, s1, 3.38, 4.05, 0.08, STONE), ...nearOnly([bar(F, s0, s1, 3.38, 3.76, 0.18, STONE)]), bar(F, s0, s1, 0, 1.04, 0.08, PALESTONE), marks(F, [[s0, s1]], 3.32, 0.1, SHADOW, 0.05), marks(F, [[s0, s1]], 0.55, 0.02, JOINT, 0.08), ...nearOnly([bar(F, s0, s1, 3.7, 3.78, 0.21, STONE)]),
    uprights(F, range(Math.max(1, Math.floor((s1 - s0) / 1.4))).map((i) => s0 + Math.min(0.7, (s1 - s0) / 2) + i * 1.4), 3.4, 3.7, 0.18, JOINT, 0.015));
  return parts;
};
const eaves = (side: Side): RoofPart[] => {
  const { F } = front(side), l = F.length, m0 = side === 'n' ? 0 : 1, m1 = side === 'e' ? 0 : 1;
  const piece = (section: readonly (readonly [out: number, y: number])[], colour: string): RoofPart => ({ type: 'crystal', colour, corners: section.flatMap(([o, y]) => [F.at3(-m0 * o, o, y), F.at3(l + m1 * o, o, y)]) });
  return [piece([[-0.55, 19.2], [0.1, 19.2], [0.76, 19.72], [0.76, 19.9], [-0.55, 19.9]], SOFFIT), piece([[-0.55, 19.86], [0.84, 19.8], [0.84, CORNICE], [-0.55, CORNICE]], WHITE), ...nearOnly([piece([[0.8, 20.2], [0.9, 20.24], [0.9, CORNICE + 0.02], [0.8, CORNICE + 0.02]], WHITE)])];
};
const low = (F: Face, s: number, y0: number, y1: number, w: number, rail?: number): RoofPart[] => win(F, s, y0, y1, w, { rails: rail ? [rail] : [], glass: '#4f6468', out: 0.09 });

const west = (): RoofPart[] => {
  const [A, M, Z] = [0, 1, 2].map((i) => lower('w', i)) as [Stretch, Stretch, Stretch], F = M.F, s = M.s;
  return [
    ...dress('w', [[PORCH.b0, PORCH.b1]]), ...tall('w'), ...eaves('w'),
    ...pairs(A.F, A.s(-19.1), 1.45, 0.95), ...pairs(Z.F, Z.s(16.52), 1.45, 0.95), ...pairs(F, s(-13.86), 1.45, 0.95), ...pairs(F, s(-9.05), 1.55, 0.98), ...pairs(F, s(1.24), 1.55, 0.98), ...pairs(F, s(6.32), 1.55, 0.98), ...pairs(F, s(11.12), 1.45, 0.95),
    ...low(A.F, A.s(-19.13), 1.05, 3.05, 1.62, 2.08), ...nearOnly([-1, 1].map((k) => bar(A.F, A.s(-19.13) + k * 0.81, A.s(-19.13) + k * 1.03, 0, 3.4, 0.1, STONE))), bar(A.F, A.s(-19.13) - 1.03, A.s(-19.13) + 1.03, 3.05, 3.42, 0.1, STONE),
    bar(A.F, A.s(-20.65), A.s(-17.5), 3.45, 3.76, 0.42, STONE), ...nearOnly([bar(A.F, A.s(-20.7), A.s(-17.45), 3.66, 3.78, 0.5, PALESTONE), ...[-20.38, -17.8].flatMap((b) => [bar(A.F, A.s(b) - 0.17, A.s(b) + 0.17, 3.1, 3.46, 0.34, STONE), bar(A.F, A.s(b) - 0.13, A.s(b) + 0.13, 2.8, 3.12, 0.2, STONE)])]),
    ...low(F, s(-15.76), 1.0, 2.38, 0.55), ...low(F, s(-9.15), 1.05, 2.38, 1.9), ...low(Z.F, Z.s(16.5), 0.33, 2.4, 1.85, 1.1), ...[1.2, 6.38, 11.3].flatMap((b) => low(F, s(b), 0.33, 2.4, 1.95, 1.1)),
    bar(F, s(-14.87), s(-12.89), 0, 2.4, 0.07, '#1f2426'), squareWindow(F, s(-13.36), 0.06, 0.92, 2.28, 1, 1, FRAME, GREENGLASS, { out: 0.1, bar: 0.05 }), ...nearOnly([F.solid([[s(-13.72), 1.35], [s(-13.0), 1.35], [s(-13.1), 1.65], [s(-13.3), 2.02], [s(-13.42), 2.02], [s(-13.62), 1.65]], 0.12, 0.17, '#1d2f2a'), F.solid([[s(-13.6), 1.42], [s(-13.12), 1.42], [s(-13.36), 1.9]], 0.12, 0.18, '#7fb09a'), bar(F, s(-14.0), s(-13.94), 0.9, 1.3, 0.18, STEEL)]),
    slab(W - 1.32, -13.9, W - 1.12, PORCH.b0, 0, 0.52, '#aca89c'), pipe(on3(W - 1.0, -13.9, 0.92), on3(W - 1.0, PORCH.b0, 0.92), 0.022, STEEL), ...nearOnly([...range(6).map((i) => { const b = -13.7 + i * 1.28; return pipe(on3(W - 1.0, b, 0), on3(W - 1.0, b, 0.92), 0.018, STEEL); }), ...[-12.0, -10.9, -9.8, -8.7].map((b) => bar(F, s(b) - 0.06, s(b) + 0.06, 0.62, 0.86, 0.1, '#33352f'))]),
    ...porch(), ...board('w', -14.9, 0.6),
  ];
};
function porch(): RoofPart[] {
  const { b0, b1, out, foot, mid, top } = PORCH, a = W - out, P = wall([a, b0], [a, b1], [0, -4]), l = P.length, Nw = wall([W, b0], [a, b0], [-14, -4]), Sw = wall([a, b1], [W, b1], [-14, -4]), D = wall([-13.05, -6.4], [-13.05, -1.85], [0, -4]), d = (b: number): number => b + 6.4;
  const leaf = (s: number): RoofPart[] => [squareWindow(D, s, 0.02, 1.02, 2.28, 1, 1, '#c9cbc8', '#4a5a59', { out: 0.09, bar: 0.13 }), ...nearOnly([bar(D, s - 0.5, s + 0.5, 0.02, 0.26, 0.15, '#c9cbc8'), bar(D, s - 0.42, s + 0.42, 1.0, 1.06, 0.2, STEEL)])];
  const face = (F: Face, cols: number): RoofPart[] => {
    const w = F.length / cols, t = 0.03;
    return [
      ...[[foot, mid], [mid, top]].map(([y0, y1]) => squareWindow(F, F.length / 2, y0!, F.length, y1! - y0!, 1, 1, '#55625e', GREENGLASS, { out: t, bar: 0.07 })),
      uprights(F, range(cols - 1).map((i) => (i + 1) * w), foot, top, t + 0.06, '#8f9c97', 0.035),
      ...[[top - 0.8, top - 0.05], [mid - 0.55, mid - 0.04]].map(([y0, y1]) => bar(F, 0.04, F.length - 0.04, y0!, y1!, t + 0.075, '#86a698')), marks(F, [[0, F.length]], mid, 0.08, '#8f9c97', t + 0.08),
    ];
  };
  return [
    slab(a, b0, W + 0.1, b1, 2.6, foot, CONCRETE), prism([[a, b0], [a, b0 + 0.22], [-12.95, -6.3], [W + 0.1, -6.3], [W + 0.1, b0]], 0, 2.6, CONCRETE), prism([[a, b1 - 0.22], [a, b1], [W + 0.1, b1], [W + 0.1, -1.95], [-12.95, -1.95]], 0, 2.6, CONCRETE),
    ...nearOnly([courses(P, 0.02, l - 0.02, 2.6, 3.4, 0, 0.86, 0.02, '#a99f8d'), courses(Nw, 0, Nw.length, 1.3, 3.4, 0, 1.3, 0.02, '#a99f8d'), slab(a + 0.02, b0 + 0.25, W, b1 - 0.25, 2.57, 2.6, '#e4ddd0'), ...[-5.6, -3.9, -2.3].map((b) => slab(-13.9, b - 0.12, -13.66, b + 0.12, 2.54, 2.57, '#f4ecd8'))]),
    ...nearOnly((() => { const I = wall([a, b0 + 0.22], [-13.0, -6.4], [-14, -8]); return [...upwards(I, 0.7, 0.62, 0.15, 'UNIVERSITY OF', '#8a8172'), ...upwards(I, 1.0, 0.62, 0.15, 'TORONTO', '#8a8172')]; })()),
    slab(a, b0 + 0.05, W, b1 - 0.05, 0, 0.03, '#a5a29a'),
    bar(D, -0.05, D.length + 0.05, 0, 2.6, 0.02, '#b9bbb8', -0.3), bar(D, 0, D.length, 2.3, 2.6, 0.08, '#c9cbc8'), ...leaf(d(-4.65)), ...leaf(d(-3.6)), ...win(D, d(-5.76), 0.23, 2.32, 1.12, { frame: '#c9cbc8', glass: '#5d6f70' }), ...win(D, d(-2.45), 0.23, 2.32, 1.1, { frame: '#c9cbc8', glass: '#5d6f70' }), bar(D, 0, d(-5.2), 0, 0.25, 0.08, '#c9cbc8'), bar(D, d(-3.02), D.length, 0, 0.25, 0.08, '#c9cbc8'),
    slab(a + 0.02, b0 + 0.02, W + 0.1, b1 - 0.02, foot - 0.02, top, '#4a5855'), ...face(P, 6), ...face(Nw, 2), ...face(Sw, 2), slab(a - 0.06, b0 - 0.06, W + 0.1, b1 + 0.06, top - 0.02, top + 0.16, WHITE), bar(Nw, 0, 0.12, foot, top, 0.08, WHITE), bar(Sw, Sw.length - 0.12, Sw.length, foot, top, 0.08, WHITE), slab(a - 0.1, b0 - 0.1, W, b1 + 0.1, foot - 0.05, foot + 0.06, WHITE),
  ];
}

const south = (): RoofPart[] => {
  const { F, s } = lower('s', 0), c = ARCH;
  return [
    ...dress('s', [[c - 2.27, c + 2.27]]), ...tall('s'), ...eaves('s'),
    ...pairs(F, s(-9.25), 1.5, 1.03), ...pairs(F, s(-4.62), 1.5, 1.03), ...pairs(F, s(4.6), 1.5, 1.03), ...[-1, 0, 1].flatMap((k) => win(F, s(c - 0.08 + k * 1.02), 7.76, 8.56, 0.66)),
    ...[-9.38, -4.68].flatMap((a) => low(F, s(a), 0.3, 2.4, 1.88, 1.15)), ...[4.6, 9.25, 13.9].flatMap((a) => low(F, s(a), 0.3, 2.4, 1.88, 1.15)),
    ...arch(), ...stair(), ...glassBox(), ...board('s', 4.0, 22.2),
  ];
};
function arch(): RoofPart[] {
  const { F, s } = lower('s', 0), c = s(ARCH), y = 4.04, D = wall([ARCH - PORTAL.w, PORTAL.b], [ARCH + PORTAL.e, PORTAL.b], [ARCH, 10]), m = (D.length * PORTAL.w) / (PORTAL.w + PORTAL.e), deep = -(S - R0 - PORTAL.b) - 0.04;
  const stone = (r0: number, r1: number, q0: number, q1: number, t0: number, t1: number, colour: string): RoofPart => F.solid([[r0, q0], [r0, q1], [r1, q1], [r1, q0]].map(([r, q]): Pt => [c - r! * Math.cos(q!), y + r! * Math.sin(q!)]), t0, t1, colour);
  const n = 17, step = Math.PI / n, both = (f: (k: 1 | -1) => RoofPart[]): RoofPart[] => ([-1, 1] as const).flatMap(f);
  const sign = (k: number, u: number, w: number, y0: number, y1: number, out: number, colour: string): RoofPart => bar(F, c + k * u - w / 2, c + k * u + w / 2, y0, y1, out, colour);
  const key = (k: 1 | -1): RoofPart[] => { const u = c + k * 1.8, o = 0.17, bars = (x: number, w: number, y0: number, y1: number): RoofPart => F.solid(box(u + x, w, y0, y1), 0.1, o, PALESTONE); return [bars(0, 0.5, 3.1, 3.16), bars(-0.22, 0.06, 2.72, 3.12), bars(0.22, 0.06, 2.72, 3.12), bars(-0.17, 0.16, 2.72, 2.78), bars(0.17, 0.16, 2.72, 2.78), bars(0, 0.24, 2.96, 3.02), bars(0, 0.24, 2.84, 2.9), bars(-0.07, 0.05, 2.1, 2.84), bars(0.07, 0.05, 2.1, 2.84), bars(0, 0.36, 2.04, 2.11), bars(-0.12, 0.06, 1.92, 2.05), bars(0.12, 0.06, 1.92, 2.05), bars(0, 0.06, 1.35, 2.05)]; };
  return [
    ...nearOnly(ringStones(F, c, 4.04, y, STONE, { deep: 0.2, out: 0.18, k: 14, t0: -0.28 })), ...ringStones(F, c, 3.0, y, STONE, { deep: 0.56, out: 0.09, k: 14, t0: -0.28 }), ...nearOnly(ringStones(F, c, 2.6, y, PALESTONE, { deep: 0.22, out: 0.16, k: 14, t0: -0.28 })),
    ...nearOnly(range(n).map((i) => stone(1.6, 1.95, (i + 0.14) * step, (i + 0.86) * step, 0.05, 0.15, PALESTONE))),
    ...nearOnly(ringStones(F, c, 2.3, y, STONE, { deep: 0.27, out: -0.14, k: 14, t0: deep })), ...nearOnly(ringStones(F, c, 1.84, y, PALESTONE, { deep: 0.26, out: -0.45, k: 14, t0: deep })),
    ...both((k) => [bar(F, c + k * 0.92, c + k * 1.17, 0, y, -0.45, PALESTONE, deep), bar(F, c + k * 1.15, c + k * 1.42, 0, y, -0.14, STONE, deep), bar(F, c + k * 1.29, c + k * 2.2, 0, 3.4, 0.1, STONE, -0.28), bar(F, c + k * 1.3, c + k * 2.28, 3.42, 3.8, 0.26, STONE, -0.28), bar(F, c + k * 1.29, c + k * 2.24, 3.78, 4.06, 0.14, STONE, -0.28), bar(F, c + k * 1.34, c + k * 2.25, 3.28, 3.44, 0.16, PALESTONE, -0.28)]),
    ...nearOnly(both((k) => [...key(k), bar(F, c + k * 1.28, c + k * 2.3, 3.7, 3.82, 0.3, PALESTONE, -0.28)])), courses(F, c - 1.4, c - 1.17, 1.8, y, -0.14, 0.48, 0.018, JOINT), courses(F, c + 1.17, c + 1.4, 1.8, y, -0.14, 0.48, 0.018, JOINT), courses(F, c - 2.2, c - 1.42, 1.8, 3.2, 0.1, 0.48, 0.015, JOINT), courses(F, c + 1.42, c + 2.2, 1.8, 3.2, 0.1, 0.48, 0.015, JOINT),
    { ...D.solid(archOutline(m, 3.65, 1.86, y, 0.93, 10), -0.03, 0.1, WOOD), glass: '#54493a', bands: [{ from: D.at3(m, 0.1, 3.76), to: D.at3(m, 0.1, 4.98), width: 1.5 }] }, ...nearOnly(ringStones(D, m, 1.52, y, WOOD, { deep: 0.17, out: 0.18, k: 10, t0: 0.05 })), ...nearOnly([bar(D, m - 0.93, m - 0.76, 3.65, y, 0.18, WOOD), bar(D, m + 0.76, m + 0.93, 3.65, y, 0.18, WOOD), bar(D, m - 0.04, m + 0.04, 3.95, 4.55, 0.19, '#f6e3a8')]),
    bar(D, m - 0.95, m + 0.95, 3.2, 3.66, 0.24, STONE), ...nearOnly([bar(D, m - 0.95, m + 0.95, 3.56, 3.68, 0.3, PALESTONE), bar(D, m - 0.8, m + 0.8, 3.32, 3.48, 0.26, PALESTONE)]),
    bar(D, m - 0.95, m + 0.95, LANDING, 3.22, 0.06, DARKWOOD), ...[-1, 1].flatMap((k) => [squareWindow(D, m + k * 0.45, LANDING + 0.02, 0.86, 1.78, 1, 1, WOOD, '#5b6160', { out: 0.12, bar: 0.26 }), ...nearOnly([bar(D, m + k * 0.45 - 0.42, m + k * 0.45 + 0.42, LANDING + 0.03, LANDING + 0.4, 0.17, WOOD), bar(D, m + k * 0.1 - 0.03, m + k * 0.1 + 0.03, 2.05, 2.4, 0.2, STEEL)]), courses(D, m + k * 0.45 - 0.28, m + k * 0.45 + 0.28, 1.95, 2.85, 0.17, 0.22, 0.03, '#d8d6cd')]),
    bar(F, c - 1.8, c + 1.8, 7.34, 7.5, 0.22, STONE), ...both((k) => [bar(F, c + k * 1.62, c + k * 1.8, 6.46, 7.4, 0.16, STONE), bar(F, c + k * 1.62, c + k * 2.72, 6.46, 6.64, 0.22, STONE)]), bar(F, c - 1.4, c + 1.4, 6.57, 7.17, 0.05, STONE),
    ...nearOnly([bar(F, c - 1.0, c + 1.0, 6.65, 7.09, 0.075, '#bfae88'), bar(F, c - 1.42, c + 1.42, 7.12, 7.2, 0.09, PALESTONE), bar(F, c - 1.42, c + 1.42, 6.54, 6.62, 0.09, PALESTONE), ...both((k) => [sign(k, 1.24, 0.24, 6.62, 7.12, 0.09, PALESTONE), sign(k, 1.24, 0.1, 6.75, 6.99, 0.12, JOINT), sign(k, 2.08, 0.54, 6.02, 6.46, 0.12, STONE), sign(k, 2.08, 0.3, 5.76, 6.04, 0.12, STONE), sign(k, 2.08, 0.34, 6.12, 6.36, 0.17, PALESTONE), sign(k, 2.08, 0.16, 5.84, 6.12, 0.17, PALESTONE)])]),
    ...both((k) => [marks(F, [[c + k * 2.7 - 0.03, c + k * 2.7 + 0.03]], 4.9, 1.6, GROOVE)]),
    ...both((k) => { const [x, y0, z] = F.at3(c + k * 3.35, 0.5, 3.62), ball: CrystalPoint[] = [[0.14, -0.19], [0.225, -0.07], [0.225, 0.07], [0.14, 0.19]].flatMap(([r, d]) => range(8).map((i): CrystalPoint => [x + r! * Math.cos((i * Math.PI) / 4), y0 + d!, z + r! * Math.sin((i * Math.PI) / 4)])); return [...nearOnly([{ type: 'crystal', colour: '#f1ecdf', corners: ball }, pipe(F.at3(c + k * 3.35, 0.5, 2.98), F.at3(c + k * 3.35, 0.5, 3.45), 0.08, IRON), pipe(F.at3(c + k * 3.35, 0, 3.02), F.at3(c + k * 3.35, 0.55, 3.02), 0.05, IRON), bar(F, c + k * 3.35 - 0.08, c + k * 3.35 + 0.08, 2.86, 3.18, 0.06, IRON)])]; }),
  ];
}
function stair(): RoofPart[] {
  const { foot, tread, n, w, e, s: b1, wall: b2, toe } = STAIR, b0 = S - R0 - 0.03, L = wall([toe, b2], [e, b2], [0, 15]), at = (a: number): number => a - toe, cap = LANDING + 0.06, rail = 1.07, STONEY = '#b9b0a1';
  const spread = (text: string, a0: number, a1: number, y: number, size: number, colour: string): RoofPart[] => {
    const widths = [...text].map((ch) => (ch === ' ' ? 0.45 * size : textWidth(ch, size))), gap = (a1 - a0 - widths.reduce((p, q) => p + q, 0)) / (text.length - 1);
    let u = at(a0);
    return [...text].flatMap((ch, i) => { const here = u; u += widths[i]! + gap; return ch === ' ' ? [] : lettering(L, here, y, size, ch, colour, { bold: 0.19, t: -0.02, deep: 0.055 }); });
  };
  const slope: CrystalPoint[] = [on3(foot - 0.15, b2 - 0.17, 1.0), on3(w - 0.1, b2 - 0.17, cap + rail)], top = [...slope, on3(e - 0.05, b2 - 0.17, cap + rail), on3(e - 0.05, S, cap + rail)];
  return [
    ...range(n - 1).map((i) => slab(foot + i * tread, b0, foot + (i + 1) * tread + 0.02, b1 + 0.02, 0, RISER * (i + 1), i % 2 ? STONEY : '#b2a999')), slab(w, b0, e, b1 + 0.02, 0, LANDING, STONEY), slab(ARCH - PORTAL.w, PORTAL.b - 0.05, ARCH + PORTAL.e, b0 + 0.05, 0, LANDING, STONEY),
    ...nearOnly(range(n).map((i) => slab(foot + i * tread - 0.02, b0, foot + i * tread + 0.03, b1, RISER * (i + 1) - 0.03, RISER * (i + 1) + 0.004, '#8f8878'))),
    L.solid([[0, 0], [at(e), 0], [at(e), cap], [at(w), cap], [0, 0.03]], -(b2 - b1), 0, CONCRETE), prism([[e - 0.18, S], [e, S], [e, b2 - 0.05], [e - 0.18, b2 - 0.05]], 0, cap, CONCRETE),
    ...nearOnly([...spread('UNIVERSITY OF TORONTO', -1.93, 0.75, 0.93, 0.15, '#8b8170'), ...spread('STUDENT COMMONS', -1.93, 2.2, 0.62, 0.225, '#8b8170')]),
    { type: 'crystal', colour: '#dbd3c4', corners: [[-2.0, 0.02], [2.95, 0.02], [-2.0, 0.55], [2.95, 0.55]].flatMap(([a, o]) => [0.28, 0.43].map((v) => on3(a!, b2 + o!, v))) }, L.solid([[at(-1.9), 0], [at(e), 0], [at(e), 0.3], [at(-1.9), 0.3]], -0.05, 0.16, '#bdb3a2'),
    ...run(top, 0.028, STEEL), ...run([on3(foot - 0.1, b1 - 0.12, 0.9), on3(w - 0.1, b1 - 0.12, LANDING + 0.9), on3(w + 0.45, b1 - 0.12, LANDING + 0.9)], 0.02, STEEL), ...run([on3(foot - 0.1, S + 0.12, 0.9), on3(w - 0.1, S + 0.12, LANDING + 0.9), on3(w + 0.35, S + 0.12, LANDING + 0.9)], 0.02, STEEL),
    ...nearOnly([
      ...[[-3.6, 0.52], [w, 1]].map(([a, k]) => pipe(on3(a!, b2 - 0.17, k! * cap - 0.05), on3(a!, b2 - 0.17, k! * cap + rail), 0.012, '#8fb5a6', 4)), ...[-1.2, 0.05, 1.25].map((a) => pipe(on3(a, b2 - 0.17, cap), on3(a, b2 - 0.17, cap + rail), 0.012, '#8fb5a6', 4)), pipe(on3(e - 0.05, b2 - 0.17, cap), on3(e - 0.05, b2 - 0.17, cap + rail), 0.02, '#8fb5a6', 4), pipe(on3(e - 0.05, 21.2, cap), on3(e - 0.05, 21.2, cap + rail), 0.012, '#8fb5a6', 4),
      pipe(on3(w, b2 - 0.17, cap + 0.02), on3(e, b2 - 0.17, cap + 0.02), 0.025, '#7ea394', 4), ...[-4.3, -3.4, w].flatMap((a) => { const y = Math.max(0, Math.min(LANDING, ((a - foot) / tread) * RISER)); return [pipe(on3(a, S + 0.12, y), on3(a, S + 0.12, y + 0.92), 0.018, STEEL), pipe(on3(a, b1 - 0.12, y), on3(a, b1 - 0.12, y + 0.92), 0.018, STEEL)]; }),
    ]),
    slab(-7.4, S + 0.15, foot + 0.02, 23.4, 0, 0.03, PAVER), slab(foot, b2 - 0.02, e, 23.4, 0, 0.03, PAVER),
  ];
}
function glassBox(): RoofPart[] {
  const { a0, a1, out, foot, mid, top } = BOX, b = S + out, P = wall([a0, b], [a1, b], [10, 18]), Ws = wall([a0, S - 0.05], [a0, b], [12, 18]), Es = wall([a1, b], [a1, S - 0.05], [12, 18]), g = foot + 0.12, h = top - 0.2, w = P.length / 15, t = 0.05;
  const field = (F: Face, cols: number): RoofPart[] => [...[[g, mid], [mid, h]].map(([y0, y1]) => squareWindow(F, F.length / 2, y0!, F.length, y1! - y0!, cols, 1, '#7f958c', GREENGLASS, { out: t, bar: 0.05 })), marks(F, [[0, F.length]], mid, 0.09, '#c4cdc8', t + 0.06)];
  const pane = (i: number, k: number, y0: number, y1: number): RoofPart => bar(P, i * w + 0.03, (i + k) * w - 0.03, y0, y1, t + 0.07, CELADON);
  return [
    slab(a0 + 0.03, S - 0.1, a1 - 0.03, b - 0.03, foot + 0.02, top - 0.05, '#5c716a'), ...field(P, 1), ...field(Ws, 1), ...field(Es, 1), slab(a0 - 0.08, S - 0.12, a1 + 0.08, b + 0.1, h, top, WHITE), slab(a0 - 0.05, S - 0.12, a1 + 0.05, b + 0.06, foot, g + 0.02, WHITE), slab(a0 + 0.35, S + 0.25, a1 - 0.35, b - 0.25, top - 0.02, top + 0.03, '#4e5254'),
    ...[0, 6, 12].flatMap((i, k) => [pane(i, [5, 5, 3][k]!, mid + 0.06, mid + 0.55), pane(i, [5, 5, 3][k]!, g + 0.02, g + 0.4)]), ...[5, 11].flatMap((i) => [pane(i, 1, g + 0.02, mid - 0.05), pane(i, 1, mid + 0.06, h)]),
    ...nearOnly(range(16).map((i) => P.solid(box(Math.min(P.length - 0.02, Math.max(0.02, i * w)), 0.035, g, h), t, t + 0.2, '#a9c0b6'))), bar(Ws, 0, 0.14, foot, top, 0.12, WHITE), ...[Ws, Es].map((F) => uprights(F, [F.length / 2], g, h, t + 0.085, '#c4cdc8', 0.05)), bar(Es, Es.length - 0.14, Es.length, foot, top, 0.12, WHITE),
  ];
}

const east = (): RoofPart[] => {
  const { F, s } = lower('e', 0);
  return [
    ...dress('e'), ...tall('e'), ...eaves('e'),
    ...[16.55, 15.4, 14.25].flatMap((b) => small(F, s(b), UPPER[0], UPPER[1], 0.62, true)), ...[16.4, 14.6].flatMap((b) => small(F, s(b), LOWER[0], LOWER[1], 0.95, false)), ...win(F, s(8.4), 4.1, 8.6, 3.5, { cols: 4, rails: [5.6, 7.1] }),
    ...[17.0, 14.5, 11.0].flatMap((b) => low(F, s(b), 0.35, 2.4, 1.1, 1.15)), bar(F, s(8.6), s(7.4), 0.4, 2.0, 0.42, '#8d9291'), ...nearOnly([pipe(F.at3(s(8.0), 0.2, 2.0), F.at3(s(8.0), 0.2, 3.38), 0.05, '#8d9291'), courses(F, s(6.95), s(6.35), 1.2, 2.3, 0.03, 0.09, 0.05, '#4c5150')]),
    ...tower(), ...lane(),
  ];
};
function tower(): RoofPart[] {
  const { w, e, n, s: sEnd, neck, neckS, back, top } = TOWER, T = wall([e, sEnd], [e, n], [18, 0]), s = (b: number): number => ((sEnd - b) * T.length) / (sEnd - n), foot = 3.45, o = 0.08, rim = -0.36;
  const K = wall([neck, neckS], [e, sEnd], [19.5, 0]), B = wall([w, back], [neck, back], [17, 0]), k = (a: number): number => ((a - w) * B.length) / (neck - w), J = wall([neck, back], [neck, neckS], [20, 4]), C = wall([w, n], [w, back], [18, 0]), c = (b: number): number => b - n, Q = wall([e, n], [w, n], [18, 0]);
  const doorAt = -2.25;
  return [
    bar(T, 0, T.length, foot, top, o, CLAD, rim), bar(K, -0.05, K.length + o, 0, top, o, CLAD, rim), bar(J, 0, J.length, 0, top, 0.05, CLAD, rim), bar(B, k(17.55), B.length, 0, 7.1, 0.03, FLAT), bar(B, 0, B.length, 21.2, top, 0.05, CLAD, rim), bar(B, 0, k(17.7), DECK, 21.3, 0.05, CLAD),
    bar(C, -0.05, C.length + 0.05, WELL.low, top, 0.06, RIBBED, rim), bar(Q, 0, Q.length, 22.3, top, 0.05, CLAD, rim),
    courses(T, 0, T.length, 8.85, top, o, 5.4, 0.035, CLADJOINT), uprights(T, [1.35, 2.75, 4.0, 6.4, 8.95, 10.1, 11.9, 13.0], foot, top, o, CLADJOINT, 0.03), courses(K, 0, K.length, 3.45, top, o, 5.4, 0.035, CLADJOINT), uprights(C, range(33).map((i) => 0.2 + i * 0.4), WELL.low, top, 0.06, '#8f978f', 0.05),
    squareWindow(B, k(18.33), 7.1, 1.3, 14.1, 1, 4, '#9aa2a4', '#6f8494', { out: 0.06, bar: 0.07 }), squareWindow(C, c(-0.4), 11.0, 0.8, 11.0, 1, 4, '#3a4043', GLASS, { out: 0.1, bar: 0.07 }),
    ...win(T, s(-1.68), 5.25, 9.4, 5.05, { cols: 5, rails: [6.0, 8.7], frame: '#d9dbdb', glass: '#566a74', out: 0.12 }), squareWindow(T, s(-3.7), 15.1, 3.0, 2.8, 3, 1, '#d9dbdb', '#566a74', { out: 0.12, bar: 0.07 }), squareWindow(T, s(-3.7), 18.3, 3.0, 5.0, 3, 1, '#d9dbdb', '#566a74', { out: 0.12, bar: 0.07 }), bar(T, s(-2.2), s(-5.2), 17.9, 18.3, 0.12, '#dfe3e3'),
    bar(T, -0.05, s(1.07), 0, foot, o, CLAD), marks(T, [[0, s(1.07)]], foot, 0.035, CLADJOINT, o), uprights(T, [s(1.95)], 0, foot, o, CLADJOINT, 0.02), bar(T, s(1.07), T.length, 0, 0.48, 0.03, '#a7a9a7'), ...([[1.07, -1.4, 3], [-3.1, -8.9, 6]] as const).map(([p, q, cols]) => squareWindow(T, s((p + q) / 2), 0.48, p - q, 2.75, cols, 1, '#d4d6d5', '#4c5b60', { out: 0.03, bar: 0.07 })), bar(T, s(1.07), T.length, 2.63, 2.73, 0.1, '#d4d6d5'),
    squareWindow(T, s(doorAt), 2.15, 1.7, 1.08, 1, 1, '#d4d6d5', '#4c5b60', { out: 0.04, bar: 0.07 }), bar(T, s(-1.4), s(-3.1), 0, 2.15, 0.02, '#8a8e8d'), ...[-0.42, 0.42].map((d) => squareWindow(T, s(doorAt) + d, 0.03, 0.8, 2.08, 1, 1, '#c9cccb', '#4c5b60', { out: 0.07, bar: 0.11 })), ...nearOnly([-0.1, 0.1].map((d) => bar(T, s(doorAt) + d - 0.015, s(doorAt) + d + 0.015, 0.85, 1.35, 0.17, STEEL))),
    marks(T, [[s(1.07), T.length]], foot - 0.07, 0.12, '#6d7172', 0.0),
    ...nearOnly([...upwards(T, s(1.7), 0.75, 0.2, 'UNIVERSITY OF', '#55595b', 0.07), ...upwards(T, s(1.35), 0.75, 0.2, 'TORONTO', '#55595b', 0.07)]),
    slab(17.2, 1.6, 19.0, 3.2, TOWER.deck, TOWER.deck + 0.75, '#c8c9c6'),
  ];
}
function upwards(F: Face, s: number, y: number, size: number, text: string, colour: string, t = 0.02): RoofPart[] {
  const turned = { ...F, at3: (u: number, t: number, v: number): CrystalPoint => F.at3(s - v, t, y + u) };
  return lettering(turned, 0, 0, size, text, colour, { bold: 0.2, deep: 0.05, t });
}
const board = (side: 's' | 'w', a: number, b: number): RoofPart[] => {
  const F = side === 's' ? wall([a - 0.48, b], [a + 0.48, b], [a, b - 3]) : wall([a, b - 0.48], [a, b + 0.48], [a + 3, b]), m = F.length / 2, lines: readonly (readonly [number, number, number])[] = [[1.5, 0.36, 0.05], [1.4, 0.5, 0.04], [1.12, 0.62, 0.07], [0.98, 0.5, 0.035], [0.9, 0.56, 0.035], [0.52, 0.5, 0.06]];
  return [bar(F, 0, F.length, 0.28, 1.72, 0.04, '#1f3a63', -0.04), ...nearOnly([...[0.03, F.length - 0.03].map((s) => bar(F, s - 0.03, s + 0.03, 0, 1.78, 0.05, '#3b4147', -0.05)), ...lines.map(([y, w, h]) => bar(F, m - 0.36, m - 0.36 + w, y, y + h, 0.052, '#d9dee3', 0))])];
};
const northRange = (): Face => wall([RANGE.e, N], [RANGE.w, N], [5, -15]);
function lane(): RoofPart[] {
  const X = wall([RANGE.e, RANGE.lane], [RANGE.e, N], [10, -15]), s = (b: number): number => ((RANGE.lane - b) * X.length) / (RANGE.lane - N);
  return [
    ...[-10.7, -14.5].flatMap((b) => [bar(X, s(b) - 0.6, s(b) + 0.6, 0, 2.15, 0.05, '#33383a'), ...nearOnly([...[-0.6, 0.6].map((d) => bar(X, s(b) + d - 0.04, s(b) + d + 0.04, 0, 2.2, 0.09, '#4d5355')), bar(X, s(b) + 0.34, s(b) + 0.4, 0.95, 1.12, 0.12, STEEL)])]),
    ...nearOnly([-12.4, -17.0].map((b) => bar(X, s(b) - 0.18, s(b) + 0.18, 2.5, 2.75, 0.26, '#26282a'))), bar(X, 0, 0.26, 3.2, 22.6, 0.09, '#2c3336'),
  ];
}

const north = (): RoofPart[] => {
  const { F, s } = lower('n', 0), G = northRange(), l = G.length, g = (a: number): number => RANGE.e - a, sill = (a: number, y: number, w: number): RoofPart => nearOnly([bar(G, g(a) - w / 2 - 0.1, g(a) + w / 2 + 0.1, y - 0.18, y, 0.1, STONE)])[0]!;
  const COLS = [4.1, 8.15, 12.15, 16.25], ventAt = (a: number, w: number, y0: number, y1: number, colour = LOUVRE): RoofPart[] => [bar(G, g(a) - w / 2, g(a) + w / 2, y0, y1, 0.05, colour), courses(G, g(a) - w / 2 + 0.05, g(a) + w / 2 - 0.05, y0 + 0.1, y1, 0.05, 0.1, 0.04, SHADOW)];
  return [
    ...dress('n'), ...tall('n'), ...eaves('n'), ...pairs(F, s(-4.21), 1.94, 0.95), ...pairs(F, s(-8.95), 1.97, 0.95), ...[-3.24, -5.18, -7.96, -9.93].flatMap((a) => low(F, s(a), 1.15, 2.45, 0.92)),
    ...COLS.flatMap((a) => [...win(G, g(a), 20.55, 21.65, 2.15, { cols: 2 }), sill(a, 20.55, 2.1), ...win(G, g(a), 15.05, 17.75, 2.2, { cols: 2, rails: [15.7] }), sill(a, 15.05, 2.2), ...win(G, g(a), 10.45, 13.35, 2.2, { cols: 2, rails: [12.35] }), sill(a, 10.45, 2.2)]),
    ...win(G, g(0.75), 15.05, 17.75, 1.2, { rails: [15.7] }), sill(0.75, 15.05, 1.2), ...win(G, g(0.75), 10.45, 13.35, 1.2, { rails: [12.35] }), sill(0.75, 10.45, 1.2), bar(G, 0, l, 19.25, 19.55, 0.08, STONE), bar(G, 0, l, 8.95, 9.45, 0.06, STONE), ...nearOnly([bar(G, 0, l, 19.45, 19.56, 0.13, PALESTONE), bar(G, 0, l, 9.36, 9.46, 0.11, PALESTONE)]),
    ...[8.15, 12.15].flatMap((a) => [...win(G, g(a), 4.35, 8.55, 2.2, { cols: 2, rails: [5.75] }), sill(a, 4.35, 2.2)]), ...win(G, g(2.45), 4.15, 8.35, 3.5, { cols: 3, rails: [6.25] }), sill(2.45, 4.15, 3.4), ...win(G, g(16.25), 5.55, 8.65, 2.2, { cols: 2, rails: [6.6] }), sill(16.25, 5.55, 2.2),
    ...ventAt(5.52, 0.95, 4.15, 6.05), ...ventAt(-0.45, 0.45, 4.75, 5.95, '#6c6a63'),
    ...ventAt(12.6, 1.2, 0.5, 2.4, '#5d625f'), ...ventAt(10.05, 0.9, 0.5, 2.4, '#5d625f'), bar(G, g(17.5), g(16.5), 0, 2.15, 0.05, '#383d3f'), ...low(G, g(7.6), 0.9, 2.4, 1.4), ...low(G, g(3.2), 0.9, 2.4, 1.4),
    ...run([G.at3(g(18.0), 0.12, 3.8), G.at3(g(0.2), 0.12, 3.8), G.at3(g(0.2), 0.12, 2.35)], 0.045, YELLOW), ...nearOnly([pipe(G.at3(g(17.0), 0.1, 2.75), G.at3(g(1.0), 0.1, 2.75), 0.025, YELLOW, 4), pipe(G.at3(l - 0.12, 0.12, 0.1), G.at3(l - 0.12, 0.12, 19.2), 0.07, IRON)]),
    ...coping(),
  ];
};
function coping(): RoofPart[] {
  const { w, e, s, lane: b, rim, top } = RANGE, o = 0.09, y0 = top - 0.12, y1 = top + 0.1;
  return [slab(w - o, N - o, e + o, N + rim + 0.03, y0, y1, WHITE), slab(e - rim - 0.03, N + rim, e + o, b + 0.02, y0, y1, WHITE), slab(w - o, N + rim, w + rim + 0.03, s + o, y0, y1, WHITE), slab(w + rim, s - rim - 0.03, TOWER.w + 0.1, s + o, y0, y1, WHITE)];
}

const well = (): RoofPart[] => {
  const { w, s: bs, step, high, low: floor } = WELL, X = wall([step, bs], [w, bs], [5, 10]), Y = wall([step, bs], [step, RANGE.s], [0, 0]), V = wall([w, bs], [w, HEAD.s], [-5, 0]), Z = wall([TOWER.w, bs], [step, bs], [10, 10]), G = wall([HEAD.e, RANGE.s], [TOWER.w, RANGE.s], [8, -15]), g = (a: number): number => a - HEAD.e, x = (a: number): number => step - a, z = (a: number): number => TOWER.w - a;
  const pair = (F: Face, s: number, w1: number, y0: number, y1: number): RoofPart[] => [...win(F, s, y0, y1, w1, { cols: 2, rails: [y0 + (y1 - y0) * 0.62] }), ...nearOnly([bar(F, s - w1 / 2 - 0.1, s + w1 / 2 + 0.1, y0 - 0.18, y0, 0.1, STONE)])];
  return [
    ...[1.8, 5.2].flatMap((a) => pair(X, x(a), 2.2, 14.9, 17.5)), ...[8.9, 12.0, 15.0].flatMap((a) => [...pair(Z, z(a), 2.1, 14.9, 17.5), ...pair(Z, z(a), 2.1, 10.7, 13.3)]), ...[2.0, -2.4].flatMap((b) => pair(V, bs - b, 2.2, 14.9, 17.5)),
    ...[3.9, 7.4, 10.9, 14.4].flatMap((a) => [...win(G, g(a), 20.55, 21.6, 1.9, { cols: 2 }), ...pair(G, g(a), 1.9, 15.05, 17.75)]), ...[9.2, 11.7, 14.4].flatMap((a) => pair(G, g(a), 1.8, 10.6, 13.3)), bar(G, 0, G.length, 19.25, 19.5, 0.08, STONE),
    slab(w - 0.3, HEAD.s, w + 0.08, bs + 0.3, DECK - 0.05, DECK + 0.45, WHITE), slab(w + 0.05, bs - 0.08, TOWER.w, bs + 0.3, DECK - 0.05, DECK + 0.45, WHITE),
    slab(w, RANGE.s, step, bs, high, high + 0.04, '#c6c4bc'), slab(step - 0.25, RANGE.s, step + 0.04, bs, high, high + 0.25, WHITE), ...run([on3(step - 0.1, RANGE.s, high + 1.1), on3(step - 0.1, bs, high + 1.1)], 0.03, STEEL, 4), ...nearOnly(range(9).map((i) => pipe(on3(step - 0.1, RANGE.s + 0.4 + i * 1.77, high), on3(step - 0.1, RANGE.s + 0.4 + i * 1.77, high + 1.1), 0.02, STEEL, 4))), ...win(Y, 7.5, 10.1, 12.9, 11.5, { cols: 8, rails: [12.2] }),
    slab(step, RANGE.s, TOWER.w, bs, floor, floor + 0.04, PAVED), slab(step + 0.2, RANGE.s + 0.1, TOWER.w - 0.2, RANGE.s + 1.9, floor + 0.04, floor + 0.45, TIMBER), ...nearOnly([slab(step + 0.5, RANGE.s + 0.35, TOWER.w - 0.5, RANGE.s + 0.95, floor + 0.45, floor + 0.75, PLANTED), ...[[9.2, -5.6], [12.0, -6.4], [14.4, -4.4], [9.4, -1.6], [12.6, -1.2], [14.6, 1.4], [10.4, 1.8]].flatMap(([a, b]) => [slab(a! - 0.4, b! - 0.4, a! + 0.4, b! + 0.4, floor + 0.7, floor + 0.75, '#c9c4b8'), pipe(on3(a!, b!, floor), on3(a!, b!, floor + 0.7), 0.05, IRON), ...[-0.75, 0.75].map((d) => slab(a! + d - 0.22, b! - 0.22, a! + d + 0.22, b! + 0.22, floor + 0.04, floor + 0.46, '#8f5a4a'))])]),
    prism([[11.0, -4.6], [13.2, -5.0], [13.9, -3.0], [12.2, -1.8], [10.5, -2.8]], floor + 2.5, floor + 2.6, '#dcd6c6'), pipe(on3(12.2, -3.5, floor), on3(12.2, -3.5, floor + 2.5), 0.05, STEEL),
  ];
};

const roofs = (): RoofPart[] => {
  const trays = (b: number): RoofPart[] => [slab(-11.8, b - 0.5, -4.25, b + 0.5, DECK + 0.25, DECK + 0.62, '#e2e0d9'), slab(-11.7, b - 0.41, -4.35, b + 0.41, DECK + 0.6, DECK + 0.72, PLANTED), ...nearOnly([-9.28, -6.77].map((a) => slab(a - 0.05, b - 0.5, a + 0.05, b + 0.5, DECK + 0.6, DECK + 0.76, '#e2e0d9')))];
  const solar = (b: number): RoofPart[] => [{ type: 'solarPanels', from: ab(6.9, b), to: ab(16.4, b), facing: 's', depth: 1.65, low: DECK + 0.35, high: DECK + 1.15, y: 0 }, ...nearOnly(range(11).slice(1).map((i) => pipe(on3(6.9 + i * 0.864, b, DECK + 0.38), on3(6.9 + i * 0.864, b - 1.65, DECK + 1.18), 0.02, '#cfd4d6', 4)))];
  const fans = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, cols: number, rows: number): RoofPart[] => [slab(a0, b0, a1, b1, y0, y1, '#d3d4d0'), ...nearOnly(range(cols * rows).map((i) => { const a = a0 + ((i % cols) + 0.5) * ((a1 - a0) / cols), b = b0 + (Math.floor(i / cols) + 0.5) * ((b1 - b0) / rows); return pipe(on3(a, b, y1 - 0.01), on3(a, b, y1 + 0.06), Math.min((a1 - a0) / cols, (b1 - b0) / rows) * 0.4, '#4c5254', 10); }))];
  const d = RANGE.deck;
  return [
    slab(-3.0, -10.6, HEAD.w, 9.0, DECK, DECK + 0.05, PAVED), slab(-11.9, -2.7, -3.0, 3.6, DECK, DECK + 0.05, PAVED), ...[-10.9, -8.7, -6.45, -4.2, -1.95].map((b) => b).flatMap(trays), ...[4.95, 7.27, 9.5, 11.8, 14.1, 16.5].flatMap(trays), ...[17.9, 14.3, 10.7, 7.1].flatMap(solar),
    slab(HEAD.w - 0.08, HEAD.n, HEAD.e + 0.08, HEAD.s + 0.08, HEAD.top - 0.2, HEAD.top + 0.12, WHITE), slab(-1.0, -9.6, 0.6, -7.9, HEAD.top, HEAD.top + 0.45, '#e4e3dd'), bar(wall([HEAD.w, HEAD.n], [HEAD.w, HEAD.s], [0, -8]), 0.6, 1.6, DECK, DECK + 2.1, 0.05, '#4a4f50'),
    ...headClad(),
    ...fans(0.3, 10.0, 2.8, 13.8, DECK + 0.3, DECK + 2.0, 2, 3), ...run([on3(2.8, 11.4, DECK + 0.9), on3(4.6, 11.4, DECK + 0.9), on3(5.2, 10.6, DECK + 0.9), on3(5.2, 7.6, DECK + 0.9)], 0.22, DUCT, 8), slab(4.2, 6.5, 6.4, 9.8, DECK, DECK + 1.3, '#a9aaa4'), slab(2.9, 14.3, 4.8, 16.7, DECK, DECK + 1.1, '#b8b7b0'), slab(1.2, 6.8, 3.4, 9.0, DECK, DECK + 0.9, '#c4c3bb'),
    slab(-12.2, -21.8, -1.9, -17.0, DECK, 21.95, '#c4c4bb'), slab(-12.3, -21.9, -1.8, -16.9, 21.9, 22.05, '#aba99c'), ...nearOnly(range(9).map((i) => slab(-12.2, -21.6 + i * 0.52, -1.9, -21.48 + i * 0.52, 22.04, 22.12, '#c2c0b4'))), uprights(wall([-12.2, -17.0], [-1.9, -17.0], [-7, -19]), range(28).map((i) => 0.2 + i * 0.36), DECK, 21.9, 0.02, '#a5a69c', 0.06),
    ...[-10.4, -6.6].map((a) => pipe(on3(a, -14.0, DECK), on3(a, -14.0, DECK + 0.5), 0.6, '#d5d5cf', 8)), slab(-0.95, -21.4, -0.8, -21.2, DECK, 21.0, IRON), ...nearOnly(range(4).map((i) => pipe(on3(-1.9 + i * 0.26, -16.5, DECK + 0.5), on3(-1.6 + i * 0.26, -11.3, DECK + 0.5), 0.09, IRON))),
    slab(11.4, -19.2, 16.3, -15.0, d, 26.1, PLANT), slab(11.3, -19.3, 16.4, -14.9, 26.0, 26.2, '#d3cab8'), slab(4.1, -19.0, 11.4, -15.1, d, 25.0, '#a9a69c'), ...nearOnly(range(9).map((i) => slab(11.55 + i * 0.55, -19.3, 11.65 + i * 0.55, -14.9, 26.18, 26.27, '#b7ae9b'))), uprights(wall([16.3, -19.2], [11.4, -19.2], [13, -17]), range(9).map((i) => 0.25 + i * 0.52), d, 26.0, 0.04, '#988f7e', 0.05), uprights(wall([11.4, -15.0], [16.3, -15.0], [13, -17]), range(9).map((i) => 0.25 + i * 0.52), d, 26.0, 0.04, '#988f7e', 0.05),
    ...run([on3(10.6, -20.4, d + 0.3), on3(10.6, -20.3, 25.2), on3(10.6, -19.2, 25.9), on3(10.6, -17.6, 25.9), on3(9.4, -16.7, 25.9), on3(6.3, -16.7, 25.9), on3(5.2, -15.8, 25.9), on3(5.2, -12.4, 25.5), on3(5.2, -10.9, 24.4), on3(5.2, -10.5, 23.2), on3(5.2, -10.5, WELL.high)], 0.72, DUCT, 8), ...run([on3(4.2, -17.0, d + 1.3), on3(2.8, -16.8, d + 1.3), on3(2.1, -15.6, d + 1.3), on3(2.1, -13.9, d + 1.3), on3(2.9, -12.7, d + 1.3), on3(5.0, -12.5, d + 1.5)], 0.52, '#bcbdb7', 8),
    ...[[6.0, -18.0], [8.0, -18.0]].map(([a, b]) => pipe(on3(a!, b!, 25.0), on3(a!, b!, 25.9), 0.28, '#d9dad5', 6)),
    ...fans(17.2, -19.0, 19.7, -15.9, d + 0.3, d + 2.2, 2, 3), ...nearOnly([...[-21.4, -20.7, -20.0].map((b) => slab(0.2, b - 0.04, 19.4, b + 0.04, d + 0.4, d + 0.48, '#a8a69c')), ...range(17).map((i) => slab(0.2 + i * 1.2, -21.4, 0.28 + i * 1.2, i < 4 ? -15.6 : -20.0, d + 0.4, d + 0.48, '#a8a69c')), pipe(on3(9.5, -13.2, d), on3(9.5, -13.2, d + 1.8), 0.25, '#8f938f', 8), pipe(on3(13.0, -13.2, d), on3(13.0, -13.2, d + 1.5), 0.2, '#8f938f', 8)]),
  ];
  function headClad(): RoofPart[] {
    const { w, e, n, s: b1, top } = HEAD, c = '#b7b5ae';
    return [bar(wall([w, n], [w, b1], [0, -8]), 0, b1 - n, DECK, top, 0.04, c), bar(wall([w, b1], [e, b1], [0, -8]), 0, e - w, DECK - 5.3, top, 0.04, c), bar(wall([e, b1], [e, n], [0, -8]), 0, b1 - n, WELL.high, top, 0.04, c)];
  }
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w12872719',
  name: 'Student Commons',
  style: 'blank', wall: BRICK, roof: DECKING, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { sides: ['n'], parts: on([-10, 0], [-4.3, N + R0 + 0.1], [-8.9, N + R0 + 0.1]), colour: SOOTY, minLength: 0.1 },
    { parts: on([10, -16], [10, N + 0.2], [RANGE.e - 0.2, -15], [17.5, -10.4], [RANGE.w + 0.2, -15], [10, RANGE.s - 0.2]), colour: RANGEBRICK, minLength: 0.1 },
    { parts: on([18, 0]), colour: CLAD, minLength: 0.1 },
    { parts: on([0, 21], ...range(STAIR.n - 1).map((i): AB => [STAIR.foot + (i + 0.8) * STAIR.tread, 21])), colour: CONCRETE, minLength: 0.1 },
  ],
  doors: [
    { wall: ab(ARCH, PORTAL.b), width: 1.8, height: 2.9, shape: 'rect' }, { wall: ab(W + R1, -4.1), width: 1.8, height: 2.1, shape: 'rect' },
    { wall: ab(W + R1, -13.9), width: 1.6, height: 2.1, shape: 'rect' }, { wall: ab(TOWER.e, -2.25), width: 1.6, height: 2.0, shape: 'rect' },
  ],
  roofParts: [...west(), ...south(), ...east(), ...north(), ...well(), ...roofs()],
} satisfies BuildingProfile;
