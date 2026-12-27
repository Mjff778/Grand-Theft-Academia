/**
 * What the building profiles and the street entries add at the ground, as places in the world, for the street
 * furniture's placement (street-furniture.ts): the profiles' doors (kept clear; bike racks stand beside the campus's),
 * the street entries' doors (kept clear, porch steps and front walk included), and the parts both build low enough to
 * stand in a lamp's way where the pack's massing has nothing: blocks, porches, columns, canopies, low roofs.
 * Plain TypeScript: no three.js.
 */
import type { BuildingProfile, LocalXZ, RoofPart } from './appearance/profile.ts';
import type { StreetEntryBase } from './appearance/street-profile.ts';
import { buildingWalls, isPoint, nearestWall, pointList, resolveBuilding, toWorld, type ResolvedBuilding, type Wall } from './appearance/walls.ts';
import type { PackBuilding } from './pack-format.ts';
import { pointInRing, type XZ } from './ring.ts';
import { HEADROOM, PART_CLEAR, type Door, type GroundPart } from './street-walk-site.ts';

/** The doors of `profiles` (loadProfiles' `profile`s), each on the wall it names and facing out of it; profiles of buildings that are not in `buildings` give none. */
export function doorsOf(profiles: Iterable<Pick<BuildingProfile, 'osm' | 'doors'>>, buildings: readonly PackBuilding[]): Door[] {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const out: Door[] = [];
  for (const profile of profiles) {
    const building = byId.get(profile.osm);
    if (!building || !Array.isArray(profile.doors) || profile.doors.length === 0) continue;
    const resolved = resolveBuilding(building), walls = buildingWalls(resolved);
    // Profiles are written by hand: a door without a usable point is skipped (checkProfile reports it).
    for (const point of pointList(profile.doors.map((d) => d?.wall))) {
      const near = nearestWall(walls, toWorld(resolved, point));
      if (near) out.push(doorOn(near.wall, toWorld(resolved, point)));
    }
  }
  return out;
}

/** The door at the foot of `wall` nearest to `at`, facing out of it. */
function doorOn(wall: Wall, at: XZ): Door {
  const { a, normal } = wall;
  const off = (at[0] - a[0]) * normal[0] + (at[1] - a[1]) * normal[1];
  return { x: at[0] - normal[0] * off, z: at[1] - normal[1] * off, yaw: Math.atan2(-normal[0], -normal[1]) };
}

/** A street wall up to this long (m) is a house's: its door, steps and front walk may be anywhere along it. */
const HOUSE_FRONT = 12;
/** Metres kept free out from a street entry's door, at most: its porch, its steps and its front walk, up to the sidewalk. */
export const ENTRY_DEPTH = 5;
/** Walls in line with the street wall: within this angle (degrees) and this offset (m) of it (as the street entries' own). */
const FRONT_ANGLE = 5, FRONT_OFFSET = 0.5;

/**
 * The doors of the street entries (matchStreetEntries' matched entries), only to keep clear: on a house's street wall
 * the whole frontage, ENTRY_DEPTH metres out but no further than the sidewalk; on a longer one the place at `front`.
 * Where the archetype puts a door is not known here (archetype-kit needs three.js), so a house's whole front is kept.
 */
export function entryDoorsOf(entries: Iterable<Pick<StreetEntryBase, 'osm' | 'front'>>, buildings: readonly PackBuilding[]): Door[] {
  return frontsOf(entries, buildings).map(({ length, at, middle }) => (length <= HOUSE_FRONT ? { ...middle, half: length / 2, depth: ENTRY_DEPTH, yard: true } : { ...at, depth: ENTRY_DEPTH, yard: true }));
}

/** What the archetypes have where an entry does not say (victorian-house.ts, street-parts.ts, archetype-kit.ts): how deep a porch is and a step, and about how far the middle of a door on the left or right is from that end. */
const PORCH_DEPTH = 1.8, STEP_RUN = 0.28, BY_AN_END = 1.2;

/**
 * The ground before the street entries' doors as far out as their porches and steps come (`depth`; at least `least` m),
 * where the entries say where their doors are; before a house that does not, all along its front.
 */
export function entryDoorwaysOf(entries: Iterable<Pick<StreetEntryBase, 'osm' | 'front' | 'doors'>>, buildings: readonly PackBuilding[], least: number): Door[] {
  return frontsOf(entries, buildings).flatMap(({ entry, length, at, middle, from }) => {
    const { porch, steps } = entry as { porch?: { width?: number; depth?: number }; steps?: number };
    const porchDepth = typeof porch === 'object' && porch !== null ? (positive(porch.depth) ? porch.depth : PORCH_DEPTH) : 0;
    const depth = Math.max(least, porchDepth + (positive(steps) ? steps * STEP_RUN : 0) + 0.5), half = positive(porch?.width) ? Math.max(1.5, porch.width / 2 + 0.3) : 1.5;
    const doors = (Array.isArray(entry.doors) ? entry.doors : []).flatMap((d, i): Door[] => {
      const off = d?.at === 'left' ? Math.min(BY_AN_END, length / 2) : d?.at === 'centre' ? length / 2 : d?.at === 'right' ? Math.max(length - BY_AN_END, length / 2) : d?.at;
      // The porch and the steps are at the first.
      return finite(off) && off >= 0 && off <= length ? [{ ...from(off), half: i === 0 ? half : 1.5, depth: i === 0 ? depth : least }] : [];
    });
    if (doors.length > 0) return doors;
    return [length <= HOUSE_FRONT ? { ...middle, half: length / 2, depth } : { ...at, half, depth }];
  });
}

/** A street entry's frontage: how long it is, the foot of its wall at `front`, at its middle, and so many metres from its left end (seen from the street). */
interface Front<E> { entry: E; length: number; at: Door; middle: Door; from(left: number): Door }

function frontsOf<E extends Pick<StreetEntryBase, 'osm' | 'front'>>(entries: Iterable<E>, buildings: readonly PackBuilding[]): Front<E>[] {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const out: Front<E>[] = [];
  for (const entry of entries) {
    const building = byId.get(entry.osm);
    if (!building || !isPoint(entry.front)) continue;
    const resolved = resolveBuilding(building), walls = buildingWalls(resolved);
    const at = toWorld(resolved, entry.front);
    const near = nearestWall(walls, at);
    if (!near) continue;
    const street = near.wall, { a, normal } = street;
    const tx = -normal[1], tz = normal[0];
    const cos = Math.cos((FRONT_ANGLE * Math.PI) / 180);
    const offset = (p: XZ): number => Math.abs((p[0] - a[0]) * normal[0] + (p[1] - a[1]) * normal[1]);
    const along = (p: XZ): number => (p[0] - a[0]) * tx + (p[1] - a[1]) * tz;
    let from = Infinity, to = -Infinity;
    for (const w of walls) {
      if (w !== street && !(w.normal[0] * normal[0] + w.normal[1] * normal[1] >= cos && offset(w.a) <= FRONT_OFFSET && offset(w.b) <= FRONT_OFFSET)) continue;
      from = Math.min(from, along(w.a), along(w.b));
      to = Math.max(to, along(w.a), along(w.b));
    }
    const on = (s: number): Door => doorOn(street, [a[0] + tx * s, a[1] + tz * s]);
    // Whoever looks at the wall has (normal z, −normal x) on their right: `t` leads to the left.
    out.push({ entry, length: to - from, at: doorOn(street, at), middle: on((from + to) / 2), from: (left) => on(to - left) });
  }
  return out;
}

/** Sides of a column's or a turret's ring. */
const ROUND = 8;
/** A part that keeps within this many metres of the massing's walls at the ground adds nothing to them: a sill, a hood, a frame. */
const HUG = 0.25;

/** From the middle of an equestrian statue without a platform to the corners of its pedestal, and from a hot dog stand's to the cooler and the boxes round it. */
const STATUE = 2.3, CART = 2.3;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const positive = (v: unknown): v is number => finite(v) && v > 0;

function boxOf(points: readonly XZ[], grow: number): { minX: number; minZ: number; maxX: number; maxZ: number } {
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (const [x, z] of points) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }
  return { minX: minX - grow, minZ: minZ - grow, maxX: maxX + grow, maxZ: maxZ + grow };
}

/** A strip `width` wide from `a` to `b`. */
function strip(a: XZ, b: XZ, width: number): XZ[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (-(b[1] - a[1]) / length) * (width / 2), nz = ((b[0] - a[0]) / length) * (width / 2);
  return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
}

function circle(c: XZ, r: number): XZ[] {
  return Array.from({ length: ROUND }, (_v, i): XZ => [c[0] + r * Math.cos((2 * Math.PI * i) / ROUND), c[1] + r * Math.sin((2 * Math.PI * i) / ROUND)]);
}

/** The convex hull of `points`, counter-clockwise (monotone chain). */
function hull(points: readonly XZ[]): XZ[] {
  const p = [...points].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  if (p.length < 3) return p;
  const cross = (o: XZ, u: XZ, v: XZ): number => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
  const half = (list: readonly XZ[]): XZ[] => {
    const out: XZ[] = [];
    for (const q of list) {
      while (out.length >= 2 && cross(out[out.length - 2]!, out[out.length - 1]!, q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  return [...half(p), ...half([...p].reverse())];
}

/** The ground a part takes up and the height of its underside above the building's foot; [] for parts on a roof or higher than PART_CLEAR. */
function groundOf(part: Record<string, unknown>, rb: ResolvedBuilding, walls: readonly Wall[]): GroundPart[] {
  const at = (p: LocalXZ): XZ => toWorld(rb, p);
  const y = part.y;
  if (finite(y) && y >= PART_CLEAR) return [];
  switch (part.type) {
    // Without `y` these stand on the building's roof.
    case 'block': case 'gableRoof': case 'wingRoof': case 'mansard': {
      const outline = pointList(part.outline);
      return finite(y) && outline.length >= 3 ? [{ ring: outline.map(at), base: y, ...(part.type === 'block' && positive(part.height) ? { top: y + part.height } : {}) }] : [];
    }
    case 'colonnade':
      // The columns and the gaps between them: nothing stands in a portico.
      return finite(y) && positive(part.radius) && isPoint(part.from) && isPoint(part.to) ? [{ ring: strip(at(part.from), at(part.to), 2 * part.radius), base: y }] : [];
    case 'turret':
      return finite(y) && positive(part.radius) ? pointList(part.at).map((p) => ({ ring: circle(at(p), part.radius as number), base: y })) : [];
    case 'skybridge':
      return finite(y) && positive(part.width) && isPoint(part.from) && isPoint(part.to) ? [{ ring: strip(at(part.from), at(part.to), part.width), base: y }] : [];
    case 'crystal': {
      const corners = Array.isArray(part.corners) ? part.corners.filter((c): c is [number, number, number] => Array.isArray(c) && c.length === 3 && c.every(finite)) : [];
      const base = Math.min(...corners.map((c) => c[1]));
      const ring = base < PART_CLEAR ? hull(corners.map(([x, , z]) => at([x, z]))) : [];
      // Flat where three corners or more are the highest: a step, a terrace.
      const top = Math.max(...corners.map((c) => c[1])), flat = corners.filter((c) => c[1] > top - 0.01).length >= 3;
      return ring.length >= 3 ? [{ ring, base, ...(flat ? { top } : {}) }] : [];
    }
    case 'equestrianStatue': {
      // Its stone oval, or the pedestal with nothing round it: the ring goes round all of that.
      if (!isPoint(part.at)) return [];
      const along = positive(part.platform) ? part.platform : STATUE, across = positive(part.platform) && positive(part.across) ? part.across : along;
      const c = at(part.at), turn = ((finite(part.facing) ? part.facing : 0) * Math.PI) / 180, fx = Math.sin(turn), fz = -Math.cos(turn);
      const ring = circle([0, 0], 1 / Math.cos(Math.PI / ROUND)).map(([u, v]): XZ => [c[0] + fx * along * u - fz * across * v, c[1] + fz * along * u + fx * across * v]);
      return [{ ring, base: finite(y) ? y : 0 }];
    }
    case 'foodCart':
      return isPoint(part.at) ? [{ ring: circle(at(part.at), CART / Math.cos(Math.PI / ROUND)), base: finite(y) ? y : 0 }] : [];
    case 'portal': {
      // A porch on its wall: `width` along it, `depth` out of it, from the wall's ground unless lifted.
      if (!isPoint(part.wall) || !positive(part.width) || !positive(part.depth)) return [];
      const p = at(part.wall), near = nearestWall(walls, p);
      if (!near) return [];
      const door = doorOn(near.wall, p), fx = -Math.sin(door.yaw), fz = -Math.cos(door.yaw);
      return [{ ring: strip([door.x, door.z], [door.x + fx * part.depth, door.z + fz * part.depth], part.width), base: finite(y) ? y : 0 }];
    }
    default:
      return [];
  }
}

/**
 * The parts that profiles (`roofParts`) and street entries (`parts`) build lower than PART_CLEAR, in the world: things
 * the pack's massing may not hold, which placed things keep clear of or stand only under with room to spare. Parts
 * of buildings not in `buildings`, and parts written wrongly (checkProfile reports them), give none.
 */
export function groundPartsOf(sources: Iterable<{ osm: string; roofParts?: readonly RoofPart[]; parts?: readonly RoofPart[] }>, buildings: readonly PackBuilding[]): GroundPart[] {
  const byId = new Map(buildings.map((b) => [b.id, b]));
  const out: GroundPart[] = [];
  for (const source of sources) {
    const building = byId.get(source.osm);
    const parts = [...(Array.isArray(source.roofParts) ? source.roofParts : []), ...(Array.isArray(source.parts) ? source.parts : [])];
    if (!building || parts.length === 0) continue;
    const rb = resolveBuilding(building), walls = buildingWalls(rb);
    // The massing at the ground (a lifted part leaves the ground under it open), its walls' ends, flat, and the box
    // round it grown by HUG: a point outside the box is outside.
    const low = rb.parts.filter((p) => p.base - rb.baseY <= HEADROOM);
    const lowWalls = walls.filter((w) => w.base - rb.baseY <= HEADROOM);
    const ends = new Float64Array(lowWalls.length * 4);
    lowWalls.forEach((w, i) => ends.set([w.a[0], w.a[1], w.b[0], w.b[1]], i * 4));
    const box = boxOf(low.flatMap((p) => p.ring), HUG);
    /** True when some of `ring` lies more than HUG outside the massing. */
    const sticksOut = (ring: readonly XZ[]): boolean => {
      const near: number[] = [];
      const b = boxOf(ring, HUG);
      if (b.minX > box.maxX || b.maxX < box.minX || b.minZ > box.maxZ || b.maxZ < box.minZ) return true;
      for (let i = 0; i < ends.length; i += 4) {
        if (Math.max(ends[i]!, ends[i + 2]!) >= b.minX && Math.min(ends[i]!, ends[i + 2]!) <= b.maxX && Math.max(ends[i + 1]!, ends[i + 3]!) >= b.minZ && Math.min(ends[i + 1]!, ends[i + 3]!) <= b.maxZ) near.push(i);
      }
      // Its corners, the middles of its sides and its middle: a part may fill a notch in the massing, corners on its walls.
      const middle: XZ = [ring.reduce((t, p) => t + p[0], 0) / ring.length, ring.reduce((t, p) => t + p[1], 0) / ring.length];
      const points = [...ring, ...ring.map((p, i): XZ => [(p[0] + ring[(i + 1) % ring.length]![0]) / 2, (p[1] + ring[(i + 1) % ring.length]![1]) / 2]), middle];
      return points.some(([x, z]) => {
        for (const i of near) {
          const ax = ends[i]!, az = ends[i + 1]!, dx = ends[i + 2]! - ax, dz = ends[i + 3]! - az;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
          const ex = x - ax - dx * t, ez = z - az - dz * t;
          if (ex * ex + ez * ez <= HUG * HUG) return false;
        }
        return !low.some((p) => pointInRing([x, z], p.ring));
      });
    };
    for (const part of parts) {
      if (typeof part !== 'object' || part === null) continue;
      for (const g of groundOf(part as unknown as Record<string, unknown>, rb, walls)) if (g.base < PART_CLEAR && sticksOut(g.ring)) out.push(g);
    }
  }
  return out;
}
