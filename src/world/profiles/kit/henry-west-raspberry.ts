import type { RoofPart } from '../../appearance/profile.ts';
import type { House } from './baldwin-north-plan.ts';
import { nearOnly, range, type P3 } from './baldwin-north-pieces.ts';
import { middleHouse, type MiddleHouse } from './henry-west-middle.ts';
import { MID, type Middle } from './henry-west-south-plan.ts';

export const PAINT = '#8c4159', WHITE = '#c3c1bd', BARE = '#7d5b4c', BARE_SEAM = '#6b4d40';
export const COAT = { colour: '#b1aea6', kind: 'stucco' as const, mortar: '#a19e96' };
export const raspberry = (house: House, h: Middle) => {
  const look = { brick: PAINT, mortar: '#7b384d', kind: 'painted-brick' as const, base: '#77797a', baseLine: '#696b6c', frame: WHITE, sill: WHITE, ring: '#7f3a50', trim: WHITE, tiles: '#6c7066', line: '#5a5e55', gutter: '#b2b1ad', shelf: WHITE, shelfTop: '#a3a29e', bare: [BARE, BARE_SEAM] as const, post: '#c6c5c2', spindle: '#c6c5c2', floor: '#777a82', step: '#73767f', worn: '#868991' };
  return { ...middleHouse(house, h, look), look };
};
export function skirt(h: MiddleHouse): RoofPart[] {
  const { K, X, H, W, steep, attic } = h, G = MID.gable, wide = (y: number): number => (G.y - 0.1 - y) / steep, foot = 7.5;
  return [
    H('#b4b2ae', ...[W + 0.06, W + 0.16].flatMap((b): P3[] => [[0, b, foot + 0.3], [wide(foot + 0.3), b, foot + 0.3], [0, b, G.y - 0.14]])), H('#b4b2ae', [0, W + 0.1, foot + 0.32], [wide(foot + 0.32), W + 0.1, foot + 0.32], [0, W + 0.16, foot + 0.32], [wide(foot + 0.32), W + 0.16, foot + 0.32], [0, W, foot], [G.half - 0.3, W, foot], [0, W + 0.36, foot], [G.half - 0.3, W + 0.36, foot], [0, W, foot + 0.06], [G.half - 0.3, W + 0.36, foot + 0.05], [0, W + 0.36, foot + 0.05]),
    ...nearOnly([...range(11).map((i) => { const y = foot + 0.5 + i * 0.2; return K.on(attic, X(0), X(Math.max(0.05, wide(y + 0.05))), y, y + 0.02, 0.085, '#9d9b97'); }), ...range(8).map((i) => K.on(attic, X(0.05 + i * 0.19), X(0.14 + i * 0.19), 7.2, 7.4, 0.04, '#7b384d'))]),
  ];
}
