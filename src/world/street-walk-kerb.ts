/**
 * Places at a street's kerb, found from its centreline: what stands on a sidewalk (street-furniture.ts) is spaced along
 * the street and set back from the kerb. Plain TypeScript: no three.js.
 */
import type { FurnitureItem, FurnitureKind } from './furniture-types.ts';
import type { GroundKind } from './ground-kinds.ts';
import { placeAlong, type Chain } from './street-walk-chains.ts';
import { furnitureRect, yawTo, type Gaps, type WalkSite } from './street-walk-site.ts';

/** Metres of sidewalk left beside a thing: as asked for on busy streets, and the least anywhere. */
export const CLEAR_WALK = 2.1, LEAST_WALK = 1.8;

/** Metres past the road's half width the kerb is looked for. */
const KERB_REACH = 12;

/** A point on a street's kerb: the unit direction along it, and the one away from the road. */
export interface KerbSpot { x: number; z: number; tx: number; tz: number; ix: number; iz: number; arterial: boolean }

/** Per site and street, the kerb's distance from the centreline at a whole number of centimetres along it, per side. */
const rays = new WeakMap<WalkSite, Map<Chain, Map<number, number>>>();

/** The cache of kerbOut for one site and street. */
function raysOf(site: WalkSite, street: Chain): Map<number, number> {
  let bySite = rays.get(site);
  if (!bySite) rays.set(site, bySite = new Map());
  let byStreet = bySite.get(street);
  if (!byStreet) bySite.set(street, byStreet = new Map());
  return byStreet;
}

/** Metres from the centreline `cm` centimetres along a street to its kerb on `side`, straight out; Infinity where none is near. */
function kerbOut(site: WalkSite, street: Chain, cache: Map<number, number>, cm: number, side: number): number {
  const key = 2 * cm + (side > 0 ? 1 : 0);
  let out = cache.get(key);
  if (out === undefined) {
    const p = placeAlong(street.points, street.stations, cm / 100);
    out = site.kerbAhead(p.x, p.z, -p.dz * side, p.dx * side, street.width[p.i]! / 2 + KERB_REACH);
    cache.set(key, out);
  }
  return out;
}

/**
 * The kerb `d` metres along a street (to the centimetre), on its right (side 1) or left (−1); null past its ends, where
 * no kerb is near, and where the kerb is not straight for `half` metres each way: at corners, bends and lay-bys.
 */
export function kerbSpot(site: WalkSite, street: Chain, d: number, side: number, half: number): KerbSpot | null {
  const cm = Math.round(d * 100);
  d = cm / 100;
  if (d < half || d > street.length - half) return null;
  const p = placeAlong(street.points, street.stations, d);
  const nx = -p.dz * side, nz = p.dx * side;
  const reach = street.width[p.i]! / 2 + KERB_REACH;
  const cache = raysOf(site, street);
  const middle = kerbOut(site, street, cache, cm, side);
  if (middle === Infinity) return null;
  // Out from the line along the street at d, `t` metres on: on the same straight piece, the kerb measured from there.
  const out = (t: number): number => {
    const q = placeAlong(street.points, street.stations, d + t);
    return q.i === p.i ? kerbOut(site, street, cache, cm + Math.round(t * 100), side) : site.kerbAhead(p.x + p.dx * t, p.z + p.dz * t, nx, nz, reach);
  };
  const ahead = out(half), behind = out(-half);
  if (Math.abs(ahead - middle) > 0.25 * half || Math.abs(behind - middle) > 0.25 * half || !(Math.abs(ahead - 2 * middle + behind) <= 0.18 * half)) return null;
  const slope = (ahead - behind) / (2 * half), q = Math.hypot(1, slope);
  const tx = (p.dx + nx * slope) / q, tz = (p.dz + nz * slope) / q;
  return { x: p.x + nx * middle, z: p.z + nz * middle, tx, tz, ix: -tz * side, iz: tx * side, arterial: street.arterial[p.i]! };
}

export interface KerbItem {
  kind: FurnitureKind;
  /** Metres from the kerb to its middle. */
  back: number;
  /** 1 to face the walk, −1 to face the road. */
  facing: 1 | -1;
  seed: number;
  gaps: Gaps;
}

const onSidewalk = (kind: GroundKind): boolean => kind === 'sidewalk';

/** The item standing at a kerb, and the metres of walk left behind it (measured up to CLEAR_WALK); null where it may not stand. */
export function atKerb(site: WalkSite, spot: KerbSpot, o: KerbItem): { item: FurnitureItem; clear: number } | null {
  const x = spot.x + spot.ix * o.back, z = spot.z + spot.iz * o.back;
  if (site.kind(x, z) !== 'sidewalk' || !site.inPlay(x, z)) return null;
  const item: FurnitureItem = { kind: o.kind, x, z, yaw: yawTo(spot.ix * o.facing, spot.iz * o.facing), count: 1, bikes: [], seed: o.seed };
  const rect = furnitureRect(item);
  // Most walks that are too narrow show it at one point, before anything is measured.
  if (!site.walkable(x + spot.ix * (rect.hw + LEAST_WALK), z + spot.iz * (rect.hw + LEAST_WALK))) return null;
  if (site.blocked(rect, onSidewalk, o.gaps)) return null;
  let clear = CLEAR_WALK;
  for (const u of [0, -rect.hl, rect.hl]) {
    clear = Math.min(clear, site.room(x + spot.ix * rect.hw + spot.tx * u, z + spot.iz * rect.hw + spot.tz * u, spot.ix, spot.iz, CLEAR_WALK));
    if (clear < LEAST_WALK) return null;
  }
  return { item, clear };
}

/** The first of `shifts` (metres along the street from `d`) where the item leaves CLEAR_WALK; else the first that leaves `least`. */
export function bestAtKerb(site: WalkSite, street: Chain, d: number, side: number, half: number, shifts: readonly number[], o: KerbItem, least = LEAST_WALK): FurnitureItem | null {
  let tight: FurnitureItem | null = null;
  for (const shift of shifts) {
    const spot = kerbSpot(site, street, d + shift, side, half);
    const at = spot && atKerb(site, spot, o);
    if (at && at.clear >= CLEAR_WALK) return at.item;
    if (at && at.clear >= least) tight ??= at.item;
  }
  return tight;
}
