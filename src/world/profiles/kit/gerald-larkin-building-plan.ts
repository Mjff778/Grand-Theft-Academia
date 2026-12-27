import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type UV = readonly [u: number, v: number];
const GRID = packGrid(16.2, [-100.48004, -308.10291]);
export const { at, corner } = GRID;
export const at3 = (u: number, y: number, v: number): CrystalPoint => { const p = at(u, v); return [p[0], y, p[1]]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const local = (p: UV): LocalXZ => corner(p[0], p[1]);

export const T = 1.62, RISER = T / 11, WALK = 0.92;
export const BOX = { w: -21.4, e: 23.8, n: -11.1, s: 14.55, wall: 13.95, arcade: 10.15 } as const;
export const MID = 1.2;
export const SOFFIT = T + 2.6, ROOF = 13.3, FASCIA = [T + 11.45, T + 11.65] as const, EDGE = T + 11.8;
export const PORCH = { u: 16.9, v: -2.36 } as const;
export const PORCH_STEPS = { u0: 17.5, u1: 23.2, run: 3.1 } as const;
export const north = (w: number): number => BOX.s - w;

export const TERRACE = { edge: -27.4, n: -11.12, head: -24.7, foot: -27.97, stepN: 8.32, stepS: 15.49 } as const;
export const PATIO = { e: -16, s: 18.4, bed: -22.6, front: -28.1, wall: 19.7 } as const;
export const PATH = { n: 16.12, s: 17.65, wall: 19.8, e: 18.3 } as const;
export const ENTRANCE = { u0: 18.5, u1: 21.75, head: 15.05, foot: 16.1,  sill: 15, landing: 18, e: 22.05 } as const;
export const RAMP_S = { u0: 18.5, u1: 21.75, v0: 18, v1: 28, n: 16 } as const;
export const RAMP_E = { u0: 22.05, u1: 26.55, v0: 16.4, v1: 17.9, n: 16 } as const;

export const BEDS: readonly { box: readonly [u0: number, v0: number, u1: number, v1: number]; y0: number; top: number }[] = [
  { box: [PATIO.e + 0.4, 14.75, PATH.e - 0.4, 15.6], y0: T - 0.4, top: T + 0.4 },
  { box: [PATIO.e + 0.4, 18.1, PATH.e - 0.4, 19.3], y0: 0.85, top: 1.7 },
  { box: [22.45, 15, 24.3, 15.95], y0: T - 0.05, top: T + 0.4 },
];
const HEDGE_HEARTS = [[PATIO.front + 0.6, TERRACE.stepS + 0.6, PATIO.bed - 0.3, PATIO.wall - 0.6], [PATIO.bed - 0.4, PATIO.s + 0.3, PATIO.e - 1.2, PATIO.wall - 0.6]] as const;
export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
export const PIECES: readonly Piece[] = [
  { outline: rect(BOX.w, BOX.arcade, BOX.e, BOX.wall), top: ROOF, under: SOFFIT, at: [0, 12] },
  { outline: rect(PORCH.u, BOX.n, BOX.e, PORCH.v), top: ROOF, under: SOFFIT, at: [20, -6] },
  { outline: [[BOX.w, BOX.n], [PORCH.u, BOX.n], [PORCH.u, PORCH.v], [BOX.e, PORCH.v], [BOX.e, BOX.arcade], [BOX.w, BOX.arcade]], top: ROOF },
  ...HEDGE_HEARTS.map((b) => ({ outline: rect(...b), top: T + 1 })),
  ...BEDS.map(({ box, top }) => ({ outline: rect(...box), top })),
  { outline: rect(-30.5, 7.92, TERRACE.head + 0.2, TERRACE.stepN), top: T + 0.08 },
  { outline: rect(PATIO.front, TERRACE.stepS, PATIO.bed, PATIO.wall), top: T + 0.08 },
  { outline: rect(PATIO.bed - 0.3, PATIO.s, PATIO.e, PATIO.wall), top: T + 0.08 },
  { outline: rect(TERRACE.edge, TERRACE.n, BOX.w, 7.92), top: 1.6 },
  { outline: rect(TERRACE.head, 7.5, BOX.w, TERRACE.stepS), top: 1.6 },
  { outline: rect(PATIO.bed - 0.3, BOX.wall + 0.1, PATIO.e, PATIO.s), top: 1.6 },
  { outline: rect(-28.6, TERRACE.n, TERRACE.edge, 7.92), top: 0.3 },
  { outline: rect(PATIO.e, BOX.wall + 0.1, PATH.e, PATH.n), top: T - 0.32 },
  { outline: rect(PATIO.e + 1.2, PATH.n, PATH.e, PATH.s), top: 0.9 },
  { outline: rect(PATIO.e, PATH.s, PATH.e, PATH.wall), top: 0.9 },
  { outline: rect(ENTRANCE.u0, BOX.s - 0.05, ENTRANCE.u1, ENTRANCE.sill), top: 1.57 },
  { outline: rect(PATH.e, ENTRANCE.foot - 0.05, ENTRANCE.e, ENTRANCE.landing), top: 0.9 },
  { outline: rect(ENTRANCE.e - 0.1, BOX.wall + 0.1, 24.7, RAMP_E.v0), top: T },
  { outline: rect(-31.2, 11.75, -29.4, 12.15), top: 0.07 },
  { outline: rect(PORCH_STEPS.u0 - 0.15, BOX.n - PORCH_STEPS.run - 0.05, PORCH_STEPS.u0 + 0.15, BOX.n), top: 0.1 },
  { outline: rect(PORCH_STEPS.u1 - 0.15, BOX.n - PORCH_STEPS.run - 0.05, PORCH_STEPS.u1 + 0.15, BOX.n), top: 0.1 },
  { outline: rect(PATH.e - 0.1, ENTRANCE.landing, RAMP_S.u0, RAMP_S.v1), top: 0.1 },
  { outline: rect(RAMP_S.u1, ENTRANCE.landing, RAMP_S.u1 + 0.3, RAMP_S.v1), top: 0.1 },
  { outline: rect(RAMP_E.u0, RAMP_E.v1, RAMP_E.u1, RAMP_E.v1 + 0.3), top: 0.9 },
];
