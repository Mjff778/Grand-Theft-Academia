import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const MIDDLE = 2.6;
const GRID = packGrid(15.8, [395.4, -505.3]);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + MIDDLE, b);
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a + MIDDLE, b);
export const wall = (l: AB, r: AB, i: AB): Face => GRID.wall([l[0] + MIDDLE, l[1]], [r[0] + MIDDLE, r[1]], [i[0] + MIDDLE, i[1]]);
export const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const HALF = 8.75, NORTH = -18.4, SOUTH = 35, BAY = 0.4;
export const BAYS: readonly (readonly [b0: number, b1: number, middle: number])[] = [[-7.8, -2, -4.9], [8.95, 14.95, 12], [25.8, 31.9, 28.85]];
export const NARROW = { north: [-14.7, -12, -9.3], long: [-0.45, 2.2, 4.8, 7.47, 16.5, 19.1, 21.7, 24.3] } as const;
export const N = -25.9, WEST = -21, BACK = -10.4, NSH = { w: 4.3, out: 0.35, gap: 1.05 }, SBAY = { a0: -16.9, a1: -12.9, out: 0.4 } as const;
export const SSH = { w: 4.47, out: 0.4, gap: 1.25 } as const;
export const TOP = { w: 7.7, n: -17.2, n2: -18.3, nw: 4.9, s: 33.75, s2: 34.05, sw: 2.77 } as const;
export const CROWN = { w: 6.5, n: -15.2, mid: -5.1, s: 3 } as const, TOWER = { w: 3.8, n: -16.4, s: -10.4 } as const;
export const ROOFS = { block: 11.4, slab: 16.9, shoulder: 11.9, top: 21.9, crown: 25.3, tower: 26.75 } as const;
export const COPING = { block: 12.15, slab: 17.46, shoulder: 12.3, top: 22.65, crown: 25.8, tower: 27.2 } as const;

const side = (a: number, from: number, to: number, s: 1 | -1): AB[] => [[s * a, from], ...BAYS.flatMap(([p, q]): AB[] => [[s * a, p], [s * (a + BAY), p], [s * (a + BAY), q], [s * a, q]]), [s * a, to]];
export const WESTLINE: readonly AB[] = [
  [-NSH.gap, N - NSH.out], [-NSH.w, N - NSH.out], [-NSH.w, N], [WEST, N], [WEST, BACK], [SBAY.a0, BACK], [SBAY.a0, BACK + SBAY.out], [SBAY.a1, BACK + SBAY.out], [SBAY.a1, BACK],
  ...side(HALF, BACK, SOUTH, -1), [-SSH.w, SOUTH], [-SSH.w, SOUTH + SSH.out], [-SSH.gap, SOUTH + SSH.out],
];
export const EASTLINE: readonly AB[] = [
  [SSH.gap, SOUTH + SSH.out], [SSH.w, SOUTH + SSH.out], [SSH.w, SOUTH], ...side(HALF, N, SOUTH, 1).reverse(), [NSH.w, N], [NSH.w, N - NSH.out], [NSH.gap, N - NSH.out],
];
export const SLABRING: readonly AB[] = [...side(HALF, NORTH, SOUTH, -1), ...side(HALF, NORTH, SOUTH, 1).reverse()];
export const TOPRING: readonly AB[] = [[TOP.nw, TOP.n], [TOP.nw, TOP.n2], [-TOP.nw, TOP.n2], [-TOP.nw, TOP.n], ...side(TOP.w, TOP.n, TOP.s, -1), [-TOP.sw, TOP.s], [-TOP.sw, TOP.s2], [TOP.sw, TOP.s2], [TOP.sw, TOP.s], ...side(TOP.w, TOP.n, TOP.s, 1).reverse()];
export const CROWNRING: readonly AB[] = [[CROWN.w, CROWN.n], [-CROWN.w, CROWN.n], [-CROWN.w, CROWN.s], [CROWN.w, CROWN.s]];
export const TOWERRING: readonly AB[] = [[TOWER.w, TOWER.n], [-TOWER.w, TOWER.n], [-TOWER.w, TOWER.s], [TOWER.w, TOWER.s]];
export const BLOCKRING: readonly AB[] = [[HALF, N], [NSH.w, N], [NSH.w, N - NSH.out], [NSH.gap, N - NSH.out], [NSH.gap, N], [-NSH.gap, N], [-NSH.gap, N - NSH.out], [-NSH.w, N - NSH.out], [-NSH.w, N], [WEST, N], [WEST, BACK], [SBAY.a0, BACK], [SBAY.a0, BACK + SBAY.out], [SBAY.a1, BACK + SBAY.out], [SBAY.a1, BACK], [-HALF, BACK]];

export const WAYS = { s: rect(-2.15, SOUTH + 0.3, 2.15, 44.2), n: rect(-2.35, -36.2, 2.35, N - 0.3) } as const;
export interface Hedge { a0: number; b0: number; a1: number; b1: number; top: number }
export const HEDGES: readonly Hedge[] = [
  ...[-1, 1].flatMap((s): Hedge[] => [box(s * 3.35, 37.1, s * 4.9, 44, 1.05), box(s * 3.35, 35.9, s * 8.7, 37.1, 1.05)]),
  ...[-1, 1].flatMap((s): Hedge[] => [box(s * 3.35, -34.6, s * 4.5, -28.1, 0.95)]), box(4.7, -27.9, 8.6, -26.9, 0.8), box(-20.4, -27.9, -4.7, -26.9, 0.75),
  box(-10.9, -8.6, -9.9, 0.6, 0.6), box(-10.9, 7.4, -9.9, 17.4, 0.6), box(-10.9, 24, -9.9, 31, 0.6), box(-20.2, -9.5, -11.4, -8.5, 0.6),
];
function box(a: number, b0: number, c: number, b1: number, top: number): Hedge { return { a0: Math.min(a, c), b0, a1: Math.max(a, c), b1, top }; }
export const BOARD = { a: -6.6, b: -30.6 } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: TOWERRING, top: ROOFS.tower },
  { outline: rect(-CROWN.w, CROWN.n, CROWN.w, CROWN.mid), top: ROOFS.crown },
  { outline: [[-CROWN.w, CROWN.mid], [-CROWN.w + 0.35, CROWN.mid], [-CROWN.w + 0.35, CROWN.s - 0.35], [CROWN.w - 0.35, CROWN.s - 0.35], [CROWN.w - 0.35, CROWN.mid], [CROWN.w, CROWN.mid], [CROWN.w, CROWN.s], [-CROWN.w, CROWN.s]], top: COPING.crown },
  { outline: TOPRING, top: ROOFS.top },
  { outline: SLABRING, top: ROOFS.slab },
  { outline: [[HALF, NORTH + 0.1], [HALF, N], [NSH.w, N], [NSH.w, N - NSH.out], [NSH.gap, N - NSH.out], [NSH.gap, N], [-NSH.gap, N], [-NSH.gap, N - NSH.out], [-NSH.w, N - NSH.out], [-NSH.w, N], [WEST, N], [WEST, BACK], [SBAY.a0, BACK], [SBAY.a0, BACK + SBAY.out], [SBAY.a1, BACK + SBAY.out], [SBAY.a1, BACK], [-HALF + 0.1, BACK], [-HALF + 0.1, NORTH + 0.1]], top: ROOFS.block },
  ...[-1, 1].map((s): Piece => ({ outline: rect(Math.min(s * SSH.gap, s * SSH.w), SOUTH - 0.1, Math.max(s * SSH.gap, s * SSH.w), SOUTH + SSH.out), top: ROOFS.shoulder })),
  ...HEDGES.map(({ a0, b0, a1, b1, top }): Piece => ({ outline: rect(a0 + 0.25, b0 + 0.25, a1 - 0.25, b1 - 0.25), top: top - 0.3 })),
  { outline: rect(BOARD.a - 0.6, BOARD.b - 0.45, BOARD.a + 0.6, BOARD.b + 0.45), top: 0.1 },
];
