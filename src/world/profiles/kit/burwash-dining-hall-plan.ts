import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

const GRID = packGrid(16.4, [319.8533, -505.9989]);
export const ab = GRID.at;
export type AB = readonly [a: number, b: number];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export function wall(p: AB, q: AB, inside: AB): Face {
  const P = GRID.corner(p[0], p[1]), Q = GRID.corner(q[0], q[1]), len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  const ux = (Q[0] - P[0]) / len, uz = (Q[1] - P[1]) / len, s0 = p[1] === q[1] ? p[0] : p[1];
  const left: LocalXZ = [P[0] - ux * s0, P[1] - uz * s0];
  return face(left, [left[0] + ux * 100, left[1] + uz * 100], GRID.at(inside[0], inside[1]));
}

export const HALL = { a0: -10.6, a1: 23.1, b0: -6.5, b1: 6.5, deck: 13.3 };
const STEP = 4.63;
export const PIERS = Array.from({ length: 8 }, (_, i) => +(22.4 - i * STEP).toFixed(2));
export const BAYS = Array.from({ length: 7 }, (_, i) => +(22.4 - (i + 0.5) * STEP).toFixed(2));
export const WEST = { a0: -27.8, a1: HALL.a0, b0: -6.25, b1: 6.4, eaves: 9.15, ridge: 12.2 };
export const TOWER = { a0: HALL.a1, a1: 27.3, b0: -9.1, b1: 6, deck: 9.85 };
export const SOUTH_BAY = { a0: -9.5, a1: -5, b1: 10.4, top: 11.5 };
export const NORTH_BAY: readonly AB[] = [[-0.8, -6.4], [-0.8, -7.55], [-2.15, -8.9], [-4.05, -8.9], [-5.4, -7.55], [-5.4, -6.4]];
export const WING = { a0: SOUTH_BAY.a1, a1: 30.5, b1: 10.2, pale: 21.95, north: 2.3, string: 4.35, top: 5.65, deck: 4.95 };
export const MIDDLE = { a0: 5.65, a1: 11.05, b1: 12.9 };
export const LINK = { a0: TOWER.a1, a1: 48.25, b0: -4.8, b1: 2.3, step: 36.45, south: 3.08, string: 7.25, top: 8.6, deck: 7.8 };
export const ORIELS = [[44.55, 47.4], [38.6, 41.15], [32.15, 34.8]] as const;
export const PASSAGE = { a0: 32.2, a1: 34.6, clear: 2.75 };
export const PORCH = { a0: -24.85, a1: -22.55, b1: -3.4, clear: 3.05 };

export interface Piece { outline: readonly AB[]; top: number }
const piece = (outline: readonly AB[], top: number): Piece => ({ outline, top });
export const PIECES: Piece[] = [
  piece(rect(HALL.a0, HALL.b0, HALL.a1, HALL.b1), HALL.deck),
  piece(rect(SOUTH_BAY.a0, 6.3, SOUTH_BAY.a1, SOUTH_BAY.b1), SOUTH_BAY.top - 0.5),
  piece(rect(HALL.a1 - 0.1, TOWER.b0, TOWER.a1, TOWER.b1), TOWER.deck),
  piece(rect(WEST.a0, WEST.b0, WEST.a1 + 0.1, WEST.b1), WEST.eaves),
  piece([[LINK.a0 - 0.1, LINK.b0], [LINK.a1, LINK.b0], [LINK.a1, LINK.south], [LINK.step, LINK.south], [LINK.step, LINK.b1], [LINK.a0 - 0.1, LINK.b1]], LINK.deck),
  piece(rect(WING.a0 - 0.1, 6.4, WING.pale, WING.b1), WING.deck),
  piece(rect(WING.pale, WING.north - 0.1, WING.a1, WING.b1), WING.deck - 0.01),
  piece(rect(MIDDLE.a0, WING.b1 - 0.1, MIDDLE.a1, MIDDLE.b1), WING.deck + 0.01),
];
export const CUTS = [
  { at: ab((PASSAGE.a0 + PASSAGE.a1) / 2, -1), clear: PASSAGE.clear, outline: rect(PASSAGE.a0, LINK.b0 - 0.3, PASSAGE.a1, LINK.b1 + 0.3) },
  { at: ab((PORCH.a0 + PORCH.a1) / 2, -5), clear: PORCH.clear, outline: rect(PORCH.a0, WEST.b0 - 0.3, PORCH.a1, PORCH.b1) },
];
export const corners = (outline: readonly AB[]): LocalXZ[] => outline.map(([a, b]) => GRID.corner(a, b));
