/**
 * Copies geometry to the graphics card a little at a time (design doc 5.16.7). three copies all of it in the frame it is
 * first drawn, which for a block of buildings is up to 35 MB and takes longer than a frame. What is there by then three
 * takes as it is: it makes a buffer only where it finds none.
 */
import { InterleavedBufferAttribute, type BufferAttribute, type BufferGeometry, type InterleavedBuffer } from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { BUFFER_USAGE, gpuDevice } from './gpu.ts';

export interface Upload {
  /** Copies at most `bytes` more (a multiple of 4) and says how many it did: fewer once all is there. */
  step(bytes: number): number;
}

/** What three keeps a buffer for: an attribute, or what several of them share. */
type Kept = BufferAttribute | InterleavedBuffer;

/**
 * Begins with a geometry whose attributes are all Float32; null where three has to copy it by itself (the WebGL 2
 * fallback). Whatever was copied is freed when the geometry is disposed of, drawn or not.
 */
export function beginUpload(renderer: WebGPURenderer, geometry: BufferGeometry): Upload | null {
  const device = gpuDevice(renderer);
  if (!device) return null;
  const { backend } = renderer as unknown as { backend: { get(o: unknown): { buffer?: GPUBuffer } } };
  const { VERTEX, INDEX, COPY_SRC, COPY_DST } = BUFFER_USAGE;
  const vertices = new Set(Object.values(geometry.attributes).map((a): Kept => (a instanceof InterleavedBufferAttribute ? a.data : a as BufferAttribute)));
  const todo = [...vertices].map((of): { of: Kept; usage: number } => ({ of, usage: VERTEX }));
  if (geometry.index) todo.push({ of: geometry.index, usage: INDEX });
  let now: { of: Kept; buffer: GPUBuffer; bytes: Uint8Array; at: number } | null = null;
  const made: GPUBuffer[] = [];
  geometry.addEventListener('dispose', () => {
    todo.length = 0;
    now = null;
    // three has freed those it drew with; a second time does no harm.
    for (const buffer of made) buffer.destroy();
  });
  return {
    step(most) {
      let copied = 0;
      while (copied < most) {
        if (!now) {
          const next = todo.shift();
          if (!next) break;
          // Drawn meanwhile: three has copied it.
          if (backend.get(next.of).buffer) continue;
          const { buffer, byteOffset, byteLength } = next.of.array as Float32Array;
          const own = device.createBuffer({ label: 'upload', size: Math.ceil(byteLength / 4) * 4, usage: next.usage | COPY_SRC | COPY_DST });
          made.push(own);
          now = { of: next.of, buffer: own, bytes: new Uint8Array(buffer, byteOffset, byteLength), at: 0 };
        }
        const { of, buffer, bytes, at } = now, slice = bytes.subarray(at, at + most - copied);
        // Four bytes are the least that can be copied: an odd number of 16-bit indices ends half way.
        const whole = Math.ceil(slice.length / 4) * 4;
        if (whole === slice.length) device.queue.writeBuffer(buffer, at, slice);
        else {
          const filled = new Uint8Array(whole);
          filled.set(slice);
          device.queue.writeBuffer(buffer, at, filled);
        }
        copied += whole;
        now.at += slice.length;
        if (now.at < bytes.length) break;
        now = null;
        const known = backend.get(of);
        if (known.buffer) buffer.destroy();
        else known.buffer = buffer;
      }
      return copied;
    },
  };
}
