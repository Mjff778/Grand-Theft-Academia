import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { LocalXZ } from '../../appearance/profile.ts';

const TURN = (16.5 * Math.PI) / 180, C = Math.cos(TURN), S = Math.sin(TURN), ORIGIN = [126.3, 406.8] as const;

export type Half = 'west' | 'east';
export type AV = readonly [a: number, v: number];
export interface Site { sign: 1 | -1; at(a: number, v: number): LocalXZ; at3(a: number, v: number, y: number): CrystalPoint }

const MIDDLE: Record<Half, LocalXZ> = { west: [33.787, 413.55], east: [178.202, 373.379] };

export function site(half: Half): Site {
  const sign = half === 'west' ? -1 : 1, [mx, mz] = MIDDLE[half];
  const at = (a: number, v: number): LocalXZ => [ORIGIN[0] + C * sign * a + S * v - mx, ORIGIN[1] - S * sign * a + C * v - mz];
  return { sign, at, at3: (a, v, y) => { const [x, z] = at(a, v); return [x, y, z]; } };
}

export const TALL = { a: 4.4, v: 0.25, half: 0.77, top: 7.4 } as const;
const NEAR = 10.24, CORNER = 15.86, BAY = 5.5, BACK = -0.07, FRONT = 5.42;
export const LOW = { half: 0.52, top: 5.45, at: [[NEAR, BACK], [CORNER, BACK], [CORNER, FRONT], [CORNER + BAY, FRONT], [CORNER + 2 * BAY, FRONT]] as readonly AV[] } as const;
export const SPANS: readonly { from: number; to: number; jointed: boolean }[] = [
  { from: 0, to: 1, jointed: false }, { from: 1, to: 2, jointed: false }, { from: 2, to: 3, jointed: true }, { from: 3, to: 4, jointed: true },
];
export const BENCH = { a0: 5.9, a1: 11.1, v0: -4.75, v1: -3.95 } as const;
export const RETURN = { a0: 8.95, a1: 9.85, v0: -9.7, v1: BENCH.v0 } as const;
export const BOLLARD: AV = [3.34, 0.84];

export const BANDS = { across: [[-5, -3.3], [-0.7, 0.88], [4.95, 6.5]], along: [[9.1, 10.75], [14.8, 16.35]] } as const;
export const EDGE: Record<Half, readonly AV[]> = {
  west: [[3.5, -5], [3.5, 1.5], [4.17, 4.82], [4.52, 5.33], [7.17, 8.26], [8.43, 9.26], [10.23, 9.86], [11.5, 10.27], [27.3, 10.22], [27.3, -5]],
  east: [[3.5, -5], [3.5, 2.5], [4.35, 4.92], [4.7, 5.47], [7.38, 8.39], [8.48, 9.2], [10.27, 9.85], [11.35, 10.22], [27.2, 10.2], [27.2, -5]],
};
export const RAMP: Record<Half, { upper: readonly AV[]; lower: readonly (readonly [a: number, v: number, drop: number])[] }> = {
  west: { upper: [[7.18, 8.28], [7.27, 7.37], [6.85, 6.76], [6.5, 6.48], [5.95, 5.68], [5.54, 5.31], [4.62, 5.21]], lower: [[4.5, 5.35, 0], [4.9, 5.95, 0], [5.14, 6.27, 0.15], [5.76, 7.17, 0.15], [6.25, 7.56, 0.15], [7.1, 8.22, 0]] },
  east: { upper: [[7.49, 8.22], [7.4, 7.3], [7.04, 6.9], [6.61, 6.59], [6.17, 5.9], [5.5, 5.41], [4.79, 5.47]], lower: [[4.79, 5.5, 0], [4.99, 5.92, 0], [5.33, 6.46, 0.15], [5.87, 7.3, 0.15], [6.47, 7.73, 0.15], [7.36, 8.35, 0]] },
};
export const PITS: Record<Half, readonly AV[]> = { west: [[26.2, 9.3]], east: [[23.2, 9.4]] };
export const PAVED: readonly (readonly [number, number, number, number])[] = [[3.5, 9.72, -5, -3.95], [3.5, 9.72, -3.95, -0.7], [3.5, 15.3, -0.7, 5.95], [3.5, 27.3, 5.95, 10.4]];
export const SETTS = { v0: 0, v1: 9.75, lane: { west: 2.78, east: 2.22 }, mouth: 6.05, edge: {
  west: [[0, 3.27], [1.53, 3.27], [4.88, 3.95], [6.02, 4.72], [7.31, 5.61], [7.71, 6.12], [8.41, 7.02], [9.43, 8.32], [9.75, 9.27]],
  east: [[0, 3.31], [2.55, 3.31], [4.99, 4.16], [6.01, 4.81], [7.43, 5.72], [7.88, 6.34], [8.53, 7.25], [9.37, 8.38], [9.75, 9.44]],
} } as const;
