import type { WindowHead } from '../facade-windows.ts';
import type { WallSurface } from '../wall-surface.ts';
import type { FacadeStyle } from './palette.ts';
import type { LocalXZ, RoofPart } from './profile.ts';

/** The format of a street profile entry (src/world/streets/<block-face>.ts), and what its materials draw as. */
export type StreetMaterial = 'brick' | 'stone' | 'concrete' | 'plain' | 'glass'
  | 'painted-brick' | 'rough-stone' | 'stucco' | 'siding' | 'shingle' | 'fishscale' | 'panel' | 'metal';
export const STREET_MATERIALS: readonly StreetMaterial[] = [
  'brick', 'stone', 'concrete', 'plain', 'glass', 'painted-brick', 'rough-stone', 'stucco', 'siding', 'shingle', 'fishscale', 'panel', 'metal',
];
/** Per material: the facade style (the layer: the default windows and how dark their reveals are) and the wall surface pattern. */
const MATERIAL_LOOKS: Record<StreetMaterial, { style: FacadeStyle; surface: WallSurface }> = {
  brick: { style: 'brick', surface: 'brick' },
  stone: { style: 'stone', surface: 'stone' },
  concrete: { style: 'concrete', surface: 'none' },
  plain: { style: 'plain', surface: 'none' },
  glass: { style: 'glass', surface: 'none' },
  'painted-brick': { style: 'brick', surface: 'painted-brick' },
  'rough-stone': { style: 'stone', surface: 'rough-stone' },
  stucco: { style: 'plain', surface: 'stucco' },
  siding: { style: 'plain', surface: 'siding' },
  shingle: { style: 'plain', surface: 'shingle' },
  fishscale: { style: 'plain', surface: 'fishscale' },
  panel: { style: 'concrete', surface: 'panel' },
  metal: { style: 'concrete', surface: 'metal' },
};
/** What a material draws as: its facade style and wall surface. */
export function materialOf(m: StreetMaterial): { style: FacadeStyle; surface: WallSurface } {
  return { ...MATERIAL_LOOKS[m] };
}
/**
 * A window: `head` is the shape of its top (flat by default). `shape` is the old way to say it: 'arch' is a round head;
 * checkStreetEntry reports it, asking for `head`.
 */
export interface WindowSpec { width: number; height: number; head?: WindowHead; shape?: 'rect' | 'arch' }
/**
 * One band of the walls, bottom up; `to` is metres above the wall's ground, the last band runs to the top.
 * `mortar` ('#rrggbb') colours the joints of the band's surface (brick, stone, panels); without it they are a darker wall.
 */
export interface BandSpec { to?: number; material?: StreetMaterial; colour?: string; mortar?: string; window?: WindowSpec | 'none'; floor?: number; spacing?: number; firstSill?: number }
export interface SignSpec { text: string; colour: string; textColour: string; font?: 'sans' | 'serif'; weight?: 'regular' | 'bold' }
/**
 * A door. In `door` (the archetype's one door) only at, width, height, colour and shape are drawn, and a number `at` is
 * metres from the main street wall's left end (seen from the street) to the door's centre; in `doors` every field is
 * drawn (street-doors.ts) and a number `at` counts from the street frontage's left end. Colours are '#rrggbb'.
 */
export interface DoorSpec {
  at: 'left' | 'centre' | 'right' | number; width?: number; height?: number; colour?: string;
  shape?: 'rect' | 'arch';                 // kept; 'arch' = head 'round'
  head?: WindowHead; recess?: number;      // m the jambs stand out; 0.25 by default, 0 for none
  glazed?: boolean; panels?: number;       // a glass upper part, or raised panels in two columns (rows given)
  transom?: number; sidelights?: number;   // m: the height of a glazed strip over the door, the width of one at each side
  surround?: { kind: 'pilasters' | 'hood' | 'pediment'; colour?: string };
}
/**
 * One window of a floor on the street walls, drawn as real geometry (street-windows.ts): a patch with its own shader
 * window, a frame, a sill and a lintel. Colours are '#rrggbb'; `frame` and `lintel` default to the floor's, then to the
 * entry's trim; `lintel: 'none'` draws none.
 */
export interface WindowAt {
  at: number;            // m from the frontage's left end (seen from the street) to the window's centre
  width: number; height: number;
  sill?: number;         // m above the floor's bottom; the floor's sill by default
  head?: WindowHead; panes?: [number, number];   // [columns, rows] of glazing bars; none by default
  shutters?: string; frame?: string; lintel?: string | 'none';
}
/** `count` windows spread over the whole street frontage: it is cut into `count` equal cells, a window in the middle of each. */
export interface WindowRow { count: number; width: number; height: number; head?: WindowHead; panes?: [number, number]; shutters?: string }
/** One floor of the street walls, bottom up; `sill` (m above the floor's bottom) is 0.9 by default. */
export interface FloorSpec { height: number; sill?: number; windows: WindowAt[] | WindowRow; frame?: string; lintel?: string | 'none' }
/**
 * Mouldings along the street walls, drawn as geometry (street-mouldings.ts). Colours are '#rrggbb' and default to the
 * entry's trim; sizes (m) default to the plan's table. Heights count from the street wall's ground.
 */
export interface MouldingsSpec {
  /**
   * A cornice 0.5 m tall, 0.35 m out, along the top of every street wall. `brackets` hang under it (0.15 m wide, 0.3 m
   * tall and out): a whole number is how many, spread evenly along the frontage with one at each end; 'bays' puts one on each side of every window of the
   * entry's top written floor, or, without `floors`, on every boundary between window columns.
   */
  cornice?: { colour?: string; height?: number; out?: number; brackets?: number | 'bays' };
  /** String courses 0.15 m tall, 0.05 m out, round the street walls; `at`: m above the wall's ground to the course's bottom. */
  courses?: { at: number; height?: number; out?: number; colour?: string }[];
  /**
   * Pilasters 0.4 m wide, 0.1 m out: at the frontage's two 'ends', on the boundaries between the window columns ('bays':
   * midway between the windows of the lowest written floor, else at the shader's column boundaries), or at numbers: m from
   * the frontage's left end (seen from the street) to a pilaster's centre. `from` and `to` are m above the wall's ground;
   * they default to the ground and to the wall's top (or the cornice's bottom).
   */
  pilasters?: { at: 'ends' | 'bays' | number[]; width?: number; out?: number; colour?: string; from?: number; to?: number };
  /** Quoins up both ends of the frontage: blocks `height` (0.3 m) tall, `width` (0.45 m) wide alternating with ones two thirds as wide, 0.02 m out. */
  quoins?: { colour?: string; width?: number; height?: number };
  /** A plinth at the foot of every street wall, `height` m tall. */
  plinth?: { height: number; colour?: string; out?: number };
}
/** The roof shapes a street entry may set (street-roof.ts). */
export type StreetRoofShape = 'front-gable' | 'side-gable' | 'hipped' | 'mansard' | 'flat' | 'false-front';
/**
 * The roof of the part with the main street wall, in place of the pack's (street-roof.ts). Colours are '#rrggbb'; the
 * roof's own colour stays the entry's `roof`.
 */
export interface RoofShapeSpec {
  shape: StreetRoofShape;
  eave?: number;        // m above the street wall's ground; the pack's eave (flat: the part's top) by default
  pitch?: number;       // degrees
  gableFill?: StreetMaterial; gableColour?: string;   // the main gable triangles (front-gable, side-gable)
  /** Front gables on the roof: `at` m from the frontage's left end (seen from the street) to the gable's centre; `depth` (m back from the street wall) is `width` by default. */
  gables?: { at: number; width: number; depth?: number; pitch?: number; fill?: StreetMaterial; colour?: string }[];
  mansard?: { height?: number; inset?: number };
  falseFront?: { height: number; outline?: 'flat' | 'stepped' | 'curved' };
}
/** One entry per archetype; every file under appearance/archetypes/ adds its own entry with `declare module`. */
export interface ArchetypeTypes {}
export interface StreetEntryBase {
  osm: string;             // building id in the pack
  /** A point on the wall facing the street, building-local like a profile's points. The nearest wall is the street wall, and so are walls in line with it and facing the same way. */
  front: LocalXZ;
  note?: string;
  wall?: string; roof?: string; trim?: string; glass?: string;   // '#rrggbb'
  material?: StreetMaterial;
  bands?: BandSpec[];      // replace the archetype's default bands
  bays?: number;           // window columns on the street wall; without it, `spacing` decides
  door?: DoorSpec;
  /** The street doors, drawn as geometry (street-doors.ts); replaces `door`. The first stands where the archetype puts its door's steps and porch. */
  doors?: DoorSpec[];   // replaces `door`; a number `at` here counts from the frontage's left end
  parts?: RoofPart[];
  /**
   * The street walls' windows, floor by floor, as real geometry: where floors are written the street walls have no shader
   * windows (their surface stays); above them the shader's windows go on.
   */
  floors?: FloorSpec[];   // bottom up, from `floorsFrom` m above the street wall's ground
  floorsFrom?: number;    // 0 by default; an archetype may set its own default (ArchetypeDef.floorsFrom)
  /** Cornice, string courses, pilasters, quoins and plinth along the street walls (street-mouldings.ts). */
  mouldings?: MouldingsSpec;
  /** The roof's shape, gables, mansard or false front (street-roof.ts); `roof` stays the roof's colour. */
  roofShape?: RoofShapeSpec;
}
export type StreetEntry = { [K in keyof ArchetypeTypes]: { archetype: K } & StreetEntryBase & ArchetypeTypes[K] }[keyof ArchetypeTypes];
