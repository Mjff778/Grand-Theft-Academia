import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const O = { a: 21.933, b: -14.0772 } as const;
const GRID = packGrid(17.1, [196.8241, 315.0959]);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a - O.a, b - O.b);
export const wall = (left: AB, right: AB, inside: AB): ReturnType<typeof GRID.wall> => GRID.wall([left[0] - O.a, left[1] - O.b], [right[0] - O.a, right[1] - O.b], [inside[0] - O.a, inside[1] - O.b]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const N = -47.3, E = 32.6, EE = 38.86, S = 15.8, WING_S = 19.7, W = 12.9;
export const ATRIUM = { b0: -38.2, b1: 7.2 } as const, WING_N = -21, COURT_E = 22.3, NW = { a: 20.3, b: -42.1 } as const;
export const NORTH = { deep: 0.45, half: 1.68, at: [35.99, 31.71, 27.43], base: 13.7 } as const;
export const WEST = { deep: 0.3, half: 1.85, at: Array.from({ length: 8 }, (_, i) => -16.2 + 4.8 * i), low: 8.8 } as const;
export const TOWER = { a0: 18.6, a1: 26.6, b0: 14.3, b1: 22.25 } as const;
export const STEP = { a: 32.44, b: 22, strip: { a: 32.2, b: 17.2 }, back: 15.3 } as const, PORCH = { a: 34.3 } as const;
export const COURT = { a: 6.66, b: -41.9 } as const, TURRET = [[15.2, -42.1], [19.8, -42.1], [19.8, -39.6], [18.4, -38.1], [16.6, -38.1], [15.2, -39.6]] as const satisfies readonly AB[];
export const CHIMNEY = { a0: 9.4, a1: 12.8, b0: -37.2, b1: -30, gap: [-34.7, -32.5], foot: 10, spring: 23.6, head: 24.85 } as const;
export const DECK = 20, TOWER_TOP = 24, STEP_TOP = 17.9, PORCH_TOP = 4.35, COURT_TOP = 6.3, TURRET_TOP = 9.4, STACK_TOP = 28.6;

export const PAVING = { outline: rect(35.5, 20.9, 38.3, 26.5), edge: 0.03, crest: rect(36.35, 23.15, 37.45, 24.25), top: 0.12, pad: rect(36.5, 23.3, 37.3, 24.1) } as const;

const northBays = [...NORTH.at].sort((p, q) => p - q), back = N + NORTH.deep, in_ = W + WEST.deep;
const between = (s0: number, s1: number, at: (s: number, t: number) => AB, deep: number): AB[] => [at(s0, 0), at(s1, 0), at(s1 + 0.2, 0.15), at(s1 + 0.2, deep), at(s0 - 0.2, deep), at(s0 - 0.2, 0.15)];
export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  ...[CHIMNEY.b0, CHIMNEY.gap[1]].map((b0, i) => ({ outline: rect(CHIMNEY.a0, b0, CHIMNEY.a1, i ? CHIMNEY.b1 : CHIMNEY.gap[0]), top: STACK_TOP })),
  {
    outline: [
      [CHIMNEY.a0, CHIMNEY.gap[0]], [CHIMNEY.a0 + 0.3, CHIMNEY.gap[0] - 0.3], [CHIMNEY.a1 - 0.3, CHIMNEY.gap[0] - 0.3], [CHIMNEY.a1, CHIMNEY.gap[0]],
      [CHIMNEY.a1, CHIMNEY.gap[1]], [CHIMNEY.a1 - 0.3, CHIMNEY.gap[1] + 0.3], [CHIMNEY.a0 + 0.3, CHIMNEY.gap[1] + 0.3], [CHIMNEY.a0, CHIMNEY.gap[1]],
    ],
    top: STACK_TOP,
  },
  { outline: rect(TOWER.a0, TOWER.b0, TOWER.a1, TOWER.b1), top: TOWER_TOP },
  {
    outline: [
      [NW.a, N], ...northBays.flatMap((c): AB[] => [[c - NORTH.half, N], [c - NORTH.half, back], [c + NORTH.half, back], [c + NORTH.half, N]]), [EE, N], [EE, ATRIUM.b0], [E, ATRIUM.b0], [E, ATRIUM.b1], [EE, ATRIUM.b1], [EE, S], [STEP.strip.a, S],
      [STEP.strip.a, STEP.back], [25, STEP.back], [25, 18], [20, 18], [20, WING_S], [W, WING_S], ...[...WEST.at].reverse().flatMap((c): AB[] => [[W, c + WEST.half], [in_, c + WEST.half], [in_, c - WEST.half], [W, c - WEST.half]]), [W, WING_N],
      [COURT_E, WING_N], [COURT_E, NW.b], [NW.a, NW.b],
    ],
    top: DECK,
  },
  ...northBays.map((c) => ({ outline: between(c - NORTH.half, c + NORTH.half, (s, d) => [s, N + d], 1), top: DECK })),
  { outline: [[25.5, 14.6], [STEP.strip.a, 14.6], [STEP.strip.a, STEP.strip.b], [STEP.a, STEP.strip.b], [STEP.a, STEP.b], [25.5, STEP.b]], top: STEP_TOP },
  { outline: TURRET, top: TURRET_TOP },
  ...WEST.at.map((c) => ({ outline: between(c - WEST.half, c + WEST.half, (s, d) => [W + d, s], 0.8), top: WEST.low })),
  { outline: [[COURT.a, COURT.b], [23, COURT.b], [23, -20.5], [14, -20.5], [12.5, WING_N - 0.03], [COURT.a, WING_N - 0.03]], top: COURT_TOP },
  { outline: [[32, 15.5], [PORCH.a, 15.5], [PORCH.a, STEP.b], [STEP.a, STEP.b], [32.3, 21.7], [32.3, 17.5], [32, 17.5]], top: PORCH_TOP },
  { outline: PAVING.pad, top: 0.1 },
];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a - O.a, b - O.b);

export const LINK = { a0: 22.1, a1: 25.9, b0: TOWER.b1 + 0.02, b1: 24.97, base: 14.6, top: 20.4 } as const;
const LO = { a: 25.159, b: 23.617 } as const, LINK_GRID = packGrid(17.1, [210.991, 350.175]);
export const linkAt = (a: number, b: number): LocalXZ => LINK_GRID.at(a - LO.a, b - LO.b);
export const linkCorner = ([a, b]: AB): LocalXZ => LINK_GRID.corner(a - LO.a, b - LO.b);
export const linkWall = (left: AB, right: AB): ReturnType<typeof LINK_GRID.wall> => LINK_GRID.wall([left[0] - LO.a, left[1] - LO.b], [right[0] - LO.a, right[1] - LO.b], [0, 0]);
