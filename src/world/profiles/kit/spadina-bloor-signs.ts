import type { RoofPart } from '../../appearance/profile.ts';
import { letters, painted, stroke } from './baldwin-north-pieces.ts';
import { numerals } from './shop-walls.ts';
import type { Face } from './stonework.ts';

const EIGHT = [[0.3, 0.54, 0.06, 0.78], [0.06, 0.78, 0.3, 1], [0.3, 1, 0.54, 0.78], [0.54, 0.78, 0.3, 0.54], [0.3, 0.54, 0.02, 0.27], [0.02, 0.27, 0.3, 0], [0.3, 0, 0.58, 0.27], [0.58, 0.27, 0.3, 0.54]] as const;
export const number = (F: Face, s: number, y: number, size: number, text: string, colour: string, out: number): RoofPart[] => [...text].flatMap((c, i) => {
  const u = s + i * 0.85 * size, w = size * 0.17;
  if (c === '8') return painted(F, EIGHT.map(([u0, v0, u1, v1]) => stroke([u + u0 * size, y + v0 * size, u + u1 * size, y + v1 * size, w, w])), colour, out);
  return c === '0' || c === '4' ? letters(F, u + 0.32 * size, y, size, c, colour, out, size * 0.65) : numerals(F, u, y, size, c, colour, out);
});
