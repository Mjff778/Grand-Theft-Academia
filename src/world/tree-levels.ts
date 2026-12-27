/**
 * How the trees are cut into levels of detail by distance (design doc 5.21.5), shared by the field that sorts them
 * (tree-field.ts) and the material that draws them (tree-material.ts). Distances are metres at the quality tier's
 * tree detail 1; the tier stretches them.
 */

/** Where each level of detail ends; the last has no end. */
export const LEVEL_ENDS = [11, 17, 27, 44, 72, 120, 200, 350] as const;
/**
 * A level's index holds what its nearest tree needs: one at this share of the level's start, so that a tree stepped
 * towards between refills, or a tier that draws less far, still finds its leaves there.
 */
export const NEAREST = 0.9;
/** From this level on the trunk is the simple one: past 120 m, where the trunk is a few pixels wide. */
export const FAR_LEVEL = 6;
/** How many of a crown's masses each level draws (tree-shape.ts MASS_CLUMPS; tree-material.ts MASS). */
export const MASSES = [0, 0, 0, 14, 14, 14, 10, 6, 3] as const;
/** The lists are filled again when the camera has moved this far (m) or turned this much (radians); they reach that much beyond the view. */
export const REFILL = { move: 1.5, turn: 0.05 } as const;

/**
 * Where mass `k` (0 the largest) is left out: the start of the first level that draws fewer than k + 1 masses;
 * Infinity for one every level keeps. The material has it shrunk to nothing a little before (tree-material.ts).
 */
export function massEnd(k: number): number {
  for (let level = 1; level < MASSES.length; level++) {
    if (MASSES[level]! <= k && MASSES[level - 1]! > k) return LEVEL_ENDS[level - 1]!;
  }
  return Infinity;
}
