import type { BufferGeometry } from 'three';

/** Every model street furniture is drawn with; each has a file of its name under models/. */
export const FURNITURE_MODELS = ['street-lamp', 'path-lamp', 'bench', 'bin', 'bike-hoop', 'bike-ring', 'bike', 'pit-soil', 'pit-grass', 'pit-grate'] as const;
export type FurnitureModelName = (typeof FURNITURE_MODELS)[number];

/** A model: facing -z, its foot at the origin, posts reaching a little into the ground. Attributes as shapes.ts writes them. */
export interface FurnitureModel {
  near: BufferGeometry;
  /** A few dozen triangles of the same outline; thin things are a little thicker, so that they do not flicker. */
  far: BufferGeometry;
  /** What stands for it in the shadow map and in the wet road's mirror image; null for what lies on the ground or is too thin. */
  caster: BufferGeometry | null;
  /** Colours an instance may be tinted with (Finish.tint). */
  tints: readonly string[];
}
