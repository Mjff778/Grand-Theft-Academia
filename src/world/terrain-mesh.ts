import { BufferAttribute, BufferGeometry } from 'three';
import type { GroundFrame } from './ground-texture.ts';
import type { Heightmap } from './heightmap.ts';
import type { Bounds } from './play-area.ts';

/** Metres between terrain mesh vertices. */
export const TERRAIN_MESH_STEP = 4;

/**
 * Indexed grid of cells `step` metres apart inside `box`, heights from the map.
 * Cells lying wholly inside `hole` are left out (and so are vertices only they
 * used), so an inner and an outer mesh on the same grid meet exactly on the
 * hole's edge. uv maps the frame onto its ground texture:
 * u = (x − cx + h)/2h, v = 1 − (z − cz + h)/2h (north at the top). Triangles face up.
 */
export function buildTerrainGeometry(hm: Heightmap, box: Bounds, step: number, frame: GroundFrame, hole?: Bounds): BufferGeometry {
  const cols = Math.round((box.maxX - box.minX) / step);
  const rows = Math.round((box.maxZ - box.minZ) / step);
  const nx = cols + 1;
  const eps = step * 1e-6;
  const inHole = (i: number, j: number): boolean => {
    if (!hole) return false;
    const x0 = box.minX + i * step;
    const z0 = box.minZ + j * step;
    return x0 >= hole.minX - eps && x0 + step <= hole.maxX + eps && z0 >= hole.minZ - eps && z0 + step <= hole.maxZ + eps;
  };

  // Grid vertex → compact vertex, allocated the first time a kept cell uses it.
  const slot = new Int32Array(nx * (rows + 1)).fill(-1);
  const kept: number[] = [];
  const cells: number[] = [];
  const vertex = (i: number, j: number): number => {
    const g = j * nx + i;
    if (slot[g]! < 0) {
      slot[g] = kept.length;
      kept.push(g);
    }
    return slot[g]!;
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (inHole(i, j)) continue;
      const a = vertex(i, j); // north-west
      const b = vertex(i + 1, j); // north-east
      const c = vertex(i, j + 1); // south-west
      const d = vertex(i + 1, j + 1); // south-east
      cells.push(a, c, b, b, c, d);
    }
  }

  const positions = new Float32Array(kept.length * 3);
  const uvs = new Float32Array(kept.length * 2);
  const g2 = 2 * frame.halfSize;
  kept.forEach((g, k) => {
    const x = box.minX + (g % nx) * step;
    const z = box.minZ + Math.floor(g / nx) * step;
    positions.set([x, hm.heightAt(x, z), z], k * 3);
    uvs.set([(x - frame.cx + frame.halfSize) / g2, 1 - (z - frame.cz + frame.halfSize) / g2], k * 2);
  });
  const index = kept.length > 65535 ? new Uint32Array(cells) : new Uint16Array(cells);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeVertexNormals();
  return geometry;
}

/** Metres per side of the squares over which flat ground is merged (buildMergedTerrainGeometry). */
export const TERRAIN_TILE = 64;

/**
 * The same surface as buildTerrainGeometry over `box`, with far fewer triangles where the ground is level: the box is
 * cut into squares `tile` metres a side, and a square whose grid vertices, and the ring of vertices round it, all have
 * one height is drawn as a fan from its centre instead of `step`-metre cells. A level square keeps its `step`-metre
 * vertices along a side whose neighbour is not level, and along the box's edge, so no vertex of one triangle lies on
 * another's edge. Normals are those of the full grid: level squares point straight up, the rest take the grid's own.
 * `box` must be a whole number of tiles, `tile` a whole number of steps.
 */
export function buildMergedTerrainGeometry(hm: Heightmap, box: Bounds, step: number, tile: number, frame: GroundFrame): BufferGeometry {
  const per = Math.round(tile / step);
  const tilesX = Math.round((box.maxX - box.minX) / tile);
  const tilesZ = Math.round((box.maxZ - box.minZ) / tile);
  if (per * step !== tile || tilesX * tile !== box.maxX - box.minX || tilesZ * tile !== box.maxZ - box.minZ) {
    throw new Error(`Terrain: a ${box.maxX - box.minX} x ${box.maxZ - box.minZ} m box is not whole ${tile} m tiles of ${step} m cells`);
  }
  const nx = tilesX * per + 1;
  const h = (i: number, j: number): number => hm.heightAt(box.minX + i * step, box.minZ + j * step);

  const level = new Uint8Array(tilesX * tilesZ);
  for (let b = 0; b < tilesZ; b++) {
    for (let a = 0; a < tilesX; a++) {
      const h0 = h(a * per, b * per);
      let same = true;
      for (let j = b * per - 1; same && j <= (b + 1) * per + 1; j++) {
        for (let i = a * per - 1; i <= (a + 1) * per + 1; i++) {
          if (h(i, j) !== h0) { same = false; break; }
        }
      }
      level[b * tilesX + a] = same ? 1 : 0;
    }
  }
  const isLevel = (a: number, b: number): boolean => a >= 0 && b >= 0 && a < tilesX && b < tilesZ && level[b * tilesX + a] === 1;

  // Grid vertex → compact vertex, allocated the first time a triangle uses it; fan centres come after, off the grid.
  const slot = new Int32Array(nx * (tilesZ * per + 1)).fill(-1);
  const xs: number[] = [];
  const zs: number[] = [];
  /** Grid indices of the vertex, or −1 for a fan centre (level ground: its normal is straight up). */
  const gi: number[] = [];
  const gj: number[] = [];
  const cells: number[] = [];
  const vertex = (i: number, j: number): number => {
    const g = j * nx + i;
    if (slot[g]! < 0) {
      slot[g] = xs.length;
      xs.push(box.minX + i * step);
      zs.push(box.minZ + j * step);
      gi.push(i);
      gj.push(j);
    }
    return slot[g]!;
  };
  for (let b = 0; b < tilesZ; b++) {
    for (let a = 0; a < tilesX; a++) {
      const i0 = a * per, j0 = b * per, i1 = i0 + per, j1 = j0 + per;
      if (!isLevel(a, b)) {
        for (let j = j0; j < j1; j++) {
          for (let i = i0; i < i1; i++) {
            const nw = vertex(i, j), ne = vertex(i + 1, j), sw = vertex(i, j + 1), se = vertex(i + 1, j + 1);
            cells.push(nw, sw, ne, ne, sw, se);
          }
        }
        continue;
      }
      // Round the square: down the west side, east along the south, up the east, west along the north.
      const rim: number[] = [];
      const side = (fine: boolean, at: (k: number) => [number, number]): void => {
        for (let k = 0; k < per; k += fine ? 1 : per) rim.push(vertex(...at(k)));
      };
      side(!isLevel(a - 1, b), (k) => [i0, j0 + k]);
      side(!isLevel(a, b + 1), (k) => [i0 + k, j1]);
      side(!isLevel(a + 1, b), (k) => [i1, j1 - k]);
      side(!isLevel(a, b - 1), (k) => [i1 - k, j0]);
      const centre = xs.length;
      xs.push(box.minX + (i0 + per / 2) * step);
      zs.push(box.minZ + (j0 + per / 2) * step);
      gi.push(-1);
      gj.push(-1);
      for (let k = 0; k < rim.length; k++) cells.push(centre, rim[k]!, rim[(k + 1) % rim.length]!);
    }
  }

  const count = xs.length;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const g2 = 2 * frame.halfSize;
  for (let k = 0; k < count; k++) {
    const x = xs[k]!, z = zs[k]!;
    positions.set([x, hm.heightAt(x, z), z], k * 3);
    uvs.set([(x - frame.cx + frame.halfSize) / g2, 1 - (z - frame.cz + frame.halfSize) / g2], k * 2);
    normals.set(gi[k]! < 0 ? [0, 1, 0] : gridNormal(h, gi[k]!, gj[k]!, step), k * 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(cells) : new Uint16Array(cells), 1));
  return geometry;
}

/**
 * The normal the full grid gives vertex (i, j): the sum, each weighted by its area, of the normals of the six
 * triangles that meet there (cells are split along their NE–SW diagonal), as computeVertexNormals would find it.
 */
function gridNormal(h: (i: number, j: number) => number, i: number, j: number, step: number): [number, number, number] {
  const c = h(i, j);
  // Neighbours in order round the vertex, turning from east to south: E, S, SW, W, N, NE.
  const round: [number, number][] = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  let nx = 0, ny = 0, nz = 0;
  for (let k = 0; k < 6; k++) {
    const [ai, aj] = round[k]!, [bi, bj] = round[(k + 1) % 6]!;
    const ax = ai * step, ay = h(i + ai, j + aj) - c, az = aj * step;
    const bx = bi * step, by = h(i + bi, j + bj) - c, bz = bj * step;
    // b × a: up for a level cell.
    nx += by * az - bz * ay;
    ny += bz * ax - bx * az;
    nz += bx * ay - by * ax;
  }
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

/**
 * The height of the ground over `box` outside `hole`, if every grid vertex there (those on the hole's edge too) has
 * the same one; null if the ground is not level.
 */
export function levelOutside(hm: Heightmap, box: Bounds, step: number, hole: Bounds): number | null {
  const y = hm.heightAt(box.minX, box.minZ);
  for (let z = box.minZ; z <= box.maxZ; z += step) {
    for (let x = box.minX; x <= box.maxX; x += step) {
      if (x > hole.minX && x < hole.maxX && z > hole.minZ && z < hole.maxZ) continue;
      if (hm.heightAt(x, z) !== y) return null;
    }
  }
  return y;
}

/**
 * Level ground at height y over `box` outside `hole`: four trapezoids, each from a side of the box to the side of the
 * hole facing it. The hole's edge has a vertex every `step` metres, so it meets a mesh inside the hole whose edge has
 * them too (buildMergedTerrainGeometry). uv and facing as buildTerrainGeometry.
 */
export function buildLevelRingGeometry(box: Bounds, hole: Bounds, step: number, y: number, frame: GroundFrame): BufferGeometry {
  const xs: number[] = [];
  const zs: number[] = [];
  const cells: number[] = [];
  const add = (x: number, z: number): number => {
    xs.push(x);
    zs.push(z);
    return xs.length - 1;
  };
  /** From the box's corners a and b to the hole's side from p to q (a faces p); seen from above, a → b turns clockwise. */
  const trapezoid = (a: [number, number], b: [number, number], p: [number, number], q: [number, number]): void => {
    const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step);
    const va = add(...a), vb = add(...b);
    const inner: number[] = [];
    for (let k = 0; k <= n; k++) inner.push(add(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n));
    const mid = Math.floor(n / 2);
    for (let k = 0; k < mid; k++) cells.push(va, inner[k]!, inner[k + 1]!);
    cells.push(va, inner[mid]!, vb);
    for (let k = mid; k < n; k++) cells.push(vb, inner[k]!, inner[k + 1]!);
  };
  const nw: [number, number] = [box.minX, box.minZ], ne: [number, number] = [box.maxX, box.minZ];
  const se: [number, number] = [box.maxX, box.maxZ], sw: [number, number] = [box.minX, box.maxZ];
  const hnw: [number, number] = [hole.minX, hole.minZ], hne: [number, number] = [hole.maxX, hole.minZ];
  const hse: [number, number] = [hole.maxX, hole.maxZ], hsw: [number, number] = [hole.minX, hole.maxZ];
  trapezoid(nw, ne, hnw, hne);
  trapezoid(ne, se, hne, hse);
  trapezoid(se, sw, hse, hsw);
  trapezoid(sw, nw, hsw, hnw);

  const count = xs.length;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const g2 = 2 * frame.halfSize;
  for (let k = 0; k < count; k++) {
    const x = xs[k]!, z = zs[k]!;
    positions.set([x, y, z], k * 3);
    normals.set([0, 1, 0], k * 3);
    uvs.set([(x - frame.cx + frame.halfSize) / g2, 1 - (z - frame.cz + frame.halfSize) / g2], k * 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(cells) : new Uint16Array(cells), 1));
  return geometry;
}
