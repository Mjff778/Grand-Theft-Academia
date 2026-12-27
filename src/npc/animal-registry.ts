import type { AnimalModel } from './animal-model.ts';

/** Model files under models/, found by import.meta.glob: each default-exports `() => AnimalModel` and is named after its species. */
const files = import.meta.glob<() => AnimalModel>('./models/*.ts', { eager: true, import: 'default' });
const built = new Map<string, AnimalModel>();

const fileOf = (species: string): string => `./models/${species}.ts`;

/** Every species with a model file, alphabetically, so a picker or a test needs no list of its own. */
export const ANIMAL_SPECIES: readonly string[] = Object.keys(files).map((path) => path.slice('./models/'.length, -'.ts'.length)).sort();

export function hasAnimalModel(species: string): boolean {
  return fileOf(species) in files;
}

/** The species' model, built the first time it is asked for; throws for a species without a file. */
export function animalModel(species: string): AnimalModel {
  let model = built.get(species);
  if (!model) {
    const build = files[fileOf(species)];
    if (!build) throw new Error(`There is no model of the ${species} (src/npc/models/${species}.ts)`);
    built.set(species, model = build());
  }
  return model;
}
