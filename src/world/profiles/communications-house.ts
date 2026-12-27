import type { LocalXZ, BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { RunsFace, RunsOpening } from '../appearance/parts/brick-runs.ts';
import { ab, corner, DEEP, E, ENTRANCES, FLOOR, LONG, N, ROOF, S, SOFFIT, W, wall, type AB } from './kit/communications-house-plan.ts';
import { GLYPHS, lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { bar, disc, forward, outer, piecesOn, range } from './kit/newman-centre-pieces.ts';
import type { Face } from './kit/stonework.ts';


const BRICK = '#68534a', MORTAR = '#a3998b', DARK_BRICK = '#59473f', PALE_BRICK = '#725a4e';
const LIMESTONE = '#a69e92', STONE_JOINT = '#898072', WORN = '#988e7f', LETTER = '#51493f', CONCRETE = '#958c7d';
const FRAME = '#b6b7b5', OLD_FRAME = '#8f8776', SASH = '#cbccc7', PANEL = '#747473', GLASS = '#38423f';
const METAL = '#5d5d62', RIB = '#44454b', TRIM_METAL = '#54555b', SOFFIT_DARK = '#33333a';
const ALU = '#a5a6a6', DOOR_GLASS = '#262d2e', SIGN = '#909395', INK = '#3a3f45', NOTICE = '#d9d9d6', RED = '#b04a42', YELLOW = '#cfa62a', IRON = '#26272a', CABINET = '#63686b', DUCT = '#9a9c9c';
const MEMBRANE = '#b3aea5', AIR_DUCT = '#b4b8bc', UNIT = '#c9bda9', UNIT_LINE = '#a3977f';

const EAST = wall([E, S], [E, N], [0, 0]), NORTH = wall([E, N], [W, N], [0, 0]), WEST = wall([W, N], [W, S], [0, 0]), SOUTH = wall([W, S], [E, S], [0, 0]);
const flip = (F: Face, p: number, q: number): [number, number] => [F.length - Math.max(p, q), F.length - Math.min(p, q)];
const e = (n0: number, n1: number): [number, number] => flip(EAST, n0, n1), w = (s0: number, s1: number): [number, number] => flip(WEST, s0, s1);

const solids: RoofPart[] = [], fine: RoofPart[] = [], white: StripWindow[] = [], small: StripWindow[] = [], lights: StripWindow[] = [], doors: StripWindow[] = [];
const openings = new Map<Face, RunsOpening[]>([EAST, NORTH, WEST, SOUTH].map((F) => [F, []]));
const leave = (F: Face, u0: number, u1: number, y0: number, y1: number): void => { openings.get(F)?.push({ u0, u1, y0, y1 }); };
const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, glass?: string): StripWindow => ({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(glass ? { glass } : {}) });

const FLOORS = [{ y0: 2.66, y1: 4.43, g0: 2.84, g1: 4.27, bar: 3.31, hood: 4.44 }, { y0: 5.93, y1: 7.66, g0: 6.1, g1: 7.5, bar: 6.52, hood: 7.68 }] as const;
const OUT = 0.15;
function single(F: Face, s0: number, s1: number, f: (typeof FLOORS)[number], frame = FRAME): void {
  const j = 0.12;
  solids.push(bar(F, s0, s0 + j, f.y0, f.y1, OUT, frame), bar(F, s1 - j, s1, f.y0, f.y1, OUT, frame), bar(F, s0 + j, s1 - j, f.y1 - 0.12, f.y1, OUT, frame), bar(F, s0 - 0.01, s1 + 0.01, f.y0, f.y0 + 0.12, OUT + 0.03, frame));
  white.push(pane(F, s0 + j, s1 - j, f.y0 + 0.12, f.y1 - 0.12));
  fine.push(bar(F, s0 + j, s1 - j, f.bar - 0.055, f.bar + 0.055, 0.1, SASH, 0), bar(F, s0 + j + 0.05, s0 + j + 0.12, f.y0 + 0.14, f.bar, 0.1, SASH, 0), bar(F, s1 - j - 0.12, s1 - j - 0.05, f.y0 + 0.14, f.bar, 0.1, SASH, 0), bar(F, s0 + j, s1 - j, f.y0 + 0.12, f.y0 + 0.22, 0.1, SASH, 0));
  leave(F, s0, s1, f.y0, f.y1);
}
interface Cell { m: number; kind: 'light' | 'vent' | 'panel' }
function ribbon(F: Face, s0: number, s1: number, f: (typeof FLOORS)[number], cells: readonly Cell[], frame: string, foot: number): void {
  const j = 0.1, room = s1 - s0 - 2 * j, k = room / cells.reduce((t, c) => t + c.m, 0);
  solids.push(bar(F, s0, s0 + j, f.y0, f.hood, OUT, frame), bar(F, s1 - j, s1, f.y0, f.hood, OUT, frame), bar(F, s0 - 0.05, s1 + 0.05, f.hood - 0.13, f.hood + 0.03, 0.2, CONCRETE), bar(F, s0, s1, foot, f.g0 + 0.02, 0.2, CONCRETE));
  let s = s0 + j;
  for (const { m, kind } of cells) {
    const t = s + m * k;
    if (kind === 'panel') solids.push(bar(F, s, t, f.g0, f.hood - 0.1, 0.045, PANEL));
    else {
      lights.push(pane(F, s, t, f.g0, f.hood - 0.12));
      fine.push(bar(F, s, t, f.bar - 0.035, f.bar + 0.035, 0.1, SASH, 0));
      if (kind === 'vent') fine.push(bar(F, s + 0.03, s + 0.1, f.g0, f.bar, 0.11, SASH, 0), bar(F, t - 0.1, t - 0.03, f.g0, f.bar, 0.11, SASH, 0), bar(F, s + 0.03, t - 0.03, f.g0 + 0.02, f.g0 + 0.12, 0.11, SASH, 0), bar(F, s + 0.03, t - 0.03, f.bar - 0.1, f.bar, 0.11, SASH, 0));
    }
    s = t;
  }
  leave(F, s0, s1, foot, f.hood + 0.03);
}
const L = (m: number): Cell => ({ m, kind: 'light' }), V = (m: number): Cell => ({ m, kind: 'vent' }), P = (m: number): Cell => ({ m, kind: 'panel' });

for (const f of FLOORS) {
  for (const n of [0.88, 3.83, 6.79, 30.87, 33.83, 36.79]) single(EAST, ...e(n, n + 1.75), f);
  ribbon(EAST, ...e(9.7, 29.64), f, [L(1.17), L(1.17), P(0.88), V(1.6), L(1.6), L(1.6), V(1.6), P(0.16), V(1.6), L(1.6), L(1.6), V(1.6), P(0.88), L(1.17), L(1.17)], FRAME, f === FLOORS[0] ? 2.62 : 5.94);
  for (const s of [1.09, 3.93, 6.76, 9.6]) single(NORTH, s, s + 1.74, f);
  for (const s of [1.37, 4.35, 7.33]) { single(WEST, ...w(s, s + 1.7), f, OLD_FRAME); single(WEST, ...w(LONG - s - 1.7, LONG - s), f, OLD_FRAME); }
  ribbon(WEST, ...w(10.27, 30.1), f, [L(1.5), V(1.5), P(0.12), V(1.64), L(1.64), V(1.64), L(1.64), P(0.12), L(1.64), V(1.64), L(1.64), V(1.64), P(0.12), L(1.5), V(1.5)], OLD_FRAME, f === FLOORS[0] ? 2.68 : 5.94);
}
single(SOUTH, 9.65, 11.4, FLOORS[0]);

function basement(F: Face, s0: number, s1: number, ats: readonly (readonly [number, number])[], o: { frame?: string; post0?: boolean; post1?: boolean } = {}): void {
  const y0 = 0.5, y1 = 1.07;
  solids.push(bar(F, s0, s1, y1, 1.2, 0.13, CONCRETE), bar(F, s0, s1, 0.36, y0, 0.13, CONCRETE), bar(F, s0, s1, y0, y1, 0.05, PANEL));
  if (o.post0 ?? true) solids.push(bar(F, s0, s0 + 0.13, y0, y1, 0.125, CONCRETE));
  if (o.post1 ?? true) solids.push(bar(F, s1 - 0.13, s1, y0, y1, 0.125, CONCRETE));
  for (const [u, v] of ats) small.push(pane(F, u, v, y0, y1));
  leave(F, s0, s1, 0.36, 1.2);
}
basement(EAST, ...e(0, 9.62), [e(1.2, 2.72), e(4.04, 5.56), e(6.9, 8.33)]);
basement(EAST, ...e(29.75, LONG + 0.05), [e(31.03, 32.6), e(33.89, 35.47), e(36.8, 38.33)]);
basement(NORTH, 0, NORTH.length, [[1.68, 3.13], [4.23, 5.66], [6.79, 8.28], [9.42, 10.9]]);
basement(SOUTH, 9.1, SOUTH.length, [[9.25, 12.3]]);
basement(WEST, ...w(5.98, 33.9), range(9).map((i) => w(7.4 + i * 2.95, 8.87 + i * 2.95)));
small.push(pane(WEST, ...w(1.58, 2.78), 0.42, 1.03));
leave(WEST, ...w(1.58, 2.78), 0.42, 1.03);
fine.push(...[bar(WEST, ...w(1.53, 2.83), 0.35, 0.43, 0.12, OLD_FRAME)]);

const FACE = 0.12, SQUARES = range(8).map((i) => 14.11 + i * 1.538), HALF = 0.37, SQ0 = 0.35, SQ1 = 1.07;
const [NE, SE] = ENTRANCES;
{
  const from = NE.n1 - 0.07, to = SE.n0 + 0.07, top = 2.64;
  solids.push(bar(EAST, ...e(from, to), 0, SQ0, FACE, LIMESTONE), bar(EAST, ...e(from, to), SQ1, top, FACE, LIMESTONE));
  [from, ...SQUARES].forEach((n, i) => solids.push(bar(EAST, ...e(i === 0 ? from : n + HALF, i < 8 ? SQUARES[i]! - HALF : to), SQ0, SQ1, FACE, LIMESTONE)));
  for (const n of SQUARES) { small.push(pane(EAST, ...e(n - HALF, n + HALF), SQ0, SQ1)); fine.push(bar(EAST, ...e(n - HALF - 0.04, n + HALF + 0.04), SQ0 - 0.06, SQ0, FACE + 0.03, WORN, 0.02)); }
  leave(EAST, ...e(NE.n0, SE.n1), 0, 2.7);
  const F = forward(EAST, FACE), quad = (n0: number, n1: number, y0: number, y1: number) => { const [a, b] = e(n0, n1); return [F.at3(a, 0, y0), F.at3(b, 0, y0), F.at3(b, 0, y1), F.at3(a, 0, y1)]; };
  fine.push(
    { type: 'scoreLines', dir: 'ribs', pitch: 0.769, width: 0.016, out: 0.012, colour: STONE_JOINT, faces: [quad(from, to, 1.13, top)] },
    { type: 'scoreLines', dir: 'ribs', pitch: 1.538, width: 0.016, out: 0.012, colour: STONE_JOINT, faces: [quad(from, to, 0, 0.29)] },
    ...[0.3, 1.99].map((start): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: 99, start, width: 0.018, out: 0.012, colour: STONE_JOINT, faces: [quad(from, to, 0.02, top)] })),
    bar(EAST, ...e(14.6, 25.1), 2.13, 2.42, FACE + 0.015, WORN, 0.05),
  );
  const text = 'COMMUNICATIONS HOUSE', size = 0.23, span = 5.38, space = 0.32, wide = [...text].reduce((t, c) => t + (GLYPHS[c] ? GLYPHS[c].w * size : space), 0), gap = (span - wide) / (text.length - 1);
  let s = e(16.95, 22.33)[0];
  for (const c of text) { if (GLYPHS[c]) fine.push(...lettering(EAST, s, 2.16, size, c, LETTER, { bold: 0.15, t: FACE, deep: 0.05 })); s += (GLYPHS[c] ? GLYPHS[c].w * size : space) + gap; }
}
const entrances: RoofPart[] = [], CEILING = '#a3a9ba';
for (const [i, { n0, n1 }] of ENTRANCES.entries()) {
  const back = E - DEEP, B = wall([back, N + n1], [back, N + n0], [0, 0]), outerJamb = i === 0 ? n0 : n1;
  const lining = (n: number, d: number): RoofPart => ({ type: 'crystal', colour: LIMESTONE, corners: [n, n + d * 0.13].flatMap((m) => [[back - 0.03, m], [E + (n === outerJamb ? 0.13 : 0.1), m]].flatMap(([a, k]) => [0, SOFFIT + (n === outerJamb ? -0.04 : 0)].map((y): [number, number, number] => { const p = ab(a!, N + k!); return [p[0], y, p[1]]; }))) });
  solids.push(lining(n0, 1), lining(n1, -1));
  solids.push(EAST.slab(...e(n0, n1), -DEEP - 0.02, 0.04, SOFFIT - 0.05, 0.06, CEILING));
  entrances.push(EAST.slab(...e(n0 + (i === 0 ? 0.13 : 0.02), n1 - (i === 0 ? -0.1 : 0.13)), -DEEP - 0.05, 0.3, 0, FLOOR, CONCRETE));
  const m = B.length / 2, half = 1.2, t = 0.09, y0 = FLOOR + 0.03, y1 = SOFFIT - 0.05, H = forward(B, 0.05);
  solids.push(bar(H, 0, m - half, FLOOR, y1, 0.02, WORN), bar(H, m + half, B.length, FLOOR, y1, 0.02, WORN));
  for (const k of [-1, 1]) {
    const c = m + (k * half) / 2;
    const u = c - half / 2 + 0.005, v = c + half / 2 - 0.005;
    doors.push(pane(H, u, v, y0, y1));
    fine.push(bar(H, u, u + 0.13, y0, y1, t, ALU, 0), bar(H, v - 0.13, v, y0, y1, t, ALU, 0), bar(H, u, v, y0, y0 + 0.24, t, ALU, 0), bar(H, u, v, y1 - 0.15, y1, t, ALU, 0), bar(H, u, v, 1.23, 1.27, t - 0.01, ALU, 0), bar(H, m + k * 0.13 - 0.03, m + k * 0.13 + 0.03, 1.1, 1.32, t + 0.05, IRON, 0.05), bar(H, c - 0.32, c + 0.32, 1.42, 1.47, 0.075, NOTICE, 0.02));
  }
}

const OLD_WOOD = '#4a3b34', BLACK = '#17181a';
for (const [s0, s1, y0, y1] of [[1.0, 2.55, 2.72, 4.28], [3.5, 5.05, 2.72, 4.28], [0.95, 2.5, 5.95, 7.35], [3.55, 5.1, 5.95, 7.35]] as const) {
  doors.push(pane(SOUTH, s0, s1, y0, y1));
  fine.push(bar(SOUTH, s0 - 0.05, s1 + 0.05, y0 - 0.12, y0, 0.12, OLD_FRAME), bar(SOUTH, s0, s0 + 0.09, y0, y1, 0.09, OLD_WOOD, 0), bar(SOUTH, s1 - 0.09, s1, y0, y1, 0.09, OLD_WOOD, 0), bar(SOUTH, s0, s1, y1 - 0.09, y1, 0.09, OLD_WOOD, 0), bar(SOUTH, (s0 + s1) / 2 - 0.04, (s0 + s1) / 2 + 0.04, y0, y1, 0.09, OLD_WOOD, 0));
  leave(SOUTH, s0, s1, y0 - 0.12, y1);
}
fine.push(bar(SOUTH, 9.65, 11.4, 7.55, 7.66, 0.08, OLD_FRAME), bar(SOUTH, 6.75, 8.35, 7.5, 7.62, 0.08, OLD_FRAME), bar(SOUTH, 6.75, 6.87, 6.0, 7.5, 0.08, OLD_FRAME), bar(SOUTH, 8.23, 8.35, 6.0, 7.5, 0.08, OLD_FRAME), bar(SOUTH, 6.7, 8.4, 5.88, 6.0, 0.1, OLD_FRAME), bar(SOUTH, 6.75, 8.35, 4.32, 4.43, 0.08, OLD_FRAME),
  bar(SOUTH, 1.0, 1.85, 1.08, 1.24, 0.09, FRAME), ...range(5).map((i) => bar(SOUTH, 3.5, 3.68, 0.45 + i * 0.15, 0.54 + i * 0.15, 0.09, FRAME)), bar(SOUTH, 2.95, 3.07, 0.9, 1.2, 0.09, NOTICE));
solids.push(bar(SOUTH, 6.35, 7.3, 0.7, 2.95, 0.07, BLACK), bar(SOUTH, 1.08, 1.78, 0, 1.08, 0.07, BLACK), bar(SOUTH, 6.3, 7.35, 0.6, 0.7, 0.11, OLD_FRAME));
leave(SOUTH, 6.3, 7.35, 0.6, 2.95); leave(SOUTH, 1.0, 1.85, 0, 1.24);
solids.push(bar(SOUTH, 0.02, 0.28, 0, 5.67, 0.28, DUCT), bar(SOUTH, 0.28, 10.0, 5.25, 5.67, 0.26, DUCT), bar(SOUTH, 11.93, 12.36, 1.22, 2.15, 0.3, CABINET), bar(SOUTH, 11.93, 12.42, 0, 0.45, 0.3, CABINET));
solids.push(SOUTH.slab(1.0, SOUTH.length, 0, 0.42, 0, 0.12, CONCRETE));

const run = (F: Face, pts: readonly (readonly [number, number])[], r: number, t: number, colour: string): RoofPart[] => pts.slice(1).map((q, i) => {
  const p = pts[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = ((q[1] - p[1]) / l) * r, y = ((q[0] - p[0]) / l) * r;
  return F.solid([[p[0] - x, p[1] + y], [q[0] - x, q[1] + y], [q[0] + x, q[1] - y], [p[0] + x, p[1] - y]], t - 2 * r, t, colour);
});
for (const n of [11.07, 16.77, 22.46, 28.23]) {
  const s = LONG - n, arm: [number, number][] = [[0.05, 5.2], [0.16, 5.24], [0.24, 5.4], [0.36, 5.5], [0.5, 5.46], [0.58, 5.34], [0.6, 5.22]];
  fine.push(EAST.solid(disc(s, 5.2, 0.07), 0, 0.08, IRON));
  arm.slice(1).forEach(([t, y], i) => { const [u, v] = arm[i]!; fine.push({ type: 'crystal', colour: IRON, corners: [-0.017, 0.017].flatMap((d) => [[u, v - 0.02], [u, v + 0.02], [t, y - 0.02], [t, y + 0.02]].map(([q, z]) => EAST.at3(s + d, q!, z!))) }); });
  fine.push({ type: 'crystal', colour: '#8b8f92', corners: range(8).flatMap((i) => { const c = Math.cos((i * Math.PI) / 4), d = Math.sin((i * Math.PI) / 4); return [EAST.at3(s + 0.15 * c, 0.6 + 0.15 * d, 5.08), EAST.at3(s + 0.04 * c, 0.6 + 0.04 * d, 5.24)]; }) });
}
const notice = (F: Face, s: number, y: number, o = 0, wide = 0.3, tall = 0.33): RoofPart[] => [bar(F, s - wide / 2, s + wide / 2, y - tall / 2, y + tall / 2, o + 0.07, NOTICE),
  bar(F, s - wide * 0.36, s + wide * 0.36, y + tall * 0.24, y + tall * 0.36, o + 0.08, INK), bar(F, s - wide * 0.12, s + wide * 0.12, y - tall * 0.05, y + tall * 0.08, o + 0.08, RED), bar(F, s - wide * 0.36, s + wide * 0.36, y - tall * 0.34, y - tall * 0.2, o + 0.08, INK)];
fine.push(...notice(EAST, LONG - 9.25, 1.52), ...notice(EAST, LONG - 13.2, 1.42, FACE - 0.05), ...notice(EAST, LONG - 26.3, 1.4, FACE - 0.05), ...notice(EAST, LONG - 30.1, 1.38), ...notice(EAST, LONG - 39.0, 1.39), ...notice(WEST, WEST.length - 8.3, 1.73, 0, 0.32, 0.5), ...notice(WEST, WEST.length - 22.0, 1.75, 0, 0.32, 0.5), ...notice(WEST, WEST.length - 23.3, 1.75, 0, 0.32, 0.5),
  ...notice(WEST, WEST.length - 0.78, 2.12, 0, 0.42, 0.78), ...notice(WEST, WEST.length - 0.33, 2.12, 0, 0.44, 0.78), ...notice(WEST, WEST.length - 0.33, 1.5, 0, 0.36, 0.42));
solids.push(bar(EAST, ...e(12.67, 12.92), 1.14, 1.65, FACE + 0.12, '#b4b7b6'), bar(EAST, ...e(25.52, 26.15), 0.59, 0.91, FACE + 0.03, '#a2a5a7'));
for (const [F, s0, s1, y0, y1] of [[EAST, ...e(7.18, 8.14), 1.37, 2.57], [NORTH, 1.42, 2.38, 1.33, 2.57]] as const) {
  const c = (s0 + s1) / 2, z = 0.105, t = 0.11;
  solids.push(bar(F, s0, s1, y0, y1, 0.1, SIGN));
  fine.push(bar(F, s0, s1, y1 - 0.26, y1 - 0.235, t, INK), bar(F, s0, s1, y0 + 0.13, y0 + 0.155, t, INK), F.solid(disc(c - 0.2, y1 - 0.13, 0.045, 6), 0.08, t, INK), bar(F, c - 0.12, c + 0.3, y1 - 0.15, y1 - 0.1, t, INK), bar(F, c - 0.2, c + 0.2, y0 + 0.045, y0 + 0.085, t, INK),
    bar(F, c - 0.33, c + 0.33, y1 - 0.52, y1 - 0.45, t, INK), bar(F, c - 0.14, c + 0.14, y1 - 0.52 - z, y1 - 0.45 - z, t, INK));
}
fine.push(...run(EAST, [[LONG - 8.95, 0.35], [LONG - 8.95, 0.95], [LONG - 8.6, 0.95]], 0.03, 0.22, '#7d8385'), bar(EAST, ...e(8.75, 9.05), 0.62, 0.9, 0.34, '#84898a', 0.1), ...run(EAST, [[LONG - 9.4, 0.12], [LONG - 9.4, 0.55], [LONG - 8.75, 0.55]], 0.035, 0.22, '#7d8385'), EAST.solid(disc(LONG - 9.4, 0.3, 0.11), 0.05, 0.22, '#5f6466'));
const posts: RoofPart[] = [[12.55, 0.62], [9.72, 0.62], [27.1, 0.7]].map(([n, t]) => ({ type: 'crystal', colour: YELLOW, corners: [0, 0.9].flatMap((y) => range(6).map((i) => EAST.at3(LONG - n! + 0.07 * Math.cos((i * Math.PI) / 3), t! + 0.07 * Math.sin((i * Math.PI) / 3), y))) }));
const wS = (s: number): number => WEST.length - s;
solids.push(...run(WEST, [[wS(3.87), 7.97], [wS(3.87), 3.0], [wS(3.92), 1.0]], 0.045, 0.16, YELLOW));
fine.push(bar(WEST, ...w(3.9, 4.6), 0.88, 1.12, 0.13, '#6c7173'), ...run(WEST, [[wS(0.12), 5.66], [wS(0.5), 5.2], [wS(0.95), 4.6], [wS(0.98), 3.6], [wS(0.8), 1.6], [wS(0.72), 0.15]], 0.032, 0.1, IRON), ...[2.0, 4.6, 7.2].map((y) => bar(WEST, ...w(3.76, 3.98), y, y + 0.04, 0.1, FRAME)), ...run(WEST, [[wS(0.98), 4.62], [wS(3.1), 4.55]], 0.02, 0.07, '#7b7f80'));
for (const s of [8.79, 24.08]) fine.push(bar(WEST, ...w(s - 0.16, s + 0.16), 5.5, 5.7, 0.3, IRON), bar(WEST, ...w(s - 0.13, s + 0.13), 5.47, 5.51, 0.27, NOTICE, 0.06));
solids.push(WEST.slab(...w(4.9, 20), -0.1, 0.12, 0, 0.13, CONCRETE));

const { hull, slab } = piecesOn({ ab, side: wall as never });
const FOOT = 7.97, TOP = 10.21, OVER = 0.2, IN = 0.02;
const screen: RoofPart[] = [...[NORTH, SOUTH].map((F) => F.slab(-OVER, F.length + OVER, -IN, OVER, FOOT, TOP - FOOT, METAL)), ...[EAST, WEST].map((F) => F.slab(IN, F.length - IN, -IN, OVER, FOOT, TOP - FOOT, METAL))];
const ribs: RoofPart[] = [EAST, NORTH, WEST, SOUTH].flatMap((F): RoofPart[] => {
  const G = forward(F, OVER), l = F.length, quad = (s0: number, s1: number) => [G.at3(s0, 0, FOOT), G.at3(s1, 0, FOOT), G.at3(s1, 0, TOP - 0.06), G.at3(s0, 0, TOP - 0.06)];
  return [{ type: 'scoreLines', dir: 'ribs', pitch: 0.11, width: 0.05, out: 0.03, colour: RIB, faces: [quad(-0.08, l + 0.08)] },
    ...nearOnly([bar(G, -OVER - 0.02, -0.07, FOOT, TOP, 0.045, TRIM_METAL, -0.1), bar(G, l + 0.07, l + OVER + 0.02, FOOT, TOP, 0.045, TRIM_METAL, -0.1), bar(G, -OVER - 0.02, l + OVER + 0.02, TOP - 0.07, TOP + 0.02, 0.045, TRIM_METAL, -0.27), bar(G, -OVER, l + OVER, FOOT - 0.04, FOOT, -0.03, SOFFIT_DARK, -0.22)])];
});
const braces: RoofPart[] = [[EAST, 33], [NORTH, 10], [WEST, 33], [SOUTH, 10]].flatMap(([F, n]) => range(n as number).map((i): RoofPart => {
  const G = F as Face, s = ((i + 0.5) * G.length) / (n as number);
  return { type: 'crystal', colour: '#8f9295', corners: [s - 0.03, s + 0.03].flatMap((u) => [G.at3(u, -0.02, ROOF), G.at3(u, -0.55, ROOF), G.at3(u, -0.02, TOP - 0.25)]) };
}));

const at = (a: number, d: number): AB => [W + a, S - d];
const box = (a0: number, d0: number, a1: number, d1: number, y0: number, y1: number, colour: string): RoofPart => slab(...at(a0, d1), ...at(a1, d0), y0, y1, colour);
function duct(pts: readonly AB[], m: number, y0 = ROOF + 0.28, y1 = ROOF + 0.88, colour = AIR_DUCT): RoofPart {
  const line: AB[] = pts.flatMap((p, i): AB[] => {
    const a = pts[i - 1], b = pts[i + 1];
    if (!a || !b) return [p];
    const c = 0.45, to = (q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(c, l / 2) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    return [to(a), to(b)];
  }).map(([a, d]) => at(a, d));
  return { type: 'block', outline: [...outer(line, m / 2), ...outer(line, -m / 2).reverse()].map(([a, b]): LocalXZ => ab(a, b)), y: y0, height: y1 - y0, colour };
}
const units: RoofPart[] = [box(7.45, 3.95, 10.15, 11.1, ROOF + 0.25, 10.15, UNIT), box(5.35, 28.0, 7.95, 35.2, ROOF + 0.25, 10.15, UNIT)];
const plant: RoofPart[] = [
  duct([[3.45, 33.0], [3.45, 3.1], [6.2, 3.1]], 1.0), duct([[2.5, 33.0], [5.4, 33.0]], 1.1, ROOF + 0.3, ROOF + 1.0),
  duct([[5.6, 27.4], [9.9, 27.4]], 1.0, ROOF + 0.3, ROOF + 1.0), duct([[4.0, 26.3], [9.05, 26.3], [9.05, 12.6], [4.0, 12.6]], 0.8),
  duct([[6.0, 36.2], [9.55, 36.2], [9.55, 27.8]], 0.7), duct([[4.6, 11.6], [10.35, 11.6], [10.35, 37.1], [3.0, 37.1], [3.0, 35.4]], 0.8), duct([[11.25, 6.4], [11.25, 37.95], [2.1, 37.95], [2.1, 34.0]], 0.75),
  duct([[10.15, 6.15], [11.7, 6.15]], 0.95, ROOF + 0.3, ROOF + 1.0), duct([[11.2, 5.7], [11.2, 1.95], [6.8, 1.95], [6.8, 6.0], [4.7, 6.0], [4.7, 11.2]], 0.62),
];
const roofFine: RoofPart[] = [
  ...units.flatMap((_, k) => { const [a0, a1, d0] = k === 0 ? [7.45, 10.15, 4.0] : [5.35, 7.95, 28.0]; return range(8).map((i) => box(a0!, d0! + 0.9 + i * 0.75, a1!, d0! + 0.94 + i * 0.75, 10.14, 10.17, UNIT_LINE)); }),
  ...[[8.35, 5.0], [9.2, 5.0], [6.25, 34.3], [7.1, 34.3]].map(([a, d]) => hull(IRON, ...range(8).flatMap((i) => [10.1, 10.2].map((y): readonly [number, number, number] => { const [p, q] = at(a! + 0.33 * Math.cos((i * Math.PI) / 4), d! + 0.33 * Math.sin((i * Math.PI) / 4)); return [p, q, y]; })))),
  box(1.5, 6, 1.58, 28, ROOF + 0.2, ROOF + 0.28, '#a39c90'), ...range(10).map((i) => box(1.38, 6.4 + i * 2.3, 1.7, 6.6 + i * 2.3, ROOF, ROOF + 0.32, '#4e4c48')),
  box(7.15, 16.3, 7.65, 25.5, ROOF, ROOF + 0.3, '#cbc0ae'), box(5.2, 23.6, 6.3, 24.4, ROOF, ROOF + 0.55, '#77756f'), box(4.4, 21.4, 5.1, 21.9, ROOF, ROOF + 0.4, '#5a5956'), box(4.5, 24.2, 4.9, 24.6, ROOF, ROOF + 0.6, '#b9b7b1'),
  ...[[2.7, 26.8], [2.6, 15.2], [2.7, 7.0]].flatMap(([a, d]) => [box(a!, d!, a! + 1.7, d! + 0.8, ROOF + 0.98, ROOF + 1.03, '#7f8386'), ...[0, 1.65].flatMap((x) => [0, 0.75].map((z) => box(a! + x, d! + z, a! + x + 0.05, d! + z + 0.05, ROOF, ROOF + 1.95, '#7f8386'))), ...[0, 0.75].map((z) => box(a!, d! + z, a! + 1.7, d! + z + 0.05, ROOF + 1.9, ROOF + 1.95, '#7f8386')), ...[1, 2, 3].map((i) => box(a! - i * 0.25, d! + 0.05, a! - i * 0.25 + 0.25, d! + 0.75, ROOF + 1 - i * 0.25, ROOF + 1.03 - i * 0.25, '#7f8386'))]),
];

const faces: RunsFace[] = [...openings].map(([F, open]) => ({ left: F.at(0, 0), right: F.at(F.length, 0), y0: 0, y1: FOOT, open }));

export default {
  osm: 'w23436808',
  name: 'Communications House',
  wall: BRICK, roof: MEMBRANE, trim: FRAME, glass: GLASS,
  style: 'blank', surface: 'brick', mortar: MORTAR,
  doors: ENTRANCES.map(({ n0, n1 }) => ({ wall: corner(E - DEEP, N + (n0 + n1) / 2), width: 1.8, height: 2.2, shape: 'rect' as const })),
  roofParts: [
    ...solids, ...entrances, ...posts, ...screen, ...units, ...plant, ...ribs,
    { type: 'stripWindows', windows: white, bar: 0.07, deep: 0.08, out: 0.03, colour: SASH, glass: GLASS },
    { type: 'stripWindows', windows: lights, bar: 0.045, deep: 0.08, out: 0.03, colour: SASH, glass: GLASS },
    { type: 'stripWindows', windows: small, bar: 0.08, deep: 0.1, out: 0.07, colour: '#b4b5af', glass: GLASS },
    { type: 'stripWindows', windows: doors, bar: 0.05, deep: 0.06, out: 0.03, colour: OLD_WOOD, glass: DOOR_GLASS },
    { type: 'brickRuns', faces, share: 0.2, colours: [DARK_BRICK, PALE_BRICK, DARK_BRICK], longest: 2, out: 0.025, seed: 7 },
    ...nearOnly([...fine, ...braces, ...roofFine]),
  ],
} satisfies BuildingProfile;
