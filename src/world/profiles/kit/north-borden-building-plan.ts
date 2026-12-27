import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type Pair = readonly [number, number];
const CENTRE: LocalXZ = [-353.4553508659656, 276.1301023242273];
export const STREET = packGrid(-30.6, CENTRE), BLOCK = packGrid(16, CENTRE), PLAIN = packGrid(0, CENTRE);
export const st = STREET.at, ab = BLOCK.at;

export const N0 = -23.5, N1 = -14.95, S0 = 3.65, S1 = 12.2, INSET = 0.6;
export const PAVILION = 16.8, UPPER = 16.2, ARCADE = 16.2, MAIN = 13.7, GLAZED = 15.9;
export const NW_BACK = 8.25, NW_UPPER = 8.85, SE_BACK = 11.95;
export const BACK = -2.3, NORTH = -12.5, NW_CORNER: Pair = [-19.8, -12.3], WING_S = 16.5, WING_E = 22.5, WING_N = -12.8, JOINT = 17.5, JOINT_W = 1.7;
export const DECK = 14.3, WING = 9.2, GROUND = 5.1, LOGGIA = 4.9, BRIDGE = 8.4, CLEAR = 4.7;
export const TOWERS = { west: { a0: -3.2, b0: -18, a1: 0.35, top: 13 }, east: { a0: 1.8, b0: -15.4, a1: 5.05, top: 11.8 } } as const;

export const CROWN: readonly LocalXZ[] = [
  STREET.corner(N0 + INSET, UPPER), STREET.corner(N1 - INSET, UPPER), STREET.corner(N1 - INSET, MAIN), STREET.corner(S0 + INSET, MAIN), STREET.corner(S0 + INSET, UPPER), STREET.corner(S1 - INSET, UPPER),
  STREET.corner(S1 - INSET, 11.9), BLOCK.corner(BACK, 15), BLOCK.corner(BACK, NORTH), BLOCK.corner(...NW_CORNER), STREET.corner(-22.5, NW_UPPER), STREET.corner(N0 + INSET, NW_UPPER),
];

export const BRIDGE_FRONT: readonly Pair[] = [[2.6, 19.55], [4.8, 21.15], [5.15, 21.53], [9.9, 26.65], [10.5, 27.3], [11.6, 29.8]];
export const BRIDGE_BACK: readonly Pair[] = [[4.4, 16.75], [7.8, 19.1], [12.55, 24.2], [15.35, 27.6]];

export interface Flight { floor: number; tops: readonly number[]; run: number }
export const PORCH = { s0: N1, s1: -3.75, step0: -6.85, step1: -4.15 } as const;
export const PORCH_FLIGHT: Flight = { floor: 0.75, tops: [0.6, 0.45, 0.3, 0.15], run: 0.33 };
export const LANDING = { a0: -6.6, b0: -14.9, floor: 0.6, ramp: -14.4 } as const, LANDING_FLIGHT: Flight = { floor: 0.6, tops: [0.45, 0.3, 0.15], run: 0.32 };
export const RAMP = { a0: 6.2, a1: 17.4, a2: 21.9, b: -14.55, foot: 0.3, top: 1.15 } as const;
export const DOCK = { a0: 7.4, a1: 15.7, a2: 21.4, b: 19.1, b2: 18, floor: 1.1 } as const, DOCK_FLIGHT: Flight = { floor: 1.1, tops: [0.92, 0.74, 0.55, 0.37, 0.18], run: 0.29 };

export interface Piece { outline: readonly LocalXZ[]; top: number }
const quad = (g: typeof STREET, u0: number, v0: number, u1: number, v1: number): LocalXZ[] => [g.corner(u0, v0), g.corner(u1, v0), g.corner(u1, v1), g.corner(u0, v1)];
const under = (top: number): number => Math.floor((top - 0.03) * 10 + 1e-6) / 10;
const treads = (f: Flight, strip: (near: number, far: number) => LocalXZ[]): Piece[] => f.tops.flatMap((top, i) => (under(top) > 0 ? [{ outline: strip(i * f.run - 0.1, (i + 1) * f.run - 0.1), top: under(top) }] : []));
const plain = (points: readonly Pair[]): LocalXZ[] => points.map(([x, z]) => PLAIN.corner(x, z));
const [F0, F1, F2, F3, F4, F5] = BRIDGE_FRONT, [B0, B1, B2, B3] = BRIDGE_BACK, slope = (RAMP.top - RAMP.foot) / (RAMP.a1 - RAMP.a0);

export const PIECES: readonly Piece[] = [
  { outline: CROWN, top: DECK },
  { outline: quad(BLOCK, TOWERS.west.a0, TOWERS.west.b0, TOWERS.west.a1, NORTH + 0.3), top: TOWERS.west.top },
  { outline: quad(BLOCK, TOWERS.east.a0, TOWERS.east.b0, TOWERS.east.a1, WING_N + 0.3), top: TOWERS.east.top },
  { outline: quad(BLOCK, BACK - 0.6, WING_N, JOINT_W, WING_S), top: WING }, { outline: quad(BLOCK, JOINT_W, WING_N, JOINT, WING_S), top: WING }, { outline: quad(BLOCK, JOINT, WING_N, WING_E, WING_S), top: WING },
  { outline: plain([[1.6, 18.8], F0!, F1!, F2!, B1!, B0!, [3.4, 16.2]]), top: BRIDGE }, { outline: plain([F2!, F3!, B2!, B1!]), top: BRIDGE }, { outline: plain([F3!, F4!, F5!, B3!, B2!]), top: BRIDGE },
  { outline: quad(STREET, N0, NW_BACK, N1, PAVILION), top: GROUND }, { outline: quad(STREET, S0, SE_BACK, S1, PAVILION), top: GROUND },
  { outline: quad(STREET, PORCH.s1, MAIN - 0.2, S0 + 0.2, GLAZED), top: LOGGIA },
  { outline: quad(STREET, PORCH.s0 + 0.12, MAIN + 0.15, PORCH.s1 - 0.12, ARCADE + 0.02), top: under(PORCH_FLIGHT.floor) },
  ...treads(PORCH_FLIGHT, (near, far) => quad(STREET, PORCH.step0, ARCADE + 0.05 + near, PORCH.step1, ARCADE + 0.05 + far)),
  { outline: quad(BLOCK, LANDING.a0, LANDING.b0 + 0.1, TOWERS.west.a0 - 0.15, NORTH - 0.15), top: under(LANDING.floor) },
  ...treads(LANDING_FLIGHT, (near, far) => quad(BLOCK, -5.4, LANDING.b0 - far, TOWERS.west.a0 - 0.15, LANDING.b0 - near)),
  ...[0.4, 0.3, 0.2, 0.1].map((top, i) => ({ outline: quad(BLOCK, LANDING.a0 - (i + 1) * 1.95, NORTH - 1.55, LANDING.a0 - i * 1.95, NORTH - 0.15), top })),
  { outline: quad(BLOCK, RAMP.a1, RAMP.b, RAMP.a2, WING_N - 0.15), top: under(RAMP.top) },
  ...Array.from({ length: 7 }, (_, i): Piece => { const w = (RAMP.a1 - RAMP.a0) / 7, a = RAMP.a1 - (i + 1) * w; return { outline: quad(BLOCK, a, RAMP.b, a + w, WING_N - 0.15), top: under(RAMP.foot + slope * (a + w / 2 - RAMP.a0)) }; }),
  { outline: quad(BLOCK, DOCK.a0, WING_S + 0.15, DOCK.a1, DOCK.b - 0.1), top: under(DOCK.floor) }, { outline: quad(BLOCK, DOCK.a1, WING_S + 0.15, DOCK.a2, DOCK.b2 - 0.1), top: under(DOCK.floor) },
  ...treads(DOCK_FLIGHT, (near, far) => quad(BLOCK, DOCK.a0 - 0.1 - far, WING_S + 0.15, DOCK.a0 - 0.1 - near, DOCK.b - 0.1)),
];
export const SPAN = { at: PLAIN.corner(8.9, 22.9), clear: CLEAR };

export const bridgeWall = (left: Pair, right: Pair): Face => PLAIN.wall(left, right, [(left[0] + right[0]) / 2 + right[1] - left[1], (left[1] + right[1]) / 2 - right[0] + left[0]]);
