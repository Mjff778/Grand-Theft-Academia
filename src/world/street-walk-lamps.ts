/**
 * The street furniture's lamps (street-furniture.ts): tall ones along the streets, short ones along the paths of the
 * campus and the parks and round the edges of the squares. Plain TypeScript: no three.js.
 */
import { FURNITURE_DIMS, type FurnitureItem } from './furniture-types.ts';
import { fromCm, type GroundPack } from './ground-format.ts';
import { signedArea, type XZ } from './ring.ts';
import { placeAlong, slotSeed, stationsOf, type Chain } from './street-walk-chains.ts';
import { slotHash } from './street-walk-grid.ts';
import { CLEAR_WALK, kerbSpot, LEAST_WALK } from './street-walk-kerb.ts';
import { clearanceOf, furnitureRect, GAPS, LAWNS, PATHS, SQUARES, yawTo, type Gaps, type WalkSite } from './street-walk-site.ts';

/**
 * Metres between a street's lamps on each side; where it is narrower than WIDE, one every NARROW_STEP, on alternating
 * sides. The width is the street's at each slot: a chain of streets may change from one to the other.
 */
const STEP = 38, NARROW_STEP = 35, WIDE = 10;
/** A lamp's slot slides this far (m) along the kerb to get off a crossing or out of the leaves: the nearest places first. */
const SLIDES = [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6, 7.5, -7.5, 9, -9, 10.5, -10.5, 12, -12];
/** No two street lamps stand closer than this, metres. */
const STREET_LAMP_GAP = 14;
/** Metres from the kerb to a lamp's foot; behind a walk too narrow for it, metres from the walk's far edge. */
const SETBACK = 0.65, BEHIND_WALK = 0.35;
/** A lamp stands behind a walk only up to this wide (m), measured from 0.5 m off the kerb. */
const WALK_BEHIND = 3.5;
const LAMP_GAPS: Gaps = { ...GAPS, dip: 0.6 };
/** Behind a narrow walk a lamp may stand close to a front wall. */
const TIGHT_GAPS: Gaps = { ...LAMP_GAPS, wall: 0.15 };

/**
 * What is wrong with a place, to choose between a slot's places: a lamp deep in the leaves is worse than one a little in
 * them, leaving 1.8 m of walk is worse than 2.1 m, and the nearer to the slot the better.
 */
const cost = (leaf: number, narrow: boolean, fallback: boolean, slide: number): number =>
  (leaf > 0 ? 2 + 4 * leaf : 0) + (narrow ? NARROW : 0) + (fallback ? FALLBACK : 0) + Math.abs(slide) * 0.02;
const NARROW = 0.5, FALLBACK = 1;

interface Option { item: FurnitureItem; cost: number }

/**
 * The lamp at a kerb place, or null where it may not stand or would cost `bound` or more. `fallback`: behind a narrow
 * walk, or at a kerb without one.
 */
function streetLampAt(site: WalkSite, street: Chain, d: number, side: number, slide: number, seed: number, fallback: boolean, bound: number): Option | null {
  // Even clear of the leaves, the slide alone may cost too much.
  if (cost(0, false, fallback, slide) >= bound) return null;
  const q = kerbSpot(site, street, d + slide, side, 3);
  if (!q) return null;
  const { foot, reach, headY } = FURNITURE_DIMS.streetLamp;
  /** The lamp's foot `back` metres from the kerb and the leaves at its head, unless what is quick to ask about rules it out. */
  const quick = (back: number): { x: number; z: number; leaf: number } | null => {
    const x = q.x + q.ix * back, z = q.z + q.iz * back;
    // A place that cannot beat the best so far needs nothing more.
    const leaf = site.leafAt(x - q.ix * reach, headY, z - q.iz * reach);
    if (cost(leaf, false, fallback, slide) >= bound) return null;
    return site.inPlay(x, z) && !site.near('street-lamp', x, z, STREET_LAMP_GAP) ? { x, z, leaf } : null;
  };
  const kindAt = (back: number) => site.kind(q.x + q.ix * back, q.z + q.iz * back);
  let at: { x: number; z: number; leaf: number } | null, walkAtKerb: boolean, narrow = false;
  if (!fallback) {
    if (!(at = quick(SETBACK))) return null;
    walkAtKerb = kindAt(0.5) === 'sidewalk';
    // A walk at the kerb or within 5 m of it, or park lawn.
    const lawn = LAWNS.has(kindAt(SETBACK) ?? 'road') && LAWNS.has(kindAt(2) ?? 'road');
    let walk = walkAtKerb || lawn;
    for (let b = 1; b <= 5 && !walk; b++) {
      const k = kindAt(b);
      if (k === null || k === 'road' || k === 'lane' || k === 'parking') break;
      walk = k === 'sidewalk';
    }
    if (!walk) return null;
  } else {
    // Behind the walk the foot is at most this far from the kerb: a lamp near enough to the kerb's place is near enough to it.
    if (site.near('street-lamp', q.x, q.z, STREET_LAMP_GAP - (0.5 + WALK_BEHIND + BEHIND_WALK))) return null;
    walkAtKerb = kindAt(0.5) === 'sidewalk';
    let back = SETBACK;
    if (walkAtKerb) {
      const walk = site.reachOf(q.x + q.ix * 0.5, q.z + q.iz * 0.5, q.ix, q.iz, WALK_BEHIND, (k) => k === 'sidewalk');
      if (walk === WALK_BEHIND) return null;
      back = 0.5 + walk + BEHIND_WALK;
    }
    if (!(at = quick(back))) return null;
  }
  const { x, z, leaf } = at;
  const item: FurnitureItem = { kind: 'street-lamp', x, z, yaw: yawTo(-q.ix, -q.iz), count: 1, bikes: [], seed };
  if (site.blocked(furnitureRect(item), undefined, fallback ? TIGHT_GAPS : LAMP_GAPS, clearanceOf('street-lamp'))) return null;
  if (!fallback && walkAtKerb) {
    const clear = site.room(x + q.ix * foot / 2, z + q.iz * foot / 2, q.ix, q.iz, CLEAR_WALK);
    if (clear < LEAST_WALK) return null;
    narrow = clear < CLEAR_WALK;
  }
  return { item, cost: cost(leaf, narrow, fallback, slide) };
}

/**
 * The cheapest place a slot slides to, taken as soon as one has nothing against it but the slide. `at` is told the cost
 * to beat, and may give up on a place that cannot.
 */
function cheapest(slides: readonly number[], at: (slide: number, bound: number) => Option | null): Option | null {
  let best: Option | null = null;
  for (const slide of slides) {
    const o = at(slide, best?.cost ?? Infinity);
    if (o && (!best || o.cost < best.cost)) best = o;
    if (best && best.cost < NARROW) break;
  }
  return best;
}

export function placeStreetLamps(site: WalkSite, streets: readonly Chain[]): void {
  for (const street of streets) {
    if (street.length < 15) continue;
    const a = street.points[0]!, b = street.points[street.points.length - 1]!;
    // Slots are counted along the street's direction across the whole map, west to east or north to south, so that the
    // two carriageways of a divided road, and a street's pieces, keep step.
    const chord = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / chord, uz = (b[1] - a[1]) / chord;
    const way = ux + uz < 0 ? -1 : 1;
    const start = way * (a[0] * ux + a[1] * uz), end = start + way * street.length;
    for (const side of [1, -1]) {
      // Two rows of slots: the wide streets' and the narrow streets'; each keeps the slots that fall on its kind of street.
      for (const wide of [true, false]) {
        const step = wide ? STEP : 2 * NARROW_STEP;
        const offset = side * way > 0 ? step / 2 : 0;
        for (let k = Math.ceil((Math.min(start, end) - offset) / step); k * step + offset <= Math.max(start, end); k++) {
          const jitter = (wide ? slotHash(k, side, street.seed) : slotHash(k, side, street.seed, 2)) - 0.5;
          const d = (k * step + offset + jitter * 4 - start) * way;
          const at = placeAlong(street.points, street.stations, d);
          if (street.width[at.i]! >= WIDE !== wide || !site.inPlay(at.x, at.z)) continue;
          const seed = slotHash(k, side, street.seed, wide ? 1 : 3);
          const places = (fallback: boolean, bound: number) =>
            cheapest(SLIDES, (slide, beat) => streetLampAt(site, street, d, side, slide, seed, fallback, Math.min(bound, beat)));
          let best = places(false, Infinity);
          if (!best || best.cost > FALLBACK) best = places(true, best?.cost ?? Infinity) ?? best;
          if (best) site.put(best.item);
        }
      }
    }
  }
}

/** Metres between path lamps, and the least between two lamps of any kind there. */
const PATH_STEP = 34, PATH_LAMP_GAP = 20;
/** Metres from a path's edge to a lamp's foot. */
const PATH_SETBACK = 0.45;
/** Metres from a path's line to its edge at most: further is no path but open paving. */
const WIDEST = 4.5;
const PATH_SLIDES = [0, 2, -2, 4, -4, 6, -6, 8, -8];
/** A square gets lamps from this many square metres, one every SQUARE_STEP metres of its edge, SQUARE_INSET in from it. */
const SQUARE_AREA = 150, SQUARE_STEP = 30, SQUARE_INSET = 0.8;

function pathLampAt(site: WalkSite, x: number, z: number, fx: number, fz: number, seed: number, slide: number): Option | null {
  if (!site.inPlay(x, z) || site.near('street-lamp', x, z, PATH_LAMP_GAP) || site.near('path-lamp', x, z, PATH_LAMP_GAP)) return null;
  const kind = site.kind(x, z);
  if (kind === null || kind === 'sidewalk' || PATHS.has(kind)) return null;
  const item: FurnitureItem = { kind: 'path-lamp', x, z, yaw: yawTo(fx, fz), count: 1, bikes: [], seed };
  if (site.blocked(furnitureRect(item), undefined, LAMP_GAPS, clearanceOf('path-lamp'))) return null;
  return { item, cost: cost(site.leafAt(x, FURNITURE_DIMS.pathLamp.headY, z), false, false, slide) };
}

/** Lamps round the paved squares, just inside their edges: never out in the middle of one. */
export function placeSquareLamps(site: WalkSite, ground: GroundPack): void {
  for (const tile of ground.tiles) {
    if (!site.tileNear(tile.x, tile.z, ground.tileSize)) continue;
    tile.kind.forEach((k, i) => {
      const kind = ground.kinds[k]!;
      if (!SQUARES.has(kind as never)) return;
      for (const flat of tile.rings[i] ?? []) {
        const ring = fromCm(flat);
        if (Math.abs(signedArea(ring)) < SQUARE_AREA) continue;
        const line: XZ[] = [...ring, ring[0]!];
        const stations = stationsOf(line), length = stations[stations.length - 1]!;
        const n = Math.max(1, Math.round(length / SQUARE_STEP)), seed = slotSeed(line[0]!, line[1]!);
        for (let s = 0; s < n; s++) {
          const d = (s + 0.5 + (slotHash(seed, s) - 0.5) * 0.3) * length / n;
          const best = cheapest(PATH_SLIDES, (slide) => {
            const p = placeAlong(line, stations, (d + slide + length) % length);
            // The square lies on the (−dz, dx) side of its rings, holes included; past a tile's border it may go on.
            const ix = -p.dz, iz = p.dx;
            if (SQUARES.has(site.kind(p.x - ix * 0.3, p.z - iz * 0.3) ?? 'road')) return null;
            const x = p.x + ix * SQUARE_INSET, z = p.z + iz * SQUARE_INSET;
            return SQUARES.has(site.kind(x, z) ?? 'road') ? pathLampAt(site, x, z, ix, iz, slotHash(seed, s, 1), slide) : null;
          });
          if (best) site.put(best.item);
        }
      }
    });
  }
}

/** Lamps beside the paths of the campus and the parks. Squares are lit from their edges, so a path's line across one gets none. */
export function placePathLamps(site: WalkSite, paths: readonly Chain[]): void {
  for (const path of paths) {
    if (path.length < 14) continue;
    const n = Math.max(1, Math.round(path.length / PATH_STEP));
    for (let k = 0; k < n; k++) {
      const d = (k + 0.5 + (slotHash(path.seed, k) - 0.5) * 0.4) * path.length / n;
      const at = placeAlong(path.points, path.stations, d);
      if (!site.inPlay(at.x, at.z) || !(site.campus(at.x, at.z) || site.park(at.x, at.z))) continue;
      const seed = slotHash(path.seed, k, 1);
      // A few lamps in a row stand on the same side of the path.
      const side = slotHash(path.seed, Math.floor(k / 4), 2) < 0.5 ? 1 : -1;
      const best = cheapest(PATH_SLIDES, (slide) => {
        if (d + slide < 0 || d + slide > path.length) return null;
        const p = placeAlong(path.points, path.stations, d + slide);
        const here = besidePath(site, p.x, p.z, -p.dz * side, p.dx * side, seed, slide);
        if (here && here.cost < NARROW) return here;
        const across = besidePath(site, p.x, p.z, p.dz * side, -p.dx * side, seed, slide);
        return here && (!across || here.cost <= across.cost) ? here : across;
      });
      if (best) site.put(best.item);
    }
  }
}

/** A lamp beside the path at (x, z) on its (nx, nz) side; null off a path. */
function besidePath(site: WalkSite, x: number, z: number, nx: number, nz: number, seed: number, slide: number): Option | null {
  const least = PATH_LAMP_GAP - WIDEST - PATH_SETBACK;
  if (site.near('path-lamp', x, z, least) || site.near('street-lamp', x, z, least)) return null;
  const kind = site.kind(x, z);
  if (kind === null || !(PATHS.has(kind) || kind === 'sidewalk')) return null;
  // A sidewalk only where it is a walk through a park: the streets' own have the street's lamps.
  if (kind === 'sidewalk' && site.near('street-lamp', x, z, 30)) return null;
  const edge = site.reachOf(x, z, nx, nz, WIDEST, (k) => k === kind);
  if (edge === WIDEST) return null;
  const out = edge + PATH_SETBACK;
  const px = x + nx * out, pz = z + nz * out;
  if (SQUARES.has(site.kind(px, pz) ?? 'road')) return null;
  return pathLampAt(site, px, pz, -nx, -nz, seed, slide);
}

/** Along lawn edges: one place every this many metres, where no lamp stands within DARK. */
const EDGE_STEP = 17, DARK = 26;

/**
 * Lamps on the lawns beside the walks the map draws as areas only, with no line to follow: along the lawns' edges on the
 * campus and in the parks, wherever the lamps placed before leave a walk dark.
 */
export function placeLawnEdgeLamps(site: WalkSite, ground: GroundPack): void {
  // First the places clear of leaves and then, where a walk is still dark, any.
  for (const most of [NARROW, Infinity]) {
    for (const tile of ground.tiles) if (site.tileNear(tile.x, tile.z, ground.tileSize)) for (const flat of tile.edges) lightEdge(site, fromCm(flat), most);
  }
}

function lightEdge(site: WalkSite, line: readonly XZ[], most: number): void {
  const stations = stationsOf(line), length = stations[stations.length - 1]!;
  if (length < EDGE_STEP) return;
  const n = Math.round(length / EDGE_STEP), seed = slotSeed(line[0]!, line[line.length - 1]!);
  for (let k = 0; k < n; k++) {
    const p = placeAlong(line, stations, (k + 0.5 + (slotHash(seed, k, 30) - 0.5) * 0.5) * length / n);
    // The lawn is on the (−dz, dx) side.
    const lx = -p.dz, lz = p.dx;
    if (!site.inPlay(p.x, p.z) || site.near('path-lamp', p.x, p.z, DARK) || site.near('street-lamp', p.x, p.z, DARK)) continue;
    if (!(site.campus(p.x, p.z) || site.park(p.x, p.z))) continue;
    const walk = site.kind(p.x - lx * 0.4, p.z - lz * 0.4);
    if (walk !== 'sidewalk' && !PATHS.has(walk ?? 'road')) continue;
    const lamp = pathLampAt(site, p.x + lx * PATH_SETBACK, p.z + lz * PATH_SETBACK, -lx, -lz, slotHash(seed, k, 31), 0);
    if (lamp && lamp.cost < most) site.put(lamp.item);
  }
}
