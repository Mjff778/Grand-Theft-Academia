import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const DEG = 16.2;
const GRID = packGrid(DEG, [479.73349, -387.89465]);
const C = Math.cos((DEG * Math.PI) / 180), S = Math.sin((DEG * Math.PI) / 180);
export const turn = (p: number, q: number): UV => [(p - q) * Math.SQRT1_2, (p + q) * Math.SQRT1_2];
export const corner = (p: UV): LocalXZ => GRID.corner(p[0], p[1]);
export const exact = (u: number, v: number): LocalXZ => [u * C + v * S, v * C - u * S];
export const at3 = (u: number, v: number, y: number): CrystalPoint => { const p = exact(u, v); return [p[0], y, p[1]]; };
export const wall = (left: UV, right: UV): Face => {
  const du = right[0] - left[0], dv = right[1] - left[1], l = Math.hypot(du, dv);
  return GRID.wall(left, right, [(left[0] + right[0]) / 2 + (dv / l) * 0.5, (left[1] + right[1]) / 2 - (du / l) * 0.5]);
};
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const turned = (p0: number, q0: number, p1: number, q1: number): UV[] => [turn(p0, q0), turn(p1, q0), turn(p1, q1), turn(p0, q1)];

export const RANGE = { w: -23.2, n: 12.1, s: 24.4, west: 24.75, eaves: 10.1, ridge: 16.95, v: 18.4 } as const;
export const GABLE = { w: -19.4, e: -10.95, s: 25.5, foot: 12.1, peak: 17.2, u: -15.18 } as const;
export const WING = { w: 8.45, e: 17.1, s: 28.4, n: 12.2, eaves: 11.2, ridge: 17.15, u: 12.8 } as const;
export const BAY = { w: -17.65, e: -12.85, fw: -16.75, fe: -13.55, f: 26.9, top: 10.03 } as const;
export const DORMER = { n: 17.8, s: 20.5, top: 13.17 } as const;
export const TOWER = { w: 13.9, e: 19.55, n: 11.9, s: 16.1, roof: 14.4, top: 15.3 } as const;
export const BLOCK = { w: 10, e: 19.55, n: -3.7, s: 11.9, top: 14.6, hem: 8.63, ext: { w: 8.6, n: 8.4 } } as const;

export const DOOR = { u: -15.17, half: 0.72, spring: 2.45, apex: 3.66, sill: 1.26 } as const;
export const FLIGHT = { w: -16, e: -14, foot: 31.75, tread: 0.32, n: 11, level: 1.05, after: 6, cheek: 0.34 } as const;
export const TREADS: readonly { y: number; v: number }[] = Array.from({ length: FLIGHT.n }, (_, i) => ({ y: ((i + 1) * DOOR.sill) / FLIGHT.n, v: FLIGHT.foot - i * FLIGHT.tread - (i >= FLIGHT.after ? FLIGHT.level - FLIGHT.tread : 0) }));
export const EAST = { v: 13.95, half: 0.98, spring: 1.75, apex: 3.2, sill: 0.17 } as const;

export const TOP = 8.1, ROOF = 7.65, UNDER = 2.55;
export const BAND = { w: -26.35, e: -6.9, n: -20.95, glass: -19, side: -24.3, end: 0.6, sideEnd: -6 } as const;
export const ARM = { w: -7.42, e: 10.45, n: -30.55, s: -24, inner: 7.6, notch: -4.4 } as const;
export const DEEP = 0.42, BACK = DEEP + 0.06;
export const HALL = { w: -24.17, e: -6.71, n: -19.12, s: -1.52, top: 11.72, skirt: 8.43 } as const;
export const PLANT = { top: 11.1, hem: 8.6, well: { p0: -1.2, q0: -22.4, p1: 3.7, q1: -15.4, y: 8.3 } } as const;
export const PLANT_RING: readonly UV[] = [turn(-6.8, -18.8), turn(-1.6, -18.8), turn(-1.6, -22.8), turn(4.2, -22.8), turn(4.2, -19), turn(7.6, -19), turn(8.8, -17.7), [18.65, -3.6], [10.1, -3.6], turn(3.9, -9.2), turn(3.9, -12.85), turn(-6.8, -12.85)];
export const KERB = { w: -8.4, a: 0.6, b: 3.4 } as const, LOW = { w: -22.2, s: 8.9, top: 7.1, roof: 6.75, slot: 5.6 } as const;
export const COURT_CORNER: UV = turn(-24.9, 5.6);
export const OUTSIDE = { p0: 10.55, p1: 12.45, foot: -29.4, tread: 0.3, n: 18, top: 3.1, landing: { p0: 7.6, p1: 12.6, q0: -24.3, q1: -20.2 } } as const;
export const RUNGS: readonly { y: number; q: number }[] = Array.from({ length: OUTSIDE.n }, (_, i) => ({ y: ((i + 1) * OUTSIDE.top) / OUTSIDE.n, q: OUTSIDE.foot + i * OUTSIDE.tread }));
export const DOCK = { u0: -24.9, u1: -22.2, v0: -6, v1: 0.7, floor: 1.05, canopy: 3.35 } as const, COOLER = { u0: -26.2, u1: -23.4, v0: 3, v1: 6.1, h: 2.7 } as const;

export const WALL_WEST: readonly UV[] = [[-28.4, 8.6], [-28.35, 20.6], [-28.1, 27], [-26.9, 29.6], [-24.9, 31.1], [-22.7, 31.75], [-18.2, 31.65], [-16.4, 31.45]];
export const WALL_EAST: readonly UV[] = [[-13.6, 31.45], [-9, 30.95], [-3, 30.95], [4.4, 31.25], [8, 31.9], [11.6, 32.6], [13.6, 32.2]];
export const GARDEN = { wall: 0.75, thick: 0.34, low: 0.62, high: 1.15 } as const;
export const EAST_BED = { u: 20.95, n: -4.9, s: 11.7, top: 0.72, thick: 0.32 } as const;
export const BANK = { p0: -7.2, p1: 10.2, q: -32, top: 0.75 } as const;

export function strip(line: readonly UV[], w: number, off = 0): UV[] {
  const side = (k: number): UV[] => line.map((p, i) => {
    const a = line[i - 1] ?? p, b = line[i + 1] ?? p;
    const n = (q: UV, r: UV): UV | null => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : null; };
    const m = n(a, p), o = n(p, b), x = ((m ?? o)![0] + (o ?? m)![0]) / 2, y = ((m ?? o)![1] + (o ?? m)![1]) / 2, l2 = x * x + y * y;
    return [p[0] + (k * x) / l2, p[1] + (k * y) / l2];
  });
  return [...side(off + w / 2), ...side(off - w / 2).reverse()];
}
export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
const low = (outline: readonly UV[], top: number): Piece => ({ outline, top });
const F = FLIGHT, W = PLANT.well, O = OUTSIDE;
export const PIECES: readonly Piece[] = [
  low(rect(TOWER.w, TOWER.n, TOWER.e, TOWER.s), TOWER.roof),
  low(rect(14.4, DORMER.n, WING.e, DORMER.s), DORMER.top - 0.1),
  low(rect(BLOCK.w, BLOCK.n, BLOCK.e, BLOCK.s), BLOCK.top - 0.2), low(rect(BLOCK.ext.w, BLOCK.ext.n, BLOCK.w, WING.n), BLOCK.top - 0.4),
  low(rect(WING.w, WING.n, WING.e, WING.s), WING.eaves),
  low([[RANGE.w, RANGE.n], [WING.w, RANGE.n], [WING.w, RANGE.s], [GABLE.e, RANGE.s], [GABLE.e, GABLE.s], [GABLE.w, GABLE.s], [GABLE.w, RANGE.west], [RANGE.w, RANGE.west]], RANGE.eaves),
  low([[BAY.w, GABLE.s - 0.2], [BAY.e, GABLE.s - 0.2], [BAY.e, GABLE.s], [BAY.fe, BAY.f], [BAY.fw, BAY.f], [BAY.w, GABLE.s]], BAY.top - 0.4),
  low(turned(HALL.w, BAND.glass + 0.07, HALL.e, HALL.s), HALL.top - 0.15),
  low(turned(W.p0, W.q0, W.p1, W.q1), W.y), low(PLANT_RING, PLANT.top - 0.2),
  { outline: turned(BAND.e, ARM.s, ARM.notch, BAND.glass + 0.07), top: ROOF + 0.01, under: UNDER, at: turn(-5.6, -21) },
  low([turn(ARM.w, ARM.n + BACK), turn(ARM.e, ARM.n + BACK), turn(ARM.e, ARM.s), turn(ARM.inner, ARM.s), turn(ARM.inner, -18.9), turn(ARM.notch, -18.9), turn(ARM.notch, ARM.s), turn(ARM.w, ARM.s)], ROOF),
  { outline: turned(BAND.w + BACK, BAND.n + BACK, BAND.e, BAND.glass + 0.07), top: ROOF + 0.02, under: UNDER, at: turn(-16, -20) },
  { outline: turned(BAND.w + BACK, BAND.glass, BAND.side + 0.07, BAND.sideEnd), top: ROOF + 0.03, under: UNDER, at: turn(-25.3, -12) },
  low([turn(BAND.side + 0.07, BAND.glass + 0.07), turn(3, BAND.glass + 0.07), [10.6, -3.4], [10.6, KERB.b], [KERB.w, KERB.b], [KERB.w, KERB.a], [LOW.w, KERB.a], [LOW.w, -13], COURT_CORNER, turn(-24.9, BAND.end), turn(BAND.w + BACK, BAND.end), turn(BAND.w + BACK, BAND.sideEnd), turn(BAND.side + 0.07, BAND.sideEnd)], ROOF),
  low(rect(LOW.w, KERB.a, 10.6, LOW.s), LOW.roof), low(rect(LOW.w + 0.6, LOW.s - 0.1, 9, RANGE.n + 0.1), LOW.slot),
  ...[...TREADS].reverse().map(({ y, v }) => low(rect(F.w + 0.05, BAY.f - 0.05, F.e - 0.05, v - 0.06), y - 0.05)),
  ...[F.w - F.cheek, F.e].map((u) => low(rect(u + 0.04, 27.1, u + F.cheek - 0.04, 31.6), 0.75)),
  low(rect(TOWER.e - 0.05, EAST.v - 1.3, TOWER.e + 0.75, EAST.v + 1.3), EAST.sill - 0.05),
  low(turned(O.landing.p0, O.landing.q0 + 0.06, O.landing.p1 - 0.1, O.landing.q1 - 0.1), O.top - 0.05),
  ...[14, 11, 8, 5, 2, 0].map((i) => RUNGS[i]!).map(({ y, q }) => low(turned(O.p0 + 0.05, q + 0.06, O.p1 - 0.05, O.landing.q0 + 0.1), y - 0.05)),
  low(rect(DOCK.u0 + 0.1, DOCK.v0 + 0.1, DOCK.u1, DOCK.v1 - 0.1), DOCK.floor - 0.05), low(rect(COOLER.u0 + 0.1, COOLER.v0 + 0.1, COOLER.u1 - 0.1, COOLER.v1 - 0.1), COOLER.h - 0.1),
  low([[LOW.w, 8.7], [-28.2, 8.7], [-28.15, 20.6], [-27.9, 27], [-26.75, 29.4], [-24.8, 30.9], [-22.7, 31.55], [-16.45, 31.3], [-16.45, 25.6], [-19.6, 24.9], [RANGE.w, 24.9], [RANGE.w, 12]], GARDEN.low - 0.05),
  low([[-13.55, 31.3], [-9, 30.8], [-3, 30.8], [4.4, 31.1], [8, 31.75], [11.5, 32.4], [13.4, 32.05], [13.8, 28.5], [8.3, 28.5], [8.3, 24.5], [-10.8, 24.5], [-10.8, 25.6], [-12.9, 25.6], [-13.55, 26.9]], GARDEN.low - 0.05),
  low(rect(BLOCK.e, EAST_BED.n + 0.1, EAST_BED.u - 0.1, EAST_BED.s - 0.1), 0.45),
  low(turned(-12.3, -32, -8, -28.5), 0.2), low(turned(BANK.p0 + 0.1, ARM.n - 0.45, BANK.p1 - 0.1, ARM.n + BACK), 0.3),
];
