import { BufferAttribute, BufferGeometry } from 'three';

/**
 * The bare triangles of `geometry` (no index), for what is bumped into and never drawn (design doc 5.22): positions only,
 * corners in the same place (to a millimetre) kept once, and triangles that come to nothing left out.
 */
export function weldTriangles(geometry: BufferGeometry): BufferGeometry {
  if (geometry.index) throw new Error('weldTriangles: the geometry has an index already');
  const from = geometry.getAttribute('position'), places = new Map<string, number>(), kept: number[] = [], index: number[] = [];
  const corner = (i: number): number => {
    const x = from.getX(i), y = from.getY(i), z = from.getZ(i), key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
    let at = places.get(key);
    if (at === undefined) {
      places.set(key, at = places.size);
      kept.push(x, y, z);
    }
    return at;
  };
  for (let i = 0; i + 2 < from.count; i += 3) {
    const a = corner(i), b = corner(i + 1), c = corner(i + 2);
    if (a !== b && b !== c && c !== a) index.push(a, b, c);
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(new Float32Array(kept), 3));
  out.setIndex(new BufferAttribute(new Uint32Array(index), 1));
  return out;
}
