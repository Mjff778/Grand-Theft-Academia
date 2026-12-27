/**
 * A block's geometry as plain arrays, so that the worker that built it (block-worker.ts) can hand it to the main thread
 * without copying: the arrays' buffers are transferred, not cloned.
 */
import { Box3, BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3 } from 'three';

/** One buffer: `stride` floats a vertex, and the attributes that read it. */
interface PackedChannel { array: Float32Array; stride: number; interleaved: boolean; attributes: { name: string; itemSize: number; offset: number }[] }

export interface PackedGeometry {
  channels: PackedChannel[];
  index: Uint16Array | Uint32Array;
  /** Bounding sphere: centre and radius. Bounding box: least and greatest corner (an empty box has least above greatest). */
  sphere: [x: number, y: number, z: number, radius: number];
  box: [minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number];
}

/** The attribute that holds each vertex's window grid id (facade-grid.ts). */
const GRID_ATTRIBUTE = 'facadeGrid';

/** The arrays of an indexed geometry whose attributes are all Float32 (shareVertices' output), not copied. */
export function packGeometry(geometry: BufferGeometry): PackedGeometry {
  const { index } = geometry;
  if (!index) throw new Error('packGeometry: the geometry has no index');
  const channels = new Map<unknown, PackedChannel>();
  for (const [name, a] of Object.entries(geometry.attributes)) {
    const interleaved = a instanceof InterleavedBufferAttribute;
    const whole = interleaved ? a.data : a;
    let channel = channels.get(whole);
    if (!channel) {
      if (!(whole.array instanceof Float32Array)) throw new Error(`packGeometry: attribute "${name}" is not Float32`);
      channel = { array: whole.array, stride: interleaved ? a.data.stride : a.itemSize, interleaved, attributes: [] };
      channels.set(whole, channel);
    }
    channel.attributes.push({ name, itemSize: a.itemSize, offset: interleaved ? a.offset : 0 });
  }
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const { center, radius } = geometry.boundingSphere!, { min, max } = geometry.boundingBox!;
  return {
    channels: [...channels.values()],
    index: index.array as Uint16Array | Uint32Array,
    sphere: [center.x, center.y, center.z, radius],
    box: [min.x, min.y, min.z, max.x, max.y, max.z],
  };
}

/** The geometry again, around the same arrays. */
export function unpackGeometry({ channels, index, sphere, box }: PackedGeometry): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const { array, stride, interleaved, attributes } of channels) {
    const buffer = interleaved ? new InterleavedBuffer(array, stride) : null;
    for (const { name, itemSize, offset } of attributes) {
      geometry.setAttribute(name, buffer ? new InterleavedBufferAttribute(buffer, itemSize, offset) : new BufferAttribute(array, itemSize));
    }
  }
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.boundingSphere = new Sphere(new Vector3(sphere[0], sphere[1], sphere[2]), sphere[3]);
  geometry.boundingBox = new Box3(new Vector3(box[0], box[1], box[2]), new Vector3(box[3], box[4], box[5]));
  return geometry;
}

/** Every buffer of it, for postMessage's transfer list. */
export function buffersOf({ channels, index }: PackedGeometry): ArrayBuffer[] {
  return [...channels.map((c) => c.array.buffer as ArrayBuffer), index.buffer as ArrayBuffer];
}

/** How much the graphics card will be sent for it. */
export function bytesOf({ channels, index }: PackedGeometry): number {
  return channels.reduce((n, c) => n + c.array.byteLength, index.byteLength);
}

/** Replaces every vertex's window grid id by `to[id]`: a worker numbers the grids in a table of its own. */
export function renumberGrids({ channels }: PackedGeometry, to: readonly number[]): void {
  for (const { array, stride, attributes } of channels) {
    const grid = attributes.find((a) => a.name === GRID_ATTRIBUTE);
    if (!grid) continue;
    for (let i = grid.offset; i < array.length; i += stride) {
      const id = to[array[i]!];
      if (id === undefined) throw new Error(`renumberGrids: no window grid ${array[i]}`);
      array[i] = id;
    }
  }
}
