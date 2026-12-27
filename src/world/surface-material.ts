import type { FacadeStyle } from './appearance/palette.ts';
import type { WallSurface } from './wall-surface.ts';

/** What a building-mesh vertex is made of; the `surface` attribute stores the index in SURFACE_KINDS. */
export type SurfaceKind = 'solid' | 'wall' | 'glass';
export const SURFACE_KINDS: readonly SurfaceKind[] = ['solid', 'wall', 'glass'];

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const SEED_RANGE = 2 ** 24 - 1;

/** A building's number for the `surface` attribute: FNV-1a of the id, folded into 1 … 2^24 − 1 (exact in a float; 0 is "no building"). */
export function buildingSeed(id: string): number {
  let h = FNV_OFFSET;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), FNV_PRIME) >>> 0;
  }
  return (h % SEED_RANGE) + 1;
}

/** Glass roughness: near-mirror, the environment light does the rest. */
export const GLASS_ROUGHNESS = 0.05;
/** Glass diffuse colour = the glass colour × this; the rest of its look is reflection. */
export const GLASS_DIFFUSE = 0.35;
/** Roughness of solid vertices: window frames, roofs, parts. */
export const SOLID_ROUGHNESS = 0.8;

/** Wall roughness by the wall's surface pattern (wall-surface.ts), when it has one. */
export const WALL_SURFACE_ROUGHNESS: Readonly<Record<WallSurface, number>> = {
  none: 0.85,
  brick: 0.9,
  'painted-brick': 0.75,
  stone: 0.85,
  'rough-stone': 0.95,
  stucco: 0.9,
  siding: 0.6,
  shingle: 0.9,
  fishscale: 0.85,
  panel: 0.5,
  metal: 0.4,
};

/** Wall roughness by facade style: walls whose surface pattern is none, and window reveals and sills. */
export const FACADE_STYLE_ROUGHNESS: Readonly<Record<FacadeStyle, number>> = {
  blank: 0.85,
  plain: 0.85,
  brick: 0.9,
  stone: 0.85,
  concrete: 0.9,
  glass: 0.1,    // at most 0.1, so the weather layer takes the curtain wall for glass and lights its panes at night
};

/** Roughness of the ground and grass (the terrain texture, the lab floors). */
export const TERRAIN_ROUGHNESS = 0.95;
/** Roughness of sidewalks. */
export const SIDEWALK_ROUGHNESS = 0.9;
/** Roughness of painted road markings. */
export const ROAD_MARKING_ROUGHNESS = 0.7;
/** Roughness of trees and greenery. */
export const VEGETATION_ROUGHNESS = 0.85;
/** Roughness of bridges, the tall tower and the skyline. */
export const STRUCTURE_ROUGHNESS = 0.9;
/** Roughness of street furniture. */
export const STREET_FURNITURE_ROUGHNESS = 0.5;
/** Roughness of barriers (blocks, fences, cones). */
export const BARRIER_ROUGHNESS = 0.5;
/** Roughness of printed signs. */
export const SIGN_ROUGHNESS = 0.5;
