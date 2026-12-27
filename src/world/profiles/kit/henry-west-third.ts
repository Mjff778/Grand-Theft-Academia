import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, range } from './baldwin-north-pieces.ts';
import type { HenryHouse, HenryLook } from './henry-west-bays.ts';

export const THIRD_BRICK = '#806152', THIRD_SEAM = '#725546';
export const THIRD: Omit<HenryLook, 'trim' | 'gutter' | 'frame'> = { brick: THIRD_BRICK, mortar: THIRD_SEAM, relief: '#6d4a3c', tiles: '#5f6062', line: '#4e4f51', sill: '#948d84', base: '#78594b' };
export function thirdBay(h: HenryHouse, o: { stained?: boolean } = {}): RoofPart[] {
  const { X, c } = h, low = [0.9, 2.98, 2.55] as const, high = [4.42, 6.52, 6.08] as const;
  return [
    ...h.walls([[3.55, 3.62], [6.7, 6.76]]), ...h.pane(h.mid, X(c - 0.46), X(c + 0.46), low, o), ...h.pane(h.mid, X(c - 0.46), X(c + 0.46), high), ...[h.near, h.far].flatMap((F) => [...h.slant(F, 0.52, low, o), ...h.slant(F, 0.52, high)]), ...h.pane(h.entry, X(0.45), X(1.3), [4.42, 6.45, 6.0]), ...h.bricks(h.mid, X(c - 0.6), X(c + 0.6), 3.9, 4.18),
  ];
}
export function thirdCrest(h: HenryHouse, trim: string, hole: string, truss: boolean): RoofPart[] {
  const { rake, cut } = h, y0 = 8.92, y1 = 9.34, wide = (y: number): number => (h.h.gable.y - 0.3 - y) / h.m, bar = (y: number, t: number): RoofPart[] => cut([[0, y], [wide(y), y], [wide(y + t), y + t], [0, y + t]], trim, -0.05, 0.02);
  const post = (x: number, a: number, b: number): RoofPart[] => cut([[x - 0.035, a], [x + 0.035, a], [x + 0.035, b], [x - 0.035, b]], trim, -0.05, 0.015);
  return [
    ...(truss ? [...bar(y0, 0.12), ...bar(y1, 0.08), ...bar(9.68, 0.07), ...nearOnly([...[0.02, 0.24, 0.46, 0.68].flatMap((x) => post(x, y0 + 0.1, y1 + 0.02)), ...[0.13, 0.36].flatMap((x) => post(x, y1 + 0.06, 9.7)), ...post(0.03, 9.7, 10.15)])] : bar(9.5, 0.08)),
    ...cut([[0.76, y0 + 0.05], [0.76, 7.45], [1.0, 7.0], [1.12, 7.3], [1.5, rake(1.5) - 0.35], [1.5, rake(1.5) - 0.1], [0.9, rake(0.9) - 0.1]], trim, -0.05, 0.02), ...h.holes([[0.92, 8.3, 0.05], [0.92, 7.95, 0.05], [0.92, 7.6, 0.05], [1.12, 7.95, 0.05], [1.12, 7.6, 0.05]], hole, 0.03), ...nearOnly(range(3).flatMap((i) => { const x = 1.14 + i * 0.17, y = rake(x) - 0.42; return cut([[x - 0.07, y], [x + 0.07, y], [x, y - 0.2]], trim, -0.05, 0.02); })),
    ...cut([[0.52, 7.62], [0.6, 7.62], [0.6, y0], [0.52, y0]], trim, -0.42, -0.3),
  ];
}
