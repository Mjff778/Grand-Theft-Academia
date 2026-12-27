import { Color } from 'three';
import type { WallBand, WallBandsOf } from '../building-geometry.ts';
import { styleGrid, type FacadeGrid, type FacadeGridTable } from '../facade-grid.ts';
import { FACADE_SCALE, FACADE_STYLES } from '../facade-texture.ts';
import { FACADE_WINDOWS, WINDOW_HEADS, type WindowHead, type WindowRect } from '../facade-windows.ts';
import { STYLE_SURFACE, type WallSurface } from '../wall-surface.ts';
import type { PackBuilding } from '../pack-format.ts';
import type { XZ } from '../ring.ts';
import type { ArchetypeContext, ArchetypeDef } from './archetype-registry.ts';
import { jitterOf } from './baseline.ts';
import { wallGround } from './decorate.ts';
import type { Look } from './look.ts';
import { parseColour, type FacadeStyle } from './palette.ts';
import { POINT_TOLERANCE } from './profiles.ts';
import { MAX_REPEAT } from './primitives.ts';
import { materialOf, STREET_MATERIALS, type ArchetypeTypes, type StreetEntry, type StreetMaterial } from './street-profile.ts';
import { entryRoof } from './street-roof.ts';
import { buildingWalls, isPoint, nearestWall, resolveBuilding, toWorld } from './walls.ts';
import type { Wall } from './walls.ts';

/** A wall facing within this many degrees of the street wall's way, with both ends within FRONT_OFFSET m of its line, is a street wall too. */
export const FRONT_ANGLE = 5;
export const FRONT_OFFSET = 0.5;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const positive = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined);
const nonNegative = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
/** A StreetMaterial's style and surface (materialOf); anything else counts as absent. */
export const materialLook = (v: unknown): { style: FacadeStyle; surface: WallSurface } | undefined => (STREET_MATERIALS.includes(v as StreetMaterial) ? materialOf(v as StreetMaterial) : undefined);
/** A StreetMaterial's facade style (painted brick draws on the brick layer, and so on); anything else counts as absent. */
export const materialStyle = (v: unknown): FacadeStyle | undefined => materialLook(v)?.style;
/** A colour field as '#rrggbb', or undefined when it is absent or not a colour. */
export const colourField = (v: unknown): string | undefined => (typeof v === 'string' ? parseColour(v) ?? undefined : undefined);

/** The street wall (nearest to `front`) and the walls in line with it: facing within FRONT_ANGLE, both ends within FRONT_OFFSET of its line. */
export function frontWalls(walls: readonly Wall[], street: Wall): Wall[] {
  const cos = Math.cos((FRONT_ANGLE * Math.PI) / 180);
  const offset = (p: XZ) => Math.abs((p[0] - street.a[0]) * street.normal[0] + (p[1] - street.a[1]) * street.normal[1]);
  return walls.filter((w) => w === street
    || (w.normal[0] * street.normal[0] + w.normal[1] * street.normal[1] >= cos && offset(w.a) <= FRONT_OFFSET && offset(w.b) <= FRONT_OFFSET));
}

/**
 * What an archetype sees of a building: its walls, the street walls `front` picks, the look, each wall's ground and each
 * part's roof (the entry's roofShape's where it changes one: entryRoof). Every wall ends where buildings.ts draws it: at
 * its part's roof's eave (the new roof's or the pack's), or at the flat top.
 * Throws when `front` is not a point or is more than POINT_TOLERANCE from every wall (checkStreetEntry reports it too):
 * without a street wall the entry cannot be drawn.
 */
export function archetypeContext(b: PackBuilding, entry: StreetEntry, look: Look, groundAt: (x: number, z: number) => number): ArchetypeContext {
  const rb = resolveBuilding(b);
  const walls = buildingWalls(rb);
  const front = (entry as unknown as { front?: unknown }).front;
  if (!isPoint(front)) throw new Error('front must be an [x, z] point');
  const near = nearestWall(walls, toWorld(rb, front));
  if (!near) throw new Error('the building has no walls');
  if (near.distance > POINT_TOLERANCE) throw new Error(`front [${front[0]}, ${front[1]}] is ${near.distance.toFixed(1)} m from the nearest wall`);
  const packRoofOf = (part: number) => b.parts[part]?.roof;
  const ctx: ArchetypeContext = {
    rb, walls, look,
    front: frontWalls(walls, near.wall),
    groundOf: (w) => wallGround(w, groundAt),
    roofOf: packRoofOf,
    packRoofOf,
  };
  // The roof the entry's roofShape gives each part (entryRoof reads the street walls and the pack's roofs from ctx).
  const swaps = rb.parts.map((_, i) => entryRoof(entry, ctx, b, i));
  // Every part's walls end where buildings.ts draws them: at its roof's eave (the new roof's, else the pack's), at the
  // flat top the roofShape gives, else at the part's top.
  const tops = rb.parts.map((part, i) => {
    const s = swaps[i];
    if (s !== undefined) return rb.baseY + ('roof' in s ? s.roof.eave / 10 : s.flatTop);
    const roof = packRoofOf(i);
    return roof ? rb.baseY + roof.eave / 10 : part.top;
  });
  if (swaps.every((s) => s === undefined) && tops.every((t, i) => t === rb.parts[i]!.top)) return ctx;
  const drawn = walls.map((w) => (tops[w.part] === w.top ? w : { ...w, top: tops[w.part]! }));
  return {
    ...ctx,
    walls: drawn,
    front: frontWalls(drawn, drawn[walls.indexOf(near.wall)]!),
    roofOf: (part) => {
      const s = swaps[part];
      return s === undefined ? packRoofOf(part) : 'roof' in s ? s.roof : undefined;
    },
  };
}

/**
 * Where the windows of a run of wall `length` m long go: `bays` columns spread over it (tiles start at its start), or
 * as many `spacing` m columns as fit (at least one), centred. `start` is where the first tile starts, m from the run's start.
 */
export function columns(length: number, spacing: number, bays: number | undefined): { bay: number; start: number } {
  if (bays !== undefined) return { bay: length / bays, start: 0 };
  const n = Math.max(1, Math.floor(length / spacing + 1e-9));
  return { bay: spacing, start: (length - n * spacing) / 2 };
}

/** A WindowSpec's head: its `head` when it is one of WINDOW_HEADS, else 'round' for the old `shape: 'arch'`, else flat. */
function headOf(spec: Record<string, unknown>): WindowHead {
  const head = WINDOW_HEADS.find((h) => h === spec.head);
  return head ?? (spec.shape === 'arch' ? 'round' : 'flat');
}

/**
 * The window of a band in a tile `bay` × `floor`, as fractions: a WindowSpec centred in the tile (clamped to it),
 * none for 'none', the style's own window when the band names none (or a window that is not usable).
 */
export function bandWindow(spec: unknown, style: FacadeStyle, bay: number, floor: number): { window: WindowRect | null; head: WindowHead } {
  if (spec === 'none') return { window: null, head: 'flat' };
  if (isObject(spec)) {
    const width = positive(spec.width), height = positive(spec.height);
    if (width !== undefined && height !== undefined) {
      const w = Math.min(width, bay), h = Math.min(height, floor);
      const x0 = (bay - w) / 2 / bay, m = (floor - h) / 2;
      return { window: { x0, y0: m / floor, x1: 1 - x0, y1: (m + h) / floor }, head: headOf(spec) };
    }
  }
  return { window: FACADE_WINDOWS[style], head: 'flat' };
}

/** A window's sill (m above its floor's bottom) when neither the window nor the floor says. */
export const DEFAULT_SILL = 0.9;
/** Most glazing bar columns (or rows) a window takes. */
export const MAX_PANES = 20;

/** One window of the entry's `floors`, placed: floors[floor].windows[index] (for a row, its index in the row). */
export interface PlacedWindow {
  floor: number; index: number;
  /** m from the frontage's left end (seen from the street) to the window's centre. */
  at: number;
  width: number; height: number;
  /** m above the street wall's ground to the window's bottom (its sill). */
  bottom: number;
  head: WindowHead;
  panes?: [number, number];
  /** '#rrggbb' when given; lintel 'none' draws none. Absent: the caller's default (the entry's trim). */
  shutters?: string; frame?: string; lintel?: string | 'none';
}
/** The written floors: from `from` to `to` m above the street wall's ground, and their windows. */
export interface FloorPlan { from: number; to: number; windows: PlacedWindow[] }

/** Where the entry's floors start (m above the street wall's ground): its `floorsFrom`, else the archetype's, else 0. */
export function floorsFromOf(entry: StreetEntry, def: ArchetypeDef<keyof ArchetypeTypes> | undefined): number {
  const own = nonNegative((entry as unknown as Record<string, unknown>).floorsFrom);
  if (own !== undefined) return own;
  const fallback = def?.floorsFrom?.(entry as never);
  return nonNegative(fallback) ?? 0;
}

/** Two whole numbers from 1 to MAX_PANES, or undefined. */
const panesOf = (v: unknown): [number, number] | undefined =>
  (Array.isArray(v) && v.length === 2 && v.every((n) => Number.isInteger(n) && n >= 1 && n <= MAX_PANES) ? [v[0] as number, v[1] as number] : undefined);
/** A lintel field: a colour or 'none'; anything else counts as absent. */
const lintelOf = (v: unknown): string | undefined => (v === 'none' ? 'none' : colourField(v));

/**
 * The entry's `floors` on a street frontage `frontage` m long, starting `from` m above the street wall's ground; undefined
 * when it writes none (no list, or no floor with a usable height). Floors stack bottom up; a floor without a usable height
 * is left out (and takes no height). A window's bottom is its floor's bottom plus its sill (its own, the floor's, 0.9 m);
 * a WindowRow cuts the frontage into `count` equal cells with a window in the middle of each. Windows with unusable
 * fields are left out (checkStreetEntry reports them); where a window lands (off the frontage, above the wall) is the
 * caller's to judge.
 */
export function planFloors(entry: StreetEntry, frontage: number, from: number): FloorPlan | undefined {
  const floors = (entry as unknown as Record<string, unknown>).floors;
  if (!Array.isArray(floors)) return undefined;
  const windows: PlacedWindow[] = [];
  let bottom = from;
  floors.forEach((spec: unknown, i) => {
    if (!isObject(spec)) return;
    const height = positive(spec.height);
    if (height === undefined) return;
    const sill = nonNegative(spec.sill) ?? DEFAULT_SILL;
    const floorFrame = colourField(spec.frame), floorLintel = lintelOf(spec.lintel);
    const place = (index: number, w: Record<string, unknown>, at: number, ownSill: number | undefined) => {
      const width = positive(w.width), h = positive(w.height);
      if (width === undefined || h === undefined || !Number.isFinite(at)) return;
      const out: PlacedWindow = { floor: i, index, at, width, height: h, bottom: bottom + (ownSill ?? sill), head: WINDOW_HEADS.find((x) => x === w.head) ?? 'flat' };
      const panes = panesOf(w.panes), shutters = colourField(w.shutters), frame = colourField(w.frame) ?? floorFrame, lintel = lintelOf(w.lintel) ?? floorLintel;
      if (panes) out.panes = panes;
      if (shutters !== undefined) out.shutters = shutters;
      if (frame !== undefined) out.frame = frame;
      if (lintel !== undefined) out.lintel = lintel;
      windows.push(out);
    };
    const list = spec.windows;
    if (Array.isArray(list)) {
      list.forEach((w: unknown, j) => {
        if (isObject(w) && typeof w.at === 'number') place(j, w, w.at, nonNegative(w.sill));
      });
    } else if (isObject(list)) {
      const count = positive(list.count);
      if (count !== undefined && Number.isInteger(count) && frontage > 0) {
        const n = Math.min(count, MAX_REPEAT);
        for (let j = 0; j < n; j++) place(j, { width: list.width, height: list.height, head: list.head, panes: list.panes, shutters: list.shutters }, ((j + 0.5) * frontage) / count, undefined);
      }
    }
    bottom += height;
  });
  return bottom > from ? { from, to: bottom, windows } : undefined;
}

/** A directed edge's key, to millimetres (matches the edges addWalls walks to the walls of buildingWalls). */
const edgeKey = (a: XZ, b: XZ): string => `${a[0].toFixed(3)},${a[1].toFixed(3)} ${b[0].toFixed(3)},${b[1].toFixed(3)}`;

/**
 * Makes the bands of one edge (see wallBands): `w` is its tallest wall (the bands run to its top), `low` its wall with the
 * lowest foot (the bands start at that foot and count their heights from that wall's ground). They are the same wall
 * unless parts share the edge. With `grids`, a grid the full table cannot take is replaced by the style grid the table
 * falls back to; without it grids are left as they are. The archetype's `bands` may throw: so does this.
 */
function bandMaker(entry: StreetEntry, def: ArchetypeDef<keyof ArchetypeTypes>, ctx: ArchetypeContext, grids: FacadeGridTable | null): (w: Wall, low: Wall) => WallBand[] {
  const e = entry as unknown as Record<string, unknown>;
  const own = Array.isArray(e.bands) && e.bands.length > 0 ? e.bands : undefined;
  const specs: unknown = own ?? def.bands(entry as never, ctx);
  if (!Array.isArray(specs)) throw new Error(`archetype "${def.type}": bands() must return a list`);
  const entryLook = materialLook(e.material) ?? { style: ctx.look.style, surface: STYLE_SURFACE[ctx.look.style] };
  const jitter = jitterOf(ctx.rb.id);
  const entryColour = colourField(e.wall) ?? ctx.look.wall;
  const bays = positive(e.bays) !== undefined && Number.isInteger(e.bays) ? (e.bays as number) : undefined;

  // The street frontage: the street walls projected on the first one's line.
  const front = new Set(ctx.front);
  const street = ctx.front[0];
  const along = (p: XZ) => (street ? ((p[0] - street.a[0]) * (street.b[0] - street.a[0]) + (p[1] - street.a[1]) * (street.b[1] - street.a[1])) / street.length : 0);
  const spanStart = Math.min(...ctx.front.map((w) => along(w.a)));
  const spanEnd = Math.max(...ctx.front.map((w) => along(w.b)));

  return (w: Wall, low: Wall): WallBand[] => {
    const ground = ctx.groundOf(low);
    const onFront = front.has(w) || front.has(low);
    const out: WallBand[] = [];
    let y0 = low.base;
    for (let i = 0; i < specs.length && y0 < w.top; i++) {
      const spec: Record<string, unknown> = isObject(specs[i]) ? specs[i] : {};
      const to = positive(spec.to);
      const y1 = i === specs.length - 1 || to === undefined ? w.top : Math.min(w.top, ground + to);
      if (y1 <= y0) continue;
      // Where the band's rows count from: band 0 from the wall's ground, an upper band from its own bottom (ruling U4).
      const bottom = i === 0 ? ground : y0;
      const { style, surface } = materialLook(spec.material) ?? entryLook;
      const colour = new Color(colourField(spec.colour) ?? entryColour).multiplyScalar(jitter);
      const floor = positive(spec.floor) ?? FACADE_SCALE[style].floor;
      const spacing = positive(spec.spacing) ?? FACADE_SCALE[style].bay;
      let bay: number, originU: number;
      if (onFront) {
        const run = columns(spanEnd - spanStart, spacing, bays);
        bay = run.bay;
        originU = spanStart + run.start - along(w.a);
      } else {
        const run = columns(w.length, spacing, undefined);
        bay = run.bay;
        originU = run.start;
      }
      const { window, head } = bandWindow(spec.window, style, bay, floor);
      const m = window ? window.y0 * floor : 0;
      let grid: FacadeGrid = { bay, floor, window, head, surface, mortar: colourField(spec.mortar) ?? null };
      if (grids) {
        const id = grids.idOf(grid, style);
        if (id < FACADE_STYLES.length) grid = styleGrid(FACADE_STYLES[id]!);
      }
      // The first row's sill is `firstSill` above `bottom`; without it the floors start at `bottom`, so each window sits
      // in the middle of its floor (m below and above it).
      out.push({ y0, y1, style, colour, grid, originU, originY: bottom + (nonNegative(spec.firstSill) ?? m) - m });
      y0 = y1;
    }
    return out;
  };
}

/**
 * `bands` cut at `lo` and `hi` (world y), with no shader windows between them: the surface, colour and layer stay. The
 * part of a band above `hi` counts its rows from `hi`; the part below `lo` is left as it was. A windowless grid the full table cannot take is replaced by the style grid the table falls back to, as in wallBands.
 */
function withoutWindows(bands: readonly WallBand[], lo: number, hi: number, grids: FacadeGridTable): WallBand[] {
  const out: WallBand[] = [];
  for (const band of bands) {
    if (band.y1 <= lo || band.y0 >= hi) {
      out.push(band);
      continue;
    }
    if (band.y0 < lo) out.push({ ...band, y1: lo });
    let grid: FacadeGrid = { ...band.grid, window: null, head: 'flat' };
    const id = grids.idOf(grid, band.style);
    if (id < FACADE_STYLES.length) grid = styleGrid(FACADE_STYLES[id]!);
    out.push({ ...band, y0: Math.max(band.y0, lo), y1: Math.min(band.y1, hi), grid });
    // Above the written floors the rows restart at their top, so the first one is a whole window (as an upper band's rows
    // count from its own bottom, ruling U4).
    if (band.y1 > hi) out.push({ ...band, y0: hi, originY: hi });
  }
  return out;
}

/**
 * Every wall's bands, bottom up: the entry's `bands` (a non-empty list) or else the archetype's. Band i runs from the
 * band below (the first from the wall's foot) to `to` m above the wall's ground; the last band, or one without `to`, runs
 * to the wall's top. Per band:
 *  - style and surface: its material's (materialOf), else the entry's, else the look's style and that style's surface;
 *  - mortar: its own colour for the surface's joints, else none;
 *  - colour: its own, else the entry's wall, else the look's wall, × the building's baseline jitter (as the baseline's wall
 *    and gables are, so they still match);
 *  - grid: tiles `floor` m tall (default: the style's) and `spacing` m wide (default: the style's bay); on the street walls
 *    `bays` instead spreads that many columns over the whole street frontage. The window is the band's WindowSpec centred
 *    in its tile, the style's own when it names none, no window for 'none';
 *  - `firstSill` (m above the band's bottom, the wall's ground for the first band) is the first row's sill; without it,
 *    the floors start at the band's bottom, so each window sits in the middle of its floor.
 * Where the entry writes `floors` (planFloors), the street walls' bands are cut at the floors' bottom and top (m above
 * the wall's ground) and have no shader windows between them: the windows there are geometry (street-windows.ts). Above
 * them the shader's rows restart at the floors' top.
 * Fields that are not usable count as absent (checkStreetEntry reports them). A grid the full table cannot take is
 * replaced by the style grid the table falls back to, so the walls' uv matches the grid the shader looks up.
 * The archetype's `bands` may throw: so does this, before any wall is drawn.
 */
export function wallBands(entry: StreetEntry, def: ArchetypeDef<keyof ArchetypeTypes>, ctx: ArchetypeContext, grids: FacadeGridTable): WallBandsOf {
  const bandsOfWall = bandMaker(entry, def, ctx, grids);
  const front = new Set(ctx.front);
  // The written floors only need their heights here: the frontage's length does not matter.
  const floors = planFloors(entry, 0, floorsFromOf(entry, def));

  // Coincident walls of stacked parts share an edge (addWalls cannot tell them apart): the bands run from the lowest
  // wall's foot, measured from its ground, to the tallest wall's top.
  const byEdge = new Map<string, { top: Wall; low: Wall }>();
  for (const w of ctx.walls) {
    const key = edgeKey(w.a, w.b);
    const prior = byEdge.get(key);
    if (!prior) byEdge.set(key, { top: w, low: w });
    else byEdge.set(key, { top: w.top > prior.top.top ? w : prior.top, low: w.base < prior.low.base ? w : prior.low });
  }
  const bands = new Map<string, WallBand[]>();
  for (const [key, { top, low }] of byEdge) {
    let list = bandsOfWall(top, low);
    if (floors && (front.has(top) || front.has(low))) {
      const ground = ctx.groundOf(low);
      list = withoutWindows(list, ground + floors.from, ground + floors.to, grids);
    }
    if (list.length > 0) bands.set(key, list);
  }
  return (a, b) => {
    const forward = bands.get(edgeKey(a, b));
    if (forward) return forward;
    const backward = bands.get(edgeKey(b, a));
    if (!backward) return undefined;
    // Walked b → a, u runs the other way; the windows are symmetric in their tiles, so only the origin moves.
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return backward.map((band) => ({ ...band, originU: length - band.originU }));
  };
}

/**
 * The bands wallBands gives a wall, before the written floors take the street walls' windows away: what a window's patch
 * takes its colour, layer, surface and mortar from. Heights count from the wall's own ground; grids are not looked up in
 * any table. The archetype's `bands` may throw: so does this.
 */
export function streetWallBands(entry: StreetEntry, def: ArchetypeDef<keyof ArchetypeTypes>, ctx: ArchetypeContext): (wall: Wall) => WallBand[] {
  const bandsOfWall = bandMaker(entry, def, ctx, null);
  return (wall) => bandsOfWall(wall, wall);
}
