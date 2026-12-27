/**
 * The walk graph at run time (design doc 5.20.5): nav.json's lines in metres, the edges at each node, points along a
 * line kept to the walker's right, and the edges near a point. Plain TypeScript, no three.js.
 */
import { SpatialGrid, type XZ } from '../world/api.ts';
import { edgeLine, lineLength, WALK_KINDS, WALK_ZONES, type NavPack, type WalkKind, type WalkZone } from './nav-format.ts';

/** `left`, `right`: metres (the pack's decimetres / 10), to the left and right walking from a to b. */
export interface WalkEdge { id: number; a: number; b: number; kind: WalkKind; zone: WalkZone; line: readonly XZ[]; length: number; left: number; right: number; deck: boolean }

/** Room on the walker's own right: fromB ? edge.left : edge.right. */
export function roomRight(edge: WalkEdge, fromB: boolean): number {
  return fromB ? edge.left : edge.right;
}

/**
 * At a node the way somebody came and the ways on are looked at over `look` metres each: short edges crowd at the
 * corners, and say nothing of where they lead. A way that turns off by more than `sharpest` (rad) is a way back.
 */
export const TURNING = { look: 6, sharpest: (95 * Math.PI) / 180 } as const;
/** An edge shorter than this (m) does not tell which way somebody on it is walking. */
const TELLS = 2;

/** Metres a side of the cells `edgesNear` files the edges by. */
const CELL = 32;
const NONE: readonly WalkEdge[] = [];

/** Distance from (x, z) to the segment p–q. */
function toSegment(x: number, z: number, p: XZ, q: XZ): number {
  const ex = q[0] - p[0], ez = q[1] - p[1], len2 = ex * ex + ez * ez;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - p[0]) * ex + (z - p[1]) * ez) / len2)) : 0;
  return Math.hypot(x - p[0] - ex * t, z - p[1] - ez * t);
}

export class WalkGraph {
  readonly edges: readonly WalkEdge[];
  /** The nodes where a path ends at a building. */
  readonly doors: ReadonlySet<number>;
  private at: WalkEdge[][];
  /** Per edge: the distance from a to each point of its line. */
  private readonly sums: Float64Array[];
  private readonly grid = new SpatialGrid<WalkEdge>(CELL);
  /** leadsOn, two to an edge: from a, from b. */
  private onward: Uint8Array;

  constructor(pack: NavPack) {
    const { walk } = pack;
    this.doors = new Set(walk.doors ?? []);
    this.at = Array.from({ length: walk.nodes.length / 2 }, (): WalkEdge[] => []);
    this.sums = [];
    this.edges = walk.edges.map((e, id): WalkEdge => {
      const line = edgeLine(walk, e);
      const sums = new Float64Array(line.length);
      for (let k = 1; k < line.length; k++) sums[k] = sums[k - 1]! + Math.hypot(line[k]![0] - line[k - 1]![0], line[k]![1] - line[k - 1]![1]);
      this.sums.push(sums);
      const edge: WalkEdge = {
        id, a: e.a, b: e.b, kind: WALK_KINDS[e.kind]!, zone: WALK_ZONES[e.zone]!, line, length: lineLength(line),
        left: e.left / 10, right: e.right / 10, deck: e.deck === 1,
      };
      this.at[e.a]!.push(edge);
      if (e.b !== e.a) this.at[e.b]!.push(edge);
      const xs = line.map((p) => p[0]), zs = line.map((p) => p[1]);
      this.grid.add(edge, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
      return edge;
    });
    this.onward = this.findOnward();
  }

  /** The same graph, its edges and nodes numbered alike, for people who never take the edges that are `closed`: no node has them, and nothing leads on by them. */
  without(closed: (edge: number) => boolean): WalkGraph {
    const shut = this.edges.filter((e) => closed(e.id));
    if (shut.length === 0) return this;
    const open = Object.assign(Object.create(WalkGraph.prototype) as WalkGraph, this);
    open.at = this.at.map((edges) => (edges.some((e) => shut.includes(e)) ? edges.filter((e) => !shut.includes(e)) : edges));
    open.onward = open.findOnward();
    for (const { id } of shut) open.onward.fill(0, 2 * id, 2 * id + 2);
    return open;
  }

  /** The node walked to. */
  endOf(edge: WalkEdge, fromB: boolean): number {
    return fromB ? edge.a : edge.b;
  }

  /**
   * Whether somebody who walks this way along the edge can walk on and on, or in at a door, without ever turning back: it
   * leads neither to a dead end nor to a junction all of whose ways on are ways back (TURNING). In a graph where no way
   * does, every one counts as if it did.
   */
  leadsOn(edge: WalkEdge, fromB: boolean): boolean {
    return this.onward[2 * edge.id + (fromB ? 1 : 0)] === 1;
  }

  /** Where somebody was `TURNING.look` m before the end of the edge; `before` where they came onto it nearer to it than that. */
  backOn(edge: WalkEdge, fromB: boolean, before: XZ, from = 0): XZ {
    const s = edge.length - TURNING.look;
    if (s < from) return before;
    const p = this.pointAt(edge, s, fromB, 0);
    return [p.x, p.z];
  }

  /**
   * How far (rad) somebody who comes to the end of one edge from `back` turns off to be where the next leads `TURNING.look` m
   * on; where that one is shorter, by the straightest way on from its end.
   */
  turnOff(back: XZ, next: WalkEdge, fromB: boolean): number {
    const here = fromB ? next.line.at(-1)! : next.line[0]!, hx = here[0] - back[0], hz = here[1] - back[1];
    /** `past`: the nodes gone through: round a cluster of short edges and out again is no way on. */
    const least = (edge: WalkEdge, way: boolean, left: number, past: readonly number[]): number => {
      const node = this.endOf(edge, way), p = this.pointAt(edge, left, way, 0), dx = p.x - here[0], dz = p.z - here[1];
      const on = edge.length < left && past.length < 5 ? this.edgesAt(node).filter((e) => e !== edge && !past.includes(e.a === node ? e.b : e.a)) : NONE;
      if (on.length > 0) return Math.min(...on.map((e) => least(e, e.a !== node, left - edge.length, [...past, node])));
      return Math.hypot(dx, dz) > 1e-6 ? Math.abs(Math.atan2(hx * dz - hz * dx, hx * dx + hz * dz)) : Math.PI;
    };
    return least(next, fromB, TURNING.look, [fromB ? next.b : next.a]);
  }

  /**
   * Whether somebody who comes from `back` gets on by the edge without turning back (TURNING): it leads on, and where it is
   * shorter than `TURNING.look`, so does one of the ways from its end, coming from there. `past`: the nodes gone through.
   */
  goesOn(back: XZ, edge: WalkEdge, fromB: boolean, past: readonly number[]): boolean {
    if (!this.leadsOn(edge, fromB) || this.turnOff(back, edge, fromB) > TURNING.sharpest) return false;
    const node = this.endOf(edge, fromB);
    if (edge.length >= TURNING.look || this.doors.has(node) || past.length > 8) return true;
    const from = this.backOn(edge, fromB, back);
    return this.edgesAt(node).some((e) => e !== edge && !past.includes(e.a === node ? e.b : e.a) && this.goesOn(from, e, e.a !== node, [...past, node]));
  }

  /** leadsOn of every edge, from a and from b: taken away from the dead ends back, as long as some way has none left to go on by. */
  private findOnward(): Uint8Array {
    const count = 2 * this.edges.length, onward = new Uint8Array(count).fill(1), left = new Int32Array(count);
    const before: number[][] = Array.from({ length: count }, () => []);
    const open: number[] = [];
    for (const edge of this.edges) {
      for (const fromB of [false, true]) {
        const id = 2 * edge.id + (fromB ? 1 : 0), node = this.endOf(edge, fromB);
        if (this.doors.has(node)) continue;
        const start = fromB ? edge.line.at(-1)! : edge.line[0]!, back = this.backOn(edge, fromB, start);
        for (const next of this.edgesAt(node)) {
          const way = next.a !== node;
          if (next === edge || (edge.length >= TELLS && this.turnOff(back, next, way) > TURNING.sharpest)) continue;
          before[2 * next.id + (way ? 1 : 0)]!.push(id);
          left[id]!++;
        }
        if (left[id] === 0) open.push(id);
      }
    }
    while (open.length > 0) {
      const id = open.pop()!;
      onward[id] = 0;
      for (const way of before[id]!) if (--left[way]! === 0) open.push(way);
    }
    return onward.includes(1) ? onward : onward.fill(1);
  }

  /** The edges at a node. */
  edgesAt(node: number): readonly WalkEdge[] {
    return this.at[node] ?? NONE;
  }

  /** The point `s` metres along the edge from a (or from b when `fromB`), `offset` metres to its right as one walks that way, and the way it runs there. */
  pointAt(edge: WalkEdge, s: number, fromB: boolean, offset: number): { x: number; z: number; dx: number; dz: number } {
    const { line } = edge, sums = this.sums[edge.id]!, last = line.length - 1;
    const u = Math.min(edge.length, Math.max(0, fromB ? edge.length - s : s));
    // The segment u falls on, skipping any of no length.
    let k = 0;
    while (k < last - 1 && (sums[k + 1]! < u || sums[k + 1] === sums[k])) k++;
    const p = line[k]!, q = line[k + 1] ?? p, len = sums[k + 1]! - sums[k]!;
    let dx = 1, dz = 0;
    if (len > 0) {
      dx = (q[0] - p[0]) / len;
      dz = (q[1] - p[1]) / len;
    }
    const along = len > 0 ? Math.min(len, Math.max(0, u - sums[k]!)) : 0;
    const x = p[0] + dx * along, z = p[1] + dz * along;
    if (fromB) {
      dx = -dx;
      dz = -dz;
    }
    // Walking along (dx, dz) with x east and z south, the right hand points along (−dz, dx).
    return { x: x - dz * offset, z: z + dx * offset, dx, dz };
  }

  /**
   * The nearest bend inside the edge within `reach` metres of `s`, both as walked: how far off it is, and which way the line
   * runs on the other side of it. Null with none so near.
   */
  bendNear(edge: WalkEdge, s: number, fromB: boolean, reach: number): { away: number; dx: number; dz: number } | null {
    const { line } = edge, sums = this.sums[edge.id]!, u = fromB ? edge.length - s : s;
    let best: { away: number; dx: number; dz: number } | null = null;
    for (let k = 1; k < line.length - 1; k++) {
      const away = Math.abs(sums[k]! - u);
      if (away >= (best?.away ?? reach)) continue;
      const [p, q] = u < sums[k]! ? [line[k]!, line[k + 1]!] : [line[k - 1]!, line[k]!];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]), way = fromB ? -1 : 1;
      if (len > 0) best = { away, dx: (way * (q[0] - p[0])) / len, dz: (way * (q[1] - p[1])) / len };
    }
    return best;
  }

  /** Edges with any part within `radius` of the point. */
  edgesNear(x: number, z: number, radius: number): WalkEdge[] {
    return this.grid.in(x - radius, z - radius, x + radius, z + radius).filter((edge) => {
      const { line } = edge;
      if (line.length === 1) return toSegment(x, z, line[0]!, line[0]!) <= radius;
      for (let k = 1; k < line.length; k++) if (toSegment(x, z, line[k - 1]!, line[k]!) <= radius) return true;
      return false;
    });
  }
}
