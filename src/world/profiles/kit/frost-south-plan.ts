import type { LocalXZ } from '../../appearance/profile.ts';

const CENTRE: LocalXZ = [-120, -56];
export const R_WEST = 126.6, R_EAST = 144.3, R_BODY_W = 127.9, R_BODY_E = 143;
export const A_NORTH = 5.8, A_SOUTH = 44.8;
export const A_SETBACK = 0.764;
export const BAY = (A_SOUTH - A_NORTH) / 43;
export const JOINTS: readonly number[] = [A_NORTH, ...Array.from({ length: 14 }, (_, i) => A_NORTH + (2 + 3 * i) * BAY), A_SOUTH];
export const R_SLOT = [133.15, 137.75] as const;

const r2 = (n: number): number => Math.round(n * 100) / 100;
const rad = (deg: number): number => (deg * Math.PI) / 180;
export const polar = (r: number, a: number): LocalXZ => [r2(CENTRE[0] + r * Math.cos(rad(a))), r2(CENTRE[1] + r * Math.sin(rad(a)))];
export const arc = (r: number, angles: readonly number[]): LocalXZ[] => angles.map((a) => polar(r, a));
export const sector = (r0: number, r1: number, angles: readonly number[]): LocalXZ[] => [...arc(r0, angles), ...arc(r1, [...angles].reverse())];

const CORE_ANGLE = 25.1, CORE_HALF = 8.45;
export const R_CORE = [137.7, 149.6] as const;
export const corePoint = (r: number, t: number): LocalXZ => {
  const c = Math.cos(rad(CORE_ANGLE)), s = Math.sin(rad(CORE_ANGLE));
  return [r2(CENTRE[0] + c * r - s * t), r2(CENTRE[1] + s * r + c * t)];
};
export const CORE_RING: LocalXZ[] = [
  corePoint(R_CORE[0], -CORE_HALF), corePoint(R_CORE[1], -CORE_HALF), corePoint(R_CORE[1], CORE_HALF), corePoint(R_CORE[0], CORE_HALF),
];
const PLANT_ANGLES = [11.7, ...JOINTS.filter((a) => a > 12.5 && a < 38), 38.6];
export const PLANT_RING = sector(131, 139.9, PLANT_ANGLES);
export const BODY_ANGLES = [A_NORTH + A_SETBACK, ...JOINTS.slice(1, -1), A_SOUTH - A_SETBACK];
export const BODY_RING = sector(R_BODY_W, R_BODY_E, BODY_ANGLES);
export const SLOT_RING: LocalXZ[] = [
  polar(R_SLOT[0], A_SOUTH), polar(R_SLOT[0], A_SOUTH - A_SETBACK), polar(R_SLOT[1], A_SOUTH - A_SETBACK), polar(R_SLOT[1], A_SOUTH),
];
const SLOT_IN = A_SOUTH - A_SETBACK - 0.05;
export const UPPER_RING: LocalXZ[] = [...arc(R_WEST, JOINTS), polar(R_SLOT[0], A_SOUTH), polar(R_SLOT[0], SLOT_IN), polar(R_SLOT[1], SLOT_IN), polar(R_SLOT[1], A_SOUTH), ...arc(R_EAST, [...JOINTS].reverse())];
