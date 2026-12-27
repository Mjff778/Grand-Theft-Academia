import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.6 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const octagon = (u: number, v: number, r: number): UV[] =>
  Array.from({ length: 8 }, (_, i): UV => { const q = ((i + 0.5) * Math.PI) / 4; return [u + r * Math.cos(q), v + r * Math.sin(q)]; });

export const LANTERNS = { centre: [8.7, 30.8, 2.2], west: [-18, 30.5, 1.6], east: [35.6, 30.7, 1.6] } as const;
export const TURRETS = {
  entryW: [3.42, 40.2, 0.86, 16.3], entryE: [13.95, 40.2, 0.86, 16.3],
  pavilionWW: [-21.4, 37.9, 0.74, 15.6], pavilionWE: [-14.47, 37.92, 0.74, 15.6],
  pavilionEW: [32.15, 38.15, 0.74, 15.6], pavilionEE: [39.15, 38.25, 0.74, 15.6],
  endN: [52.5, 26.9, 0.78, 15.2], endS: [52.2, 34.5, 0.78, 15.2],
} as const;
export const STAIR = [-37.1, 28.85, 1.05, 13.2] as const;
export const PASSAGE = { u0: 22.4, u1: 36, v0: -14.15, v1: -11.15, at: [30, -12.6] as const, clear: 3.12 };
export const PORCHES = [{ u0: 7.63, u1: 9.89, v0: 38.6, v1: 40.4, at: [8.76, 39.3] as const, clear: 3.3 }, { u0: 40.1, u1: 41.7, v0: 38.6, v1: 40.4, at: [40.9, 39.2] as const, clear: 2.75 }];

export interface Piece { outline: readonly UV[]; top: number }
export interface Rubble { outline: LocalXZ[]; top: number; lift?: { at: LocalXZ; clear: number } }
const piece = (outline: readonly UV[], top: number): Piece => ({ outline, top });
const turret = ([u, v, r, top]: readonly [number, number, number, number]): Piece => piece(octagon(u, v, r), top);

export const APSE = { east: [[-28.3, 66.9], [-25.9, 62.9]], west: [[-36.1, 62.9], [-33.4, 66.9]] } as const;

export const PIECES = {
  lanternCentre: piece(octagon(...LANTERNS.centre), 24.4),
  entryW: turret(TURRETS.entryW), entryE: turret(TURRETS.entryE),
  pavilionWW: turret(TURRETS.pavilionWW), pavilionWE: turret(TURRETS.pavilionWE), pavilionEW: turret(TURRETS.pavilionEW), pavilionEE: turret(TURRETS.pavilionEE),
  endN: turret(TURRETS.endN), endS: turret(TURRETS.endS), stair: turret(STAIR),
  frontW: piece(rect(-25.9, 24.5, 4, 36.6), 10.3),
  pavilionW: piece(rect(-21.4, 33, -14.5, 37.8), 12.4),
  shoulderW: piece(rect(-1.7, 33.4, 3.9, 38.1), 12.5),
  entry: piece(rect(3.9, 22.5, 13.5, 40.2), 12.3),
  shoulderE: piece(rect(13.5, 33.4, 18.9, 38.1), 12.5),
  frontE: piece(rect(13.4, 24.5, 32.2, 37), 10.3),
  pavilionE: piece(rect(32.2, 33, 39.1, 38.1), 12.6),
  frontEnd: piece(rect(32.1, 24.5, 49.9, 36.4), 10.3),
  endGable: piece(rect(49.8, 26.9, 52.5, 34.5), 11.6),
  porchE: piece(rect(39.1, 36.3, 42.3, 40.2), 3.7),
  balcony: piece(rect(-11.5, 23.4, -6.1, 24.6), 4.4),
  leanTo: piece(rect(13.4, 23.5, 24.7, 24.6), 3.75),
  corner: piece(rect(23.6, 22.9, 25.3, 24.7), 12.6),
  eastTower: piece(rect(23.3, -15.5, 34.7, -8), 15.6),
  eastS: piece(rect(24.6, 16.8, 35.7, 24.6), 9.6),
  eastM: piece(rect(24.6, -8.2, 36.9, 16.8), 9.2),
  eastN: piece(rect(24.6, -32, 34.6, -15.4), 9.6),
  northMid: piece(rect(-15.5, -43.3, 7.3, -31.5), 9.8),
  northE: piece(rect(10.7, -43.6, 39.9, -31.9), 8.8),
  northW: piece(rect(-40.5, -43.6, -18.8, -32.2), 8.9),
  glazedE: piece(rect(7.2, -42.4, 10.8, -33), 10.7), glazedW: piece(rect(-18.9, -42.4, -15.4, -33.4), 10.7),
  strachan: piece(rect(-32.5, -22.4, -17.5, 8), 10.1),
  oriel: piece([[-17.6, -22.2], [-15.8, -22.2], [-14.6, -21], [-14.6, -19], [-15.8, -17.8], [-17.6, -17.8]], 9.2),
  strachanN: piece(rect(-31.4, -32.4, -20.4, -22.4), 9.3),
  strachanGable: piece(rect(-20.5, -28.2, -17, -22.4), 8.4),
  kitchensN: piece(rect(-40.8, -25.5, -32, -6), 8.2),
  kitchensS: piece(rect(-40.5, -6, -32, 5.3), 7.5),
  store: piece(rect(-40, -32.4, -31.3, -25.5), 5.2),
  dock: piece(rect(-52, -26.2, -40.7, -20.6), 5.1),
  dockPier: piece(rect(-52, -20.7, -51.2, -17.2), 4.1),
  dockWall: piece(rect(-42.6, -20.6, -40.7, -17.2), 5.3),
  linkN: piece(rect(-34.4, 8, -20.5, 17), 9.6),
  linkGable: piece(rect(-20.6, 9.2, -19.3, 13.6), 9.6),
  linkCross: piece(rect(-30, 17, -17.6, 21.7), 13.9),
  linkStair: piece(rect(-34.3, 17, -28.4, 25), 15.2),
  linkCourt: piece(rect(-28.5, 21.6, -19.8, 26.1), 10.3),
  linkLane: piece(rect(-36, 24.9, -28.4, 28.4), 11.2),
  chapel: piece([[-36.1, 26], [-25.9, 26], APSE.east[1], APSE.east[0], APSE.west[1], APSE.west[0]], 12.6),
  chapelBay: piece(rect(-26, 48.3, -23.7, 54), 12.7),
  chapelArmW: piece(rect(-40.9, 48.3, -36, 53.9), 12.5),
  chapelPorch: piece(rect(-23.8, 49.4, -22.7, 53), 3.9),
  vestryS: piece(rect(-41, 53.9, -35.5, 62.6), 4.5),
  vestryN: piece(rect(-40.9, 43.9, -36, 48.4), 3.1),
} satisfies Record<string, Piece>;
