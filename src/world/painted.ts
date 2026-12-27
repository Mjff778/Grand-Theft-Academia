import { BufferAttribute, Color, type BufferGeometry } from 'three';

/** Vertex-coloured, without UVs, so that parts of different colours merge into one mesh. */
export function painted(g: BufferGeometry, hex: string): BufferGeometry {
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  const c = new Color(hex);
  const colors = new Float32Array(g.getAttribute('position').count * 3);
  for (let k = 0; k < colors.length; k += 3) colors.set([c.r, c.g, c.b], k);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}
