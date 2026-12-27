/**
 * Street furniture by rule (design doc 5.21): street lamps, path lamps, benches, bins, bike racks and post-and-ring
 * stands, placed from the packs at start-up. Plain TypeScript: no three.js, so that tools/ can call it too.
 *
 * The map's own records of these things are patchy, so only their density follows them. Where things go follows the
 * ground: lamps and rings along the kerbs found from the streets' centrelines, benches on the lawns' edges, racks by the
 * campus's doors, lamps beside paths and round squares. What is there already is kept clear of: trunks and their pits,
 * walls and what the profiles build by them, doors and front steps, closures, crossings, dropped kerbs, and whatever was
 * placed before; a lamp also of whatever is built lower than its head. Every place is a slot with a seed of its own and
 * a short way to slide, so a building that changes moves only what stands beside it.
 */
import type { Rect } from './footprint.ts';
import type { FurnitureItem } from './furniture-types.ts';
import type { GroundPack } from './ground-format.ts';
import type { GroundIndex } from './ground-index.ts';
import type { WorldPack } from './pack-format.ts';
import { placeCornerBins, placeKerbBenches, placeLawnBenches } from './street-walk-benches.ts';
import { placeRacks, placeRings } from './street-walk-bikes.ts';
import { chainsOf } from './street-walk-chains.ts';
import { placeLawnEdgeLamps, placePathLamps, placeSquareLamps, placeStreetLamps } from './street-walk-lamps.ts';
import { WalkSite, type Door, type GroundPart } from './street-walk-site.ts';
import type { Tree } from './tree-format.ts';

export type { Door, GroundPart } from './street-walk-site.ts';
export { furnitureRect } from './street-walk-site.ts';

export interface FurnitureInput {
  ground: GroundPack;
  /** Made from `ground`. */
  index: GroundIndex;
  world: WorldPack;
  /** The ground the closures take up: `placeClosures(…).placed.map((p) => p.rect)`. */
  closures: readonly Rect[];
  /** The profiles' doors, facing out of their buildings (street-walk-doors.ts doorsOf): kept clear, and racks stand by the campus's. */
  doors: readonly Door[];
  /** The street entries' doors (street-walk-doors.ts entryDoorsOf): only kept clear. */
  entries: readonly Door[];
  /** What the profiles and the street entries build near the ground (street-walk-doors.ts groundPartsOf). */
  parts: readonly GroundPart[];
  trees: readonly Tree[];
}

/** Everything placed inside the play area; the same input gives the same items in the same order. */
export function placeFurniture(input: FurnitureInput): FurnitureItem[] {
  const site = new WalkSite(input);
  const streets = chainsOf(input.world.lines, (l) => l.kind === 'arterial' || l.kind === 'street');
  const paths = chainsOf(input.world.lines, (l) => l.kind === 'path');
  // What has the fewest places to go comes first.
  placeStreetLamps(site, streets);
  placeSquareLamps(site, input.ground);
  placePathLamps(site, paths);
  placeLawnEdgeLamps(site, input.ground);
  placeRacks(site, input.doors);
  placeLawnBenches(site, input.ground);
  placeKerbBenches(site, streets);
  placeCornerBins(site, streets);
  placeRings(site, streets);
  return site.items;
}
