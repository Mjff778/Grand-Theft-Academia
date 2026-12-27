import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

const CENTRE: LocalXZ = [262.56886, -588.20757];
const HUB: LocalXZ = [254.426, -580.197];
const T1 = (-16.84 * Math.PI) / 180, T2 = (58.65 * Math.PI) / 180;
export const R_IN = 12.384, DEEP = 12.92, R_OUT = R_IN + DEEP, ARM_W = 20.33, ARM_E = 31.36;
const GRID = packGrid(0, CENTRE);

function onLine(r: number, s: number): LocalXZ {
  const arc = (T2 - T1) * r, a = s < 0 ? T1 : s > arc ? T2 : T1 + s / r, e = s < 0 ? s : s > arc ? s - arc : 0;
  return [HUB[0] - CENTRE[0] + r * Math.sin(a) + e * Math.cos(a), HUB[1] - CENTRE[1] - r * Math.cos(a) + e * Math.sin(a)];
}
function across(s: number, r0: number, r1: number): number {
  const a0 = (T2 - T1) * r0;
  return s < 0 ? s : s > a0 ? s - a0 + (T2 - T1) * r1 : (s * r1) / r0;
}

export interface Side {
  length: number;
  at(u: number, o: number): LocalXZ;
  path(u0: number, u1: number, o: number, step?: number): LocalXZ[];
}
function side(length: number, at: (u: number, o: number) => LocalXZ, arc?: readonly [from: number, to: number]): Side {
  const path = (u0: number, u1: number, o: number, step = 0.8): LocalXZ[] => {
    const us = [u0];
    if (arc) {
      const [lo, hi] = [Math.max(arc[0], Math.min(u0, u1)), Math.min(arc[1], Math.max(u0, u1))];
      if (hi - lo > 0.02) { const n = Math.max(1, Math.ceil((hi - lo) / step)), inner = Array.from({ length: n + 1 }, (_, i) => lo + (i * (hi - lo)) / n); us.push(...(u1 > u0 ? inner : inner.reverse())); }
    }
    us.push(u1);
    return us.filter((u, i) => i === 0 || Math.abs(u - us[i - 1]!) > 0.02).map((u) => at(u, o));
  };
  return { length, at, path };
}
const ARC_IN = (T2 - T1) * R_IN, ARC_OUT = (T2 - T1) * R_OUT;
const LEN_C = ARM_W + ARC_IN + ARM_E, LEN_L = ARM_W + ARC_OUT + ARM_E;
export const COURT = side(LEN_C, (u, o) => onLine(R_IN - o, across(u - ARM_W, R_IN, R_IN - o)), [ARM_W, ARM_W + ARC_IN]);
export const LANE = side(LEN_L, (u, o) => onLine(R_OUT + o, across(LEN_L - ARM_W - u, R_OUT, R_OUT + o)), [ARM_E, ARM_E + ARC_OUT]);
export const SOUTH = side(DEEP, (u, o) => onLine(R_IN + u, across(LEN_C - ARM_W, R_IN, R_IN + u) + o));
export const WEST = side(DEEP, (u, o) => onLine(R_OUT - u, -ARM_W - o));
export const at3 = (S: Side, u: number, o: number, y: number): CrystalPoint => { const [x, z] = S.at(u, o); return [x, y, z]; };

export const END_BAY = 3.47;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const JOINTS_C: readonly number[] = range(11).map((i) => END_BAY + (i * (LEN_C - 2 * END_BAY)) / 10);
const E4 = END_BAY + 4 * 6.1, W2 = LEN_L - END_BAY - 2 * 6.1;
export const JOINTS_L: readonly number[] = [...range(4).map((i) => END_BAY + i * 6.1), ...range(8).map((i) => E4 + (i * (W2 - E4)) / 7), W2 + 6.1, W2 + 12.2];

export const SOFFIT = 3, STOREY = 2.88, FLOORS: readonly number[] = range(5).map((i) => 3.55 + i * STOREY), EAVE = 17.45, TOP = 18.05, ROOF = 17.9, PENT = 22.3;
export const REVEAL = 0.25, BACK = 0.65, HALL = 1.35, PORCH = 3.5;
export const GATE = [JOINTS_C[4]!, JOINTS_C[5]!] as const;

export const PH = { u0: ARM_W + ((14 + 16.84) * Math.PI * R_IN) / 180, u1: ARM_W + ((53.6 + 16.84) * Math.PI * R_IN) / 180, d0: 5, d1: 10.65 } as const;
export interface Bed { u: readonly [number, number]; far?: readonly [number, number]; o: readonly [number, number] }
export const BEDS: readonly Bed[] = [
  { u: [9.5, 16], o: [0.35, 3.9] }, { u: [21.7, 29.6], o: [0.35, 3.9] }, { u: [33.3, 41.1], far: [34.1, 41.2], o: [0.4, 3.15] },
  { u: [46.6, 49.8], o: [0.15, 2.85] }, { u: [51.3, 53.35], o: [0.15, 3.1] }, { u: [58.95, 65.4], o: [0.2, 3] },
];
export const BED_TOP = 0.36;
export const PLATFORM = 0.3, TREAD = 0.38;

export interface Piece { outline: LocalXZ[]; top: number }
const ring = (o: number, uw: number, us: number): LocalXZ[] => [...COURT.path(uw, LEN_C - us, -o, 2.05), ...LANE.path(us, LEN_L - uw, -o, 2.2)];
const deep = (u0: number, u1: number, d0: number, d1: number, step = 2.05): LocalXZ[] => [...COURT.path(u0, u1, -d0, step), ...COURT.path(u0, u1, -d1, step).reverse()];
const M = 0.08;
export const PIECES: readonly Piece[] = [
  { outline: deep(PH.u0 + 0.15, PH.u1 - 0.15, PH.d0 + 0.15, PH.d1 - 0.15), top: PENT },
  { outline: ring(BACK + M, 0.45, 0.45), top: ROOF },
  ...BEDS.map(({ u, far, o }): Piece => ({ outline: [...COURT.path(u[0] + 0.5, u[1] - 0.5, o[0] + 0.45), ...COURT.path((far ?? u)[0] + 0.5, (far ?? u)[1] - 0.5, o[1] - 0.45).reverse()], top: 0.2 })),
  { outline: [SOUTH.at(0.72, -PORCH + 0.1), SOUTH.at(0.72, -0.1), SOUTH.at(DEEP - 0.1, -0.1), SOUTH.at(DEEP - 0.1, -PORCH + 0.1)], top: 0.25 },
  { outline: [SOUTH.at(0.72 - TREAD + 0.06, -PORCH + 0.1), SOUTH.at(0.72 - TREAD + 0.06, -0.1), SOUTH.at(2, -0.1), SOUTH.at(2, -PORCH + 0.1)], top: 0.1 },
];
export const LIFTED: readonly { at: LocalXZ; clear: number; outline: LocalXZ[] }[] = [
  { at: SOUTH.at(6, -1.5), clear: SOFFIT, outline: [SOUTH.at(-0.5, 0.5), SOUTH.at(DEEP + 0.5, 0.5), SOUTH.at(DEEP + 0.5, -PORCH - M), SOUTH.at(-0.5, -PORCH - M)] },
  { at: COURT.at((GATE[0] + GATE[1]) / 2, -1), clear: SOFFIT, outline: [COURT.at(GATE[0] + 0.31, 0.5), COURT.at(GATE[1] - 0.31, 0.5), COURT.at(GATE[1] - 0.31, -HALL - M), COURT.at(GATE[0] + 0.31, -HALL - M)] },
];
export const corner = ([x, z]: LocalXZ): LocalXZ => GRID.corner(x, z);
export { range };
