import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { wallFrame } from './kit/wall-frame.ts';


const STONE = '#cdbfa8';
const JOINT = '#a99b84';
const BEIGE = '#c2a98b';
const LID = '#4a3f36';
const RIB = '#3a312a';
const LID_TOP = '#969b96';
const PIER = '#6d675e';
const FRAME = '#3c4142';
const GLASS = '#50616a';
const SHOP = '#26312f';

const GRID = 16.2, at = rotatedPlan(GRID);
const X = (a: number, y: number, b: number): CrystalPoint => {
  const c = Math.cos((GRID * Math.PI) / 180), s = Math.sin((GRID * Math.PI) / 180);
  return [a * c + b * s, y, b * c - a * s];
};
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (a0: number, a1: number, b0: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y, height, colour });
const MUSEUM = at(12, 2), BOXED = at(-2, 3);

const FOOT = 2.4, TOP = 12.2, WEST = -18.8;
const rise = (y: number): number => (y - FOOT) / (TOP - FOOT);
type Face = (u: number, y: number, out: number) => CrystalPoint;
const north: Face = (a, y, out) => X(a, y, -7.4 + (23.2 - a) * 0.0571 + 0.8 * (1 - rise(y)) - out);
const east: Face = (b, y, out) => X(22.3 + 0.9 * rise(y) + out, y, b);
const northCorner = (y: number): number => 22.3 + 0.9 * rise(y);
const eastCorner = (y: number): number => -7.4 + (23.2 - northCorner(y)) * 0.0571 + 0.8 * (1 - rise(y));
const southEnd = (y: number): number => 7.0 + 0.4 * rise(y);
const CROSS_E = -2.2, CROSS_W = -22.1, CROSS_TOP = 9.9, APEX = 7.4, DIAGONAL = -14.2;
const cross: Face = (a, y, out) => X(a, y, -5.95 - (CROSS_E - a) * 0.103 - 0.6 * (1 - y / CROSS_TOP) - out);

const plate = (F: Face, ring: [number, number][], back: number, out: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [-back, out].flatMap((t) => ring.map(([u, y]) => F(u, y, t))) });
const rect = (F: Face, u0: number, u1: number, y0: number, y1: number, out: number, colour: string, back = 0.1): RoofPart =>
  plate(F, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], back, out, colour);
const COURSE = 0.7, TILE = 1.37, LINE = 0.022;
const hline = (F: Face, u0: number, u1: number, y: number): RoofPart => rect(F, u0, u1, y - LINE, y + LINE, 0.012, JOINT, 0.05);
const vline = (F: Face, u0: number, y0: number, u1: number, y1: number): RoofPart =>
  plate(F, [[u0 - LINE, y0], [u0 + LINE, y0], [u1 + LINE, y1], [u1 - LINE, y1]], 0.05, 0.012, JOINT);

const stone: RoofPart[] = [
  plate(north, [[northCorner(FOOT), FOOT], [WEST, FOOT], [WEST, TOP], [northCorner(TOP), TOP]], 1.2, 0, STONE),
  plate(east, [[eastCorner(FOOT), FOOT], [southEnd(FOOT), FOOT], [southEnd(TOP), TOP], [eastCorner(TOP), TOP]], 0.9, 0, STONE),
  rect(north, 2.0, CROSS_E, 0, FOOT, 0, STONE, 1.1),
  plate(cross, [[CROSS_E, APEX], [CROSS_E, CROSS_TOP], [CROSS_W, CROSS_TOP], [CROSS_W, 0], [DIAGONAL, 0]], 0.8, 0, STONE),
  plate(cross, [[CROSS_E, APEX - 0.22], [CROSS_E, APEX], [DIAGONAL, 0], [DIAGONAL + 0.36, 0]], 0.85, 0.03, '#8b8373'),
  ...nearOnly([
    ...range(13).map((i) => FOOT + (i + 1) * COURSE).map((y) => hline(north, northCorner(y), WEST, y)),
    ...range(13).map((i) => FOOT + (i + 1) * COURSE).map((y) => hline(east, eastCorner(y), southEnd(y), y)),
    ...range(Math.floor((22.3 - WEST) / TILE)).map((i) => 22.3 - (i + 1) * TILE).map((a) => vline(north, a, a < 2 && a > CROSS_E ? 0.05 : FOOT, a, TOP)),
    ...range(10).map((i) => eastCorner(FOOT) + (i + 1) * TILE).filter((b) => b < 7).map((b) => vline(east, b, FOOT, b, TOP)),
    ...range(13).map((i) => 0.1 + (i + 1) * COURSE).map((y) => hline(cross, y > APEX ? CROSS_E : CROSS_E - ((APEX - y) / APEX) * (CROSS_E - DIAGONAL), CROSS_W, y)),
    ...range(14).map((i) => CROSS_E - (i + 1) * TILE).map((a) => vline(cross, a, a > DIAGONAL ? APEX - ((CROSS_E - a) / (CROSS_E - DIAGONAL)) * APEX : 0.05, a, CROSS_TOP)),
  ]),
];

const glazing = (F: Face, u0: number, u1: number, y0: number, y1: number, n: number, t: number, glass: string): RoofPart => {
  const w = (u1 - u0) / n;
  return {
    type: 'crystal', colour: FRAME, glass,
    corners: [t - 0.1, t].flatMap((o) => [F(u0, y0, o), F(u1, y0, o), F(u1, y1, o), F(u0, y1, o)]),
    bands: range(n).map((i) => ({ from: F(u0 + (i + 0.5) * w, y0 + 0.06, t), to: F(u0 + (i + 0.5) * w, y1 - 0.04, t), width: Math.abs(w) - 0.08 })),
  };
};
const northShop: Face = (a, y, out) => X(a, y, -7.4 + (23.2 - a) * 0.0571 + 1.15 - out);
const eastShop: Face = (b, y, out) => X(21.95 + out, y, b);
const entry: RoofPart = {
  type: 'crystal', colour: FRAME, glass: GLASS,
  corners: [-0.6, -0.45].flatMap((t) => ([[CROSS_E, 0], [CROSS_E, APEX + 0.1], [DIAGONAL - 0.2, 0]] as [number, number][]).map(([a, y]) => cross(a, y, t))),
  bands: range(8).flatMap((i) => {
    const a = -4.05 - i * 1.45;
    return ([[0.08, 2.35], [2.43, 4.75], [4.83, 7.2]] as [number, number][]).filter(([y]) => y < APEX * (1 - (CROSS_E - a - 0.7) / 12))
      .map(([y0, y1]) => ({ from: cross(a, y0, -0.45), to: cross(a, y1, -0.45), width: 1.37 }));
  }),
};
const POSTERS = ['#9cc3b4', '#d8d2c0', '#6f9f93', '#c9b27a'];
const ground: RoofPart[] = [
  glazing(northShop, 21.9, 2.1, 0.05, FOOT, 11, 0, SHOP), glazing(eastShop, -6.1, 2.4, 0.05, FOOT, 5, 0, SHOP),
  ...nearOnly(range(11).flatMap((i) => [0.55, 1.5].map((y, k) => rect(northShop, 20.6 - i * 1.8 - k * 0.35, 20.0 - i * 1.8 - k * 0.35, y, y + 0.36, 0.07, POSTERS[(i + k) % 4]!)))),
  ...nearOnly(range(5).map((i) => rect(eastShop, -5.5 + i * 1.7, -4.9 + i * 1.7, 0.9, 1.45, 0.07, POSTERS[i % 4]!))),
  box(21.65, 21.8, 4.2, 5.3, 0, 2.15, '#b79f7c'), box(21.65, 22.1, 2.5, 3.9, 0, FOOT, BEIGE), box(21.65, 22.1, 5.6, 7.1, 0, FOOT, BEIGE),
  entry,
  plate(cross, [[-2.95, 0], [-1.75, 0], [CROSS_E, APEX]], 0.6, 0.06, PIER),
  glazing(cross, -3.0, -4.0, 0.05, 2.25, 1, -0.35, '#2c3234'),
  glazing(cross, -16.5, -18.6, 0.05, 2.2, 2, 0.02, GLASS), rect(cross, -18.75, -19.8, 0.02, 2.2, 0.05, '#a87a5c'),
];

const banner = (F: Face, u0: number, u1: number, colour: string, boot: string, line: string): RoofPart[] => {
  const w = u1 - u0, p = (pts: [number, number][]): [number, number][] => pts.map(([s, t]) => [u0 + s * w, 3.6 + t * 6.9]);
  const shape = (pts: [number, number][], c: string) => plate(F, p(pts), 0, 0.17, c);
  return [
    rect(F, u0, u1, 3.6, 10.5, 0.12, colour),
    shape([[0.5, 0.9], [0.8, 0.88], [0.76, 0.45], [0.52, 0.45]], boot), shape([[0.52, 0.45], [0.76, 0.45], [0.8, 0.32], [0.46, 0.3]], boot),
    shape([[0.46, 0.32], [0.62, 0.34], [0.36, 0.2], [0.14, 0.19], [0.16, 0.24]], boot), shape([[0.66, 0.34], [0.8, 0.33], [0.77, 0.19], [0.73, 0.19]], boot),
    shape([[0.12, 0.08], [0.88, 0.08], [0.88, 0.11], [0.12, 0.11]], line),
  ];
};
const banners = [...banner(north, 7.4, 1.2, '#4d3a5c', '#d98fae', '#e8e0d0'), ...banner(east, 2.5, -2.6, '#36353a', '#d9cda0', '#d9cda0')];

const L = { a0: -22.1, a1: 24.2, b0: -8.6, b1: 8.0, edge: 13.05, top: 13.45 };
type Plan = readonly [a: number, b: number];
const underside = (in0: Plan, in1: Plan, out0: Plan, out1: Plan, n: number): RoofPart[] => {
  const mix = (p: Plan, q: Plan, k: number): Plan => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return range(n).map((i) => {
    const [i0, i1, o0, o1] = [mix(in0, in1, i / n), mix(in0, in1, (i + 1) / n), mix(out0, out1, i / n), mix(out0, out1, (i + 1) / n)];
    const foot: Plan = [Math.min(18, Math.max(-16, i0[0])), Math.min(5, Math.max(0, i0[1]))];
    return {
      type: 'crystal', colour: i % 2 ? RIB : LID,
      corners: [X(i0[0], TOP, i0[1]), X(i1[0], TOP, i1[1]), X(o0[0], L.edge, o0[1]), X(o1[0], L.edge, o1[1]), X(o0[0], L.edge + 0.1, o0[1]), X(o1[0], L.edge + 0.1, o1[1]), X(foot[0], 10.9, foot[1])],
    };
  });
};
const NE: Plan = [23.2, -7.4], NW: Plan = [-20.5, -4.9], SE: Plan = [23.2, 7.2], SW: Plan = [-20.5, 7.2];
const lid: RoofPart[] = [
  {
    type: 'crystal', colour: LID,
    corners: [...[L.edge, L.top].flatMap((y) => [X(L.a0, y, L.b0), X(L.a1, y, L.b0), X(L.a1, y, L.b1), X(L.a0, y, L.b1)]), X(0, 11, 2)],
  },
  box(L.a0 + 0.5, L.a1 - 1, L.b0 + 1, L.b1 - 0.5, L.top - 0.06, 0.12, LID_TOP),
  ...nearOnly([
    ...underside(NE, NW, [L.a1, L.b0], [L.a0, L.b0], 64), ...underside(SE, NE, [L.a1, L.b1], [L.a1, L.b0], 22),
    ...underside(SW, SE, [L.a0, L.b1], [L.a1, L.b1], 8), ...underside(NW, SW, [L.a0, L.b0], [L.a0, L.b1], 6),
  ]),
];

const oval = (grow: number): LocalXZ[] => range(20).map((i) => at(9.2 + (3 + grow) * Math.cos((i * Math.PI) / 10), -0.3 + (4.9 + grow) * Math.sin((i * Math.PI) / 10)));
const roof: RoofPart[] = [
  { type: 'wallCladding', parts: [BOXED], minLength: 1, from: 13.4, depth: 0.06, colour: '#c9ccc9' },
  { type: 'wallRibs', parts: [BOXED], minLength: 1, width: 0.1, depth: 0.14, spacing: 0.9, from: 13.5, colour: '#b4b8b5' },
  { type: 'cornice', parts: [BOXED], height: 0.2, overhang: 0.2, colour: '#aeb3b0' },
  { type: 'block', outline: oval(0), y: 13.5, height: 2.0, colour: '#8fa39a' }, { type: 'block', outline: oval(-0.35), y: 13.6, height: 1.95, colour: '#565b5a' },
  ...[-2.2, 0.1, 2.4].map((b) => box(7.6, 10.8, b - 0.9, b + 0.9, 15.5, 0.7, '#b9bdbb')),
];

const SOUTH = wallFrame(at(-7.6, 7.2), at(21.7, 7.2), MUSEUM), BACK = wallFrame(at(-21.4, 9), at(-7.6, 9), BOXED);
const NAME = wallFrame(at(2, -5.32), at(CROSS_E, -5.08), MUSEUM);
const south: RoofPart[] = [
  SOUTH.slab(13.6, 29.5, -0.1, 0.08, 11.5, 1.5, '#343a38'), SOUTH.slab(0, 13.6, -0.1, 0.08, 12.3, 0.8, '#343a38'),
  {
    type: 'crystal', colour: '#59666a', glass: '#4f6f7c',
    corners: [0.6, 11.4].flatMap((y) => [SOUTH.at3(0.1, -0.05, y), SOUTH.at3(6.8, -0.05, y), SOUTH.at3(6.8, 0.7, y), SOUTH.at3(0.1, 0.7, y)]),
    bands: range(5).flatMap((r) => range(5).map((c) => ({ from: SOUTH.at3(0.8 + c * 1.33, 0.7, 0.7 + r * 2.14), to: SOUTH.at3(0.8 + c * 1.33, 0.7, 2.76 + r * 2.14), width: 1.25 }))),
  },
  ...range(5).map((i) => BACK.window(3.2 + i * 1.7, 7.6, 1.2, 0.7, FRAME, GLASS)), ...range(4).map((i) => BACK.window(5.6 + i * 1.5, 1.4, 0.9, 1.1, FRAME, GLASS)),
  BACK.slab(2.4, 3.5, -0.05, 0.08, 0, 2.2, '#6a6258'),
  ...nearOnly(['THE', 'BATA', 'SHOE', 'MUSEUM'].flatMap((t, i) => lettering(SOUTH, 28.7 - textWidth(t, 0.78), 10.5 - i * 1.05, 0.78, t, '#37322d', { deep: 0.14, bold: 0.17 }))),
];

export default {
  osm: 'w22372216',
  name: 'Bata Shoe Museum',
  style: 'blank', wall: BEIGE, roof: LID_TOP, trim: FRAME, glass: GLASS,
  surface: 'panel', mortar: '#9c8468',
  wallColours: [{ parts: [MUSEUM, at(-15, -5.5)], sides: ['w'], colour: STONE }],
  roofParts: [
    ...stone, ...ground, ...banners, ...lid, ...roof, ...south,
    ...nearOnly(['THE', 'BATA', 'SHOE', 'MUSEUM'].flatMap((t, i) => lettering(NAME, 1.7, 1.85 - i * 0.34, 0.25, t, '#3d3831', { deep: 0.08, bold: 0.17 }))),
  ],
} satisfies BuildingProfile;
