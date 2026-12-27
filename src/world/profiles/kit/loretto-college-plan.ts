import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type ES = readonly [e: number, s: number];
const GRID = packGrid(16, [459.37202, -496.76910]);
export const { at, corner, wall: gridWall } = GRID;
export const at3 = (e: number, y: number, s: number): CrystalPoint => { const p = at(e, s); return [p[0], y, p[1]]; };
export const rect = (e0: number, s0: number, e1: number, s1: number): ES[] => [[e0, s0], [e1, s0], [e1, s1], [e0, s1]];
export const local = (p: ES): LocalXZ => corner(p[0], p[1]);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const SLAB = { w: -33.1, e: 31.5, n: -9, s: 9.95, brick: 18.32, top: 18.85 } as const;
export const UPPER = { w: -29, e: 27.7, n: -5.4, s: 4.2, top: 21.9 } as const;
export const ATTIC = { w: -9.9, e: 8.4, n: -3.3, s: 3.6, top: 23.5 } as const;
export const HOUSE = { w: -14.8, n: 0, s: 3.2, top: 22.9 } as const;
export const TOWER = { e: 34.4, n: -1.1, s: 4.3, top: 23.5 } as const;
export const WING = { w: -0.1, e: 9.8, n: -18.7, s: -14.5, top: 12.4 } as const;
export const LINK = { w: 1.7, e: 8.6, top: 11.5 } as const;
export const SIDE = { w: 0.1, top: 8.3 } as const;

export const MID = -0.82, PITCH = 2.9, WIDE = 1.33, SLOT = 0.58;
export const COLUMNS = range(22).map((k) => MID + (k - 10.5) * PITCH);
export const ROWS = [{ y: 2.06, h: 2.33 }, { y: 5.74, h: 2.37 }, { y: 9.56, h: 1.61 }, { y: 12.61, h: 1.61 }, { y: 15.61, h: 1.63 }] as const;
export const STRING = 1.93, BASEMENT = 0.72;

export const DOOR = { w: MID - 2.12, e: MID + 2.2, back: 8.77, head: 4.35 } as const;
export const PAD = 0.05, RISER = 0.174, LANDING = PAD + 7 * RISER;
export const BY_WALL: readonly ES[] = [[4.27, 11.5], [3.96, 11.42], [3.68, 11.3], [3.41, 11.12], [3.16, 10.9], [2.91, 10.6], [2.65, 10.2]];
export const BY_GARDEN: readonly ES[] = [[3.4, 13.5], [3, 13.22], [2.6, 12.99], [2.35, 12.87], [2.1, 12.76], [1.8, 12.65], [1.5, 12.55]];
export const FRONT_ARC: readonly ES[] = [[1.5, 12.55], [1, 12.44], [0.5, 12.37], [0, 12.35], [-0.5, 12.37], [-1, 12.44], [-1.5, 12.55]];

export const WEST = { n: -3.05, s: -1.05, back: -32.3, head: 3.25, top: 0.6, out: -34.95, landing: -0.95, run: 0.33 } as const;
export const PORCH = { w: 30.6, e: 34.5, front: 10, doors: 6.9, clear: 2.26, top: 2.62 } as const;

export const GARDEN = { n: 17.9, s: 20, beds: [[-32.6, -6.2], [-4.2, 2.65], [4.55, 28]] as readonly (readonly [number, number])[], stairs: [-5.2, 3.6] } as const;
export const STAKES: readonly ES[] = GARDEN.beds.flatMap(([a, b]) => { const n = Math.ceil((b - a) / 4.6); return range(n).map((i): ES => [a + ((i + 0.5) * (b - a)) / n, 18.95]); });
export const SHED = { w: -5.6, e: -2.3, n: -18.4, s: -15.5, eaves: 2.1, top: 2.9 } as const;

export interface Piece { outline: readonly ES[]; top: number;  under?: number; at?: ES }
const square = ([e, s]: ES, h: number): ES[] => rect(e - h, s - h, e + h, s + h);
export function flight(k: number, side: number, in_ = 0.07): ES[] {
  const [wa, wb] = BY_WALL[k]!, [ga, gb] = BY_GARDEN[k]!, len = Math.hypot(wa - ga, wb - gb);
  const nx = (gb - wb) / len, ny = (wa - ga) / len, ux = (ga - wa) / len, uy = (gb - wb) / len;
  const w: ES = [wa - nx * in_ + ux * in_, wb - ny * in_ + uy * in_], g: ES = [ga - nx * in_ - ux * in_, gb - ny * in_ - uy * in_];
  const above = range(7 - k - 1).map((i) => k + 1 + i);
  const ring: ES[] = [w, g, ...above.map((i): ES => [BY_GARDEN[i]![0] - 0.02, BY_GARDEN[i]![1] - in_]), [1, 12.3], [1, 10.4], ...[...above].reverse().map((i): ES => [BY_WALL[i]![0] - 0.06, BY_WALL[i]![1] + in_])];
  return ring.map(([a, b]): ES => [MID + side * a, b]);
}
const { w, e, n, s } = SLAB, D = DOOR;
export const PIECES: readonly Piece[] = [
  { outline: rect(ATTIC.w, ATTIC.n, ATTIC.e, ATTIC.s), top: ATTIC.top },
  { outline: rect(e, TOWER.n, TOWER.e, TOWER.s), top: TOWER.top },
  { outline: rect(HOUSE.w, HOUSE.n, ATTIC.w + 0.1, HOUSE.s), top: HOUSE.top },
  { outline: rect(UPPER.w, UPPER.n, UPPER.e, UPPER.s), top: UPPER.top },
  { outline: [[w, n], [e, n], [e, s], [D.e, s], [D.e, D.back], [D.w, D.back], [D.w, s], [w, s], [w, WEST.s], [WEST.back, WEST.s], [WEST.back, WEST.n], [w, WEST.n]], top: SLAB.brick },
  { outline: rect(D.w, D.back, D.e, s), top: SLAB.brick, under: D.head, at: [MID, (D.back + s) / 2] },
  { outline: rect(w, WEST.n, WEST.back, WEST.s), top: SLAB.brick, under: WEST.head, at: [(w + WEST.back) / 2, -2] },
  { outline: rect(WING.w, WING.n, WING.e, WING.s), top: WING.top },
  { outline: rect(LINK.w, WING.s, LINK.e, n), top: LINK.top },
  { outline: rect(SIDE.w, WING.s, LINK.w, n), top: SIDE.top },
  { outline: rect(e, TOWER.s, TOWER.e, PORCH.doors), top: PORCH.clear },
  { outline: [[D.w + 0.12, D.back + 0.1], [D.e - 0.12, D.back + 0.1], [D.e - 0.12, 10.1], [MID + 2.58, 10.27], ...FRONT_ARC.map(([a, b]): ES => [MID + a * 0.97, b - 0.07]), [MID - 2.58, 10.27], [D.w + 0.12, 10.1]], top: LANDING - 0.05 },
  ...[5, 4, 3, 2, 1, 0].flatMap((k) => [1, -1].map((side): Piece => ({ outline: flight(k, side), top: PAD + (k + 1) * RISER - 0.05 }))),
  { outline: rect(WEST.out + 0.07, WEST.n - 0.3, w - 0.12, WEST.landing - 0.07), top: WEST.top - 0.05 },
  ...[0.45, 0.3, 0.15].map((top, i): Piece => ({ outline: rect(WEST.out + 0.07, -2, w - 0.12, WEST.landing + (i + 1) * WEST.run - 0.07), top: top - 0.05 })),
  { outline: rect(SHED.w + 0.1, SHED.n + 0.1, SHED.e - 0.1, SHED.s - 0.1), top: SHED.eaves - 0.1 },
  ...STAKES.map((p): Piece => ({ outline: square(p, 0.42), top: 0.1 })),
];
