import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, ShapeUtils, Vector2, type Object3D } from 'three';
import { fromFlat, type PackSkyline } from './pack-format.ts';
import { centroid, orient, type XZ } from './ring.ts';
import { STRUCTURE_ROUGHNESS } from './surface-material.ts';

const TOWER_COLOR = '#8c949b';

/**
 * Metres from the origin to the middle skyline part: the median over the parts of the distance to each part's
 * centroid (the mean of the middle two for an even count); 0 without a skyline. The environment sets its fog
 * so the haze at this distance matches the look the skyline was drawn for.
 */
export function skylineDistance(parts: readonly PackSkyline[]): number {
  if (parts.length === 0) return 0;
  const d = parts.map((part) => Math.hypot(...centroid(fromFlat(part.ring)))).sort((a, b) => a - b);
  const mid = d.length >> 1;
  return d.length % 2 === 1 ? d[mid]! : (d[mid - 1]! + d[mid]!) / 2;
}

/** Prisms (walls + flat roof) in one plain grey; the scene's fog hazes them with distance. */
export function createSkyline(parts: readonly PackSkyline[]): Object3D {
  const positions: number[] = [];
  const push = (...points: [number, number, number][]) => { for (const p of points) positions.push(...p); };
  for (const part of parts) {
    const ring: XZ[] = orient(fromFlat(part.ring), true);
    const y0 = part.base / 10;
    const y1 = y0 + part.top / 10;
    // Walls: with the outer ring positive (x east, z south), (a0, a1, b1) faces outward.
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i]!;
      const [bx, bz] = ring[(i + 1) % ring.length]!;
      push([ax, y0, az], [ax, y1, az], [bx, y1, bz]);
      push([ax, y0, az], [bx, y1, bz], [bx, y0, bz]);
    }
    // Roof: each triangle wound to face up.
    for (const [i, j, k] of ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), [])) {
      const a = ring[i!]!, b = ring[j!]!, c = ring[k!]!;
      const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
      if (up) push([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]]);
      else push([a[0], y1, a[1]], [c[0], y1, c[1]], [b[0], y1, b[1]]);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ color: TOWER_COLOR, roughness: STRUCTURE_ROUGHNESS, metalness: 0 }));
  mesh.name = 'skyline';
  return mesh;
}
