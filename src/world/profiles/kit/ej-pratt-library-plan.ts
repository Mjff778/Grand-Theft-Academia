import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type UV = readonly [u: number, v: number];
const CENTRE: LocalXZ = [355.54654572254896, -380.0898645012306];
const GRID = packGrid(16.3, CENTRE);
export const { at, corner, wall: gridWall } = GRID;
export const at3 = (u: number, y: number, v: number): CrystalPoint => { const p = at(u, v); return [p[0], y, p[1]]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const BOX = { w: -16.3, e: 16.3, n: -18.6, s: 18.6 } as const;
export const CORE = { w: -13.9, e: 13.9, n: -16.2, s: 16.2 } as const;
export const SLAB = { w: -16.6, e: 16.6, n: -18.9, s: 18.9 } as const;
export const SOFFIT = 2.7, COPING = 10, EAVES = 12.4, TOP = 13.45, TERRACE = 0.12;
export const SLABS = { front: 39, side: 44, course: 1.42 } as const;
export const BAYS = 4;

const PITCH = (BOX.e - BOX.w) / SLABS.front;
export const DOOR = { u0: BOX.e - 20 * PITCH, u1: BOX.e - 12 * PITCH, head: 3.6, back: -16.35, mid: BOX.e - 16 * PITCH } as const;
export const STAIR = { half: 3.55, edge: -20.1, run: 0.36, rise: 0.16, top: 0.96 } as const;
export const TREADS = range(5).map((i) => ({ v: STAIR.edge - (i + 1) * STAIR.run, top: STAIR.top - (i + 1) * STAIR.rise }));

export const RAMP = { u: 9.2, v: -22.8, r: 3.4, half: 0.72, foot: 5.9 } as const;
export interface Station { p: UV; d: UV; y: number }
export const STATIONS: readonly Station[] = (() => {
  const start = DOOR.mid + STAIR.half - 0.02, pts: { p: UV; d: UV }[] = [{ p: [start, RAMP.v + RAMP.r], d: [1, 0] }], n = 10;
  for (const i of range(n + 1)) { const q = (Math.PI * i) / n; pts.push({ p: [RAMP.u + RAMP.r * Math.sin(q), RAMP.v + RAMP.r * Math.cos(q)], d: [Math.cos(q), -Math.sin(q)] }); }
  pts.push({ p: [(RAMP.u + RAMP.foot) / 2, RAMP.v - RAMP.r], d: [-1, 0] }, { p: [RAMP.foot, RAMP.v - RAMP.r], d: [-1, 0] });
  const s = [0];
  pts.slice(1).forEach(({ p }, i) => s.push(s[i]! + Math.hypot(p[0] - pts[i]!.p[0], p[1] - pts[i]!.p[1])));
  const all = s[s.length - 1]!;
  return pts.map((q, i) => ({ ...q, y: STAIR.top + (0.12 - STAIR.top) * (s[i]! / all) }));
})();
export const edges = ({ p, d }: Station, half: number): readonly [UV, UV] => [[p[0] - d[1] * half, p[1] + d[0] * half], [p[0] + d[1] * half, p[1] - d[0] * half]];

export const PERGOLA = { u: -3.4, posts: range(6).map((i) => -40.85 + i * 3.5), roof: { u0: -5.75, u1: -2.3, v0: -41.6, v1: -22.7, low: 2.5, high: 2.95 }, bed: { u0: -3.0, u1: -1.5 }, runs: [[-41, -30.2], [-27, -22.9]] } as const;

export const FALL = { u0: 16.3, u1: 31.6, v0: -15.4, v1: -15.1, top: 1.7, at: 24.2, wide: 1.3 } as const;
export const SEATS: readonly (readonly [u0: number, v0: number, u1: number, v1: number])[] = [[24.7, -8.0, 31.2, -7.55], [27.7, -12.8, 31.6, -12.35], [25.4, -1.0, 30.6, -0.55], [25.2, 10.35, 31.6, 10.8]];
export const SEAT = 0.46;
export const POOL: readonly UV[] = [[17.1, -12.6], [21.7, -12.3], [22.7, -14.9], [26, -14.9], [26.1, -11.9], [25.7, -8.6], [24.6, -7.4], [25.4, -5], [25.2, -3.1], [23.3, -2.8], [20.8, -5.3], [17.1, -5.4]];
export const ROCKS = { great: [22.0, -6.7], small: [20.4, -11.2] } as const;

export const HIDDEN: readonly (readonly [u: number, v: number, top: number])[] = [[28.2, -10.2, 0.5], [20.05, -11.55, 0.2], [27.3, -3.7, 0.2], [30.6, -3.9, 0.2], [20, -3.2, 0.2], [19.8, 2.9, 0.2], [22, 5.6, 0.2], [26.3, 2.9, 0.2], [28.6, 3, 0.2]];

export interface Piece { outline: readonly UV[]; top: number; at?: UV; under?: number }
const block = (u0: number, v0: number, u1: number, v1: number, top: number): Piece => ({ outline: rect(u0, v0, u1, v1), top });
export const PIECES: readonly Piece[] = [
  block(CORE.w, CORE.n, CORE.e, CORE.s, TOP - 0.15),
  block(CORE.w, BOX.n, DOOR.u0, CORE.n, COPING), block(DOOR.u1, BOX.n, BOX.e, FALL.v0, COPING),
  { outline: [[BOX.w, BOX.n], [CORE.w, BOX.n], [CORE.w, CORE.s], [CORE.e, CORE.s], [CORE.e, FALL.v0], [BOX.e, FALL.v0], [BOX.e, BOX.s], [BOX.w, BOX.s]], top: COPING, at: [0, 17.4], under: SOFFIT },
  block(DOOR.mid - STAIR.half + 0.06, STAIR.edge + 0.06, DOOR.mid + STAIR.half - 0.06, BOX.n - 0.14, STAIR.top - 0.07), block(DOOR.u0 + 0.12, BOX.n - 0.14, DOOR.u1 - 0.12, CORE.n - 0.12, STAIR.top - 0.07),
  ...TREADS.map(({ v, top }) => block(DOOR.mid - STAIR.half + 0.06, v + 0.06, DOOR.mid + STAIR.half - 0.06, STAIR.edge + 0.5, top - 0.07)),
  ...STATIONS.slice(0, -1).map((a, i): Piece => { const b = STATIONS[i + 1]!, [p, q] = edges(a, RAMP.half - 0.05), [r, s] = edges(b, RAMP.half - 0.05); return { outline: [p, r, s, q], top: Math.max(0.1, Math.floor((b.y - 0.01) * 10) / 10) }; }),
  block(FALL.u0, FALL.v0, FALL.u1, FALL.v1, FALL.top), ...SEATS.map(([a, b, c, d]) => block(a, b, Math.min(c, b === -8 ? 27 : c), d, SEAT)),
  ...HIDDEN.map(([a, b, h]) => block(a, b, a + 0.75, b + 0.75, h)),
  block(ROCKS.great[0] - 0.4, ROCKS.great[1] - 0.4, ROCKS.great[0] + 0.4, ROCKS.great[1] + 0.4, 0.5),
  ...PERGOLA.runs.map(([a, b]) => block(PERGOLA.bed.u0 + 0.05, a + 0.05, PERGOLA.bed.u1 - 0.05, b - 0.05, 0.1)),
];
export const local = (p: UV): LocalXZ => corner(p[0], p[1]);
