/**
 * The world module's second face: what a module takes that draws street things of its own (src/signals/), so that they
 * are drawn as the street furniture is (design doc 5.21) and stand in the same light. Apart from api.ts because the
 * tools load that one in Node, where none of this runs.
 */
export { BLACK_PAINT, GALVANISED } from './furniture-models/finishes.ts';
export { createFurnitureMaterial } from './furniture-models/material.ts';
export { bar, box, finished, merged, rect, round, sweep, triangles, turned, type Finish, type Section, type SectionPoint, type Vec3 } from './furniture-models/shapes.ts';
export { mergeCasters, POST_GROWTH, type Caster } from './furniture-mesh.ts';
export { FOLLOWER_LAYER } from './layers.ts';
export { inPlanView, instancePosition, NearInstances, ViewWatch, type Instance } from './near-instances.ts';
