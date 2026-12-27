import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.6, [-180.93077, -312.95922]);
export const { at: ab, corner } = GRID;
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export interface Box { readonly a0: number; readonly a1: number; readonly b0: number; readonly b1: number }

export const NORTH: Box = { a0: -13.8, a1: -1.85, b0: -58.1, b1: -15.7 }, CROSS: Box = { a0: -1.85, a1: 16.15, b0: -28.2, b1: -15.7 };
export const FRONT: Box = { a0: 1.7, a1: 14, b0: -15.7, b1: 15.2 }, SOUTH: Box = { a0: -17.7, a1: 17.5, b0: 15.2, b1: 27.8 };
export const BLOCK: Box = { a0: 1.55, a1: 15, b0: 31.3, b1: 55.9 }, JOIN: Box = { a0: 3.4, a1: 11.7, b0: 27.8, b1: 31.3 };
export const DOOR = { b: -0.12, half: 2.82, a: 14.35, porch: 2.52, out: 16.3, floor: 0.77 } as const;
export const LINK_END: Box = { a0: -16, a1: -11.8, b0: -6.7, b1: 6 }, LINK: Box = { a0: -11.8, a1: 1.7, b0: -6.1, b1: 5 };
export const ANNEX: Box = { a0: -3.3, a1: 1.7, b0: 10.2, b1: 15.2 }, NECK: Box = { a0: -0.2, a1: 1.7, b0: 8.2, b1: 10.2 };
export const LIFT: Box = { a0: -0.8, a1: 1.86, b0: 4.9, b1: 8.2 }, STAIR: Box = { a0: -9.7, a1: -6.15, b0: -16.3, b1: -13.5 };
export const LOFT: Box = { a0: -10.7, a1: -6.9, b0: -20.7, b1: -16.3 }, PLANT: Box = { a0: 1.5, a1: 6.7, b0: 15.4, b1: 20.9 };
export const SIDE_BOX: Box = { a0: -17.3, a1: -12.5, b0: 27.8, b1: 30 }, PORCH: Box = { a0: -1.85, a1: 0.8, b0: -53.3, b1: -50.1 };
export const BAY: Box = { a0: -5.9, a1: -2.6, b0: -59.2, b1: -58.1 }, SHED: Box = { a0: -7.3, a1: -4.2, b0: 13.2, b1: 15.2 };
export const TOP = { wall: 8.7, eave: 9.14, deck: 13.22, block: 7.5, blockEave: 7.8, blockDeck: 12.1, link: 6.1, annex: 6, join: 4.8, sideBox: 5.8, lift: 14.9, stair: 15.6, loft: 14.2, plant: 15.1, porch: 4.4, northPorch: 3.95, bay: 2.9, shed: 2.1 } as const;

export interface Tread { box: Box; top: number }
export const FRONT_STEPS: readonly Tread[] = [[0.62, 1.6, 17.05], [0.465, 2.05, 17.38], [0.31, 2.5, 17.71], [0.155, 2.95, 18.05]].map(([top, half, a1]) => ({ top: top!, box: { a0: DOOR.out, a1: a1!, b0: DOOR.b - half!, b1: DOOR.b + half! } }));
export const NORTH_STEPS: readonly Tread[] = [[0.62, 1.95], [0.465, 2.27], [0.31, 2.59], [0.155, 2.91]].map(([top, a1]) => ({ top: top!, box: { a0: PORCH.a1, a1: a1!, b0: -52.75, b1: -50.65 } }));
export const GARDEN = { floor: 2.16, a0: -6.7, a1: -4.6, b1: 28.95, mid: 1.163, midB1: 32 } as const;
export const GARDEN_STEPS: readonly Tread[] = (() => {
  const { floor, a0, a1, b1, mid, midB1 } = GARDEN, rise = floor / 13, run = 0.33, out: Tread[] = [{ top: floor, box: { a0, a1, b0: SOUTH.b1, b1 } }];
  for (let i = 1; i <= 5; i++) out.push({ top: floor - i * rise, box: { a0, a1, b0: b1 + (i - 1) * run, b1: b1 + i * run } });
  out.push({ top: mid, box: { a0, a1, b0: b1 + 5 * run, b1: midB1 } });
  for (let i = 1; i <= 6; i++) out.push({ top: mid - i * rise, box: { a0: a1 + (i - 1) * run, a1: a1 + i * run, b0: b1 + 5 * run, b1: midB1 } });
  return out;
})();
export const STOOP: Box = { a0: -17.1, a1: -16, b0: 4.1, b1: 5.9 };

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}
export const east = (x: Box): Side => side([x.a1, x.b1], [x.a1, x.b0]), west = (x: Box): Side => side([x.a0, x.b0], [x.a0, x.b1]);
export const north = (x: Box): Side => side([x.a1, x.b0], [x.a0, x.b0]), south = (x: Box): Side => side([x.a0, x.b1], [x.a1, x.b1]);

export interface Piece { outline: readonly AB[]; top: number }
const whole = ({ a0, a1, b0, b1 }: Box, top: number, grow: Partial<Box> = {}): Piece => ({ top, outline: rect(a0 + (grow.a0 ?? 0), b0 + (grow.b0 ?? 0), a1 + (grow.a1 ?? 0), b1 + (grow.b1 ?? 0)) });
const tread = (away: 'a' | 'b', first: number) => ({ box, top }: Tread): Piece => {
  const d = 0.06;
  return { top: Math.max(0.06, top - 0.05), outline: away === 'a' ? rect(Math.max(first, box.a0 - 0.15), box.b0 + d, box.a1 - d, box.b1 - d) : rect(box.a0 + d, Math.max(first, box.b0 - 0.15), box.a1 - d, box.b1 - d) };
};
export const PIECES: readonly Piece[] = [
  whole(LIFT, TOP.lift), whole(STAIR, TOP.stair), whole(LOFT, TOP.loft), { top: TOP.plant, outline: [[1.5, 17], [3, 15.4], [6.7, 15.4], [6.7, 20.9], [1.5, 20.9]] },
  whole(NORTH, TOP.wall), whole(CROSS, TOP.wall, { a0: -0.6 }), whole(FRONT, TOP.wall, { b0: -0.6, b1: 0.6 }), whole(SOUTH, TOP.wall),
  { top: TOP.wall, outline: rect(FRONT.a1 - 0.6, DOOR.b - DOOR.half, DOOR.a, DOOR.b + DOOR.half) },
  { top: TOP.porch, outline: rect(DOOR.a - 0.4, DOOR.b - DOOR.porch + 0.05, DOOR.out - 0.05, DOOR.b + DOOR.porch - 0.05) },
  whole(BLOCK, TOP.block), whole(JOIN, TOP.join, { b0: -0.4, b1: 0.4 }), whole(LINK_END, TOP.link), whole(LINK, TOP.link, { a0: -0.4, a1: 0.4 }),
  whole(ANNEX, TOP.annex, { a1: 0.4, b1: 0.4 }), whole(NECK, TOP.annex, { a1: 0.4, b0: -0.4, b1: 0.4 }), whole(SIDE_BOX, TOP.sideBox, { b0: -0.4 }),
  whole(PORCH, TOP.northPorch, { a0: -0.4 }), whole(BAY, TOP.bay, { b1: 0.4 }), whole(SHED, TOP.shed, { b1: 0.4 }),
  ...FRONT_STEPS.map(tread('a', DOOR.out + 0.12)), ...NORTH_STEPS.map(tread('a', PORCH.a1 + 0.12)),
  ...GARDEN_STEPS.slice(0, 7).map(tread('b', SOUTH.b1 + 0.12)),
  ...[7, 9, 11].map((i) => { const p = GARDEN_STEPS[i]!, q = GARDEN_STEPS[i + 1]!; return tread('a', -99)({ top: q.top + 0.04, box: { ...p.box, a1: q.box.a1 } }); }),
];
