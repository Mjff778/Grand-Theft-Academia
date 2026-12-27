import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export const tall = (y: number): number => (y <= 0.36 ? y : y < 9.15 ? 0.36 + (y - 0.36) * 1.0478 : y + 0.42);
const GRID = packGrid(16.46, [141.12854, -357.14509]);
export const ab = GRID.at;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
const TURN = (29.9 * Math.PI) / 180, C = Math.cos(TURN), D = Math.sin(TURN), O: AB = [3.76, -6];
export const ev = (u: number, v: number): AB => [O[0] + u * C - v * D, O[1] + u * D + v * C];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const erect = (u0: number, v0: number, u1: number, v1: number): AB[] => [ev(u0, v0), ev(u1, v0), ev(u1, v1), ev(u0, v1)];
export interface Side { F: Face; s(p: AB): number }
export function side(l: AB, r: AB): Side {
  const len = Math.hypot(r[0] - l[0], r[1] - l[1]), u: AB = [(r[0] - l[0]) / len, (r[1] - l[1]) / len], m: AB = [(l[0] + r[0]) / 2 + u[1] * 3, (l[1] + r[1]) / 2 - u[0] * 3];
  return { F: face(corner(l), corner(r), ab(...m)), s: (p) => (p[0] - l[0]) * u[0] + (p[1] - l[1]) * u[1] };
}

export const WING = { a0: -15.47, a1: -3.31, b0: -19.86, mid: -9.39, ridge: 12.9 } as const;
export const RANGE = { a0: -17.94, b0: -1.07, b1: 6.71, mid: 0.68, ridge: 13.2 } as const;
export const STAIR = { a0: -14.58, a1: -7.85, b0: -22.67, top: 8.7 } as const;
export const EAVE = 9.15, WALL_TOP = 9, RIDGE = 13.2;
export const BOW: readonly AB[] = [[WING.a0, -12.92], [-16.89, -11.75], [-16.89, -10.45], [WING.a0, -9.28]];
export const BOW_TOP = 8;
export const MAIN = { u1: 16.85, step: 4, gable: 17.39, v1: 15.2, mid: 9.6 } as const;
export const CENTRE = { u0: -5.46, u1: 0, v: -1.6, mid: -2.73, ridge: 12.05 } as const;
export const BAY = [[11.05, 15.2], [11.95, 16.6], [15, 16.85], [16.15, 15.1], [16.95, 14.1]] as const;
export const BAY_TOP = 8.3;
export const ANNEX = { u0: MAIN.gable, u1: 27.42, v0: 4.3, v1: 14.2, top: 5.15 } as const;
export const LOBBY = { u1: 20.2, v0: 1.45, v1: 4.3, top: 2.9 } as const;
export const KNEE = ev(-7.97, 0.05), HEEL: AB = [-4.42, RANGE.b1];

export const HOUSE: readonly AB[] = [
  [WING.a0, WING.b0], [WING.a1, WING.b0], [WING.a1, KNEE[1]], ev(CENTRE.u0, 0.05), ev(CENTRE.u0, CENTRE.v), ev(CENTRE.u1, CENTRE.v), ev(CENTRE.u1, 0), ev(MAIN.u1, 0),
  ev(MAIN.u1, MAIN.step), ev(MAIN.gable, MAIN.step), ev(MAIN.gable, MAIN.v1), HEEL, [RANGE.a0, RANGE.b1], [RANGE.a0, RANGE.b0], [WING.a0, RANGE.b0],
];

export const DRIVE = { cols: [5.81, 9.38, 12.95, 16.52], v: -3.02, u0: 4.84, u1: 17.49, mid: 11.17, front: -4.25 } as const;
export const LAWN = { cols: [-4.68, -1.11, 2.46, 6.03], a: -21.39, second: -17.41, b0: -6.07, b1: 7.43, front: -22.78, floor: 0.36 } as const;
export const TREADS: readonly { a: number; b1: number; y: number }[] = [{ a: -22.35, b1: 6.8, y: 0.36 }, { a: -22.72, b1: 7.17, y: 0.24 }, { a: -23.09, b1: 7.54, y: 0.12 }];
export const FLOOR_B0 = -5.6;

export const COURT = { a0: -21.35, b0: -22.35, b1: FLOOR_B0, gap0: -12.7, gap1: -11.1, wall: 0.38 } as const;
export const SEATS: readonly { a0: number; a1: number; b: number }[] = [{ a0: -53.5, a1: -39.4, b: -1 }, { a0: -48.4, a1: -32, b: 3.75 }, { a0: -53, a1: -39.4, b: 5.75 }];
export const POSTS: readonly AB[] = [[-28.2, -12.9], [-30.45, -5.65], [-36.03, -3.55], [-42.93, -3.55]];

export const PLANTERS: readonly AB[] = [ev(6.4, -6.5), ev(8.9, -6.5), ev(13.1, -6.6), ev(15.3, -6.6)];
const turned = ([a, b]: AB, r: number): AB[] => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]): AB => [a + p! * C - q! * D, b + p! * D + q! * C]);
export const SIGN = ev(2.9, -4.9);

export const fromWorld = (x: number, z: number): AB => { const t = (16.46 * Math.PI) / 180, X = x - 141.12854, Z = z + 357.14509; return [X * Math.cos(t) - Z * Math.sin(t), X * Math.sin(t) + Z * Math.cos(t)]; };
export const GATES: readonly (readonly [north: AB, south: AB])[] = [[fromWorld(191.7, -373.6), fromWorld(193.1, -369.1)], [fromWorld(179.9, -413.3), fromWorld(180.9, -409.5)]];
export const FENCES: readonly (readonly AB[])[] = [
  [[187.6, -389.4], [189.65, -381.6], [191.45, -374.3]].map(([x, z]) => fromWorld(x!, z!)),
  [[193.3, -368.4], [194.5, -365.4], [195.3, -361.8], [195.5, -358.8], [195, -355.6], [194, -352.4], [192.2, -348.9], [189.6, -345.6], [186.4, -342.6]].map(([x, z]) => fromWorld(x!, z!)),
];

const BUSHES: readonly (readonly [x: number, z: number, r: number, h: number, kind: 0 | 1 | 2])[] = [
  [162.2, -366.8, 1.35, 1.75, 0], [139.3, -380.2, 1.15, 1.5, 0], [140.2, -377.9, 1.2, 1.6, 0], [141.4, -375.6, 1.15, 1.45, 0], [142.7, -373.4, 1.1, 1.35, 0], [144.3, -371.4, 1.0, 1.15, 1], [146.1, -369.9, 0.85, 0.95, 1], [137.2, -378.6, 1.2, 1.9, 0], [138.2, -375.8, 1.25, 2.0, 0], [139.7, -373.1, 1.2, 1.8, 0], [141.6, -370.8, 1.1, 1.5, 0], [136.6, -381.4, 1.0, 1.4, 0],
  ...[[186.4, -388.6], [186.9, -386.3], [187.5, -384], [188, -381.7], [188.6, -379.4], [189.2, -377.1], [184.6, -387.5], [185.1, -385.1], [185.7, -382.8], [186.2, -380.5], [186.8, -378.2], [187.5, -375.9]].map(([x, z]) => [x!, z!, 1.32, 1.3, 2] as const),
];
export const BENCH: readonly [AB, AB] = [fromWorld(163.7, -363.35), fromWorld(162.1, -363.85)];
export const SHRUBS = BUSHES.map(([x, z, r, h, kind]) => ({ p: fromWorld(x, z), r, h, kind }));

const inset = (p: AB, r: number): AB[] => rect(p[0] - r, p[1] - r, p[0] + r, p[1] + r);
const strip = (p: AB, q: AB, w: number): AB[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: AB = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w]; return [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: HOUSE, top: tall(WALL_TOP) },
  { outline: rect(STAIR.a0, STAIR.b0, STAIR.a1, WING.b0), top: tall(STAIR.top) },
  { outline: BAY.map(([u, v]) => ev(u, v)), top: tall(BAY_TOP) },
  { outline: BOW, top: tall(BOW_TOP) },
  { outline: erect(ANNEX.u0, ANNEX.v0, ANNEX.u1, ANNEX.v1), top: tall(ANNEX.top) },
  { outline: erect(MAIN.u1, LOBBY.v0, LOBBY.u1, LOBBY.v1), top: tall(LOBBY.top) },
  { outline: rect(TREADS[0]!.a + 0.06, FLOOR_B0, WING.a0 + 0.5, TREADS[0]!.b1 - 0.06), top: 0.3 },
  { outline: rect(TREADS[1]!.a + 0.06, FLOOR_B0, WING.a0 + 0.5, TREADS[1]!.b1 - 0.06), top: 0.2 },
  { outline: rect(TREADS[2]!.a + 0.06, FLOOR_B0, WING.a0 + 0.5, TREADS[2]!.b1 - 0.06), top: 0.1 },
  ...DRIVE.cols.map((u): Piece => ({ outline: erect(u - 0.5, DRIVE.v - 0.5, u + 0.5, DRIVE.v + 0.5), top: 0.1 })),
  ...PLANTERS.map((p): Piece => ({ outline: turned(p, 0.4), top: 0.1 })),
  { outline: inset(SIGN, 0.4), top: 0.1 }, { outline: strip(...BENCH, 0.3).map(([a, b]): AB => [a, b]), top: 0.05 + 0.05 },
  { outline: rect(COURT.a0 + 0.03, COURT.b0 + 0.3, COURT.a0 + 0.42, COURT.gap0 - 0.05), top: 0.1 }, { outline: rect(COURT.a0 + 0.03, COURT.gap1 + 0.05, COURT.a0 + 0.42, COURT.b1 - 0.3), top: 0.1 },
  ...SEATS.map(({ a0, a1, b }): Piece => ({ outline: rect(a0 + 0.1, b - 0.17, a1 - 0.1, b + 0.17), top: 0.1 })),
  ...SHRUBS.map(({ p, r }): Piece => ({ outline: inset(p, r * 0.5), top: 0.1 })),
  ...POSTS.map((p): Piece => ({ outline: inset(p, 0.38), top: 0.1 })),
  ...GATES.flatMap((pair) => pair.map((p): Piece => ({ outline: inset(p, 0.38), top: 0.1 }))),
  ...FENCES.flatMap((path) => path.slice(1).map((q, i): Piece => ({ outline: strip([path[i]![0] + (q[0] - path[i]![0]) * 0.02, path[i]![1] + (q[1] - path[i]![1]) * 0.02], [path[i]![0] + (q[0] - path[i]![0]) * 0.98, path[i]![1] + (q[1] - path[i]![1]) * 0.98], 0.13), top: 0.1 }))),
];
