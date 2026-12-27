import type { Color } from 'three';
import type { GeometryBuilder, Vec3 } from '../building-geometry.ts';
import type { XZ } from '../ring.ts';
import { addOutward, nonNegativeFields } from './primitives.ts';
import type { Datum, LocalXZ, Side, WallSelector } from './profile.ts';
import { buildingWalls, pointInPart, pointList, selectWalls } from './walls.ts';
import type { ResolvedBuilding, Wall } from './walls.ts';
import type { PartContext, PointCheck } from './part-registry.ts';

/** Helpers for parts that stand on walls (window hoods, ribs) rather than on a roof. */

/** How far (m) in front of a wall the cover test looks. */
const PROBE = 0.05;
const SIDES: readonly Side[] = ['n', 'e', 's', 'w'];

/** World y the spec's heights count from on this wall. */
export function datumY(ctx: PartContext, wall: Wall, datum: Datum | undefined): number {
  return datum === 'base' ? wall.base : ctx.groundOf(wall);
}

/** checkProfile message for a `datum` that is neither 'ground' nor 'base'. */
export function datumField(spec: { datum?: unknown }): string[] {
  const v = spec.datum;
  return v === undefined || v === 'ground' || v === 'base' ? [] : [`datum ${typeof v === 'string' ? `"${v}"` : String(v)} must be ground or base`];
}

/** The walls a part's selector picks, as facade rules pick them. */
export function wallsOf(rb: ResolvedBuilding, sel: WallSelector): Wall[] {
  return selectWalls(rb, buildingWalls(rb), sel);
}

/** The world point `u` metres along a wall from `wall.a`, `d` metres out of it. */
export function onWall(wall: Wall, u: number, d = 0): XZ {
  return [
    wall.a[0] + ((wall.b[0] - wall.a[0]) * u) / wall.length + wall.normal[0] * d,
    wall.a[1] + ((wall.b[1] - wall.a[1]) * u) / wall.length + wall.normal[1] * d,
  ];
}

/**
 * World y up to which another part covers the spot just in front of the wall at `u` (another wing built
 * against it); the wall's own base when nothing does. Anything on the wall below this height is hidden.
 */
export function coveredTo(rb: ResolvedBuilding, wall: Wall, u: number): number {
  const p = onWall(wall, u, PROBE);
  let top = wall.base;
  rb.parts.forEach((q, i) => { if (i !== wall.part && pointInPart(q, p)) top = Math.max(top, q.top); });
  return top;
}

/** (u along the wall, world y, d out of the wall) → world, around the point `centre` metres along the wall. */
export function wallFrame(wall: Wall, centre: number): (u: number, y: number, d: number) => Vec3 {
  return (u, y, d) => {
    const [x, z] = onWall(wall, centre + u, d);
    return [x, y, z];
  };
}

/**
 * A convex solid standing out of a wall: `back` on the wall and `front` the same corners moved out, in order
 * round the face. Draws the front and the sides, not the back (it is against the wall).
 */
export function addRelief(b: GeometryBuilder, back: readonly Vec3[], front: readonly Vec3[], colour: Color): void {
  const n = back.length;
  if (n < 3 || front.length !== n) return;
  const all = [...back, ...front];
  const interior: Vec3 = [0, 1, 2].map((k) => all.reduce((s, p) => s + p[k]!, 0) / all.length) as unknown as Vec3;
  for (let i = 1; i < n - 1; i++) addOutward(b, front[0]!, front[i]!, front[i + 1]!, colour, interior);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    addOutward(b, back[i]!, back[j]!, front[j]!, colour, interior);
    addOutward(b, back[i]!, front[j]!, front[i]!, colour, interior);
  }
}

/** The points a wall selector uses, for checkProfile: `parts` must be inside, `walls` near a wall. */
export function selectorPoints(sel: WallSelector): PointCheck[] {
  return [
    ...pointList(sel.parts).map((p: LocalXZ, i): PointCheck => [`parts[${i}]`, p, 'inside']),
    ...pointList(sel.walls).map((p: LocalXZ, i): PointCheck => [`walls[${i}]`, p, 'near']),
  ];
}

/** checkProfile messages for the selector's own fields (the points are checked through `selectorPoints`). */
export function selectorFields(sel: WallSelector): string[] {
  const out: string[] = [];
  for (const name of ['parts', 'walls'] as const) {
    if (sel[name] !== undefined && !Array.isArray(sel[name])) out.push(`${name} must be a list of [x, z] points`);
  }
  if (sel.sides !== undefined) {
    if (!Array.isArray(sel.sides)) out.push('sides must be a list of n, e, s, w');
    else sel.sides.forEach((s, i) => { if (!SIDES.includes(s)) out.push(`sides[${i}] "${String(s)}" must be one of n, e, s, w`); });
  }
  if (sel.parts === undefined && sel.walls === undefined && sel.sides === undefined) out.push('needs parts, walls or sides to choose its walls');
  return [...out, ...nonNegativeFields(sel, ['minLength'])];
}
