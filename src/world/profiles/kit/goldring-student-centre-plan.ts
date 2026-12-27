import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type UV = readonly [u: number, v: number];
const DEG = 16.5, CENTRE: LocalXZ = [262.56257, -539.41855];
const GRID = packGrid(DEG, CENTRE), COS = Math.cos((DEG * Math.PI) / 180), SIN = Math.sin((DEG * Math.PI) / 180);
export const { at, corner } = GRID;
export const at3 = (u: number, y: number, v: number): CrystalPoint => [u * COS + v * SIN, y, v * COS - u * SIN];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const local = (p: UV): LocalXZ => corner(p[0], p[1]);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const PIER = { u0: -12.4, pitch: 3.482, w: 0.53, front: 10.85, back: 9.7 } as const;
export const pierAt = (k: number): number => PIER.u0 + k * PIER.pitch;
export const RANGE = { w: -15.6, e: 8.5, end: 9.25, n: 1.9, glass: 10.6, front: 12.5 } as const;
export const WING = { w: -26, n: -0.3 } as const;
export const ROOF = { ridge: 7.2, top: 8.84, fall: 0.2126, thick: 0.28, s: 13.2, nE: 1.5, nW: -0.9, w: -26.7, e: 10.8 } as const;
export const roofTop = (v: number): number => ROOF.top - Math.abs(v - ROOF.ridge) * ROOF.fall;

export const FLOOR = 1.68;

export const LANDING = 0.75, STEPS = { a: [-20.86, 15.98], b: [-17.3, 14.95], run: 0.3, n: 5 } as const;
const L = Math.hypot(STEPS.b[0] - STEPS.a[0], STEPS.b[1] - STEPS.a[1]);
const SU: UV = [(STEPS.b[0] - STEPS.a[0]) / L, (STEPS.b[1] - STEPS.a[1]) / L];
export const onSteps = (s: number, t: number): UV => [STEPS.a[0] + SU[0] * s + SU[1] * t, STEPS.a[1] + SU[1] * s - SU[0] * t];
export const STEPS_LENGTH = L;
export const LOW = { a: [-26.9, 17.55], b: [-20.86, 15.9], c: [-20.65, 12.5], w: [-28.1, 11], top: 3.55 } as const;
export const PLANTER: readonly UV[] = [[-17.3, 14.95], [-12.6, 12.2], [-12.6, 10.9], [-15.55, 10.9], [-15.55, 12.6], [-17.95, 12.6]];
export const PLANTER_TOP = 1.1;
export const FLIGHT = { o: [-17.1, 15.3], d: [0.909, -0.417], width: 3.6, top: 0.32 } as const;
export const onFlight = (s: number, t: number): UV => [FLIGHT.o[0] + FLIGHT.d[0] * s - FLIGHT.d[1] * t, FLIGHT.o[1] + FLIGHT.d[1] * s + FLIGHT.d[0] * t];
export const KERB = { n: 18.45, s: 18.95, top: 0.32, w: -15.3, e: 9.3, bed: 16.1, wall: 9.62 } as const;

export const HALL = { w: 9.1, e: 20.03, n: -1, s: 7.15, top: 12.6, recess: 5.3, vestW: 15.07, vestS: 8.3 } as const;
export const CANOPY = { w: 11.15, e: 20.4, s: 12.2, y0: 2.87, y1: 3.6 } as const;
export const CHIMNEY = { w: 9, e: 10.17, n: 6.8, s: 10.82, top: 13.6 } as const;
export const PORCH = { w: 14.4, e: 20, n: -3.9, door: -2.7, top: 3.6 } as const;

export const STONE = { w: 20.03, e: 33.5, n: -11.84, s: 19.1, y0: 3.65, top: 14, roof: 13 } as const;
export const CORE = { w: 21.2, e: 31.6, n: -10.3, s: 17.4 } as const;
export const BED = { top: 0.8, w: 19.95, e: 33.5, n: -11.9, s: 19.1, wN: 10.4, stepN: 8.31, stepS: 12.93, floor: 0.3 } as const;

export const BOX = { w: -9.25, e: 10.2, n: -4.4, s: 1.9, y0: 3.95, top: 10.4 } as const;
export const TERRACE = { low: 0.85, high: 1.3, n: -7.3, head: 12.4, risers: 6, run: 0.3, stepW: -11.4, stepE: -10.8, high_e: -12.1 } as const;

export const FOLD = { v0: -29.4, pitch: 3.76, jog: 3, w: -26.6, eS: -15.4, eN: -12.15, n: -29.5, s: -1.9, valley: 4.55, ridge: 5.5, wallTop: 4.2, annesley: -26.25, annesleyE: -16.75 } as const;
export const valleyAt = (k: number): number => FOLD.v0 + k * FOLD.pitch;
export const IRON = { v0: -30.75, v1: FOLD.n, land0: -16.55, land1: -14, run: 0.28, risers: 6 } as const;

const under = (h: number): number => Math.floor((h - 0.04) * 10) / 10;
const IN = 0.13;
export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
export const PIECES: readonly Piece[] = [
  { outline: rect(CHIMNEY.w, CHIMNEY.n, CHIMNEY.e, CHIMNEY.s), top: CHIMNEY.top },
  { outline: rect(CORE.w, CORE.n, CORE.e, CORE.s), top: STONE.roof },
  { outline: rect(9.9, HALL.recess, HALL.vestW, HALL.s - 0.25), top: HALL.top, under: CANOPY.y1, at: [12.5, 6] },
  { outline: rect(HALL.w, HALL.n + 0.3, HALL.e, HALL.s - 0.25), top: HALL.top },
  { outline: rect(HALL.vestW, HALL.s - 0.3, CORE.w, HALL.vestS), top: 3.4 },
  { outline: rect(CANOPY.w + 0.15, HALL.s - 0.3, CANOPY.e - 0.15, CANOPY.s - 0.15), top: 3.5, under: 3, at: [12, 10] },
  { outline: rect(PORCH.w, PORCH.door, CORE.w, HALL.n + 0.35), top: 3.4 },
  { outline: rect(BOX.w + 0.15, BOX.n + 0.15, BOX.e - 0.15, BOX.s), top: BOX.top - 0.2 },
  { outline: rect(WING.w, 3, RANGE.w, RANGE.front), top: 7.4 },
  { outline: rect(WING.w, WING.n, RANGE.w, 3), top: 6.9 },
  { outline: rect(RANGE.w, RANGE.n, RANGE.end, PIER.back), top: 7.3 },
  { outline: rect(RANGE.e, PIER.back - 0.3, RANGE.end, RANGE.front), top: 7.29 },
  ...range(6).map((k) => ({ outline: rect(pierAt(k), PIER.back - 0.2, pierAt(k) + PIER.w, PIER.front), top: 7.25 })),
  { outline: rect(RANGE.w, PIER.back - 0.2, pierAt(1) + 0.2, RANGE.glass), top: 7.2 },
  { outline: rect(pierAt(4) + 0.3, PIER.back - 0.2, RANGE.e, RANGE.glass), top: 7.2 },
  { outline: [LOW.a, LOW.b, LOW.c, [-25.9, 12.5], [-25.9, LOW.w[1]], LOW.w], top: LOW.top },
  { outline: rect(FOLD.w, valleyAt(FOLD.jog), FOLD.eS, FOLD.s), top: FOLD.wallTop },
  { outline: [[FOLD.annesleyE, FOLD.n], [FOLD.eN, FOLD.n], [FOLD.eN, valleyAt(FOLD.jog)], [FOLD.w, valleyAt(FOLD.jog)], [FOLD.w, FOLD.annesley], [FOLD.annesleyE, FOLD.annesley]], top: FOLD.wallTop },
  { outline: rect(WING.w, FOLD.s - 0.1, RANGE.w, WING.n + 0.1), top: 3.9 },
  { outline: rect(RANGE.w - 0.1, WING.n, BOX.w + 0.3, RANGE.n + 0.1), top: 3.9 },
  { outline: rect(FOLD.eS - 0.1, TERRACE.n, TERRACE.stepW, WING.n + 0.1), top: under(TERRACE.high) },
  { outline: rect(FOLD.eS - 0.1, valleyAt(FOLD.jog) - 0.1, TERRACE.high_e, TERRACE.n + 0.1), top: under(TERRACE.high) },
  { outline: rect(TERRACE.stepW - 0.1, TERRACE.n, -11.1, WING.n + 0.1), top: under(1.15) },
  { outline: rect(TERRACE.stepW - 0.1, TERRACE.n, TERRACE.stepE, WING.n + 0.1), top: under(1) },
  { outline: rect(TERRACE.stepE - 0.1, TERRACE.n, TERRACE.head, WING.n + 0.1), top: under(TERRACE.low) },
  { outline: rect(TERRACE.head - 0.1, BOX.n + 0.25, PORCH.w, HALL.n + 0.4), top: under(TERRACE.low) },
  ...range(TERRACE.risers - 1).map((k) => ({ outline: rect(TERRACE.head - 0.1, TERRACE.n, TERRACE.head + (k + 1) * TERRACE.run - 0.06, BOX.n + 0.2), top: under(TERRACE.low * (1 - (k + 1) / TERRACE.risers)) })),
  { outline: PLANTER, top: PLANTER_TOP - 0.1 },
  { outline: [onSteps(0.14, 1.33), onSteps(L - 0.1, 1.33), [-17.95, 12.62], [-20.6, 12.62]], top: under(LANDING) },
  ...range(STEPS.n - 1).map((k) => STEPS.n - 2 - k).map((k) => ({ outline: [onSteps(0.12, k * STEPS.run + 0.13), onSteps(L - 0.13, k * STEPS.run + 0.13), onSteps(L - 0.13, 1.5), onSteps(0.12, 1.5)], top: under(((k + 1) * LANDING) / STEPS.n) })),
  { outline: [onFlight(0.43, 0.12), onFlight(1.92, 0.12), onFlight(1.92, FLIGHT.width - 0.13), onFlight(0.43, FLIGHT.width - 0.13)], top: under(FLIGHT.top) },
  { outline: [onFlight(0.13, 0.12), onFlight(2.22, 0.12), onFlight(2.22, FLIGHT.width - 0.13), onFlight(0.13, FLIGHT.width - 0.13)], top: under(0.16) },
  { outline: rect(-12.6, KERB.bed + 0.2, KERB.e, KERB.n + 0.1), top: 0.2 },
  { outline: rect(14.18, 12.38, 14.78, 17.9), top: 0.42 },
  { outline: rect(BED.w + IN, CORE.s, BED.e - IN, BED.s - IN), top: BED.top - 0.2 },
  { outline: rect(BED.w + IN, BED.wN + IN, CORE.w, CORE.s), top: BED.top - 0.2 },
  { outline: rect(CORE.e, BED.stepS + IN, BED.e - IN, CORE.s), top: BED.top - 0.2 },
  { outline: rect(CORE.e, -0.15, BED.e - IN, BED.stepN - IN), top: BED.top - 0.2 },
  { outline: rect(CORE.e + 0.12, BED.stepN + IN, 33.1, BED.stepS - IN), top: under(BED.floor) },
  { outline: rect(CORE.e + 0.12, BED.stepN + IN, 33.45, BED.stepS - IN), top: 0.1 },
  { outline: rect(BED.w + IN, BED.n + IN, 24.8, CORE.n), top: BED.top - 0.2 },
  { outline: rect(BED.w + IN, CORE.n - 0.1, CORE.w, PORCH.n - 0.3 - IN), top: BED.top - 0.2 },
];
