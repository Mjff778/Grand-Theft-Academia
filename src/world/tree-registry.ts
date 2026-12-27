/**
 * The trees there are models of (design doc 5.21): one file a species under tree-species/, found by import.meta.glob.
 */
import { TREE_SPECIES, type TreeSpecies } from './tree-format.ts';
import type { SpeciesShape } from './tree-shape.ts';

/** Colours as sRGB hex. The season is here and nowhere else: `summer`, what the leaves turn to, and how many trees have turned how far. */
export interface SpeciesColours {
  summer: string;
  /** What leaves turn to; each tree takes one. */
  autumn: readonly string[];
  /** The share of a tree's leaves that have turned: from, to, and the power that favours the low end (1 evenly spread). */
  turned: readonly [from: number, to: number, power: number];
  bark: string;
}

export interface TreeModel {
  species: TreeSpecies;
  shape: SpeciesShape;
  colours: SpeciesColours;
  /** Trunk radius as a share of the tree's height. */
  trunk: number;
}

const files = import.meta.glob<TreeModel>('./tree-species/*.ts', { eager: true, import: 'default' });

/** Every species' model, in the order of TREE_SPECIES; throws when one has no file. */
export function loadTreeModels(): TreeModel[] {
  const models = Object.values(files);
  return TREE_SPECIES.map((species) => {
    const found = models.find((m) => m.species === species);
    if (!found) throw new Error(`There is no model of the ${species} (src/world/tree-species/${species}.ts)`);
    return found;
  });
}
