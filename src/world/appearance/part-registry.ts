import type { Color } from 'three';
import type { GeometryBuilder } from '../building-geometry.ts';
import type { LocalXZ, RoofPart, RoofPartBase, RoofPartTypes } from './profile.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';
import type { XZ } from '../ring.ts';

export interface PartContext {
  builder: GeometryBuilder; rb: ResolvedBuilding;
  colour(spec: RoofPartBase, fallback: 'wall' | 'roof' | 'trim'): Color;
  at(p: LocalXZ): XZ;                         // building-local → world
  topAt(p: LocalXZ): number;                  // the highest roof among the parts containing p (world y); the highest roof of the whole building when none does
  y(spec: { y?: number }, p: LocalXZ): number; // spec.y is metres above rb.baseY; without it, topAt(p)
  partIndices(points: readonly LocalXZ[]): number[]; // the innermost part containing each point (a tower, not the podium around it); invalid points pick nothing
  groundOf(wall: Wall): number;               // world y a wall's windows and wall parts count from: the ground at the wall's middle, never below its base
}

/** [field name, point, 'inside': must be inside a part | 'near': inside, or at most POINT_TOLERANCE from the building]. */
export type PointCheck = [label: string, p: LocalXZ, mode: 'inside' | 'near'];

export interface PartDef<K extends keyof RoofPartTypes> {
  type: K;
  /** True draws this part in the simplified body far from the camera too (design doc 5.16.7); without it the part is left out there. */
  far?: boolean;
  build(spec: RoofPartTypes[K] & RoofPartBase, ctx: PartContext): void;
  /** Draws this part in the simplified body instead of `build` (design doc 5.16.7): a cheaper drawing that makes the same glass() calls in the same order, so each window keeps its number. */
  buildFar?(spec: RoofPartTypes[K] & RoofPartBase, ctx: PartContext): void;
  /**
   * How thick it looks from afar, metres (seenThickness), for a kind that profiles use for small pieces by the thousand:
   * the simplified body leaves out what is thinner than FAR_THINNEST. Infinity for one that draws glass, whose windows
   * are counted. Must not throw on a mistyped spec.
   */
  thickness?(spec: RoofPartTypes[K]): number;
  /**
   * Whether people bump into it (design doc 5.22). Leave it out: a part is solid as it is drawn (by `buildFar` where there
   * is one). Only for what lies on a wall: false, or a function that says for which specs it stands out far enough to
   * matter (standsOut). Must not throw on a mistyped spec.
   */
  solid?: false | ((spec: RoofPartTypes[K]) => boolean);
  /** The points this part uses, for checkProfile. Must not throw on a mistyped spec: leave out what is not a point (check reports it). */
  points(spec: RoofPartTypes[K]): PointCheck[];
  /** Problems with the part's own fields, worded relative to the part (e.g. "sides 6 must be 4 or 8"); checkProfile prefixes `roofParts[i].`. Must not throw on a mistyped spec. */
  check?(spec: RoofPartTypes[K]): string[];
}

/**
 * The simplified body leaves out pieces thinner than this (m): it is drawn from the tier's detail distance on, 200 m at
 * the least, where a metre is about three pixels.
 */
export const FAR_THINNEST = 0.25;
/** What stands out of a wall by less than this (m) stops nobody: people walk along the wall itself, and do not catch on its bands and frames. */
export const SOLID_DEPTH = 0.3;
/** For PartDef.solid: whether something `depth` m deep stands out far enough to be solid. */
export const standsOut = (depth: unknown): boolean => typeof depth === 'number' && depth > SOLID_DEPTH;

/** The part files under parts/, found by import.meta.glob; adding a file adds a part type. Files without a default export that has a string `type` are ignored. */
let defs: ReadonlyMap<string, PartDef<keyof RoofPartTypes>> | undefined;
export function partDefs(): ReadonlyMap<string, PartDef<keyof RoofPartTypes>> {
  if (!defs) {
    const modules = import.meta.glob<PartDef<keyof RoofPartTypes> | undefined>(['./parts/*.ts', '!./parts/*.test.ts', '!./parts/*.d.ts'], { eager: true, import: 'default' });
    const found = Object.values(modules).filter((d): d is PartDef<keyof RoofPartTypes> => typeof d?.type === 'string');
    defs = new Map(found.map((d) => [d.type, d]));
  }
  return defs;
}

/**
 * Builds every part whose type is registered; an unknown type or a part that is not an object is skipped (checkProfile reports it).
 * For the simplified body, 'far', a part whose definition has `buildFar` is drawn by it, one marked `far` by `build`,
 * and the others are left out, as are pieces thinner than FAR_THINNEST. For the body people bump into, 'solid', every
 * part is built, by its `buildFar` where it has one, but those whose definition says it is not solid.
 */
export function buildRoofParts(parts: readonly RoofPart[], ctx: PartContext, body: 'full' | 'far' | 'solid' = 'full'): void {
  const all = partDefs();
  for (const part of parts) {
    if (typeof part !== 'object' || part === null) continue;
    const def = all.get(part.type);
    if (!def) continue;
    if (body === 'solid' && (def.solid === false || def.solid?.(part) === false)) continue;
    if (body === 'far' && def.thickness && def.thickness(part) < FAR_THINNEST) continue;
    if (body === 'full') def.build(part, ctx);
    else if (def.buildFar) def.buildFar(part, ctx);
    else if (body === 'solid' || def.far === true) def.build(part, ctx);
  }
}
