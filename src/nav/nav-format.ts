/**
 * The walk graph's and the drive graph's file, public/data/world/nav.json (design doc 5.20.5, 5.20.7): written by
 * `npm run world:nav` (tools/world-pipeline/build-nav.ts), read by the game. Plain TypeScript, shared by both.
 */
import type { XZ } from '../world/ring.ts';

export const NAV_PACK_VERSION = 4;

/** sidewalk: beside a street; path: on campus, in parks, through squares; crossing: over a road; steps. */
export const WALK_KINDS = ['sidewalk', 'path', 'crossing', 'steps'] as const;
export type WalkKind = (typeof WALK_KINDS)[number];

/** Who walks there and how many (design doc 5.20.5): the busiest street, the campus, the main streets, the rest. */
export const WALK_ZONES = ['yonge', 'campus', 'main', 'other'] as const;
export type WalkZone = (typeof WALK_ZONES)[number];

export interface PackWalkEdge {
  /** Node numbers: indices into `nodes` pairs. */
  a: number; b: number;
  /** Indices into WALK_KINDS and WALK_ZONES. */
  kind: number; zone: number;
  /** The line's points between a and b, integer centimetres [x0, z0, …]; left out when it is straight. */
  via?: number[];
  /** How far (decimetres, at most 15) one can keep to the left and to the right of the line, walking from a to b, all along it. */
  left: number; right: number;
  /** On a bridge deck, not on the ground under it. */
  deck?: 1;
}

/** A lane cars drive, from where it leaves one junction to the stop line before the next. */
export interface PackLane {
  /** The middle of the lane, the way the traffic goes: integer centimetres [x0, z0], then each point's step from the one before. */
  line: number[];
  /** The street's speed limit, km/h. */
  limit: number;
  /** Index into `streets`. */
  street: number;
  /** The street has two lanes or more this way. */
  wide?: 1;
  /** On a bridge deck somewhere along it: that stretch is on the deck, not on the ground under it. */
  deck?: 1;
}

/** The way through a junction from the end of one lane to the start of another. */
export interface PackTurn {
  /** Indices into `lanes`. */
  from: number; to: number;
  /** The junction, numbered from 0: cars whose turns there come too near each other take it one after the other. */
  junction: number;
  /** The points between the end of `from` and the start of `to`, as a lane's `line`. */
  via: number[];
}

/** Every lane can be reached from every other without a U-turn. */
export interface PackDrive { streets: string[]; junctions: number; lanes: PackLane[]; turns: PackTurn[] }

/** Where people stand and sit together, out of the way of those who walk. From west to east; the first number of each is the step from the one before. */
export interface PackSpots {
  /** Beside a way, in decimetres: [x, z, the clear circle's radius, …]. */
  stand: number[];
  /** On a lawn, in decimetres: [x, z, …]. */
  ground: number[];
  /** The middles of the benches, in centimetres, and which way their sitters look (FurnitureItem.yaw), in hundredths of a radian: [x, z, yaw, …]. */
  bench: number[];
}

export interface NavPack {
  version: typeof NAV_PACK_VERSION;
  attribution: string[];
  /**
   * nodes: integer centimetres, [x0, z0, x1, z1, …]. doors: the nodes where a path ends at a building, in order; people
   * go in and come out there.
   */
  walk: { nodes: number[]; edges: PackWalkEdge[]; doors?: number[] };
  drive: PackDrive;
  spots?: PackSpots;
}

/** Metre points as a lane's `line` stores them. */
export function toSteps(line: readonly XZ[]): number[] {
  const out: number[] = [];
  let px = 0, pz = 0;
  for (const [mx, mz] of line) {
    const x = Math.round(mx * 100), z = Math.round(mz * 100);
    out.push(x - px, z - pz);
    [px, pz] = [x, z];
  }
  return out;
}

/** A lane's `line` (or a turn's `via`) in metres. */
export function fromSteps(steps: readonly number[]): XZ[] {
  const out: XZ[] = [];
  let x = 0, z = 0;
  for (let i = 0; i + 1 < steps.length; i += 2) {
    x += steps[i]!;
    z += steps[i + 1]!;
    out.push([x / 100, z / 100]);
  }
  return out;
}

/** A turn's whole line in metres, from the end of the lane it leaves to the start of the one it enters. */
export function turnLine(drive: PackDrive, turn: PackTurn): XZ[] {
  return [fromSteps(drive.lanes[turn.from]!.line).at(-1)!, ...fromSteps(turn.via), fromSteps(drive.lanes[turn.to]!.line)[0]!];
}

/** An edge's whole line in metres, from a to b. */
export function edgeLine(walk: NavPack['walk'], edge: PackWalkEdge): XZ[] {
  const node = (n: number): XZ => [walk.nodes[2 * n]! / 100, walk.nodes[2 * n + 1]! / 100];
  const line: XZ[] = [node(edge.a)];
  const via = edge.via ?? [];
  for (let i = 0; i + 1 < via.length; i += 2) line.push([via[i]! / 100, via[i + 1]! / 100]);
  line.push(node(edge.b));
  return line;
}

export function lineLength(line: readonly XZ[]): number {
  let sum = 0;
  for (let i = 1; i < line.length; i++) sum += Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]);
  return sum;
}
