/**
 * The pack's street and path centrelines joined end to end where they run on, so that what is spaced along a street
 * keeps its spacing across the map's cuts (street-furniture.ts). Plain TypeScript: no three.js.
 */
import type { PackLine } from './pack-format.ts';
import { pointsFromFlat } from './polyline.ts';
import type { XZ } from './ring.ts';

/** A line runs on into the next where it turns by less than this, radians. */
const MAX_TURN = 0.8;

export interface Chain {
  points: XZ[];
  /** Metres from the chain's start to each point. */
  stations: number[];
  length: number;
  /** The street's width (m) and whether it is an arterial, of the line that ends at each point (the first: that starts there). */
  width: number[];
  arterial: boolean[];
  /** Set by where the chain lies, for slotHash: another line in the pack does not change it. */
  seed: number;
}

/** A place on a chain: where, the unit direction there, and the index of the point that ends its segment. */
export interface ChainPlace { x: number; z: number; dx: number; dz: number; i: number }

export function stationsOf(points: readonly XZ[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  return out;
}

/** The place `d` metres along a line (held to its ends). */
export function placeAlong(points: readonly XZ[], stations: readonly number[], d: number): ChainPlace {
  let lo = 1, hi = stations.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (stations[mid]! < d) lo = mid + 1;
    else hi = mid;
  }
  const a = points[lo - 1]!, b = points[lo]!;
  const length = stations[lo]! - stations[lo - 1]! || 1;
  const t = Math.min(1, Math.max(0, (d - stations[lo - 1]!) / length));
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / length, dz: (b[1] - a[1]) / length, i: lo };
}

interface End { line: number; end: 0 | 1; dx: number; dz: number }

/** The chains of the lines `want` picks; lines on a bridge's deck are left out (the ground under a deck is another street's). */
export function chainsOf(lines: readonly PackLine[], want: (line: PackLine) => boolean): Chain[] {
  const points = new Map<number, XZ[]>();
  const ends = new Map<string, End[]>();
  lines.forEach((l, i) => {
    if (l.bridge !== undefined || !want(l)) return;
    const p = pointsFromFlat(l.points);
    if (p.length < 2) return;
    points.set(i, p);
    for (const end of [0, 1] as const) {
      const a = end ? p[p.length - 1]! : p[0]!, b = end ? p[p.length - 2]! : p[1]!;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const key = `${a[0]},${a[1]}`;
      const list = ends.get(key);
      const here: End = { line: i, end, dx: (b[0] - a[0]) / length, dz: (b[1] - a[1]) / length };
      if (list) list.push(here);
      else ends.set(key, [here]);
    }
  });
  // At every meeting point the straightest pairs run on into each other.
  const next = new Map<number, End>();
  for (const at of ends.values()) {
    const pairs: { turn: number; a: End; b: End }[] = [];
    at.forEach((a, i) => at.slice(i + 1).forEach((b) => {
      const cos = a.dx * b.dx + a.dz * b.dz;
      if (a.line !== b.line && cos < -Math.cos(MAX_TURN)) pairs.push({ turn: cos, a, b });
    }));
    pairs.sort((p, q) => p.turn - q.turn);
    const used = new Set<End>();
    for (const { a, b } of pairs) {
      if (used.has(a) || used.has(b)) continue;
      used.add(a).add(b);
      next.set(2 * a.line + a.end, b);
      next.set(2 * b.line + b.end, a);
    }
  }
  const done = new Set<number>();
  const out: Chain[] = [];
  for (const start of points.keys()) {
    if (done.has(start)) continue;
    // Back to the chain's first line (or once round a ring), then forward, collecting.
    let line = start, from: 0 | 1 = 0;
    for (const seen = new Set([start]); ;) {
      const before = next.get(2 * line + from);
      if (!before || seen.has(before.line)) break;
      seen.add(before.line);
      line = before.line;
      from = before.end ? 0 : 1;
    }
    const chain: Chain = { points: [], stations: [], length: 0, width: [], arterial: [], seed: 0 };
    for (;;) {
      done.add(line);
      const p = points.get(line)!, l = lines[line]!;
      for (let k = chain.points.length > 0 ? 1 : 0; k < p.length; k++) {
        chain.points.push(p[from ? p.length - 1 - k : k]!);
        chain.width.push(l.width / 10);
        chain.arterial.push(l.kind === 'arterial');
      }
      const after = next.get(2 * line + (from ? 0 : 1));
      if (!after || done.has(after.line)) break;
      line = after.line;
      from = after.end;
    }
    chain.stations = stationsOf(chain.points);
    chain.length = chain.stations[chain.stations.length - 1]!;
    chain.seed = slotSeed(chain.points[0]!, chain.points[chain.points.length - 1]!);
    out.push(chain);
  }
  return out;
}

/** A whole number from where a line starts and ends. */
export function slotSeed(a: XZ, b: XZ): number {
  return (Math.imul(Math.round(a[0] * 10), 73856093) ^ Math.imul(Math.round(a[1] * 10), 19349663) ^ Math.imul(Math.round(b[0] * 10), 83492791) ^ Math.imul(Math.round(b[1] * 10), 2971215073 | 0)) >>> 0;
}
