/**
 * A tree of boxes over many things (a bounding volume hierarchy), for the rays of the bounce light (light-field.ts):
 * a ray that misses a box misses everything in it. Built on the CPU in a worker (light-scene-worker.ts), walked by the
 * graphics card.
 */

/** A node as the shader reads it: least corner, first, greatest corner, count. `count` 0: its children are `first` and `first + 1`; otherwise its things are `count` places of `order` from `first` on. */
export const NODE_FLOATS = 8;
/** A leaf holds at most this many things, unless their middles are all in one place. */
const LEAF = 4;
/** Places tried for each cut, and what stepping into a box costs against testing a thing. */
const BINS = 16, STEP_COST = 1.2;
/** Below this many cuts a box is halved by number, wherever its things lie: so no tree is deeper than MOST_DEEP, the room the shader has to walk one (two million things halve 21 times). */
const HALVE_BELOW = 24;
export const MOST_DEEP = HALVE_BELOW + 21;

export interface Bvh { nodes: Float32Array<ArrayBuffer>; order: Uint32Array<ArrayBuffer> }

/** `min` and `max`: each thing's least and greatest corner, three floats a thing. */
export function buildBvh(min: Float32Array, max: Float32Array): Bvh {
  const n = min.length / 3;
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  const nodes = new Float32Array(Math.max(1, 2 * n) * NODE_FLOATS), ints = new Uint32Array(nodes.buffer);
  if (n === 0) return { nodes: nodes.slice(0, NODE_FLOATS), order };
  const lo = new Float64Array(BINS * 3), hi = new Float64Array(BINS * 3), held = new Int32Array(BINS);
  /** For each cut, the area times the count of what lies after it. */
  const after = new Float64Array(BINS);
  const box = new Float64Array(6), grown = new Float64Array(6);
  const area = (b: Float64Array): number => {
    const x = b[3]! - b[0]!, y = b[4]! - b[1]!, z = b[5]! - b[2]!;
    return x < 0 ? 0 : x * y + y * z + z * x;
  };
  const clear = (b: Float64Array): void => { b.fill(Infinity, 0, 3); b.fill(-Infinity, 3, 6); };
  const grow = (b: Float64Array, bin: number): void => {
    for (let a = 0; a < 3; a++) {
      if (lo[bin * 3 + a]! < b[a]!) b[a] = lo[bin * 3 + a]!;
      if (hi[bin * 3 + a]! > b[a + 3]!) b[a + 3] = hi[bin * 3 + a]!;
    }
  };
  let used = 1;
  const todo: number[] = [0, 0, n, 0];
  while (todo.length > 0) {
    const depth = todo.pop()!, to = todo.pop()!, from = todo.pop()!, k = todo.pop()!, count = to - from, o = k * NODE_FLOATS;
    clear(box);
    // Things are sorted by their middles (twice them: no need to halve).
    let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity;
    for (let q = from; q < to; q++) {
      const i = order[q]! * 3, x0 = min[i]!, y0 = min[i + 1]!, z0 = min[i + 2]!, x1 = max[i]!, y1 = max[i + 1]!, z1 = max[i + 2]!;
      if (x0 < box[0]!) box[0] = x0;
      if (y0 < box[1]!) box[1] = y0;
      if (z0 < box[2]!) box[2] = z0;
      if (x1 > box[3]!) box[3] = x1;
      if (y1 > box[4]!) box[4] = y1;
      if (z1 > box[5]!) box[5] = z1;
      const x = x0 + x1, y = y0 + y1, z = z0 + z1;
      if (x < ax) ax = x;
      if (x > bx) bx = x;
      if (y < ay) ay = y;
      if (y > by) by = y;
      if (z < az) az = z;
      if (z > bz) bz = z;
    }
    nodes[o] = box[0]!; nodes[o + 1] = box[1]!; nodes[o + 2] = box[2]!;
    nodes[o + 4] = box[3]!; nodes[o + 5] = box[4]!; nodes[o + 6] = box[5]!;
    const wide = [bx - ax, by - ay, bz - az] as const, axis = wide[0] > wide[1] ? (wide[0] > wide[2] ? 0 : 2) : wide[1] > wide[2] ? 1 : 2;
    /** Where the second half begins; -1 for a leaf. */
    let half = -1;
    if (depth >= HALVE_BELOW) {
      if (count > LEAF) half = from + (count >> 1);
    } else if (count > 1 && wide[axis] > 0) {
      const start = [ax, ay, az][axis]!, scale = (BINS * 0.99999) / wide[axis];
      held.fill(0);
      lo.fill(Infinity);
      hi.fill(-Infinity);
      const binOf = (i: number): number => ((min[i + axis]! + max[i + axis]! - start) * scale) | 0;
      for (let q = from; q < to; q++) {
        const i = order[q]! * 3, bin = binOf(i);
        held[bin]!++;
        for (let a = 0; a < 3; a++) {
          if (min[i + a]! < lo[bin * 3 + a]!) lo[bin * 3 + a] = min[i + a]!;
          if (max[i + a]! > hi[bin * 3 + a]!) hi[bin * 3 + a] = max[i + a]!;
        }
      }
      clear(grown);
      for (let bin = BINS - 1, c = 0; bin > 0; bin--) {
        c += held[bin]!;
        grow(grown, bin);
        after[bin - 1] = c === 0 ? Infinity : area(grown) * c;
      }
      clear(grown);
      // Cheaper than testing everything here, or this is a leaf; a leaf too big is cut all the same.
      let best = count > LEAF ? Infinity : (count - STEP_COST) * area(box), cut = -1;
      for (let bin = 0, c = 0; bin < BINS - 1; bin++) {
        c += held[bin]!;
        grow(grown, bin);
        if (c === 0) continue;
        const cost = area(grown) * c + after[bin]!;
        if (cost < best) { best = cost; cut = bin; }
      }
      if (cut >= 0) {
        let p = from, q = to - 1;
        while (p <= q) {
          if (binOf(order[p]! * 3) <= cut) p++;
          else {
            const t = order[p]!;
            order[p] = order[q]!;
            order[q] = t;
            q--;
          }
        }
        half = p;
      }
    }
    if (half < 0) {
      ints[o + 3] = from;
      ints[o + 7] = count;
      continue;
    }
    ints[o + 3] = used;
    ints[o + 7] = 0;
    todo.push(used, from, half, depth + 1, used + 1, half, to, depth + 1);
    used += 2;
  }
  return { nodes: nodes.slice(0, used * NODE_FLOATS), order };
}
