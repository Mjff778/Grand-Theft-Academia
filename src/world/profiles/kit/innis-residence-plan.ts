import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.6, [-242.43633, -338.2034]);
const EAST = -19.324, SOUTH = 2.1146, C = Math.cos((15.6 * Math.PI) / 180), S = Math.sin((15.6 * Math.PI) / 180);
export const ab = (a: number, b: number): LocalXZ => { const e = b + EAST, s = a + SOUTH; return [e * C + s * S, s * C - e * S]; };
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(b + EAST, a + SOUTH);

export const STOREY = 2.725, SILL = 3.83, HEAD = 5.32;
export const sill = (n: number): number => SILL + (n - 2) * STOREY;

export const FRONT = { b: 0.4, out: -0.6, void: 1.25, bay: 1.95, squareBay: [5.8, 10.45], block: 14.25, gable: 16.7, house: 21.7, houseEnd: 27.9, recess: 1.0 } as const;
export const TOP = { block: 12.2, recess: 11.45, wing: 20.4, ribs: 17.6, brick: 6.5, cornerBrick: 9.15, stone: 1.4 } as const;
export const GABLE = { low: 12.45, high: 16.35 } as const, HOUSE = { top: 14.55, flat: 24.5, low: 12.3 } as const;
export const COLUMN = { k: 30.0, b: 2.1, top: 11.4 } as const, CORNER = { k: 31.5, b: 4.7, box: 10.7, top: 16.35 } as const;
export const UPPER = 7.2, TOWER = { k: 7.6, b0: 8.1, b1: 14.8, low: 16.5, high: 22.0, ridge: 15.6 } as const, CHAMFER = { k: 11.6, b: 16.7, top: 11.6 } as const;
export const COURT = { strip: 1.35, b: 15.4 } as const;

export const SIDES = {
  n: { d: -1, corner: 15.3, link: 29.25, stack: [21.0, 23.65], stackIn: 28.45, outer: 29.35, lounge: 40.2, loungeIn: 28.3, loungeB: 43.5, turn: 25.9, greyEnd: 45.1, step: 22.0, end: 46.2, blockIn: 11.15, block: 32.3, inner: 13.95 },
  s: { d: 1, corner: 15.9, link: 28.5, stack: [21.9, 24.8], stackIn: 27.75, outer: 28.35, lounge: 41.0, loungeIn: 27.45, loungeB: 44.1, turn: 24.45, greyEnd: 45.7, step: 20.65, end: 46.6, blockIn: 10.1, block: 32.6, inner: 13.45 },
} as const;
export type Half = (typeof SIDES)[keyof typeof SIDES];
export const STRIP = { b: [24.0, 27.0], deep: 0.5 } as const;
export const SIGN = { a: 8.6, b: -5.2 } as const;

export const packFace = (p: AB, q: AB): Face => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m: AB = [(p[0] + q[0]) / 2 - (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 + (3 * (q[0] - p[0])) / l]; return face(cornerOf(p), cornerOf(q), ab(...m)); };
export const freeFace = (p: AB, q: AB): Face => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m: AB = [(p[0] + q[0]) / 2 - (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 + (3 * (q[0] - p[0])) / l]; return face(ab(...p), ab(...q), ab(...m)); };

export interface Piece { outline: readonly AB[]; top: number }
const half = (h: Half): Piece[] => {
  const p = (...pts: readonly AB[]): AB[] => pts.map(([k, b]) => [k * h.d, b]);
  const F = FRONT, [st0, st1] = h.stack, [sb0, sb1] = STRIP.b, inB = h.inner + STRIP.deep;
  return [
    { outline: p([F.block, UPPER], [CORNER.k, UPPER], [CORNER.k, h.corner], [h.link, h.corner], [h.link, st0], [h.stackIn, st0], [h.stackIn, st1], [h.outer, st1], [h.outer, h.lounge], [h.loungeIn, h.lounge], [h.loungeIn, h.loungeB], [h.turn, h.loungeB], [h.turn, h.greyEnd],
      [h.step, h.greyEnd], [h.step, h.end], [h.blockIn, h.end], [h.blockIn, h.block], [h.inner, h.block], [h.inner, sb1], [inB, sb1], [inB, sb0], [h.inner, sb0], [h.inner, TOWER.b1], [F.block, TOWER.b1]), top: TOP.wing },
    { outline: p([TOWER.k, TOWER.b0], [F.block, TOWER.b0], [F.block, TOWER.b1], [TOWER.k, TOWER.b1]), top: TOWER.low },
    { outline: p([F.houseEnd, CORNER.b], [CORNER.k, CORNER.b], [CORNER.k, UPPER], [F.houseEnd, UPPER]), top: CORNER.top },
    { outline: p([F.house, F.b], [HOUSE.flat, F.b], [HOUSE.flat, UPPER], [F.house, UPPER]), top: HOUSE.top },
    { outline: p([F.gable, F.b], [F.houseEnd, F.b], [F.houseEnd, UPPER], [F.gable, UPPER]), top: TOP.block },
    { outline: p([CHAMFER.k, TOWER.b1], [h.inner, TOWER.b1], [h.inner, CHAMFER.b]), top: CHAMFER.top },
    { outline: p([F.block, F.recess], [F.gable, F.recess], [F.gable, UPPER], [F.block, UPPER]), top: TOP.recess },
    { outline: p([F.houseEnd, COLUMN.b], [COLUMN.k, COLUMN.b], [COLUMN.k, CORNER.b], [F.houseEnd, CORNER.b]), top: COLUMN.top },
  ];
};
export const PIECES: readonly Piece[] = ([
  ...half(SIDES.n), ...half(SIDES.s),
  { outline: [[-FRONT.block, FRONT.b], [FRONT.block, FRONT.b], [FRONT.block, TOWER.b0], [TOWER.k, TOWER.b0], [TOWER.k, COURT.b], [COURT.strip, COURT.b], [COURT.strip, 14.45], [-COURT.strip, 14.45], [-COURT.strip, COURT.b], [-TOWER.k, COURT.b], [-TOWER.k, TOWER.b0], [-FRONT.block, TOWER.b0]], top: TOP.block },
  { outline: [[SIGN.a - 1.0, SIGN.b - 0.45], [SIGN.a + 1.0, SIGN.b - 0.45], [SIGN.a + 1.0, SIGN.b + 0.45], [SIGN.a - 1.0, SIGN.b + 0.45]], top: 0.1 },
] as Piece[]).sort((p, q) => q.top - p.top);

export const PORCH = { clear: 5.15, k: FRONT.bay } as const;
export const LIFTED: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [0, 0.8], clear: PORCH.clear, outline: [[-PORCH.k, 0], [PORCH.k, 0], [PORCH.k, FRONT.void], [-PORCH.k, FRONT.void]] },
];
