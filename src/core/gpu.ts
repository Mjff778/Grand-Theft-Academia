/**
 * For what computes on the GPU beside three (the live sky, the camera's light meter): the renderer's own device, and
 * WebGPU's usage flags, which the DOM typings describe but do not declare as values. The numbers are the standard's.
 */
import { StorageBufferAttribute, type WebGPURenderer } from 'three/webgpu';

export const TEXTURE_USAGE = { COPY_SRC: 0x01, COPY_DST: 0x02, TEXTURE_BINDING: 0x04, STORAGE_BINDING: 0x08 } as const;
export const BUFFER_USAGE = { MAP_READ: 0x01, COPY_SRC: 0x04, COPY_DST: 0x08, INDEX: 0x10, VERTEX: 0x20, UNIFORM: 0x40, STORAGE: 0x80, INDIRECT: 0x100 } as const;
export const MAP_READ = 0x01;

/** The device the renderer draws with; null on the WebGL 2 fallback, and before the renderer's init. */
export function gpuDevice(renderer: WebGPURenderer): GPUDevice | null {
  return (renderer.backend as unknown as { device?: GPUDevice } | undefined)?.device ?? null;
}

/** The device's own texture behind one of three's, once three has made it. */
export function gpuTexture(renderer: WebGPURenderer, texture: unknown): GPUTexture | null {
  return (renderer.backend as unknown as { get(o: unknown): { texture?: GPUTexture } }).get(texture).texture ?? null;
}

/**
 * A storage buffer of the device's own as three's materials read it, four numbers at a time: three makes a buffer only
 * where it finds none. Whoever made it frees it. Without one, a small one of three's own.
 */
export function wrapBuffer(renderer: WebGPURenderer, buffer: GPUBuffer | null, integers: boolean): StorageBufferAttribute {
  const attribute = new StorageBufferAttribute(integers ? new Uint32Array(4) : new Float32Array(4), 4);
  if (buffer) (renderer.backend as unknown as { get(o: unknown): { buffer?: GPUBuffer } }).get(attribute).buffer = buffer;
  return attribute;
}
