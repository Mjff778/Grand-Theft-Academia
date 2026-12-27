/**
 * Which way a ground polygon runs: the angle its look turns by (ground-kinds.ts, GROUND_ATTRIBUTE), so the joints of a
 * sidewalk, the bond of a paved square and the grooves of a ramp follow the ground they lie on and not the street
 * grid. Plain TypeScript: no three.js.
 *
 * Directions are angles in the x/z plane, atan2(z, x), and most patterns look the same turned by a right angle, so
 * edges along and across a polygon count as one direction: the mean of exp(4iθ) over its edges, weighted by length.
 */
import { dipKey } from './ground-dips.ts';
import type { GroundPack } from './ground-format.ts';
import type { XZ } from './ring.ts';

/**
 * A polygon has a direction when its edges agree on one: when the mean above is at least this long (1: all edges run
 * along or across one line, 0: they run every way alike). Others, round squares and bent walks, keep the street grid's.
 */
export const DIRECTION_AGREEMENT = 0.6;

/** `angle` less the whole turns of `period`, in [−period / 2, period / 2). */
function wrapped(angle: number, period: number): number {
  const a = angle - Math.round(angle / period) * period;
  return a >= period / 2 ? a - period : a;
}

/** The direction most of the edges (x0, z0, x1, z1 each) run along or across, radians modulo a right angle; null when they do not agree on one. */
function mainDirection(edges: readonly (readonly [number, number, number, number])[]): number | null {
  let re = 0, im = 0, total = 0;
  for (const [ax, az, bx, bz] of edges) {
    const len = Math.hypot(bx - ax, bz - az);
    const a = 4 * Math.atan2(bz - az, bx - ax);
    re += len * Math.cos(a);
    im += len * Math.sin(a);
    total += len;
  }
  return total > 0 && Math.hypot(re, im) >= DIRECTION_AGREEMENT * total ? Math.atan2(im, re) / 4 : null;
}

/** A ring's edges; `flat` is [x0, z0, x1, z1, …] without a closing duplicate. */
function edgesOf(flat: readonly number[]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (let i = 0, n = flat.length; i + 1 < n; i += 2) out.push([flat[i]!, flat[i + 1]!, flat[(i + 2) % n]!, flat[(i + 3) % n]!]);
  return out;
}

/**
 * The angle (radians, in [−π/4, π/4)) from the street grid's axes to the main direction of a polygon's outer ring;
 * 0 when its edges do not agree on one. `grid` points along one of the grid's axes.
 */
export function polygonDirection(ring: readonly number[], grid: XZ): number {
  return fromGrid(mainDirection(edgesOf(ring)), grid);
}

/** A main direction as the angle from the grid's axes; 0 where there is none. */
const fromGrid = (main: number | null, grid: XZ): number => (main === null ? 0 : wrapped(main - Math.atan2(grid[1], grid[0]), Math.PI / 2));

/**
 * `polygonDirection` for every polygon of the pack, per tile, with what a tile's border cuts in two counted as one:
 * polygons of one kind that share a stretch of border get the direction of all their outer edges together, the border's
 * own left out. Were each piece to go by its own edges, a walk's joints would turn along every border it crosses.
 */
export function continuousDirections(pack: Pick<GroundPack, 'tiles' | 'tileSize'>, grid: XZ): number[][] {
  const size = pack.tileSize * 100;
  /** Per polygon: its edges but those on the border, and the first of the polygons it is one with. */
  const edges: [number, number, number, number][][] = [];
  const parent: number[] = [];
  const find = (i: number): number => {
    let root = i;
    while (parent[root] !== root) root = parent[root]!;
    while (parent[i] !== root) [parent[i], i] = [root, parent[i]!];
    return root;
  };
  /** Per border line and kind: the stretches of it the polygons have. */
  const stretches = new Map<string, { from: number; to: number; id: number }[]>();
  for (const t of pack.tiles) {
    const xs = [t.x * 100, t.x * 100 + size], zs = [t.z * 100, t.z * 100 + size];
    t.kind.forEach((kind, p) => {
      const id = edges.length;
      const own: [number, number, number, number][] = [];
      edges.push(own);
      parent.push(id);
      t.rings[p]!.forEach((ring, r) => {
        for (const edge of edgesOf(ring)) {
          const [ax, az, bx, bz] = edge;
          const onX = ax === bx && xs.includes(ax), onZ = az === bz && zs.includes(az);
          if (onX || onZ) {
            const key = onX ? `x${ax} ${kind}` : `z${az} ${kind}`;
            let list = stretches.get(key);
            if (!list) stretches.set(key, list = []);
            list.push(onX ? { from: Math.min(az, bz), to: Math.max(az, bz), id } : { from: Math.min(ax, bx), to: Math.max(ax, bx), id });
          } else if (r === 0) own.push(edge);
        }
      });
    });
  }
  for (const list of stretches.values()) {
    list.sort((a, b) => a.from - b.from);
    list.forEach((a, n) => {
      for (let m = n + 1; m < list.length && list[m]!.from < a.to; m++) parent[find(list[m]!.id)] = find(a.id);
    });
  }
  const together = new Map<number, [number, number, number, number][]>();
  edges.forEach((own, id) => {
    const root = find(id);
    const all = together.get(root);
    if (all) all.push(...own);
    else together.set(root, [...own]);
  });
  const directions = new Map([...together].map(([root, all]) => [root, fromGrid(mainDirection(all), grid)]));
  let next = 0;
  return pack.tiles.map((t) => t.kind.map(() => directions.get(find(next++))!));
}

/**
 * The same for a ramp (its outer ring in centimetres, and its tile's dips): the direction of its dropped kerb, the
 * edges with a dip at both ends, when they agree on one, in [−π/2, π/2): a ramp's grooves run along the kerb and not
 * across it, so the right angle counts. Where a ramp goes round a corner that is the longer side's.
 */
export function rampDirection(ring: readonly number[], dips: ReadonlySet<number>, grid: XZ): number {
  const dropped = edgesOf(ring).filter(([ax, az, bx, bz]) => dips.has(dipKey(ax, az)) && dips.has(dipKey(bx, bz)));
  const main = mainDirection(dropped);
  if (main === null) return polygonDirection(ring, grid);
  let along = 0, across = 0;
  for (const [ax, az, bx, bz] of dropped) {
    const len = Math.hypot(bx - ax, bz - az);
    if (Math.abs(Math.cos(Math.atan2(bz - az, bx - ax) - main)) >= Math.SQRT1_2) along += len;
    else across += len;
  }
  return wrapped((across > along ? main + Math.PI / 2 : main) - Math.atan2(grid[1], grid[0]), Math.PI);
}
