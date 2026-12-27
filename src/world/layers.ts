/**
 * The scene's layers beside three's layer 0. MIRRORED_LAYER (mirror.ts, 3) is what only the main camera sees; the
 * caster layers are the other way round.
 */

/**
 * What follows the main camera, listed for what is in its view (trees, street furniture): that camera sees it, no
 * shadow map does, and the wet ground's mirror image only at the ultra tier (mirror.ts, setFine).
 */
export const FOLLOWER_LAYER = 11;

/**
 * Stand-ins drawn into the shadow map and into the wet ground's mirror image only, for things whose own meshes follow
 * the camera (trees, street furniture): the main camera does not see them.
 */
export const CASTER_LAYER = 6;

/**
 * Stand-ins drawn into the shadow map only: the main camera and the mirror image do not see them. For things whose
 * stand-in would look wrong seen in a puddle (benches, bins, bikes: coarse slabs), where the mirror image does without.
 */
export const SHADOW_LAYER = 7;

/**
 * The fine stand-ins (fine-casters.ts) for the near shadow maps of what stands still, one layer a map, the finest
 * first (src/environment/still-maps.ts, the ultra tier): drawn into that map and nowhere else.
 */
export const FINE_LAYERS = [9, 10] as const;

/**
 * Drawn into the wet ground's mirror image, at every tier, and not by the main camera: the buildings, whose picture is
 * drawn from meshes of their own (building-blocks.ts); they are on the shadow maps' layers as well.
 */
export const REFLECTED_LAYER = 12;

/** People and every vehicle: drawn by the main camera and the mirror image, cast into the near shadow map only. */
export const MOVER_LAYER = 8;
