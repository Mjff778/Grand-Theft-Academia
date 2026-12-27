import type { Vec3 } from '../../building-geometry.ts';
import { styleGrid } from '../../facade-grid.ts';
import type { XZ } from '../../ring.ts';
import { WALL_SURFACES, type WallSurface } from '../../wall-surface.ts';
import type { PartContext, PartDef } from '../part-registry.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import { addOutward, insetPoint, pointListFields, positive, positiveFields, seenThickness } from '../primitives.ts';
import { pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A course of wall standing in front of the building's walls: a brick spandrel, a concrete lintel or sill between two
     * rows of deep windows, or a fin between two of them. Its face runs along `path` (building-local points, left to right
     * as seen from outside; bends are mitred), from `y` metres above the building's base up `height`, and it reaches
     * `depth` back from there. `surface` draws a wall pattern on its face (e.g. 'brick'), its joints in `mortar`; the
     * courses of parts one over the other meet, as they all count from the base. `closed: false` leaves out the top
     * and the underside, for a piece that stands between two others. The simplified body draws the face, and the
     * ends of a course longer than END_FROM.
     */
    wallCourse: { path: LocalXZ[]; y: number; height: number; depth: number; surface?: WallSurface; mortar?: string; closed?: boolean };
  }
}

/** A shorter course (m) is a fin: far off only its face is drawn. */
const END_FROM = 1;
/** People reach no higher than this (m above the base). */
const REACH = 3;
/** The wall shader darkens the foot of a wall; a course hangs over the ground, so its ground lies far below. */
const NO_FOOT = -1e4;

/** The points `depth` behind the path, on the bisectors of its bends and square to its ends. */
function behind(front: readonly XZ[], depth: number): XZ[] {
  // From right to left the inside lies on the left of travel, as insetPoint wants it; past an end the line goes straight on.
  const mirror = (p: XZ, q: XZ): XZ => [2 * p[0] - q[0], 2 * p[1] - q[1]];
  return front.map((p, i) => insetPoint(front[i + 1] ?? mirror(p, front[i - 1]!), p, front[i - 1] ?? mirror(p, front[i + 1]!), depth));
}

function draw(spec: RoofPartTypes['wallCourse'] & RoofPartBase, ctx: PartContext, far: boolean): void {
  const local = pointList(spec.path);
  if (local.length < 2 || !positive(spec.height, spec.depth) || !Number.isFinite(spec.y)) return;
  const front = local.map((p) => ctx.at(p)).filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1]![0], p[1] - all[i - 1]![1]) > 0.01);
  if (front.length < 2) return;
  const back = behind(front, spec.depth);
  const y0 = ctx.rb.baseY + spec.y, y1 = y0 + spec.height, colour = ctx.colour(spec, 'wall'), n = front.length;
  const grid = { ...styleGrid('blank'), ...(WALL_SURFACES.includes(spec.surface as WallSurface) ? { surface: spec.surface! } : {}), mortar: typeof spec.mortar === 'string' && /^#[0-9a-f]{6}$/i.test(spec.mortar) ? spec.mortar : null };
  // One face at a time, each the front of its own thin box, so no corner of the line is dropped or shaded as the corner of a room.
  for (let i = 0; i + 1 < n; i++) {
    const l = front[i]!, r = front[i + 1]!, ring: XZ[] = [r, l, back[i]!, back[i + 1]!];
    ctx.builder.addWalls(ring, y0, y1, ctx.rb.baseY, colour, 'blank', undefined, NO_FOOT, undefined,
      () => [{ y0, y1, style: 'blank', colour, grid, originU: 0, originY: ctx.rb.baseY }], (a, b) => !(a[0] === r[0] && a[1] === r[1] && b[0] === l[0] && b[1] === l[1]));
  }
  const at = (p: XZ, y: number): Vec3 => [p[0], y, p[1]];
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, inside: Vec3): void => { addOutward(ctx.builder, a, b, c, colour, inside); addOutward(ctx.builder, a, c, d, colour, inside); };
  const mid = (i: number, j: number): Vec3 => at([(front[i]![0] + front[j]![0] + back[i]![0] + back[j]![0]) / 4, (front[i]![1] + front[j]![1] + back[i]![1] + back[j]![1]) / 4], (y0 + y1) / 2);
  const long = front.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - front[i]![0], p[1] - front[i]![1]), 0);
  if (!far || long > END_FROM) for (const [i, j] of [[0, 1], [n - 1, n - 2]] as const) quad(at(front[i]!, y0), at(back[i]!, y0), at(back[i]!, y1), at(front[i]!, y1), mid(i, j));
  if (far || spec.closed === false) return;
  for (let i = 0; i + 1 < n; i++) for (const y of [y0, y1]) quad(at(front[i]!, y), at(front[i + 1]!, y), at(back[i + 1]!, y), at(back[i]!, y), mid(i, i + 1));
}

export default {
  type: 'wallCourse',
  solid: (spec) => typeof spec.y === 'number' && spec.y < REACH,
  build: (spec, ctx) => draw(spec, ctx, false),
  buildFar: (spec, ctx) => draw(spec, ctx, true),
  // Seen from the front: its height or its length, whichever is less.
  thickness: (spec) => seenThickness(pointList(spec.path).flatMap(([x, z]) => [[x, 0, z], [x, spec.height, z]] as const)),
  check: (spec) => {
    const out = [...pointListFields(spec, ['path']), ...positiveFields(spec, ['height', 'depth'])];
    if (pointList(spec.path).length < 2) out.push('path needs at least two points');
    if (!(typeof spec.y === 'number' && Number.isFinite(spec.y))) out.push(`y ${String(spec.y)} must be a number`);
    for (const name of ['height', 'depth'] as const) if (spec[name] === undefined) out.push(`${name} is required`);
    if (spec.surface !== undefined && !WALL_SURFACES.includes(spec.surface)) out.push(`surface "${String(spec.surface)}" must be one of ${WALL_SURFACES.join(', ')}`);
    if (spec.mortar !== undefined && !(typeof spec.mortar === 'string' && /^#[0-9a-f]{6}$/i.test(spec.mortar))) out.push(`mortar "${String(spec.mortar)}" must be #rrggbb`);
    return out;
  },
  points: (spec) => pointList(spec.path).map((p, i) => [`path[${i}]`, p, 'near']),
} satisfies PartDef<'wallCourse'>;
