/**
 * World pack format, shared by the pipeline (tools/) and the game.
 * Plain TypeScript only: no three.js, no Vite-only features.
 */
import type { XZ } from './ring.ts';

export type RoadKind = 'arterial' | 'street' | 'service' | 'path' | 'cycleway' | 'steps';
export type AreaKind = 'water' | 'wood' | 'park' | 'grass' | 'pitch' | 'parking' | 'paving' | 'sidewalk' | 'flowerbed' | 'shrubs';
export type BuildingKind = 'academic' | 'residential' | 'commercial' | 'religious' | 'other';

export const WORLD_PACK_VERSION = 6;

/** Integer decimetres [x0, z0, x1, z1, …]; outer rings positive, holes negative; no closing duplicate. */
export type FlatRing = number[];

/** Metres → integer decimetres. */
export function toFlat(ring: readonly XZ[]): FlatRing {
  const out: FlatRing = [];
  for (const [x, z] of ring) out.push(Math.round(x * 10), Math.round(z * 10));
  return out;
}

/** Integer decimetres → metres (division, so values are the nearest decimal). */
export function fromFlat(flat: readonly number[]): XZ[] {
  const out: XZ[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]! / 10, flat[i + 1]! / 10]);
  return out;
}

/** A roof face vertex: x, z in metres and d = how far in from the footprint edge, in metres. */
export type XZD = readonly [x: number, z: number, d: number];

export type RoofShape = 'gabled' | 'hipped' | 'pyramidal' | 'mansard';
/**
 * A part's pitched roof (spec 5.11). eave and rise in decimetres; eave counts from the building's baseY like `top`.
 * ridge: rect-like gabled roofs only. faces: irregular footprints only, one polygon per footprint edge, flat
 * (x, z, d) triplets in decimetres, d = distance in from the footprint edge (the skeleton's time).
 */
export interface PackRoof { shape: RoofShape; source: 'osm' | 'dsm' | 'kind' | 'street'; eave: number; rise: number; ridge?: 'long' | 'short'; faces?: number[][] }
/** base/top: decimetres relative to the building's baseY. roof: absent = flat. */
export interface PackPart { ring: FlatRing; holes: FlatRing[]; base: number; top: number; roof?: PackRoof }
/** Raw OSM appearance values: trimmed, lower-cased, first value of a `;` list. Only keys that were tagged. */
export interface PackLook { colour?: string; material?: string; roofColour?: string; roofMaterial?: string; roofShape?: string }
/**
 * baseY: world y in decimetres. core: the centroid lies within CORE_MARGIN of the play polygon.
 * campus: inside the campus area or tagged with the campus's operator (spec 5.11).
 * look: omitted when the building carries no appearance tags.
 */
export interface PackBuilding {
  id: string; name: string | null; kind: BuildingKind; core: boolean; campus: boolean; baseY: number; footprint: FlatRing; parts: PackPart[];
  look?: PackLook;
}
/** width and points in decimetres. bridge: index into `bridges` when the line is drawn on that deck, not on the ground. */
export interface PackLine { kind: RoadKind; width: number; points: number[]; bridge?: number }
/** bridge: index into `bridges` when the area lies on that deck, not on the ground. */
export interface PackArea { kind: AreaKind; ring: FlatRing; holes: FlatRing[]; bridge?: number }
/**
 * A road bridge deck (spec 5.9), lengths in decimetres. points: the deck
 * centreline (the OSM bridge way); left / right: the deck's edges, distance
 * to the left / right of travel along `points`; open: where the opening under
 * the deck starts and ends, distance along the centreline (abutments fill the
 * rest of the space under the deck); skew: degrees the abutment faces turn
 * from square across the deck, to run along the road below (positive: the
 * faces move forward along the deck towards its right).
 */
export interface PackBridge { osm: string; points: number[]; left: number; right: number; open: [number, number]; skew: number }
/**
 * Tree look, chosen from the species: crown shape and leaf colour.
 * broad: round crown; light: airy yellow-green (honey locust, birch); dark: dense (Norway maple, linden);
 * purple: purple leaves (Crimson King maple, plum); conifer / blue: cone (spruce, pine, cedar);
 * columnar: narrow upright; small: flowering ornamentals (pear, crabapple, lilac).
 */
export const TREE_FORMS = ['broad', 'light', 'dark', 'purple', 'conifer', 'blue', 'columnar', 'small'] as const;
export type TreeForm = (typeof TREE_FORMS)[number];
/** Values in a pack's `trees` array per tree. */
export const TREE_STRIDE = 4;

/**
 * Paint on the road, as a centreline the runtime turns into stripes:
 * centre: double yellow between opposing traffic; lane: dashed white between lanes going the same way;
 * edge: solid white beside a bike lane; crossing: zebra crosswalk; stop: stop bar across the lanes;
 * tram: a pair of streetcar rails (track centreline).
 */
export type MarkingKind = 'centre' | 'lane' | 'edge' | 'crossing' | 'stop' | 'tram';
/** points in decimetres; width (decimetres) only for crossings and stop bars, which span the road; bridge as in PackLine. */
export interface PackMarking { kind: MarkingKind; points: number[]; width?: number; bridge?: number }

/**
 * Street furniture. lamp: 0 a short post-top lamp, 1 a tall street light with an arm;
 * bike-rack and bike-share: size is the number of bikes; bench and bin: size 0.
 */
export type PropKind = 'lamp' | 'bench' | 'bin' | 'bike-rack' | 'bike-share';
export const PROP_KINDS: readonly PropKind[] = ['lamp', 'bench', 'bin', 'bike-rack', 'bike-share'];
/** Values in each `props` array per item: x, z (decimetres), facing (degrees, 0 = north, counter-clockwise like yaw), size. */
export const PROP_STRIDE = 4;

/** A hedge along `points`; all values in decimetres. */
export interface PackHedge { width: number; height: number; points: number[] }

export type BarrierKind = 'construction' | 'police' | 'filming' | 'fire' | 'ambulance' | 'fence';
/** A closure stands this far (m) outside the boundary crossing it closes. */
export const BARRIER_SETBACK = 2;
/** The boundary fence stops this far (m) beyond half an exit's width; the closure reaches out to meet it. */
export const EXIT_FENCE_MARGIN = 1;
/** One closed exit (spec 5.10); decimetres. facing: degrees, 0 = north, counter-clockwise (as props): the way's outward direction. width: across the way. */
export interface PackBarrier { kind: BarrierKind; x: number; z: number; facing: number; width: number }
/** What a construction-site fence is made of (spec 5.17). */
export type SiteFenceKind = 'chain-link';
export const SITE_FENCE_KINDS: readonly SiteFenceKind[] = ['chain-link'];
/** A construction-site fence along `points` (x, z pairs, decimetres), an open polyline (spec 5.17). */
export interface PackSiteFence { kind: SiteFenceKind; points: number[] }
/** A distant tall building: ring in decimetres, base = world y of its foot (dm), top = height above the foot (dm). */
export interface PackSkyline { ring: FlatRing; base: number; top: number }
/** A far landmark drawn beyond the pack (decimetres; base = world y of its foot). */
export interface PackFarLandmark { id: 'cn-tower'; x: number; z: number; base: number }

/** World y = stored value × scale; altitude above sea level = y + baseElevation. */
export interface PackTerrain { file: string; size: number; spacing: number; baseElevation: number; scale: number }

export interface WorldPack {
  version: typeof WORLD_PACK_VERSION;
  origin: { lat: number; lon: number };
  /** Terrain and coarse ground cover ±halfSize metres. */
  halfSize: number;
  /** The walkable polygon (spec 5.10), decimetres, clockwise from NW. */
  play: FlatRing;
  /** The fine ground frame, metres: centre and half side. */
  ground: { cx: number; cz: number; halfSize: number };
  terrain: PackTerrain;
  attribution: string[];
  buildings: PackBuilding[]; lines: PackLine[]; areas: PackArea[];
  /** TREE_STRIDE values per tree: x, z (decimetres), trunk diameter at breast height (cm, 0 = unknown), TREE_FORMS index. */
  trees: number[];
  markings: PackMarking[];
  /** PROP_STRIDE values per item, one array per kind. */
  props: Record<PropKind, number[]>;
  hedges: PackHedge[];
  bridges: PackBridge[];
  /** Closed exits along the play area's edge. */
  barriers: PackBarrier[];
  /** 4 values per fence segment: x1, z1, x2, z2 (decimetres). */
  fences: number[];
  /** Construction-site fences (tools/world-pipeline/sites/, spec 5.17); packs built before 2026-12-11 have none. */
  siteFences?: PackSiteFence[];
  skyline: PackSkyline[];
  farLandmarks: PackFarLandmark[];
}
