/** The people of the game: their looks now, the crowd, what they do and what they say later (design doc 5.20). */
import type { Bound, Walker } from './walkers.ts';

export { BACKPACK_COLOURS } from './backpack.ts';
export { animalMaterials, FUR_SHELLS } from './animal-materials.ts';
export { ANIMAL_SPECIES, animalModel, hasAnimalModel } from './animal-registry.ts';
export { type Motion } from './animal-rig.ts';
export { triangles, type AnimalModel, type AnimalParts, type AnimalSize, type AnimalSurface } from './animal-model.ts';
export { createAnimal, type AnimalView } from './animal-view.ts';
export { createPerson, LEVELS, loadCharacter, type Character, type Level, type PersonView } from './character.ts';
export { Acting, gaitAt } from './acting.ts';
export { CROWD_FLOATS, CROWD_LEVELS, CrowdBatch, type DrawnPerson, type Pose } from './crowd-draw.ts';
export { motionMap, type MotionMap } from './crowd-material.ts';
export { GAITS, MOTION_IDS, type MotionFile, type MotionId } from './motion-format.ts';
export { bakeInSteps, bakeMotions, characterSlots, loadMotions, motionClip, rowAt, sampleBaked, type BakedMotions } from './motions.ts';
export { CROWD, crowdAt, inFrames } from './npc-module.ts';
export { WALK, Walkers, type Bound, type Walker, type WalkerWorld } from './walkers.ts';

/** What other modules may ask of the crowd. */
export interface PeopleQuery {
  /** The place on the walk graph of everyone who walks, and the edges they will step onto within `metres`; not those a traffic light keeps them from now. */
  bound(metres: number): readonly Bound[];
  /** Everyone who walks, or waits at a light, where they are (those faded right out too); not those who stand or sit together. */
  walkers(): readonly Walker[];
}

declare module '../core/services.ts' {
  interface Services { npc: PeopleQuery }
}
