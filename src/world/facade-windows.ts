import type { FacadeStyle } from './appearance/palette.ts';

export interface WindowRect { x0: number; y0: number; x1: number; y1: number }

/**
 * The shapes of a window's head, in the order the grid table stores them as a number (facade-grid.ts: flat 0, segment 1,
 * round 2, pointed 3); the shader's HEAD_* constants are numbered from this list.
 */
export const WINDOW_HEADS = ['flat', 'segment', 'round', 'pointed'] as const;
export type WindowHead = (typeof WINDOW_HEADS)[number];

/** Window rectangle inside one facade tile, as fractions of the tile (x across, y up from the bottom); null = no window. From the old painters' pixel rects ÷ 64. */
export const FACADE_WINDOWS: Record<FacadeStyle, WindowRect | null> = {
  blank: null,
  plain: { x0: 16 / 64, y0: 20 / 64, x1: 48 / 64, y1: 50 / 64 },
  brick: { x0: 22 / 64, y0: 18 / 64, x1: 42 / 64, y1: 52 / 64 },
  stone: { x0: 20 / 64, y0: 16 / 64, x1: 44 / 64, y1: 54 / 64 },
  concrete: { x0: 0, y0: 22 / 64, x1: 1, y1: 44 / 64 },
  glass: null,   // the curtain wall stays a texture
};

/** reveal-left / reveal-right are named in tangent space: left is −x, and +x is the edge direction u, which runs right to left seen from outside. */
export type RecessHit = 'wall' | 'glass' | 'reveal-left' | 'reveal-right' | 'reveal-top' | 'sill';

/** How deep the shader-drawn windows sit behind the wall (m). */
export const SHADER_REVEAL_DEPTH = 0.25;

/** Brightness of each surface relative to the textured wall (building-node-material.ts recessShade). Glass is not shaded: it takes DEFAULT_GLASS. */
export const RECESS_SHADES: Record<RecessHit, number> = {
  wall: 1,
  glass: 1,
  'reveal-left': 0.7,
  'reveal-right': 0.7,
  'reveal-top': 0.55,
  sill: 0.9,
};

/**
 * What the eye sees at one point of a facade tile with a window recessed `depth` m behind the wall.
 * p: position in the tile in metres (x across, y up); view: view direction in tangent space (x across, y up, z out of the wall, z > 0),
 * from the wall point toward the eye; tile: bay and floor size (m); head: the shape of the window's top, w its width and
 * y1 its top edge; what falls outside the shape is wall (inside it, the recess is drawn as in a square window):
 *  - flat: the rectangle;
 *  - segment: a segmental arch, rise s = w/6, radius R = (w²/4 + s²) / (2s), centre y1 − R;
 *  - round: a half circle as wide as the window, centre y1 − w/2;
 *  - pointed: an equilateral arch springing at y1 − w·√3/2, two arcs of radius w centred on the opposite springing points;
 *    a point is window when it is inside both.
 * The sight line enters the opening at p and reaches the glass at q; if it leaves the opening first, the side it
 * crosses first is what shows. building-node-material.ts mirrors this line for line in TSL.
 */
export function recessSample(p: readonly [number, number], view: readonly [number, number, number], rect: WindowRect, tile: { bay: number; floor: number }, depth: number, head: WindowHead = 'flat'): RecessHit {
  const x0 = rect.x0 * tile.bay, x1 = rect.x1 * tile.bay;
  const y0 = rect.y0 * tile.floor, y1 = rect.y1 * tile.floor;
  if (p[0] < x0 || p[0] >= x1 || p[1] < y0 || p[1] >= y1) return 'wall';
  const w = x1 - x0, cx = x0 + w / 2;
  if (head === 'round') {
    const r = w / 2, cy = y1 - r;
    if (p[1] > cy && (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy) > r * r) return 'wall';
  } else if (head === 'segment') {
    const s = w / 6, r = (w * w / 4 + s * s) / (2 * s), cy = y1 - r;
    if (p[1] > cy && (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy) > r * r) return 'wall';
  } else if (head === 'pointed') {
    const ys = y1 - w * Math.sqrt(3) / 2;
    if (p[1] > ys && ((p[0] - x1) * (p[0] - x1) + (p[1] - ys) * (p[1] - ys) > w * w || (p[0] - x0) * (p[0] - x0) + (p[1] - ys) * (p[1] - ys) > w * w)) return 'wall';
  }
  const dx = -view[0] * depth / view[2];
  const dy = -view[1] * depth / view[2];
  const qx = p[0] + dx, qy = p[1] + dy;
  // Fraction of the way from p to q at which the sight line crosses each side it leaves through (1 = it stays inside).
  const tx = qx < x0 ? (x0 - p[0]) / dx : qx > x1 ? (x1 - p[0]) / dx : 1;
  const ty = qy < y0 ? (y0 - p[1]) / dy : qy > y1 ? (y1 - p[1]) / dy : 1;
  if (tx >= 1 && ty >= 1) return 'glass';
  if (tx <= ty) return qx < x0 ? 'reveal-left' : 'reveal-right';
  return qy < y0 ? 'sill' : 'reveal-top';
}
