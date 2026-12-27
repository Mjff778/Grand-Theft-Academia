import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type UV = readonly [u: number, v: number];
export const DEG = 16, CENTRE: LocalXZ = [301.81465, -448.26714];
export const LIFT = 0.3;
const GRID = packGrid(DEG, CENTRE);
export const { at: uv, corner } = GRID;
const turn = (Math.PI / 180) * DEG, C = Math.cos(turn), S = Math.sin(turn);
export const exact = (u: number, v: number): LocalXZ => [u * C + v * S, v * C - u * S];
export const at3 = (u: number, v: number, h: number): CrystalPoint => { const p = exact(u, v); return [p[0], h + LIFT, p[1]]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const polar = (c: UV, r: number, deg: number): UV => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
export const ring = (c: UV, r: number, degs: readonly number[]): UV[] => degs.map((d) => polar(c, r, d));

export const SKIN = 0.25;
export const W = -20.27, E = 22.19, N = -15.42, VS = 18.51, VP = 18.49, VR = 16.29, VE = 15.56, VC = 14.78, VB = 14.4;
export const TABLE = 1.82, H1 = 7.5, H2 = 8.4, H3 = 12.35, GUT = 14.75, EAVE = 15.65;
export const PAV = { u0: -18.14, u1: -12.38, e: -10.16, back: 16.27 } as const;
export const TOWER = { w: 3.5, e: 12.25, n: 9.3, s: 17.75, tu: [3.82, 11.92], tv: [9.6, 17.6], r: 0.85, c: [7.88, 13.53] as UV, eave: 24 } as const;
export const PORCH = { w: -6.17, e: 13.09, c: -0.95, half: 3.2, room: 3.65, back: 14.55, floor: 1.72, top: 8.35 } as const;
export const BOW = { c: [-19.3, 1.9] as UV, r: 4.15, half: 76.5 } as const;
export const APSE = { c: [0, -15.5] as UV, r: 5.4 } as const;
export const DRUM = { c: [21.7, 1.6] as UV, a: 3.7 } as const;
export const LOGGIA = { c: [21.4, 1.4] as UV, r: 4.65, floor: 1.72 } as const;
export const octagon = (c: UV, a: number): UV[] => ring(c, a / Math.cos(Math.PI / 8), [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]);
export const APSE_EDGES = [180, 192, 218, 224.5, 250.5, 257, 283, 289.5, 315.5, 322, 348, 360] as const;
export const BOW_EDGES = [103.5, 135, 149, 165.6, 178.4, 191.6, 204.4, 221, 235, 256.5] as const;

export interface Tread { outline: UV[]; h: number }
export const STEPS = { u0: -4.45, u1: 2.9, top: 18.95, go: 0.37, landing: 1.2, n: 13, lower: 5 } as const;
export const FRONT_TREADS: readonly Tread[] = Array.from({ length: STEPS.n - 1 }, (_, i): Tread => {
  const k = i + 1, reach = (j: number): number => STEPS.top + j * STEPS.go + (j >= STEPS.n - STEPS.lower ? STEPS.landing - STEPS.go : 0), rise = (PORCH.floor + LIFT) / STEPS.n;
  return { outline: rect(STEPS.u0, reach(k - 1) - 0.15, STEPS.u1, reach(k)), h: PORCH.floor - k * rise };
});
export const FAN = { r: 5, go: 0.3, n: 10, half: 68 } as const;
export const sector = (c: UV, r0: number, r1: number, a0: number, a1: number, k: number): UV[] => {
  const d = Array.from({ length: k + 1 }, (_, i) => a0 + ((a1 - a0) * i) / k);
  return [...ring(c, r1, d), ...ring(c, r0, [...d].reverse())];
};
export const EAST_TREADS: readonly Tread[] = Array.from({ length: FAN.n - 1 }, (_, i): Tread => ({
  outline: sector(LOGGIA.c, FAN.r + i * FAN.go - 0.15, FAN.r + (i + 1) * FAN.go, -FAN.half, FAN.half, 14), h: LOGGIA.floor - ((i + 1) * (LOGGIA.floor + LIFT)) / FAN.n,
}));
export const DOOR = { v0: -4.05, v1: -2.7, sill: 0.27, p0: -4.85, p1: -1.95, out: 22.7 } as const;
export const WEST_TREADS: readonly Tread[] = [1, 2, 3].map((k) => ({ outline: rect(-DOOR.out - k * 0.32, DOOR.p0, -DOOR.out - (k - 1) * 0.32 + 0.15, DOOR.p1), h: DOOR.sill - (k * (DOOR.sill + LIFT)) / 4 }));
export const GARDEN = [[[-19.6, 23.9], [-6.75, 23.9]], [[4.35, 23.9], [16.6, 23.9]]] as const;

export const BEDS: readonly { a: number; b: number; back: number }[] = [{ a: -19.4, b: -6.9, back: VS + 0.3 }, { a: 4.45, b: 12.95, back: VP + 0.3 }, { a: 12.95, b: 16.45, back: VE + 0.4 }];
export interface Piece { outline: readonly UV[]; top: number }
const T = TOWER, K = SKIN, P = PORCH;
const under = (h: number): number => Math.floor((h + LIFT - 0.03) * 10) / 10;
const y = (h: number): number => Math.round((h + LIFT) * 10) / 10;
const inFlight = (t: Tread, back: number): UV[] => { const us = t.outline.map((p) => p[0]), vs = t.outline.map((p) => p[1]); return rect(Math.min(...us) + 0.07, Math.min(...vs) - back, Math.max(...us) - 0.07, Math.max(...vs) - 0.07); };
export const PIECES: readonly Piece[] = [
  { outline: rect(T.w + K, T.n + K, T.e - K, T.s - K), top: y(23.2) },
  { outline: ring(APSE.c, APSE.r - K, APSE_EDGES), top: y(15) },
  { outline: [[W + K, N + K], [E - K, N + K], [E - K, VE - K], [12.1, VE - K], [12.1, VB - K], [-5.26, VB - K], [-5.26, VR - K], [PAV.e - K * 0.41, VR - K], [PAV.u1 - K * 0.41, VS - K], [PAV.u0 + K * 0.41, VS - K], [W + K, PAV.back - K * 0.41]], top: y(15.6) },
  { outline: ring(BOW.c, BOW.r - K, BOW_EDGES), top: y(13.1) },
  { outline: rect(P.w + K, VB - 0.6, P.c - P.room, VP - K), top: y(7.4) },
  { outline: [[P.c + P.room, VB - 0.6], [P.e - K, VB - 0.6], ...ring([11.95, 17.35], 0.89, [0, 30, 60, 90]), [P.c + P.room, VP - K]], top: y(7.4) },
  { outline: rect(P.c - P.room + 0.12, P.back, P.c + P.room - 0.12, STEPS.top - 0.07), top: under(P.floor) },
  ...FRONT_TREADS.map((t): Piece => ({ outline: inFlight(t, 0.3), top: under(t.h) })),
  { outline: [...ring(LOGGIA.c, FAN.r - 0.07, Array.from({ length: 15 }, (_, i) => -FAN.half + 1 + ((2 * FAN.half - 2) * i) / 14)), [E - 0.1, 4.6], [E - 0.1, -1.8]], top: under(LOGGIA.floor) },
  ...EAST_TREADS.map((t, i): Piece => ({ outline: sector(LOGGIA.c, FAN.r + i * FAN.go - 0.45, FAN.r + (i + 1) * FAN.go - 0.13, -FAN.half + 0.8, FAN.half - 0.8, 14), top: under(t.h) })),
  { outline: rect(-DOOR.out + 0.07, DOOR.p0 + 0.07, W + 0.1, DOOR.p1 - 0.07), top: under(DOOR.sill) },
  ...WEST_TREADS.filter((t) => under(t.h) > 0.05).map((t): Piece => { const us = t.outline.map((p) => p[0]); return { outline: rect(Math.min(...us) + 0.07, DOOR.p0 + 0.07, -DOOR.out + 0.3, DOOR.p1 - 0.07), top: under(t.h) }; }),
  ...GARDEN.map(([a, b]): Piece => ({ outline: rect(a[0], a[1] - 0.17, b[0], b[1] + 0.17), top: 0.4 })),
  ...BEDS.map((q): Piece => ({ outline: rect(q.a, q.back + 0.12, q.b, GARDEN[0][0][1] - 0.2), top: 0.1 })),
];
