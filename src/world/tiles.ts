import { BufferAttribute, BufferGeometry, Mesh, type Material, type Object3D } from 'three';
import type { TriangleSink } from './raised-areas.ts';

/** Metres per side of a streetscape tile. */
export const TILE_SIZE = 200;

export interface Tile { x0: number; z0: number }

export const tileOf = (x: number, z: number): Tile => ({ x0: Math.floor(x / TILE_SIZE) * TILE_SIZE, z0: Math.floor(z / TILE_SIZE) * TILE_SIZE });
export const tileKey = (t: Tile): string => `${t.x0},${t.z0}`;

/** Horizontal distance from (x, z) to the nearest point of the tile; 0 inside it. */
export function distanceToTile(t: Tile, x: number, z: number): number {
  const dx = Math.max(t.x0 - x, 0, x - (t.x0 + TILE_SIZE));
  const dz = Math.max(t.z0 - z, 0, z - (t.z0 + TILE_SIZE));
  return Math.hypot(dx, dz);
}

/**
 * The sink's triangles as one mesh per tile (by triangle centre), so the
 * renderer can skip tiles outside the view and the culler can hide far ones.
 */
export function tiledMeshes(sink: TriangleSink, material: Material, name: string): { mesh: Mesh; tile: Tile }[] {
  const groups = new Map<string, { tile: Tile; tris: number[] }>();
  const p = sink.positions;
  for (let t = 0; t < p.length / 9; t++) {
    const tile = tileOf((p[t * 9]! + p[t * 9 + 3]! + p[t * 9 + 6]!) / 3, (p[t * 9 + 2]! + p[t * 9 + 5]! + p[t * 9 + 8]!) / 3);
    const k = tileKey(tile);
    const g = groups.get(k);
    if (g) g.tris.push(t);
    else groups.set(k, { tile, tris: [t] });
  }
  const out: { mesh: Mesh; tile: Tile }[] = [];
  for (const { tile, tris } of groups.values()) {
    const pos = new Float32Array(tris.length * 9);
    const col = new Float32Array(tris.length * 9);
    tris.forEach((t, k) => {
      pos.set(p.slice(t * 9, t * 9 + 9), k * 9);
      col.set(sink.colors.slice(t * 9, t * 9 + 9), k * 9);
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new Mesh(g, material);
    mesh.name = `${name} ${tileKey(tile)}`;
    out.push({ mesh, tile });
  }
  return out;
}

/** Hides tiled objects farther than their range from the camera (horizontally). */
export class DistanceCuller {
  private readonly items: { object: Object3D; tile: Tile; range: number }[] = [];

  add(object: Object3D, tile: Tile, range: number): void {
    this.items.push({ object, tile, range });
  }

  get size(): number {
    return this.items.length;
  }

  update(x: number, z: number): void {
    for (const it of this.items) it.object.visible = distanceToTile(it.tile, x, z) <= it.range;
  }
}
