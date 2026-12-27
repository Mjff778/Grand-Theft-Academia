import { Color } from 'three';
import type { GeometryBuilder, WallBand } from '../building-geometry.ts';
import { FACADE_SCALE } from '../facade-texture.ts';
import { STYLE_SURFACE } from '../wall-surface.ts';
import type { XZ } from '../ring.ts';
import { archetypeDefs, type ArchetypeContext, type ArchetypeDef } from './archetype-registry.ts';
import { bandWindow, colourField, columns, floorsFromOf, materialLook, planFloors, type PlacedWindow } from './street-facade.ts';
import { addDoor, doorExtent, resolveDoor, type ResolvedDoor } from './street-doors.ts';
import { addDoorPanel } from './street-parts.ts';
import { FRAME_WIDTH } from './street-windows.ts';
import type { ArchetypeTypes, BandSpec, DoorSpec, StreetEntry, StreetEntryBase } from './street-profile.ts';
import type { Wall } from './walls.ts';

/**
 * Helpers the archetypes share (not an archetype: it has no default export, so the registry's glob ignores it).
 * Specs are hand-written data, so every reader here takes `unknown` and treats what is not usable as absent.
 */

/** Distance (m) between a wall's end and the part nearest it. */
export const END_MARGIN = 0.4;

export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** A finite number above 0, or undefined. */
export const positiveOr = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined);
/** A '#rrggbb' field as a Color, `fallback` (a '#rrggbb' string) when it is absent or not a colour. */
export function colourOr(v: unknown, fallback: string): Color {
  return new Color(colourField(v) ?? fallback);
}

/** The wall the details go on: the longest street wall (the first of equals); undefined when there is none. */
export function mainWall(ctx: { readonly front: readonly Wall[] }): Wall | undefined {
  let best: Wall | undefined;
  for (const w of ctx.front) if (!best || w.length > best.length) best = w;
  return best;
}

/** Seen from outside a wall's start `a` is on the right, so `left` is the larger `u`. */
export type Side = 'left' | 'centre' | 'right';

/** The `u` of the centre of a part `width` wide at `side` of a wall `length` long, `margin` m from its end; clamped so it stays on the wall. */
export function sideU(length: number, side: Side, width: number, margin = END_MARGIN): number {
  const half = width / 2;
  const u = side === 'centre' ? length / 2 : side === 'left' ? length - margin - half : margin + half;
  return Math.min(Math.max(u, half), Math.max(half, length - half));
}

/** Metres a door is kept from the wall's end. */
const DOOR_MARGIN = 0.6;

export interface DoorDefaults { at: Side; width: number; height: number; colour: Color; shape: 'rect' | 'arch'; ground: number }

/** The door defaults where the archetype gives none (it draws no door, as a tower): a low-rise's, on `ground`. */
export function plainDoorDefaults(trim: string, ground: number): DoorDefaults {
  return { at: 'centre', width: 1.0, height: 2.2, colour: new Color(trim), shape: 'rect', ground };
}

/**
 * Draws the entry's door (its own `door`, over `defaults`) on `wall`: a number `at` is metres from the wall's left end, as seen
 * from outside, to the door's centre. Returns the door's centre `u` and width, or undefined when it does not fit on the wall.
 */
function addEntryDoor(b: GeometryBuilder, wall: Wall, door: DoorSpec | undefined, d: DoorDefaults): { u: number; width: number } | undefined {
  const spec: Record<string, unknown> = isObject(door) ? door : {};
  const width = positiveOr(spec.width) ?? d.width;
  const height = positiveOr(spec.height) ?? d.height;
  const u = doorAlong(wall, spec.at, d.at, width, width);
  if (u === undefined) return undefined;
  addDoorPanel(b, wall, { u, width, height, ground: d.ground, colour: colourOr(spec.colour, `#${d.colour.getHexString()}`), shape: spec.shape === 'arch' ? 'arch' : spec.shape === 'rect' ? 'rect' : d.shape });
  return { u, width };
}

/** Metres a door is kept from the wall's ends when it is moved onto the wall. */
const DOOR_END_CLEARANCE = 0.1;

/**
 * Where the archetype's own door stands on `wall`: a number `at` is metres from the wall's left end (seen from outside)
 * to its centre; a side (`fallback` when `at` is neither) puts its `opening` DOOR_MARGIN from that end. It is then moved
 * onto the wall, all of it (`whole` wide) DOOR_END_CLEARANCE from the ends. Undefined when it does not fit on the wall.
 */
function doorAlong(wall: Wall, at: unknown, fallback: Side, opening: number, whole: number): number | undefined {
  if (!(wall.length >= whole + 2 * DOOR_END_CLEARANCE)) return undefined;
  const u = typeof at === 'number' && Number.isFinite(at) ? wall.length - at
    : sideU(wall.length, at === 'left' || at === 'centre' || at === 'right' ? at : fallback, opening, DOOR_MARGIN);
  return Math.min(Math.max(u, whole / 2 + DOOR_END_CLEARANCE), wall.length - whole / 2 - DOOR_END_CLEARANCE);
}

/**
 * The archetype's door drawn in full from `door`, a DoorSpec (hand-written: what is not usable is absent), over the
 * defaults `d`, its jambs `recess` m out (the spec's own `recess` is the caller's to read). Its height, when the spec
 * gives none, shrinks (to 0.5 m at least) so that all of it (doorExtent) is at most `maxHeight` m tall. It stands where
 * the entry's `door` would (doorAlong). Undefined when it does not fit on the wall.
 */
export function placeEntrance(wall: Wall, door: unknown, d: DoorDefaults, look: { trim: string; glass: string }, recess: number, maxHeight = Infinity): ResolvedDoor | undefined {
  const spec: Record<string, unknown> = isObject(door) ? door : {};
  const unplaced = resolveDoor(spec, d, look);
  unplaced.recess = recess;
  const over = doorExtent(unplaced).height - maxHeight;
  if (positiveOr(spec.height) === undefined && over > 0) unplaced.height = Math.max(0.5, unplaced.height - over);
  const extent = doorExtent(unplaced);
  const u = doorAlong(wall, spec.at, d.at, extent.opening, extent.width);
  return u === undefined ? undefined : { ...unplaced, u };
}

/**
 * Draws `door` (placeEntrance's, on `ground`) on `wall` with addDoor and keeps it as the entry's single door
 * (entrySingleDoor), all of it (jambs, surround) wide; with no door, the building has none.
 */
export function addEntrance(b: GeometryBuilder, ctx: ArchetypeContext, wall: Wall, door: ResolvedDoor | undefined, ground: number): void {
  if (!door) {
    singleDoors.delete(ctx);
    return;
  }
  addDoor(b, wall, { u: door.u, ground, spec: door });
  singleDoors.set(ctx, { wall, u: door.u, width: doorExtent(door).width, ground });
}

/**
 * The archetype's door defaults and wall, as addEntryDoors last heard them for a building's context (only for entries
 * that write `doors`): drawEntryExtras draws the `doors` with them (fitDoors), the first on their `ground` (a porch
 * deck's top) when it lines up with that wall.
 */
const entryDoors = new WeakMap<ArchetypeContext, { wall: Wall; d: DoorDefaults }>();
export function entryDoorDefaults(ctx: ArchetypeContext): { wall: Wall; d: DoorDefaults } | undefined {
  return entryDoors.get(ctx);
}

/** The archetype's own door (the entry's `door`, no `doors`) as addEntryDoors last drew it for a building's context. */
const singleDoors = new WeakMap<ArchetypeContext, { wall: Wall; u: number; width: number; ground: number }>();
export function entrySingleDoor(ctx: ArchetypeContext): { wall: Wall; u: number; width: number; ground: number } | undefined {
  return singleDoors.get(ctx);
}

/**
 * The entry's door on `wall`, the archetype's main street wall, over the archetype's defaults `d`. Without `doors`: the
 * entry's `door` is drawn as it always was, and its centre `u` and width are returned (undefined when it does not fit).
 * With `doors` nothing is drawn here (drawEntryExtras draws them all): `d` and `wall` are kept for them. When the first
 * door will be drawn and lines up with `wall` (fitDoors), its centre `u` on `wall` and the width of its opening (its leaf
 * and sidelights) are returned, so the archetype lines its steps or porch up with it (and the door stands on `d.ground`);
 * otherwise undefined. `height` is how high above `d.ground` the doors on `wall` reach (all of each: its head, hood or
 * pediment), so that a porch roof clears them; the entry's `door` reaches its own height.
 */
export function addEntryDoors(b: GeometryBuilder, ctx: ArchetypeContext, wall: Wall, spec: StreetEntryBase, d: DoorDefaults): { u: number; width: number; height: number } | undefined {
  const e = spec as unknown as Record<string, unknown>;
  if (!Array.isArray(e.doors)) {
    const drawn = addEntryDoor(b, wall, spec.door, d);
    if (drawn) singleDoors.set(ctx, { wall, u: drawn.u, width: drawn.width, ground: d.ground });
    else singleDoors.delete(ctx);
    return drawn && { ...drawn, height: (isObject(spec.door) ? positiveOr(spec.door.height) : undefined) ?? d.height };
  }
  const archetype = { wall, d };
  entryDoors.set(ctx, archetype);
  const def = typeof e.archetype === 'string' ? archetypeDefs().get(e.archetype) : undefined;
  const fitted = fitDoors(spec as unknown as StreetEntry, ctx.front, wall, ctx.groundOf, archetype, ctx.look, def).doors;
  const first = fitted.find((p) => p.index === 0);
  if (first?.lined === undefined) return undefined;
  const height = Math.max(...fitted.filter((p) => p.lined !== undefined).map((p) => p.ground + doorExtent(p.door).height - d.ground));
  return { u: first.lined, width: doorExtent(first.door).opening, height };
}

/** Slack (m) when a door is matched against the frontage, its wall, the wall's top and the windows. */
const DOOR_EPSILON = 1e-6;
/** Slack (m) when a window is matched against the frontage and the wall's top. */
const WINDOW_EPSILON = 1e-6;
const fmt = (n: number): string => String(+n.toFixed(2));
const close = (p: XZ, q: XZ) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3;
/** The same wall, or one of stacked parts sharing its street edge. */
const sameEdge = (a: Wall, b: Wall) => a === b || (close(a.a, b.a) && close(a.b, b.b));

/**
 * The `u` on `target` of the point `u` m along `wall` from its `a`, when `wall` lies on `target`'s line facing the same
 * way (the same wall, a stacked part's, or a collinear piece of the frontage); undefined otherwise.
 */
export function onWallLine(target: Wall, wall: Wall, u: number): number | undefined {
  if (wall === target) return u;
  if (!(target.length > 0) || !(wall.length > 0)) return undefined;
  const d: XZ = [(target.b[0] - target.a[0]) / target.length, (target.b[1] - target.a[1]) / target.length];
  const off = (p: XZ) => (p[0] - target.a[0]) * target.normal[0] + (p[1] - target.a[1]) * target.normal[1];
  if (wall.normal[0] * target.normal[0] + wall.normal[1] * target.normal[1] < 1 - 1e-6) return undefined;
  if (Math.abs(off(wall.a)) > 1e-3 || Math.abs(off(wall.b)) > 1e-3) return undefined;
  const x = wall.a[0] + ((wall.b[0] - wall.a[0]) * u) / wall.length, z = wall.a[1] + ((wall.b[1] - wall.a[1]) * u) / wall.length;
  return (x - target.a[0]) * d[0] + (z - target.a[1]) * d[1];
}

/**
 * Where a door `width` m wide (all of it: jambs, pilasters) named `name` stands on the street walls `front`: a number
 * `at` is metres from the frontage's left end (seen from the street) to its centre, on the street wall there; a side
 * ('left', 'centre', 'right'; `fallback` when `at` is neither) is on `main`, DOOR_MARGIN from its end. Or why it cannot
 * stand there, an English line: it runs off the frontage or does not fit on one street wall.
 */
export function placeDoor(front: readonly Wall[], main: Wall | undefined, at: unknown, width: number, fallback: Side, name: string): { wall: Wall; u: number } | { problem: string } {
  const half = width / 2;
  if (typeof at === 'number' && Number.isFinite(at)) {
    const frontage = frontSpan({ front }).length;
    if (at - half < -DOOR_EPSILON || at + half > frontage + DOOR_EPSILON) {
      return { problem: `${name} at ${fmt(at)} m, ${fmt(width)} m wide, runs off the street frontage (${fmt(frontage)} m); it is not drawn` };
    }
    const place = frontPlace({ front }, at);
    if (!place || place.u - half < -DOOR_EPSILON || place.u + half > place.wall.length + DOOR_EPSILON) {
      return { problem: `${name} at ${fmt(at)} m, ${fmt(width)} m wide, does not fit on one street wall; it is not drawn` };
    }
    return place;
  }
  if (!main) return { problem: `${name}: the building has no street wall; it is not drawn` };
  if (main.length < width - DOOR_EPSILON) return { problem: `${name}, ${fmt(width)} m wide, does not fit on the street wall (${fmt(main.length)} m); it is not drawn` };
  const side: Side = at === 'left' || at === 'centre' || at === 'right' ? at : fallback;
  return { wall: main, u: sideU(main.length, side, width, DOOR_MARGIN) };
}

/**
 * A gable standing over the street walls (a front-gable roof's, or one of `roofShape.gables`): centred `at` m from the
 * frontage's left end (seen from the street), `half` m wide each side at its foot, its foot at world y `y`, its apex
 * `rise` m above that. `fill` and `colour` are what its triangle shows (street-roof.ts gableFace), as written.
 */
export interface StreetGable { at: number; half: number; y: number; rise: number; fill?: unknown; colour?: unknown }

/** True when the box from `a0` to `a1` (frontage m) reaching up to world y `top` lies inside the gable's triangle (or under its foot). */
export function insideGable(g: StreetGable, a0: number, a1: number, top: number): boolean {
  const rake = (a: number) => g.y + g.rise * (1 - Math.abs(a - g.at) / g.half);
  return g.half > 0 && a0 >= g.at - g.half - WINDOW_EPSILON && a1 <= g.at + g.half + WINDOW_EPSILON
    && top <= rake(a0) + WINDOW_EPSILON && top <= rake(a1) + WINDOW_EPSILON;
}

/**
 * Where a placed window goes on the street walls `front` (a frontage `frontage` m long), floors counted from each wall's
 * ground (`groundOf`): its wall, its `u` there, that wall's ground and top (stacked parts sharing the street edge: the
 * tallest one's); or why it cannot go there, an English line named `floors[i].windows[j]`: it runs off the frontage,
 * does not fit on one street wall, or its top is above the wall's. A window above the wall's top may stand in one of
 * `gables` when the whole of it with its frame (FRAME_WIDTH round its sides and over its top) lies inside the gable's
 * triangle: then `gable` is that gable.
 */
export function fitWindow(
  w: PlacedWindow, front: readonly Wall[], frontage: number, groundOf: (wall: Wall) => number, gables: readonly StreetGable[] = [],
): { wall: Wall; u: number; ground: number; top: number; gable?: StreetGable } | { problem: string } {
  const name = `floors[${w.floor}].windows[${w.index}]`;
  const half = w.width / 2;
  if (w.at - half < -WINDOW_EPSILON || w.at + half > frontage + WINDOW_EPSILON) {
    return { problem: `${name} at ${fmt(w.at)} m, ${fmt(w.width)} m wide, runs off the street frontage (${fmt(frontage)} m); it is not drawn` };
  }
  const place = frontPlace({ front }, w.at);
  if (!place || place.u - half < -WINDOW_EPSILON || place.u + half > place.wall.length + WINDOW_EPSILON) {
    return { problem: `${name} at ${fmt(w.at)} m, ${fmt(w.width)} m wide, does not fit on one street wall; it is not drawn` };
  }
  const wall = place.wall;
  const ground = groundOf(wall);
  const top = Math.max(...front.filter((x) => sameEdge(x, wall)).map((x) => x.top));
  if (ground + w.bottom + w.height > top + WINDOW_EPSILON) {
    const reach = half + FRAME_WIDTH;
    const gable = gables.find((g) => insideGable(g, w.at - reach, w.at + reach, ground + w.bottom + w.height + FRAME_WIDTH));
    if (gable) return { wall, u: place.u, ground, top, gable };
    const outside = gables.length > 0 ? ' and not inside a street gable' : '';
    return { problem: `${name} top at ${fmt(w.bottom + w.height)} m is above the street wall's top (${fmt(top - ground)} m above its ground)${outside}; it is not drawn` };
  }
  return { wall, u: place.u, ground, top };
}

/**
 * A door of the entry's `doors` that can be drawn: its wall, its centre `u` there (also `door.u`), the world y it stands
 * on; `lined`, for the first door only, its centre's `u` on the archetype's wall when it lines up with it.
 */
export interface PlacedDoor { index: number; wall: Wall; u: number; ground: number; door: ResolvedDoor; lined?: number }

/**
 * Where the entry's `doors` go on the street walls `front`, heights from each wall's ground (`groundOf`), and why the
 * others cannot go: one English line each, named `doors[i]`, for a door that runs off the frontage or does not fit on
 * one street wall (placeDoor), whose head or surround reaches above the wall's top (stacked parts sharing the street
 * edge: the tallest one's), or that overlaps a window of the entry's `floors`. `archetype`: the archetype's door
 * defaults and main wall (entryDoorDefaults), for every door; the first door lines up with that wall when it stands on
 * its line, all of it within the wall's ends, and then it stands on the defaults' `ground` (a porch deck's top); every
 * other door stands on its wall's ground. Without `archetype`: a low-rise's defaults and `main`. Doors that are not
 * objects are skipped (checkStreetEntry reports them).
 */
export function fitDoors(
  entry: StreetEntry, front: readonly Wall[], main: Wall | undefined, groundOf: (wall: Wall) => number,
  archetype: { wall: Wall; d: DoorDefaults } | undefined, look: { trim: string; glass: string }, def: ArchetypeDef<keyof ArchetypeTypes> | undefined,
): { doors: PlacedDoor[]; problems: string[] } {
  const list = (entry as unknown as Record<string, unknown>).doors;
  const doors: PlacedDoor[] = [];
  const problems: string[] = [];
  if (!Array.isArray(list) || front.length === 0) return { doors, problems };
  const d = archetype?.d ?? plainDoorDefaults(look.trim, 0);
  const wall0 = archetype?.wall ?? main;
  // The windows the entry's floors put on the street walls (the ones that can be drawn).
  const frontage = frontSpan({ front }).length;
  const plan = def ? planFloors(entry, frontage, floorsFromOf(entry, def)) : undefined;
  const windows: { name: string; wall: Wall; u0: number; u1: number; y0: number; y1: number }[] = [];
  for (const w of plan?.windows ?? []) {
    const fit = fitWindow(w, front, frontage, groundOf);
    if ('problem' in fit) continue;
    const y = fit.ground + w.bottom;
    windows.push({ name: `floors[${w.floor}].windows[${w.index}]`, wall: fit.wall, u0: fit.u - w.width / 2, u1: fit.u + w.width / 2, y0: y, y1: y + w.height });
  }
  list.forEach((spec: unknown, i) => {
    if (!isObject(spec)) return;
    const name = `doors[${i}]`;
    const resolved = resolveDoor(spec, d, look);
    const extent = doorExtent(resolved);
    const place = placeDoor(front, wall0, spec.at, extent.width, d.at, name);
    if ('problem' in place) {
      problems.push(place.problem);
      return;
    }
    const { wall, u } = place;
    const half = extent.width / 2;
    const along = i === 0 && archetype ? onWallLine(archetype.wall, wall, u) : undefined;
    const lined = along !== undefined && along - half >= -DOOR_EPSILON && along + half <= archetype!.wall.length + DOOR_EPSILON ? along : undefined;
    const ground = lined !== undefined ? archetype!.d.ground : groundOf(wall);
    const top = Math.max(...front.filter((x) => sameEdge(x, wall)).map((x) => x.top));
    if (ground + extent.height > top + DOOR_EPSILON) {
      problems.push(`${name} reaches ${fmt(extent.height)} m above its ground, above the street wall's top (${fmt(top - ground)} m above it); it is not drawn`);
      return;
    }
    const u0 = u - half, u1 = u + half, y1 = ground + extent.height;
    const hit = windows.find((w) => sameEdge(w.wall, wall) && Math.min(u1, w.u1) - Math.max(u0, w.u0) > DOOR_EPSILON && Math.min(y1, w.y1) - Math.max(ground, w.y0) > DOOR_EPSILON);
    if (hit) {
      problems.push(`${name} overlaps ${hit.name}; it is not drawn`);
      return;
    }
    doors.push({ index: i, wall, u, ground, door: { ...resolved, u }, ...(lined !== undefined ? { lined } : {}) });
  });
  return { doors, problems };
}

/**
 * The band the walls have at the foot of the front (the entry's first band, else the archetype's `fallback` first band),
 * for the parts that carry shader windows (a bay window): the same tile and window the wall's first floor has, rows counted
 * from `ground` like wallBands does for band 0, with the same surface and mortar.
 */
export function footBand(spec: Record<string, unknown>, fallback: BandSpec | undefined, ctx: ArchetypeContext, ground: number, y1: number): WallBand {
  const own = Array.isArray(spec.bands) && spec.bands.length > 0 ? spec.bands[0] : fallback;
  const band: Record<string, unknown> = isObject(own) ? own : {};
  const { style, surface } = materialLook(band.material) ?? materialLook(spec.material) ?? { style: ctx.look.style, surface: STYLE_SURFACE[ctx.look.style] };
  const floor = positiveOr(band.floor) ?? FACADE_SCALE[style].floor;
  const spacing = positiveOr(band.spacing) ?? FACADE_SCALE[style].bay;
  const bays = positiveOr(spec.bays) !== undefined && Number.isInteger(spec.bays) ? (spec.bays as number) : undefined;
  const bay = columns(frontSpan(ctx).length, spacing, bays).bay;
  const { window, head } = bandWindow(band.window, style, bay, floor);
  const m = window ? window.y0 * floor : 0;
  const sill = typeof band.firstSill === 'number' && Number.isFinite(band.firstSill) && band.firstSill >= 0 ? band.firstSill : m;
  const colour = colourOr(band.colour, ctx.look.wall);
  const mortar = colourField(band.mortar) ?? null;
  return { y0: ground, y1, style, colour, grid: { bay, floor, window, head, surface, mortar }, originU: 0, originY: ground + sill - m };
}

/** The street frontage: the street walls projected on the first one's line, from `start` to `start + length` (m along that wall from its `a`). */
export function frontSpan(ctx: { readonly front: readonly Wall[] }): { start: number; length: number } {
  const street = ctx.front[0];
  if (!street) return { start: 0, length: 0 };
  const along = (p: readonly [number, number]) => ((p[0] - street.a[0]) * (street.b[0] - street.a[0]) + (p[1] - street.a[1]) * (street.b[1] - street.a[1])) / street.length;
  const start = Math.min(...ctx.front.map((w) => along(w.a)));
  const end = Math.max(...ctx.front.map((w) => along(w.b)));
  return { start, length: end - start };
}

/** Slack (m) at the ends of a street wall when frontPlace looks for the wall a place is on. */
const PLACE_EPSILON = 1e-6;

/**
 * The street wall a place `at` m from the frontage's left end (seen from the street) is on, and its `u` there (m along
 * that wall from its `a`). Seen from the street a wall's `a` is on its right, so the left end is the frontage's far end
 * from front[0]'s `a`. Where street walls share the place (stacked parts), the one with the lowest foot. Undefined when
 * the place is off the frontage or in a gap between street walls.
 */
export function frontPlace(ctx: { readonly front: readonly Wall[] }, at: number): { wall: Wall; u: number } | undefined {
  const street = ctx.front[0];
  if (!street || !Number.isFinite(at)) return undefined;
  const along = (p: readonly [number, number]) => ((p[0] - street.a[0]) * (street.b[0] - street.a[0]) + (p[1] - street.a[1]) * (street.b[1] - street.a[1])) / street.length;
  const span = frontSpan(ctx);
  const s = span.start + span.length - at;
  let best: { wall: Wall; u: number } | undefined;
  for (const wall of ctx.front) {
    const s0 = along(wall.a), s1 = along(wall.b);
    if (!(s1 > s0) || s < s0 - PLACE_EPSILON || s > s1 + PLACE_EPSILON) continue;
    if (best && best.wall.base <= wall.base) continue;
    // The wall may lean a little off front[0]'s line: its projection maps onto its whole length.
    best = { wall, u: Math.min(Math.max(((s - s0) * wall.length) / (s1 - s0), 0), wall.length) };
  }
  return best;
}

/**
 * The `u` (m along `wall` from its `a`) where a window tile of the street walls starts, the same origin wallBands gives the
 * shader's columns on `wall` (one of `ctx.front`): the first tile starts at the frontage's start, plus the centring margin
 * when the columns are counted by `spacing` rather than spread over `bays`. Tiles repeat both ways from it.
 */
export function frontOriginU(ctx: ArchetypeContext, wall: Wall, spacing: number, bays: number | undefined): number {
  const street = ctx.front[0];
  if (!street) return 0;
  const span = frontSpan(ctx);
  const along = (wall.a[0] - street.a[0]) * (street.b[0] - street.a[0]) / street.length + (wall.a[1] - street.a[1]) * (street.b[1] - street.a[1]) / street.length;
  return span.start + columns(span.length, spacing, bays).start - along;
}
