/**
 * The campus as the graphics card traces light through it (design doc 5.16.5, the ultra tier; light-field.ts): every
 * wall, roof and patch of ground as triangles, the trees as crowns, each under a tree of boxes (bvh.ts). Laid out on a
 * worker (light-scene-worker.ts): there are over a million triangles.
 */
import type { LightMesh } from '../world/api.ts';
import { buildBvh, NODE_FLOATS } from './bvh.ts';

/** A corner and its colour (LightMesh.colour, as bits); the way to the second corner and what is drawn on it; the way to the third and the seed (LightMesh.drawn, as bits): three vec4. */
export const TRIANGLE_FLOATS = 12;
/** A wall with drawn windows: LightMesh.walls. */
export const WALL_FLOATS = 12;
/** Middle and radius of a crown; half its height and its leaves' colour: two vec4. */
export const CROWN_FLOATS = 8;
/** A lamp: where it stands and how far it reaches; its colour and its strength, candela: two vec4. */
export const LAMP_FLOATS = 8;
/** Triangles smaller than this, m²: a quarter of them all, with a two-thousandth of the surface. */
const SPLINTER = 0.05;
/**
 * A long triangle that lies askew, as a roof's or a lawn's do, has a box around it that is nearly all air, and every ray
 * near by would have to try it. So its box is cut in two across its longest side until that is `long` metres or it was
 * cut `times` times over, and the triangle stands in the tree once for each piece: a third more to keep, and a ray goes
 * through half as many boxes. With more than `most` pieces, what the graphics card takes in one buffer, `long` is doubled.
 */
const CUT = { long: 16, times: 6, most: 2.6e6 } as const;

export interface LightScene {
  /** The triangles' boxes, then the crowns', whose first is `crownRoot`. */
  nodes: Float32Array<ArrayBuffer>; crownRoot: number;
  /** In the order of the leaves of their boxes; one whose box was cut stands there more than once. */
  triangles: Float32Array<ArrayBuffer>; crowns: Float32Array<ArrayBuffer>;
  /** The walls with drawn windows of all the meshes, as the triangles name them (from 1). */
  walls: Float32Array<ArrayBuffer>;
  /** As layLamps lays them. */
  lamps: Float32Array<ArrayBuffer>;
}

/**
 * The lamps by where they stand, in square cells as wide as the farthest of them reaches: those that light a place are
 * in its cell and the eight round it. First a head of eight numbers: the least corner, cells a metre, columns, rows, and
 * the vec4 the lamps begin at. Then the first lamp of every cell, row by row, and one more for the end of the last.
 */
export function layLamps(lamps: Float32Array): Float32Array<ArrayBuffer> {
  const n = lamps.length / LAMP_FLOATS, of = (i: number, k: number): number => lamps[i * LAMP_FLOATS + k]!;
  let x0 = 0, z0 = 0, x1 = 0, z1 = 0, cell = 1;
  for (let i = 0; i < n; i++) {
    x0 = i === 0 ? of(i, 0) : Math.min(x0, of(i, 0));
    x1 = i === 0 ? of(i, 0) : Math.max(x1, of(i, 0));
    z0 = i === 0 ? of(i, 2) : Math.min(z0, of(i, 2));
    z1 = i === 0 ? of(i, 2) : Math.max(z1, of(i, 2));
    cell = Math.max(cell, of(i, 3));
  }
  const columns = Math.floor((x1 - x0) / cell) + 1, rows = Math.floor((z1 - z0) / cell) + 1, cells = columns * rows;
  const cellOf = (i: number): number => Math.floor((of(i, 2) - z0) / cell) * columns + Math.floor((of(i, 0) - x0) / cell);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => cellOf(a) - cellOf(b));
  const first = 2 + Math.ceil((cells + 1) / 4);
  const out = new Float32Array(first * 4 + Math.max(1, n) * LAMP_FLOATS);
  out.set([x0, z0, 1 / cell, columns, rows, first]);
  for (const i of order) out[8 + cellOf(i) + 1]!++;
  for (let c = 0; c < cells; c++) out[8 + c + 1]! += out[8 + c]!;
  order.forEach((i, k) => out.set(lamps.subarray(i * LAMP_FLOATS, (i + 1) * LAMP_FLOATS), first * 4 + k * LAMP_FLOATS));
  return out;
}

/** Boxes of triangles: whose each is, and its least and greatest corner. */
interface Pieces { of: Uint32Array; min: Float32Array; max: Float32Array; count: number }

/** Cuts the boxes of the first `n` of these triangles until none is much longer than `long`. */
function cutBoxes(triangles: Float32Array, n: number, long: number): Pieces {
  const out: Pieces = { of: new Uint32Array(n + 1024), min: new Float32Array((n + 1024) * 3), max: new Float32Array((n + 1024) * 3), count: 0 };
  const more = <T extends Float32Array | Uint32Array>(from: T, size: number): T => {
    const to = new (from.constructor as new (length: number) => T)(size);
    to.set(from);
    return to;
  };
  const put = (triangle: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): void => {
    if (out.count === out.of.length) {
      const size = Math.ceil(out.count * 1.5);
      out.of = more(out.of, size);
      out.min = more(out.min, size * 3);
      out.max = more(out.max, size * 3);
    }
    const q = out.count * 3;
    out.of[out.count++] = triangle;
    out.min[q] = x0; out.min[q + 1] = y0; out.min[q + 2] = z0;
    out.max[q] = x1; out.max[q + 1] = y1; out.max[q + 2] = z1;
  };
  /** The part of a flat shape, three numbers a corner, on one side of `at` along `axis`. */
  const part = (shape: number[], axis: number, at: number, below: boolean): number[] => {
    const kept: number[] = [];
    for (let i = 0; i < shape.length; i += 3) {
      const j = (i + 3) % shape.length, p = shape[i + axis]!, q = shape[j + axis]!, inP = below ? p <= at : p >= at, inQ = below ? q <= at : q >= at;
      if (inP) kept.push(shape[i]!, shape[i + 1]!, shape[i + 2]!);
      if (inP !== inQ) {
        const t = (at - p) / (q - p);
        for (let k = 0; k < 3; k++) kept.push(k === axis ? at : shape[i + k]! + (shape[j + k]! - shape[i + k]!) * t);
      }
    }
    return kept;
  };
  const cut = (triangle: number, shape: number[], times: number): void => {
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    shape.forEach((v, i) => { low[i % 3] = Math.min(low[i % 3]!, v); high[i % 3] = Math.max(high[i % 3]!, v); });
    const side = high.map((v, k) => v - low[k]!), axis = side.indexOf(Math.max(...side));
    if (times < CUT.times && side[axis]! > long) {
      const at = (low[axis]! + high[axis]!) / 2, halves = [part(shape, axis, at, true), part(shape, axis, at, false)];
      if (halves.every((h) => h.length >= 9)) {
        for (const half of halves) cut(triangle, half, times + 1);
        return;
      }
    }
    put(triangle, low[0]!, low[1]!, low[2]!, high[0]!, high[1]!, high[2]!);
  };
  for (let i = 0; i < n; i++) {
    const o = i * TRIANGLE_FLOATS, ax = triangles[o]!, ay = triangles[o + 1]!, az = triangles[o + 2]!;
    const bx = ax + triangles[o + 4]!, by = ay + triangles[o + 5]!, bz = az + triangles[o + 6]!, cx = ax + triangles[o + 8]!, cy = ay + triangles[o + 9]!, cz = az + triangles[o + 10]!;
    const x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), z0 = Math.min(az, bz, cz), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy), z1 = Math.max(az, bz, cz);
    if (x1 - x0 > long || y1 - y0 > long || z1 - z0 > long) cut(i, [ax, ay, az, bx, by, bz, cx, cy, cz], 0);
    else put(i, x0, y0, z0, x1, y1, z1);
  }
  return out;
}

export function layScene(meshes: readonly LightMesh[], crowns: Float32Array, lamps: Float32Array = new Float32Array(0)): LightScene {
  const most = meshes.reduce((n, m) => n + m.index.length / 3, 0);
  const loose = new Float32Array(most * TRIANGLE_FLOATS), looseBits = new Uint32Array(loose.buffer);
  const walls = new Float32Array(Math.max(WALL_FLOATS, meshes.reduce((k, m) => k + (m.walls?.length ?? 0), 0)));
  let n = 0, wallsBefore = 0;
  for (const { position: p, index, colour, drawn, walls: own } of meshes) {
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i]! * 3, b = index[i + 1]! * 3, c = index[i + 2]! * 3;
      const ax = p[a]!, ay = p[a + 1]!, az = p[a + 2]!, bx = p[b]!, by = p[b + 1]!, bz = p[b + 2]!, cx = p[c]!, cy = p[c + 1]!, cz = p[c + 2]!;
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < 2 * SPLINTER) continue;
      const o = n * TRIANGLE_FLOATS;
      const what = drawn?.[(i / 3) * 2] ?? 0;
      loose[o] = ax; loose[o + 1] = ay; loose[o + 2] = az; looseBits[o + 3] = colour[i / 3]!;
      loose[o + 4] = ux; loose[o + 5] = uy; loose[o + 6] = uz; looseBits[o + 7] = what > 0 && what >>> 31 === 0 ? what + wallsBefore : what;
      loose[o + 8] = vx; loose[o + 9] = vy; loose[o + 10] = vz; looseBits[o + 11] = drawn?.[(i / 3) * 2 + 1] ?? 0;
      n++;
    }
    if (own) {
      walls.set(own, wallsBefore * WALL_FLOATS);
      wallsBefore += own.length / WALL_FLOATS;
    }
  }
  let long: number = CUT.long, pieces = cutBoxes(loose, n, long);
  while (pieces.count > Math.max(n, CUT.most)) pieces = cutBoxes(loose, n, long *= 2);
  const solid = buildBvh(pieces.min.subarray(0, pieces.count * 3), pieces.max.subarray(0, pieces.count * 3));

  const trees = crowns.length / CROWN_FLOATS, low = new Float32Array(trees * 3), high = new Float32Array(trees * 3);
  for (let i = 0; i < trees; i++) {
    const [x, y, z, r, half] = crowns.subarray(i * CROWN_FLOATS) as unknown as [number, number, number, number, number];
    low.set([x - r, y - half, z - r], i * 3);
    high.set([x + r, y + half, z + r], i * 3);
  }
  const leaves = buildBvh(low, high);

  const crownRoot = solid.nodes.length / NODE_FLOATS;
  const nodes = new Float32Array(solid.nodes.length + leaves.nodes.length), links = new Uint32Array(nodes.buffer);
  nodes.set(solid.nodes);
  nodes.set(leaves.nodes, solid.nodes.length);
  // A crowns' box that holds two others names them by their places among all the boxes.
  for (let o = solid.nodes.length; o < nodes.length; o += NODE_FLOATS) if (links[o + 7] === 0) links[o + 3]! += crownRoot;
  // Nothing at all is one thing without a size: a box that holds neither boxes nor things would send the walk round and round.
  if (n === 0) links[7] = 1;
  if (trees === 0) links[solid.nodes.length + 7] = 1;
  return { nodes, crownRoot, triangles: inOrder(loose, TRIANGLE_FLOATS, solid.order.map((i) => pieces.of[i]!)), crowns: inOrder(crowns, CROWN_FLOATS, leaves.order), walls, lamps: layLamps(lamps) };
}

/** The things of `from`, `size` floats each, in this order; one of zeros when there are none: a buffer may not be empty. */
function inOrder(from: Float32Array, size: number, order: Uint32Array): Float32Array<ArrayBuffer> {
  const to = new Float32Array(Math.max(1, order.length) * size);
  // As bits: a colour read as a number may be none.
  const source = new Uint32Array(from.buffer, from.byteOffset, from.length), target = new Uint32Array(to.buffer);
  for (let i = 0; i < order.length; i++) {
    const o = order[i]! * size;
    for (let k = 0; k < size; k++) target[i * size + k] = source[o + k]!;
  }
  return to;
}
