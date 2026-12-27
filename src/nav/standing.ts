/**
 * What stands on the ground where people would walk (design doc 5.20.5, 5.21): the closures' things, the street
 * furniture the game lays out at start-up (street-furniture.ts, from the same packs and profiles), the trunks of the
 * trees and the pits of the street trees. The walk graph keeps CLEARANCE off all of them.
 *
 * The profiles and the street entries are found with import.meta.glob, and checking them pulls in three.js, so plain
 * node cannot load this file:
 * tools/world-pipeline/build-nav.ts loads it through vite's module runner, and the tests import it as they are.
 */
import { loadProfiles } from '../world/appearance/profiles.ts';
import { loadStreetEntries, matchStreetEntries } from '../world/appearance/street-profiles.ts';
import { footprintRings, placeClosures } from '../world/closure-layout.ts';
import type { RoofPart } from '../world/appearance/profile.ts';
import type { Rect } from '../world/footprint.ts';
import { FURNITURE_DIMS, type FurnitureItem } from '../world/furniture-types.ts';
import type { GroundPack } from '../world/ground-format.ts';
import { GroundIndex } from '../world/ground-index.ts';
import { fromFlat, type PackPart, type WorldPack } from '../world/pack-format.ts';
import { furnitureRect, placeFurniture } from '../world/street-furniture.ts';
import { doorsOf, entryDoorsOf, entryDoorwaysOf, groundPartsOf } from '../world/street-walk-doors.ts';
import { HEADROOM, type Door, type GroundPart } from '../world/street-walk-site.ts';
import type { Tree } from '../world/tree-format.ts';
import type { XZ } from '../world/ring.ts';
import { flights } from './flights.ts';

/**
 * The street grid's west, as surface-nodes.ts STREET_WEST has it (that file needs three.js, which tools/ do not load):
 * the pits are squared to it (tree-pits.ts). nav-data.test.ts checks the two agree.
 */
export const PIT_YAW = Math.atan2(-0.279, -0.96);

/** A trunk's half width at its foot: the thickest species' trunk (tree-species/, trunk × height, up to 10 % more). */
export const trunkHalf = (tree: Tree): number => Math.max(0.15, tree.height * 0.025);

/** The ground a tree takes from walkers: its pit, or its trunk. */
export function treeRect(tree: Tree): Rect {
  const half = tree.stand === 'pit' ? FURNITURE_DIMS.pit.side / 2 : trunkHalf(tree);
  return { x: tree.x, z: tree.z, ax: Math.cos(PIT_YAW), az: -Math.sin(PIT_YAW), hl: half, hw: half };
}

type PartSource = { osm: string; roofParts?: readonly RoofPart[]; parts?: readonly RoofPart[] };

/**
 * The profiles' and street entries' parts without their porches (`portal`): walkers pass under a porch to its door,
 * as they do under many a building's front, so a porch keeps furniture off but not people.
 */
export function withoutPorches(sources: readonly PartSource[]): { osm: string; roofParts: RoofPart[]; parts: RoofPart[] }[] {
  const keep = (list: readonly RoofPart[] | undefined): RoofPart[] => (Array.isArray(list) ? list.filter((p) => p.type !== 'portal') : []);
  return sources.map((s) => ({ osm: s.osm, roofParts: keep(s.roofParts), parts: keep(s.parts) }));
}

export interface Standing {
  /**
   * What the profiles and the street entries build near the ground beside the pack's massing (low walls, planters,
   * whole blocks; not porches, nor the steps up to a door, flights.ts): solid to walkers where their base is below a walker's head. Bases are metres
   * above their building's foot.
   */
  parts: GroundPart[];
  /** Those of the massing's own parts that such steps lead onto, or that are such steps: not solid either. */
  terraces: ReadonlySet<PackPart>;
  /** The outlines of all that people walk on up there, the massing's and the profiles'. */
  floors: XZ[][];
  /** The sides of the steps up to the doors, too high to step over. */
  drops: [XZ, XZ][];
  closures: Rect[];
  furniture: FurnitureItem[];
  trees: Rect[];
  /** The ground before the doors, which people walk over and nobody stands about on. */
  doors: Rect[];
}

/** Metres kept clear before a door and to either side of its middle; and before a street entry's, if its porch and steps do not come farther out. */
const DOORWAY = { deep: 3.5, half: 1.5, entry: 2 } as const;

/** The ground before a door. */
function doorway(door: Door, deep = door.depth ?? DOORWAY.deep): Rect {
  const fx = -Math.sin(door.yaw), fz = -Math.cos(door.yaw);
  return { x: door.x + (fx * deep) / 2, z: door.z + (fz * deep) / 2, ax: fx, az: fz, hl: deep / 2, hw: door.half ?? DOORWAY.half };
}

/** Everything that stands in the way, as the game places it. */
export function standing(world: WorldPack, ground: GroundPack, trees: readonly Tree[]): Standing {
  const closures = placeClosures(world.barriers, footprintRings(world.buildings), world.props).placed;
  const profiles = [...loadProfiles().values()].map((l) => l.profile);
  const entries = [...matchStreetEntries(loadStreetEntries(), world.buildings, new Set(profiles.map((p) => p.osm))).matched.values()].map((l) => l.entry);
  const sources = [...profiles, ...entries];
  const doors = doorsOf(profiles, world.buildings), fronts = entryDoorsOf(entries, world.buildings);
  const furniture = placeFurniture({
    ground, index: new GroundIndex(ground), world, trees,
    closures: closures.map((p) => p.rect),
    doors,
    entries: fronts,
    parts: groundPartsOf(sources, world.buildings),
  });
  // A terrace may be the pack's massing with the steps up to it a profile's, so both are looked at together.
  const low = world.buildings.flatMap((b) => b.parts.filter((p) => p.base / 10 < HEADROOM && p.holes.length === 0).map((mass) => ({ ring: fromFlat(mass.ring), base: mass.base / 10, top: mass.top / 10, mass })));
  const built = [...groundPartsOf(withoutPorches(sources), world.buildings), ...low];
  const { solid, drops } = flights(built, [...doors, ...entryDoorwaysOf(entries, world.buildings, DOORWAY.entry)]);
  const walls = new Set(solid.map((p) => ('mass' in p ? p.mass : null))), stands = new Set<GroundPart>(solid);
  return {
    parts: solid.filter((p) => !('mass' in p)),
    terraces: new Set(low.filter((p) => !walls.has(p.mass)).map((p) => p.mass)),
    floors: built.filter((p) => !stands.has(p)).map((p) => p.ring),
    drops,
    closures: closures.filter((p) => !p.item.flat).map((p) => p.rect),
    furniture,
    trees: trees.map(treeRect),
    doors: [...doors.map((d) => doorway(d, DOORWAY.deep)), ...entryDoorwaysOf(entries, world.buildings, DOORWAY.entry).map((d) => doorway(d))],
  };
}

/** All of it as rectangles for the walk scene. */
export const standingRects = (s: Standing): Rect[] => [...s.closures, ...s.furniture.map(furnitureRect), ...s.trees];
