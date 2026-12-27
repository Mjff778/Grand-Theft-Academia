import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16, [-223.3, 337.05]);
const SOUTH = 0.2;
export const ab = (a: number, b: number): LocalXZ => GRID.at(a, b + SOUTH);
export const wall = (l: AB, r: AB, inside: AB = [0, 0]): Face => GRID.wall([l[0], l[1] + SOUTH], [r[0], r[1] + SOUTH], [inside[0], inside[1] + SOUTH]);

export const H = 15.75, L = 15.02;
export const LEDGE = 4.15, FOOT = 4.33, BRICK_TOP = 18.9, DECK = 19.2, EDGE = 19.4;
export const EAVES = 0.45;
export const GROOVE = 0.2;

export const PORCH = { a0: 4, a1: 8.5, back: -13.15, head: 3.7 } as const, LOBBY = -15.25;
export const STAIR = { a0: 4.0, a1: 7.4, edge: -15.15, top: 0.98, risers: 6, run: 0.33 } as const;
export const STRIP = { b: -16.95, top: 0.15 } as const;
export const RAMP = { b0: -17.35, b1: -15.8, a0: 8.75, a1: 19.8, top: 0.98 } as const;
export const rampAt = (a: number): number => (RAMP.top * Math.min(1, Math.max(0, (RAMP.a1 - a) / (RAMP.a1 - RAMP.a0))));

export const DOCK = { a0: -1.95, a1: 3.4, back: 14.3, out: 16.5, top: 0.51 } as const;
export const BOX = { a0: 3.4, a1: 8.3, out: 17.9, top: 4.2 } as const;
export const DECK_S = { a0: -4.85, a1: 4.85, out: 18.25, y: 4.15, top: 4.6 } as const;

export interface Piece { outline: readonly AB[]; top: number;  at?: AB; under?: number }
const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
const g = L - GROOVE, i = 0.05;
export const CORE: readonly AB[] = [
  [-g, -L], [-PORCH.a1, -L], [-PORCH.a1, PORCH.back], [-PORCH.a0, PORCH.back], [-PORCH.a0, -L], [PORCH.a0, -L], [PORCH.a0, PORCH.back], [PORCH.a1, PORCH.back], [PORCH.a1, -L], [g, -L],
  [g, -g], [L, -g], [L, g], [g, g], [g, L],
  [DOCK.a1, L], [DOCK.a1, DOCK.back], [DOCK.a0, DOCK.back], [DOCK.a0, L], [-g, L], [-g, g], [-L, g], [-L, -g], [-g, -g],
];
const strip = (turn: (u: number, v: number) => AB, inner: readonly AB[]): AB[] => [turn(-L, H), turn(L, H), turn(L, L), turn(L - 0.4, L), turn(L - 0.4, L - i), ...inner.map(([u, v]) => turn(u, v)), turn(-L + 0.4, L - i), turn(-L + 0.4, L), turn(-L, L)];
const bump = (u0: number, u1: number, v: number): AB[] => [[u1 + i, L - i], [u1 + i, v - i], [u0 - i, v - i], [u0 - i, L - i]];
const hang = { top: BRICK_TOP, under: FOOT - 0.03 } as const;
export const PIECES: readonly Piece[] = [
  { outline: CORE, top: BRICK_TOP },
  { outline: strip((u, v) => [u, -v], [...bump(PORCH.a0, PORCH.a1, -PORCH.back), ...bump(-PORCH.a1, -PORCH.a0, -PORCH.back)]), at: [0, -15.4], ...hang },
  { outline: strip((u, v) => [u, v], bump(DOCK.a0, DOCK.a1, DOCK.back)), at: [10, 15.4], ...hang },
  { outline: strip((u, v) => [v, u], []), at: [15.4, 0], ...hang },
  { outline: strip((u, v) => [-v, u], []), at: [-15.4, 0], ...hang },
  { outline: rect(BOX.a0, H - 0.1, BOX.a1, BOX.out), top: BOX.top },
  ...[...Array(9).keys()].map((k): Piece => { const s = (RAMP.a1 - RAMP.a0) / 9, a0 = RAMP.a0 + k * s; return { outline: rect(a0, RAMP.b0 + 0.1, a0 + s, RAMP.b1 - 0.1), top: Math.floor((rampAt(a0 + s) - 0.01) * 10) / 10 }; }).filter((p) => p.top > 0.05),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [Math.round((x + 0.0268) * 1e4) / 1e4, Math.round((z + 0.0238) * 1e4) / 1e4]; };
