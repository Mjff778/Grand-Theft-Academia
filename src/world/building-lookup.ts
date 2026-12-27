import type { BuildingInfo } from './api.ts';
import { pointInRing, signedArea } from './ring.ts';
import { SpatialGrid } from './spatial-grid.ts';

interface Entry { building: BuildingInfo; area: number; minX: number; maxX: number; minZ: number; maxZ: number }

/** Metres a side of the grid the buildings are filed in (master plan 4.4). */
const CELL = 64;

export interface BuildingLookup {
  /** The building whose footprint contains the point (the smallest one when they nest), or null. */
  at(x: number, z: number): BuildingInfo | null;
  /** The buildings whose footprints' bounding boxes meet the rectangle, in the order they were given. */
  in(minX: number, minZ: number, maxX: number, maxZ: number): BuildingInfo[];
}

/** Buildings filed by 64 m cells; at a point, the box filter first, then pointInRing, the smallest area winning. */
export function createBuildingLookup(buildings: readonly BuildingInfo[]): BuildingLookup {
  const grid = new SpatialGrid<Entry>(CELL);
  for (const building of buildings) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of building.footprint) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    grid.add({ building, area: Math.abs(signedArea(building.footprint)), minX, maxX, minZ, maxZ }, minX, minZ, maxX, maxZ);
  }

  return {
    at(x, z) {
      let best: Entry | null = null;
      for (const e of grid.at(x, z)) {
        if (x < e.minX || x > e.maxX || z < e.minZ || z > e.maxZ) continue;
        if (best && e.area >= best.area) continue;
        if (pointInRing([x, z], e.building.footprint)) best = e;
      }
      return best?.building ?? null;
    },
    in: (minX, minZ, maxX, maxZ) => grid.in(minX, minZ, maxX, maxZ).map((e) => e.building),
  };
}
