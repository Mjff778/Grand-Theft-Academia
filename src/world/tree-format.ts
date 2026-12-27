/**
 * The tree file (design doc 5.21), public/data/world/trees.json: shared by the pipeline that writes it
 * (tools/world-pipeline/trees/, `npm run world:trees`) and the game. Plain TypeScript: no three.js.
 */
export const TREE_PACK_VERSION = 1;

/** The trees the game has a model of (src/world/tree-species/, one file each). `ornamental` is a small flowering tree. */
export const TREE_SPECIES = ['maple', 'honey-locust', 'elm', 'oak', 'linden', 'spruce', 'ornamental'] as const;
export type TreeSpecies = (typeof TREE_SPECIES)[number];

/** Where a trunk stands: in open ground, or in a pit cut into the paving (which the game draws a grate or soil for). */
export const TREE_STANDS = ['open', 'pit'] as const;
export type TreeStand = (typeof TREE_STANDS)[number];

/**
 * Values per tree, all integers: x, z (decimetres); height, crown radius, height of the crown's lowest leaves
 * (decimetres); how far the crown's middle leans off the trunk, x and z (decimetres); species (index into the pack's
 * `species`); stand (TREE_STANDS index).
 */
export const PACKED_TREE = 9;

export interface TreePack {
  version: typeof TREE_PACK_VERSION;
  species: string[];
  /** PACKED_TREE values a tree. */
  trees: number[];
}

/** One tree, metres. */
export interface Tree {
  x: number; z: number;
  height: number; radius: number; crownBase: number;
  leanX: number; leanZ: number;
  species: TreeSpecies; stand: TreeStand;
}

export function encodeTrees(trees: readonly Tree[]): TreePack {
  const dm = (v: number): number => Math.round(v * 10) || 0; // no -0
  return {
    version: TREE_PACK_VERSION,
    species: [...TREE_SPECIES],
    trees: trees.flatMap((t) => [dm(t.x), dm(t.z), dm(t.height), dm(t.radius), dm(t.crownBase), dm(t.leanX), dm(t.leanZ),
      TREE_SPECIES.indexOf(t.species), TREE_STANDS.indexOf(t.stand)]),
  };
}

/** Throws, saying how to make the file again, when it is not one this game reads. */
export function decodeTrees(pack: TreePack): Tree[] {
  const bad = (what: string): Error => new Error(`trees.json: ${what}; make it again with npm run world:trees`);
  if (pack.version !== TREE_PACK_VERSION) throw bad(`version ${String(pack.version)}, expected ${TREE_PACK_VERSION}`);
  if (pack.trees.length % PACKED_TREE !== 0) throw bad('a tree is cut short');
  const out: Tree[] = [];
  for (let i = 0; i < pack.trees.length; i += PACKED_TREE) {
    const [x, z, height, radius, crownBase, leanX, leanZ, s, st] = pack.trees.slice(i, i + PACKED_TREE) as [number, number, number, number, number, number, number, number, number];
    const species = pack.species[s], stand = TREE_STANDS[st];
    if (!TREE_SPECIES.includes(species as TreeSpecies)) throw bad(`unknown species ${String(species)}`);
    if (stand === undefined) throw bad(`unknown stand ${st}`);
    out.push({ x: x / 10, z: z / 10, height: height / 10, radius: radius / 10, crownBase: crownBase / 10, leanX: leanX / 10, leanZ: leanZ / 10, species: species as TreeSpecies, stand });
  }
  return out;
}
