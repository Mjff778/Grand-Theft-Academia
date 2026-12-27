import { Box3, Vector3, type BufferGeometry } from 'three';
import type { Motion, RigBone } from './animal-rig.ts';

/** What an animal is made of: its coat, bare skin (bill, toes, claws, nose) and glossy eyes. Each is one mesh, vertex-coloured. */
export type AnimalSurface = 'coat' | 'skin' | 'eye';
export type AnimalParts = Readonly<Record<AnimalSurface, BufferGeometry>>;

export interface AnimalSize {
  /** Bill or nose tip to tail tip, m. */
  length: number;
  /** Widest part, m. */
  width: number;
  /** Ground to the top of the head or back, m. */
  height: number;
}

/**
 * One animal: x toward the nose, y up, z to the right, the origin on the ground under the middle of its feet. `near` holds
 * the detailed geometry, one piece for each material; `far` is its distant body in a single vertex-coloured mesh. Both
 * hang on the bones of `rig`, in its order, in the rest pose: standing.
 */
export interface AnimalModel {
  species: string;
  /** What its coat is: fur is drawn in shells over `near.coat`. */
  coat: 'fur' | 'feathers';
  near: AnimalParts;
  far: BufferGeometry;
  rig: readonly RigBone[];
  /** What it can do; every animal has `stand` and `walk`. */
  motions: Readonly<Record<string, Motion>>;
  size: AnimalSize;
  /** Middle of the near model's box, for pointing a camera at it. */
  centre: { x: number; y: number; z: number };
}

export function triangles(g: BufferGeometry | AnimalParts): number {
  if (!('isBufferGeometry' in g)) return Object.values(g).reduce((sum, part) => sum + triangles(part), 0);
  const { index, attributes } = g as BufferGeometry;
  return (index ?? attributes.position!).count / 3;
}

/** The size and the middle of an animal's near body at rest. */
export function measured(near: AnimalParts): Pick<AnimalModel, 'size' | 'centre'> {
  const box = new Box3();
  for (const g of Object.values(near)) {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  }
  const size = box.getSize(new Vector3()), { x, y, z } = box.getCenter(new Vector3());
  return { size: { length: size.x, width: size.z, height: size.y }, centre: { x, y, z } };
}
