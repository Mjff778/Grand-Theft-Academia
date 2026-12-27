import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17, [221.41003, -546.73834]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const NORTH = { a0: -18.8, a1: 5.5, b0: -13.3, b1: -4.8, mid: -9.05 } as const;
export const SOUTH = { a0: -13.45, a1: 5.5, b0: 12.75, b1: 20.7, mid: 16.72 } as const;
export const MAIN = { a0: -11.2, a1: 5.5 } as const;
export const NE = { a0: 4.7, a1: 20.6, b0: -18.3, b1: -7.6 } as const;
export const SE = { a0: 1.7, a1: 8.85, b0: 17.4, b1: 29.55, mid: 5.27 } as const;
export const STUB = { a0: 15.6, a1: 20.6, b0: -20.3, b1: -18.3, top: 4.4 } as const;
export const ANNEX = { a0: -18.2, a1: -9.6, b0: -21.3, b1: -17, mid: -19.15, top: 5.15 } as const;
export const LINK = { a0: -17, a1: -9.6, b0: -17.2, b1: -13.3, mid: -13.6, top: 4.4 } as const;
export const BACK = { a0: 5.5, a1: 8.3, b0: 0.5, b1: 6.4, top: 5.4 } as const;
export const TOWER = { a: -0.08, b: 22.55, r: 1.9, foot: 9.2, top: 13 } as const;
export const WALL_TOP = 11.2, SE_TOP = 8.65, RIDGE = 15.65, NE_DECK = 15, SE_RIDGE = 12.6;
export const PLINTH = 1.2;
export const BAYS = {
  north: { wall: NORTH.a0, at: -9.05, foot: 3.55, front: 2.42, out: 1.15, top: 9.7 },
  south: { wall: SOUTH.a0, at: 16.78, foot: 3.55, front: 2.42, out: 1.15, top: 6.3 },
} as const;
export const HALL_BAY = { b0: 8.7, front: 9.85, b1: 12.75, out: 1.2, top: 6.25 } as const;
export const DOOR = { b: 3.87, recess: 1.12, half: 2.75, out: 0.55, landing: -13.3, tread: 0.3, risers: 7, pier: [1.02, 1.55] } as const;
export const TERRACE = { a0: -13.4, b1: 24.9 } as const;
export const STAIR = { a0: -4.6, a1: -0.72, b0: 24.9, tread: 0.3, risers: 8, cheek: 0.45, end: 27.15 } as const;
export const PLANTER = { a0: 0.72, b0: 25.3, b1: 30.4, a1: 8.5, wall: 0.16, top: 0.42 } as const;
export const FENCES: readonly (readonly [AB, AB])[] = [
  [[-47.1, -6], [-47.6, 18.3]], [[-46.8, 25], [-46.8, 40.35]], [[-46.8, 40.35], [-13.9, 40.35]], [[-13.9, 40.35], [-0.6, 40.35]],
  [[3.2, 40.35], [8.6, 40.35]], [[-13.9, 40.35], [-13.6, 25.6]],
];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}
export const canted = ({ wall, at, foot, front, out }: { wall: number; at: number; foot: number; front: number; out: number }): AB[] =>
  [[wall, at - foot], [wall - out, at - front], [wall - out, at + front], [wall, at + foot]];
export const hallBay = (): AB[] => [[MAIN.a0, HALL_BAY.b0], [MAIN.a0 - HALL_BAY.out, HALL_BAY.front], [MAIN.a0 - HALL_BAY.out, HALL_BAY.b1]];
export const octagon = (r: number, c: AB = [TOWER.a, TOWER.b]): AB[] => Array.from({ length: 8 }, (_, i): AB => { const q = Math.PI / 8 + (i * Math.PI) / 4, d = r / Math.cos(Math.PI / 8); return [c[0] + d * Math.cos(q), c[1] + d * Math.sin(q)]; });

export interface Piece { outline: readonly AB[]; top: number }
const whole = ({ a0, a1, b0, b1 }: { a0: number; a1: number; b0: number; b1: number }): AB[] => rect(a0, b0, a1, b1);
const inward = (outline: readonly AB[], d: number): AB[] => [[outline[0]![0] + d, outline[0]![1]], ...outline.slice(1, -1), [outline.at(-1)![0] + d, outline.at(-1)![1]]];
const strip = ([p, q]: readonly [AB, AB], h: number): AB[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((q[0] - p[0]) / l) * h, v = ((q[1] - p[1]) / l) * h; return [[p[0] - v, p[1] + u], [q[0] - v, q[1] + u], [q[0] + v, q[1] - u], [p[0] + v, p[1] - u]]; };
const rise = PLINTH / STAIR.risers, up = PLINTH / DOOR.risers;
export const PIECES: readonly Piece[] = [
  { outline: octagon(TOWER.r), top: TOWER.top },
  { outline: [[NORTH.a0, NORTH.b0], [NORTH.a1, NORTH.b0], [SOUTH.a1, SOUTH.b1], [SOUTH.a0, SOUTH.b1], [SOUTH.a0, SOUTH.b0], [MAIN.a0, SOUTH.b0], [MAIN.a0, NORTH.b1], [NORTH.a0, NORTH.b1]], top: WALL_TOP },
  { outline: whole(NE), top: WALL_TOP - 0.1 },
  { outline: inward(canted(BAYS.north), 0.4), top: BAYS.north.top - 0.1 },
  { outline: rect(TOWER.a - TOWER.r, SOUTH.b1 - 0.5, TOWER.a + TOWER.r, TOWER.b + TOWER.r), top: TOWER.foot },
  { outline: whole(SE), top: SE_TOP },
  { outline: rect(STUB.a0, STUB.b0, STUB.a1, STUB.b1 + 0.4), top: STUB.top },
  { outline: inward(canted(BAYS.south), 0.4), top: BAYS.south.top - 0.1 },
  { outline: [...inward(hallBay(), 0.4).slice(0, 3), [MAIN.a0 + 0.4, HALL_BAY.b1 + 0.3]], top: HALL_BAY.top - 0.1 },
  { outline: rect(BACK.a0 - 0.4, BACK.b0, BACK.a1, BACK.b1), top: BACK.top },
  { outline: whole(ANNEX), top: ANNEX.top },
  { outline: rect(LINK.a0, LINK.b0, LINK.a1, LINK.b1 + 0.4), top: LINK.top },
  ...[-1, 1].map((k): Piece => { const [p, q] = [DOOR.b + k * DOOR.recess, DOOR.b + k * DOOR.half].sort((m, n) => m - n) as [number, number]; return { outline: rect(MAIN.a0 - DOOR.out, p, MAIN.a0 + 0.4, q), top: 4.5 }; }),
  { outline: [[TERRACE.a0, SOUTH.b1 - 0.4], [-2.1, SOUTH.b1 - 0.4], [-2.1, 24.57], [STAIR.a1 + STAIR.cheek, 24.57], [STAIR.a1 + STAIR.cheek, TERRACE.b1], [TERRACE.a0, TERRACE.b1]], top: PLINTH - 0.1 },
  ...[STAIR.a0 - STAIR.cheek, STAIR.a1].map((a): Piece => ({ outline: rect(a, TERRACE.b1 - 0.3, a + STAIR.cheek, STAIR.end), top: PLINTH })),
  ...Array.from({ length: STAIR.risers - 1 }, (_, i): Piece => ({ outline: rect(STAIR.a0 + 0.02, TERRACE.b1 - 0.2, STAIR.a1 - 0.02, STAIR.b0 + STAIR.tread * (i + 1) - 0.06), top: PLINTH - rise * (i + 1) - 0.07 })),
  { outline: rect(DOOR.landing + 0.06, DOOR.b - 0.92, MAIN.a0 - 0.12, DOOR.b + 0.92), top: PLINTH - 0.1 },
  ...Array.from({ length: DOOR.risers - 1 }, (_, i): Piece => ({ outline: rect(DOOR.landing - DOOR.tread * (i + 1) + 0.06, DOOR.b - 0.92, DOOR.landing + 0.2, DOOR.b + 0.92), top: PLINTH - up * (i + 1) - 0.07 })),
  { outline: rect(PLANTER.a0, PLANTER.b0, SE.a0 + 0.3, PLANTER.b1), top: PLANTER.top - 0.12 },
  { outline: rect(PLANTER.a0, SE.b1 - 0.3, PLANTER.a1, PLANTER.b1), top: PLANTER.top - 0.12 },
  ...FENCES.map((f): Piece => ({ outline: strip(f, 0.14), top: 0.08 })),
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
