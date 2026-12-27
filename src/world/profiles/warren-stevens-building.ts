import type { BuildingProfile, DoorSpec, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { railing } from './kit/facade-pieces.ts';
import { GLYPHS, lettering, textWidth, type Stroke } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';
import {
  ab, BAY, BODY, BOXES, CAFE, cant, CORNER, EAST, FLOOR, HOLLOWS, landing, LIFT, LINK, LOADING, LONG, LOUVRES, LOW, MIDDLE, NOTCH, PORCHES, rect, ROOF, ROUND, SOFFIT, SOUTH, STEPS, UNDERCROFT, UPPER, wall, type AB,
} from './kit/warren-stevens-building-plan.ts';

const CONCRETE = '#aba393';
const JOINT = '#7d766a', COPING = '#dcdad3', DECK = '#666a67', FELT = '#5c615f';
const RED = '#a33d2c';
const RIBBED = '#a02a1b';
const RIB = '#631a12', PLANKS = '#7c2d23', LOUVRE = '#5b2a22', SLAT = '#35170f';
const GLASS = '#2c3336', DOOR = '#b4b6b2', STEEL = '#26282a', BRONZE = '#33261f', PANEL = '#2c3a5a', PANELLINE = '#8d96a4', ALUMINIUM = '#c9cbca';
const NAVY = '#1e2f5c', CREAM = '#e9dfb8', PAPER = '#e4e6e4', HEDGE = '#4c5f34', SOIL = '#5d4c3a', RAIL = '#e3e4e1';

type Solid = RoofPart & { type: 'crystal' };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const mid = (p: AB, q: AB, k = 0.5): AB => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const frame = (p: AB, q: AB): Face => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = mid(p, q); return wall(p, q, [m[0] + (3 * (q[1] - p[1])) / l, m[1] - (3 * (q[0] - p[0])) / l]); };
const p3 = ([a, b]: AB, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block(rect(a0, b0, a1, b1), y0, y1, colour);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const inset = (line: readonly AB[], d: number): AB[] => line.map((p, i) => {
  const dirs = [[line[i - 1], p], [p, line[i + 1]]].flatMap(([u, v]) => { if (!u || !v) return []; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [[(v[0] - u[0]) / l, (v[1] - u[1]) / l] as const]; });
  const n = dirs.map(([x, y]) => [-y, x] as const), sx = n.reduce((t, q) => t + q[0], 0), sy = n.reduce((t, q) => t + q[1], 0), k = d / (sx * n[0]![0] + sy * n[0]![1]);
  return [p[0] + sx * k, p[1] + sy * k];
});
const cap = (line: readonly AB[], y0: number, y1: number, back: number, out: number, colour: string): RoofPart[] => { const b = inset(line, -back), f = inset(line, out); return range(line.length - 1).map((i) => block([b[i]!, b[i + 1]!, f[i + 1]!, f[i]!], y0, y1, colour)); };

const lines: CrystalPoint[][] = [], uprights: RoofPart[] = [];
const scored = (p: AB, q: AB, y0: number, y1: number, at: readonly number[] = []): void => {
  const F = frame(p, q);
  lines.push([F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, y1), F.at3(0, 0, y1)]);
  for (const s of at) if (s > 0.6 && s < F.length - 0.6) uprights.push({ type: 'scoreLines', dir: 'ribs', pitch: 1, width: 0.05, out: 0.08, colour: JOINT, faces: [[F.at3(s - 0.4, 0, y0), F.at3(s + 0.4, 0, y0), F.at3(s + 0.4, 0, y1), F.at3(s - 0.4, 0, y1)]] });
};
const bays = (from: number, dir: 1 | -1, ks: readonly number[]): number[] => ks.map((k) => (MIDDLE + k * BAY - from) * dir);
const T = BODY.top, N = BODY.n, S = BODY.s, W = BODY.w;
const EVEN = [-8, -6, -4, -2, 0, 2, 4, 6, 8];
scored([BODY.a1, N], [NOTCH.a1, N], SOFFIT, T, bays(BODY.a1, -1, EVEN)); scored([NOTCH.a0, N], [BODY.a0, N], SOFFIT, T, bays(NOTCH.a0, -1, EVEN));
for (const [y0, y1] of [[SOFFIT, NOTCH.y0], [NOTCH.y1, T]] as const) scored([NOTCH.a1, N], [NOTCH.a0, N], y0, y1, bays(NOTCH.a1, -1, [0]));
for (const [p, q] of [[BODY.a1, UNDERCROFT.east], [UNDERCROFT.west, CAFE.east], [CAFE.west, CORNER.east], [CORNER.west, BODY.a0]] as const) scored([p, N], [q, N], 0, SOFFIT);
scored([BODY.a0, N], [ROOF.w, UPPER.n], 0, T); scored([ROOF.e, UPPER.n], [BODY.a1, N], 0, T);
scored([ROOF.w, UPPER.n], [W, UPPER.n], 0, T); scored([EAST, UPPER.n], [ROOF.e, UPPER.n], BOXES.top, T);
const along = (b0: number, bs: readonly number[]): number[] => bs.map((b) => b - b0);
const WESTJOINTS = [-32.2, -23.6, -10.8, -2.2, 6.4, 15.0, 23.6];
scored([W, UPPER.n], [W, UPPER.s], SOFFIT, T, along(UPPER.n, WESTJOINTS));
for (const [b0, b1, y1] of [[UPPER.n, CORNER.portal[0][1], SOFFIT], [CORNER.portal[1][1], LOUVRES.at[0][0], SOFFIT], [LOUVRES.at[0][1], LOUVRES.at[1][0], SOFFIT], [LOUVRES.at[1][1], LOUVRES.at[2][0], SOFFIT], [LOUVRES.at[2][1], UPPER.s, SOFFIT], [LOUVRES.at[0][0], LOUVRES.at[0][1], LOUVRES.y], [PORCHES.at[1][1], LOUVRES.at[2][1], LOUVRES.y]] as const) scored([W, b0], [W, b1], 0, y1);
scored([BODY.a0, S], [LOADING.west, S], SOFFIT, T, bays(BODY.a0, 1, EVEN)); scored([LOADING.west, S], [LOADING.east, S], SOFFIT, 7.6, bays(LOADING.west, 1, [0])); scored([LOADING.west, S], [LOADING.east, S], 10.05, T, bays(LOADING.west, 1, [0])); scored([LOADING.east, S], [BODY.a1, S], SOFFIT, T, bays(LOADING.east, 1, EVEN));
for (const [p, q] of [[BODY.a0, LONG.a0], [LONG.a1, LOADING.west], [LOADING.east, SOUTH.a0], [SOUTH.a1, BODY.a1]] as const) scored([p, S], [q, S], 0, SOFFIT);
scored([ROOF.w, UPPER.s], [BODY.a0, S], 0, T); scored([BODY.a1, S], [ROOF.e, UPPER.s], 0, T); scored([W, UPPER.s], [ROOF.w, UPPER.s], 0, T); scored([ROOF.e, UPPER.s], [EAST, UPPER.s], BOXES.top, T);
const [bE, bEf, bWf, bW] = CORNER.bay, [cE, cEf, cWf, cW] = CAFE.bay, door = CORNER.door, back = UNDERCROFT.back, ways = UNDERCROFT.ways;
const INNER: readonly (readonly [AB, AB, number])[] = [
  [[CORNER.east, N], door[0], SOFFIT], [door[0], door[1], SOFFIT], [door[2], bE, SOFFIT], [bW, CORNER.south[0], SOFFIT], [CORNER.south[0], CORNER.south[1], SOFFIT], [CORNER.jamb, [CORNER.west, N], SOFFIT],
  [CORNER.north, CORNER.jamb, SOFFIT], [CORNER.portal[0], CORNER.north, SOFFIT], [[CAFE.east, N], cE, SOFFIT], [cW, [CAFE.west, N], SOFFIT],
  [[UNDERCROFT.east, N], [UNDERCROFT.east, UNDERCROFT.band], SOFFIT], [[UNDERCROFT.west, UNDERCROFT.band], [UNDERCROFT.west, N], SOFFIT], [ways.e[1], back[1], LOW], [[UNDERCROFT.east, UNDERCROFT.band], ways.e[0], LOW], [back[1], back[0], LOW], [back[0], ways.w[0], LOW], [ways.w[1], [UNDERCROFT.west, UNDERCROFT.band], LOW],
  [[LONG.a0, LONG.b], [LONG.a1, LONG.b], SOFFIT], [[LONG.a0, S], [LONG.a0, LONG.b], SOFFIT], [[LONG.a1, LONG.b], [LONG.a1, S], SOFFIT],
  [[LOADING.west, S], LOADING.wall, SOFFIT], [LOADING.wall, [LOADING.wall[0], LOADING.back], SOFFIT], [[LOADING.a1, LOADING.back], LOADING.box[0], SOFFIT], [LOADING.box[1], [LOADING.east, S], SOFFIT],
  [[SOUTH.a0, S], [SOUTH.a0, SOUTH.band], SOFFIT], [[SOUTH.a1, SOUTH.band], [SOUTH.a1, S], SOFFIT], [SOUTH.doors[1], SOUTH.turn, LOW], [SOUTH.turn, [SOUTH.a1, SOUTH.back], LOW], [[SOUTH.a1, SOUTH.back], [SOUTH.a1, SOUTH.band], LOW],
];
for (const [p, q, y1] of INNER) scored(p, q, 0, y1);
scored(back[1], back[0], 0, LOW, range(5).map((k) => 2.3 * (k + 1))); scored([LONG.a0, LONG.b], [LONG.a1, LONG.b], 0, SOFFIT, [6.3, 12.6]);
const JOINTS: RoofPart[] = [{ type: 'scoreLines', dir: 'courses', pitch: LIFT, width: 0.05, out: 0.08, colour: JOINT, faces: lines }, ...uprights];

const R = ROOF, U = UPPER;
const HEM: AB[] = [[R.e, R.n], [R.w, R.n], [R.w, R.s], [R.e, R.s], [R.e, R.n]];
const fasciaFaces = range(4).map((i) => frame(HEM[i]!, HEM[i + 1]!));
const FASCIA: RoofPart[] = [
  box(R.w, R.n, R.e, U.n + 0.02, R.foot, R.top, CONCRETE), box(R.w, U.s - 0.02, R.e, R.s, R.foot, R.top, CONCRETE), box(R.w, U.n + 0.02, U.w + 0.02, U.s - 0.02, R.foot, R.top, CONCRETE), box(U.e - 0.02, U.n + 0.02, R.e, U.s - 0.02, R.foot, R.top, CONCRETE),
  box(R.w + 0.06, R.n + 0.06, R.e - 0.06, U.n, R.foot - 0.09, R.foot + 0.02, RED), box(R.w + 0.06, U.s, R.e - 0.06, R.s - 0.06, R.foot - 0.09, R.foot + 0.02, RED), box(R.w + 0.06, U.n, U.w, U.s, R.foot - 0.09, R.foot + 0.02, RED), box(U.e, U.n, R.e - 0.06, U.s, R.foot - 0.09, R.foot + 0.02, RED),
  { type: 'scoreLines', dir: 'courses', pitch: 1.217, start: R.foot, width: 0.05, out: 0.03, colour: JOINT, faces: fasciaFaces.map((F) => [F.at3(0, 0, R.foot + 0.3), F.at3(F.length, 0, R.foot + 0.3), F.at3(F.length, 0, R.top - 0.3), F.at3(0, 0, R.top - 0.3)]) },
  { type: 'scoreLines', dir: 'ribs', pitch: BAY, width: 0.045, out: 0.03, colour: JOINT, faces: fasciaFaces.map((F) => [F.at3(0, 0, R.foot), F.at3(F.length, 0, R.foot), F.at3(F.length, 0, R.top), F.at3(0, 0, R.top)]) },
  box(R.w + 0.2, R.n + 0.2, R.e - 0.2, R.s - 0.2, R.top - 0.1, R.top + 0.04, FELT),
  ...cap(HEM.slice(0, 5), R.top - 0.06, R.top + 0.1, 0.3, 0.05, COPING),
];

const EDGE = 0.18, THICK = 0.33;
const FINS = [-8, -2, 2, 8].map((k): AB => { const c = MIDDLE + k * BAY; return k < 0 ? [c, c + THICK] : [c - THICK, c]; });
type Profile = readonly (readonly [out: number, y: number])[];
const slab = (prof: Profile, put: (out: number) => readonly [AB, AB], colour: string): Solid => ({ type: 'crystal', colour, corners: prof.flatMap(([o, y]) => put(o).map((p) => p3(p, y))) });
const fin = (reach: number, hang: number): Profile[] => [[[-0.05, U.fold - 0.02], [hang, U.fold - 0.02], [hang, R.foot], [-0.05, R.foot]], [[-0.05, T - 0.02], [reach, T - 0.02], [hang, U.fold], [-0.05, U.fold]]];
const HANG = U.n - R.n, REACH = U.n - N - EDGE;
const finFaces: CrystalPoint[][] = [];
const FINPARTS: RoofPart[] = [
  ...FINS.flatMap(([a0, a1]) => [...fin(REACH, HANG).map((f) => slab(f, (o) => [[a0, U.n - o], [a1, U.n - o]], CONCRETE)), ...fin(REACH, HANG).map((f) => slab(f, (o) => [[a0, U.s + o], [a1, U.s + o]], CONCRETE))]),
  ...([[U.n, U.n + THICK], [U.s - THICK, U.s]] as const).flatMap(([b0, b1]) => [...fin(U.w - W - EDGE * 0.3, U.w - R.w), []].filter((f) => f.length).map((f) => slab(f, (o) => [[U.w - o, b0], [U.w - o, b1]], CONCRETE))),
  ...([[U.n, U.n + THICK], [U.s - THICK, U.s]] as const).flatMap(([b0, b1]) => fin(5.95, R.e - U.e).map((f) => slab(f, (o) => [[U.e + o, b0], [U.e + o, b1]], CONCRETE))),
];
for (const [b, seen] of [[U.n, -1], [U.s, 1]] as const) for (const [a, d, reach] of [[U.w, -1, U.w - W], [U.e, 1, 5.95]] as const) for (const f of fin(reach, 2.2)) {
  const pts = f.map(([o, y]) => p3([a + d * o, b + seen * 0.0], y)); finFaces.push(d * seen > 0 ? [...pts].reverse().map((p) => p) : pts);
}
for (const [a0, a1] of FINS) for (const f of fin(REACH, HANG)) for (const [b, d] of [[U.n, -1], [U.s, 1]] as const) for (const [a, side] of [[a0, -1], [a1, 1]] as const) { const pts = f.map(([o, y]) => p3([a, b + d * o], y)); finFaces.push(side * d > 0 ? pts : [...pts].reverse()); }

const PITCH = 0.41, SLOPE = 3.2;
const ribFaces: CrystalPoint[][] = [];
const metal = (s0: number, s1: number, put: (s: number, out: number) => AB, upper = true, slope = true): RoofPart[] => {
  const q = (s: number, o: number, y: number): CrystalPoint => p3(put(s, o), y);
  if (upper) ribFaces.push([q(s0, 0.12, U.fold), q(s1, 0.12, U.fold), q(s1, 0.12, R.foot - 0.08), q(s0, 0.12, R.foot - 0.08)]);
  if (slope) ribFaces.push([q(s0, 0.12 + SLOPE, T + 0.1), q(s1, 0.12 + SLOPE, T + 0.1), q(s1, 0.12, U.fold), q(s0, 0.12, U.fold)]);
  return [
    ...(upper ? [{ type: 'crystal' as const, colour: RIBBED, corners: [s0, s1].flatMap((s) => [q(s, -0.05, U.fold), q(s, 0.12, U.fold), q(s, 0.12, R.foot), q(s, -0.05, R.foot)]) }] : []),
    { type: 'crystal', colour: RIBBED, corners: [s0, s1].flatMap((s) => [q(s, -0.05, T), q(s, 0.12 + SLOPE, T), q(s, 0.12 + SLOPE, T + 0.1), q(s, 0.12, U.fold), q(s, -0.05, U.fold)]) },
  ];
};
const north = (s: number, o: number): AB => [-s, U.n - o], southward = (s: number, o: number): AB => [s, U.s + o], west = (s: number, o: number): AB => [U.w - o, s], east = (s: number, o: number): AB => [U.e + o, -s];
const between = (i: number): AB => [FINS[i]![1], FINS[i + 1]![0]];
const clerestory = (s0: number, s1: number, put: (s: number, out: number) => AB): StripWindow[] => range(6).map((i) => {
  const w = (s1 - s0) / 6, l = put(s0 + i * w + 0.02, 0.0), r = put(s0 + (i + 1) * w - 0.02, 0.0);
  return { left: ab(...l), right: ab(...r), y: U.fold + 0.05, height: R.foot - U.fold - 0.2, lights: range(7).map(() => 1) };
});
const [r0, r1, r2] = [between(0), between(1), between(2)] as const;
const RED_WALLS: RoofPart[] = [
  ...metal(-r0[1], -r0[0], north), ...metal(-r1[1], -r1[0], north, false), ...metal(-r2[1], -r2[0], north),
  ...metal(r0[0], r0[1], southward), ...metal(r1[0], r1[1], southward, false), ...metal(r2[0], r2[1], southward),
  ...metal(U.n + THICK, U.s - THICK, west), ...metal(-LINK.n, -(U.n + THICK), east), ...metal(-(U.s - THICK), -LINK.s, east),
  { type: 'stripWindows', colour: RED, glass: GLASS, bar: 0.07, deep: 0.16, out: 0.05, windows: [...clerestory(-r1[1], -r1[0], north), ...clerestory(r1[0], r1[1], southward)] },
  { type: 'scoreLines', dir: 'ribs', pitch: PITCH, width: 0.09, out: 0.03, colour: RIB, faces: ribFaces },
  ...nearOnly([[r0, -1], [r1, -1], [r2, -1], [r0, 1], [r1, 1], [r2, 1]].map(([r, d]) => { const [a0, a1] = r as AB, b = (d as number) < 0 ? U.n : U.s, k = d as number; return box(a0, Math.min(b + k * 0.1, b + k * 0.17), a1, Math.max(b + k * 0.1, b + k * 0.17), U.fold - 0.05, U.fold + 0.03, '#c05a46'); })),
];
const COLLECTORS: RoofPart[] = [r0, r1, r2].flatMap(([a0, a1]) => {
  const c = (a0 + a1) / 2 - 0.1, faces: CrystalPoint[][] = [];
  const parts = ([[a0 + 0.5, c - 0.45], [c + 0.45, a1 - 0.5]] as const).map(([s0, s1]): RoofPart => {
    const at = (s: number, k: number, up: number): CrystalPoint => p3([s, U.s + 0.12 + SLOPE * k + up * 0.74], U.fold - (U.fold - T - 0.1) * k + up * 0.67);
    faces.push([at(s0, 0.92, 0.3), at(s1, 0.92, 0.3), at(s1, 0.04, 0.3), at(s0, 0.04, 0.3)]);
    return { type: 'crystal', colour: PANEL, corners: [s0, s1].flatMap((s) => [at(s, 0.92, 0.12), at(s, 0.92, 0.3), at(s, 0.04, 0.3), at(s, 0.04, 0.12)]) };
  });
  return [...parts, { type: 'scoreLines', dir: 'ribs', pitch: 1.05, width: 0.07, out: 0.02, colour: PANELLINE, faces }, { type: 'scoreLines', dir: 'courses', pitch: 1.12, start: 0.35, width: 0.06, out: 0.025, colour: PANELLINE, faces }];
});

const NORTHEDGE: AB[] = [[ROOF.e, U.n], [BODY.a1, N], [BODY.a0, N], [ROOF.w, U.n]], SOUTHEDGE: AB[] = [[ROOF.w, U.s], [BODY.a0, S], [BODY.a1, S], [ROOF.e, U.s]];
const LEDGES: RoofPart[] = [
  block(NORTHEDGE, T - 0.05, T + 0.05, DECK), block(SOUTHEDGE, T - 0.05, T + 0.05, DECK), box(W + 0.05, U.n + 0.05, U.w, U.s - 0.05, T - 0.05, T + 0.05, DECK),
  box(U.e, U.n + 0.05, EAST - 0.05, LINK.n, T - 0.05, T + 0.05, DECK), box(U.e, LINK.s, EAST - 0.05, U.s - 0.05, T - 0.05, T + 0.05, DECK),
  ...cap(NORTHEDGE, T - 0.1, T + 0.12, 0.34, 0.05, COPING), ...cap(SOUTHEDGE, T - 0.1, T + 0.12, 0.34, 0.05, COPING), ...cap([[W, U.n + 0.3], [W, U.s - 0.3]], T - 0.1, T + 0.12, 0.34, 0.05, COPING),
  ...cap([[EAST - 0.02, U.n], [41.65, U.n]], T - 0.1, T + 0.12, 0.34, 0.05, COPING), ...cap([[41.65, U.s], [EAST - 0.02, U.s]], T - 0.1, T + 0.12, 0.34, 0.05, COPING),
  box(U.e + 2.1, LINK.n, EAST - 0.05, LINK.s, LINK.top - 0.05, LINK.top + 0.04, DECK), box(U.e, LINK.n, EAST - 0.04, LINK.n + 0.3, LINK.top - 0.1, LINK.top + 0.2, COPING), box(U.e, LINK.s - 0.3, EAST - 0.04, LINK.s, LINK.top - 0.1, LINK.top + 0.2, COPING),
];

const seen = (px: number, py: number): AB => { const x = px / 13.64 - 490 + 429.98676, z = (py - 547) / 13.64 - 15.86, c = Math.cos((15.95 * Math.PI) / 180), s = Math.sin((15.95 * Math.PI) / 180); return [x * c - z * s + 1.5, x * s + z * c + 2.15]; };
const Y = R.top, STRIP = { a0: -5.9, a1: 1.1, b0: -32.2, b1: 25.9, pit0: -12.1, pit1: 5.3, top: Y + 2.1 };
const ROOFTOP: RoofPart[] = [
  box(STRIP.a0, STRIP.b0, STRIP.a1, STRIP.pit0, Y, STRIP.top, CONCRETE), box(STRIP.a0, STRIP.pit1, STRIP.a1, STRIP.b1, Y, STRIP.top, CONCRETE), box(STRIP.a0, STRIP.pit0, STRIP.a0 + 0.35, STRIP.pit1, Y, STRIP.top, CONCRETE), box(STRIP.a1 - 0.35, STRIP.pit0, STRIP.a1, STRIP.pit1, Y, STRIP.top, CONCRETE),
  box(STRIP.a0 + 0.3, STRIP.b0 + 0.3, STRIP.a1 - 0.3, STRIP.pit0 - 0.3, STRIP.top - 0.1, STRIP.top + 0.04, FELT), box(STRIP.a0 + 0.3, STRIP.pit1 + 0.3, STRIP.a1 - 0.3, STRIP.b1 - 0.3, STRIP.top - 0.1, STRIP.top + 0.04, FELT), box(STRIP.a0 + 0.35, STRIP.pit0, STRIP.a1 - 0.35, STRIP.pit1, Y, Y + 0.08, '#3a3d3c'),
  ...cap([[STRIP.a1, STRIP.b0], [STRIP.a0, STRIP.b0], [STRIP.a0, STRIP.b1], [STRIP.a1, STRIP.b1], [STRIP.a1, STRIP.b0]], STRIP.top - 0.06, STRIP.top + 0.1, 0.28, 0.04, COPING), box(STRIP.a0, STRIP.pit0 - 0.28, STRIP.a1, STRIP.pit0, STRIP.top - 0.06, STRIP.top + 0.1, COPING), box(STRIP.a0, STRIP.pit1, STRIP.a1, STRIP.pit1 + 0.28, STRIP.top - 0.06, STRIP.top + 0.1, COPING),
  ...([-7.5, 0.4] as const).flatMap((b): RoofPart[] => [box(-4.2, b - 1.8, -0.6, b + 1.8, Y + 0.6, Y + 4.2, ALUMINIUM), box(-3.9, b - 1.5, -0.9, b + 1.5, Y + 0.08, Y + 0.6, '#7d817f'), loft(circle(ab(-2.4, b), 1.55, 12), Y + 4.2, circle(ab(-2.4, b), 1.4, 12), Y + 5.0, '#b9bcba'), ...nearOnly([loft(circle(ab(-2.4, b), 1.2, 12), Y + 4.9, circle(ab(-2.4, b), 1.2, 12), Y + 5.03, '#3b3e3f')])]),
  box(-5.5, -4.4, -3.6, -2.4, Y, STRIP.top + 0.3, ALUMINIUM),
  box(R.w + 0.3, -3.3, STRIP.a0, -3.0, Y, Y + 0.2, COPING), box(STRIP.a1, -3.3, R.e - 0.3, -3.0, Y, Y + 0.2, COPING), box(MIDDLE - 0.12, R.n + 0.3, MIDDLE + 0.12, STRIP.b0, Y, Y + 0.2, COPING), box(MIDDLE - 0.12, STRIP.b1, MIDDLE + 0.12, R.s - 0.3, Y, Y + 0.2, COPING),
  ...nearOnly([[360, 431], [376, 486], [501, 390], [517, 444], [805, 303], [820, 356], [940, 262], [956, 316], [557, 1101], [572, 1154], [693, 1061], [709, 1114], [982, 976], [997, 1030], [1117, 937], [1132, 991]].flatMap(([x, y]) => { const [a, b] = seen(x!, y!); return [box(a - 0.65, b - 0.65, a + 0.65, b + 0.65, Y, Y + 0.35, COPING), box(a - 0.45, b - 0.45, a + 0.45, b + 0.45, Y + 0.3, Y + 0.42, '#454c50')]; })),
  ...[[869, 238, 0.9, 0.7, 0.9], [996, 199, 1.25, 0.9, 1.1], [1069, 1051, 1.0, 0.65, 0.9], [1138, 1013, 0.8, 0.7, 0.8], [1167, 1023, 0.95, 0.7, 0.8], [1192, 1014, 0.4, 0.4, 0.6], [915, 224, 0.35, 0.35, 0.5]].map(([x, y, w, d, h]) => { const [a, b] = seen(x!, y!); return box(a - w!, b - d!, a + w!, b + d!, Y, Y + h!, ALUMINIUM); }),
  ...nearOnly(range(9).flatMap((i) => range(6).map((j) => { const a = -39 + i * 9.4 + (j % 2) * 2, b = -31 + j * 11.5; return a > STRIP.a0 - 1 && a < STRIP.a1 + 1 ? null : box(a - 0.12, b - 0.12, a + 0.12, b + 0.12, Y, Y + 0.45, '#c3c6c4'); }).filter((p): p is RoofPart => p !== null))),
  box(-1.9, 16.2, -1.8, 16.3, STRIP.top, STRIP.top + 3.4, '#8d9190'), box(-2.6, 17.9, -1.2, 19.0, STRIP.top, STRIP.top + 0.8, ALUMINIUM),
];

type Pane = readonly [s0: number, s1: number, y0: number, y1: number, split?: number];
const steel = (F: Face, s0: number, s1: number, y0: number, y1: number, panes: readonly Pane[], o: { out?: number; colour?: string; glass?: string; r?: number } = {}): RoofPart[] => {
  const { out = 0.14, colour = RED, glass = GLASS, r = 0.2 } = o, face = out + 0.065;
  return [
    { ...bar(F, s0, s1, y0, y1, out, colour), glass, bands: panes.map(([a, b, c, d]) => ({ from: F.at3((a + b) / 2, out, c), to: F.at3((a + b) / 2, out, d), width: b - a })) },
    ...nearOnly(panes.flatMap(([a, b, c, d, split = 1]) => [
      ...([[a, c, 1, 1], [b, c, -1, 1], [b, d, -1, -1], [a, d, 1, -1]] as const).flatMap(([x, y, h, v]) => [F.solid([[x - 0.02 * h, y - 0.02 * v], [x + r * h, y - 0.02 * v], [x + r * 0.3 * h, y + r * 0.3 * v], [x - 0.02 * h, y + r * v]], out, face, colour)]),
      ...range(split - 1).map((i) => { const x = a + ((i + 1) * (b - a)) / split; return bar(F, x - 0.035, x + 0.035, c, d, face, colour, out); }),
    ])),
  ];
};
const leaves = (F: Face, s: number, w: number, h: number, n = 2, y = 0): RoofPart[] => nearOnly([bar(F, s - w / 2, s + w / 2, y, y + h, 0.09, DOOR),
  ...range(n - 1).map((i) => bar(F, s - w / 2 + ((i + 1) * w) / n - 0.02, s - w / 2 + ((i + 1) * w) / n + 0.02, y, y + h, 0.12, '#7e807d')), bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, y + h, y + h + 0.06, 0.11, '#8b8d89'),
  ...(n > 1 ? [bar(F, s - 0.14, s - 0.08, y + 0.9, y + 1.15, 0.16, STEEL), bar(F, s + 0.08, s + 0.14, y + 0.9, y + 1.15, 0.16, STEEL)] : [bar(F, s + w / 2 - 0.16, s + w / 2 - 0.1, y + 0.9, y + 1.1, 0.16, STEEL)]),
]);
const entrance = (F: Face, h: number, n: number, colour = BRONZE, y = 0): RoofPart[] => {
  const w = F.length / n, top = Math.min(2.25, h - 0.35);
  return [
    { ...bar(F, 0, F.length, y, y + h, 0.12, colour), glass: GLASS, bands: range(n).flatMap((i) => [[0.12, top - 0.06], [top + 0.06, h - 0.12]].map(([a, b]) => ({ from: F.at3((i + 0.5) * w, 0.12, y + a!), to: F.at3((i + 0.5) * w, 0.12, y + b!), width: w - 0.16 }))) },
    ...nearOnly(range(n).map((i) => bar(F, (i + (i % 2 ? 0.12 : 0.84)) * w, (i + (i % 2 ? 0.16 : 0.88)) * w, y + 0.85, y + 1.35, 0.2, '#b9b7b0'))),
  ];
};
const bay3 = (pts: readonly [AB, AB, AB, AB], lower: string): RoofPart[] => [0, 1, 2].flatMap((i) => {
  const F = frame(pts[i]!, pts[i + 1]!), l = F.length, m = i === 1 ? 0.3 : 0.24, split = i === 1 ? 3 : 1;
  return [...steel(F, 0, l, 0.1, SOFFIT - 0.02, [[m, l - m, 3.42, 5.78, split]]), ...steel(F, 0.02, l - 0.02, 0.12, 3.25, [[m, l - m, 0.55, 3.12, split]], { out: 0.15, glass: i === 1 ? lower : GLASS })];
});

const CEILINGS: RoofPart[] = [
  ...HOLLOWS.high.map((h) => block(h, SOFFIT - 0.07, SOFFIT + 0.02, PLANKS)), ...nearOnly(HOLLOWS.low.map((h) => block(h, LOW - 0.04, LOW + 0.02, '#8f8a80'))),
  ...nearOnly([[-19, -39], [-25, -38.6], [-31, -38.4], [-34, -33], [-43.5, -29.5], [-29, 33.2], [-24, 33.2], [-19, 33.2], [-2.4, 29]].map(([a, b]) => box(a! - 0.2, b! - 0.2, a! + 0.2, b! + 0.2, SOFFIT - 0.22, SOFFIT - 0.06, '#d8d4c6'))),
  ...nearOnly([12.6, 16.8, 21, 25.2].map((a) => box(a - 0.22, UNDERCROFT.band + 0.9, a + 0.22, UNDERCROFT.band + 1.2, LOW - 0.18, LOW - 0.03, '#e6e2d4'))),
];

const FN = frame([BODY.a1, N], [BODY.a0, N]), sN = (a: number): number => BODY.a1 - a;
const SMALL: Record<string, { w: number; strokes: readonly Stroke[] }> = {
  5: { w: 0.6, strokes: [[0.05, 1, 0.55, 1], [0.05, 1, 0.03, 0.55], [0.03, 0.55, 0.45, 0.6], [0.45, 0.6, 0.6, 0.35], [0.6, 0.35, 0.45, 0], [0.45, 0, 0, 0.05]] },
  a: { w: 0.5, strokes: [[0.45, 0, 0.45, 0.66], [0.05, 0.66, 0.45, 0.68], [0.45, 0.36, 0.05, 0.34], [0.05, 0.34, 0.03, 0.04], [0.03, 0.04, 0.45, 0.02]] }, r: { w: 0.36, strokes: [[0.05, 0, 0.05, 0.7], [0.05, 0.55, 0.36, 0.7]] },
  b: { w: 0.52, strokes: [[0.05, 0, 0.05, 1], [0.05, 0.68, 0.47, 0.66], [0.47, 0.66, 0.47, 0.04], [0.47, 0.04, 0.05, 0.02]] }, d: { w: 0.52, strokes: [[0.47, 0, 0.47, 1], [0.47, 0.68, 0.05, 0.66], [0.05, 0.66, 0.05, 0.04], [0.05, 0.04, 0.47, 0.02]] },
  o: { w: 0.52, strokes: [[0.05, 0.03, 0.05, 0.67], [0.05, 0.67, 0.47, 0.67], [0.47, 0.67, 0.47, 0.03], [0.47, 0.03, 0.05, 0.03]] }, t: { w: 0.34, strokes: [[0.15, 0, 0.15, 0.95], [0, 0.68, 0.34, 0.68]] }, '.': { w: 0.14, strokes: [[0, 0.07, 0.16, 0.07]] },
  e: { w: 0.52, strokes: [[0.47, 0.35, 0.05, 0.35], [0.47, 0.35, 0.47, 0.67], [0.47, 0.67, 0.05, 0.67], [0.05, 0.67, 0.05, 0.03], [0.05, 0.03, 0.47, 0.03]] }, w: { w: 0.8, strokes: [[0, 0.7, 0.2, 0], [0.2, 0, 0.4, 0.65], [0.4, 0.65, 0.6, 0], [0.6, 0, 0.8, 0.7]] },
  m: { w: 0.8, strokes: [[0.05, 0, 0.05, 0.7], [0.4, 0, 0.4, 0.67], [0.75, 0, 0.75, 0.67], [0.05, 0.67, 0.75, 0.67]] }, v: { w: 0.55, strokes: [[0, 0.7, 0.27, 0], [0.55, 0.7, 0.27, 0]] },
};
const words = (F: Face, s: number, y: number, size: number, text: string, colour: string, o: { bold?: number; t?: number; deep?: number } = {}): RoofPart[] => {
  const { bold = 0.17, t = 0, deep = 0.08 } = o, h = (bold * size) / 2; let u = s;
  return nearOnly([...text].flatMap((c): RoofPart[] => {
    const g = SMALL[c] ?? GLYPHS[c]; if (!g) { u += 0.4 * size; return []; }
    const at = u; u += (g.w + 0.2) * size;
    return g.strokes.map(([u0, v0, u1, v1]) => { const x0 = at + u0 * size, y0 = y + v0 * size, x1 = at + u1 * size, y1 = y + v1 * size, l = Math.hypot(x1 - x0, y1 - y0), dx = ((x1 - x0) / l) * h, dy = ((y1 - y0) / l) * h; return F.solid([[x0 - dx - dy, y0 - dy + dx], [x1 + dx - dy, y1 + dy + dx], [x1 + dx + dy, y1 + dy - dx], [x0 - dx + dy, y0 - dy - dx]], t, t + deep, colour); });
  }));
};
const blot = (F: Face, s: number, y: number, w: number, h: number, colour: string, t: number, lean = 0): Solid => F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2 + lean, y + h], [s - w / 2 + lean, y + h]], t - 0.03, t + 0.03, colour);
const player = (F: Face, s: number, y: number, h: number, shirt: string, legs: string, skin: string, t: number, lean = 0): RoofPart[] => [
  blot(F, s - 0.1 * h, y, 0.09 * h, 0.42 * h, legs, t, 0.12 * h), blot(F, s + 0.17 * h, y + 0.06 * h, 0.09 * h, 0.36 * h, legs, t, -0.12 * h), blot(F, s + lean * 0.3, y + 0.38 * h, 0.21 * h, 0.36 * h, shirt, t, lean * 0.4),
  blot(F, s - 0.12 * h + lean * 0.6, y + 0.62 * h, 0.07 * h, 0.3 * h, skin, t + 0.01, -0.16 * h), blot(F, s + 0.13 * h + lean * 0.6, y + 0.6 * h, 0.07 * h, 0.28 * h, skin, t + 0.01, 0.18 * h), disc(F, s + lean * 0.75, y + 0.84 * h, 0.085 * h, skin, t - 0.03, t + 0.035),
];
const disc = (F: Face, s: number, y: number, r: number, colour: string, t0: number, t1: number): Solid => F.solid(range(10).map((i) => [s + r * Math.cos((Math.PI * i) / 5), y + r * Math.sin((Math.PI * i) / 5)] as const), t0, t1, colour);

const MAIN = frame(bEf, bWf), KAFE = frame(cEf, cWf), CANT = frame([BODY.a0, N], [ROOF.w, U.n]);
const HARBORD: RoofPart[] = [
  ...bay3(CORNER.bay, GLASS), ...bay3(CAFE.bay, GLASS),
  ...(['FIND', 'YOUR', 'FIT'] as const).flatMap((t, i) => {
    const w = (MAIN.length - 0.6) / 3, s = 0.3 + (i + 0.5) * w;
    return [bar(MAIN, s - w / 2 + 0.05, s + w / 2 - 0.05, 0.6, 3.06, 0.23, PAPER, 0.1), ...nearOnly([...lettering(MAIN, s - textWidth(t, 0.44) / 2, 2.42, 0.44, t, '#26282b', { bold: 0.2, t: 0.22, deep: 0.05 }), blot(MAIN, s, 0.75, w * 0.78, 0.7, ['#a9b8c0', '#7fb2cf', '#c9ab6d'][i]!, 0.24), ...player(MAIN, s, 0.68, 1.6, ['#4d5b66', '#d6824f', '#2c2d30'][i]!, ['#26282b', '#3a4a66', '#4d5b66'][i]!, ['#c79677', '#8a5a40', '#d8a184'][i]!, 0.26, i ? 0.12 : 0.3)])];
  }),
  ...entrance(frame(door[1], door[2]), LOW, 4), ...((F: Face) => [bar(F, 0, F.length, LOW, 3.7, 0.3, CONCRETE), ...steel(F, 0, F.length, 3.7, SOFFIT - 0.03, [[0.4, F.length / 2 - 0.12, 4.05, 5.8], [F.length / 2 + 0.12, F.length - 0.4, 4.05, 5.8]])])(frame(door[1], door[2])), ...entrance(frame(ways.w[0], ways.w[1]), LOW, 4), ...entrance(frame(ways.e[0], ways.e[1]), LOW, 4),
  ...leaves(frame([CORNER.east, N], door[0]), 1.45, 1.6, 2.4), ...leaves(frame(CORNER.jamb, [CORNER.west, N]), 3.8, 2.0, 2.45), ...leaves(frame([UNDERCROFT.east, N], [UNDERCROFT.east, UNDERCROFT.band]), 1.6, 1.7, 2.45), ...leaves(frame([UNDERCROFT.west, UNDERCROFT.band], [UNDERCROFT.west, N]), 1.6, 1.7, 2.45),
  bar(KAFE, 0.4, KAFE.length - 0.4, 3.12, 3.5, 0.24, '#1f1f20', 0.1), ...nearOnly(lettering(KAFE, KAFE.length / 2 - textWidth('SECOND CUP', 0.24) / 2, 3.2, 0.24, 'SECOND CUP', '#f0eeea', { bold: 0.22, t: 0.23, deep: 0.05 })),
  ...nearOnly([bar(KAFE, 2.0, 2.12, 0.1, 2.75, 0.24, RED, 0.1), bar(KAFE, 3.9, 4.02, 0.1, 2.75, 0.24, RED, 0.1), bar(KAFE, 2.96, 3.06, 0.1, 2.65, 0.24, RED, 0.1), bar(KAFE, 2.0, 4.02, 2.62, 2.78, 0.24, RED, 0.1), bar(KAFE, 0.5, KAFE.length - 0.5, 3.88, 3.95, 0.5, '#b9b9b4', 0.42), ...range(4).map((i) => bar(KAFE, 0.9 + i * 1.4, 1.06 + i * 1.4, 3.62, 3.86, 0.6, RAIL, 0.4))]),
  box(NOTCH.a0 - 0.02, N, NOTCH.a1 + 0.02, NOTCH.b + 0.05, SOFFIT, NOTCH.y0, CONCRETE), box(NOTCH.a0 - 0.02, N, NOTCH.a1 + 0.02, NOTCH.b + 0.05, NOTCH.y1, T, CONCRETE),
  ...((F: Face) => steel(F, F.length - 4.3, F.length - 0.9, NOTCH.y0 + 0.02, NOTCH.y1 - 0.02, [[F.length - 4.0, F.length - 1.2, NOTCH.y0 + 0.35, NOTCH.y1 - 0.3]]))(frame([NOTCH.a1, NOTCH.b], [NOTCH.a0, NOTCH.b])),
  ...((F: Face) => steel(F, 0, F.length, 3.84, SOFFIT - 0.03, range(6).map((i) => [0.3 + i * 2.97, 0.3 + i * 2.97 + 2.6, 4.12, 5.75] as const)))(frame([UNDERCROFT.east, UNDERCROFT.band], [UNDERCROFT.west, UNDERCROFT.band])),
  ...[21.7, 15.6].map((a) => box(a - 0.24, UNDERCROFT.band + 0.05, a + 0.24, UNDERCROFT.band + 0.75, 0, LOW, CONCRETE)),
  ...((F: Face) => steel(F, F.length - 3.1, F.length - 0.6, 0.05, LOW - 0.05, [[F.length - 2.7, F.length - 1.0, 0.75, 2.25]]))(frame(back[1], back[0])),
  ...words(FN, sN(-32.95), 9.12, 0.43, '55 Harbord St.', '#2b3040', { deep: 0.1, t: 0 }),
  ...nearOnly([bar(FN, sN(30.6), sN(29.2), 1.0, 1.55, 0.1, '#c9c3b6'), bar(FN, sN(28.55), sN(28.1), 3.72, 3.92, 0.5, PAPER), bar(FN, sN(9.6), sN(9.1), 3.72, 3.92, 0.5, PAPER)]),
  ...nearOnly(railing(FN, sN(6.2), sN(-32.3), -0.5, T, 0.95, RAIL, 1.75).filter((_, i) => i !== 1).concat(FN.slab(sN(6.2), sN(-32.3), -0.56, -0.5, T + 0.5, 0.05, RAIL))),
  bar(CANT, 2.75, 5.35, 1.15, 9.95, 0.1, CREAM),
  ...nearOnly([
    ...player(CANT, 4.35, 5.75, 2.1, '#4f7d4a', '#3f8f86', '#6d4a35', 0.11, 0.1), ...player(CANT, 3.35, 6.4, 1.2, '#f2f0e6', '#7cc0c4', '#b98563', 0.11, -0.15), ...player(CANT, 4.85, 6.9, 0.95, '#3f62ae', '#2f4d94', '#4a6fb8', 0.11, 0.2), ...player(CANT, 3.4, 5.0, 1.1, '#c8a4cf', '#a986b8', '#d8a184', 0.11, 0.15), ...player(CANT, 4.95, 5.0, 0.9, '#4668b4', '#3a52a0', '#6b86c4', 0.11, -0.1),
    ...player(CANT, 3.5, 8.45, 1.1, '#58a7a0', '#3f8f86', '#c79677', 0.11, 0.2), ...player(CANT, 4.75, 8.4, 1.15, '#efa03c', '#4668b4', '#b98563', 0.11, -0.2), ...player(CANT, 3.3, 7.45, 0.9, '#f2f0e6', '#5d4fa3', '#c79677', 0.11, 0.1),
    disc(CANT, 4.05, 7.75, 0.17, '#d9532f', 0.1, 0.15), disc(CANT, 4.95, 7.95, 0.24, '#26282b', 0.1, 0.15), disc(CANT, 3.95, 8.2, 0.2, '#e25f3a', 0.1, 0.15),
    ...lettering(CANT, 4.05 - textWidth('ATHLETIC', 0.34) / 2, 3.95, 0.34, 'ATHLETIC', '#3a52a0', { bold: 0.24, t: 0.09, deep: 0.05 }), ...lettering(CANT, 4.05 - textWidth('CENTRE', 0.34) / 2, 3.45, 0.34, 'CENTRE', '#3a52a0', { bold: 0.24, t: 0.09, deep: 0.05 }),
    blot(CANT, 4.05, 2.1, 2.55, 0.45, '#8fd0d2', 0.11), blot(CANT, 3.7, 2.3, 0.7, 0.5, '#e4533c', 0.13, 0.1), blot(CANT, 4.6, 2.3, 0.7, 0.5, '#d9486a', 0.13, -0.1),
  ]),
];
const ENDWINDOWS: RoofPart[] = ([[[W, U.n], [ROOF.w, U.n], 1], [[ROOF.w, U.s], [W, U.s], 0], [[ROOF.e, U.s], [EAST, U.s], 2], [[EAST, U.n], [ROOF.e, U.n], 3]] as const).flatMap(([, , k]) => {
  const F = k === 1 ? frame([ROOF.w, U.n], [W, U.n]) : k === 0 ? frame([W, U.s], [ROOF.w, U.s]) : k === 2 ? frame([ROOF.e, U.s], [EAST, U.s]) : frame([EAST, U.n], [ROOF.e, U.n]);
  const s = k === 1 || k === 2 ? 0.1 : F.length - 1.3;
  return steel(F, s, s + 1.2, 7.3, 9.85, [[s + 0.12, s + 1.08, 7.42, 9.73]], { out: 0.1, r: 0.03 });
});

const FW = frame([W, U.n], [W, U.s]), sW = (b: number): number => b - U.n;
const G: readonly [AB, AB, AB, AB] = [[-43.6, -31.02], [-39.4, -32.88], [-38.6, -28.55], [-42.85, -27.72]], GY = 3.25;
const gallery = (p: AB, q: AB): RoofPart[] => { const F = frame(p, q), w = F.length / 4; return [{ ...bar(F, 0, F.length, 4.42, SOFFIT - 0.06, 0.08, '#6b4c3d'), glass: GLASS, bands: range(4).map((i) => ({ from: F.at3((i + 0.5) * w, 0.08, 4.5), to: F.at3((i + 0.5) * w, 0.08, SOFFIT - 0.2), width: w - 0.14 })) }]; };
const upperBlock = (b0: number, b1: number, deep: number): RoofPart => box(W, b0 - 0.02, W + deep + 0.05, b1 + 0.02, SOFFIT, T, CONCRETE);
const louvred = (b0: number, b1: number, plain = 0): RoofPart[] => {
  const F = frame([W + LOUVRES.deep, b0], [W + LOUVRES.deep, b1]), y0 = LOUVRES.y;
  return [bar(F, 0, F.length, y0, SOFFIT, 0.16, LOUVRE), { type: 'scoreLines', dir: 'courses', pitch: 0.2, width: 0.085, out: 0.03, colour: SLAT, faces: [[F.at3(0.5, 0.16, y0 + 0.15), F.at3(F.length - 0.5 - plain, 0.16, y0 + 0.15), F.at3(F.length - 0.5 - plain, 0.16, SOFFIT - 0.2), F.at3(0.5, 0.16, SOFFIT - 0.2)]] },
    box(W - 0.06, b0 + 0.02, W + LOUVRES.deep, b1 - 0.02, y0 - 0.02, y0 + 0.09, COPING), box(W + 0.02, b0, W + LOUVRES.deep, b1, SOFFIT - 0.05, SOFFIT + 0.02, PLANKS)];
};
const [L1, L2, L3] = LOUVRES.at, [Q2, Q3] = PORCHES.at, D = PORCHES.deep;
const porch = ([b0, b1]: readonly [number, number]): RoofPart[] => [
  box(W, b0 - 0.02, W + D + 0.05, b1 + 0.02, LOW, LOUVRES.y, CONCRETE), box(W + LOUVRES.deep, b0 - 0.02, W + D + 0.05, b1 + 0.02, LOUVRES.y, SOFFIT, CONCRETE), upperBlock(b0, b1, D), box(W, b0, W + D + 0.02, b1, 0, FLOOR, CONCRETE),
];
const backOf = ([b0, b1]: readonly [number, number]): Face => frame([W + D, b0], [W + D, b1]);
const PLANTERS: RoofPart[] = [
  { type: 'block', outline: circle(ab(...ROUND.at), ROUND.r, 16), y: 0, height: ROUND.top, colour: CONCRETE }, ...nearOnly([{ type: 'block' as const, outline: circle(ab(...ROUND.at), ROUND.r - 0.25, 16), y: ROUND.top - 0.05, height: 0.12, colour: SOIL }]), { type: 'block', outline: circle(ab(...ROUND.at), ROUND.r - 0.6, 12), y: ROUND.top, height: 0.35, colour: HEDGE },
  block([[W, -10.2], [-49.3, -10.2], [-49.75, -9.6], [-49.75, 3.2], [W, 3.2]], 0, 0.62, CONCRETE), block([[W, -9.95], [-49.2, -9.95], [-49.65, -9.5], [-49.65, 2.9], [W, 2.9]], 0.55, 1.35, HEDGE),
  block([[W, 11.9], [-48.0, 11.9], [-49.6, 14.2], [-49.6, 18.6], [-48.6, 20.0], [W, 20.0]], 0, 0.5, CONCRETE), block([[W, 12.2], [-47.9, 12.2], [-49.35, 14.3], [-49.35, 18.5], [-48.5, 19.7], [W, 19.7]], 0.42, 0.8, HEDGE),
  ...nearOnly(range(26).map((i) => { const a = -47.2 - ((i * 7) % 10) * 0.2, b = 13.6 + i * 0.2, r = 0.12 + (i % 3) * 0.05; return box(a - r, b - r, a + r, b + r, 0.78, 0.9 + (i % 4) * 0.05, ['#c07f35', '#d8cfd6', '#8f9a4a', '#b98a9e', '#c98a3a'][(i * 3) % 5]!); })),
];
const handrail = (p: AB, y0: number, q: AB, y1: number): RoofPart[] => {
  const at = (r: AB, y: number): CrystalPoint[] => [[-0.03, -0.03], [0.03, -0.03], [0.03, 0.03], [-0.03, 0.03]].map(([x, z]) => { const c = ab(...r); return [c[0] + x!, y, c[1] + z!]; });
  return nearOnly([{ type: 'crystal', colour: RAIL, corners: [...at(p, y0 + 0.88), ...at(p, y0 + 0.95), ...at(q, y1 + 0.88), ...at(q, y1 + 0.95)] }, ...[[p, y0], [q, y1]].map(([r, y]): RoofPart => ({ type: 'crystal', colour: RAIL, corners: [...at(r as AB, (y as number) - 0.02), ...at(r as AB, (y as number) + 0.9)] }))]);
};
const POSTERS = ['#bfe0e4', '#e9e3d2', '#3f8fb5', '#e8e6df'] as const;
const SPADINA: RoofPart[] = [
  block(G, GY, SOFFIT - 0.05, CONCRETE), ...gallery(G[0], G[3]), ...gallery(G[2], G[1]),
  ...((F: Face) => [...steel(F, 0.05, F.length - 0.06, 0.05, 3.6, [[0.3, F.length / 2 - 0.12, 0.8, 2.5], [F.length / 2 + 0.12, F.length - 0.3, 0.8, 2.5]]), bar(F, F.length - 0.55, F.length - 0.06, 3.65, SOFFIT - 0.1, 0.1, LOUVRE)])(frame(CORNER.south[2], CORNER.portal[1])),
  ...louvred(...L1), ...louvred(...L2), ...louvred(...L3, 2.2), upperBlock(L1[0], L1[1], LOUVRES.deep), upperBlock(Q3[1], L3[1], LOUVRES.deep), ...porch(Q2), ...porch(Q3),
  ...range(STEPS).map((i) => block(landing(i).map(([a, b], k) => [k === 0 || k === 3 ? a + 0.05 : a, b] as AB), 0, (FLOOR * (STEPS - i)) / STEPS, i % 2 ? '#c2bbad' : '#bcb5a7')),
  ...handrail([-49.0, 3.5], FLOOR, [-50.35, 3.5], 0), ...handrail([-49.0, 6.9], FLOOR, [-50.35, 7.45], 0), ...handrail([-47.15, 9.35], FLOOR, [-47.6, 10.75], 0),
  ...((F: Face) => [...entrance(wall([W + D, Q3[0] + 0.6], [W + D, Q3[0] + 2.6], [0, 8]), LOW - FLOOR - 0.02, 2, BRONZE, FLOOR), bar(F, 2.9, 6.3, FLOOR, LOW, 0.5, CONCRETE), ...nearOnly([bar(F, 4.4, 4.8, 2.0, 2.2, 0.53, PAPER)])])(backOf(Q3)),
  ...((F: Face) => steel(F, 0, F.length, 0.3, LOW - 0.02, [[0.35, 2.55, 1.0, 2.45], [2.95, 5.2, 1.0, 2.45]]))(frame([W + 0.35, 11.4], [W + 0.35, Q3[1]])), box(W + 0.35, 11.4, W + D, Q3[1], 0, LOW, CONCRETE),
  ...((F: Face) => leaves(F, 1.6, 1.0, 2.1, 1, FLOOR))(backOf(Q2)),
  ...((F: Face, s0: number) => { const w = (L1[1] - L1[0]) / 4; return [bar(F, s0, s0 + 4 * w, 0.08, 2.55, 0.12, RED), ...range(4).flatMap((i): RoofPart[] => { const s = s0 + (i + 0.5) * w, t = 0.12; return [F.solid([[s - w / 2 + 0.35, 0.42], [s + w / 2 - 0.35, 0.42], [s + w / 2 - 0.17, 0.6], [s + w / 2 - 0.17, 2.05], [s + w / 2 - 0.35, 2.23], [s - w / 2 + 0.35, 2.23], [s - w / 2 + 0.17, 2.05], [s - w / 2 + 0.17, 0.6]], 0.05, t + 0.03, POSTERS[i]!),
    ...nearOnly([blot(F, s - 0.55, 1.75, 1.1, 0.16, NAVY, t + 0.04), blot(F, s - 0.65, 1.5, 0.9, 0.14, '#d9603a', t + 0.04), ...player(F, s + 0.45, 0.62, 1.4, ['#e88a4a', '#4a5aa0', '#e9e4da', '#d8a23c'][i]!, ['#33507a', '#26282b', '#26282b', '#a8483a'][i]!, ['#b98563', '#d8a184', '#d8a184', '#6d4a35'][i]!, t + 0.04, 0.2), blot(F, s, 0.48, 1.9, 0.16, ['#5aa9c4', '#d9c9a4', '#2c6d94', '#e0a64a'][i]!, t + 0.045)])]; })]; })(FW, sW(L1[0])),
  ...leaves(FW, sW(26.45), 1.9, 2.35),
  ...PLANTERS,
];

const FS = frame([BODY.a0, S], [BODY.a1, S]), sS = (a: number): number => a - BODY.a0;
const mover = (F: Face): RoofPart[] => [bar(F, 0.7, 7.5, 7.7, 10.05, 0.1, '#1f4f96'), bar(F, 0.7, 7.5, 7.7, 8.0, 0.105, NAVY), ...words(F, 1.05, 8.72, 0.72, 'How we move.', '#f3f4f2', { bold: 0.2, t: 0.09, deep: 0.05 }),
  ...nearOnly([blot(F, 2.3, 8.05, 0.1, 0.5, '#4a93c9', 0.11, -0.5), blot(F, 2.7, 8.05, 0.1, 0.55, '#4a93c9', 0.11, 0.35), blot(F, 4.3, 9.55, 0.1, 0.4, '#4a93c9', 0.11, 0.5), blot(F, 6.55, 8.1, 0.1, 0.5, '#4a93c9', 0.11, 0.25), disc(F, 7.05, 8.3, 0.24, '#e8794a', 0.09, 0.15), blot(F, 1.25, 9.72, 0.7, 0.12, '#e8eaf0', 0.12)])];
const CLASSIC: RoofPart[] = [
  ...mover(frame([ROOF.w, U.s], [BODY.a0, S])), ...mover(frame([BODY.a1, S], [ROOF.e, U.s])),
  ...leaves(frame([LONG.a1, LONG.b], [LONG.a1, S]), 1.55, 2.0, 2.4),
  ...((F: Face, o: number) => steel(F, o - 10.35, o + 5.75, 7.6, 10.05, ([[-9.85, -5.3], [-4.95, -0.3], [0.7, 5.15]] as const).map(([a, b]) => [o + a, o + b, 8.2, 9.75, 1] as const).flatMap(([a, b, c, d]) => [[a, (a + b) / 2 - 0.05, c, d], [(a + b) / 2 + 0.05, b, c, d]] as const)))(FS, sS(0)),
  ...((F: Face) => [...steel(F, 0, F.length, 0.1, SOFFIT - 0.05, [[0.35, F.length - 0.35, 3.5, 5.5, 3], [0.35, F.length - 0.35, 1.05, 3.05, 3]]), { type: 'scoreLines' as const, dir: 'courses' as const, pitch: 0.14, width: 0.06, out: 0.03, colour: SLAT, faces: [[F.at3(0.35, 0.14, 0.25), F.at3(F.length - 0.35, 0.14, 0.25), F.at3(F.length - 0.35, 0.14, 0.9), F.at3(0.35, 0.14, 0.9)]] }])(frame([LOADING.wall[0], LOADING.back], [LOADING.a1, LOADING.back])),
  ...((F: Face) => [bar(F, 0, F.length, 4.9, SOFFIT - 0.06, 0.14, '#a39d92'), bar(F, 0.2, F.length - 0.2, 1.75, 4.75, 0.1, '#6d4436'), { type: 'scoreLines' as const, dir: 'courses' as const, pitch: 0.2, width: 0.09, out: 0.03, colour: '#3f241c', faces: [[F.at3(0.28, 0.1, 1.8), F.at3(F.length - 0.28, 0.1, 1.8), F.at3(F.length - 0.28, 0.1, 4.7), F.at3(0.28, 0.1, 4.7)]] }])(frame(LOADING.box[0], LOADING.box[1])),
  ...leaves(frame([LOADING.a1, LOADING.back], LOADING.box[0]), 1.6, 1.4, 2.4, 1),
  ...((F: Face) => steel(F, 0, F.length, 3.84, SOFFIT - 0.03, range(6).map((i) => [0.32 + i * 2.8, 0.32 + i * 2.8 + 2.42, 4.15, 5.75] as const)))(frame([SOUTH.a0, SOUTH.band], [SOUTH.a1, SOUTH.band])),
  ...entrance(frame(SOUTH.doors[0], SOUTH.doors[1]), LOW, 4),
  ...((F: Face) => [...steel(F, 0.15, 3.75, 0.05, LOW - 0.03, [[0.55, 3.35, 0.9, 2.2]]), bar(F, 8.3, 9.3, 0.05, LOW - 0.05, 0.1, '#7a3327'), { type: 'scoreLines' as const, dir: 'courses' as const, pitch: 0.2, width: 0.09, out: 0.03, colour: SLAT, faces: [[F.at3(8.35, 0.1, 0.1), F.at3(9.25, 0.1, 0.1), F.at3(9.25, 0.1, LOW - 0.1), F.at3(8.35, 0.1, LOW - 0.1)]] }, bar(F, 9.35, 9.75, 0, LOW, 0.7, CONCRETE), ...leaves(F, 10.8, 1.5, 2.15, 1), bar(F, 9.9, F.length, 2.3, LOW, 0.08, '#8c3527')])(frame(SOUTH.turn, [SOUTH.a1, SOUTH.back])),
  ...leaves(frame([SOUTH.a0, S], [SOUTH.a0, SOUTH.band]), 1.7, 1.9, 2.4), ...leaves(frame([SOUTH.a1, SOUTH.band], [SOUTH.a1, S]), 1.9, 1.9, 2.4),
  { type: 'block', outline: circle(ab(24.2, 34.4), 2.3, 18), y: 0.18, height: 0.3, colour: '#c2bcae' }, { type: 'block', outline: circle(ab(24.2, 34.4), 1.7, 14), y: 0, height: 0.2, colour: CONCRETE },
  ...nearOnly(railing(FS, sS(-32.5), sS(-27.5), -0.5, T, 0.95, RAIL, 1.25)),
];

const BX = EAST - BOXES.pier;
const BESIDE: RoofPart[] = [
  ...cap([[EAST - 0.03, BOXES.n], [cant(BOXES.n, 'e') + 0.1, BOXES.n]], BOXES.top - 0.12, BOXES.top + 0.12, 0.3, 0.04, COPING), ...cap([[cant(BOXES.s, 'e') + 0.1, BOXES.s], [EAST - 0.03, BOXES.s]], BOXES.top - 0.12, BOXES.top + 0.12, 0.3, 0.04, COPING),
  block([[cant(BOXES.n, 'e') + 0.35, BOXES.n + 0.2], [EAST - 0.05, BOXES.n + 0.2], [EAST - 0.05, U.n], [ROOF.e, U.n]], BOXES.top - 0.05, BOXES.top + 0.04, DECK), block([[ROOF.e, U.s], [EAST - 0.05, U.s], [EAST - 0.05, BOXES.s - 0.2], [cant(BOXES.s, 'e') + 0.35, BOXES.s - 0.2]], BOXES.top - 0.05, BOXES.top + 0.04, DECK),
  block([[cant(BOXES.n, 'e'), BOXES.n + 0.05], [BX, BOXES.n + 0.05], [BX, U.n], [ROOF.e, U.n]], BOXES.head - 0.05, BOXES.head + 0.02, '#8f8a80'), block([[ROOF.e, U.s], [BX, U.s], [BX, BOXES.s - 0.05], [cant(BOXES.s, 'e'), BOXES.s - 0.05]], BOXES.head - 0.05, BOXES.head + 0.02, '#8f8a80'),
  ...((F: Face) => [...leaves(F, 1.1, 1.9, 2.3), ...leaves(F, 3.15, 1.9, 2.3)])(frame([BX, U.n], [ROOF.e, U.n])),
  ...((F: Face) => [...leaves(F, 0.75, 1.1, 2.3, 1), ...leaves(F, 2.05, 1.2, 2.3, 1), ...leaves(F, 3.4, 1.2, 2.3, 1)])(frame([ROOF.e, U.s], [BX, U.s])),
  ...((F: Face) => [bar(F, 0.3, F.length - 0.35, 4.15, 5.3, 0.08, '#a8483a'), { type: 'scoreLines' as const, dir: 'courses' as const, pitch: 0.19, width: 0.08, out: 0.03, colour: '#4c1c14', faces: [[F.at3(0.35, 0.08, 4.2), F.at3(F.length - 0.4, 0.08, 4.2), F.at3(F.length - 0.4, 0.08, 5.25), F.at3(0.35, 0.08, 5.25)]] }])(frame([ROOF.e, U.s], [EAST, U.s])),
];
const PORTHOLES: RoofPart[] = nearOnly(FINS.flatMap(([a0, a1]) => ([[U.n, -1], [U.s, 1]] as const).map(([b, d]): RoofPart => { const c = b + d * 3.55; return { type: 'crystal', colour: RED, corners: [a0 - 0.04, a1 + 0.04].flatMap((a) => range(10).map((i) => p3([a, c + 0.36 * Math.cos((Math.PI * i) / 5)], T + 0.75 + 0.36 * Math.sin((Math.PI * i) / 5)))) }; })));
const FINLINES: RoofPart = { type: 'scoreLines', dir: 'courses', pitch: LIFT, width: 0.05, out: 0.03, colour: JOINT, faces: finFaces };

const DOORS: DoorSpec[] = ([[...mid(door[1], door[2]), 3.2], [...mid(...SOUTH.doors), 3.6]] as const).map(([a, b, width]) => ({ wall: ab(a, b), width, height: 2.1, shape: 'rect' }));

export default {
  osm: 'w8106022',
  name: 'Warren Stevens Building',
  wall: CONCRETE,
  roof: DECK,
  trim: COPING,
  glass: GLASS,
  style: 'blank',
  doors: DOORS,
  roofParts: [...JOINTS, ...FASCIA, ...FINPARTS, FINLINES, ...RED_WALLS, ...COLLECTORS, ...LEDGES, ...ROOFTOP, ...CEILINGS, ...HARBORD, ...ENDWINDOWS, ...SPADINA, ...CLASSIC, ...BESIDE, ...PORTHOLES],
} satisfies BuildingProfile;
