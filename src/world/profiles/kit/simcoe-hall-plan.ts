import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.5 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A), D = Math.SQRT1_2;
export type AB = readonly [a: number, b: number];
export const ab = (a: number, b: number): LocalXZ => [a * COS + b * SIN, b * COS - a * SIN];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const PAVILION = { a: 7.9, b: -21.3, half: 5.15, side: 3.48 } as const;
export const pav = (s: number, t: number): AB => [PAVILION.a + (t - s) * D, PAVILION.b - (t + s) * D];

export const NORTH = { a0: -14.8, a1: 1.8, b0: -39.4, b1: -22.9 } as const;
export const EAST = { a0: PAVILION.a + (PAVILION.half - PAVILION.side) * D, a1: 33.85, b: -15.2 } as const;
export const WEST = { a: -13.9, b0: NORTH.b1, b1: 17.6 } as const;
export const SOUTH = { a0: -14.6, a1: 2.2, b0: 17.6, b1: 35 } as const;
export const COURT = { a0: SOUTH.a1, a1: 7, b: 26.5 } as const;
export const REAR = { a0: COURT.a1, a1: 24.2, b0: 25, b1: 30.8 } as const;
export const VESTIBULE = { a0: SOUTH.a1, a1: 3.9, b: 30.4 } as const;
export const BRIDGE = { a0: -22.2, a1: NORTH.a0, b0: -38.4, b1: -35, floor: 5.45, top: 9 } as const;

export const ATTIC = 13.4, ENTABLATURE = 12.15, RAISED = 13.9, SOUTH_TOP = 12.65, WEST_TOP = 12.5, ROOF = 12;

export interface Piece { outline: readonly AB[]; top: number;  at: AB }
export const PIECES = {
  raised: { outline: [pav(-4.7, -2.3), pav(4.7, -2.3), pav(4.7, -8.3), pav(-4.7, -8.3)], top: RAISED, at: pav(0, -5) },
  north: { outline: rect(NORTH.a0, NORTH.b0, NORTH.a1, NORTH.b1), top: ATTIC, at: [-6, -32] },
  eastAttic: { outline: rect(EAST.a0, EAST.b, EAST.a1, EAST.b + 0.6), top: ATTIC, at: [20, EAST.b + 0.3] },
  hall: { outline: rect(4.2, -4.3, 16, 21.3), top: 12.9, at: [10, 8] },
  south: { outline: rect(SOUTH.a0, SOUTH.b0, SOUTH.a1, SOUTH.b1), top: SOUTH_TOP, at: [-6, 27] },
  westAttic: { outline: rect(WEST.a, WEST.b0, WEST.a + 0.5, WEST.b1), top: WEST_TOP, at: [WEST.a + 0.25, 0] },
  pavilion: { outline: [pav(-PAVILION.half, 0), pav(PAVILION.half, 0), pav(PAVILION.half, -4), pav(-PAVILION.half, -4)], top: ENTABLATURE, at: pav(0, -1) },
  roofs: {
    outline: [[WEST.a, NORTH.b1 - 0.1], [NORTH.a1, NORTH.b1 - 0.1], [NORTH.a1, EAST.b - 2], [EAST.a0, EAST.b], [EAST.a1, EAST.b], [33.8, -9.5], [30.3, -8.1], [27.6, -6.2], [23.9, -6.2], [23.9, 0.5], [19.8, 0.4], [19.8, 18.1], [24, 18.2], [24.1, 25], [COURT.a0, 25], [COURT.a0, SOUTH.b0], [WEST.a, SOUTH.b0]],
    top: ROOF, at: [-6, 5],
  },
  rear: { outline: rect(REAR.a0, REAR.b0, REAR.a1, REAR.b1), top: 11.3, at: [15, 28] },
  court: { outline: rect(COURT.a0, 25, COURT.a1, COURT.b), top: 11, at: [4.5, 25.8] },
  bridge: { outline: rect(BRIDGE.a0, BRIDGE.b0, BRIDGE.a1, BRIDGE.b1), top: BRIDGE.top, at: [-18, -36.7] },
  vestibule: { outline: rect(VESTIBULE.a0, COURT.b, VESTIBULE.a1, VESTIBULE.b), top: 4.9, at: [3, 28.5] },
  landing: { outline: [pav(-3, 0), pav(3, 0), pav(3, 2.2), pav(-3, 2.2)], top: 0.6, at: pav(0, 1) },
} satisfies Record<string, Piece>;
