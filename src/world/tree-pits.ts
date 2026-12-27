/**
 * The pits of the street trees (design doc 5.21): a tree in the sidewalk stands in a square pit by the kerb, of soil,
 * grass or a grate (furniture-mesh.ts draws them).
 */
import type { TreePit } from './furniture-mesh.ts';
import { STREET_WEST } from './surface-nodes.ts';
import type { Tree } from './tree-format.ts';

/**
 * The pits of the trees that stand in one (tree-format.ts TREE_STANDS): squared to the street grid, each with a number
 * from its place, which picks soil, grass or a grate (furniture-mesh.ts).
 */
export function treePits(trees: readonly Tree[]): TreePit[] {
  const yaw = Math.atan2(-STREET_WEST.z, STREET_WEST.x);
  return trees.filter((t) => t.stand === 'pit').map((t) => {
    const h = Math.imul(Math.imul(Math.round(t.x * 10) | 0, 0x85ebca6b) ^ (Math.round(t.z * 10) | 0), 0xc2b2ae35);
    return { x: t.x, z: t.z, yaw, seed: ((h ^ (h >>> 15)) >>> 0) / 2 ** 32 };
  });
}
