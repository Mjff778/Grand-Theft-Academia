import type { Color } from 'three';
import type { GeometryBuilder, Vec3 } from '../../building-geometry.ts';
import type { XZ } from '../../ring.ts';
import { orientedRect, type OrientedRect } from '../oriented-rect.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, oneOf, pointListFields, positive, positiveFields, selectedRings } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /** A pitched roof on the bounding rectangle of each chosen part. */
    roof: { parts: LocalXZ[]; shape: 'gabled' | 'hipped' | 'pyramid'; height: number; ridge?: 'long' | 'short' };
  }
}

const EPSILON = 1e-6;
export const ROOF_SHAPES = ['gabled', 'hipped', 'pyramid'];
export const RIDGES = ['long', 'short'];

/** Optional extras of a pitched roof; without them it is drawn exactly as before. */
export interface PitchedRoofOptions {
  /** Eaves (and a gable's rakes) reach this far (m) past the rectangle, continuing the slopes down. */
  overhang?: number;
  /** A gabled roof's two end triangles, standing on the rectangle's ends, take this colour instead of the roof's. */
  gableColour?: Color;
  /** With an overhang: the undersides of the eaves (and rakes), facing down. Default: the roof colour. */
  soffitColour?: Color;
  /** A gabled roof's two end triangles take this window grid id (addTriangle's `grid`), e.g. for a wall surface. Default: none. */
  gableGrid?: number;
}

/**
 * A pitched roof over `rect` from y = `top`: gabled (ridge the full length), hipped (45° hips) or pyramid.
 * `ridge` 'short' turns the ridge across the rectangle. Shared with the wingRoof part.
 * With `opts.overhang` the slopes run on past the rectangle, so the eaves hang lower than `top`.
 */
export function addPitchedRoof(builder: GeometryBuilder, rect: OrientedRect, top: number, height: number, shape: string, ridge: string | undefined, colour: Color, opts: PitchedRoofOptions = {}): void {
  if (!positive(height, rect.halfLength, rect.halfWidth) || !Number.isFinite(top) || !ROOF_SHAPES.includes(shape)) return;
  const long = ridge !== 'short';
  const u: XZ = long ? rect.axis : [-rect.axis[1], rect.axis[0]];   // along the ridge
  const v: XZ = [-u[1], u[0]];                                       // across it
  const hu = long ? rect.halfLength : rect.halfWidth;
  const hv = long ? rect.halfWidth : rect.halfLength;
  const [cx, cz] = rect.centre;
  const apexY = top + height;
  const at = (su: number, sv: number, y: number): Vec3 => [cx + su * u[0] + sv * v[0], y, cz + su * u[1] + sv * v[1]];
  const interior: Vec3 = [cx, top + height / 2, cz];
  const tri = (a: Vec3, b: Vec3, c: Vec3) => addOutward(builder, a, b, c, colour, interior);

  // A gable's ridge runs the full length, a hip's stops a half-width short of each end (45° hips); a ridge of no length is a point.
  const half = shape === 'gabled' ? hu : hu - hv;
  const pyramid = shape === 'pyramid' || half < EPSILON;
  // The overhang continues the slopes (a pyramid's gentler one, so its eaves never dip under the wall top).
  const over = opts.overhang !== undefined && positive(opts.overhang) ? opts.overhang : 0;
  const drop = over > 0 ? (over * height) / (pyramid ? Math.max(hu, hv) : hv) : 0;
  const eaveY = top - drop;
  const ou = hu + over;
  const ov = hv + over;
  const corner = (su: number, sv: number): Vec3 => at(su * ou, sv * ov, eaveY);

  if (pyramid) {
    const apex: Vec3 = [cx, apexY, cz];
    const around = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    around.forEach((c, i) => tri(c, around[(i + 1) % 4]!, apex));
  } else {
    // A gable's ridge runs on over the rakes.
    const ridgeHalf = shape === 'gabled' ? half + over : half;
    const ridgeAt = (s: number): Vec3 => at(s * ridgeHalf, 0, apexY);
    for (const sv of [-1, 1]) {
      tri(corner(-1, sv), corner(1, sv), ridgeAt(1));
      tri(corner(-1, sv), ridgeAt(1), ridgeAt(-1));
    }
    for (const su of [-1, 1]) {
      // A gable stands on the rectangle's end, under the rake.
      if (shape === 'gabled') addOutward(builder, at(su * hu, -hv, top), at(su * hu, hv, top), at(su * hu, 0, apexY), opts.gableColour ?? colour, interior, opts.gableGrid);
      else tri(corner(su, -1), corner(su, 1), ridgeAt(su));
    }
  }
  if (over > 0) addSoffits(builder, shape === 'gabled' && !pyramid, { at, hu, hv, ou, ov, eaveY, apexY }, opts.soffitColour ?? colour);
}

/** Undersides of the overhang, facing down: flat under the eaves, and under a gable's rakes along the slope. */
function addSoffits(builder: GeometryBuilder, gabled: boolean, g: { at: (su: number, sv: number, y: number) => Vec3; hu: number; hv: number; ou: number; ov: number; eaveY: number; apexY: number }, colour: Color): void {
  const { at, hu, hv, ou, ov, eaveY, apexY } = g;
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => { facingDown(builder, a, b, c, colour); facingDown(builder, a, c, d, colour); };
  for (const sv of [-1, 1]) {
    // The eave strip along each long side, corner to corner.
    quad(at(-ou, sv * ov, eaveY), at(ou, sv * ov, eaveY), at(ou, sv * hv, eaveY), at(-ou, sv * hv, eaveY));
  }
  for (const su of [-1, 1]) {
    if (gabled) {
      for (const sv of [-1, 1]) quad(at(su * hu, sv * ov, eaveY), at(su * ou, sv * ov, eaveY), at(su * ou, 0, apexY), at(su * hu, 0, apexY));
    } else {
      quad(at(su * ou, -hv, eaveY), at(su * ou, hv, eaveY), at(su * hu, hv, eaveY), at(su * hu, -hv, eaveY));
    }
  }
}

/** One triangle whose normal points down (y < 0). */
function facingDown(builder: GeometryBuilder, a: Vec3, b: Vec3, c: Vec3, colour: Color): void {
  const ny = (c[0] - a[0]) * (b[2] - a[2]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (ny <= 0) builder.addTriangle(a, b, c, colour);
  else builder.addTriangle(a, c, b, colour);
}

export default {
  type: 'roof',
  far: true,
  build(spec, ctx) {
    if (!positive(spec.height) || !ROOF_SHAPES.includes(spec.shape)) return;
    const colour = ctx.colour(spec, 'roof');
    for (const { ring, top } of selectedRings(ctx.rb, ctx.partIndices(spec.parts))) {
      addPitchedRoof(ctx.builder, orientedRect(ring), top, spec.height, spec.shape, spec.ridge, colour);
    }
  },
  check: (spec) => [...positiveFields(spec, ['height']), ...oneOf(spec, 'shape', ROOF_SHAPES, true), ...oneOf(spec, 'ridge', RIDGES), ...pointListFields(spec, ['parts'])],
  points: (spec) => pointList(spec.parts).map((p, i) => [`parts[${i}]`, p, 'inside']),
} satisfies PartDef<'roof'>;
