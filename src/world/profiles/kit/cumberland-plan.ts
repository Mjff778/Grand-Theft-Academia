import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.7, [-19.2, 382.1]);
export const { at: ab, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -9.45, N = -6.25, E = 7.05, S = 14, S2 = 13.2, JOG = 0.85;
export const FLOOR = 0.84, EAVES = 10.55, PITCH = 0.4, OVER = 0.75;
export const CORNICE = 5.66, BAY = -13.4, VEST = -11.9, VEST_B = [1.2, 6.7] as const;
export const BAY_B = [-4.6, 0] as const;
const arc = (dir: 1 | -1): AB[] => { const c = dir > 0 ? BAY_B[1] : BAY_B[0]; return [[-13.2, c], [-13.11, c + dir * 0.51], [-12.21, c + dir * 1.41], [-11.7, c + dir * 1.5]]; };
export const BOW: AB[] = [...arc(-1).reverse(), [BAY, BAY_B[0]], [BAY, BAY_B[1]], ...arc(1)];
export const ROOM = { a: -9.3, b: -11.35 } as const, PIER = { a: -12.25, b: -11.35, w: 0.75 } as const;
export const WING = { a0: -3.6, a1: 7.05, b: -14.8, top: 7.95 } as const, LINK = { a1: 1.8, b: -9.9, top: 9.75 } as const;
export const EAST = { b0: -8.3, b1: 5.7, a1: 10.3, room: 14.5, roomB: -0.1, notch: [13.6, -6.7] as const, top: 5.15, porch: 0.3 } as const;
export const EAST_PIER = { a: 13.75, b: 4.95, w: 0.75 } as const;
export const STACKS = [
  { a: -5.35, b: -5.35, w: 1.2, d: 0.95, top: 13.95 }, { a: 3.95, b: -5.35, w: 1.2, d: 0.95, top: 13.95 }, { a: -5.6, b: 6.4, w: 1.25, d: 1, top: 15.3 },
  { a: 6.45, b: 9.75, w: 0.95, d: 1.35, top: 13.9 }, { a: 9.3, b: -7.75, w: 0.8, d: 0.8, top: 12.9 }, { a: 2.1, b: 1.7, w: 0.8, d: 0.65, top: 15 },
] as const;
export const EAST_FLAT = { a: 3.3, b0: 7, b1: 9.55, top: 11.55 } as const;
export const RISERS = 7, TREAD = 0.31, LANDING = { a0: -13.7, b0: 1.25, b1: 6.7 } as const, FLIGHT = [2.55, 5.45] as const;
export const VERANDAH = { a: -13.15, b: 16, end: 1 } as const;
export const WING_STEPS = { b0: -14, b1: -11.35, a: [-5.1, -5.45], h: [0.3, 0.15] } as const;

const piece = (outline: AB[], top: number) => ({ outline, top });
export const PIECES = [
  piece([[W, N], [E, N], [E, S2], [JOG, S2], [JOG, S], [W, S]], EAVES - 0.4),
  piece([...BOW, [W + 0.2, BOW.at(-1)![1]], [W + 0.2, BOW[0]![1]]], CORNICE - 0.1), piece(rect(VEST, VEST_B[0], W + 0.2, VEST_B[1]), CORNICE - 0.1),
  piece(rect(ROOM.a, ROOM.b, WING.a0 + 0.2, N + 0.2), CORNICE - 0.1), piece(rect(PIER.a, PIER.b, PIER.a + PIER.w, PIER.b + PIER.w), 4.8),
  piece(rect(WING.a0, WING.b, WING.a1, N + 0.2), WING.top), piece(rect(WING.a0, LINK.b, LINK.a1, N + 0.2), LINK.top),
  piece(rect(E - 0.2, EAST.b0, EAST.a1, EAST.b1), EAST.top - 0.1),
  piece([[EAST.a1 - 0.2, EAST.b0], [EAST.notch[0], EAST.b0], [EAST.notch[0], EAST.notch[1]], [EAST.room, EAST.notch[1]], [EAST.room, EAST.roomB], [EAST.a1 - 0.2, EAST.roomB]], EAST.top - 0.1),
  piece(rect(EAST_PIER.a, EAST_PIER.b, EAST_PIER.a + EAST_PIER.w, EAST_PIER.b + EAST_PIER.w), 4.3),
  ...STACKS.map(({ a, b, w, d, top }) => piece(rect(a - w / 2, b - d / 2, a + w / 2, b + d / 2), top)),
  piece(rect(EAST_FLAT.a, EAST_FLAT.b0, E, EAST_FLAT.b1), EAST_FLAT.top - 0.1),
  piece(rect(-12.2, ROOM.b + 0.1, W + 0.2, BOW[0]![1] + 0.3), FLOOR - 0.05), piece(rect(EAST.a1 - 0.2, EAST.roomB - 0.2, EAST.room, EAST.b1 - 0.05), EAST.porch - 0.05),
  piece(rect(LANDING.a0 + 0.12, LANDING.b0 + 0.1, VEST + 0.2, LANDING.b1), FLOOR - 0.05),
  piece([[VERANDAH.a, VEST_B[1] - 0.1], [W + 0.2, VEST_B[1] - 0.1], [W + 0.2, S - 0.2], [VERANDAH.end, S - 0.9], [VERANDAH.end, VERANDAH.b], [VERANDAH.a, VERANDAH.b]], FLOOR - 0.05),
  piece(rect(WING_STEPS.a[0] + 0.1, WING_STEPS.b0 + 0.1, WING.a0 + 0.2, WING_STEPS.b1 - 0.02), WING_STEPS.h[0] - 0.05),
];
