/**
 * The light between the buildings in the running game (design doc 5.16.5, the ultra tier): gathers what light bounces
 * off from the world, has it laid out by a worker, keeps the probes at work (light-field.ts) and brings their light in
 * softly once every one of them has looked. Until then, and if anything goes wrong, the scene is lit as at the other tiers.
 */
import type { DirectionalLight, Texture } from 'three';
import type { StorageBufferAttribute } from 'three/webgpu';
import type { N } from '../core/noise-nodes.ts';
import type { LightBodies } from '../world/api.ts';
import { createFieldNodes } from './light-field-nodes.ts';
import { LightField, type FieldMoment } from './light-field.ts';
import type { LightSceneReply, LightSceneRequest } from './light-scene-worker.ts';
import { LOOK } from './look-uniforms.ts';
import { canMirror, createMirrorNodes, type CampusBuffers } from './mirror-nodes.ts';

/** The moment of the probes, and the frame's time in seconds. */
export interface BounceMoment extends FieldMoment { dt: number }

export interface BounceLight {
  /** For scene.environmentNode: the environment map's light as it gets to each spot. */
  readonly environment: N;
  /** Begins to gather what light bounces off. It takes a few seconds; the game goes on meanwhile. */
  gather(bodies: LightBodies): void;
  frame(m: BounceMoment): void;
  /** For the debug hook. */
  status(): Record<string, unknown>;
  dispose(): void;
}

/** The main thread gives the gathering this much of a frame, milliseconds. */
const GATHER_MS = 3;
/** The light comes in over this many seconds. */
const COMES_IN = 1.5;

const startWorker = (): Worker => new Worker(new URL('./light-scene-worker.ts', import.meta.url), { type: 'module', name: 'light' });

/** Makes a buffer of the device's known to three (core/gpu.ts, wrapBuffer), or, for null, a small one that holds nothing. */
export type WrapBuffer = (buffer: GPUBuffer | null, integers: boolean) => StorageBufferAttribute;

/**
 * `map` is the environment map, the sky's light in the open; `light` the key light. Throws when a shader does not
 * compile. In a browser whose shaders cannot do it, glass goes on showing the open sky.
 */
export async function createBounceLight(device: GPUDevice, map: Texture, light: DirectionalLight, wrap: WrapBuffer, start: () => Worker = startWorker): Promise<BounceLight> {
  const field = await LightField.create(device), mirror = (await canMirror(device)) ? createMirrorNodes((integers) => wrap(null, integers), light) : null;
  const nodes = createFieldNodes(field, map, mirror);
  let campus: CampusBuffers | null = null;
  /** The campus as three knows it, once it is on the graphics card. */
  const mirrored = (): CampusBuffers | null => {
    const at = field.campus;
    if (at) campus ??= { boxes: wrap(at.boxes, true), triangles: wrap(at.triangles, true), crowns: wrap(at.crowns, false), walls: wrap(at.walls, false), lamps: wrap(at.lamps, false), crownRoot: at.crownRoot };
    return campus;
  };
  let worker: Worker | null = null, left: LightBodies['meshes'][number][] = [], last: (() => LightSceneRequest) | null = null, gone = false;
  const send = (request: LightSceneRequest): void => worker!.postMessage(request);
  const end = (): void => {
    worker?.terminate();
    worker = null;
    left = [];
    last = null;
  };
  const fail = (why: string): void => {
    console.warn(`environment: the light between the buildings could not be traced: ${why}`);
    end();
  };

  return {
    environment: nodes.environment,
    gather(bodies) {
      worker = start();
      worker.onmessage = ({ data }: MessageEvent<LightSceneReply>) => {
        if ('failed' in data) {
          fail(data.failed);
          return;
        }
        try {
          field.load(data.scene);
          end();
        } catch (err) {
          fail(err instanceof Error ? err.message : String(err));
        }
      };
      worker.onerror = (e) => fail(e.message);
      left = [...bodies.meshes];
      last = () => ({ crowns: bodies.crowns(), lamps: bodies.lamps() });
    },
    frame(m) {
      if (gone) return;
      if (last) {
        for (const until = performance.now() + GATHER_MS; left.length > 0 && performance.now() < until;) send({ mesh: left.shift()!() });
        if (left.length === 0) {
          send(last());
          last = null;
        }
      }
      field.advance(m);
      nodes.follow(field);
      mirror?.follow(mirrored(), m.sun);
      if (field.ready) LOOK.bounce.value = Math.min(1, LOOK.bounce.value + m.dt / COMES_IN);
    },
    status: () => ({ ...field.status(), gathering: left.length, share: Number(LOOK.bounce.value.toFixed(2)) }),
    dispose() {
      gone = true;
      end();
      nodes.dispose();
      field.dispose();
      LOOK.bounce.value = 0;
    },
  };
}
