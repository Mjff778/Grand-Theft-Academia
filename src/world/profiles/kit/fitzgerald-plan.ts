import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17.1, [267.76, 312.74]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const S = 34.25, S2 = 33.85, STEP = 13.4, E = 23.16, WING_N = 22.45, W = -14.8, WN = -15.8, WN_END = -5.9, N = -36.3;
export const WEST_BAY = { a: -15.25, b0: 9, b1: 19.8, c: 14.4 } as const;
export const NORTH_BAY = { b: -36.9, a0: -7.2, a1: 4.8, c: -1.2 } as const;
export const EAST_WALL = 1.2, ARM = { a1: 12.9, attic: 9.6, b: -22.7 } as const, STAIR = { a: 2.5, b: -19.3 } as const;
export const NE = { a0: 12.9, a1: 17.5, b0: -36.5, b1: -27.6 } as const, MID = { a1: 13.3, b0: -6.3, b1: 6.35 } as const;
export const ATRIUM = { a: 11.9, top: 11.6 } as const, PIER = { a: 2.5, b0: 12.1, b1: 16.7 } as const, TERRACE = { b0: -18.5, top: 2.25 } as const;
export const ATTIC = { w: -4.8, n: -32.6, lump: { a: -7.8, b0: 6.7, b1: 22 }, big: { a: -12.1, b1: -9.6 }, small: { a: -8, b1: -6.1 } } as const;
export const DECK = 16.5, EAVES = 19.6, RIDGE = 22.6, MID_TOP = 21.2, NE_TOP = 19.4;

export const WEST_STEPS = { a: -19.5, off: 2, r0: 2.35, r1: 4.15, landing: 2.05, n: 11 } as const;
const TURN = Math.PI / 2 / WEST_STEPS.n;
export const flightPoint = (k: 1 | -1, r: number, q: number): AB => [WEST_STEPS.a + r * Math.cos(q), WEST_BAY.c + k * (WEST_STEPS.off + r * Math.sin(q))];
export const flightTurn = (i: number): number => i * TURN;
export const flightTop = (i: number): number => (WEST_STEPS.landing * (WEST_STEPS.n - i)) / (WEST_STEPS.n + 1);
const wedge = (k: 1 | -1, r0: number, r1: number, q0: number, q1: number): AB[] => [flightPoint(k, r0, q0), flightPoint(k, r1, q0), flightPoint(k, r1, q1), flightPoint(k, r0, q1)];

export const NORTH_STEPS = { deep: 1.1, run: 0.3, landing: 1.7, n: 8, half: [2.45, 2.45, 2.45, 2.45, 2.45, 2.55, 2.85, 3.25] } as const;
export const northEnd = (i: number): number => NORTH_STEPS.deep + i * NORTH_STEPS.run;
export const northTop = (i: number): number => (NORTH_STEPS.landing * (NORTH_STEPS.n + 1 - i)) / (NORTH_STEPS.n + 1);
const strip = (half: number, t0: number, t1: number): AB[] => rect(NORTH_BAY.c - half, NORTH_BAY.b - t1, NORTH_BAY.c + half, NORTH_BAY.b - t0);

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(0.7, MID.b0, MID.a1, MID.b1), top: MID_TOP },
  {
    outline: [[ATTIC.w, S], [EAST_WALL, S], [EAST_WALL, PIER.b1], [PIER.a, PIER.b1], [PIER.a, PIER.b0], [EAST_WALL, PIER.b0], [EAST_WALL, STAIR.b], [STAIR.a, STAIR.b], [STAIR.a, ARM.b], [ARM.attic, ARM.b],
      [ARM.attic, ATTIC.n], [NORTH_BAY.a1, ATTIC.n], [NORTH_BAY.a1, NORTH_BAY.b], [NORTH_BAY.a0, NORTH_BAY.b], [NORTH_BAY.a0, ATTIC.n], [ATTIC.big.a, ATTIC.n], [ATTIC.big.a, ATTIC.big.b1], [ATTIC.small.a, ATTIC.big.b1],
      [ATTIC.small.a, ATTIC.small.b1], [ATTIC.w, ATTIC.small.b1], [ATTIC.w, ATTIC.lump.b0], [ATTIC.lump.a, ATTIC.lump.b0], [ATTIC.lump.a, ATTIC.lump.b1], [ATTIC.w, ATTIC.lump.b1]],
    top: EAVES,
  },
  { outline: rect(NE.a0, NE.b0, NE.a1, NE.b1), top: NE_TOP },
  {
    outline: [[W, S], [ATTIC.w, S], [-3, 30], [-3, -30], [-6, -33], [NORTH_BAY.a0, N], [WN, N], [WN, WN_END], [W, WN_END], [W, WEST_BAY.b0], [WEST_BAY.a, WEST_BAY.b0], [WEST_BAY.a, WEST_BAY.b1], [W, WEST_BAY.b1]],
    top: DECK,
  },
  { outline: [[EAST_WALL, S], [STEP, S], [STEP, S2], [E, S2], [E, WING_N], [0, WING_N], [0, 30]], top: DECK },
  { outline: [[NORTH_BAY.a1, N], [ARM.a1, N], [ARM.a1, ARM.b], [ARM.attic, ARM.b], [8, -26], [3, -34]], top: DECK },
  { outline: rect(0, MID.b1, ATRIUM.a, WING_N), top: ATRIUM.top },
  { outline: rect(0, TERRACE.b0, MID.a1, MID.b0), top: TERRACE.top },
  { outline: rect(WEST_STEPS.a + WEST_STEPS.r0 + 0.12, WEST_BAY.c - WEST_STEPS.off + 0.12, -15, WEST_BAY.c + WEST_STEPS.off - 0.12), top: WEST_STEPS.landing - 0.05 },
  ...([1, -1] as const).flatMap((k) => Array.from({ length: WEST_STEPS.n }, (_, i) => ({ outline: wedge(k, WEST_STEPS.r0 + 0.12, WEST_STEPS.r1 - 0.12, flightTurn(i) - 0.037, flightTurn(i + 1) - 0.037), top: flightTop(i) - 0.05 }))),
  { outline: strip(NORTH_STEPS.half[0] - 0.12, -0.1, NORTH_STEPS.deep - 0.12), top: NORTH_STEPS.landing - 0.05 },
  ...NORTH_STEPS.half.map((half, i) => ({ outline: strip(half - 0.12, northEnd(i) - 0.12, northEnd(i + 1) - 0.12), top: northTop(i + 1) - 0.05 })),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
