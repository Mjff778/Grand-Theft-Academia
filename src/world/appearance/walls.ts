import type { PackBuilding } from '../pack-format.ts';
import { fromFlat } from '../pack-format.ts';
import { centroid, normalizeRing, orient, pointInRing, signedArea } from '../ring.ts';
import type { XZ } from '../ring.ts';
import type { LocalXZ, Side, WallSelector } from './profile.ts';

/** World coordinates, metres; `base`/`top` are world y. */
export interface ResolvedPart { ring: XZ[]; holes: XZ[][]; base: number; top: number }
export interface ResolvedBuilding { id: string; origin: XZ; baseY: number; parts: ResolvedPart[] }
export interface Wall { part: number; a: XZ; b: XZ; length: number; normal: XZ; side: Side; base: number; top: number }

const DEFAULT_MIN_LENGTH = 2;

/** Pack building → metres in world coordinates. The origin is the footprint centroid. */
export function resolveBuilding(b: PackBuilding): ResolvedBuilding {
  const baseY = b.baseY / 10;
  return {
    id: b.id,
    origin: centroid(fromFlat(b.footprint)),
    baseY,
    parts: b.parts.map((p) => ({
      ring: fromFlat(p.ring),
      holes: p.holes.map(fromFlat),
      base: baseY + p.base / 10,
      top: baseY + p.top / 10,
    })),
  };
}

export function toWorld(rb: ResolvedBuilding, p: LocalXZ): XZ {
  return [rb.origin[0] + p[0], rb.origin[1] + p[1]];
}

export function toLocal(rb: ResolvedBuilding, p: XZ): [number, number] {
  return [p[0] - rb.origin[0], p[1] - rb.origin[1]];
}

/** North is −z. */
export function sideOf(normal: XZ): Side {
  const [nx, nz] = normal;
  if (Math.abs(nz) >= Math.abs(nx)) return nz < 0 ? 'n' : 's';
  return nx > 0 ? 'e' : 'w';
}

/** One wall per edge of every outer ring and hole. Normals point out of the building (into the courtyard on holes). */
export function buildingWalls(rb: ResolvedBuilding): Wall[] {
  const walls: Wall[] = [];
  const addRing = (part: number, ring: XZ[], positive: boolean, base: number, top: number) => {
    const r = orient(normalizeRing(ring), positive);
    for (let i = 0; i < r.length; i++) {
      const a = r[i]!;
      const b = r[(i + 1) % r.length]!;
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      if (length === 0) continue;
      const normal: XZ = [dz / length, -dx / length];
      walls.push({ part, a, b, length, normal, side: sideOf(normal), base, top });
    }
  };
  rb.parts.forEach((p, i) => {
    addRing(i, p.ring, true, p.base, p.top);
    for (const h of p.holes) addRing(i, h, false, p.base, p.top);
  });
  return walls;
}

/** True when a world point is inside the part's outer ring and not inside one of its holes. */
export function pointInPart(part: ResolvedPart, w: XZ): boolean {
  return pointInRing(w, part.ring) && !part.holes.some((h) => pointInRing(w, h));
}

/** True for a finite [x, z] pair. Profiles are hand-written, so every list of points is checked before use. */
export function isPoint(v: unknown): v is LocalXZ {
  return Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
}

/** The valid points of a list (anything else gives none). */
export function pointList(v: unknown): LocalXZ[] {
  return Array.isArray(v) ? v.filter(isPoint) : [];
}

/** Indices of the parts that contain the point: inside the outer ring and not inside a hole. */
export function partsAt(rb: ResolvedBuilding, p: LocalXZ): number[] {
  const w = toWorld(rb, p);
  const out: number[] = [];
  rb.parts.forEach((part, i) => {
    if (pointInPart(part, w)) out.push(i);
  });
  return out;
}

/** Floor area of a part: outer ring minus holes, m². */
function partArea(part: ResolvedPart): number {
  return Math.abs(signedArea(part.ring)) - part.holes.reduce((sum, h) => sum + Math.abs(signedArea(h)), 0);
}

/**
 * The part a point picks: the smallest (by area) of the parts that contain it, so a point in a tower
 * standing inside a podium picks the tower (the same rule as the building lookup). Ties keep the lower index.
 */
export function innermostPartAt(rb: ResolvedBuilding, p: LocalXZ): number | null {
  let best: number | null = null;
  let bestArea = Infinity;
  for (const i of partsAt(rb, p)) {
    const area = partArea(rb.parts[i]!);
    if (area < bestArea) { best = i; bestArea = area; }
  }
  return best;
}

/** The innermost part of each point, without repeats, in ascending order. */
export function innermostParts(rb: ResolvedBuilding, points: unknown): number[] {
  const out = new Set<number>();
  for (const p of pointList(points)) {
    const i = innermostPartAt(rb, p);
    if (i !== null) out.add(i);
  }
  return [...out].sort((a, b) => a - b);
}

function distanceToSegment(p: XZ, a: XZ, b: XZ): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dz));
}

/** Distances closer than this (m) are a tie. */
const TIE = 1e-6;

/** The wall closest to a world point, or null when there are no walls. On a tie (coincident walls) the taller wall wins. */
export function nearestWall(walls: readonly Wall[], p: XZ): { wall: Wall; distance: number } | null {
  let best: { wall: Wall; distance: number } | null = null;
  for (const wall of walls) {
    const distance = distanceToSegment(p, wall.a, wall.b);
    if (!best || distance < best.distance - TIE || (distance <= best.distance + TIE && wall.top > best.wall.top)) best = { wall, distance };
  }
  return best;
}

const SIDES: readonly Side[] = ['n', 'e', 's', 'w'];

/**
 * The walls a selector picks. Every field narrows the result: `parts` keeps the walls of the innermost part
 * at each point; `walls` replaces `sides` (nearest wall to each point, among the walls `parts` keeps).
 * `minLength` (default 2 m) applies to side selection; it applies to `walls` only when written out.
 * Fields of the wrong type count as absent (checkProfile reports them).
 */
export function selectWalls(rb: ResolvedBuilding, walls: readonly Wall[], sel: WallSelector): Wall[] {
  let pool: readonly Wall[] = walls;
  if (sel.parts !== undefined) {
    const inParts = new Set(innermostParts(rb, sel.parts));
    pool = walls.filter((w) => inParts.has(w.part));
  }
  const minLength = typeof sel.minLength === 'number' ? sel.minLength : undefined;
  if (Array.isArray(sel.walls)) {
    const picked = [...new Set(pointList(sel.walls).flatMap((pt) => {
      const near = nearestWall(pool, toWorld(rb, pt));
      return near ? [near.wall] : [];
    }))];
    return minLength === undefined ? picked : picked.filter((w) => w.length >= minLength);
  }
  const sides = Array.isArray(sel.sides) ? sel.sides.filter((s) => SIDES.includes(s)) : null;
  const picked = sides ? pool.filter((w) => sides.includes(w.side)) : [...pool];
  return picked.filter((w) => w.length >= (minLength ?? DEFAULT_MIN_LENGTH));
}
