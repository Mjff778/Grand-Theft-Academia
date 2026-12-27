/**
 * What the lamps for people show: the hand, the walking person and the digits of the countdown, as a picture of distances
 * (128 on the outline, more inside), so that their edges stay smooth at any size. Drawn from round-ended strokes here
 * rather than kept as an image file. Plain TypeScript, no three.js.
 */

/** A stroke from (x0, y0) to (x1, y1), so thick to each side; a cell runs from 0 to 1, y up. */
type Stroke = readonly [x0: number, y0: number, x1: number, y1: number, thick: number];

/** The palm toward one, the thumb out to the side. */
const HAND: readonly Stroke[] = [
  [0.44, 0.3, 0.6, 0.3, 0.13], [0.43, 0.4, 0.61, 0.4, 0.12],
  [0.36, 0.44, 0.34, 0.76, 0.042], [0.47, 0.48, 0.465, 0.87, 0.044], [0.58, 0.48, 0.585, 0.85, 0.044], [0.69, 0.42, 0.7, 0.74, 0.04],
  [0.38, 0.27, 0.2, 0.47, 0.046],
];
/** Walking to the left. */
const WALKER: readonly Stroke[] = [
  [0.53, 0.87, 0.53, 0.87, 0.075],
  [0.52, 0.7, 0.55, 0.47, 0.075],
  // The legs, the front one bent.
  [0.53, 0.45, 0.4, 0.3, 0.05], [0.4, 0.3, 0.33, 0.1, 0.044], [0.33, 0.1, 0.27, 0.11, 0.034],
  [0.57, 0.45, 0.64, 0.27, 0.05], [0.64, 0.27, 0.77, 0.13, 0.044], [0.77, 0.13, 0.74, 0.08, 0.034],
  // The arms.
  [0.49, 0.71, 0.36, 0.59, 0.036], [0.36, 0.59, 0.27, 0.5, 0.032], [0.57, 0.71, 0.67, 0.58, 0.036], [0.67, 0.58, 0.72, 0.46, 0.032],
];

/** The seven bars of a digit, from the top clockwise and the middle one last. */
const BARS: readonly Stroke[] = [
  [0.32, 0.9, 0.68, 0.9, 0.068], [0.74, 0.84, 0.74, 0.56, 0.068], [0.74, 0.44, 0.74, 0.16, 0.068], [0.32, 0.1, 0.68, 0.1, 0.068],
  [0.26, 0.44, 0.26, 0.16, 0.068], [0.26, 0.84, 0.26, 0.56, 0.068], [0.32, 0.5, 0.68, 0.5, 0.068],
];
const LIT = ['012345', '12', '01643', '01236', '5612', '05623', '056432', '012', '0123456', '012356'];
const digit = (n: number): readonly Stroke[] => [...LIT[n]!].map((k) => BARS[Number(k)]!);

/** The cells in order: the hand, the walker, then 0 to 9. */
export const SYMBOL = { hand: 0, walker: 1, digit: 2 } as const;
const CELLS: readonly (readonly Stroke[])[] = [HAND, WALKER, ...Array.from({ length: 10 }, (_, n) => digit(n))];
/** The picture: so many cells across and up, each so many pixels a side; and how far from an outline (share of a cell) the distance runs to 0 or 255. */
export const SYMBOL_GRID = { across: 4, up: 3, cell: 64, spread: 0.08 } as const;

/** How far inside the strokes' outline the point lies (share of a cell), negative outside. */
export function insideOf(cell: number, x: number, y: number): number {
  let most = -Infinity;
  for (const [x0, y0, x1, y1, thick] of CELLS[cell]!) {
    const ex = x1 - x0, ey = y1 - y0, len2 = ex * ex + ey * ey;
    const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - x0) * ex + (y - y0) * ey) / len2)) : 0;
    most = Math.max(most, thick - Math.hypot(x - x0 - ex * t, y - y0 - ey * t));
  }
  return most;
}

/** The picture, one byte a pixel, rows from the bottom up. */
export function symbolPicture(): { data: Uint8Array; width: number; height: number } {
  const { across, up, cell, spread } = SYMBOL_GRID, width = across * cell, height = up * cell, data = new Uint8Array(width * height);
  CELLS.forEach((_, k) => {
    const x0 = (k % across) * cell, y0 = Math.floor(k / across) * cell;
    for (let j = 0; j < cell; j++) {
      for (let i = 0; i < cell; i++) {
        const d = insideOf(k, (i + 0.5) / cell, (j + 0.5) / cell) / spread;
        data[(y0 + j) * width + x0 + i] = Math.round(Math.min(1, Math.max(0, 0.5 + d / 2)) * 255);
      }
    }
  });
  return { data, width, height };
}
