import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.6 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const octagon = (u: number, v: number, r: number): UV[] =>
  Array.from({ length: 8 }, (_, i): UV => { const q = ((i + 0.5) * Math.PI) / 4; return [u + r * Math.cos(q), v + r * Math.sin(q)]; });

export interface Piece { outline: readonly UV[]; top: number }
export interface Rubble { outline: LocalXZ[]; top: number }
const piece = (outline: readonly UV[], top: number): Piece => ({ outline, top });

export const FRONT = 30.5;
export const BAY = { u0: -36.7, u1: -29.7, v: 34.2 };
export const EAST_BAY = { u0: 8.3, u1: 15.9, v: 34.6 };
export const LOGGIA = 26.6;
export const HALL = { u0: 28.2, u1: 41.8, v0: -8.9, v1: 28.4 };
export const QUAD = { u0: -36.6, u1: 22.85, v0: -8.5, v1: 12.5 };
export const WEST = -54.2;
export const WEST_ENTRY = { u: -55.7, v0: -0.6, v1: 5.4 };
export const NORTH = -27.5;

export const ORIELS = [[-20.1, -19.1, -16.4, -15.4], [-5.7, -4.7, -2.3, -1.3]] as const;
export const TURRETS = [[29.1, 27.8, 1.05], [40.9, 27.8, 1.05]] as const;
export const STACKS = [[-37, 22.3, 20.4, 24.6], [-29.4, 22.3, 20.6, 24.8], [7.8, 22.4, 20.4, 24.6], [16.2, 22.4, 20.2, 24.2]] as const;

export const LANDING = 2.1;
const RISE = LANDING / 11;
export type Tread = readonly [u0: number, v0: number, u1: number, v1: number, top: number];
const flight = (n: number, at: (k: number) => [number, number, number, number], top: (k: number) => number): Tread[] =>
  Array.from({ length: n }, (_, i): Tread => [...at(i + 1), +top(i + 1).toFixed(3)]);
export const STEPS = {
  landing: [[-36.2, 34.2, -30.2, 35.4, LANDING], [-30.2, 34.2, -28.4, 36.4, LANDING]] as Tread[],
  south: flight(10, (k) => [-35.6, 35.4 + (k - 1) * 0.34, -30.8, 35.4 + k * 0.34], (k) => LANDING - k * RISE),
  east: flight(10, (k) => [-28.4 + (k - 1) * 0.34, 34.4, -28.4 + k * 0.34, 36.4], (k) => LANDING - k * RISE),
  ramp: flight(10, (k) => [-36.2 - k * 1.25, 34.2, -36.2 - (k - 1) * 1.25, 36], (k) => LANDING - k * RISE),
  eastBay: [[10.2, 34.6, 14.2, 35.4, 0.2]] as Tread[],
  museum: [[-55.1, -13.5, WEST, -11.3, 0.4], [-55.5, -13.7, -55.1, -11.1, 0.2]] as Tread[],
  westRamp: [[-56.4, 1.2, WEST_ENTRY.u, 3.6, 0.9], ...flight(8, (k) => [-56.4 - k * 0.65, 1.2, -56.4 - (k - 1) * 0.65, 3.6], (k) => 0.9 - k * 0.1)] as Tread[],
};
const under = ([u0, v0, u1, v1, top]: Tread): Piece | null => {
  const y = Math.floor((top - 0.09) * 10) / 10;
  const du = u1 - u0 < 0.5 ? 0.02 : 0.06, dv = v1 - v0 < 0.5 ? 0.02 : 0.06;
  return y >= 0.1 ? piece(rect(u0 + du, v0 + dv, u1 - du, v1 - dv), y) : null;
};

export const PIECES: Piece[] = [
  piece(rect(HALL.u0, HALL.v0, HALL.u1, HALL.v1), 14),
  ...TURRETS.map(([u, v, r]) => piece(octagon(u, v, r), 17)),
  piece(rect(35.4, -9.5, 36.8, -8.4), 19.8),
  piece([[-36.6, 12.5], [19, 12.5], [19, LOGGIA], [17.6, LOGGIA], [17.6, FRONT], [-36.6, FRONT]], 12.6),
  piece(rect(BAY.u0, 30.4, BAY.u1, BAY.v), 13),
  ...ORIELS.map(([a, b, c, d]) => piece([[a, FRONT - 0.1], [b, 31.6], [c, 31.6], [d, FRONT - 0.1]], 14.2)),
  piece(rect(-29.7, 30.05, EAST_BAY.u0, FRONT), 14.2),
  piece(rect(EAST_BAY.u0, 30.4, EAST_BAY.u1, EAST_BAY.v), 13.5),
  piece(rect(17.6, 22, HALL.u0 + 0.1, LOGGIA), 9.6),
  piece(rect(19, 12.5, HALL.u0 + 0.1, 22), 11),
  piece(rect(QUAD.u1, HALL.v0, HALL.u0 + 0.1, 12.5), 11),
  piece(rect(-36.6, NORTH, QUAD.u1, QUAD.v0), 11.2),
  piece(rect(-13.1, -28.1, -7.8, -27.4), 12.6),
  piece(rect(-36.6, -8.95, -14.3, QUAD.v0), 12.6), piece(rect(-9.3, -8.95, QUAD.u1, QUAD.v0), 12.6),
  piece(rect(-36.6, NORTH - 0.05, QUAD.u1, NORTH + 0.4), 12.6),
  piece(rect(-14.3, -9, -9.3, -8.2), 13),
  piece(rect(-36.6, -9, -34.4, -8), 13.4),
  piece(rect(QUAD.u1, -33.4, 29, -27.3), 12),
  piece(rect(QUAD.u1, NORTH, 28.4, HALL.v0), 11),
  piece(rect(-49, -34.4, -43.1, -28.3), 10.6),
  piece(rect(WEST, -28.5, QUAD.u0, 17.9), 11),
  piece(rect(WEST_ENTRY.u, WEST_ENTRY.v0, -54, WEST_ENTRY.v1), 12.6),
  piece(rect(WEST, -28.5, WEST + 0.4, WEST_ENTRY.v0), 12), piece(rect(WEST, WEST_ENTRY.v1, WEST + 0.4, 17.9), 12),
  piece(rect(-56.8, 17.8, WEST, 26.1), 10.2),
  piece(rect(WEST, 17.9, QUAD.u0, 26.4), 10),
  piece(rect(-54.7, 26.3, -51, 28.1), 10.6), piece(rect(-47.2, 26.3, -43.7, 28.1), 10.6),
  piece(rect(-37.9, 26.3, -36.6, FRONT), 10),
  piece([[-65.2, 22.2], [-56.8, 22], [-56.8, 24.8], [-65.2, 25]], 9.4),
  piece(rect(QUAD.u0, QUAD.v0, -32.6, QUAD.v1), 1),
  piece([[-36.6, 9.6], [-35.2, 9.6], [-34.4, 10.4], [-34.4, 12.5], [-36.6, 12.5]], 9.6),
  piece([[19.4, 12.5], [19.9, 11.4], [21.7, 11.4], [22.2, 12.5]], 9.6),
  piece([[HALL.u1 - 0.1, -10.9], [53.2, -10.9], [53, 0.9], [54.1, 0.9], [54.1, 13.7], [55.2, 13.7], [55.2, 17.6], [52.9, 17.6], [52.9, 27.1], [HALL.u1 - 0.1, 27.1]], 4.6),
  piece(rect(HALL.u1, 26.7, 52.9, 27.1), 5.6), piece(rect(52.6, -10.9, 53.15, 4.5), 5.6), piece(rect(52.45, 17.6, 52.9, 21), 5.6),
  piece(rect(53.4, 4.5, 54.1, 13.7), 7), piece(rect(54.4, 13.7, 55.2, 17.6), 7), piece(rect(52.2, 21, 52.95, 27.1), 6), piece(rect(53.6, 17.1, 55.25, 18.2), 8),
  piece([[28.4, -27.1], [53.5, -27.1], [53.4, -24.6], [55.9, -24.7], [55.8, -23.1], [56.9, -23.2], [57.1, -12.4], [55.6, -12.4], [55.6, -10.9], [HALL.u1 - 0.1, -10.9], [HALL.u1 - 0.1, HALL.v0], [28.4, HALL.v0]], 7.4),
  piece(rect(56.4, -23.15, 57.05, -12.4), 8.8),
  piece(rect(28.9, -27.15, 53.5, -26.7), 8.2),
  ...Object.values(STEPS).flat().map(under).filter((p): p is Piece => p !== null),
];
