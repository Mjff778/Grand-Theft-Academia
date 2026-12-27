import type { GeometryBuilder } from '../building-geometry.ts';
import type { PackRoof } from '../pack-format.ts';
import type { Look } from './look.ts';
import type { ArchetypeTypes, BandSpec, SignSpec, StreetEntryBase } from './street-profile.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';

export interface ArchetypeContext {
  rb: ResolvedBuilding;
  /** The street wall and the walls in line with it. */
  front: Wall[];
  /** Every wall; a part whose roof the entry's `roofShape` changes has its walls' `top` where they are drawn (the new eave or flat top). */
  walls: Wall[];
  look: Look;
  /** World y a wall's heights count from: the ground at the wall's middle, never below its base. */
  groundOf(w: Wall): number;
  /** A part's roof: the pack's, or the one the entry's `roofShape` puts in its place (street-roof.ts); undefined when flat. */
  roofOf(part: number): PackRoof | undefined;
  /** The pack's own roof of a part, before the entry's `roofShape` changed it. */
  packRoofOf(part: number): PackRoof | undefined;
}
/**
 * Implemented by SignQuads (sign-atlas.ts) and the per-building PendingSigns (street-details.ts); declared here so
 * archetypes can be written against it. `y` is the world y of the sign's bottom edge.
 */
export interface SignSink {
  /** A board flat on the wall: `u` is metres along the wall from `wall.a` to its centre. */
  add(wall: Wall, opts: { u: number; y: number; width: number; height: number; sign: SignSpec }): void;
  /**
   * A blade sign standing square to the wall, with the sign on both faces, each readable from its side: `u` is metres
   * along the wall from `wall.a` to its edge nearest the wall, which is `out` m from the wall; it reaches `width` m further out.
   */
  addBlade(wall: Wall, opts: { u: number; y: number; width: number; height: number; out: number; sign: SignSpec }): void;
}
export interface DetailSink { builder: GeometryBuilder; signs: SignSink }

export interface ArchetypeDef<K extends keyof ArchetypeTypes> {
  type: K;
  /** Default bands for this archetype; the entry's own `bands` replace them. */
  bands(spec: ArchetypeTypes[K] & StreetEntryBase, ctx: ArchetypeContext): BandSpec[];
  /** Details drawn with the body: bay windows, porches, awnings, signs… */
  details(spec: ArchetypeTypes[K] & StreetEntryBase, ctx: ArchetypeContext, out: DetailSink): void;
  /** Metres above the street wall's ground where the entry's `floors` start when it does not say (`floorsFrom`); 0 without it. Must not throw on a mistyped spec. */
  floorsFrom?(spec: ArchetypeTypes[K] & StreetEntryBase): number;
  /** Problems with the archetype's own fields, worded like checkProfile's. Must not throw on a mistyped spec. */
  check?(spec: ArchetypeTypes[K]): string[];
  /**
   * Problems with where the archetype's own fields stand on the building (things that would not be drawn): `front` the
   * street walls, `walls` every wall, `rb` the building. Must not throw on a mistyped spec.
   */
  placement?(spec: ArchetypeTypes[K], view: { front: readonly Wall[]; walls: readonly Wall[]; rb: ResolvedBuilding }): string[];
}

/** The archetype files under archetypes/, found by import.meta.glob; adding a file adds an archetype. Files without a default export that has a string `type` are ignored. */
let defs: ReadonlyMap<string, ArchetypeDef<keyof ArchetypeTypes>> | undefined;
export function archetypeDefs(): ReadonlyMap<string, ArchetypeDef<keyof ArchetypeTypes>> {
  if (!defs) {
    const modules = import.meta.glob<ArchetypeDef<keyof ArchetypeTypes> | undefined>(['./archetypes/*.ts', '!./archetypes/*.test.ts', '!./archetypes/*.d.ts'], { eager: true, import: 'default' });
    const found = Object.values(modules).filter((d): d is ArchetypeDef<keyof ArchetypeTypes> => typeof d?.type === 'string');
    defs = new Map(found.map((d) => [d.type, d]));
  }
  return defs;
}
