/** Loads the tree file (tree-format.ts; design doc 5.21). Like the ground's, a missing or stale one is an error to fix, not to hide. */
import { fetchJson, type FetchLike } from './pack.ts';
import { decodeTrees, type Tree, type TreePack } from './tree-format.ts';

export async function loadTrees(baseUrl: string, fetchFn: FetchLike = fetch): Promise<Tree[]> {
  const pack = await fetchJson(`${baseUrl}trees.json`, fetchFn, 'Rebuild it with "npm run world:trees".') as TreePack | null;
  if (pack === null || typeof pack !== 'object' || !Array.isArray(pack.trees) || !Array.isArray(pack.species)) {
    throw new Error('Tree data cannot be read. Rebuild it with "npm run world:trees".');
  }
  return decodeTrees(pack);
}
