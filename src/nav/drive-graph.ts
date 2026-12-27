/**
 * The lanes cars drive at run time (design doc 5.20.7): nav.json's lanes and the turns that join them in metres, which
 * turns get in each other's way, how fast each bend can be taken, and where people's ways cross them. Plain TypeScript,
 * no three.js.
 */
import { SpatialGrid, type XZ } from '../world/api.ts';
import { fromSteps, turnLine, type PackDrive } from './nav-format.ts';
import type { WalkEdge, WalkGraph } from './walk-graph.ts';

/** A lane, or the way through a junction: a line driven from its first point to its last. */
export interface DrivePath {
  /** Its number among the lanes and turns together. */
  readonly id: number;
  readonly line: readonly XZ[];
  readonly length: number;
  /** The fastest the traffic goes, m/s: the street's speed limit times its FASTER. */
  readonly limit: number;
  /** On a bridge deck somewhere along it. */
  readonly deck: boolean;
}

export interface DriveLane extends DrivePath { readonly kind: 'lane'; readonly street: string }

export interface DriveTurn extends DrivePath {
  readonly kind: 'turn';
  readonly from: DriveLane; readonly to: DriveLane;
  readonly junction: number;
  /** How far it turns, radians: positive to the right. */
  readonly bend: number;
}

/** Where a way people walk crosses a path: `s` metres along the path, `u` metres along the edge from its a. */
export interface Crossing { readonly s: number; readonly edge: WalkEdge; readonly u: number; readonly x: number; readonly z: number }

/** A point of a path and the way it runs there. */
export interface PathPoint { x: number; z: number; dx: number; dz: number }

/** The traffic's top speed as a share of the speed limit: where a street has two lanes or more one way, and where it has one. */
export const FASTER = { wide: 1.3, single: 1.1 } as const;
/** Sideways acceleration cars take bends at (m/s²), and the slowest any bend is taken (m/s). */
const CORNERING = 2.3, SLOWEST = 2.8;
/** A path's bends are measured every metre, over this far to each side (m). */
const BEND_SPAN = 2;
/** Two cars whose lines come this close hit each other: a car's width and a little (m). */
const CLASH = 2.5;
const CELL = 64;

function sumsOf(line: readonly XZ[]): Float64Array {
  const sums = new Float64Array(line.length);
  for (let k = 1; k < line.length; k++) sums[k] = sums[k - 1]! + Math.hypot(line[k]![0] - line[k - 1]![0], line[k]![1] - line[k - 1]![1]);
  return sums;
}

export class DriveGraph {
  readonly lanes: readonly DriveLane[];
  readonly turns: readonly DriveTurn[];
  private readonly sums: Float64Array[] = [];
  private readonly leaving: DriveTurn[][];
  private readonly grid = new SpatialGrid<DriveLane>(CELL);
  private readonly speeds = new Map<DrivePath, Float32Array>();
  private readonly clashes = new Map<number, boolean>();
  private readonly crossed = new Map<DrivePath, readonly Crossing[]>();

  constructor(pack: PackDrive) {
    this.lanes = pack.lanes.map((l, id): DriveLane => {
      const line = fromSteps(l.line), sums = sumsOf(line);
      this.sums.push(sums);
      const lane: DriveLane = { kind: 'lane', id, line, length: sums.at(-1)!, limit: (l.limit / 3.6) * (l.wide ? FASTER.wide : FASTER.single), street: pack.streets[l.street]!, deck: l.deck === 1 };
      const xs = line.map((p) => p[0]), zs = line.map((p) => p[1]);
      this.grid.add(lane, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
      return lane;
    });
    this.leaving = this.lanes.map(() => []);
    this.turns = pack.turns.map((t, k): DriveTurn => {
      const line = turnLine(pack, t), sums = sumsOf(line), from = this.lanes[t.from]!, to = this.lanes[t.to]!;
      this.sums.push(sums);
      const a = from.line.at(-2)!, b = from.line.at(-1)!, c = to.line[0]!, d = to.line[1]!;
      const ux = b[0] - a[0], uz = b[1] - a[1], vx = d[0] - c[0], vz = d[1] - c[1];
      const turn: DriveTurn = {
        kind: 'turn', id: this.lanes.length + k, line, length: sums.at(-1)!, limit: Math.min(from.limit, to.limit),
        deck: from.deck && to.deck, from, to, junction: t.junction, bend: Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz),
      };
      this.leaving[t.from]!.push(turn);
      return turn;
    });
  }

  /** The turns at the end of a lane. */
  turnsFrom(lane: DriveLane): readonly DriveTurn[] {
    return this.leaving[lane.id]!;
  }

  /** The lanes whose boxes come within `radius` of the point. */
  lanesNear(x: number, z: number, radius: number): readonly DriveLane[] {
    return this.grid.in(x - radius, z - radius, x + radius, z + radius);
  }

  /** The point `s` metres along the path, held to its ends. */
  pointAt(path: DrivePath, s: number): PathPoint {
    const { line } = path, sums = this.sums[path.id]!, u = Math.min(path.length, Math.max(0, s));
    let low = 0, high = line.length - 2;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (sums[mid + 1]! < u) low = mid + 1;
      else high = mid;
    }
    const p = line[low]!, q = line[low + 1] ?? p, len = sums[low + 1]! - sums[low]!;
    if (!(len > 0)) return { x: p[0], z: p[1], dx: 1, dz: 0 };
    const t = (u - sums[low]!) / len, dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len;
    return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, dx, dz };
  }

  /** The most a car can do `s` metres along the path: the limit, or what the bend there allows. */
  speedAt(path: DrivePath, s: number): number {
    let speeds = this.speeds.get(path);
    if (!speeds) {
      const n = Math.max(2, Math.ceil(path.length) + 1);
      speeds = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        const at = (path.length * k) / (n - 1), from = Math.max(0, at - BEND_SPAN), to = Math.min(path.length, at + BEND_SPAN);
        const a = this.pointAt(path, from), m = this.pointAt(path, (from + to) / 2), b = this.pointAt(path, to);
        // The circle through the three points.
        const ab = Math.hypot(m.x - a.x, m.z - a.z), bc = Math.hypot(b.x - m.x, b.z - m.z), ca = Math.hypot(a.x - b.x, a.z - b.z);
        const bend = ab * bc * ca > 0 ? (2 * Math.abs((m.x - a.x) * (b.z - a.z) - (m.z - a.z) * (b.x - a.x))) / (ab * bc * ca) : 0;
        speeds[k] = Math.min(path.limit, Math.max(SLOWEST, Math.sqrt(CORNERING / Math.max(bend, 1e-6))));
      }
      this.speeds.set(path, speeds);
    }
    return speeds[Math.min(speeds.length - 1, Math.max(0, Math.round((s / path.length) * (speeds.length - 1))))]!;
  }

  /** Whether two cars cannot be in the two turns at once. The same turn twice does not clash: there one follows the other. */
  clash(a: DriveTurn, b: DriveTurn): boolean {
    if (a === b || a.junction !== b.junction) return false;
    const key = Math.min(a.id, b.id) * 0x100000 + Math.max(a.id, b.id);
    let hit = this.clashes.get(key);
    if (hit === undefined) {
      hit = a.from === b.from || a.to === b.to;
      for (let s = 0; s <= a.length && !hit; s += 1) {
        const p = this.pointAt(a, s);
        for (let r = 0; r <= b.length && !hit; r += 1) {
          const q = this.pointAt(b, r);
          hit = Math.hypot(p.x - q.x, p.z - q.z) < CLASH;
        }
      }
      this.clashes.set(key, hit);
    }
    return hit;
  }

  /** The numbers of the edges of the walk graph that cars drive over, whether or not the map has them as crossings. `stacked`: as for `crossings`. */
  drivenOver(walk: WalkGraph, stacked: (x: number, z: number) => boolean): ReadonlySet<number> {
    return new Set([...this.lanes, ...this.turns].flatMap((path) => this.crossings(path, walk, stacked).map((c) => c.edge.id)));
  }

  /** Where the ways people walk cross the path, in the order a car comes to them. `stacked`: whether one street passes over another at a point. */
  crossings(path: DrivePath, walk: WalkGraph, stacked: (x: number, z: number) => boolean): readonly Crossing[] {
    let list = this.crossed.get(path);
    if (list) return list;
    const found: Crossing[] = [];
    const { line } = path, sums = this.sums[path.id]!, middle = this.pointAt(path, path.length / 2);
    const reach = Math.max(...line.map(([x, z]) => Math.hypot(x - middle.x, z - middle.z))) + 1;
    for (const edge of walk.edgesNear(middle.x, middle.z, reach)) {
      let before = 0;
      for (let k = 1; k < edge.line.length; k++) {
        const c = edge.line[k - 1]!, d = edge.line[k]!, sx = d[0] - c[0], sz = d[1] - c[1], len = Math.hypot(sx, sz);
        for (let i = 1; i < line.length; i++) {
          const a = line[i - 1]!, b = line[i]!, rx = b[0] - a[0], rz = b[1] - a[1], den = rx * sz - rz * sx;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den, v = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den;
          if (t < 0 || t > 1 || v < 0 || v > 1) continue;
          const x = a[0] + rx * t, z = a[1] + rz * t;
          if (edge.deck !== path.deck && stacked(x, z)) continue;
          found.push({ s: sums[i - 1]! + (sums[i]! - sums[i - 1]!) * t, edge, u: before + len * v, x, z });
        }
        before += len;
      }
    }
    list = found.sort((a, b) => a.s - b.s);
    this.crossed.set(path, list);
    return list;
  }
}
