import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.45 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const T = 1.1, RISERS = 7;

export const TOWER = { u0: -29.8, v0: 19.1, u1: -3.6, v1: 45.4, soffit: T + 4.5, top: T + 57.5, rim: T + 57.9 } as const;
export const MAIN = { u0: -23.1, v0: -50.2, u1: 21.1, v1: 6.1, eaves: T + 2.7, top: T + 12.1, recess: 0.7 } as const;
export const HALL = { top: T + 9.8, u0: 3.45, u1: 12.9, lobby: [25.6, 38.6], north: 20.9, south: 60.5, end: 59.6, east: 25.2, bay: 2.96 } as const;
export const TERRACE = { u0: -31.7, v0: -54.4, u1: 23.9, v1: 61.7, east: 26.4 } as const;

export interface Piece { outline: readonly UV[]; top: number;  at: UV }
const { u0: W, v0: N, u1: E, v1: S } = TERRACE;
const terrace = (u0: number, v0: number, u1: number, v1: number): Piece => ({ outline: rect(u0, v0, u1, v1), top: T, at: [(u0 + u1) / 2, (v0 + v1) / 2] });

export const PIECES = {
  tower: { outline: rect(TOWER.u0, TOWER.v0, TOWER.u1, TOWER.v1), top: TOWER.top, at: [-16.7, 32.2] },
  main: { outline: rect(MAIN.u0, MAIN.v0, MAIN.u1, MAIN.v1), top: MAIN.top, at: [0, -20] },
  hall: {
    outline: [[HALL.u0, MAIN.v1], [HALL.u1, MAIN.v1], [HALL.u1, HALL.north], [22.4, HALL.north], [22.4, 22.2], [24.9, 22.2], [24.9, 25.4], [HALL.east, 25.4],
      [HALL.east, HALL.south], [5.3, HALL.south], [5.3, HALL.end], [HALL.u0, HALL.end], [HALL.u0, 38.6], [TOWER.u1, 38.6], [TOWER.u1, 25.6], [HALL.u0, 25.6]],
    top: HALL.top, at: [16, 40],
  },
  west: terrace(W, N, MAIN.u0, MAIN.v1),
  north: terrace(MAIN.u0, N, E, MAIN.v0),
  east: terrace(MAIN.u1, MAIN.v0, E, MAIN.v1),
  plaza: terrace(W, MAIN.v1, HALL.u0, TOWER.v0),
  plazaEnd: terrace(TOWER.u1, TOWER.v0, HALL.u0, 25.6),
  court: terrace(HALL.u1, MAIN.v1, E, HALL.north),
  courtEnd: terrace(22.4, HALL.north, TERRACE.east, 22.2),
  huron: terrace(W, TOWER.v0, TOWER.u0, TOWER.v1),
  south: terrace(W, TOWER.v1, HALL.u0, S),
  southEntry: terrace(TOWER.u1, 38.6, HALL.u0, TOWER.v1),
  ledge: terrace(HALL.u0, HALL.south, TERRACE.east, S),
  notch: terrace(HALL.u0, HALL.end, 5.3, HALL.south),
  ledgeEast: terrace(HALL.east, 22.2, TERRACE.east, HALL.south),
  shaft: { outline: rect(41.9, 22.6, 44.5, 23.4), top: 15.4, at: [43.2, 23] },
  shaftStem: { outline: rect(42.8, 23.4, 43.6, 25.2), top: 15, at: [43.2, 24.5] },
} satisfies Record<string, Piece>;

export const FLIGHTS: { at: UV; out: UV; width: number }[] = [
  { at: [W, 12.3], out: [-1, 0], width: 7.4 },
  { at: [0.3, S], out: [0, 1], width: 8.2 },
  { at: [E, 12.3], out: [1, 0], width: 7.4 },
  { at: [-26.3, N], out: [0, -1], width: 4 },
  { at: [21.4, N], out: [0, -1], width: 3.6 },
];
