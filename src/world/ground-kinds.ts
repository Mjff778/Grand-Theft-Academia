/**
 * The kinds of ground the play area is cut into (design doc 5.19), shared by the pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 *
 * The order is the index the `ground` vertex attribute stores. The ground pack names its kinds itself, so a pack
 * built before a kind was added still loads; a pack holding a name that is not listed here is refused.
 */

/**
 * Road-level ground lies this far below the terrain; everything else lies on it. The kerb's height.
 * The one exception is a dropped kerb: the pack lists the points where ground of a high kind comes down to road
 * level (GroundTile.dips), and the ground slopes between them and its other corners.
 */
export const ROAD_DROP = 0.15;

/** `low`: at road level (terrain − ROAD_DROP). `high`: on the terrain. */
export type GroundLevel = 'low' | 'high';

/** What a ground kind is to someone moving over it (the classes later steps ask for). */
export type GroundSurface = 'road' | 'parking' | 'sidewalk' | 'path' | 'grass' | 'other';

export interface GroundKindDef { readonly name: string; readonly level: GroundLevel; readonly surface: GroundSurface }

export const GROUND_KIND_DEFS = [
  // Road level.
  { name: 'road', level: 'low', surface: 'road' },           // carriageways of arterials and streets, with their apron
  { name: 'lane', level: 'low', surface: 'road' },           // kerbed service roads and parking aisles
  { name: 'parking', level: 'low', surface: 'parking' },     // parking lots
  { name: 'water', level: 'low', surface: 'other' },         // pools and ponds
  // On the terrain.
  { name: 'sidewalk', level: 'high', surface: 'sidewalk' },  // the city's sidewalks
  { name: 'path', level: 'high', surface: 'path' },          // footpaths in concrete, or of unknown surface
  { name: 'path-asphalt', level: 'high', surface: 'path' },  // asphalt footpaths, cycle tracks
  { name: 'path-pavers', level: 'high', surface: 'path' },   // footpaths in unit pavers, setts or brick
  { name: 'path-gravel', level: 'high', surface: 'path' },   // stone dust, gravel, earth paths
  { name: 'steps', level: 'high', surface: 'path' },
  { name: 'plaza', level: 'high', surface: 'other' },        // paved squares in concrete or stone slabs
  { name: 'plaza-pavers', level: 'high', surface: 'other' }, // paved squares in unit pavers
  { name: 'court', level: 'high', surface: 'other' },        // hard sports courts
  { name: 'grass', level: 'high', surface: 'grass' },        // lawns
  { name: 'garden', level: 'high', surface: 'grass' },       // parks and gardens, whatever their lawns and paths leave
  { name: 'pitch', level: 'high', surface: 'grass' },        // sports turf
  { name: 'wood', level: 'high', surface: 'grass' },         // woodland floor
  { name: 'bed', level: 'high', surface: 'other' },          // planting beds: flowers, shrubs
  { name: 'base', level: 'high', surface: 'other' },         // ground nothing maps, on commercial or unknown land: plain hardscape
  { name: 'alley', level: 'high', surface: 'road' },         // back alleys: flush with the yards and garages along them
  { name: 'driveway', level: 'high', surface: 'road' },      // private driveways: flush with the ground beside them
  { name: 'ramp', level: 'high', surface: 'sidewalk' },      // sidewalk sloping down to a dropped kerb (GroundTile.dips)
  { name: 'yard', level: 'high', surface: 'grass' },         // ground nothing maps on residential land: front and back yards
  { name: 'forecourt', level: 'high', surface: 'other' },    // ground nothing maps on campus and institutional land: paving
  // Runtime only: never in the pack.
  { name: 'kerb', level: 'high', surface: 'other' },         // kerb stones and the walls under them
] as const satisfies readonly GroundKindDef[];

export type GroundKind = (typeof GROUND_KIND_DEFS)[number]['name'];

/** Kind names in stored order. */
export const GROUND_KINDS: readonly GroundKind[] = GROUND_KIND_DEFS.map((d) => d.name);

/** Kinds the game adds itself; the pipeline never writes them. */
export const RUNTIME_GROUND_KINDS: readonly GroundKind[] = ['kerb'];

/** Kinds a ground pack may hold, in stored order. */
export const PACK_GROUND_KINDS: readonly GroundKind[] = GROUND_KINDS.filter((k) => !RUNTIME_GROUND_KINDS.includes(k));

const DEF_BY_NAME: ReadonlyMap<string, GroundKindDef> = new Map(GROUND_KIND_DEFS.map((d) => [d.name, d]));

export function groundKindDef(kind: GroundKind): GroundKindDef {
  return DEF_BY_NAME.get(kind)!;
}

/** The kind's index in GROUND_KINDS: what the `ground` vertex attribute stores. */
export function groundKindIndex(kind: GroundKind): number {
  return GROUND_KINDS.indexOf(kind);
}

/** Metres above the terrain a kind's surface lies: −ROAD_DROP for road-level kinds, 0 for the rest (dropped kerbs aside: GroundTile.dips). */
export function groundLift(kind: GroundKind): number {
  return groundKindDef(kind).level === 'low' ? -ROAD_DROP : 0;
}

/**
 * The vertex attribute ground meshes carry, three floats, the same at every vertex of a polygon: the kind's index; a
 * random number in [0, 1); and the polygon's direction, the angle in radians from the street grid's axes
 * (surface-nodes.ts ALONG, ACROSS) to the way its edges run (ground-direction.ts), which the materials turn the looks'
 * coordinates by, so joints and bonds follow the ground they lie on. It is in [−π/4, π/4), 0 where the edges agree on
 * no direction; a ramp's is that of its dropped kerb, in [−π/2, π/2).
 */
export const GROUND_ATTRIBUTE = 'ground';

/**
 * A second vertex attribute every ground mesh carries, one float: 0 on ordinary ground. Narrow strips are laid
 * over the ground along two kinds of line: along a kerb on its road side (the gutter) and along a lawn's edge on
 * its lawn side (the fringe). A strip carries the kind of the ground it lies on, and this attribute runs from 1
 * on the line to 0 at the strip's other side, so that kind's look can draw by the distance to the kerb or to the
 * paving and comes out as the plain ground where the strip ends.
 */
export const GROUND_EDGE_ATTRIBUTE = 'edge';
