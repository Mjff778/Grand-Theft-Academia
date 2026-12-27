/**
 * Where people stand who wait at a light (design doc 5.23), and how the others get by them. There are places all over the
 * sidewalk before the way over the road, the better the nearer to it and the farther from where others walk; whoever comes
 * takes the best that is far enough from everyone else's. The walk graph does not say where the kerb is; but what lies
 * within an edge's room to either side is ground to walk on with nothing in the way, and never the road, so there are
 * places only there. Plain TypeScript, no three.js.
 */
import { roomRight, type WalkEdge, type WalkGraph } from '../nav/api.ts';

/** Distances in metres. */
export const KERB = {
  /**
   * There is a place every `step`, no farther than `reach` from where the way over the road starts, nor than `walk` along
   * the graph, nor than `beside` to the side of it: from there one would set off into the cars that wait beside the way.
   * The best `most` of them are kept.
   */
  step: 0.25, reach: 9, walk: 14, beside: 4, most: 900,
  /** None is nearer than this to the end of an edge's room, which may be the kerb; and the best is so far back from the way's start, which may be on it. */
  edge: 0.15, back: 0.3,
  /** A metre to the side counts so much of what a metre back does, and one nearer to the road so much. */
  aside: 0.8, before: 0.4,
  /** Those who walk keep about `lane` right of their line (WALK.offset); a place nearer than `clear` to where they do is worse, by up to `cost`. */
  lane: 0.65, clear: 0.5, cost: 1.2,
  /** A crossing without a light that is no longer than this (a step round a corner) has more of the same sidewalk behind it. */
  corner: 3,
  /** Two people stand at least so far apart: the first of these there is still a place for. A place is worse by so much for each metre one has to go there. */
  gaps: [0.75, 0.6, 0.48], far: 0.25,
} as const;

/** Whoever comes to people who stand turns aside by as little as leads past them at `clear` (m), by `most` at most (rad); and rather the way they face already, which counts `keep` as much. */
export const PAST = { clear: 0.5, most: 1.6, keep: 0.3 } as const;

interface Point { x: number; z: number }
/** A place to stand; the smaller `cost`, the better it is. */
export interface Place extends Point { cost: number }

/** How far right of the edge's line (from a to b) the point is; null where it lies more than `past` beyond the ends. */
function rightOf({ line }: WalkEdge, x: number, z: number, past = 0): number | null {
  let best: number | null = null;
  for (let k = 1; k < line.length; k++) {
    const [px, pz] = line[k - 1]!, ex = line[k]![0] - px, ez = line[k]![1] - pz, len = Math.hypot(ex, ez);
    if (len === 0) continue;
    const along = ((x - px) * ex + (z - pz) * ez) / len, right = ((z - pz) * ex - (x - px) * ez) / len;
    if (along >= -past && along <= len + past && (best === null || Math.abs(right) < Math.abs(best))) best = right;
  }
  return best;
}

/** Within so many metres of a point are the edges it can be in the room of; and so far outside that room there is still nothing in the way (the graph keeps CLEARANCE, 0.35 m, off the walls). */
const NEAR = 2.5, SLACK = 0.3;

/** Whether one can walk at the point: in some edge's room, or hardly outside it. */
export function walkable(graph: WalkGraph, x: number, z: number): boolean {
  return graph.edgesNear(x, z, NEAR).some((e) => {
    const right = rightOf(e, x, z, SLACK);
    return right !== null && right <= e.right + SLACK && -right <= e.left + SLACK;
  });
}

/** The edges of the sidewalk that begin within KERB.walk of the node, along the graph, and how they are walked from there. `lit`: whether there is a light over an edge. */
function sidewalkAt(graph: WalkGraph, node: number, lit: (edge: number) => boolean): Map<WalkEdge, { fromB: boolean; off: number }> {
  const found = new Map<WalkEdge, { fromB: boolean; off: number }>(), nearest = new Map<number, number>();
  const go = (from: number, off: number): void => {
    if (off >= (nearest.get(from) ?? KERB.walk)) return;
    nearest.set(from, off);
    for (const edge of graph.edgesAt(from)) {
      const road = edge.kind === 'crossing', fromB = edge.a !== from;
      if (lit(edge.id) || (road && edge.length > KERB.corner)) continue;
      if (!road && off < (found.get(edge)?.off ?? Infinity)) found.set(edge, { fromB, off });
      go(graph.endOf(edge, fromB), off + edge.length);
    }
  };
  go(node, 0);
  return found;
}

/** The places before the start of the way over the road, best first. `lit`: whether there is a light over an edge. */
export function placesAt(graph: WalkGraph, over: WalkEdge, fromB: boolean, lit: (edge: number) => boolean): Place[] {
  const node = graph.endOf(over, !fromB), start = graph.pointAt(over, 0, fromB, 0), out: Place[] = [];
  const sidewalk = sidewalkAt(graph, node, lit), walked = [...sidewalk.keys(), ...graph.edgesAt(node).filter((e) => lit(e.id))];
  /** Metres from the point to where people walk, KERB.clear at most. */
  const clearOf = (x: number, z: number): number => {
    let least: number = KERB.clear;
    for (const e of walked) {
      const right = rightOf(e, x, z);
      if (right === null) continue;
      for (const way of [false, true]) least = Math.min(least, Math.abs((way ? -right : right) - Math.min(KERB.lane, roomRight(e, way))));
    }
    return least;
  };
  for (const [edge, { fromB: way, off }] of sidewalk) {
    const left = Math.max(0, roomRight(edge, !way) - KERB.edge), right = Math.max(0, roomRight(edge, way) - KERB.edge), lanes = Math.ceil((left + right) / KERB.step);
    for (let s = KERB.step / 2; s < Math.min(edge.length, KERB.walk - off); s += KERB.step) {
      for (let k = 0; k <= lanes; k++) {
        const { x, z } = graph.pointAt(edge, s, way, lanes === 0 ? 0 : ((left + right) * k) / lanes - left);
        const back = (start.x - x) * start.dx + (start.z - z) * start.dz - KERB.back, aside = Math.abs((z - start.z) * start.dx - (x - start.x) * start.dz);
        if (Math.hypot(back, aside) > KERB.reach || aside > KERB.beside) continue;
        out.push({ x, z, cost: back * (back < 0 ? -KERB.before : 1) + aside * KERB.aside + KERB.cost * (1 - clearOf(x, z) / KERB.clear) });
      }
    }
  }
  return out.sort((a, b) => a.cost - b.cost).slice(0, KERB.most);
}

/** The best of the places for somebody who comes from `from`, none of those `taken` too near it and `open` to stand on: farther from the others where there is room for that, nearer where there is not. Null when all are taken. */
export function freePlace(places: readonly Place[], from: Point, taken: readonly Point[], open: (p: Point) => boolean): Place | null {
  for (const gap of KERB.gaps) {
    let best: Place | null = null, least = Infinity;
    for (const p of places) {
      const cost = p.cost + KERB.far * Math.hypot(p.x - from.x, p.z - from.z);
      if (cost < least && taken.every((o) => Math.hypot(o.x - p.x, o.z - p.z) >= gap) && open(p)) [best, least] = [p, cost];
    }
    if (best) return best;
  }
  return null;
}

/** Somebody to get by, no nearer to their middle than `clear` (m; PAST.clear without one). */
export interface Bystander extends Point { clear?: number }

/** The way nearest to `yaw` (as Walker.yaw) that leads somebody at `from`, who faces `facing`, past the people `standing` there for the next `look` m; the one with the most room to spare where none does. */
export function wayPast(from: Point, yaw: number, facing: number, look: number, standing: readonly Bystander[]): number {
  const near = standing.map((o) => ({ dx: o.x - from.x, dz: o.z - from.z, clear: o.clear ?? PAST.clear })).filter(({ dx, dz, clear }) => Math.hypot(dx, dz) < look + clear);
  if (near.length === 0) return yaw;
  const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
  // Straight on, or just by one of them on either side.
  const ways = [0, ...near.flatMap(({ dx, dz, clear }) => {
    const to = wrap(Math.atan2(-dz, dx) - yaw), half = Math.asin(Math.min(1, clear / Math.hypot(dx, dz))) + 1e-3;
    return [to - half, to + half];
  })].filter((turn) => Math.abs(turn) <= PAST.most);
  const cost = (turn: number): number => Math.abs(turn) + PAST.keep * Math.abs(wrap(yaw + turn - facing));
  let best = 0, widest = -Infinity;
  for (const turn of ways.sort((p, q) => cost(p) - cost(q))) {
    const cos = Math.cos(yaw + turn), sin = Math.sin(yaw + turn);
    const room = Math.min(...near.map(({ dx, dz, clear }) => {
      const ahead = Math.min(look, dx * cos - dz * sin);
      return ahead <= 0 ? Infinity : Math.hypot(dx - cos * ahead, dz + sin * ahead) - clear;
    }));
    if (room >= 0) return yaw + turn;
    if (room > widest) [best, widest] = [turn, room];
  }
  return yaw + best;
}
