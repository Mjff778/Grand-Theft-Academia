import { Color, Mesh, type Material } from 'three';
import { addAutoRoof } from './appearance/auto-roof.ts';
import { addCoping, addPlinth, baselineColours } from './appearance/baseline.ts';
import { resolveLook, type Look, type LookOverrides } from './appearance/look.ts';
import { addPart, GeometryBuilder, type WallBandsOf, type WallColourOf, type WallHolesOf } from './building-geometry.ts';
import type { DetailBlock } from './detail-switch.ts';
import type { FacadeGridTable } from './facade-grid.ts';
import { fromFlat, type PackBuilding, type PackRoof } from './pack-format.ts';
import { centroid } from './ring.ts';
import { buildingSeed } from './surface-material.ts';

/** Metres per side of a merged building chunk: a block that switches between its full and simplified body (design doc 5.16.7). */
export const CHUNK_SIZE = 128;

export function chunkKey(x: number, z: number): string {
  return `${Math.floor(x / CHUNK_SIZE)},${Math.floor(z / CHUNK_SIZE)}`;
}

/** The 128 m square a chunkKey result names. */
export function chunkBlock(key: string): DetailBlock {
  const [i, j] = key.split(',').map(Number);
  if (!Number.isInteger(i) || !Number.isInteger(j)) throw new Error(`Not a chunk key: "${key}"`);
  return { x0: i! * CHUNK_SIZE, z0: j! * CHUNK_SIZE, x1: (i! + 1) * CHUNK_SIZE, z1: (j! + 1) * CHUNK_SIZE };
}

export interface BuildOptions {
  /** Profile colours and style for one building (supplied by the profile loader). */
  lookFor?(b: PackBuilding): LookOverrides | undefined;
  /** Walls of this building that take their own colour (supplied by the profile loader). */
  wallColours?(b: PackBuilding): WallColourOf | undefined;
  /** Called after the walls and roof are drawn; adds this building's details to the same chunk. */
  decorate?(b: PackBuilding, builder: GeometryBuilder, look: Look): void;
  /** True for a building with a profile: it gets no automatic roof, plinth, coping or colour changes. Default: none. */
  profiled?(b: PackBuilding): boolean;
  /** Window and door openings to cut out of a profiled building's walls (supplied by the profile loader). */
  holesFor?(b: PackBuilding): WallHolesOf | undefined;
  /** World y of the ground, for the plinths; without it a plinth counts from the wall's foot. */
  groundAt?(x: number, z: number): number;
  /**
   * Height bands of a building's walls, each with its own colour, style and window grid (supplied by the street profiles).
   * Only for buildings without a profile: a profiled building's walls take holes instead.
   */
  bandsFor?(b: PackBuilding): WallBandsOf | undefined;
  /** The window grids of wall bands: the same table the building material looks them up in. Without it bands keep their style's windows. */
  grids?: FacadeGridTable;
  /**
   * The window grid id (in `grids`) of a profiled building's walls, e.g. for the profile's wall surface (supplied by the
   * profile loader); undefined: the walls take their style's own grid.
   */
  wallGrid?(b: PackBuilding): number | undefined;
  /**
   * Another roof for part `part` of a building without a profile (supplied by the street profiles): undefined keeps the
   * pack's roof; `{ roof }` draws that roof instead of `part.roof` (its gables in `gableColour` and window grid
   * `gableGrid` when given); `{ flatTop }` makes the part flat, its walls `flatTop` m above baseY, with the coping.
   */
  roofFor?(b: PackBuilding, part: number): RoofSwap | undefined;
  /** True builds the simplified body drawn far from the camera (design doc 5.16.7): no plinth and no coping. Default: false. */
  far?: boolean;
  /** True builds the body people bump into (design doc 5.22), which is never drawn: no plinth, no coping and nothing else that lies on the walls. Default: false. */
  solid?: boolean;
}

/** What BuildOptions.roofFor may put in the place of a part's pack roof. */
export type RoofSwap = { roof: PackRoof; gableColour?: Color; gableGrid?: number } | { flatTop: number };

/**
 * One merged mesh per 128 m chunk (by footprint centroid), each drawn in one
 * call. The game builds a chunk at a time in workers (block-build.ts), as its
 * full and as its simplified body (design doc 5.16.7), and shows one of the
 * two; the labs build their few buildings at once. Each mesh has a bounding
 * sphere for frustum culling, and its geometry a group for each building, in
 * the order they were drawn in. Pack values are decimetres.
 */
export function buildBuildingMeshes(buildings: readonly PackBuilding[], material: Material, opts: BuildOptions = {}): Mesh[] {
  const chunks = new Map<string, GeometryBuilder>(), ends = new Map<GeometryBuilder, number[]>();
  const groundAt = opts.groundAt ?? (() => -Infinity);
  const bare = opts.far === true || opts.solid === true;
  for (const b of buildings) {
    const key = chunkKey(...centroid(fromFlat(b.footprint)));
    let builder = chunks.get(key);
    if (!builder) {
      builder = new GeometryBuilder(opts.grids);
      chunks.set(key, builder);
      ends.set(builder, []);
    }
    builder.beginBuilding(buildingSeed(b.id));
    const look = resolveLook(b, opts.lookFor?.(b));
    const baseY = b.baseY / 10;
    const colourOf = opts.wallColours?.(b);
    if (opts.profiled?.(b)) {
      const wall = new Color(look.wall);
      const roof = new Color(look.roof);
      const holesOf = opts.holesFor?.(b);
      const wallGrid = opts.wallGrid?.(b);
      for (const part of b.parts) {
        addPart(builder, { ring: fromFlat(part.ring), holes: part.holes.map(fromFlat), base: part.base / 10, top: part.top / 10 }, baseY, wall, roof, look.style, colourOf, true, opts.groundAt, holesOf, undefined, wallGrid);
      }
    } else {
      // The baseline (spec 5.11): value tiers, a pitched roof with eaves or a flat roof with a coping, plinths on the ground.
      const colours = baselineColours(b.id, look);
      const bandsOf = opts.bandsFor?.(b);
      b.parts.forEach((part, i) => {
        const ring = fromFlat(part.ring);
        const holes = part.holes.map(fromFlat);
        const base = part.base / 10;
        const swap = opts.roofFor?.(b, i);
        const roof = swap === undefined ? part.roof : 'roof' in swap ? swap.roof : undefined;
        const top = swap !== undefined && 'flatTop' in swap ? swap.flatTop : part.top / 10;
        if (roof) {
          addPart(builder, { ring, holes, base, top: roof.eave / 10 }, baseY, colours.wall, colours.roof, look.style, colourOf, false, opts.groundAt, undefined, bandsOf);
          const gable = swap !== undefined && 'roof' in swap ? { gable: swap.gableColour ?? colours.gable, gableGrid: swap.gableGrid } : {};
          addAutoRoof(builder, ring, baseY, roof, { ...colours, ...gable });
        } else {
          addPart(builder, { ring, holes, base, top }, baseY, colours.wall, colours.roof, look.style, colourOf, true, opts.groundAt, undefined, bandsOf);
          if (!bare) for (const r of [ring, ...holes]) addCoping(builder, r, baseY + top, colours.coping);
        }
        if (part.base === 0 && !bare) for (const r of [ring, ...holes]) addPlinth(builder, r, groundAt, baseY, colours.plinth);
      });
    }
    opts.decorate?.(b, builder, look);
    ends.get(builder)!.push(builder.triangleCount * 3);
  }

  return [...chunks].map(([key, builder]) => {
    const geometry = builder.build();
    geometry.computeBoundingSphere();
    ends.get(builder)!.forEach((end, k, all) => geometry.addGroup(all[k - 1] ?? 0, end - (all[k - 1] ?? 0)));
    const mesh = new Mesh(geometry, material);
    mesh.name = `buildings ${key}`;
    return mesh;
  });
}
