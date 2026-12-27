import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const CENTROID: LocalXZ = [80.774, -532.905], GRID = packGrid(16.75, CENTROID);
const DU = 0.024, DV = 0.012;
const C = Math.cos((16.75 * Math.PI) / 180), S = Math.sin((16.75 * Math.PI) / 180);
export const uv = (u: number, v: number): LocalXZ => GRID.at(u + DU, v + DV);
export const corner = (u: number, v: number): LocalXZ => GRID.corner(u + DU, v + DV);
export const pt = (u: number, v: number, h: number): CrystalPoint => [(u + DU) * C + (v + DV) * S, h, (v + DV) * C - (u + DU) * S];
export const rect = (u0: number, u1: number, v0: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const ngon = (u: number, v: number, r: number, n: number, turn = 0): UV[] =>
  Array.from({ length: n }, (_, i): UV => [u + r * Math.cos(turn + (2 * Math.PI * i) / n), v + r * Math.sin(turn + (2 * Math.PI * i) / n)]);
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export type Way = 'n' | 'e' | 's' | 'w';
export interface Wall { F: Face; length: number; at: LocalXZ; inside: LocalXZ }
export function wall(way: Way, line: number, c: number, length: number, depth = 0.5): Wall {
  const out = way === 'n' || way === 'w' ? -1 : 1, across = way === 'n' || way === 's', right = way === 's' || way === 'w' ? 1 : -1;
  const p = (s: number, t: number): UV => (across ? [c + right * s, line + out * t] : [line + out * t, c + right * s]);
  const at = (s: number, t: number): LocalXZ => { const q = pt(...p(s, t), 0); return [q[0], q[2]]; };
  return { F: face(at(0, 0), at(10, 0), at(0, -5)), length, at: at(0, 0), inside: at(0, -depth) };
}
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
export const box = (outline: readonly UV[], y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: outline.map(([u, v]) => uv(u, v)), y: y0, height: +(y1 - y0).toFixed(3), colour });

export const EAST = { west: 27.7, front: 47.4, pavilion: 47.6, north: -69.6, south: 71.3, arm: 53.2, bay: 7.48, top: 17.4, end: 19, ridge: 21.8, axis: 37.5 } as const;
export const TOWER = { west: 28, shoulder: 45.4, front: 50.6, north: -9, south: 10.6, mid: 0.8, half: 5.1, low: 22.9, high: 23.9, body: 24.4, room: { u: 37.8, v: 1.6, r: 6.4, top: 27.9, apex: 31 } } as const;
export const ARMS = [{ from: EAST.north + 7.4, to: TOWER.north, end: EAST.north }, { from: TOWER.south, to: EAST.south - 7.5, end: EAST.south }] as const;
export const STEPS = { landing: 1.5, edge: 55.2, n: 10, tread: 0.38, north: -8.6, south: 10.2 } as const;
export const WEST = { front: -50.4, bay: -52.7, north: -48.2, south: 55.5, east: -18, top: 22.3, bays: [-31.6, 0.9, 33.27], half: 3.5, face: 2.05 } as const;
export const SW = { west: -56.4, east: -29.4, south: 71.6, top: 20 } as const;
export const bayOutline = (v: number): UV[] => [[WEST.front + 0.4, v - WEST.half - 0.26], [WEST.bay, v - WEST.face], [WEST.bay, v + WEST.face], [WEST.front + 0.4, v + WEST.half + 0.26]];
export const CENTRE = { north: -8.6, south: 9, top: 21.6 } as const;
export const CURATORIAL = { west: -17.6, east: 22.4, north: 20.5, south: 72, top: 26.1, upper: { west: -16.6, east: 14.4, north: 27, south: 60.4, top: 30.2 } } as const;
export const DOME = { u: 17.4, v: 92, r: 14, top: 24, foot: 10.2 } as const;
export const PLANETARIUM = { box: [[3.4, 78.2], [17.4, 76.8], [31.4, 78.2], [33, 92], [31.4, 105.8], [17.4, 107.2], [3.4, 105.8], [1.8, 92]] as UV[], low: 3, top: 9, room: 11, terrace: 0.6 } as const;
export const TERRACE: UV[] = PLANETARIUM.box.map(([u, v]) => [DOME.u + (u - DOME.u) * 1.05, DOME.v + (v - DOME.v) * 1.05]);

export const K = {
  A: { tip: [18.66, -85.64, 29.3], back: [12.7, -40.1, 38], low: [35.9, -77.5, 7.1], heel: [34.4, -74.63, 2.84], foot: [30, -71.42, -0.6], shoulder: [33.7, -70.5, 10.1], south: [27.2, -45.9, 19.1], west: [-2.5, -33, 25.4], valley: [3.57, -72.07, 18.85], fold: [16.8, -67.83, -0.6], door: [7.28, -62.94, -0.6] },
  B: { tip: [0.95, -77.83, 24.36], east: [7.53, -64.4, 25.4], back: [-1.24, -55.62, 22.24], west: [-22.09, -61.58, 16.54], foot: [2.57, -72.42, -0.6], heel: [2.1, -68.42, -0.6], knee: [-3, -67.7, 4.9], hip: [-7.5, -65.8, 6.7], low: [-15.8, -62.5, 10] },
  C: { top: [-25.21, -56.17, 33.46], west: [-47.4, -68.14, 11.57], foot: [-36.6, -70.4, -0.6], inner: [-6.4, -64.7, -0.6], back: [-1.24, -55.62, 22.24], south: [-7.8, -23, 30.2], east: [4.6, -25.6, 24], eastLow: [4.6, -35.9, 22.4], under: [-37.8, -47.9, 8.4], heel: [-30, -48, -0.6], join: [-20.5, -39.8, 26.4] },
  D: { south: [-45.6, 12.1, 37], tip: [-56.3, 9.3, 21.3], chin: [-52.9, -0.7, 17.6], east: [-12.6, 3, 31.2], eastLow: [-6.4, -21.9, 26.7], north: [-20.5, -39.8, 25.8], low: [-24.7, -40.2, 20.8], beard: [-50.4, 11.2, 16.5] },
  E: { south: [23.7, -9.3, 34.2], east: [27.1, -36.2, 27.5], north: [20.1, -42.6, 27.1], west: [4.9, -36.3, 30.8] },
} as const satisfies Record<string, Record<string, readonly [number, number, number]>>;

export const FEET: UV[] = [[-35.6, -68.6], [-7, -63.1], [1.8, -67.7], [2.5, -71.5], [6.8, -62.6], [7.7, -62.2], [16.9, -67.1], [29.2, -70.5], [29.2, -69.4], [27.5, -69.4], [27.5, -48.2], [-29.6, -48.2]];
export const PLAZA = { u0: -38.6, u1: 46.4, v0: -80.8, v1: -66, y: 0.15 } as const;
export const BENCHES: readonly (readonly [UV, UV])[] = [[[44.2, -72.3], [40.4, -75.2]], [[40, -76.2], [37.6, -79.3]], [[33.8, -78.3], [28.4, -79.9]], [[6.6, -77.2], [-1.6, -76.8]], [[10.4, -75.6], [9, -79.9]], [[-24.8, -79.8], [-28.3, -77.8]], [[-31.2, -79.6], [-36.8, -78.4]]];
export const LIONS: readonly UV[] = [[53.6, -23.4], [53.6, 26.6]];
export const HEDGES: readonly UV[][] = [rect(50.4, 53.8, -21, -10.8), rect(50.4, 53.8, 12.4, 24)];
export const benchOutline = ([[u0, v0], [u1, v1]]: readonly [UV, UV], half = 0.34): UV[] => { const l = Math.hypot(u1 - u0, v1 - v0), nu = (-(v1 - v0) / l) * half, nv = ((u1 - u0) / l) * half; return [[u0 - nu, v0 - nv], [u1 - nu, v1 - nv], [u1 + nu, v1 + nv], [u0 + nu, v0 + nv]]; };
export const treads = (): { u0: number; u1: number; y: number }[] => range(STEPS.n).map((i) => { const k = STEPS.n - 1 - i; return { u0: STEPS.edge + k * STEPS.tread, u1: STEPS.edge + (k + 1) * STEPS.tread, y: i === 0 ? 0.02 : +(0.15 * i).toFixed(2) }; });
