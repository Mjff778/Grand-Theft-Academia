import { Color, CubeCamera, Scene, type BufferGeometry, type Material, type Mesh, type Texture } from 'three';
import { PMREMGenerator, type WebGPURenderer } from 'three/webgpu';
import { createSkyDome } from './sky-dome.ts';

/** The sky's light is re-made once the clock has moved this many game minutes since the last one. */
export const SKY_LIGHT_MINUTES = 1;
/** ... or the cloud cover has moved this much. */
export const SKY_LIGHT_CLOUD_STEP = 0.004;
/** At least this long (seconds) between two re-makings. */
export const SKY_LIGHT_MIN_INTERVAL = 0.2;

const MINUTES_PER_DAY = 1440;

/** What the sky looked like when its light was last made. */
export interface SkyLightMade { minute: number; cloud: number }

/** True when the sky has changed enough since `made` for its light to be re-made (a game minute, or a step of cloud). */
export function skyLightStale(made: SkyLightMade, minute: number, cloud: number): boolean {
  const moved = Math.abs(minute - made.minute);
  return Math.min(moved, MINUTES_PER_DAY - moved) >= SKY_LIGHT_MINUTES || Math.abs(cloud - made.cloud) >= SKY_LIGHT_CLOUD_STEP;
}

/** A piece of work done in steps, one a frame. */
export interface SteppedWork {
  /** Asks for it to be done. While it is under way it is finished first and then done once more: begun anew each time, it would never be finished while it is asked for often. */
  ask(): void;
  /** One frame's step; nothing when there is none to do. */
  step(): void;
  readonly busy: boolean;
}

/** `run` does step i of `steps`. */
export function inSteps(steps: number, run: (i: number) => void): SteppedWork {
  /** The step to do next; none are left at `steps`. */
  let next = steps, again = false;
  return {
    get busy() { return next < steps; },
    step() {
      if (next === steps) return;
      run(next++);
      if (next === steps && again) {
        again = false;
        next = 0;
      }
    },
    ask() {
      if (next < steps) again = true;
      else next = 0;
    },
  };
}

export interface EnvLight {
  /** The PMREM texture for scene.environment; the same object for the light's whole life. */
  readonly texture: Texture;
  /** Asks for the map to be re-made from the sky as the look uniforms have it; the work is spread over the next frames (SteppedWork.ask). */
  request(): void;
  /** One frame's share of a re-making under way; nothing otherwise. */
  step(): void;
  /** True while a re-making is under way. */
  readonly busy: boolean;
  /** How many re-makings were started, the first (made at once) included. */
  readonly refreshes: number;
  dispose(): void;
}

/** The PMREM's cube face size (the generator's smallest: below 256 it changes nothing). */
const PMREM_SIZE = 256;
const PROBE_NEAR = 0.1;
const PROBE_FAR = 100;
const SKY_SCALE = 50;

/** The parts of three's PMREMGenerator (r187) this leans on; they are private there. */
interface GeneratorInternals {
  _getSourceTarget(cube: boolean): ConstructorParameters<typeof CubeCamera>[2];
  _applyPMREM(target: unknown): void;
  _renderCube(target: unknown, lod: number, material: unknown): void;
}

/**
 * Image-based light from the sky (design doc 5.16.3): the sky dome without the sun's disc, rendered into a PMREM for
 * scene.environment. The map is made at once on creation (needs an initialised renderer), from the look uniforms as
 * they stand. `sky` is the dome it is made from (the live sky's; the tuned one without it).
 * Re-making it is sixty small drawings (the sky into a cube, then every level of the map, six faces each): about
 * 10 ms at once, a dropped frame. It is spread over ten frames instead: the cube first, then one level a frame.
 * _applyPMREM draws every level through _renderCube, which is made to draw only the level whose turn it is.
 */
export function createEnvLight(renderer: WebGPURenderer, sky: Mesh<BufferGeometry, Material> = createSkyDome('env')): EnvLight {
  const probe = new Scene();
  sky.scale.setScalar(SKY_SCALE);
  probe.add(sky);
  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(probe, 0, PROBE_NEAR, PROBE_FAR, { size: PMREM_SIZE });
  const generator = pmrem as unknown as GeneratorInternals;
  const cube = new CubeCamera(PROBE_NEAR, PROBE_FAR, generator._getSourceTarget(true));
  // fromScene clears to the scene's background; the cube camera draws the scene as it is.
  probe.background = new Color(0, 0, 0);
  const levels = target.texture.mipmaps.length;
  const drawLevel = generator._renderCube.bind(generator);
  let turn = -1;
  generator._renderCube = (cubeTarget, lod, material) => { if (lod === turn) drawLevel(cubeTarget, lod, material); };
  const work = inSteps(levels + 1, (i) => {
    if (i === 0) {
      cube.update(renderer, probe);
      return;
    }
    turn = i - 1;
    generator._applyPMREM(target);
    turn = -1;
  });
  let refreshes = 1;

  return {
    texture: target.texture,
    get busy() { return work.busy; },
    get refreshes() { return refreshes; },
    request() {
      work.ask();
      refreshes++;
    },
    step: () => { work.step(); },
    dispose() {
      probe.remove(sky);
      sky.geometry.dispose();
      sky.material.dispose();
      target.dispose();
      pmrem.dispose();
    },
  };
}
