/**
 * Dropped kerbs (ground-format.ts, GroundTile.dips): a vertex of high ground at one of a tile's dip points lies at road
 * level, every other one on the terrain, and the ground slopes between them. The slope is that of one triangulation
 * per polygon, which the mesh draws (ground-mesh.ts) and the index reads heights from (ground-index.ts), so things
 * stand on what is drawn.
 *
 * The triangulation is a constrained Delaunay one of the rings' own points, in the pack's integer centimetres with
 * exact arithmetic: it uses every point a ring has (a point dropped from a straight run would leave the neighbour's
 * slope without its partner), and among the triangulations that do, it is the one without needless slivers, so the
 * slope between a dip and the points round it is as even as those points allow.
 *
 * Plain TypeScript: no three.js.
 */
import { ROAD_DROP } from './ground-kinds.ts';

/** A centimetre point as one number. */
export function dipKey(xCm: number, zCm: number): number {
  return xCm * 0x400000 + zCm;
}

/** A tile's dip points, for `has(dipKey(x, z))`. */
export function dipSet(dips: readonly number[]): Set<number> {
  const out = new Set<number>();
  for (let i = 0; i + 1 < dips.length; i += 2) out.add(dipKey(dips[i]!, dips[i + 1]!));
  return out;
}

/** Per point of a centimetre line or ring: how far below the terrain it lies (ROAD_DROP at a dip, else 0). */
export function dropsOf(flat: readonly number[], dips: ReadonlySet<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push(dips.has(dipKey(flat[i]!, flat[i + 1]!)) ? ROAD_DROP : 0);
  return out;
}

/** A polygon some of whose points are dips, cut into triangles. */
export interface SlopedPolygon {
  /** Metres, per distinct point of the rings. */
  x: Float64Array;
  z: Float64Array;
  /** Metres above the terrain per point: −ROAD_DROP at a dip, 0 at the others. */
  lift: Float64Array;
  /** Three point indices per triangle; together they cover the polygon exactly. */
  triangles: Uint32Array;
}

/** True when a point of the rings (integer centimetres) is one of the dips. */
export function touchesDip(rings: readonly (readonly number[])[], dips: ReadonlySet<number>): boolean {
  if (dips.size === 0) return false;
  for (const ring of rings) {
    for (let i = 0; i + 1 < ring.length; i += 2) if (dips.has(dipKey(ring[i]!, ring[i + 1]!))) return true;
  }
  return false;
}

/**
 * The triangles of a polygon (outer ring, then holes, integer centimetres) that has dip points; null when it has none
 * and so lies on the terrain. Also null when its rings cannot be triangulated (they cross, or enclose no area): the
 * mesh and the index both ask here, so both leave such a polygon on the terrain.
 */
export function slopedPolygon(rings: readonly (readonly number[])[], dips: ReadonlySet<number>): SlopedPolygon | null {
  if (!touchesDip(rings, dips)) return null;
  let t: RingTriangulation;
  try {
    t = triangulateRings(rings);
  } catch {
    return null;
  }
  const n = t.x.length;
  const lift = new Float64Array(n);
  for (let i = 0; i < n; i++) lift[i] = dips.has(dipKey(t.x[i]!, t.z[i]!)) ? -ROAD_DROP : 0;
  return {
    x: Float64Array.from(t.x, (v) => v / 100), z: Float64Array.from(t.z, (v) => v / 100), lift, triangles: Uint32Array.from(t.triangles),
  };
}

/**
 * The lift at (x, z) inside triangle `t` of the polygon (straight between its corners), or null when the point lies
 * outside it by more than rounding.
 */
export function liftInTriangle(p: SlopedPolygon, t: number, x: number, z: number): number | null {
  const a = p.triangles[t * 3]!, b = p.triangles[t * 3 + 1]!, c = p.triangles[t * 3 + 2]!;
  const ax = p.x[a]!, az = p.z[a]!;
  const ux = p.x[b]! - ax, uz = p.z[b]! - az, vx = p.x[c]! - ax, vz = p.z[c]! - az;
  const det = ux * vz - uz * vx;
  if (det === 0) return null;
  const wb = ((x - ax) * vz - (z - az) * vx) / det;
  const wc = (ux * (z - az) - uz * (x - ax)) / det;
  const EPS = 1e-9;
  if (wb < -EPS || wc < -EPS || wb + wc > 1 + EPS) return null;
  const la = p.lift[a]!;
  return la + wb * (p.lift[b]! - la) + wc * (p.lift[c]! - la);
}

/** True when triangle `t` has a dip among its corners: the others lie flat on the terrain. */
export function dipsInTriangle(p: SlopedPolygon, t: number): boolean {
  return p.lift[p.triangles[t * 3]!] !== 0 || p.lift[p.triangles[t * 3 + 1]!] !== 0 || p.lift[p.triangles[t * 3 + 2]!] !== 0;
}

export interface RingTriangulation {
  /** Integer centimetres, per distinct point of the rings. */
  x: number[];
  z: number[];
  /** Three point indices per triangle. */
  triangles: number[];
}

/** Twice the signed area of a → b → c. Exact for integers whose differences stay under 2^26. */
function orient(ax: number, az: number, bx: number, bz: number, cx: number, cz: number): number {
  return (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
}

/**
 * Positive when d lies inside the circle through a, b, c (which turn the way `orient` counts positive), negative
 * outside, 0 on it. Exact: the sum is redone in whole numbers when rounding could have changed its sign.
 */
function inCircle(ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number): number {
  const adx = ax - dx, adz = az - dz, bdx = bx - dx, bdz = bz - dz, cdx = cx - dx, cdz = cz - dz;
  const ad = adx * adx + adz * adz, bd = bdx * bdx + bdz * bdz, cd = cdx * cdx + cdz * cdz;
  const det = ad * (bdx * cdz - cdx * bdz) - bd * (adx * cdz - cdx * adz) + cd * (adx * bdz - bdx * adz);
  const size = ad * (Math.abs(bdx * cdz) + Math.abs(cdx * bdz)) + bd * (Math.abs(adx * cdz) + Math.abs(cdx * adz))
    + cd * (Math.abs(adx * bdz) + Math.abs(bdx * adz));
  if (Math.abs(det) > 1e-12 * size) return det;
  const A = BigInt(adx), B = BigInt(adz), C = BigInt(bdx), D = BigInt(bdz), E = BigInt(cdx), F = BigInt(cdz);
  const exact = (A * A + B * B) * (C * F - E * D) - (C * C + D * D) * (A * F - E * B) + (E * E + F * F) * (A * D - C * B);
  return exact > 0n ? 1 : exact < 0n ? -1 : 0;
}

/**
 * Cuts a polygon with holes into triangles whose corners are exactly the rings' points, all of them: a constrained
 * Delaunay triangulation. Rings are integer centimetres [x0, z0, …] of either winding; they may touch themselves and
 * each other at points, not cross. Throws when the triangles found do not cover the polygon's area.
 */
export function triangulateRings(rings: readonly (readonly number[])[]): RingTriangulation {
  // Distinct points; a ring becomes a list of point ids.
  const ids = new Map<number, number>();
  const px: number[] = [], pz: number[] = [];
  const loops: number[][] = [];
  for (const ring of rings) {
    const loop: number[] = [];
    for (let i = 0; i + 1 < ring.length; i += 2) {
      const key = dipKey(ring[i]!, ring[i + 1]!);
      let id = ids.get(key);
      if (id === undefined) {
        ids.set(key, id = px.length);
        px.push(ring[i]!);
        pz.push(ring[i + 1]!);
      }
      if (loop[loop.length - 1] !== id) loop.push(id);
    }
    if (loop.length > 1 && loop[0] === loop[loop.length - 1]) loop.pop();
    if (loop.length >= 3) loops.push(loop);
  }
  const count = px.length;
  if (count < 3 || loops.length === 0) throw new Error('ground: a polygon with fewer than three points');

  // A triangle round everything, so every point is inserted inside a triangle.
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < count; i++) {
    minX = Math.min(minX, px[i]!); maxX = Math.max(maxX, px[i]!);
    minZ = Math.min(minZ, pz[i]!); maxZ = Math.max(maxZ, pz[i]!);
  }
  const span = Math.max(maxX - minX, maxZ - minZ, 1);
  const mx = Math.round((minX + maxX) / 2), mz = Math.round((minZ + maxZ) / 2);
  px.push(mx - 20 * span, mx + 20 * span, mx);
  pz.push(mz - span, mz - span, mz + 20 * span);

  /** Corners of triangle t: v[3t … 3t+2], turning positive. */
  const v: number[] = [count, count + 1, count + 2];
  /** nb[3t + k]: the triangle on the other side of the edge v[3t + k] → v[3t + (k + 1) % 3], or −1. */
  const nb: number[] = [-1, -1, -1];
  /** Per point, one triangle that has it as a corner. */
  const at: number[] = new Array<number>(count + 3).fill(0);

  const side = (a: number, b: number, c: number): number => orient(px[a]!, pz[a]!, px[b]!, pz[b]!, px[c]!, pz[c]!);
  const cornerOf = (t: number, p: number): number => (v[3 * t] === p ? 0 : v[3 * t + 1] === p ? 1 : v[3 * t + 2] === p ? 2 : -1);
  const relink = (t: number, from: number, to: number): void => {
    if (t < 0) return;
    for (let k = 0; k < 3; k++) if (nb[3 * t + k] === from) nb[3 * t + k] = to;
  };
  const set = (t: number, a: number, b: number, c: number, n0: number, n1: number, n2: number): void => {
    v[3 * t] = a; v[3 * t + 1] = b; v[3 * t + 2] = c;
    nb[3 * t] = n0; nb[3 * t + 1] = n1; nb[3 * t + 2] = n2;
    at[a] = at[b] = at[c] = t;
  };

  /**
   * Turns the edge k of triangle t into the other diagonal of the four-sided shape it and its neighbour make. After
   * it, t is (a, d, c) and the neighbour (d, b, c), where a → b was the edge, c the corner of t across it and d the
   * neighbour's.
   */
  const flip = (t: number, k: number): number => {
    const u = nb[3 * t + k]!;
    const a = v[3 * t + k]!, b = v[3 * t + (k + 1) % 3]!, c = v[3 * t + (k + 2) % 3]!;
    const nbc = nb[3 * t + (k + 1) % 3]!, nca = nb[3 * t + (k + 2) % 3]!;
    const ku = cornerOf(u, b);
    const d = v[3 * u + (ku + 2) % 3]!;
    const nad = nb[3 * u + (ku + 1) % 3]!, ndb = nb[3 * u + (ku + 2) % 3]!;
    set(t, a, d, c, nad, u, nca);
    set(u, d, b, c, ndb, nbc, t);
    relink(nad, u, t);
    relink(nbc, t, u);
    return u;
  };

  /** The triangle and corner index whose edge runs a → b, or null when no such edge exists. */
  const findEdge = (a: number, b: number): [number, number] | null => {
    const start = at[a]!;
    // Round a, one way; from a corner of the triangle round everything the way ends, and the other way is taken too.
    for (const turn of [2, 0]) {
      let t = start;
      for (let guard = 0; ; guard++) {
        if (guard > v.length) throw new Error('ground: lost in a triangulation');
        const k = cornerOf(t, a);
        if (v[3 * t + (k + 1) % 3] === b) return [t, k];
        t = nb[3 * t + (k + turn) % 3]!;
        if (t === start) return null;
        if (t < 0) break;
      }
    }
    return null;
  };

  // Every point in turn: into the triangle (or onto the edge) it lies in, then edges are turned until no corner
  // lies inside a neighbour's circle.
  let last = 0;
  for (let p = 0; p < count; p++) {
    let t = last;
    let onEdge = -1;
    for (let guard = 0; ; guard++) {
      if (guard > v.length + 8) throw new Error('ground: lost in a triangulation');
      let moved = false;
      onEdge = -1;
      for (let k = 0; k < 3 && !moved; k++) {
        const s = side(v[3 * t + k]!, v[3 * t + (k + 1) % 3]!, p);
        if (s < 0) {
          t = nb[3 * t + k]!;
          moved = true;
        } else if (s === 0) onEdge = k;
      }
      if (!moved) break;
      if (t < 0) throw new Error('ground: a point outside the triangulation');
    }
    const stack: [number, number][] = [];
    if (onEdge < 0) {
      const a = v[3 * t]!, b = v[3 * t + 1]!, c = v[3 * t + 2]!;
      const n0 = nb[3 * t]!, n1 = nb[3 * t + 1]!, n2 = nb[3 * t + 2]!;
      const t2 = v.length / 3, t3 = t2 + 1;
      v.push(0, 0, 0, 0, 0, 0);
      nb.push(0, 0, 0, 0, 0, 0);
      set(t, a, b, p, n0, t2, t3);
      set(t2, b, c, p, n1, t3, t);
      set(t3, c, a, p, n2, t, t2);
      relink(n1, t, t2);
      relink(n2, t, t3);
      stack.push([a, b], [b, c], [c, a]);
    } else {
      const k = onEdge;
      const a = v[3 * t + k]!, b = v[3 * t + (k + 1) % 3]!, c = v[3 * t + (k + 2) % 3]!;
      const nbc = nb[3 * t + (k + 1) % 3]!, nca = nb[3 * t + (k + 2) % 3]!;
      const u = nb[3 * t + k]!;
      if (u < 0) throw new Error('ground: a point on the edge of the triangulation');
      const ku = cornerOf(u, b);
      const d = v[3 * u + (ku + 2) % 3]!;
      const nad = nb[3 * u + (ku + 1) % 3]!, ndb = nb[3 * u + (ku + 2) % 3]!;
      const t2 = v.length / 3, u2 = t2 + 1;
      v.push(0, 0, 0, 0, 0, 0);
      nb.push(0, 0, 0, 0, 0, 0);
      set(t, a, p, c, u2, t2, nca);
      set(t2, p, b, c, u, nbc, t);
      set(u, b, p, d, t2, u2, ndb);
      set(u2, p, a, d, t, nad, u);
      relink(nbc, t, t2);
      relink(nad, u, u2);
      stack.push([c, a], [b, c], [d, b], [a, d]);
    }
    last = at[p]!;
    while (stack.length > 0) {
      const [a, b] = stack.pop()!;
      const edge = findEdge(a, b);
      if (!edge) continue;
      const [et, ek] = edge;
      const u = nb[3 * et + ek]!;
      if (u < 0) continue;
      // The new point is the corner across a → b here; d is the neighbour's.
      const c = v[3 * et + (ek + 2) % 3]!;
      const d = v[3 * u + (cornerOf(u, b) + 2) % 3]!;
      if (inCircle(px[a]!, pz[a]!, px[b]!, pz[b]!, px[c]!, pz[c]!, px[d]!, pz[d]!) > 0) {
        flip(et, ek);
        stack.push([a, d], [d, b]);
      }
    }
  }

  // The rings' edges must be edges of the triangulation. Where one is not, the edges crossing it are turned until
  // it is; where it runs through a point, it is taken in two parts.
  const edgeKey = (a: number, b: number): number => (a < b ? a * (count + 3) + b : b * (count + 3) + a);
  const fixed = new Map<number, number>();
  const sign = (n: number): number => (n > 0 ? 1 : n < 0 ? -1 : 0);
  /** The triangle across p–q from triangle t, and its third corner. */
  const across = (t: number, p: number, q: number): [number, number] => {
    for (let k = 0; k < 3; k++) {
      const a = v[3 * t + k]!, b = v[3 * t + (k + 1) % 3]!;
      if ((a === p && b === q) || (a === q && b === p)) {
        const u = nb[3 * t + k]!;
        if (u < 0) throw new Error('ground: an edge leaves the triangulation');
        return [u, v[3 * u + (cornerOf(u, b) + 2) % 3]!];
      }
    }
    throw new Error('ground: lost in a triangulation');
  };
  const pending: [number, number][] = [];
  for (const loop of loops) for (let i = 0; i < loop.length; i++) pending.push([loop[i]!, loop[(i + 1) % loop.length]!]);
  let budget = 64 * (v.length + pending.length) + 4096;
  while (pending.length > 0) {
    const [from, to] = pending.pop()!;
    if (from === to) continue;
    if (findEdge(from, to)) {
      fixed.set(edgeKey(from, to), (fixed.get(edgeKey(from, to)) ?? 0) + 1);
      continue;
    }
    // The triangle at `from` that the way to `to` enters, or a corner lying on that way.
    const crossed: [number, number][] = [];
    let t = at[from]!;
    let through = -1;
    let entered = false;
    for (let guard = 0; guard <= v.length && !entered && through < 0; guard++) {
      const k = cornerOf(t, from);
      const b = v[3 * t + (k + 1) % 3]!, c = v[3 * t + (k + 2) % 3]!;
      const sb = side(from, b, to), sc = side(from, c, to);
      const ahead = (q: number): boolean => (px[q]! - px[from]!) * (px[to]! - px[from]!) + (pz[q]! - pz[from]!) * (pz[to]! - pz[from]!) > 0;
      if (sb === 0 && ahead(b)) through = b;
      else if (sc === 0 && ahead(c)) through = c;
      else if (sb > 0 && sc < 0) {
        crossed.push([b, c]);
        entered = true;
      } else t = nb[3 * t + (k + 2) % 3]!;
      if (t < 0) throw new Error('ground: an edge leaves the triangulation');
    }
    if (through < 0 && !entered) throw new Error('ground: an edge with no way through the triangulation');
    // On through the triangles it crosses, up to `to` or to a point on the way.
    while (through < 0) {
      const [p, q] = crossed[crossed.length - 1]!;
      const [u, d] = across(t, p, q);
      t = u;
      if (d === to) break;
      const sd = side(from, to, d);
      if (sd === 0) through = d;
      else crossed.push(sign(side(from, to, p)) === sign(sd) ? [d, q] : [p, d]);
      if (--budget < 0) throw new Error('ground: an edge that cannot be laid into the triangulation');
    }
    const end = through < 0 ? to : through;
    if (through >= 0) pending.push([through, to]);
    while (crossed.length > 0) {
      if (--budget < 0) throw new Error('ground: an edge that cannot be laid into the triangulation');
      const [p, q] = crossed.shift()!;
      if (fixed.has(edgeKey(p, q))) throw new Error('ground: a polygon whose edges cross');
      const edge = findEdge(p, q);
      if (!edge) throw new Error('ground: lost in a triangulation');
      const [et, ek] = edge;
      const c = v[3 * et + (ek + 2) % 3]!;
      const u = nb[3 * et + ek]!;
      const d = v[3 * u + (cornerOf(u, q) + 2) % 3]!;
      // Only a shape with four proper corners can have its diagonal turned.
      if (sign(side(c, d, p)) * sign(side(c, d, q)) >= 0) {
        crossed.push([p, q]);
        continue;
      }
      flip(et, ek);
      if (c !== from && c !== end && d !== from && d !== end && sign(side(from, end, c)) * sign(side(from, end, d)) < 0) crossed.push([c, d]);
    }
    if (!findEdge(from, end)) throw new Error('ground: an edge that cannot be laid into the triangulation');
    fixed.set(edgeKey(from, end), (fixed.get(edgeKey(from, end)) ?? 0) + 1);
  }

  // Laying the edges in leaves triangles along them that are not the best: every edge that is no ring's is turned
  // while a corner lies inside its neighbour's circle.
  const check: [number, number][] = [];
  for (let t = 0; t < v.length / 3; t++) for (let k = 0; k < 3; k++) check.push([v[3 * t + k]!, v[3 * t + (k + 1) % 3]!]);
  budget = 64 * check.length + 4096;
  while (check.length > 0) {
    const [a, b] = check.pop()!;
    if (fixed.has(edgeKey(a, b))) continue;
    const edge = findEdge(a, b);
    if (!edge) continue;
    const [et, ek] = edge;
    const u = nb[3 * et + ek]!;
    if (u < 0) continue;
    const c = v[3 * et + (ek + 2) % 3]!;
    const d = v[3 * u + (cornerOf(u, b) + 2) % 3]!;
    if (sign(side(c, d, a)) * sign(side(c, d, b)) >= 0) continue;
    if (inCircle(px[a]!, pz[a]!, px[b]!, pz[b]!, px[c]!, pz[c]!, px[d]!, pz[d]!) <= 0) continue;
    if (--budget < 0) throw new Error('ground: a triangulation that does not settle');
    flip(et, ek);
    check.push([a, d], [d, b], [b, c], [c, a]);
  }

  // Inside the polygon is what an odd number of ring edges separates from the triangle round everything.
  const total = v.length / 3;
  const depth = new Int8Array(total).fill(-1);
  const queue = [at[count]!];
  depth[queue[0]!] = 0;
  while (queue.length > 0) {
    const t = queue.pop()!;
    for (let k = 0; k < 3; k++) {
      const u = nb[3 * t + k]!;
      if (u < 0 || depth[u] !== -1) continue;
      const walls = fixed.get(edgeKey(v[3 * t + k]!, v[3 * t + (k + 1) % 3]!)) ?? 0;
      depth[u] = (depth[t]! + walls) % 2;
      queue.push(u);
    }
  }
  const triangles: number[] = [];
  const used = new Uint8Array(count);
  let area2 = 0;
  for (let t = 0; t < total; t++) {
    if (depth[t] !== 1) continue;
    const a = v[3 * t]!, b = v[3 * t + 1]!, c = v[3 * t + 2]!;
    if (a >= count || b >= count || c >= count) throw new Error('ground: a polygon that is not closed');
    triangles.push(a, b, c);
    used[a] = used[b] = used[c] = 1;
    area2 += side(a, b, c);
  }
  // Twice the area the rings enclose, counted the same way: by how many of them lie round each part.
  let ringArea2 = 0;
  for (const loop of loops) {
    let sum = 0;
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i]!, b = loop[(i + 1) % loop.length]!;
      sum += px[a]! * pz[b]! - px[b]! * pz[a]!;
    }
    ringArea2 += Math.abs(sum) * (loop === loops[0] ? 1 : -1);
  }
  if (triangles.length === 0 || area2 !== ringArea2) throw new Error('ground: triangles that do not cover their polygon');
  for (let i = 0; i < count; i++) if (!used[i]) throw new Error('ground: a point no triangle uses');
  px.length = count;
  pz.length = count;
  return { x: px, z: pz, triangles };
}
