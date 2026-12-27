import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.5, [19.893, 365.923]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -13.65, E = 18.25, N = -9.9, S = 9.85, LOW_W = -19.35;
export const DECK = 11.85, TOP = 12.4, EAVES = 12.65, RIM = 0.6, LOW = { deck: 4.1, top: 4.4 } as const;
export const RECESS = 0.2, LEDGE = 1.4;

export type Side = 'n' | 'e' | 's' | 'w';
export const BAYS: Record<Side, readonly AB[]> = {
  n: [[16.94, 12.45], [10.99, 5.68], [-1, -6.32], [-7.94, -12.26]],
  s: [[-12.11, -7.83], [-6.37, -1.16], [5.52, 11.14], [12.3, 16.78]],
  e: [[8.12, 3.95], [2.49, -2.42], [-3.88, -8.36]],
  w: [[-8.47, -4.19], [-2.42, 2.17], [4.15, 8.53]],
};
const ENDS: Record<Side, AB> = { n: [E, W], s: [W, E], e: [S, N], w: [N, S] };
export const place = (side: Side, u: number, out = 0): AB => (side === 'n' ? [u, N - out] : side === 's' ? [u, S + out] : side === 'e' ? [E + out, u] : [W - out, u]);
export interface Stretch { F: Face; s(u: number): number; u0: number; u1: number }
const stretch = (side: Side, u0: number, u1: number, out: number): Stretch => {
  const F = wall(place(side, u0, out), place(side, u1, out), [2, 0]);
  return { F, s: (u) => (Math.abs(u - u0) * F.length) / Math.abs(u1 - u0), u0, u1 };
};
export const front = (side: Side): Stretch => stretch(side, ...(ENDS[side] as [number, number]), 0);
export const bay = (side: Side, i: number): Stretch => stretch(side, ...(BAYS[side][i] as [number, number]), -RECESS);
export const footing = (side: Side, i: number): Stretch => stretch(side, ...(BAYS[side][i] as [number, number]), 0);
export const piers = (side: Side): [number, number][] => {
  const cuts = [ENDS[side][0], ...BAYS[side].flat(), ENDS[side][1]];
  return Array.from({ length: cuts.length / 2 }, (_, i) => [cuts[2 * i]!, cuts[2 * i + 1]!]);
};

export const FEET: readonly (readonly [Side, number])[] = [['n', 0], ['n', 1], ['n', 2], ['n', 3], ['s', 0], ['s', 1], ['s', 2], ['s', 3], ['e', 0], ['e', 1]];

export const PORCH = { out: 1.65, front: [-5.2, -7.4], foot: [-4.2, -8.4], top: 8.3 } as const;
export const PORCH_RING: readonly AB[] = [[E, PORCH.foot[0]], [E + PORCH.out, PORCH.front[0]], [E + PORCH.out, PORCH.front[1]], [E, PORCH.foot[1]]];
export const STEPS = { b: -6.3, tops: [0.48, 0.32, 0.16], ends: [0.42, 0.76, 1.1], half: [1.25, 1.42, 1.6] } as const;
export const LANDING = { a0: 1.1, a1: 3.9, out: 1.2, top: 0.2 } as const, WEST_STEP = { b0: 4.0, b1: 5.5, out: 0.95, top: 0.24 } as const;
export const BRIDGE = { b0: 0.5, b1: 3.6 } as const;

const strip = (side: Side, from: number, to: number, deep: number): AB[] => [
  place(side, to, -deep), place(side, from, -deep), place(side, from),
  ...BAYS[side].flatMap(([u0, u1]) => [place(side, u0), place(side, u0, -RECESS), place(side, u1, -RECESS), place(side, u1)]), place(side, to),
];
export interface Piece { outline: readonly AB[]; top: number }
const under = (h: number): number => Math.floor((h - 0.03) * 10) / 10;
export const PIECES: readonly Piece[] = [
  { outline: strip('n', E, W, RIM), top: TOP }, { outline: strip('s', W, E, RIM), top: TOP },
  { outline: strip('e', S - 0.3, N + 0.3, RIM), top: TOP }, { outline: strip('w', N + 0.3, S - 0.3, RIM), top: TOP },
  { outline: rect(W + 0.3, N + 0.35, E - 0.35, S - 0.35), top: DECK },
  { outline: [[E - 0.3, PORCH.foot[0]], ...PORCH_RING, [E - 0.3, PORCH.foot[1]]], top: PORCH.top },
  ...FEET.map(([side, i]): Piece => { const [u0, u1] = BAYS[side][i]!; return { outline: [place(side, u0, -RECESS - 0.15), place(side, u0), place(side, u1), place(side, u1, -RECESS - 0.15)], top: LEDGE }; }),
  { outline: rect(LOW_W, N, LOW_W + 0.3, S), top: LOW.top }, { outline: rect(LOW_W + 0.1, N, W + 0.3, N + 0.3), top: LOW.top }, { outline: rect(LOW_W + 0.1, S - 0.3, W + 0.3, S), top: LOW.top },
  { outline: rect(LOW_W + 0.1, N + 0.1, W + 0.3, S - 0.1), top: LOW.deck },
  ...STEPS.tops.map((top, i): Piece => ({ outline: rect(E + PORCH.out + (i ? STEPS.ends[i - 1]! - 0.12 : -0.2), STEPS.b - STEPS.half[i]! + 0.12, E + PORCH.out + STEPS.ends[i]! - 0.12, STEPS.b + STEPS.half[i]! - 0.12), top: under(top) })),
  { outline: rect(LANDING.a0 + 0.1, N - LANDING.out + 0.1, LANDING.a1 - 0.1, N + 0.1), top: under(LANDING.top) },
  { outline: rect(LOW_W - WEST_STEP.out + 0.1, WEST_STEP.b0 + 0.1, LOW_W + 0.1, WEST_STEP.b1 - 0.1), top: under(WEST_STEP.top) },
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
