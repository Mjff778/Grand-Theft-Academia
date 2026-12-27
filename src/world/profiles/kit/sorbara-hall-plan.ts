import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const CENTRE = [545.03913, -313.28271] as const;
const GRID = packGrid(16.37, CENTRE);
const [COS, SIN] = [Math.cos((16.37 * Math.PI) / 180), Math.sin((16.37 * Math.PI) / 180)];
export const ab = (a: number, b: number): LocalXZ => [a * COS + b * SIN, b * COS - a * SIN];
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const fromWorld = (x: number, z: number): AB => { const u = x - CENTRE[0], v = z - CENTRE[1]; return [u * COS - v * SIN, u * SIN + v * COS]; };

export const SOUTH = { w: -19.4, e: 26.9, n: 10.6, s: 22.3, ridge: 16.45 } as const;
export const MIDDLE = { w: -9.3, e: 3.3, ridge: -3 } as const;
export const NORTH = { w: -12.6, e: 7.6, n: -32.7, s: -21.1, ridge: -26.9 } as const;
export const EAVES = 12.3, RIDGE = 18.35;
export const STAIRS = [{ w: -21.9, e: SOUTH.w, n: 14.3, s: 18.9 }, { w: -15.3, e: NORTH.w, n: -29.6, s: -24.85 }] as const;
export const BLANKS = [{ w: -10.6, n: 0.92, s: 6.08 }, { w: -10.6, n: -17.2, s: -12.2 }] as const;
export const BAY = { out: 0.4, half: 1.85, top: 10.9 } as const;
export const GABLES = { south: [-10.85, 3.6, 18.05], court: [7.2, 18], west: -10.85, east: [3.6, -14.4] } as const;
export const SLYPE = { b: -5.4, half: 1.25, clear: 4.15 } as const;
export type Floor = readonly [sill: number, head: number];
export const FLOORS: readonly Floor[] = [[0.38, 1.92], [3.05, 5], [6.2, 7.75], [8.95, 10.45]];
export const ATTIC: Floor = [11.95, 13.3];
export const PAD = { w: 3.9, e: 9.2, n: -19.2, s: -11.1 } as const;
export const HEDGE = { w: -8.4, e: 9.6, n: -37.9, s: -36.6 } as const;
export const BEECH = ([[546.4, -348.2], [549.4, -349.7], [552.2, -349.7], [552.3, -346.8], [550.2, -344.6], [547.6, -344.8]] as const).map(([x, z]) => fromWorld(x, z));
export const CORNER = ([[525.3, -352], [526.7, -352], [528, -349.4], [526.9, -348.9]] as const).map(([x, z]) => fromWorld(x, z));
export const LOWWALL = { n: fromWorld(551.95, -357.4), s: fromWorld(551.95, -353.7) } as const;
export const SIGN = { s: fromWorld(583.1, -303.2), n: fromWorld(581.9, -305.4) } as const;
export const strip = (p: AB, q: AB, h: number, past = 0): AB[] => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, k = (r: AB, d: number, e: number): AB => [r[0] + u[0] * e - u[1] * d, r[1] + u[1] * e + u[0] * d];
  return [k(p, h, -past), k(p, -h, -past), k(q, -h, past), k(q, h, past)];
};

export interface Piece { outline: readonly AB[]; top: number }
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const PIECES: readonly Piece[] = [
  { outline: rect(SOUTH.w, SOUTH.n, SOUTH.e, SOUTH.s), top: EAVES }, { outline: rect(NORTH.w, NORTH.n, NORTH.e, NORTH.s), top: EAVES },
  { outline: rect(MIDDLE.w, NORTH.s, MIDDLE.e, SOUTH.n), top: EAVES },
  ...STAIRS.map((t) => ({ outline: rect(t.w, t.n, t.e, t.s), top: EAVES })), ...BLANKS.map((t) => ({ outline: rect(t.w, t.n, MIDDLE.w, t.s), top: EAVES })),
  ...[GABLES.south[0], GABLES.south[2]].map((a) => ({ outline: rect(a - BAY.half, SOUTH.s, a + BAY.half, SOUTH.s + BAY.out), top: BAY.top })),
  ...GABLES.court.map((a) => ({ outline: rect(a - BAY.half, SOUTH.n - BAY.out, a + BAY.half, SOUTH.n), top: BAY.top })),
  ...GABLES.east.map((b) => ({ outline: rect(MIDDLE.e, b - BAY.half, MIDDLE.e + BAY.out, b + BAY.half), top: BAY.top })),
  { outline: strip(LOWWALL.n, LOWWALL.s, 0.15), top: 0.4 },
  { outline: rect(PAD.w, PAD.n, PAD.e, PAD.s), top: 0.12 }, { outline: strip(SIGN.s, SIGN.n, 0.3, 0.1), top: 0.12 },
  { outline: rect(HEDGE.w + 0.3, HEDGE.n + 0.25, HEDGE.e - 0.3, HEDGE.s - 0.25), top: 0.1 },
  { outline: strip(fromWorld(548, -347), fromWorld(551.2, -347.6), 0.8), top: 0.1 }, { outline: strip(fromWorld(526.4, -351.4), fromWorld(527.1, -349.7), 0.4), top: 0.1 },
];
export const LIFTED = { at: [MIDDLE.ridge, SLYPE.b] as AB, clear: SLYPE.clear, outline: rect(MIDDLE.w - 0.3, SLYPE.b - SLYPE.half, MIDDLE.e + 0.3, SLYPE.b + SLYPE.half) } as const;

const behind = (p: AB, q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 + (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 - (3 * (q[0] - p[0])) / l]; };
export const packFace = (p: AB, q: AB): Face => face(cornerOf(p), cornerOf(q), ab(...behind(p, q)));
export const freeFace = (p: AB, q: AB): Face => face(ab(...p), ab(...q), ab(...behind(p, q)));
