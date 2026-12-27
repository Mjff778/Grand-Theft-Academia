/**
 * The street furniture's bike parking (street-furniture.ts): rows of hoops by the campus's doors and post-and-ring
 * stands at the kerbs, with the bikes parked at them. Plain TypeScript: no three.js.
 */
import { rectCorners } from './footprint.ts';
import { FURNITURE_DIMS, type FurnitureItem } from './furniture-types.ts';
import type { GroundKind } from './ground-kinds.ts';
import { placeAlong, type Chain } from './street-walk-chains.ts';
import { slotHash, unevenGap } from './street-walk-grid.ts';
import { atKerb, CLEAR_WALK, kerbSpot, LEAST_WALK } from './street-walk-kerb.ts';
import { DOOR_HALF_WIDTH, furnitureRect, GAPS, LAWNS, SQUARES, type Door, type Gaps, type WalkSite } from './street-walk-site.ts';

/** Racks for one building, and the least metres between two. */
const RACKS = 2, RACK_GAP = 20;
/** Where a rack is tried: its middle this far out from the door's wall, its near end this far past the door's side. */
const RACK_OUT = [1.6, 3.2, 5, 7], RACK_ALONG = [0.3, 2.5, 5, 8];
/** A rack keeps further off crossings and other things than most: its bikes stick out. */
const RACK_GAPS: Gaps = { ...GAPS, crossing: 2, other: 0.8 };
/** Bikes at a rack: between these shares of its places, by the rack. */
const RACK_FULL = [0.3, 0.8] as const;

/**
 * From one group of rings to the next along a side of a street, metres: at least, and more on average. Busy: an arterial
 * by the university's buildings; then the other arterials, and the streets.
 */
const GROUP_GAP = { busy: [6, 13], arterial: [9, 26], street: [16, 60] } as const;
/** Metres from ring to ring in a group, plus up to RING_SPARE. */
const RING_STEP = 2.5, RING_SPARE = 0.6;
/** Metres from the kerb to a ring's post. */
const RING_SETBACK = 0.7;
/** Metres between two rings' bikes, at the least. */
const RING_ROOM = 0.5;
/** A group slides this far (m) along the kerb to find room. */
const GROUP_SLIDES = [0, 3, -3, 6, -6, 9];
const RING_GAPS: Gaps = { ...GAPS, crossing: 1.5, other: 0.55 };
/** How likely each side of a ring has a bike. */
const RING_FULL = { busy: 0.5, campus: 0.42, elsewhere: 0.16 };

const onPaving = (kind: GroundKind): boolean => kind === 'forecourt' || kind === 'base' || kind === 'sidewalk' || SQUARES.has(kind);
const onLawn = (kind: GroundKind): boolean => LAWNS.has(kind);

/** Bikes at `hoops` hoops, each side of each taken with the chance `full`. */
function parked(hoops: number, full: number, seed: number): FurnitureItem['bikes'] {
  const out: { hoop: number; side: -1 | 1 }[] = [];
  for (let hoop = 0; hoop < hoops; hoop++) for (const side of [-1, 1] as const) if (slotHash(seed * 1e6, hoop, side) < full) out.push({ hoop, side });
  return out;
}

/** Racks beside the doors of the campus's buildings, on paving where there is some, else on the lawn. */
export function placeRacks(site: WalkSite, doors: readonly Door[]): void {
  const byBuilding = new Map<string, Door[]>();
  for (const door of doors) {
    if (!site.inPlay(door.x, door.z)) continue;
    const building = site.buildingAt(door.x + Math.sin(door.yaw) * 0.5, door.z + Math.cos(door.yaw) * 0.5);
    if (!building?.campus) continue;
    const list = byBuilding.get(building.id);
    if (list) list.push(door);
    else byBuilding.set(building.id, [door]);
  }
  for (const list of byBuilding.values()) {
    let count = 0;
    for (const door of list) {
      if (count === RACKS) break;
      if (site.near('bike-rack', door.x, door.z, RACK_GAP)) continue;
      const rack = rackBy(site, door);
      if (!rack) continue;
      site.put(rack);
      count++;
    }
  }
}

function rackBy(site: WalkSite, door: Door): FurnitureItem | null {
  const seed = slotHash(door.x * 10, door.z * 10);
  const fx = -Math.sin(door.yaw), fz = -Math.cos(door.yaw);
  const most = 4 + Math.floor(slotHash(seed * 1e6, 1) * 5);
  const sides = slotHash(seed * 1e6, 2) < 0.5 ? [1, -1] : [-1, 1];
  for (const ok of [onPaving, onLawn]) {
    for (const hoops of [most, 5, 3]) {
      if (hoops > most) continue;
      for (const out of RACK_OUT) {
        for (const along of RACK_ALONG) {
          for (const s of sides) {
            const off = (DOOR_HALF_WIDTH + along + hoops * FURNITURE_DIMS.rack.gap / 2) * s;
            const x = door.x + fx * out - fz * off, z = door.z + fz * out + fx * off;
            if (!site.inPlay(x, z, 1)) continue;
            const item: FurnitureItem = { kind: 'bike-rack', x, z, yaw: door.yaw, count: hoops, bikes: [], seed };
            const rect = furnitureRect(item);
            if (site.blocked(rect, ok, RACK_GAPS)) continue;
            // All of it on one kind of surface: not half over a lawn's edge, nor over a step between two pavings.
            const here = site.kind(x, z);
            if (rectCorners(rect).some(([cx, cz]) => site.kind(cx, cz) !== here)) continue;
            // A rack on a sidewalk leaves the walk in front of it.
            const half = FURNITURE_DIMS.rack.depth / 2;
            if (here === 'sidewalk' && site.room(x + fx * half, z + fz * half, fx, fz, LEAST_WALK) < LEAST_WALK) continue;
            const full = RACK_FULL[0] + (RACK_FULL[1] - RACK_FULL[0]) * slotHash(seed * 1e6, 3);
            return { ...item, bikes: parked(hoops, full, seed) };
          }
        }
      }
    }
  }
  return null;
}

/** Post-and-ring stands at the kerbs, two to four together, the groups at uneven distances. */
export function placeRings(site: WalkSite, streets: readonly Chain[]): void {
  for (const street of streets) {
    for (const side of [1, -1]) {
      let d = unevenGap(slotHash(street.seed, side, 20), 4, 25);
      for (let n = 0; d < street.length; n++) {
        const at = placeAlong(street.points, street.stations, d);
        const arterial = street.arterial[at.i]!, campus = site.campus(at.x, at.z);
        const [least, spare] = GROUP_GAP[arterial ? (campus ? 'busy' : 'arterial') : 'street'];
        const count = 2 + Math.floor(slotHash(street.seed, side, n, 21) * 3);
        const step = RING_STEP + RING_SPARE * slotHash(street.seed, side, n, 22);
        if (site.inPlay(at.x, at.z)) {
          const full = RING_FULL[campus ? (arterial ? 'busy' : 'campus') : 'elsewhere'];
          for (const item of ringGroup(site, street, side, d, count, step, (k) => slotHash(street.seed, side, n, 23, k))) site.put({ ...item, bikes: parked(1, full, item.seed) });
        }
        d += (count - 1) * step + unevenGap(slotHash(street.seed, side, n, 24), least, spare);
      }
    }
  }
}

/** The rings of one group that may stand: the first place with two or more free side by side, best with 2.1 m of walk behind them. */
function ringGroup(site: WalkSite, street: Chain, side: number, d: number, count: number, step: number, seedOf: (k: number) => number): FurnitureItem[] {
  let best: FurnitureItem[] = [];
  for (const slide of GROUP_SLIDES) {
    const run: FurnitureItem[] = [];
    let wide = true;
    for (let k = 0; k < count; k++) {
      // Too few rings left to make a row of two.
      if (run.length + count - k < 2) break;
      const spot = kerbSpot(site, street, d + slide + k * step, side, 3);
      const ring = spot && atKerb(site, spot, { kind: 'bike-ring', back: RING_SETBACK, facing: 1, seed: seedOf(k), gaps: RING_GAPS });
      const last = run[run.length - 1];
      // On a bend the kerb's places close up or spread out: the group stays a row of rings, each clear of the last.
      const apart = last && ring ? Math.hypot(ring.item.x - last.x, ring.item.z - last.z) : step;
      const spaced = apart >= FURNITURE_DIMS.ring.length + RING_ROOM && apart <= step + 0.6;
      if (ring && spaced) {
        run.push(ring.item);
        wide &&= ring.clear >= CLEAR_WALK;
      } else if (run.length >= 2) break;
      else run.length = 0;
      if (ring && !spaced && run.length === 0) run.push(ring.item);
    }
    if (run.length < 2) continue;
    if (wide) return run;
    if (best.length === 0) best = run;
  }
  return best;
}
