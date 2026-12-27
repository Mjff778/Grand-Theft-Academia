import type { Color } from 'three';
import { clipHole, HOLE_MARGIN, type GeometryBuilder, type Vec3 } from '../building-geometry.ts';
import type { Opening } from './windows.ts';
import { FRAME_WIDTH, windowOutline } from './windows.ts';
import type { Wall } from './walls.ts';

export { FRAME_WIDTH };
export const REVEAL_DEPTH = 0.3;     // m, how deep the opening goes into the wall; the glass sits at its back
export const REVEAL_SHADE = 0.7;     // the reveal is the wall colour × this
export const SILL_OUT = 0.05;        // m, how far the sill stands out of the wall
export const LINTEL_HEIGHT = 0.15;   // m
const LINTEL_OUT = 0.02;             // m, how far the lintel stands out of the wall
const SILL_HEIGHT = 0.06;            // m
const SILL_OVERHANG = 0.05;          // m on each side of the opening, for the sill and the lintel
/** A frame ring is only drawn when the glass inside it is at least this wide and tall (m). */
const MIN_GLASS = 0.05;
/** m, how far the simplified body's flat glass pane stands out of the wall plane (addFarOpening). */
export const FAR_PANE_OUT = 0.02;

/** (u across the opening, v up from the bottom, d out of the wall) → world, for opening `o` on `wall`. */
function openingPoint(wall: Wall, o: Opening): (u: number, v: number, d: number) => Vec3 {
  const [ax, az] = wall.a;
  const dx = (wall.b[0] - ax) / wall.length;
  const dz = (wall.b[1] - az) / wall.length;
  const [nx, nz] = wall.normal;
  return (u, v, d) => {
    const along = o.u - u;
    return [ax + along * dx + nx * d, o.bottom + v, az + along * dz + nz * d];
  };
}

/**
 * The hole the wall has for `o`: its full outline when it lies within the wall (`whole`), else the outline clipped to the
 * wall (clipHole); undefined when there is nothing to draw (an unknown shape, which checkProfile reports, or an opening
 * that misses its wall).
 */
function openingOutline(wall: Wall, o: Opening): { whole: boolean; hole: [number, number][] } | undefined {
  const full = windowOutline(o.shape, o.width, o.height);
  if (full.length < 3) return undefined;
  // Within the wall (e.g. a door on the wall's foot), the full outline fills the hole, which is only HOLE_MARGIN smaller.
  const whole = full.every(([u, v]) => o.u - u >= -1e-9 && o.u - u <= wall.length + 1e-9 && o.bottom + v >= wall.base - 1e-9 && o.bottom + v <= wall.top + 1e-9);
  const hole = whole ? full : clipHole({ u: o.u, bottom: o.bottom, outline: full }, wall.length, wall.base, wall.top);
  return hole.length < 3 ? undefined : { whole, hole };
}

/**
 * Fills the hole the wall has for `o` (see WallHole): the reveal (the hole's sides, REVEAL_DEPTH deep, in the wall
 * colour × REVEAL_SHADE), the glass at its back with a FRAME_WIDTH trim ring, and for windows a sill under the hole
 * (for rect windows also a lintel above it).
 * An opening that reaches past its wall fills only the hole the wall cuts (clipHole): no frame ring then, and no sill or
 * lintel where the hole's bottom or top is cut off.
 * The outline is (u, v) with u to the right as seen from outside, which is the −a→b direction of the wall.
 * `aoGround` is the wall's ground, so the opening darkens near the ground like the wall around it.
 */
export function addOpening(builder: GeometryBuilder, wall: Wall, o: Opening, colours: { trim: Color; glass: Color; wall: Color }, aoGround?: number): void {
  const at = openingPoint(wall, o);
  const tri = (a: Vec3, b: Vec3, c: Vec3, colour: Color) => builder.addTriangle(a, b, c, colour, aoGround);
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, colour: Color) => { tri(a, b, c, colour); tri(a, c, d, colour); };

  const outline = openingOutline(wall, o);
  if (!outline) return;
  const { whole, hole } = outline;
  const n = hole.length;
  const bottom = Math.min(...hole.map(([, v]) => v)), top = Math.max(...hole.map(([, v]) => v));
  const sill = !o.door && bottom <= HOLE_MARGIN + 1e-9;
  const D = -REVEAL_DEPTH;

  // Reveal: each side of the hole from the wall plane back to the glass, facing into the hole.
  // Under a window the sill's top is the bottom of the reveal.
  const reveal = colours.wall.clone().multiplyScalar(REVEAL_SHADE);
  for (let i = 0; i < n; i++) {
    const [iu, iv] = hole[i]!; const [ju, jv] = hole[(i + 1) % n]!;
    if (sill && iv <= bottom + 1e-9 && jv <= bottom + 1e-9) continue;
    quad(at(iu, iv, 0), at(ju, jv, 0), at(ju, jv, D), at(iu, iv, D), reveal);
  }

  // Glass at the back of the reveal, inside a trim ring FRAME_WIDTH wide; a pane too small for the ring is all glass.
  const gw = o.width - 2 * FRAME_WIDTH, gh = o.height - 2 * FRAME_WIDTH;
  const inset = whole && gw >= MIN_GLASS && gh >= MIN_GLASS
    ? windowOutline(o.shape, gw, gh).map(([u, v]): [number, number] => [u, v + FRAME_WIDTH])
    : [];
  const framed = inset.length === n;
  const glass = framed ? inset : hole;
  // A fan over the (convex) outline.
  const p0 = glass[0]!;
  builder.glass(() => {
    for (let i = 1; i < n - 1; i++) {
      tri(at(p0[0], p0[1], D), at(glass[i]![0], glass[i]![1], D), at(glass[i + 1]![0], glass[i + 1]![1], D), colours.glass);
    }
  });
  if (framed) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [iu, iv] = inset[i]!; const [ju, jv] = inset[j]!;
      const [ou, ov] = hole[i]!; const [pu, pv] = hole[j]!;
      tri(at(iu, iv, D), at(ou, ov, D), at(pu, pv, D), colours.trim);
      tri(at(iu, iv, D), at(pu, pv, D), at(ju, jv, D), colours.trim);
    }
  }

  if (o.door) return;

  /** A box from u l to r, v vb to vt, d d0 to d1, open at the back. */
  const box = (l: number, r: number, vb: number, vt: number, d0: number, d1: number) => {
    quad(at(l, vb, d1), at(r, vb, d1), at(r, vt, d1), at(l, vt, d1), colours.trim);       // front
    quad(at(l, vt, d0), at(l, vt, d1), at(r, vt, d1), at(r, vt, d0), colours.trim);       // top
    quad(at(l, vb, d0), at(r, vb, d0), at(r, vb, d1), at(l, vb, d1), colours.trim);       // bottom
    quad(at(l, vb, d0), at(l, vb, d1), at(l, vt, d1), at(l, vt, d0), colours.trim);       // left (−u)
    quad(at(r, vb, d0), at(r, vt, d0), at(r, vt, d1), at(r, vb, d1), colours.trim);       // right (+u)
  };
  // Sill and lintel overhang the hole on each side, but stop at the wall's ends (u = o.u − length and u = o.u).
  const l = Math.max(Math.min(...hole.map(([u]) => u)) - SILL_OVERHANG, o.u - wall.length);
  const r = Math.min(Math.max(...hole.map(([u]) => u)) + SILL_OVERHANG, o.u);
  if (sill) box(l, r, bottom - SILL_HEIGHT, bottom, D, SILL_OUT);   // from the glass out of the wall
  if (o.shape === 'rect' && top >= o.height - HOLE_MARGIN - 1e-9 && o.bottom + o.height + LINTEL_HEIGHT <= wall.top) box(l, r, o.height, o.height + LINTEL_HEIGHT, 0, LINTEL_OUT);
}

/**
 * The simplified body's opening (design doc 5.16.7), for a wall without holes: one flat pane of `glass` over the outline
 * addOpening fills, FAR_PANE_OUT out of the wall plane, and nothing else (no reveal, frame, sill or lintel); doors too.
 * It draws exactly when addOpening does, so both bodies number their windows the same.
 */
export function addFarOpening(builder: GeometryBuilder, wall: Wall, o: Opening, glass: Color, aoGround?: number): void {
  const outline = openingOutline(wall, o);
  if (!outline) return;
  const { hole } = outline;
  const at = openingPoint(wall, o);
  // A fan over the (convex) outline, wound as addOpening's glass.
  const p0 = at(hole[0]![0], hole[0]![1], FAR_PANE_OUT);
  builder.glass(() => {
    for (let i = 1; i < hole.length - 1; i++) {
      builder.addTriangle(p0, at(hole[i]![0], hole[i]![1], FAR_PANE_OUT), at(hole[i + 1]![0], hole[i + 1]![1], FAR_PANE_OUT), glass, aoGround);
    }
  });
}
