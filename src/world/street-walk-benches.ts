/**
 * The street furniture's benches and bins (street-furniture.ts): benches on the lawns along the paths and squares of the
 * campus and the parks, and at the kerbs of busy streets; bins beside benches and near street corners.
 * Plain TypeScript: no three.js.
 */
import { FURNITURE_DIMS, type FurnitureItem } from './furniture-types.ts';
import { fromCm, type GroundPack } from './ground-format.ts';
import type { GroundKind } from './ground-kinds.ts';
import { placeAlong, slotSeed, stationsOf, type Chain } from './street-walk-chains.ts';
import { CellGrid, slotHash, unevenGap } from './street-walk-grid.ts';
import { bestAtKerb, CLEAR_WALK, LEAST_WALK } from './street-walk-kerb.ts';
import { furnitureRect, GAPS, LAWNS, PATHS, SQUARES, yawTo, type Gaps, type WalkSite } from './street-walk-site.ts';

/** Metres along a lawn's edge from one bench to the next: at least the first, the second more on average. */
const LAWN_GAP = [22, 92] as const;
/** The same where the lawn's edge faces a square. */
const SQUARE_GAP = [10, 30] as const;
/** The same along each side of a busy street. */
const KERB_GAP = [50, 140] as const;
/** This share of the lawn benches are a pair, their middles this far apart (m). */
const PAIRS = 0.2, PAIR_STEP = 2.6;
/** Metres from a lawn's edge to a bench's middle, and the least paving in front of it. */
const LAWN_SETBACK = 0.5, LEAST_PAVING = 1.4;
/** A lawn bench has no road, lane or parking this close (m) behind it: a verge between a walk and the traffic is no place to sit. */
const QUIET_BACK = 4;
const TRAFFIC: ReadonlySet<GroundKind | null> = new Set<GroundKind | null>(['road', 'lane', 'parking']);
/** This share of the benches have a bin beside them, its middle this far from the bench's (m); no two bins are nearer than BIN_GAP. */
const BINNED = 0.45, BIN_STEP = 1.9, BIN_GAP = 18;
/** This share of the four places round a crossing's ends has a bin, this far (m) from the crossing's middle: the nearest that is free. */
const CORNER_BINS = 0.62, CORNER_SHIFTS = [4.5, 5.5, 6.5, 8, 10, 12, 14];
const SLIDES = [0, 2, -2, 4, -4, 7, -7];
const KERB_SLIDES = [0, 3, -3, 6, -6];
const BENCH_GAPS: Gaps = { ...GAPS, crossing: 1.5, other: 0.6 };
const BIN_GAPS: Gaps = { ...GAPS, other: 0.45 };

const onLawn = (kind: GroundKind): boolean => LAWNS.has(kind);
const faced = (kind: GroundKind | null): boolean => kind !== null && (PATHS.has(kind) || SQUARES.has(kind) || kind === 'sidewalk');

/** A bin beside a bench, on either side of it. */
function binBeside(site: WalkSite, bench: FurnitureItem, seed: number): void {
  const { ax, az } = furnitureRect(bench);
  for (const s of seed < 0.5 ? [1, -1] : [-1, 1]) {
    const x = bench.x + ax * s * BIN_STEP, z = bench.z + az * s * BIN_STEP;
    const bin: FurnitureItem = { kind: 'bin', x, z, yaw: bench.yaw, count: 1, bikes: [], seed };
    if (!site.inPlay(x, z) || site.near('bin', x, z, BIN_GAP) || site.blocked(furnitureRect(bin), undefined, BIN_GAPS)) continue;
    // At a kerb the bin stands on the walk the bench stands on, and leaves it; on a lawn, on the lawn.
    const ground = site.kind(x, z);
    if (ground !== site.kind(bench.x, bench.z)) continue;
    const fx = -Math.sin(bench.yaw), fz = -Math.cos(bench.yaw), front = FURNITURE_DIMS.bin.depth / 2;
    if (ground === 'sidewalk' && site.room(x + fx * front, z + fz * front, fx, fz, LEAST_WALK) < LEAST_WALK) continue;
    site.put(bin);
    return;
  }
}

/** Benches on the lawns' edges, looking at the paving, at uneven distances. */
export function placeLawnBenches(site: WalkSite, ground: GroundPack): void {
  const half = FURNITURE_DIMS.bench.length / 2;
  for (const tile of ground.tiles) {
    if (!site.tileNear(tile.x, tile.z, ground.tileSize)) continue;
    for (const flat of tile.edges) {
      const line = fromCm(flat);
      const stations = stationsOf(line), length = stations[stations.length - 1]!;
      if (length < 6) continue;
      const seed = slotSeed(line[0]!, line[line.length - 1]!);
      /** The bench `d` metres along the edge, or null. */
      const benchAt = (d: number, spacing: number, shade: number): FurnitureItem | null => {
        if (d < half + 0.3 || d > length - half - 0.3) return null;
        const p = placeAlong(line, stations, d), a = placeAlong(line, stations, d - half), b = placeAlong(line, stations, d + half);
        if (a.dx * b.dx + a.dz * b.dz < 0.985) return null;
        // The lawn is on the (−dz, dx) side.
        const lx = -p.dz, lz = p.dx;
        if (!faced(site.kind(p.x - lx * 0.4, p.z - lz * 0.4))) return null;
        const x = p.x + lx * LAWN_SETBACK, z = p.z + lz * LAWN_SETBACK;
        if (!site.inPlay(x, z, 1.5) || site.near('bench', x, z, spacing)) return null;
        const item: FurnitureItem = { kind: 'bench', x, z, yaw: yawTo(-lx, -lz), count: 1, bikes: [], seed: shade };
        if (site.blocked(furnitureRect(item), onLawn, BENCH_GAPS)) return null;
        if (site.room(p.x - lx * 0.05, p.z - lz * 0.05, -lx, -lz, LEAST_PAVING) < LEAST_PAVING) return null;
        // Behind it, from its back, across its middle and its ends.
        const back = LAWN_SETBACK + FURNITURE_DIMS.bench.depth / 2;
        for (let b = back; b <= QUIET_BACK + back; b += 0.5) {
          for (const u of [0, -half, half]) if (TRAFFIC.has(site.kind(p.x + lx * b + p.dx * u, p.z + lz * b + p.dz * u))) return null;
        }
        return item;
      };
      let d = unevenGap(slotHash(seed, 0), 0, LAWN_GAP[1]);
      for (let n = 1; d < length; n++) {
        const from = d, at = placeAlong(line, stations, from);
        const gap = SQUARES.has(site.kind(at.x + at.dz * 0.4, at.z - at.dx * 0.4) ?? 'road') ? SQUARE_GAP : LAWN_GAP;
        d += unevenGap(slotHash(seed, n), gap[0], gap[1]);
        if (!site.inPlay(at.x, at.z) || !(site.campus(at.x, at.z) || site.park(at.x, at.z))) continue;
        const shade = slotHash(seed, n, 1);
        for (const slide of SLIDES) {
          const bench = benchAt(from + slide, 11, shade);
          if (!bench) continue;
          site.put(bench);
          const second = slotHash(seed, n, 2) < PAIRS ? benchAt(from + slide + PAIR_STEP, 2, shade) : null;
          if (second) site.put(second);
          if (slotHash(seed, n, 3) < BINNED) binBeside(site, bench, slotHash(seed, n, 4));
          break;
        }
      }
    }
  }
}

/** Benches at the kerbs of the arterials, their backs to the road, where the walk is wide. */
export function placeKerbBenches(site: WalkSite, streets: readonly Chain[]): void {
  for (const street of streets) {
    for (const side of [1, -1]) {
      let d = unevenGap(slotHash(street.seed, side, 10), 8, KERB_GAP[1] / 2);
      for (let n = 0; d < street.length; n++, d += unevenGap(slotHash(street.seed, side, n, 11), KERB_GAP[0], KERB_GAP[1])) {
        const at = placeAlong(street.points, street.stations, d);
        if (!street.arterial[at.i] || !site.inPlay(at.x, at.z)) continue;
        const bench = bestAtKerb(site, street, d, side, 3, KERB_SLIDES, { kind: 'bench', back: 0.95, facing: 1, seed: slotHash(street.seed, side, n, 12), gaps: BENCH_GAPS }, CLEAR_WALK);
        if (!bench || site.near('bench', bench.x, bench.z, 14)) continue;
        site.put(bench);
        if (slotHash(street.seed, side, n, 13) < BINNED) binBeside(site, bench, slotHash(street.seed, side, n, 14));
      }
    }
  }
}

/** Bins on the sidewalks a few metres from the crossings. */
export function placeCornerBins(site: WalkSite, streets: readonly Chain[]): void {
  const at = new CellGrid<{ street: Chain; i: number }>(site.bounds, 32);
  for (const street of streets) {
    for (let i = 1; i < street.points.length; i++) {
      const [ax, az] = street.points[i - 1]!, [bx, bz] = street.points[i]!;
      at.addSegment({ street, i }, { ax, az, bx, bz });
    }
  }
  for (const c of site.crossings) {
    if (!site.inPlay(c.x, c.z)) continue;
    // The street the crossing goes over: the nearest one that runs across it, within 5 m of its middle.
    let best: { street: Chain; d: number; off: number } | null = null;
    at.some(c.x, c.z, 5, ({ street, i }) => {
      const [ax, az] = street.points[i - 1]!, [bx, bz] = street.points[i]!;
      const length = street.stations[i]! - street.stations[i - 1]!;
      if (length < 0.1) return false;
      const ux = (bx - ax) / length, uz = (bz - az) / length;
      const t = (c.x - ax) * ux + (c.z - az) * uz, off = Math.abs((c.z - az) * ux - (c.x - ax) * uz);
      if (t >= 0 && t <= length && off < (best?.off ?? 5) && Math.abs(c.ax * ux + c.az * uz) < 0.5) best = { street, d: street.stations[i - 1]! + t, off };
      return false;
    });
    const over = best as { street: Chain; d: number } | null;
    if (!over) continue;
    for (const side of [1, -1]) {
      for (const way of [1, -1]) {
        const seed = slotHash(c.x * 10, c.z * 10, side, way);
        if (seed > CORNER_BINS) continue;
        const bin = bestAtKerb(site, over.street, over.d, side, 2, CORNER_SHIFTS.map((s) => s * way), { kind: 'bin', back: 0.75, facing: 1, seed, gaps: BIN_GAPS });
        if (bin && !site.near('bin', bin.x, bin.z, BIN_GAP)) site.put(bin);
      }
    }
  }
}
