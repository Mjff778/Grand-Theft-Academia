import { Color, DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three';
import type { FacadeStyle } from './appearance/palette.ts';
import { FACADE_SCALE, FACADE_STYLES } from './facade-texture.ts';
import { FACADE_WINDOWS, WINDOW_HEADS, type WindowHead, type WindowRect } from './facade-windows.ts';
import { STYLE_SURFACE, WALL_SURFACES, type WallSurface } from './wall-surface.ts';

/**
 * Most window grids one table holds (entries, the six style defaults included): the texture's height, within the 8192
 * texels a WebGL2 device gives in practice. The street profiles use about 3 a building, so 1,274 of them take about half.
 */
export const GRID_CAPACITY = 8192;

/**
 * The shader windows of a stretch of wall: a tile `bay` m wide and `floor` m tall, with one window in it (fractions of
 * the tile, x across, y up; null = none), its head the shape `head` (facade-windows.ts); and the wall's surface pattern
 * (wall-surface.ts), its joints in the `mortar` colour ('#rrggbb') or, when null, a darker shade of the wall.
 */
export interface FacadeGrid { bay: number; floor: number; window: WindowRect | null; head: WindowHead; surface: WallSurface; mortar: string | null }

/** A style's own grid: FACADE_SCALE and FACADE_WINDOWS, square heads, the style's surface (STYLE_SURFACE), no mortar colour. */
export function styleGrid(style: FacadeStyle): FacadeGrid {
  return { ...FACADE_SCALE[style], window: FACADE_WINDOWS[style], head: 'flat', surface: STYLE_SURFACE[style], mortar: null };
}

/**
 * The twelve floats an entry stores: (bay, floor, head, 0), the head as its number in WINDOW_HEADS, the window (x0, y0, x1, y1), all −1 for none, and
 * (surface number in WALL_SURFACES, mortar r, g, b) with the mortar as a linear colour, like the vertex colours, r = −1 for none.
 */
function texels(grid: FacadeGrid): number[] {
  const w = grid.window;
  const surface = Math.max(0, WALL_SURFACES.indexOf(grid.surface));
  const mortar = grid.mortar === null ? [-1, 0, 0] : new Color(grid.mortar).toArray();
  return [grid.bay, grid.floor, WINDOW_HEADS.indexOf(grid.head), 0, ...(w ? [w.x0, w.y0, w.x1, w.y1] : [-1, -1, -1, -1]), surface, ...mortar];
}

/** Floats per entry: three RGBA texels. */
const ENTRY_FLOATS = 12;

/** Dedup key: the values as the texture stores them (float32), so grids that only differ below that precision share an id. */
const keyOf = (grid: FacadeGrid): string => JSON.stringify(texels(grid).map(Math.fround));

/**
 * Every window grid the buildings use, as a float texture the building shader looks up by the `facadeGrid` vertex
 * attribute (texelFetch): entry i is row i, three texels wide (see texels). Entries 0–5 are the FACADE_STYLES defaults in
 * that order, so a wall's style layer is also its default grid id. Equal grids share one entry.
 */
export class FacadeGridTable {
  readonly texture: DataTexture;
  private readonly capacity: number;
  private readonly warn: (msg: string) => void;
  private readonly data: Float32Array;
  private readonly ids = new Map<string, number>();
  private readonly grids: FacadeGrid[] = [];
  private count = 0;
  private warned = false;

  constructor(capacity = GRID_CAPACITY, warn: (msg: string) => void = (msg) => console.warn(msg)) {
    if (capacity < FACADE_STYLES.length) throw new Error(`FacadeGridTable: capacity ${capacity} is below the ${FACADE_STYLES.length} style grids`);
    this.capacity = capacity;
    this.warn = warn;
    this.data = new Float32Array(ENTRY_FLOATS * capacity);
    this.texture = new DataTexture(this.data, ENTRY_FLOATS / 4, capacity, RGBAFormat, FloatType);
    this.texture.minFilter = NearestFilter;
    this.texture.magFilter = NearestFilter;
    this.texture.generateMipmaps = false;
    for (const style of FACADE_STYLES) this.add(styleGrid(style));
    this.texture.needsUpdate = true;
  }

  /** Number of entries in use. */
  get size(): number {
    return this.count;
  }

  /** The window of the grid with this id, or null when it has none. */
  windowOf(id: number): WindowRect | null {
    return this.grids[id]?.window ?? null;
  }

  /** The grids with ids from `id` on, in order: what a table filled in a worker has gained since it was last asked. */
  from(id: number): FacadeGrid[] {
    return this.grids.slice(id);
  }

  /**
   * The id of `grid`, adding it when it is new. When the table is full, a new grid gets `fallback`'s default id
   * instead (an unknown style: 'blank'), with one warning per table.
   */
  idOf(grid: FacadeGrid, fallback: FacadeStyle): number {
    const known = this.ids.get(keyOf(grid));
    if (known !== undefined) return known;
    if (this.count >= this.capacity) {
      if (!this.warned) {
        this.warned = true;
        this.warn(`FacadeGridTable: all ${this.capacity} window grids are in use; further walls fall back to their style's windows`);
      }
      const index = FACADE_STYLES.indexOf(fallback);
      return index >= 0 ? index : FACADE_STYLES.indexOf('blank');
    }
    const id = this.add(grid);
    this.texture.needsUpdate = true;
    return id;
  }

  private add(grid: FacadeGrid): number {
    const id = this.count++;
    this.grids.push(grid);
    this.data.set(texels(grid), id * ENTRY_FLOATS);
    this.ids.set(keyOf(grid), id);
    return id;
  }
}
