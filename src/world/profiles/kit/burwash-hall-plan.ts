import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.2, [381.78349562538, -439.69385816830]);
export const { at: ab, corner } = GRID;
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Side { F: Face; s(at: number): number; length: number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, length: n, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}
export const west = (a: number, b0: number, b1: number): Side => side([a, b0], [a, b1]), east = (a: number, b0: number, b1: number): Side => side([a, b1], [a, b0]);
export const north = (b: number, a0: number, a1: number): Side => side([a1, b], [a0, b]), south = (b: number, a0: number, a1: number): Side => side([a0, b], [a1, b]);

export const UPPER = { west: -4.6, east: 7.4, ridge: 1.4 } as const;
export interface House { b0: number; b1: number; eave: number; ridge: number }
export const HOUSES = {
  north: { b0: -78, b1: -58.5, eave: 10.03, ridge: 14 }, middle: { b0: -58.5, b1: -30.4, eave: 10.8, ridge: 15 },
  south: { b0: -30.4, b1: -11.2, eave: 10.03, ridge: 14 }, gate: { b0: -4.6, b1: 24.3, eave: 10.03, ridge: 14 },
} as const satisfies Record<string, House>;
export const BAYS = { a: 8.9, half: 2.3, top: 11.1, at: [-53.2, -35.95] } as const;
export const CANTED = { out: 1.3, half: 2.2, front: 1.07, top: 7.7, at: [-55.75, -33.2] } as const;
export const WING = { a: -6.3, b0: 14.2, b1: 24.3, top: 10.9, gable: [14.2, 16.75, 19.3] as const, apex: 14.3 } as const;

export const TOWER = { a0: 0, a1: 9, b0: -12.85, b1: -3.7, top: 19.8, parapet: 21.45 } as const;
export const TURRET = { a: 8.9, b: -4.45, r: 1.42, top: 20, cap: 23.6 } as const;
export const FRONT = { a: -10.6, b0: -11.2, b1: -4.6, top: 10, parapet: 10.7 } as const;
export const GATE = { b0: -9.6, b1: -6.75, mid: -8.17, clear: 3.12 } as const;
export const CROSS = { a0: -8.7, a1: -6.7, mid: -7.7, clear: 2.72 } as const;

export const LOWER = { west: -4, east: 5.8, b0: 24.3, b1: 85.8, parapet: 9.65, eave: 8.0, ridge: 14.7, crest: 0.9 } as const;
export const GABLES_W = [29, 36, 44.4, 51.4, 59.75, 66.75, 73.55] as const, GABLES_E = [29.2, 36.2, 44.5, 51.5, 59.9, 66.9, 75.2, 82.2] as const;
export const DOORS_L = [32.5, 47.9, 63.2] as const, STAIRS_E = [32.7, 48, 63.4, 78.7] as const;
export const PORCH = { half: 0.72, back: -2.3, clear: 2.62 } as const;
export const ACROSS = { a0: -19.1, a1: -4, b0: 76.2, b1: 85.8, ridge: 14.7, gables: [-14.65, -7.75], gablesS: [-14.5, -7.6, -1.85], door: -7.9, end: 87, end0: -0.35 } as const;
export const BAY_L = { b: 82.4, out: 1.42, half: 1.35, front: 0.7, top: 3.05 } as const;

export const DOORS = { north: -67.6, middle: -44.5, south: -21.35, gate: 4.6 } as const;
export const STEP = { half: 1.05, out: 1.15, top: 0.16 } as const;
export const RAIL = { a: -5, half: 0.11, kerb: 0.14, top: 1.12, runs: [[24.6, 31.2], [33.8, 46.6], [49.2, 61.75], [64.65, 75.5]] } as const;
export const COURT = { a0: -24.35, b0: 60.05, a1: -9.4, b1: 70.55, cols: 10, rows: 7, top: 0.13 } as const;
export const FLIGHT = { half: 1.35, treads: [[1.05, 0.15], [0.7, 0.3]] } as const;
export const STACKS = {
  ridge: [[1.75, -77.5, 2.6, 0.95, 16.8], [1.7, -58.5, 3.2, 1, 17.3], [1.85, -30.4, 3.1, 1, 17.1], [1.8, 17.7, 3.2, 1, 16.9]],
  wing: [[-5.65, 20.2, 1.2, 2.3, 15.1]],
  lower: [[-1, 40.35, 2.4, 1.1, 15.4], [-1, 70.7, 2.4, 1.1, 15.4], [-9.3, 82.9, 1.1, 2.1, 15.2], [-18.75, 79.5, 1.2, 2.5, 15.4]],
} as const;

export interface Piece { outline: readonly AB[]; top: number }
const at = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
export const octagon = (a: number, b: number, r: number): AB[] => Array.from({ length: 8 }, (_, i): AB => { const q = ((i + 0.5) * Math.PI) / 4; return [a + r * Math.cos(q), b + r * Math.sin(q)]; });
export const canted = (b: number): AB[] => { const { out, half, front } = CANTED, w = UPPER.west; return [[w + 0.2, b - half], [w, b - half], [w - out, b - front], [w - out, b + front], [w, b + half], [w + 0.2, b + half]]; };
const bayL = (): AB[] => { const { b, out, half, front } = BAY_L, e = LOWER.east; return [[e - 0.2, b - half], [e, b - half], [e + out, b - front], [e + out, b + front], [e, b + half], [e - 0.2, b + half]]; };
const step = (wall: number, b: number, k: 1 | -1 = -1): Piece => { const p = wall + k * 0.1, q = wall + k * (STEP.out - 0.05); return at(Math.min(p, q), b - STEP.half + 0.05, Math.max(p, q), b + STEP.half - 0.05, STEP.top - 0.04); };
const stack = ([a, b, da, db, top]: readonly [number, number, number, number, number]): Piece => at(a - da / 2, b - db / 2, a + da / 2, b + db / 2, top);

export const PIECES: readonly Piece[] = [
  { outline: octagon(TURRET.a, TURRET.b, TURRET.r), top: TURRET.top }, at(TOWER.a0, TOWER.b0, TOWER.a1, TOWER.b1, TOWER.top),
  at(8.8, -12.5, 9.55, -10.95, 10.4),
  at(FRONT.a, FRONT.b0, FRONT.a + 0.45, FRONT.b1, FRONT.parapet), at(FRONT.a, FRONT.b0, 0.1, FRONT.b0 + 0.45, FRONT.parapet), at(FRONT.a, FRONT.b1 - 0.45, 0.1, FRONT.b1, FRONT.parapet), at(FRONT.a, FRONT.b0, 0.1, FRONT.b1, FRONT.top),
  ...STACKS.lower.map(stack), stack(STACKS.wing[0]),
  ...Object.values(HOUSES).map((h) => at(UPPER.west, h.b0, UPPER.east, h.b1, h.eave - 0.06)), at(UPPER.west + 0.1, -11.3, UPPER.east, -3.7, 9.97),
  ...BAYS.at.map((b) => at(7.2, b - BAYS.half, BAYS.a, b + BAYS.half, BAYS.top)), ...CANTED.at.map((b): Piece => ({ outline: canted(b), top: CANTED.top })),
  at(WING.a, WING.b0, UPPER.west + 0.2, WING.b1, WING.top),
  at(LOWER.west, LOWER.b0, 4.6, 84.6, LOWER.parapet - 0.12), at(4.5, LOWER.b0, LOWER.east, ACROSS.b1, LOWER.eave - 0.1), at(ACROSS.a0, ACROSS.b0, ACROSS.a1 + 0.1, 84.6, LOWER.parapet - 0.12),
  at(ACROSS.a0, 84.5, ACROSS.end0 + 0.1, ACROSS.b1, LOWER.eave - 0.1), at(ACROSS.end0, 84.5, LOWER.east, ACROSS.end, LOWER.eave - 0.08), { outline: bayL(), top: BAY_L.top },
  ...[DOORS.north, DOORS.middle, DOORS.south, DOORS.gate].map((b) => step(UPPER.west, b)), ...DOORS_L.slice(0, 2).map((b) => step(LOWER.west, b)), ...FLIGHT.treads.map(([out, y]) => at(LOWER.west - out + 0.06, DOORS_L[2] - FLIGHT.half + 0.06, LOWER.west - 0.1, DOORS_L[2] + FLIGHT.half - 0.06, y - 0.05)),
  at(ACROSS.door - STEP.half + 0.05, ACROSS.b0 - STEP.out + 0.05, ACROSS.door + STEP.half - 0.05, ACROSS.b0 - 0.1, STEP.top - 0.04),
  ...RAIL.runs.map(([b0, b1]) => at(RAIL.a - RAIL.half, b0, RAIL.a + RAIL.half, b1, 0.1)),
  at(COURT.a0 + 1.6, COURT.b0 + 1.6, COURT.a1 - 1.6, COURT.b1 - 1.6, 0.1),
];
export const PASSAGES: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  ...([[FRONT.a - 0.3, FRONT.a + 0.6, FRONT.a + 0.2], [FRONT.a + 0.3, 0.2, -5], [-0.2, 9.3, 4]] as const).map(([a0, a1, a]) => ({ at: [a, GATE.mid] as AB, clear: GATE.clear, outline: rect(a0, GATE.b0, a1, GATE.b1) })),
  ...([[FRONT.b0 - 0.3, FRONT.b0 + 0.6, FRONT.b0 + 0.2], [FRONT.b0 + 0.3, GATE.b0 + 0.15, -10.2], [GATE.b1 - 0.15, FRONT.b1 - 0.3, -5.9], [FRONT.b1 - 0.6, FRONT.b1 + 0.3, FRONT.b1 - 0.2]] as const).map(([b0, b1, b]) => ({ at: [CROSS.mid, b] as AB, clear: CROSS.clear, outline: rect(CROSS.a0, b0, CROSS.a1, b1) })),
  ...DOORS_L.map((b) => ({ at: [-1, b] as AB, clear: PORCH.clear, outline: rect(LOWER.west - 0.3, b - PORCH.half, PORCH.back, b + PORCH.half) })),
];
