import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';


const A: [number, number] = [3.6, 5.79];
const U: [number, number] = [0.9567, -0.2909];
const N: [number, number] = [0.2909, 0.9567];
const r2 = (n: number) => +n.toFixed(2);
const at = (s: number, t: number): LocalXZ => [r2(A[0] + s * U[0] + t * N[0]), r2(A[1] + s * U[1] + t * N[1])];
const rect = (s0: number, s1: number, t0: number, t1: number): LocalXZ[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];

const C: [number, number] = [11.5, 1.5];
const polar = (r: number, a: number, c: [number, number] = C): LocalXZ => [r2(c[0] + r * Math.cos(a)), r2(c[1] + r * Math.sin(a))];
const ring = (r: number, sides = 24): LocalXZ[] => Array.from({ length: sides }, (_, i) => polar(r, (2 * Math.PI * i) / sides));

const HARBORD: LocalXZ = at(-5.75, 0);
const BOX_S: LocalXZ = at(-13.5, 0);
const BOX_W: LocalXZ = [-12.1, 7.4];
const TERRACE: LocalXZ = at(-11.5, -3);
const RECESS: LocalXZ = [6, 1.6];
const RECESS_E: LocalXZ = [3.7, 4];
const STAIR: LocalXZ = [15.4, -2.6];
const DRUM: LocalXZ[] = [[14.3, 2.8], [13.2, 4], [11.6, 4.7], [10.3, 4.4], [9, 2.6], [14.2, 0.9]];
const THIRD: LocalXZ = [0, 0.5];
const REAR: LocalXZ = [-1.8, -6];
const HURON: LocalXZ = [12.3, -6.8];
const WEST: LocalXZ = [-14.1, 1.2];
const FRONT: LocalXZ = at(-5, -3);
const BACK: LocalXZ = [-1, -3];
const BOX: LocalXZ = at(-13.5, -3);

const STONE = '#e2dccd';
const STUCCO = '#d5c3a2';
const DRUM_C = '#e3d6bc';
const COPPER = '#6e5545';
const STEEL = '#5e6b77';
const DARK = '#353a3e';
const GLASS = '#7d919b';
const MULLION = '#c3c7c6';
const RAIL = '#a9b8bb';

type Win = { width: number; height: number; spacing: number; margin?: number; firstSill: number; floorHeight: number; rows?: number };
const rule = (walls: LocalXZ[], w: Win, add = false): FacadeRule => ({
  walls, window: { shape: 'rect', width: w.width, height: w.height, spacing: w.spacing, margin: w.margin ?? 1 },
  firstSill: w.firstSill, floorHeight: w.floorHeight, ...(w.rows ? { rows: w.rows } : {}), ...(add ? { add } : {}),
});
const clad = (walls: LocalXZ[], from: number, colour: string, w?: Win): RoofPart => ({
  type: 'wallCladding', walls, from, depth: 0.06, colour,
  ...(w ? { windows: { width: w.width, height: w.height, spacing: w.spacing, margin: w.margin ?? 1, firstSill: w.firstSill, floorHeight: w.floorHeight } } : {}),
});

const GROUND: Win = { width: 1.9, height: 1.9, spacing: 3.0, margin: 1.6, firstSill: 1.1, floorHeight: 20, rows: 1 };
const UPPER: Win = { width: 1.1, height: 2.3, spacing: 1.36, margin: 1.7, firstSill: 5.0, floorHeight: 20, rows: 1 };
const GRILLE: Win = { width: 2.6, height: 2.4, spacing: 20, margin: 0.6, firstSill: 0.9, floorHeight: 20, rows: 1 };
const TERRACE_W: Win = { width: 1.45, height: 2.4, spacing: 1.7, margin: 0.5, firstSill: 5.0, floorHeight: 20, rows: 1 };
const THIRD_W: Win = { width: 1.4, height: 1.9, spacing: 2.0, margin: 2.5, firstSill: 9.3, floorHeight: 20, rows: 1 };
const STAIR_W: Win = { width: 2.4, height: 7.2, spacing: 20, margin: 0.3, firstSill: 0.4, floorHeight: 20, rows: 1 };
const HURON_W: Win = { width: 1.4, height: 1.8, spacing: 2.4, margin: 1, firstSill: 1.0, floorHeight: 4.2, rows: 3 };
const REAR_W: Win = { width: 1.4, height: 1.6, spacing: 4.2, margin: 2, firstSill: 1.0, floorHeight: 4.0, rows: 3 };
const WEST_W: Win = { width: 1.4, height: 1.8, spacing: 2.5, margin: 1, firstSill: 5.0, floorHeight: 4.2, rows: 2 };

const FACETS: [LocalXZ, LocalXZ][] = [[[13.9, -0.5], [14.5, 2.3]], [[14.5, 2.3], [14.1, 3.3]], [[14.1, 3.3], [12.4, 4.7]],
  [[12.4, 4.7], [10.9, 4.7]], [[10.9, 4.7], [9.7, 4.1]], [[9.7, 4.1], [8.3, 1.1]]];
const SQUARES: RoofPart[] = [];
FACETS.forEach(([a, b], i) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: [number, number] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  let n: [number, number] = [u[1], -u[0]];
  const m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if ((m[0] - C[0]) * n[0] + (m[1] - C[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const slots = len > 2 ? [0.25, 0.5, 0.75] : [0.5];
  [1.0, 1.9, 2.8, 3.7].forEach((y, row) => slots.forEach((f, k) => {
    if ((row + k + i) % 2 === 1) return;
    const c: [number, number] = [a[0] + u[0] * len * f, a[1] + u[1] * len * f];
    const q = (along: number, out: number): LocalXZ => [r2(c[0] + u[0] * along + n[0] * out), r2(c[1] + u[1] * along + n[1] * out)];
    SQUARES.push({ type: 'block', outline: [q(-0.17, -0.02), q(0.17, -0.02), q(0.17, 0.05), q(-0.17, 0.05)], y, height: 0.34, colour: DARK });
  }));
});

const BAY_R = 3.35, BAY_Y = 4.75, BAY_TOP = 7.9;
const MULLIONS: RoofPart[] = Array.from({ length: 24 }, (_, i) => {
  const a = (2 * Math.PI * i) / 24, c = Math.cos(a), s = Math.sin(a);
  const p = (r: number, w: number): LocalXZ => [r2(C[0] + r * c - w * s), r2(C[1] + r * s + w * c)];
  return { type: 'block', outline: [p(BAY_R - 0.02, -0.05), p(BAY_R + 0.06, -0.05), p(BAY_R + 0.06, 0.05), p(BAY_R - 0.02, 0.05)], y: BAY_Y, height: BAY_TOP - BAY_Y, colour: MULLION };
});

const ENTRANCE_CANOPY: RoofPart = { type: 'block', outline: rect(0, 5.6, -3.5, 1.6), y: 7.95, height: 0.5, colour: COPPER };

const D: [number, number] = [0.88, 0.47];
const P: [number, number] = [-D[1], D[0]];
const curl = (r0: number, r1: number, w0: number, w1: number, y: number, height: number): RoofPart => {
  const p = (r: number, w: number): LocalXZ => [r2(C[0] + D[0] * r + P[0] * w), r2(C[1] + D[1] * r + P[1] * w)];
  return { type: 'block', outline: [p(r0, -w0), p(r1, -w1), p(r1, w1), p(r0, w0)], y: r2(y), height: r2(height), colour: COPPER };
};
const CURL: RoofPart[] = Array.from({ length: 12 }, (_, k) => {
  const f = (k: number) => k / 11;
  const r0 = 4.3 + k * 0.145, y = 7.95 + 1.9 * f(k) ** 2;
  return curl(r0, r0 + 0.16, 3.4 - 2.8 * f(k) ** 1.5, 3.4 - 2.8 * f(k + 1) ** 1.5, y, 0.45);
});

const post = (c: LocalXZ, half: number, y: number, h: number, colour: string): RoofPart => ({
  type: 'block', outline: [[r2(c[0] - half), r2(c[1] - half)], [r2(c[0] + half), r2(c[1] - half)], [r2(c[0] + half), r2(c[1] + half)], [r2(c[0] - half), r2(c[1] + half)]], y, height: h, colour,
});
const COLUMNS: RoofPart[] = [-0.35, 0.35].map((w) => post([r2(C[0] + D[0] * 4.4 + P[0] * w), r2(C[1] + D[1] * 4.4 + P[1] * w)], 0.13, 0, 8.3, STEEL));

const PERGOLA: RoofPart[] = [
  { type: 'block', outline: rect(-16.1, -11.5, 0.3, 0.55), y: 8.0, height: 0.4, colour: COPPER },
  { type: 'block', outline: rect(-16.1, -15.85, -6.2, 0.55), y: 8.0, height: 0.4, colour: COPPER },
  ...Array.from({ length: 9 }, (_, i): RoofPart => ({ type: 'block', outline: rect(-15.6 + i * 0.5, -15.5 + i * 0.5, -6.0, 0.3), y: 8.1, height: 0.25, colour: '#5b4a3f' })),
  post(at(-15.3, 0.1), 0.08, 4.6, 3.4, '#d9d6cf'),
  post(at(-15.3, -5.8), 0.08, 4.6, 3.4, '#d9d6cf'),
];

export default {
  osm: 'w22199517',
  name: 'Wolfond Centre for Jewish Campus Life',
  wall: STONE,
  roof: '#857e74',
  trim: '#b9bdbc',
  glass: '#5b6d78',
  style: 'blank',
  surface: 'rough-stone',
  mortar: '#c9c0ad',
  facades: [
    rule([HARBORD], GROUND),
    rule([HARBORD], UPPER, true),
    rule([BOX_S], GRILLE),
    rule([TERRACE], TERRACE_W),
    rule([THIRD], THIRD_W),
    rule([STAIR], STAIR_W),
    rule([HURON], HURON_W),
    rule([REAR], REAR_W),
    rule([WEST], WEST_W),
    rule([RECESS], { width: 3.4, height: 2.6, spacing: 20, margin: 0.4, firstSill: 4.9, floorHeight: 20, rows: 1 }),
  ],
  doors: [
    { wall: RECESS, width: 2.6, height: 2.7, shape: 'rect' },
  ],
  roofParts: [
    clad([HARBORD], 4.4, STUCCO, UPPER),
    clad([TERRACE], 4.6, STUCCO, TERRACE_W),
    clad([THIRD], 0, STUCCO, THIRD_W),
    { type: 'wallCladding', parts: [BACK], walls: [[-11.1, 3.9]], from: 0, depth: 0.06, colour: STUCCO },
    clad([STAIR], 0, STUCCO, STAIR_W),
    clad([HURON], 0, STUCCO, HURON_W),
    clad([REAR], 0, STUCCO, REAR_W),
    clad([WEST], 0, STUCCO, WEST_W),
    clad([[14, -3.9], [14.8, -0.8]], 0, STUCCO),
    clad(DRUM, 0, DRUM_C),
    { type: 'wallBands', walls: [HARBORD, RECESS_E], bands: [[4.1, 4.4]], depth: 0.1, colour: '#ece7dc' },
    { type: 'cornice', parts: [FRONT], height: 0.6, overhang: 1.8, colour: COPPER },
    ENTRANCE_CANOPY,
    ...CURL,
    ...COLUMNS,
    { type: 'block', outline: ring(BAY_R + 0.1), y: BAY_Y - 0.3, height: 0.3, colour: '#4c4b47' },
    { type: 'block', outline: ring(BAY_R), y: BAY_Y, height: BAY_TOP - BAY_Y, colour: GLASS },
    ...MULLIONS,
    ...SQUARES,
    { type: 'block', outline: [[11.5, -9.9], [13.1, -3.6], [14.84, -4.04], [13.24, -10.34]], y: 7.9, height: 0.6, colour: COPPER },
    { type: 'parapet', parts: [BOX], height: 1.1, depth: 0.06, colour: RAIL },
    ...PERGOLA,
    { type: 'parapet', parts: [BACK], height: 0.4, depth: 0.25, colour: '#e8e2d5' },
    { type: 'block', outline: rect(-7, 3, -11.3, -7.6), y: 12.8, height: 1.8, colour: '#d8d3c7' },
  ],
} satisfies BuildingProfile;
