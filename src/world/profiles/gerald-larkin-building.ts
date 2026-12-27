import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { at, at3, BEDS, BOX, EDGE, ENTRANCE, FASCIA, MID, north, PATH, PATIO, PORCH, PORCH_STEPS, RAMP_E, RAMP_S, RISER, ROOF, SOFFIT, T, TERRACE, WALK } from './kit/gerald-larkin-building-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { wallFrame } from './kit/wall-frame.ts';


const WALL = '#938c7d', JOINT = '#7a7466';
const DARK_STONES = ['#6f6a5e', '#7f786a', '#646055'], PALE_STONES = ['#a59d8c'];
const SMOOTH = '#b9af9d', SEAM = '#988f7e', COPING = '#a39c8e';
const EDGING = '#4d4c47', ALU = '#4b5049', FRAME = '#39413d', IRON = '#24272a', GREEN = '#4c6257';
const PANEL = '#1e2632', PANES = ['#586a80', '#71808d', '#4c5d73', '#87969f'], GLASS = '#6d7069', SHADE = '#3a4042';
const PAVING = '#a5a099', FLOOR = '#8d877d', STEP = '#8e887d', MEMBRANE = '#8f8b83', CEILING = '#b9ada6';
const HEDGE = ['#424c29', '#4c562e', '#394325'], MULCH = '#574a33', LAWN = '#5b7038';

type Box = readonly [u0: number, v0: number, u1: number, v1: number];
const box = ([u0, v0, u1, v1]: Box, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], y: y0, height: y1 - y0, colour });
const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

interface Front { p(s: number, t: number): readonly [u: number, v: number]; length: number }
const WEST: Front = { p: (s, t) => [BOX.w - t, BOX.n + s], length: BOX.s - BOX.n };
const EAST: Front = { p: (s, t) => [BOX.e + t, BOX.s - s], length: BOX.s - BOX.n };
const NORTH: Front = { p: (s, t) => [BOX.e - s, BOX.n - t], length: BOX.e - BOX.w };
const SOUTH: Front = { p: (s, t) => [BOX.w + s, BOX.s + t], length: BOX.e - BOX.w };
const CURTAIN: Front = { p: (s, t) => [BOX.w + s, 14.02 + t], length: SOUTH.length };
const ARCADE: Front = { p: (s, t) => [BOX.w + s, BOX.arcade + t], length: SOUTH.length };
const slab = (F: Front, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart => {
  const a = F.p(s0, t0), b = F.p(s1, t1);
  return box([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], y0, y1, colour);
};
const face = (F: Front, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] =>
  ([[s0, y0], [s1, y0], [s1, y1], [s0, y1]] as const).map(([s, y]) => { const p = F.p(s, t); return at3(p[0], y, p[1]); });
const pane = (F: Front, s0: number, s1: number, y0: number, y1: number, t = 0, lights?: number[], glass?: string): StripWindow =>
  ({ left: at(...F.p(s0, t)), right: at(...F.p(s1, t)), y: y0, height: y1 - y0, ...(lights ? { lights } : {}), ...(glass ? { glass } : {}) });
const level = (faces: CrystalPoint[][], ys: number[], width: number, colour: string, out = 0.03): RoofPart[] =>
  ys.map((y) => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width, out, colour }));
const even = (n: number): number[] => Array.from({ length: n }, () => 1);
const s = (bay: number): number => MID + bay - BOX.w;

const WIDE = new Set([-16, -10, -4, 4, 10, 16]);
const LEDGE = [T + 2.42, T + 2.66] as const;
const ROWS = [[T + 4.87, T + 6.35], [T + 8.62, T + 10.12]] as const;
function southFront(): RoofPart[] {
  const parts: RoofPart[] = [slab(CURTAIN, 0.7, SOUTH.length - 0.7, -0.2, 0, LEDGE[1] - 0.02, FASCIA[0], PANEL)];
  const windows: StripWindow[] = [], hoppers: CrystalPoint[][] = [];
  for (const i of range(44)) {
    const a = s(i - 22) + (WIDE.has(i - 22) ? 0.24 : 0.08), b = s(i - 21) - (WIDE.has(i - 21) ? 0.24 : 0.08);
    const s0 = i === 0 ? 0.74 : a, s1 = i === 43 ? SOUTH.length - 0.74 : b;
    ROWS.forEach(([y0, y1], r) => {
      windows.push(pane(CURTAIN, s0, s1, y0, y1, 0, undefined, PANES[Math.floor(chance(i, r + 2) * PANES.length)]!));
      if (i % 2 === 0) hoppers.push(face(CURTAIN, s0 + 0.05, s1 - 0.05, y0 + 0.36, y0 + 0.44, 0.05));
    });
  }
  parts.push({ type: 'stripWindows', windows, bar: 0.06, deep: 0.07, out: 0.02, colour: ALU });
  parts.push({ type: 'scoreLines', faces: hoppers, dir: 'courses', pitch: 99, start: 0, width: 0.07, out: 0.04, colour: ALU });
  parts.push(...level([face(CURTAIN, 0.7, SOUTH.length - 0.7, LEDGE[1], FASCIA[0])], [LEDGE[1] + 0.05, T + 3.87, T + 7.62, FASCIA[0] - 0.05], 0.07, ALU, 0.04));
  for (const i of range(43)) {
    const bay = i - 21, c = s(bay);
    if (WIDE.has(bay)) { parts.push(slab(SOUTH, c - 0.235, c + 0.235, -1.07, 0, T, FASCIA[0], SMOOTH)); continue; }
    const hung = Math.abs(bay) > 17 && Math.abs(bay) < 21, jamb = Math.abs(bay) === 17 || Math.abs(bay) === 21;
    parts.push(slab(SOUTH, c - 0.07, c + 0.07, hung ? -0.7 : -1.07, -0.2, hung ? LEDGE[1] - 0.05 : T, FASCIA[0], SMOOTH));
    if (jamb) parts.push(slab(SOUTH, c - 0.1, c + 0.1, -1.07, 0, T, LEDGE[1], SMOOTH));
  }
  parts.push(slab(SOUTH, -0.06, 0.73, -0.64, 0, 0, FASCIA[0], SMOOTH), slab(SOUTH, SOUTH.length - 0.73, SOUTH.length + 0.06, -0.64, 0, 0, FASCIA[0], SMOOTH));
  parts.push(slab(SOUTH, 0.4, SOUTH.length - 0.4, -1.07, -0.5, LEDGE[0], LEDGE[1], SMOOTH));
  for (const [a, b] of [[-21, -17], [17, 21]] as const) parts.push(slab(SOUTH, s(a) - 0.1, s(b) + 0.1, -1.06, 0.01, LEDGE[0], LEDGE[1], SMOOTH));
  const joints = [...WIDE].map((bay) => face(SOUTH, s(bay) - 0.235, s(bay) + 0.235, T, FASCIA[0]));
  joints.push(face(SOUTH, -0.06, 0.73, 0, FASCIA[0]), face(SOUTH, SOUTH.length - 0.73, SOUTH.length + 0.06, 0, FASCIA[0]));
  parts.push({ type: 'scoreLines', faces: joints, dir: 'courses', pitch: 1.15, width: 0.02, out: 0.015, colour: SEAM });
  for (const [bay, y, t] of [[0, T + 3.35, -0.2], [19, LEDGE[1] + 0.12, 0.02], [-19, LEDGE[1] + 0.12, 0.02]] as const)
    parts.push(...nearOnly([slab(SOUTH, s(bay) - 0.2, s(bay) + 0.2, t, t + 0.3, y, y + 0.13, IRON), slab(SOUTH, s(bay) - 0.05, s(bay) + 0.05, t - 0.05, t + 0.15, y - 0.14, y + 0.02, IRON)]));
  return parts;
}

function entrance(F: Front, s0: number, s1: number, y: number, t = 0): RoofPart[] {
  const w = s1 - s0, a = s0 + w * 0.18, b = s1 - w * 0.18, m = (a + b) / 2, f = (u: number, half: number, y0: number, y1: number): RoofPart => slab(F, u - half, u + half, t, t + 0.13, y0, y1, IRON);
  return [
    { type: 'stripWindows', windows: [pane(F, s0, s1, y + 0.05, SOFFIT, t, [0.18, 0.16, 0.16, 0.16, 0.16, 0.18], SHADE)], bar: 0.07, deep: 0.1, colour: IRON },
    slab(F, a, b, t, t + 0.14, y + 2, y + 2.26, IRON),
    ...nearOnly([f(m, 0.06, y, y + 2.55), slab(F, a, b, t, t + 0.13, y + 1.03, y + 1.1, IRON), slab(F, a, b, t, t + 0.13, y, y + 0.13, IRON),
      slab(F, m - 0.16, m - 0.12, t + 0.12, t + 0.2, y + 0.9, y + 1.25, COPING), slab(F, m + 0.12, m + 0.16, t + 0.12, t + 0.2, y + 0.9, y + 1.25, COPING)]),
  ];
}
function arcade(): RoofPart[] {
  const parts: RoofPart[] = [
    box([BOX.w, BOX.arcade - 0.1, BOX.e, BOX.s], 0, T, FLOOR), box([BOX.e - 0.02, BOX.arcade, BOX.e + 0.04, BOX.s - 0.6], 0, T - 0.03, SMOOTH),
    box([ENTRANCE.u0, BOX.s - 0.1, ENTRANCE.u1, ENTRANCE.head], 0, T, FLOOR),
    box([BOX.w + 0.1, BOX.arcade - 0.05, BOX.e - 0.1, 13.5], SOFFIT - 0.08, SOFFIT + 0.05, CEILING),
    { type: 'stripWindows', windows: [pane(ARCADE, s(-8), s(8), T + 0.05, SOFFIT, 0, even(8), SHADE)], bar: 0.08, deep: 0.12, colour: IRON },
    ...entrance(ARCADE, s(-21.4), s(-17.05), T), ...entrance(ARCADE, s(17.05), s(21.4), T),
    slab(ARCADE, s(-17.05), s(-8), -0.1, 0.12, T, SOFFIT, SMOOTH), slab(ARCADE, s(8), s(17.05), -0.1, 0.12, T, SOFFIT, SMOOTH),
    slab(ARCADE, 0, s(-21.4), -0.1, 0.12, T, SOFFIT, SMOOTH), slab(ARCADE, s(21.4), SOUTH.length, -0.1, 0.12, T, SOFFIT, SMOOTH),
    { type: 'scoreLines', faces: [face(ARCADE, s(-17.05), s(-8), T, SOFFIT, 0.12), face(ARCADE, s(8), s(17.05), T, SOFFIT, 0.12)], dir: 'courses', pitch: 0.62, width: 0.015, colour: SEAM },
    { type: 'scoreLines', faces: [face(ARCADE, s(-17.05), s(-8), T, SOFFIT, 0.12), face(ARCADE, s(8), s(17.05), T, SOFFIT, 0.12)], dir: 'ribs', pitch: 1.5, width: 0.015, colour: SEAM },
  ];
  const ribs: RoofPart[] = [];
  for (const i of range(45)) ribs.push(box([MID - 22 + i - 0.06, BOX.arcade + 0.1, MID - 22 + i + 0.06, 13.45], SOFFIT - 0.17, SOFFIT - 0.05, CEILING));
  for (const k of range(5)) ribs.push(box([BOX.w + 0.3, 10.35 + k * 0.74 - 0.05, BOX.e - 0.3, 10.35 + k * 0.74 + 0.05], SOFFIT - 0.165, SOFFIT - 0.05, CEILING));
  for (const i of range(15)) for (const [v, k] of [[10.72, 0], [12.2, 1.5]] as const) { const u = MID - 21.5 + i * 3 + k; if (u < BOX.e - 1) ribs.push(box([u - 0.15, v - 0.15, u + 0.15, v + 0.15], SOFFIT - 0.1, SOFFIT - 0.05, IRON)); }
  parts.push(...nearOnly(ribs));
  for (const bay of [-6.5, -2.5, 2.5, 6.5]) parts.push(...table(MID + bay, 12.8, T, '#3a3633'));
  parts.push(...railing([BOX.e - 0.15, 10.3], [BOX.e - 0.15, 13.5], T, T, IRON, { gap: 0.14 }));
  return parts;
}
function table(u: number, v: number, y: number, colour: string): RoofPart[] {
  return [
    box([u - 0.9, v - 0.36, u + 0.9, v + 0.36], y + 0.7, y + 0.76, colour),
    box([u - 0.9, v - 0.78, u + 0.9, v - 0.5], y + 0.4, y + 0.45, colour), box([u - 0.9, v + 0.5, u + 0.9, v + 0.78], y + 0.4, y + 0.45, colour),
    ...nearOnly([-0.6, 0.6].flatMap((d) => [box([u + d - 0.05, v - 0.7, u + d + 0.05, v + 0.7], y + 0.32, y + 0.42, colour), box([u + d - 0.05, v - 0.3, u + d + 0.05, v - 0.2], y, y + 0.72, colour), box([u + d - 0.05, v + 0.2, u + d + 0.05, v + 0.3], y, y + 0.72, colour)])),
  ];
}
function railing(a: readonly [number, number], b: readonly [number, number], y0: number, y1: number, colour: string, o: { gap?: number; h?: number } = {}): RoofPart[] {
  const h = o.h ?? 0.92, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (-(b[1] - a[1]) / l) * 0.025, nv = ((b[0] - a[0]) / l) * 0.025, du = ((b[0] - a[0]) / l) * 0.025, dv = ((b[1] - a[1]) / l) * 0.025;
  const bar = (up: number, thick: number, from = 0, to = 1): RoofPart => hull([from, to].flatMap((q) => [-1, 1].flatMap((k) => [0, thick].map((d) =>
    at3(a[0] + (b[0] - a[0]) * q + nu * k, y0 + (y1 - y0) * q + up + d, a[1] + (b[1] - a[1]) * q + nv * k)))), colour);
  const post = (q: number, half = 1): RoofPart => { const u = a[0] + (b[0] - a[0]) * q, v = a[1] + (b[1] - a[1]) * q, y = y0 + (y1 - y0) * q;
    return hull([[1, 1], [1, -1], [-1, -1], [-1, 1]].flatMap(([i, j]) => [y, y + h].map((d) => at3(u + (du * i! + nu * j!) * half, d, v + (dv * i! + nv * j!) * half))), colour); };
  const n = Math.max(1, Math.round(l / (o.gap ?? 1.6)));
  return [bar(h, 0.05), ...nearOnly([...(o.gap ? [bar(0.1, 0.04)] : [bar(h * 0.5, 0.04)]), ...range(n + 1).map((i) => post(i / n, o.gap && i % 8 && i !== n ? 0.45 : 1))])];
}

const OUT = 0.07;
function strip(F: Front, s0: number, s1: number, y0: number, y1: number, n: number, windows: StripWindow[], hoppers: CrystalPoint[][], first = 0): RoofPart[] {
  windows.push(pane(F, s0, s1, y0, y1, 0.03, even(n)));
  const w = (s1 - s0) / n;
  for (const i of range(n)) if (i % 2 === first) hoppers.push(face(F, s0 + i * w + 0.04, s0 + (i + 1) * w - 0.04, y0 + 0.38, y0 + 0.46, 0.06));
  return [slab(F, s0 - 0.14, s1 + 0.14, -0.05, OUT + 0.02, y1, y1 + 0.12, SMOOTH), slab(F, s0 - 0.14, s1 + 0.14, -0.05, OUT + 0.05, y0 - 0.12, y0, SMOOTH),
    slab(F, s0 - 0.14, s0, -0.05, OUT + 0.02, y0, y1, SMOOTH), slab(F, s1, s1 + 0.14, -0.05, OUT + 0.02, y0, y1, SMOOTH)];
}
const pier = (F: Front, a: number, b: number, y0 = 0, y1: number = FASCIA[0], out = OUT): RoofPart => slab(F, Math.min(a, b), Math.max(a, b), -0.1, out, y0, y1, SMOOTH);
interface Open { u0: number; u1: number; y0: number; y1: number }
function stoneFronts(): RoofPart[] {
  const parts: RoofPart[] = [], windows: StripWindow[] = [], hoppers: CrystalPoint[][] = [], ground: StripWindow[] = [], seams: CrystalPoint[][] = [];
  const high = [T + 8.69, T + 10.13] as const;
  for (const [F, west] of [[WEST, true], [EAST, false]] as const) {
    const q = (w: number): number => (west ? F.length - w : w), run = (a: number, b: number): [number, number] => [Math.min(q(a), q(b)), Math.max(q(a), q(b))];
    const piers: [number, number][] = [[8.77, 9.39], [16.59, 17.23], [25.09, 25.65]];
    for (const [a, b] of piers) if (west || b < 25) { parts.push(pier(F, q(a), q(b))); seams.push(face(F, ...run(a, b), 0, FASCIA[0], OUT)); }
    if (!west) parts.push(pier(F, q(25.09), q(25.72), SOFFIT));
    parts.push(pier(F, q(0.64), q(1), 0, SOFFIT), pier(F, q(4.36), q(4.82), 0, SOFFIT));
    parts.push(slab(F, ...run(0.64, 25.65), -0.1, OUT + 0.01, SOFFIT, SOFFIT + 0.14, SMOOTH));
    const glazed: [number, number, number][] = west ? [[4.82, 8.77, 4], [9.39, 16.59, 7], [17.23, 21.06, 4]] : [[4.82, 8.77, 4], [9.39, 16.59, 7]];
    for (const [a, b, n] of glazed) { const [s0, s1] = run(a, b); ground.push(pane(F, s0, s1, T + 0.12, SOFFIT, 0, even(n))); parts.push(slab(F, s0, s1, -0.1, 0.05, T - 0.05, T + 0.12, SMOOTH)); }
    const [c0, c1] = run(9.6, 16.5);
    parts.push(...strip(F, c0, c1, ...high, 8, windows, hoppers, west ? 0 : 1));
  }
  parts.push(pier(WEST, WEST.length - 21.06, WEST.length - 21.46, 0, SOFFIT), ...entrance(WEST, WEST.length - 25.09, WEST.length - 21.46, T));
  const edge = NORTH.length, bays = [0.55, ...[16, 10, 4, -4, -10, -16].map((b) => BOX.e - MID - b), edge - 0.55];
  for (const c of bays.slice(1, -1)) { parts.push(pier(NORTH, c - 0.3, c + 0.3)); seams.push(face(NORTH, c - 0.3, c + 0.3, 0, FASCIA[0], OUT)); }
  parts.push(pier(NORTH, 0, 0.6, SOFFIT), pier(NORTH, edge - 0.6, edge));
  for (const i of range(7)) {
    const a = bays[i]! + (i ? 0.3 : 0.05), b = bays[i + 1]! - (i < 6 ? 0.3 : 0.05), n = i === 3 ? 8 : 6;
    for (const [y0, y1] of [[T + 4.95, T + 6.4], high] as const) parts.push(...strip(NORTH, a + 0.2, b - 0.2, y0, y1, n, windows, hoppers, 0));
    if (i === 1 || i === 2) { ground.push(pane(NORTH, a, b, T + 0.12, SOFFIT, 0, even(6))); parts.push(slab(NORTH, a, b, -0.1, 0.05, T - 0.05, T + 0.12, SMOOTH)); }
  }
  parts.push(slab(NORTH, 0, 18.4, -0.1, OUT + 0.01, SOFFIT, SOFFIT + 0.14, SMOOTH));
  parts.push({ type: 'stripWindows', windows, bar: 0.07, deep: 0.1, out: 0.03, colour: FRAME }, { type: 'stripWindows', windows: ground, bar: 0.08, deep: 0.06, out: 0.02, colour: FRAME, glass: GLASS });
  parts.push({ type: 'scoreLines', faces: hoppers, dir: 'courses', pitch: 99, start: 0, width: 0.07, out: 0.05, colour: FRAME });
  parts.push({ type: 'scoreLines', faces: seams, dir: 'courses', pitch: 1.15, width: 0.02, out: 0.015, colour: SEAM });
  const opening = (a: number, b: number, y0: number, y1: number): Open => ({ u0: a, u1: b, y0, y1 });
  const west = [opening(8.3, 15.5, high[0] - 0.14, high[1] + 0.14)], faces = [
    ...([[WEST, west], [EAST, [opening(8.76, 15.94, high[0] - 0.14, high[1] + 0.14)]]] as const).map(([F, open]) => ({ F, a: 0.7, b: F.length - 0.7, open: open as Open[] })),
    { F: NORTH, a: 0.6, b: edge - 0.6, open: range(7).flatMap((i) => [[T + 4.95, T + 6.4], high].map(([y0, y1]) => opening(bays[i]! + (i ? 0.36 : 0.11) - 0.6, bays[i + 1]! - 0.36 - 0.6, y0! - 0.14, y1! + 0.14))) },
  ];
  const stones = (F: Front, a: number, b: number, open: Open[]) => ({ left: at(...F.p(a, 0.05)), right: at(...F.p(b, 0.05)), y0: SOFFIT + 0.14, y1: FASCIA[0], open });
  parts.push({ type: 'brickRuns', faces: faces.map(({ F, a, b, open }) => stones(F, a, b, open)), share: 0.2, colours: DARK_STONES, longest: 5, every: 2, out: 0.01, seed: 3 });
  parts.push({ type: 'brickRuns', faces: faces.map(({ F, a, b, open }) => stones(F, a, b, open)), share: 0.07, colours: PALE_STONES, longest: 4, out: 0.012, seed: 8 });
  const [f0, f1] = FASCIA, o = 0.07, m = 0.13;
  parts.push(box([BOX.w - o, BOX.n - o, BOX.w + 0.3, BOX.s], f0, f1, SMOOTH), box([BOX.e - 0.3, BOX.n - o, BOX.e + o, BOX.s], f0, f1, SMOOTH), box([BOX.w - o, BOX.n - o, BOX.e + o, BOX.n + 0.3], f0, f1, SMOOTH),
    box([BOX.w - o, BOX.wall - 0.3, BOX.e + o, BOX.s + 0.02], f0, f1, SMOOTH));
  parts.push(box([BOX.w - m, BOX.n - 0.1, BOX.w + 0.35, BOX.s + 0.1], f1, EDGE, EDGING), box([BOX.e - 0.35, BOX.n - 0.1, BOX.e + m, BOX.s + 0.1], f1, EDGE, EDGING), box([BOX.w, BOX.n - 0.1, BOX.e, BOX.n + 0.35], f1, EDGE, EDGING),
    box([BOX.w, BOX.wall - 0.1, BOX.e, BOX.s + 0.1], f1, EDGE, EDGING));
  for (const w of [2.92, 13.4, 20.6]) parts.push(...nearOnly([slab(WEST, WEST.length - w - 0.17, WEST.length - w + 0.17, 0, 0.26, T + 3.2, T + 3.34, IRON)]));
  const f = wallFrame(at(...WEST.p(0, 0)), at(...WEST.p(WEST.length, 0)), at(0, 0));
  parts.push(...nearOnly(lettering(f, WEST.length - 0.5, T + 3.0, 0.3, 'IS', IRON, { bold: 0.16, t: 0.05, deep: 0.06 })));
  return parts;
}

function relief(): RoofPart[] {
  const B = ['#6c8579', '#39443f', '#4a5e55', '#28312d', '#7f998c'];
  const solid = (pts: readonly (readonly [w: number, h: number, t: number])[], colour: string): RoofPart =>
    hull(pts.flatMap(([w, h, t]) => [at3(BOX.w + 0.05, T + h, north(w)), at3(BOX.w - t, T + h, north(w))]), colour);
  const rim = [[7.35, 4.6], [7.45, 5.15], [6.95, 5.62], [6.3, 5.5], [5.86, 5.05], [5.72, 4.5], [5.88, 3.98], [6.32, 3.72], [6.85, 3.95]] as const, C = [6.5, 4.72] as const;
  const ring = (grow: number, t: number, turn = 0) => rim.map(([w, h], i) => { const g = grow * (1 + 0.05 * Math.sin(i * 2.4 + turn)); return [C[0] + (w - C[0]) * g, C[1] + (h - C[1]) * g, t] as const; });
  return [
    solid([...ring(1, 0.16), ...ring(0.82, 0.36, 1)], B[1]!), solid([...ring(0.78, 0.4, 2), ...ring(0.42, 0.56, 3)], B[2]!),
    solid([[7.9, 5.55, 0.3], [7.1, 5.82, 0.42], [6.5, 5.7, 0.45], [6.55, 5.3, 0.62], [7.1, 5.02, 0.6], [7.7, 5.1, 0.4]], B[0]!),
    ...nearOnly([
      solid([[7.5, 4.98, 0.56], [6.95, 4.92, 0.63], [6.7, 5.05, 0.64], [7, 5.08, 0.645], [7.45, 5.1, 0.57]], B[3]!), solid([[7.55, 5.1, 0.58], [7, 5.08, 0.66], [7, 5.15, 0.66], [7.55, 5.17, 0.58]], B[4]!),
      solid([[6.42, 5.3, 0.58], [6.2, 5.25, 0.56], [6.16, 4.95, 0.56], [6.36, 4.9, 0.6]], B[3]!), solid([[6.36, 5.2, 0.62], [6.26, 5.18, 0.61], [6.26, 5.02, 0.61], [6.35, 5, 0.63]], B[4]!),
      ...range(9).map((i) => { const q = -1.75 + i * 0.36, d = (r: number, side: number, t: number): readonly [number, number, number] => [C[0] - Math.cos(q) * r + Math.sin(q) * side, C[1] + Math.sin(q) * r * 1.1 + Math.cos(q) * side, t];
        return solid([d(0.45, -0.035, 0.58), d(0.45, 0.035, 0.58), d(0.76, 0.05, 0.36), d(0.76, -0.05, 0.36)], i % 2 ? B[2]! : B[0]!); }),
    ]),
  ];
}

function porch(): RoofPart[] {
  const { u, v } = PORCH, S: Front = { p: (q, t) => [BOX.e - q, v - t], length: BOX.e - u }, W: Front = { p: (q, t) => [u + t, v - q], length: v - BOX.n };
  const { u0: a, u1: b, run } = PORCH_STEPS;
  return [
    box([u - 0.1, BOX.n, BOX.e, v + 0.1], 0, T, PAVING), box([BOX.e - 0.02, BOX.n + 0.6, BOX.e + 0.04, v], 0, T - 0.03, SMOOTH),
    box([b, BOX.n - 0.07, BOX.e + 0.07, BOX.n + 0.62], 0, SOFFIT, SMOOTH),
    box([u, BOX.n + 0.1, BOX.e - 0.1, v + 0.05], SOFFIT - 0.06, SOFFIT + 0.05, CEILING),
    slab(S, 0, S.length, -0.1, 0.1, T, SOFFIT, SMOOTH), slab(W, 0, W.length, -0.1, 0.1, T, SOFFIT, SMOOTH),
    { type: 'scoreLines', faces: [face(S, 0, S.length, T, SOFFIT, 0.1), face(W, 0, W.length, T, SOFFIT, 0.1)], dir: 'courses', pitch: 0.62, width: 0.015, colour: SEAM },
    ...entrance(W, 2.4, 6.2, T, 0.1),
    ...railing([BOX.e - 0.12, v - 0.1], [BOX.e - 0.12, BOX.n + 0.65], T, T, IRON, { gap: 0.14 }),
    ...range(10).map((i) => box([a, BOX.n - ((i + 1) * run) / 10, b, BOX.n - (i * run) / 10 + 0.15], 0, T - (i + 1) * RISER, STEP)),
    ...[a, b].flatMap((x) => [box([x - 0.15, BOX.n - run, x + 0.15, BOX.n], 0, 0.12, SMOOTH), ...railing([x, BOX.n - run], [x, BOX.n - 0.1], 0.12, T, IRON)]),
  ];
}

const hedge = ([u0, v0, u1, v1]: Box, y0: number, y1: number, colour: string): RoofPart => hull([
  ...[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [at3(u!, y0, v!), at3(u!, y1 - 0.25, v!)]),
  ...[[u0 + 0.15, v0 + 0.15], [u1 - 0.15, v0 + 0.15], [u1 - 0.15, v1 - 0.15], [u0 + 0.15, v1 - 0.15]].map(([u, v]) => at3(u!, y1, v!))], colour);
function bush(u: number, v: number, y: number, r: number, h: number, k: number, across = 1): RoofPart {
  const ring = (grow: number, up: number): CrystalPoint[] => range(8).map((i) => { const q = ((i + chance(k, i + 4) * 0.7) / 8) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return at3(u + Math.cos(q) * g, y + h * up * (0.92 + 0.16 * chance(k, i + 9)), v + Math.sin(q) * g * across); });
  return hull([...ring(0.75, 0), ...ring(1, 0.45), ...ring(0.55, 0.95)], HEDGE[k % HEDGE.length]!);
}
const heart = ([u0, v0, u1, v1]: Box, y0: number, y1: number): RoofPart => hull([[u0 - 0.14, v0 - 0.14], [u1 + 0.14, v0 - 0.14], [u1 + 0.14, v1 + 0.14], [u0 - 0.14, v1 + 0.14]].flatMap(([u, v]) => [at3(u!, y0, v!), at3(u!, y1 + 0.15, v!)]), HEDGE[2]!);
function grounds(): RoofPart[] {
  const { edge, n, head, foot, stepN, stepS } = TERRACE, parts: RoofPart[] = [];
  const cap = (b: Box, y: number): RoofPart => box([b[0] - 0.05, b[1] - 0.05, b[2] + 0.05, b[3] + 0.05], y - 0.02, y + 0.09, COPING);
  parts.push(box([edge - 0.03, n, BOX.w, 8.1], T - 0.17, T, PAVING), box([head, 8.1, BOX.w, stepS + 0.05], T - RISER, T, PAVING), box([PATIO.bed - 0.05, BOX.s - 0.1, PATIO.e, PATIO.s + 0.05], T - 0.17, T, PAVING),
    box([head + 0.1, BOX.wall + 0.2, BOX.w + 0.9, stepS + 0.05], T - 0.17, T, PAVING));
  const run = (head - foot) / 10;
  for (const i of range(10)) parts.push(box([head - (i + 1) * run, stepN, head - i * run + 0.15, stepS], 0, T - (i + 1) * RISER, STEP));
  parts.push(...railing([head + 0.35, 12.52], [head, 12.52], T, T, GREEN, { gap: 0.2, h: 0.86 }), ...railing([head, 12.52], [foot, 12.52], T, 0.12, GREEN, { gap: 0.18, h: 0.86 }));
  parts.push(cap([-30.5, 7.92, head + 0.2, stepN], T + 0.08), cap([PATIO.front, stepS, PATIO.front + 0.35, PATIO.wall], T + 0.08), cap([PATIO.front, PATIO.wall - 0.35, PATIO.e, PATIO.wall], T + 0.08), cap([PATIO.front, stepS, PATIO.bed, stepS + 0.35], T + 0.08));
  const bank = (v0: number, v1: number, u0: number, u1: number, colour: string): RoofPart => hull([[u0, v0], [u1, v1]].flatMap(([u, v]) => [at3(edge, 0, v!), at3(edge, T - 0.03, v!), at3(u!, 0, v!), at3(u!, 0.04, v!)]), colour);
  parts.push(bank(n, -1, -30.85, -30.85, MULCH), bank(-1, 7.92, -30.85, -30.6, LAWN));
  parts.push(...nearOnly(range(52).map((i) => { const v = n + 0.4 + (i % 13) * 0.75 + chance(i) * 0.5, d = 0.4 + Math.floor(i / 13) * 0.75 + chance(i, 3) * 0.5; return bush(edge - d, v, T - 0.12 - d * 0.44, 0.22 + chance(i, 5) * 0.16, 0.24 + chance(i, 6) * 0.22, i); })));
  for (const [w0, w1] of [[20.2, 22.1], [9.7, 11.9]] as const) {
    const u = BOX.w - 4.9, v0 = north(w1), v1 = north(w0);
    parts.push(box([u - 0.22, v0, u + 0.22, v1], T + 0.4, T + 0.47, '#8a6547'), box([u + 0.2, v0, u + 0.27, v1], T + 0.55, T + 0.85, '#8a6547'),
      box([u - 0.2, v0 + 0.2, u + 0.27, v0 + 0.36], T, T + 0.42, PAVING), box([u - 0.2, v1 - 0.36, u + 0.27, v1 - 0.2], T, T + 0.42, PAVING));
  }
  for (const v of [north(16.6), north(16.2)]) parts.push(box([BOX.w - 5.5, v - 0.09, BOX.w - 5.32, v + 0.09], T - 0.1, T + 0.55, '#a3372b'));
  for (const [a, b] of [[[BOX.w - 0.15, north(9.8)], [BOX.w - 1.4, north(9.8)]], [[BOX.w - 1.4, north(9.8)], [BOX.w - 1.4, north(8.5)]], [[BOX.w - 1.4, north(8.5)], [BOX.w - 0.15, north(8.5)]]] as const) parts.push(...railing(a, b, T, T, IRON, { gap: 0.15, h: 1 }));
  const su0 = BOX.w - 9.75, su1 = BOX.w - 8.1, sv = north(2.6);
  parts.push(box([su0 - 0.05, sv - 0.05, su0 + 0.05, sv + 0.05], 0, 1.75, IRON), box([su1 - 0.05, sv - 0.05, su1 + 0.05, sv + 0.05], 0, 1.75, IRON), box([su0, sv - 0.05, su1, sv + 0.05], 0.72, 1.75, IRON), box([su0 + 0.09, sv - 0.075, su1 - 0.09, sv + 0.075], 0.8, 1.68, '#dfe2e4'));
  for (const [l, r] of [[su0, su1], [su1, su0]] as const) {
    const k = l < r ? 1 : -1, F = wallFrame(at(l, sv + 0.07 * k), at(r, sv + 0.07 * k), at((l + r) / 2, sv - k));
    parts.push(...nearOnly([F.slab(0.24, 1.41, -0.04, 0.03, 1.06, 0.26, '#b79c72'), F.slab(0.3, 0.44, -0.04, 0.03, 1.42, 0.16, '#28406f'), F.slab(0.5, 1.2, -0.04, 0.03, 1.46, 0.07, '#4a5c80'), F.slab(0.36, 1.3, -0.04, 0.03, 0.9, 0.07, '#4a5c80'),
      ...lettering(F, 0.42, 1.11, 0.16, 'LARKIN', '#28406f', { bold: 0.24, t: 0.0, deep: 0.06 })]));
  }
  parts.push(hedge([PATIO.front + 0.4, stepS + 0.4, PATIO.bed - 0.1, PATIO.wall - 0.4], T + 0.08, T + 1.75, HEDGE[0]!), hedge([PATIO.bed - 0.1, PATIO.s + 0.12, PATIO.e - 1, PATIO.wall - 0.4], T + 0.08, T + 1.45, HEDGE[1]!));
  const shoot = (u: number, v: number, i: number): RoofPart => bush(u, v, T + 1.3, 0.34 + chance(i) * 0.12, 0.42 + chance(i, 4) * 0.1, i);
  parts.push(...nearOnly([...range(18).flatMap((i) => [shoot(PATIO.front + 0.72 + i * 0.26, stepS + 0.76, i), shoot(PATIO.front + 0.72 + i * 0.26, PATIO.wall - 0.76, i + 20)]),
    ...range(11).flatMap((i) => [shoot(PATIO.front + 0.76, stepS + 0.8 + i * 0.27, i + 40), shoot(PATIO.bed - 0.46, stepS + 0.8 + i * 0.27, i + 60)])]));
  parts.push(...table(-21, 17.2, T, '#7a5a48'), ...table(-18.4, 17.2, T, '#7a5a48'));
  parts.push(...nearOnly(range(16).map((i) => { const u = PATIO.front + 0.8 + (i % 8) * 1.45 + chance(i) * 0.5, y = 0.35 + Math.floor(i / 8) * 0.6 + chance(i, 2) * 0.4, w = 0.25 + chance(i, 5) * 0.3; return box([u, PATIO.wall - 0.05, u + w, PATIO.wall + 0.16], y, y + 0.15, WALL); })));
  const drop = (T - WALK) / 4;
  for (const i of range(3)) parts.push(box([PATIO.e - 0.15 + i * 0.4, PATH.n + 0.02, PATIO.e + (i + 1) * 0.4, PATH.s - 0.02], 0, T - (i + 1) * drop, STEP));
  parts.push(box([PATIO.e + 1.1, PATH.n - 0.02, PATH.e, PATH.s + 0.02], 0.6, WALK, PAVING), box([PATH.e - 0.02, ENTRANCE.foot, ENTRANCE.e, ENTRANCE.landing], 0.6, WALK, PAVING));
  parts.push(box([PATIO.e, PATH.n - 0.36, PATH.e + 0.02, PATH.n + 0.02], WALK - 0.1, T - 0.22, COPING), cap([PATIO.e, PATH.wall - 0.33, PATH.e, PATH.wall], 0.9), box([PATH.e - 0.2, PATH.n - 1.5, ENTRANCE.u0, PATH.n], 0, T + 0.05, COPING));
  parts.push(box([PATIO.e, PATH.s, PATH.e, PATH.wall - 0.3], 0.7, 0.93, MULCH));
  parts.push(...BEDS.map(({ box: b, y0, top }) => heart(b, y0, top)));
  for (const r of range(4)) parts.push(...nearOnly(range(20).map((i) => { const k = r * 20 + i; return bush(-15.4 + r * 8.35 + i * 0.42, 15.0 + (i % 2) * 0.42 + chance(k, 7) * 0.12, T - 0.4, 0.42 + chance(k, 3) * 0.16, 0.94 + chance(k, 8) * 0.24, k); })));
  for (const r of range(4)) parts.push(...nearOnly(range(24).map((i) => { const k = r * 24 + i + 100; return bush(-15.3 + r * 8.35 + Math.floor(i / 3) * 1.05 + chance(k, 6) * 0.4, 18.15 + (i % 3) * 0.5, 0.88, 0.5 + chance(k, 2) * 0.22, 1.02 + chance(k, 5) * 0.38, k); })));
  const { u0, u1, head: h, foot: ft, landing, e } = ENTRANCE, tread = (ft - h) / 3;
  for (const i of range(3)) parts.push(box([u0, h + i * tread * 0.4 - 0.15, u1, h + (i + 1) * tread], 0, T - (i + 1) * drop, STEP));
  parts.push(box([u1, BOX.s - 0.1, e, RAMP_E.v0], 0, T + 0.05, COPING), cap([e, RAMP_E.v0 - 0.3, 24.65, RAMP_E.v0], T));
  for (const i of range(5)) parts.push(...nearOnly([bush(22.5 + i * 0.42, 15.1 + (i % 2) * 0.5, T - 0.05, 0.45, 0.62 + chance(i, 2) * 0.2, i + 60)]));
  for (const u of [u0 + 0.12, u1 - 0.12]) parts.push(...railing([u, h - 0.45], [u, h], T, T, IRON), ...railing([u, h], [u, ft + 0.25], T, WALK, IRON));
  for (const i of range(RAMP_S.n)) { const d = (RAMP_S.v1 - RAMP_S.v0) / RAMP_S.n; parts.push(box([RAMP_S.u0, RAMP_S.v0 + i * d - 0.1, RAMP_S.u1, RAMP_S.v0 + (i + 1) * d], 0, (WALK * (RAMP_S.n - i - 0.5)) / RAMP_S.n, PAVING)); }
  for (const i of range(RAMP_E.n)) { const d = (RAMP_E.u1 - RAMP_E.u0) / RAMP_E.n; parts.push(box([RAMP_E.u0 + i * d - 0.1, RAMP_E.v0, RAMP_E.u0 + (i + 1) * d, RAMP_E.v1], 0, (WALK * (RAMP_E.n - i - 0.5)) / RAMP_E.n, PAVING)); }
  parts.push(...railing([RAMP_S.u0 - 0.15, landing - 0.4], [RAMP_S.u0 - 0.15, RAMP_S.v1], WALK, 0.1, IRON), ...railing([RAMP_S.u1 + 0.15, landing], [RAMP_S.u1 + 0.15, RAMP_S.v1], WALK, 0.1, IRON));
  parts.push(cap([RAMP_E.u0, RAMP_E.v1, RAMP_E.u1, RAMP_E.v1 + 0.3], 0.9), ...railing([RAMP_E.u0, RAMP_E.v1 + 0.15], [RAMP_E.u1, RAMP_E.v1 + 0.15], 0.98, 0.98, IRON));
  return parts;
}

function roof(): RoofPart[] {
  const row = (a: number, b: number, v0: number, v1: number, high: number): RoofPart[] => {
    const low = 0.3, f = (u: number, v: number, y: number): CrystalPoint => at3(u, ROOF + y + 0.03, v);
    return [
      { type: 'solarPanels', from: at(a, v1), to: at(b, v1), facing: 's', depth: v1 - v0, low, high, y: ROOF, colour: '#3f5468' },
      { type: 'scoreLines', faces: [[f(a, v1, low), f(b, v1, low), f(b, v0, high), f(a, v0, high)]], dir: 'ribs', pitch: 1.65, width: 0.09, out: 0.02, colour: '#b9c0c4' },
    ];
  };
  return [
    ...row(-19.8, 22.2, 11.9, 14, 1.45), ...row(-19.7, 22.5, 7.3, 9.7, 2.25), ...row(-19.9, 1.1, -2.9, 0, 1.65), ...row(-19.7, 22.2, -8.5, -5.6, 1.6),
    box([6.3, 0.5, 9.9, 4.8], ROOF, ROOF + 4.1, '#a3a29c'), ...nearOnly([box([6.6, 0.8, 9.6, 4.5], ROOF + 4.1, ROOF + 4.16, IRON), ...range(6).map((i) => box([6.22, 0.42, 9.98, 4.88], ROOF + 0.6 + i * 0.55, ROOF + 0.72 + i * 0.55, '#7f7f7b'))]),
    box([16.8, -5.9, 20.8, -2.4], ROOF, ROOF + 1.6, '#a7a196'), box([-19.2, 5.2, -17.9, 6.3], ROOF, ROOF + 0.8, '#a7a196'), box([-15.6, 2.1, -14.7, 3], ROOF, ROOF + 0.9, '#8d8d88'),
    ...nearOnly([box([1.6, -5.2, 1.8, 6.4], ROOF + 0.25, ROOF + 0.45, '#b5b4af'), box([1.8, 0, 6.3, 0.2], ROOF + 0.25, ROOF + 0.45, '#b5b4af'), box([10, 1, 16.6, 1.2], ROOF + 0.25, ROOF + 0.45, '#b5b4af'), box([16.4, -2.4, 16.6, 1.2], ROOF + 0.25, ROOF + 0.45, '#b5b4af')]),
  ];
}

export default {
  osm: 'w23113405',
  name: 'Gerald Larkin Building',
  style: 'blank', wall: WALL, roof: MEMBRANE, trim: SMOOTH, glass: GLASS,
  surface: 'brick', mortar: JOINT,
  roofParts: [...southFront(), ...arcade(), ...stoneFronts(), ...relief(), ...porch(), ...grounds(), ...roof()],
} satisfies BuildingProfile;
