/**
 * The camera's own light meter (design doc 5.16.5), while the live sky sets the exposure. The sky's exposure follows
 * from the light that falls on level ground; the meter reads the lit picture before the film and closes or opens it
 * round that: closed looking into the sun, opened under trees. It follows with a delay, as an eye does.
 */
import type { Texture } from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { BUFFER_USAGE as B, MAP_READ, gpuDevice, gpuTexture } from '../core/gpu.ts';

/**
 * How strongly the picture moves the exposure (1 would even every view out), the most it opens it, the seconds it takes
 * over it, and the frames between two readings. How far it may close is the environment's to say: less at dusk, when a
 * few lit windows would darken the whole street.
 */
export const METERING = { pull: 0.62, most: 1.7, seconds: 0.55, every: 6 };
/** For this many frames after the first reading the meter is quick, so the first picture is not one that brightens slowly. */
const QUICK = { frames: 30, step: 0.4 };

/** A few hundred points of the picture, those in the middle counting more; the mean of their logarithms, as an eye weighs light. */
const CODE = /* wgsl */ `
@group(0) @binding(0) var picture: texture_2d<f32>;
@group(0) @binding(1) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(1) fn main() {
  let size = vec2f(textureDimensions(picture)); var sum = 0.0; var weight = 0.0;
  for (var y = 0; y < 27; y++) { for (var x = 0; x < 48; x++) {
    let f = (vec2f(f32(x), f32(y)) + 0.5) / vec2f(48.0, 27.0); let c = textureLoad(picture, vec2i(f * size), 0).rgb;
    let l = clamp(dot(c, vec3f(0.2126, 0.7152, 0.0722)), 0.002, 30.0); let q = f - vec2f(0.5, 0.55); let w = exp(-dot(q, q) * 3.0);
    sum += log(l) * w; weight += w;
  } }
  out[0] = exp(sum / weight);
}
`;

/**
 * The factor on the exposure after `dt` seconds of looking at a picture as bright as `light` where a mid-grey world
 * would be `expected`; never under `least`. `step` is the share of the way it goes.
 */
export function nextFactor(factor: number, light: number, expected: number, least: number, dt: number, step = 1 - Math.exp(-dt / METERING.seconds)): number {
  if (!(light > 0)) return factor;
  const aim = Math.min(METERING.most, Math.max(least, (expected / light) ** METERING.pull));
  return factor * (aim / factor) ** step;
}

export interface PictureMeter {
  /** One frame: reads the picture when it is time, and returns the factor for the exposure. */
  step(dt: number, light: { expected: number; least: number }): number;
}

/** `picture` gives the lit picture of the pipeline in use, null while there is none. Resolves to null without WebGPU. */
export async function createPictureMeter(renderer: WebGPURenderer, picture: () => Texture | null): Promise<PictureMeter | null> {
  const device = gpuDevice(renderer);
  if (!device) return null;
  const module = device.createShaderModule({ label: 'picture meter', code: CODE });
  const pipeline = await device.createComputePipelineAsync({ label: 'picture meter', layout: 'auto', compute: { module, entryPoint: 'main' } });
  const out = device.createBuffer({ label: 'picture meter', size: 16, usage: B.STORAGE | B.COPY_SRC });
  const back = device.createBuffer({ label: 'picture meter reading', size: 16, usage: B.MAP_READ | B.COPY_DST });
  let busy = false, frame = 0, light = 0, factor = 1, quick = QUICK.frames;

  const read = (texture: GPUTexture): void => {
    const encoder = device.createCommandEncoder({ label: 'picture meter' }), pass = encoder.beginComputePass({ label: 'picture meter' });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: texture.createView() }, { binding: 1, resource: { buffer: out } }] }));
    pass.dispatchWorkgroups(1);
    pass.end();
    encoder.copyBufferToBuffer(out, 0, back, 0, 16);
    device.queue.submit([encoder.finish()]);
    busy = true;
    back.mapAsync(MAP_READ).then(() => {
      const v = new Float32Array(back.getMappedRange())[0]!;
      if (Number.isFinite(v) && v > 0) light = v;
      back.unmap();
      busy = false;
    }, () => { /* The device is gone: nothing more is read. */ });
  };

  return {
    step(dt, { expected, least }) {
      frame++;
      if (!busy && (frame % METERING.every === 0 || quick > 0)) {
        const lit = picture(), texture = lit && gpuTexture(renderer, lit);
        if (texture) read(texture);
      }
      if (light > 0 && quick > 0) {
        quick--;
        factor = nextFactor(factor, light, expected, least, dt, QUICK.step);
      } else factor = nextFactor(factor, light, expected, least, dt);
      return factor;
    },
  };
}
