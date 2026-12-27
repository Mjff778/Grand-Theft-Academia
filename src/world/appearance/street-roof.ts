import { Color } from 'three';
import type { GeometryBuilder } from '../building-geometry.ts';
import { styleGrid, type FacadeGridTable } from '../facade-grid.ts';
import type { PackBuilding, PackRoof } from '../pack-format.ts';
import type { XZ } from '../ring.ts';
import { frontPlace, frontSpan, isObject, mainWall, positiveOr, type StreetGable } from './archetype-kit.ts';
import type { ArchetypeContext, DetailSink } from './archetype-registry.ts';
import { EAVE_OVERHANG } from './auto-roof.ts';
import { baselineColours } from './baseline.ts';
import type { Look } from './look.ts';
import { orientedRect, type OrientedRect } from './oriented-rect.ts';
import type { PartContext } from './part-registry.ts';
import curvedGable from './parts/curved-gable.ts';
import mansard from './parts/mansard.ts';
import { addPitchedRoof } from './parts/roof.ts';
import { colourField, materialLook } from './street-facade.ts';
import { addCuboid } from './street-parts.ts';
import type { StreetEntry, StreetRoofShape } from './street-profile.ts';
import { toLocal, toWorld, type Wall } from './walls.ts';
import type { WallSurface } from '../wall-surface.ts';

/**
 * A street entry's `roofShape` (StreetEntryBase): the roof of the part with the main street wall, in place of the pack's.
 * entryRoof gives buildings.ts the part's new roof (BuildOptions.roofFor); drawRoofExtras draws what goes on it: front
 * gables along the roof, a mansard, a false front.
 */

export const ROOF_SHAPES: readonly StreetRoofShape[] = ['front-gable', 'side-gable', 'hipped', 'mansard', 'flat', 'false-front'];
/** Default pitches (degrees): a gable facing the street, a roof sloping to the street, a hipped roof. Front gables take the first. */
export const ROOF_PITCH = { 'front-gable': 50, 'side-gable': 40, hipped: 30 } as const;
/** A mansard's default height and how far (m) its top is set in from every side. */
export const MANSARD_HEIGHT = 3.0, MANSARD_INSET = 1.2;
/** A false front's thickness (m), standing on the street wall's top, flush with its face. */
export const FALSE_FRONT_THICKNESS = 0.3;
export const FALSE_FRONT_OUTLINES = ['flat', 'stepped', 'curved'];
/** Shapes whose part is flat at the eave (with whatever drawRoofExtras puts on it). */
const FLAT_SHAPES: readonly StreetRoofShape[] = ['mansard', 'flat', 'false-front'];
const EPSILON = 1e-6;

const fmt = (v: number): number => +v.toFixed(2);
const tan = (deg: number): number => Math.tan((deg * Math.PI) / 180);
/** A pitch in degrees when it is usable (more than 0 and less than 90), else undefined. */
export const pitchOr = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 90 ? v : undefined);

/** The entry's roofShape when it names a known shape; anything else counts as absent (checkStreetEntry reports it). */
function roofSpec(entry: StreetEntry): (Record<string, unknown> & { shape: StreetRoofShape }) | undefined {
  const spec = (entry as unknown as { roofShape?: unknown }).roofShape;
  if (!isObject(spec) || !ROOF_SHAPES.includes(spec.shape as StreetRoofShape)) return undefined;
  return spec as Record<string, unknown> & { shape: StreetRoofShape };
}

/**
 * The eave of part `part` in m above the building's base: `eave` m above the main street wall's ground, else the pack
 * roof's eave, else (a flat part) the part's top. An eave above the part's top stands on the top, with a problem.
 */
function eaveOf(spec: Record<string, unknown>, ctx: ArchetypeContext, packRoof: PackRoof | undefined, part: number, main: Wall): { y: number; problem?: string } {
  const top = ctx.rb.parts[part]!.top - ctx.rb.baseY;
  const own = positiveOr(spec.eave);
  if (own === undefined) return { y: packRoof ? packRoof.eave / 10 : top };
  const ground = ctx.groundOf(main) - ctx.rb.baseY;
  const y = ground + own;
  if (y > top + EPSILON) {
    return { y: top, problem: `roofShape.eave ${fmt(own)} m is above the part's top (${fmt(top - ground)} m above the street wall's ground); the roof stands on the top` };
  }
  return { y };
}

/** True when the rectangle's long axis runs along the wall (within 45°). */
const alongWall = (rect: OrientedRect, wall: Wall): boolean => {
  const d: XZ = [(wall.b[0] - wall.a[0]) / wall.length, (wall.b[1] - wall.a[1]) / wall.length];
  return Math.abs(rect.axis[0] * d[0] + rect.axis[1] * d[1]) >= Math.SQRT1_2;
};

/**
 * The roof part `part` takes from the entry's roofShape (BuildOptions.roofFor), or undefined for the pack's. Only the part
 * with the main street wall (mainWall) changes. Front and side gables and hips are rect roofs over the part's bounding
 * rectangle, as the automatic roof draws them (no `faces`): a front gable's ridge runs square to the street wall, a side
 * gable's along it, a hip's the rectangle's long way; the rise is half the span across the ridge × tan(pitch). Mansards,
 * false fronts and flat roofs make the part flat at the eave (`flatTop`, m above the building's base).
 */
export function entryRoof(entry: StreetEntry, ctx: ArchetypeContext, b: PackBuilding, part: number): { roof: PackRoof } | { flatTop: number } | undefined {
  const spec = roofSpec(entry);
  if (!spec) return undefined;
  const main = mainWall(ctx);
  if (!main || main.part !== part || !b.parts[part] || !ctx.rb.parts[part]) return undefined;
  const eave = eaveOf(spec, ctx, b.parts[part].roof, part, main).y;
  if (FLAT_SHAPES.includes(spec.shape)) return { flatTop: eave };
  const shape = spec.shape as keyof typeof ROOF_PITCH;
  const r = rectRoof(shape, spec.pitch, ctx.rb.parts[part].ring, main);
  if (!r) return undefined;
  return { roof: { shape: shape === 'hipped' ? 'hipped' : 'gabled', source: 'street', eave: eave * 10, rise: r.rise * 10, ridge: r.ridge } };
}

/** A rect roof's ridge ('long' or 'short' way of the part's bounding rectangle), half span across it and rise (m); undefined for a part with no area. */
function rectRoof(shape: keyof typeof ROOF_PITCH, pitch: unknown, ring: readonly XZ[], main: Wall): { rect: OrientedRect; ridge: 'long' | 'short'; half: number; rise: number } | undefined {
  const rect = orientedRect(ring);
  if (!(rect.halfLength > 0 && rect.halfWidth > 0)) return undefined;
  const ridge: 'long' | 'short' = shape === 'hipped' || (shape === 'side-gable') === alongWall(rect, main) ? 'long' : 'short';
  const half = ridge === 'long' ? rect.halfWidth : rect.halfLength;
  return { rect, ridge, half, rise: half * tan(pitchOr(pitch) ?? ROOF_PITCH[shape]) };
}

/**
 * The gables over the street walls (StreetGable, frontage terms): a front-gable roof's gable over the main street wall
 * (its fill and colour the roof's gableFill and gableColour) and each `gables` gable drawRoofExtras draws, all with their
 * foot at world y `eaveY`. `front`, `main` and `ring` (the main part's outline) as in the entry's context.
 */
export function gablesOn(spec: Record<string, unknown>, front: readonly Wall[], main: Wall, ring: readonly XZ[], eaveY: number): StreetGable[] {
  const out: StreetGable[] = [];
  const span = frontSpan({ front });
  const street = front[0];
  if (!street) return out;
  if (spec.shape === 'front-gable') {
    const r = rectRoof('front-gable', spec.pitch, ring, main);
    if (r) {
      const along = ((r.rect.centre[0] - street.a[0]) * (street.b[0] - street.a[0]) + (r.rect.centre[1] - street.a[1]) * (street.b[1] - street.a[1])) / street.length;
      out.push({ at: span.start + span.length - along, half: r.half, y: eaveY, rise: r.rise, fill: spec.gableFill, colour: spec.gableColour });
    }
  }
  if (Array.isArray(spec.gables)) {
    for (const g of spec.gables as unknown[]) {
      if (!isObject(g) || typeof g.at !== 'number' || !Number.isFinite(g.at)) continue;
      const width = positiveOr(g.width);
      if (width === undefined || g.at - width / 2 < -EPSILON || g.at + width / 2 > span.length + EPSILON || !frontPlace({ front }, g.at)) continue;
      out.push({ at: g.at, half: width / 2, y: eaveY, rise: (width / 2) * tan(pitchOr(g.pitch) ?? ROOF_PITCH['front-gable']), fill: g.fill, colour: g.colour });
    }
  }
  return out;
}

/** The gables over the entry's street walls (gablesOn) as the game draws them: at the main part's eave. None without a usable roofShape. */
export function streetGables(entry: StreetEntry, ctx: ArchetypeContext): StreetGable[] {
  const spec = roofSpec(entry);
  const main = mainWall(ctx);
  if (!spec || !main || !ctx.rb.parts[main.part]) return [];
  const eave = eaveOf(spec, ctx, ctx.packRoofOf(main.part), main.part, main);
  return gablesOn(spec, ctx.front, main, ctx.rb.parts[main.part]!.ring, ctx.rb.baseY + eave.y);
}

/**
 * What a gable shows, drawn untextured (on the blank layer): a `fill` (a StreetMaterial) is its surface in the colour as a
 * wall of that material averages out (× the building's jitter × the style's mean, the baseline's gable for that style);
 * without one it is the baseline's gable (the colour as the wall's texture averages out) on no surface. `colour` defaults
 * to the look's wall.
 */
export function gableFace(spec: { fill?: unknown; colour?: unknown }, look: Look, id: string): { colour: Color; surface: WallSurface } {
  const fill = materialLook(spec.fill);
  const c = baselineColours(id, { ...look, wall: colourField(spec.colour) ?? look.wall, ...(fill ? { style: fill.style } : {}) });
  return { colour: c.gable, surface: fill ? fill.surface : styleGrid('blank').surface };
}

/**
 * A gable's colour and window grid from a `fill` (a StreetMaterial: its surface, in the colour as a wall of that material
 * averages out: gableFace) and a `colour`: undefined when neither is usable (the baseline's gable stays). A colour without a
 * fill is the baseline's gable in that colour (the wall's colour as its texture averages out).
 */
export function gableLook(spec: { fill?: unknown; colour?: unknown }, look: Look, id: string, grids: FacadeGridTable): { colour: Color; grid?: number } | undefined {
  const fill = materialLook(spec.fill);
  if (!fill && colourField(spec.colour) === undefined) return undefined;
  const face = gableFace(spec, look, id);
  if (!fill) return { colour: face.colour };
  return { colour: face.colour, grid: grids.idOf({ ...styleGrid('blank'), surface: face.surface }, 'blank') };
}

/** A part context for the roof parts (their builders are called directly) on the entry's building: unnamed colours are the baseline's wall and roof (the body's) and the look's trim; `y` is always given. */
function partsContext(builder: GeometryBuilder, ctx: ArchetypeContext, colours: { wall: Color; roof: Color }): PartContext {
  const rb = ctx.rb;
  const fallback = { wall: colours.wall, roof: colours.roof, trim: new Color(ctx.look.trim) };
  const topAt = () => Math.max(rb.baseY, ...rb.parts.map((p) => p.top));
  return {
    builder, rb,
    colour: (spec, name) => {
      const c = colourField(spec.colour);
      return c !== undefined ? new Color(c) : fallback[name].clone();
    },
    at: (p) => toWorld(rb, p),
    topAt,
    y: (spec) => (typeof spec.y === 'number' && Number.isFinite(spec.y) ? rb.baseY + spec.y : topAt()),
    partIndices: () => [],
    groundOf: ctx.groundOf,
  };
}

/**
 * What stands on the entry's roof, drawn into `out` (the same sink as the archetype's details; `grids` is the body's
 * table):
 *  - `gables`: each a small gabled roof from the street wall back `depth` m (default its width), its ridge square to the
 *    street, on the eave; `at` is m from the frontage's left end (seen from the street) to its centre. The gable over the
 *    street takes its `fill`'s surface and its `colour`;
 *  - `mansard` (shape 'mansard'): the mansard part over the part's outline, `height` (MANSARD_HEIGHT) tall, its top
 *    `inset` (MANSARD_INSET) in;
 *  - `falseFront` (shape 'false-front'): a board FALSE_FRONT_THICKNESS thick on the main street wall's top, `height`
 *    tall: flat, 'stepped' (three steps, each a third of the height, each a sixth of the wall narrower at both ends) or
 *    'curved' (the curvedGable part).
 * Returns one English line for each thing it could not draw (an eave above the part's top is drawn on the top).
 */
export function drawRoofExtras(entry: StreetEntry, ctx: ArchetypeContext, out: DetailSink, grids: FacadeGridTable): string[] {
  const spec = roofSpec(entry);
  const main = mainWall(ctx);
  if (!spec || !main || !ctx.rb.parts[main.part]) return [];
  const problems: string[] = [];
  const part = main.part;
  const rb = ctx.rb;
  const eave = eaveOf(spec, ctx, ctx.packRoofOf(part), part, main);
  if (eave.problem) problems.push(eave.problem);
  const eaveY = rb.baseY + eave.y;
  const colours = baselineColours(rb.id, ctx.look);
  const b = out.builder;

  if (Array.isArray(spec.gables)) {
    const frontage = frontSpan(ctx).length;
    spec.gables.forEach((g: unknown, i) => {
      if (!isObject(g) || typeof g.at !== 'number' || !Number.isFinite(g.at)) return;
      const at = g.at, width = positiveOr(g.width);
      if (width === undefined) return;
      const where = `roofShape.gables[${i}] at ${fmt(at)} m, ${fmt(width)} m wide`;
      if (at - width / 2 < -EPSILON || at + width / 2 > frontage + EPSILON) {
        problems.push(`${where}, runs off the frontage (${fmt(frontage)} m); it is not drawn`);
        return;
      }
      const place = frontPlace(ctx, at);
      if (!place) {
        problems.push(`${where}, is not on a street wall; it is not drawn`);
        return;
      }
      const depth = positiveOr(g.depth) ?? width;
      const w = place.wall;
      const n = w.normal;
      const foot = toWorldOnWall(w, place.u);
      const rect: OrientedRect = { centre: [foot[0] - n[0] * depth / 2, foot[1] - n[1] * depth / 2], axis: [-n[0], -n[1]], halfLength: depth / 2, halfWidth: width / 2 };
      const look = gableLook({ fill: g.fill, colour: g.colour }, ctx.look, rb.id, grids);
      addPitchedRoof(b, rect, eaveY, (width / 2) * tan(pitchOr(g.pitch) ?? ROOF_PITCH['front-gable']), 'gabled', 'long', colours.roof, {
        overhang: EAVE_OVERHANG, gableColour: look?.colour ?? colours.gable, soffitColour: colours.soffit, gableGrid: look?.grid,
      });
    });
  }

  const parts = partsContext(b, ctx, colours);
  if (spec.shape === 'mansard') {
    const m = isObject(spec.mansard) ? spec.mansard : {};
    const height = positiveOr(m.height) ?? MANSARD_HEIGHT, inset = positiveOr(m.inset) ?? MANSARD_INSET;
    const ring = rb.parts[part]!.ring;
    const half = orientedRect(ring).halfWidth;
    if (!(inset < half)) problems.push(`roofShape.mansard.inset ${fmt(inset)} m must be less than half the part's width (${fmt(half)} m); it is not drawn`);
    else mansard.build({ outline: ring.map((p) => toLocal(rb, p)), height, inset, y: eave.y }, parts);
  }

  if (spec.shape === 'false-front' && isObject(spec.falseFront)) {
    const height = positiveOr(spec.falseFront.height);
    if (height !== undefined) {
      const length = main.length, t = FALSE_FRONT_THICKNESS;
      if (spec.falseFront.outline === 'curved') {
        const mid = toLocal(rb, toWorldOnWall(main, length / 2));
        curvedGable.build({ wall: mid, width: length, height, depth: t, y: eave.y }, parts);
      } else if (spec.falseFront.outline === 'stepped') {
        for (let k = 0; k < 3; k++) {
          const inset = (k * length) / 6;
          addCuboid(b, main, [inset, length - inset], [-t, 0], [eaveY + (k * height) / 3, eaveY + ((k + 1) * height) / 3], colours.wall, ['bottom']);
        }
      } else {
        addCuboid(b, main, [0, length], [-t, 0], [eaveY, eaveY + height], colours.wall, ['bottom']);
      }
    }
  }
  return problems;
}

/** The world point `u` m along the wall from its `a`. */
function toWorldOnWall(w: Wall, u: number): XZ {
  return [w.a[0] + ((w.b[0] - w.a[0]) * u) / w.length, w.a[1] + ((w.b[1] - w.a[1]) * u) / w.length];
}
