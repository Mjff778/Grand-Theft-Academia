import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const DEG = 16.2, GRID = packGrid(DEG, [-338.678, 221.721]);
export const { at: ab } = GRID;
const C = Math.cos((DEG * Math.PI) / 180), D = Math.sin((DEG * Math.PI) / 180);
export const exact = (a: number, b: number): LocalXZ => [a * C + b * D, b * C - a * D];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const S = 14.8, WEST_BACK = 0.8, LOFT_BACK = 0.55;
export const W = -26.2, N = -11.7, JOINT = -2.1, WEST_TOP = 16.6, CORNER = 0.55;
export const E = 24, LOFT_N = -18.9, LOFT_TOP = 14.5, PARAPET = 15.35;
export const TOWER = { a0: 18.85, b0: 7.2, top: 18.5 } as const, WEST_TOWER = { a1: 2.85, b0: 10, top: 16.2 } as const;
export const BLOCK = { a1: 30.8, b0: -12.1, b1: -5.3, top: 14.2 } as const;
export const HOUSE = { a1: 32.9, b0: 6.2, b1: 14.4, top: 8.4, floor: 1.25 } as const, PORCH = { a0: 29, b0: 12.3 } as const, SKIN = 0.3;

export const LANDING = { a0: -18.05, a1: -11.9, b1: 17.2, top: 0.9 } as const, RISERS = 5, TREAD = 0.31, FLIGHT = [-17, -12.9] as const;
export const RAMP = { a1: -1.6, b1: 16.35 } as const, PIER = { a0: -18.1, b0: 16.9, a1: -17.2, b1: 18.1 } as const;

const piece = (outline: AB[], top: number) => ({ outline, top });
export const PIECES = [
  piece([[W, N], [JOINT, N], [JOINT, S - WEST_BACK], [W + CORNER - 0.15, S - WEST_BACK], [W + CORNER - 0.15, S - 0.1], [W, S - 0.1]], WEST_TOP),
  piece([[JOINT, LOFT_N], [E - 1, LOFT_N], [E, LOFT_N + 1], [E, S - LOFT_BACK], [JOINT, S - LOFT_BACK]], LOFT_TOP),
  piece(rect(TOWER.a0, TOWER.b0, E, S - LOFT_BACK), TOWER.top), piece(rect(JOINT, WEST_TOWER.b0, WEST_TOWER.a1, S - LOFT_BACK), WEST_TOWER.top),
  piece(rect(E - 0.1, BLOCK.b0, BLOCK.a1, BLOCK.b1), BLOCK.top),
  piece([[E - 0.1, HOUSE.b0], [HOUSE.a1 - SKIN, HOUSE.b0], [HOUSE.a1 - SKIN, PORCH.b0], [PORCH.a0, PORCH.b0], [PORCH.a0, HOUSE.b1 - SKIN], [E - 0.1, HOUSE.b1 - SKIN]], HOUSE.top),
  piece(rect(PIER.a0 + 0.1, PIER.b0 + 0.1, PIER.a1 - 0.1, PIER.b1 - 0.1), 4.5),
  piece(rect(LANDING.a0 + 0.12, S - WEST_BACK - 0.1, LANDING.a1 - 0.12, LANDING.b1 - 0.12), LANDING.top - 0.05),
  ...Array.from({ length: RISERS - 1 }, (_, i) => piece(rect(FLIGHT[0] + 0.12, LANDING.b1 - 0.2 + i * TREAD, FLIGHT[1] - 0.12, LANDING.b1 + (i + 1) * TREAD - 0.12), LANDING.top * (1 - (i + 1) / RISERS) - 0.05)),
];
