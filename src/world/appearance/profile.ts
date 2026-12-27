import type { WallSurface } from '../wall-surface.ts';
import type { LookOverrides } from './look.ts';

/** Types only: the format of a building profile (src/world/profiles/<slug>.ts). */
export type Side = 'n' | 'e' | 's' | 'w';
export type WindowShape = 'rect' | 'arch' | 'pointed' | 'round';
/** Building-local metres from the footprint centroid: x east, z south. */
export type LocalXZ = readonly [x: number, z: number];
export interface WallSelector {
  sides?: Side[];          // walls whose outward normal faces these directions; default all
  parts?: LocalXZ[];       // only parts that contain one of these points; default all
  walls?: LocalXZ[];       // only the wall nearest to each point (sides is ignored then)
  minLength?: number;      // default 2 m
}
/** Where heights on a wall count from: 'ground' (default) = the ground at the wall's middle, never below the part's base; 'base' = the part's base. */
export type Datum = 'ground' | 'base';
export interface FacadeRule extends WallSelector {
  window: { shape: WindowShape; width: number; height: number; spacing: number; margin?: number /* default 1 m */ };
  firstSill: number;       // height of the lowest row of sills above this wall's ground
  floorHeight: number;     // distance between two rows of sills
  rows?: number;           // default: as many rows as fit with 0.6 m left at the top
  add?: boolean;           // true: add these windows to the wall's earlier rules, replacing only the windows they overlap
  datum?: Datum;           // what firstSill counts from; default 'ground'
}
/** Paints the walls it selects, e.g. a stone entrance on a brick building. */
export interface WallColour extends WallSelector { colour: string }   // '#rrggbb'
export interface DoorSpec { wall: LocalXZ; width: number; height: number; shape: WindowShape }
/** One entry per kind of roof part; every file under appearance/parts/ adds its own entry with `declare module`. */
export interface RoofPartTypes {}
export interface RoofPartBase {
  colour?: string;   // '#rrggbb'
  /** m from the building's walls a part in its grounds may stand (a gate at the street); without it the check allows POINT_TOLERANCE. */
  reach?: number;
}
export type RoofPart = { [K in keyof RoofPartTypes]: { type: K } & RoofPartBase & RoofPartTypes[K] }[keyof RoofPartTypes];
export interface BuildingProfile extends LookOverrides {
  osm: string;             // building id in the pack, e.g. 'w8032167'
  name: string;
  facades?: FacadeRule[];  // when several rules select one wall, the later rule wins (unless it has `add`)
  doors?: DoorSpec[];
  wallColours?: WallColour[];   // when several entries select one wall, the later one wins
  roofParts?: RoofPart[];
  /** The walls' surface pattern, drawn at true scale (wall-surface.ts); without it the walls are as before. */
  surface?: WallSurface;
  /** '#rrggbb': the colour of the surface's joints (brick, stone, panels); only with `surface`. Default: a darker wall. */
  mortar?: string;
}
