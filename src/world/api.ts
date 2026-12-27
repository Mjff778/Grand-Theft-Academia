/**
 * The world module's public face. Other modules import only this file.
 */
import type { Object3D } from 'three';
import type { BuildingKind } from './pack-format.ts';
import type { LookSource } from './appearance/look.ts';
import type { XZ } from './ring.ts';
import type { SolidRegistry } from './solids.ts';

export type { LookSource } from './appearance/look.ts';
export type { BuildingKind } from './pack-format.ts';
export type { XZ } from './ring.ts';
export { Floors, LOW_FLOOR } from './floors.ts';
export { FINE_LAYERS, MOVER_LAYER } from './layers.ts';
export { Sightlines, type SeenBody } from './sightlines.ts';
export { closestOnSegment } from './polyline.ts';
export { SpatialGrid } from './spatial-grid.ts';
export { STALLED_STREETCARS, streetcarCrew, type CrewJob, type CrewSpot } from './streetcars.ts';
export { fetchJson } from './pack.ts';
export { distanceToArea, SOLID_KINDS, type Mover, type MoverShape, type MoverSource, type PostSolid, type Solid, type SolidChunk, type SolidKind, type SolidRegistry, type Solids } from './solids.ts';

/** Two surfaces this far apart (m) are one street over another. */
const STOREY = 2;
/** Whether one street passes over another at the point. */
export const stackedAt = (world: Pick<WorldQuery, 'heightAt'>, x: number, z: number): boolean => world.heightAt(x, z) - world.heightAt(x, z, -Infinity) > STOREY;

export interface BuildingInfo { id: string; name: string | null; kind: BuildingKind; core: boolean; centroid: XZ; footprint: readonly XZ[]; look: { wall: string; source: LookSource } }

export interface WorldQuery {
  /**
   * Height (world y, metres) of the surface at a point, raised sidewalks and
   * bridge decks included; clamped to the edge outside the terrain. Where a
   * deck passes over the ground: without fromY the highest surface; with it,
   * the highest one at most STEP_UP (0.5 m) above fromY, so something under
   * a bridge stays under it (spec 5.9).
   */
  heightAt(x: number, z: number, fromY?: number): number;
  readonly buildings: readonly BuildingInfo[];
  /** The building whose footprint contains the point (the smallest one when they nest), or null. */
  buildingAt(x: number, z: number): BuildingInfo | null;
  /** The buildings whose footprints' bounding boxes meet the rectangle (world metres). */
  buildingsIn(minX: number, minZ: number, maxX: number, maxZ: number): BuildingInfo[];
  /** Data licence lines that must be shown in the game. */
  readonly attribution: readonly string[];
  /** The walkable polygon (spec 5.10), metres, clockwise from NW. */
  readonly playArea: readonly XZ[];
  /** Whether a point lies inside the walkable polygon. */
  inPlayArea(x: number, z: number): boolean;
  /**
   * Holds the buildings' switching between their full and simplified bodies (design doc 5.16.7), for tools that change
   * the building meshes themselves (the frame-rate bench): until the returned function is called, no block's
   * visibility, material or fade changes. Once released, every block is set again on the next frame, from where the
   * camera then stands, without a fade.
   */
  holdDetail(): () => void;
  /** What light bounces off, for whoever traces it (the environment, at the ultra tier). */
  lightBodies(): LightBodies;
}

/**
 * Triangles that send light back: three floats a corner; three corners a triangle, facing out; and each triangle's colour
 * (packAlbedo), windows drawn on it mixed in. For whoever shows them rather than their light: `drawn`, two numbers a
 * triangle, says what is on it. (0, 0) nothing; (n, 0) the windows of the n-th wall of `walls`, counted from 1;
 * (n with its highest bit set, seed) it is itself glass, the n-th window of the building with this seed.
 */
export interface LightMesh {
  position: Float32Array; index: Uint16Array | Uint32Array; colour: Uint32Array;
  drawn?: Uint32Array;
  /**
   * Twelve floats a wall. Its grid of windows at a point: across, x times the first and z times the second and the third;
   * up, y times the fifth and the sixth. The fourth is its building's seed, the seventh how dark the glass is in `colour`,
   * and the last four the window's place in a cell of the grid: least and greatest across and up, each from 0 to 1.
   */
  walls?: Float32Array;
}

export interface LightBodies {
  /** The simplified bodies of all buildings, the ground, the bridges, the hedges and the trees' trunks, one piece a call: together they are over a million triangles. */
  readonly meshes: readonly (() => LightMesh)[];
  /** The trees' crowns, as eight floats each: the middle and the radius, half the height, and the leaves' colour. */
  crowns(): Float32Array;
  /** The street lamps, as eight floats each: where the light sits and how far it reaches, its colour, and its strength in candela. */
  lamps(): Float32Array;
}

/** A lamp: where its light sits (world metres). `tall` is a street light on an arm; otherwise a post lamp's globe. */
export interface LampSite { x: number; y: number; z: number; tall: boolean }

export interface SceneryOptions {
  /** Whether it casts a shadow (default true). False for flat things lying on the ground. */
  cast?: boolean;
  /**
   * Whether it moves (default false): its place is read again every frame, where a fixed thing's is read once. It
   * casts into the near shadow map, as with `nearShadow`.
   */
  moving?: boolean;
  /** Casts into the near shadow map instead of the cached one (people, vehicles): every mesh under it goes on MOVER_LAYER. Implied by `moving`. */
  nearShadow?: boolean;
}

/**
 * How anything a module draws joins the scene so that the lighting carries it (design doc 5.16.13): cars, people,
 * street furniture, new lamps. The object's surfaces are physically based materials in their own colours; light
 * sources inside it are marked with `emitter` (core/lighting-contract.ts) before it is added.
 */
export interface Scenery {
  /**
   * Adds `object` to the scene: it takes and casts the key light's shadow, and wet ground shows it mirrored while it
   * stands within the quality tier's mirror range of the camera. Returns a function that takes it out again.
   */
  add(object: Object3D, options?: SceneryOptions): () => void;
  /**
   * Lamps that come on with the street lights: each gets the glowing lens and the halo in the haze, the nearest few
   * to the camera light the ground for real, and the rest are painted on in the distance. The lamp's post or body is
   * the caller's own object (see `add`). Returns a function that takes these lamps out again.
   */
  addLamps(sites: readonly LampSite[]): () => void;
  /** A crowd drawn in batches (src/npc/): one object, never culled by range, on MOVER_LAYER, casting into the near map. */
  addCrowd(object: Object3D): () => void;
}

declare module '../core/services.ts' {
  interface Services {
    world: WorldQuery;
    scenery: Scenery;
    /** What people bump into (design doc 5.22): whoever adds something to the scenery that stands in the way says so here. */
    solids: SolidRegistry;
  }
}

declare module '../core/events.ts' {
  interface GameEvents {
    /** skylineDistance: metres from the origin to the middle of the distant skyline (median of its parts), 0 without one. */
    'world:ready': { buildingCount: number; skylineDistance: number };
  }
}
