import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const OFF = [25.765, 33.412] as const, GRID = packGrid(17.1, [145.55, 310.64]);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + OFF[0], b + OFF[1]);
const move = ([a, b]: AB): AB => [a + OFF[0], b + OFF[1]];
export const wall = (left: AB, right: AB, inside: AB): Face => GRID.wall(move(left), move(right), move(inside));
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const WEST = -50.75, EAST = -31.2, NORTH = -55.55, SOUTH = 6.46, DECK = 16.6, HALL_DECK = 17.4;
export const STAIR = { a0: -37.7, a1: -31.1, b: -56.05 } as const;
export const TOWER = { a0: -53.4, a1: -46.9, b0: -17.5, b1: -9.2, top: 20.8 } as const;
export const SLOT = { a: -53.2, b1: -8.05, top: 15.9 } as const;
export const PENT = { a1: -36.4, b0: -17.1, b1: -10.7, top: 19.9 } as const, PLANT = { a0: -40.4, a1: -34, b0: -51.7, b1: -46.3, top: 20.7 } as const;
export const LIFT = { a0: -34.4, a1: -27.4, b0: -24.3, b1: -20.6, top: 19.7 } as const, BUMP = { a: -28.5, b0: -5.95, b1: 0.45 } as const;

export const LAB = { a0: -14.85, a1: 19.5, s1: 18.95, b0: -55.85, b1: -42.65, top: 12.3 } as const;
export const BAYS = [-12.42, -7.55, -2.65, 2.25, 7.15, 12.05, 16.87] as const, NICHE = { half: 1.75, b: -55.45 } as const;
export const BUTTRESS = { at: [-10, -5.1, -0.2, 4.7, 9.6, 14.5, 19.2], half: 0.45, b: -56.2, back: -54.8, top: 13.2 } as const;
export const GABLE = { a0: -23.5, b: -57.56, c: -19.18, eaves: 12.2, ridge: 14.8 } as const, WING = { b0: -54.5, b1: -42.2, eaves: 12, ridge: 14.7 } as const;
export const MID = { a0: -26.5, a1: 6.28, b0: -40.2, b1: -33.3, b2: -31.5, b3: -29.7, top: 10.2, foot: 7.6, low: 6.9 } as const, COURT = { b: -23.67, top: 5.6 } as const;

export const YARD = {
  seats: [[-57.9, -27.9, -56.9, -22.7, 0.9], [-57.9, -17.2, -56.9, -11.9, 0.9]],
  walls: [[-60.65, -49.5, -60.2, -25, 0.5], [-60.65, -14.8, -60.2, 4.6, 0.5]],
} as const satisfies Record<string, readonly (readonly [number, number, number, number, number])[]>;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(TOWER.a0, TOWER.b0, TOWER.a1, TOWER.b1), top: TOWER.top },
  { outline: rect(PLANT.a0, PLANT.b0, PLANT.a1, PLANT.b1), top: PLANT.top },
  { outline: rect(-48, PENT.b0, PENT.a1, PENT.b1), top: PENT.top },
  { outline: rect(LIFT.a0, LIFT.b0, LIFT.a1, LIFT.b1), top: LIFT.top },
  { outline: [[WEST, TOWER.b0], [EAST, TOWER.b0], [EAST, BUMP.b0], [BUMP.a, BUMP.b0], [BUMP.a, BUMP.b1], [EAST, BUMP.b1], [EAST, SOUTH], [WEST, SOUTH]], top: HALL_DECK },
  { outline: [[WEST, NORTH], [STAIR.a0, NORTH], [STAIR.a0, STAIR.b], [STAIR.a1, STAIR.b], [STAIR.a1, -54], [EAST, -54], [EAST, -16], [WEST, -16]], top: DECK },
  { outline: rect(SLOT.a, -10, -49, SLOT.b1), top: SLOT.top },
  ...BUTTRESS.at.map((c) => ({ outline: rect(c - BUTTRESS.half, BUTTRESS.b, c + BUTTRESS.half, BUTTRESS.back), top: BUTTRESS.top })),
  {
    outline: [[LAB.a0, LAB.b0], ...BAYS.flatMap((c): AB[] => [[c - NICHE.half, LAB.b0], [c - NICHE.half, NICHE.b], [c + NICHE.half, NICHE.b], [c + NICHE.half, LAB.b0]]), [LAB.a1, LAB.b0], [LAB.s1, LAB.b1], [LAB.a0, LAB.b1]],
    top: LAB.top,
  },
  { outline: rect(GABLE.a0, GABLE.b, LAB.a0, LAB.b1), top: GABLE.eaves },
  { outline: rect(-32, WING.b0, GABLE.a0 + 1, WING.b1), top: WING.eaves },
  { outline: rect(MID.a0, MID.b0, MID.a1, MID.b1), top: MID.top },
  { outline: rect(-32, -34.2, -27.2, -30.3), top: 9.2 },
  { outline: rect(-32, WING.b1 - 1, MID.a0 + 1, -34), top: 8 },
  { outline: rect(MID.a0, MID.b1 - 1, MID.a1, MID.b2), top: MID.foot },
  { outline: rect(MID.a0, MID.b2 - 1, MID.a1, MID.b3), top: MID.low },
  { outline: rect(-32, -32, MID.a1, COURT.b), top: COURT.top },
  { outline: rect(-28, LAB.b1 - 1, MID.a1, MID.b0 + 1), top: 4 },
  ...[...YARD.seats, ...YARD.walls].map(([a0, b0, a1, b1, top]) => ({ outline: rect(a0, b0, a1, b1), top })),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
