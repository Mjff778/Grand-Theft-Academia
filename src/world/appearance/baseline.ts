import { Color } from 'three';
import type { GeometryBuilder, Vec3 } from '../building-geometry.ts';
import { FACADE_MEAN } from '../facade-texture.ts';
import { normalizeRing, type XZ } from '../ring.ts';
import type { Look } from './look.ts';

/**
 * The baseline every building without a profile gets (spec 5.11): value tiers (roof darker than the walls,
 * soffit darker again, plinth and coping a step off the wall), a fixed per-building brightness jitter,
 * a plinth at the foot of the walls and a coping along a flat roof's edge.
 * "The wall" of the tiers is the textured wall: the wall colour × its facade style's FACADE_MEAN. Plinth, coping and
 * gables are drawn untextured, so their colours already carry that factor.
 */

/** A roof's luma is at most this times the (textured) wall's. */
export const ROOF_MAX_LUMA = 0.8;
/** Soffit = roof × this. */
export const SOFFIT_SHADE = 0.6;
/** Plinth and coping = textured wall × these. */
export const PLINTH_SHADE = 0.85;
export const COPING_SHADE = 1.12;
/** Every building's colours × a fixed factor in [1 − JITTER, 1 + JITTER]. */
export const JITTER = 0.05;
/** Plinth: height (m) above the wall's ground, and how far it stands out. */
export const PLINTH_HEIGHT = 0.6;
export const PLINTH_OUT = 0.04;
/** Coping: height (m) down from the roof edge, and how far it stands out. */
export const COPING_HEIGHT = 0.25;
export const COPING_OUT = 0.08;
/** A corner's miter is never longer than this many offsets (very sharp corners would spike). */
const MITER_LIMIT = 4;

/** wall: the vertex colour of the (textured) walls; gable: the textured wall, for untextured gable ends. */
export interface BaselineColours { wall: Color; roof: Color; plinth: Color; coping: Color; soffit: Color; gable: Color }

/** Rec. 709 luma of a (linear) colour. */
const luma = (c: Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

/** FNV-1a of the id → a factor in [1 − JITTER, 1 + JITTER]. */
export function jitterOf(id: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return 1 - JITTER + (2 * JITTER * (hash >>> 0)) / 0xffffffff;
}

/**
 * Jitter (by building id), roof no brighter than ROOF_MAX_LUMA × the textured wall (luma = Rec. 709 on linear colour),
 * plinth / coping / soffit factors, gables in the textured wall's colour.
 */
export function baselineColours(id: string, look: Look): BaselineColours {
  const j = jitterOf(id);
  const wall = new Color(look.wall).multiplyScalar(j);
  const textured = wall.clone().multiplyScalar(FACADE_MEAN[look.style] ?? 1);   // an unknown style draws as 'blank'
  const roof = new Color(look.roof).multiplyScalar(j);
  const limit = ROOF_MAX_LUMA * luma(textured);
  if (luma(roof) > limit) roof.multiplyScalar(limit / luma(roof));
  return {
    wall,
    roof,
    plinth: textured.clone().multiplyScalar(PLINTH_SHADE),
    coping: textured.clone().multiplyScalar(COPING_SHADE),
    soffit: roof.clone().multiplyScalar(SOFFIT_SHADE),
    gable: textured,
  };
}

/**
 * Where a corner moves when both of its edges move `by` along their outward normals (unit vectors):
 * the miter, capped at MITER_LIMIT × `by`. With one normal, straight out along it.
 */
export function miter(normals: readonly XZ[], by: number): XZ {
  const [n1, n2] = normals;
  if (!n1) return [0, 0];
  if (!n2) return [n1[0] * by, n1[1] * by];
  // m · n1 = m · n2 = by  ⇒  m = by (n1 + n2) / (1 + n1 · n2).
  const sx = n1[0] + n2[0];
  const sz = n1[1] + n2[1];
  const length = Math.hypot(sx, sz);
  if (length < 1e-9) return [n1[0] * by, n1[1] * by];   // a spike folding back on itself
  const scale = Math.min(by / (1 + n1[0] * n2[0] + n1[1] * n2[1]), (MITER_LIMIT * by) / length);
  return [sx * scale, sz * scale];
}

/** Each edge of a ring (ring.ts orientation: outward normal (dz, −dx)) with its ends moved `by` out along their miters. */
function offsetEdges(ring: readonly XZ[], by: number): { a: XZ; b: XZ; oa: XZ; ob: XZ }[] {
  const pts = normalizeRing(ring);
  const n = pts.length;
  const normals = pts.map((a, i) => {
    const b = pts[(i + 1) % n]!;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / length, -(b[0] - a[0]) / length] as XZ;
  });
  const moved = pts.map(([x, z], i): XZ => {
    const [mx, mz] = miter([normals[(i + n - 1) % n]!, normals[i]!], by);
    return [x + mx, z + mz];
  });
  return pts.map((a, i) => ({ a, b: pts[(i + 1) % n]!, oa: moved[i]!, ob: moved[(i + 1) % n]! }));
}

/** A vertical quad from y0 to y1 on a → b, facing along the edge's outward normal (same winding as GeometryBuilder.addWalls). */
function wallQuad(builder: GeometryBuilder, a: XZ, b: XZ, y0: number, y1: number, colour: Color, aoGround?: number): void {
  const a0: Vec3 = [a[0], y0, a[1]], a1: Vec3 = [a[0], y1, a[1]], b0: Vec3 = [b[0], y0, b[1]], b1: Vec3 = [b[0], y1, b[1]];
  builder.addTriangle(a0, a1, b0, colour, aoGround);
  builder.addTriangle(b0, a1, b1, colour, aoGround);
}

/** One horizontal triangle at y, facing up (or down). */
function flat(builder: GeometryBuilder, a: XZ, b: XZ, c: XZ, y: number, up: boolean, colour: Color, aoGround?: number): void {
  const ny = (c[0] - a[0]) * (b[1] - a[1]) - (b[0] - a[0]) * (c[1] - a[1]);
  const [p, q] = (ny > 0) === up ? [b, c] : [c, b];
  builder.addTriangle([a[0], y, a[1]], [p[0], y, p[1]], [q[0], y, q[1]], colour, aoGround);
}

/** The flat strip between the wall edge a → b and its moved copy oa → ob, at y. */
function strip(builder: GeometryBuilder, e: { a: XZ; b: XZ; oa: XZ; ob: XZ }, y: number, up: boolean, colour: Color, aoGround?: number): void {
  flat(builder, e.a, e.b, e.ob, y, up, colour, aoGround);
  flat(builder, e.a, e.ob, e.oa, y, up, colour, aoGround);
}

/**
 * A plinth PLINTH_OUT in front of every wall of the ring, from `base` (the wall's foot, world y) up to
 * PLINTH_HEIGHT above the wall's ground (the ground at the wall's middle, never below `base`), with a cap.
 * It is darkened from that ground up, like the wall behind it (fake AO).
 */
export function addPlinth(b: GeometryBuilder, ring: readonly XZ[], groundAt: (x: number, z: number) => number, base: number, colour: Color): void {
  for (const e of offsetEdges(ring, PLINTH_OUT)) {
    const ground = Math.max(base, groundAt((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2));
    const top = ground + PLINTH_HEIGHT;
    wallQuad(b, e.oa, e.ob, base, top, colour, ground);
    strip(b, e, top, true, colour, ground);
  }
}

/** A coping band COPING_OUT out from every wall of the ring, from `top` down COPING_HEIGHT, with its top and underside. */
export function addCoping(b: GeometryBuilder, ring: readonly XZ[], top: number, colour: Color): void {
  const bottom = top - COPING_HEIGHT;
  for (const e of offsetEdges(ring, COPING_OUT)) {
    wallQuad(b, e.oa, e.ob, bottom, top, colour);
    strip(b, e, top, true, colour);
    strip(b, e, bottom, false, colour);
  }
}
