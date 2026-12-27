import type { RoofPart } from '../../appearance/profile.ts';
import type { Kit } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';

export const LAWN = '#5f6a3c', EARTH = '#5b5140', WALK = '#96928a';
export const yards = (K: Kit, house: House, colours: readonly (string | false)[]): RoofPart[] => house.pieces.filter((p) => p.top === 0.1).flatMap((p, i) => {
  const c = colours[i], as = p.outline.map(([a]) => a), bs = p.outline.map(([, b]) => b);
  return c ? [K.paving(Math.min(...as), Math.min(...bs), Math.max(...as), Math.max(...bs), c, 0.108 + i * 0.002)] : [];
});
