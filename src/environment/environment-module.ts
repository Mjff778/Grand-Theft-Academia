import type { Camera, DirectionalLight } from 'three';
import { debugHooks } from '../core/debug-hooks.ts';
import { gpuDevice, wrapBuffer } from '../core/gpu.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS, type QualitySettings } from '../core/quality.ts';
import type { Stage } from '../core/stage.ts';
import type { WorldQuery } from '../world/api.ts';
import './api.ts';
import { createBounceLight, type BounceLight } from './bounce-light.ts';
import { createEnvironment, type Environment } from './environment.ts';
import { createLiveLight, type LiveLight } from './live-light.ts';
import { LOOK } from './look-uniforms.ts';
import type { TimeParam } from './time-param.ts';
import { WorldClock } from './world-clock.ts';

/** The live sky's light on WebGPU; null on the fallback, and where the live sky cannot be made: the game then runs under the tuned sky. */
async function startLiveLight(stage: Stage, size: QualitySettings['sky']): Promise<LiveLight | null> {
  const device = stage.backend === 'webgpu' ? gpuDevice(stage.renderer) : null;
  if (!device) return null;
  try {
    return await createLiveLight(device, size);
  } catch (err) {
    console.warn('environment: the live sky could not be made; drawing the tuned one', err);
    return null;
  }
}

/**
 * The light between the buildings (bounce-light.ts), there while the tier asks for it. It needs the live sky, whose
 * light it is, and the world, once there is one, to bounce off.
 */
class Bounce {
  private readonly stage: Stage;
  private readonly live: LiveLight | null;
  private readonly keyLight: DirectionalLight;
  private wanted = false;
  private light: BounceLight | null = null;
  private world: WorldQuery | null = null;

  constructor(stage: Stage, live: LiveLight | null, keyLight: DirectionalLight) {
    this.stage = stage;
    this.live = live;
    this.keyLight = keyLight;
  }

  /** Resolves when it is there, or given up; it gives light a few seconds later. */
  async use(on: boolean): Promise<void> {
    const device = gpuDevice(this.stage.renderer), { scene } = this.stage;
    this.wanted = on && this.live !== null && device !== null;
    if (!this.wanted) {
      if (!this.light) return;
      this.light.dispose();
      this.light = null;
      scene.environmentNode = null;
      return;
    }
    if (this.light) return;
    try {
      const made = await createBounceLight(device!, scene.environment!, this.keyLight, (buffer, integers) => wrapBuffer(this.stage.renderer, buffer, integers));
      // The tier may have changed again meanwhile.
      if (!this.wanted || this.light) {
        made.dispose();
        return;
      }
      this.light = made;
      scene.environmentNode = made.environment;
      if (this.world) made.gather(this.world.lightBodies());
    } catch (err) {
      console.warn('environment: the light between the buildings could not be made', err);
    }
  }

  bounceOff(world: WorldQuery): void {
    this.world = world;
    this.light?.gather(world.lightBodies());
  }

  /** Every frame, once the environment has set the light. */
  frame(camera: Camera, dt: number): void {
    const sky = this.live?.sky;
    if (!this.light || !sky) return;
    const { color, intensity } = this.keyLight, strength = intensity * sky.shade;
    this.light.frame({ camera: camera.position, ground: LOOK.groundY.value, toSun: LOOK.lightDir.value, sun: [color.r * strength, color.g * strength, color.b * strength], sky, lamps: LOOK.lamps.value, dt });
  }

  status(): Record<string, unknown> | null { return this.light?.status() ?? null; }
}

/**
 * Runs the world clock and the environment (key light, sky, air, exposure) from it. The shadow maps' and the live sky's
 * sizes follow the `quality` service when there is one; once the world is ready the haze follows the ground under the camera.
 */
export function environmentModule(param: TimeParam): GameModule {
  const clock = new WorldClock(param.start);
  clock.paused = param.paused;
  let env: Environment | null = null;
  let stageCamera: () => Camera = () => { throw new Error('environment: not initialised'); };
  let world: WorldQuery | null = null;
  let bounce: Bounce | null = null;

  return {
    id: 'environment',
    async init({ events, services, stage }) {
      const quality = services.has('quality') ? services.get('quality') : null;
      const live = await startLiveLight(stage, (quality?.settings ?? QUALITY_SETTINGS[DEFAULT_QUALITY]).sky);
      const environment = createEnvironment(stage, { shadowMapSize: quality?.settings.shadowMapSize, live });
      env = environment;
      stageCamera = () => stage.camera;
      // The unsubscribe is dropped: game modules live as long as the page.
      quality?.subscribe((_tier, settings) => {
        environment.setShadowSizes({ far: settings.shadowMapSize, near: settings.nearShadow, still: settings.stillShadows });
        live?.setSize(settings.sky);
      });
      const between = bounce = new Bounce(stage, live, environment.keyLight);
      events.on('world:ready', () => {
        world = services.get('world');
        between.bounceOff(world);
      });
      // Light, sky and air are right from the first rendered frame, before the first frame callback.
      environment.apply(clock.now, stage.camera, 0, clock.paused);
      if (live) {
        await live.first({ minute: clock.now.minute, altitude: environment.sun.altitude, camera: stage.camera.position });
        environment.apply(clock.now, stage.camera, 0, clock.paused);
      }
      environment.finishLight();
      // From the first picture on, if the tier has it: materials that change their light later are made anew.
      if (quality) {
        await between.use(quality.settings.bounce);
        quality.subscribe((_tier, settings) => { void between.use(settings.bounce); });
      }

      services.provide('environment', {
        now: () => clock.now,
        setMinute: (minute) => clock.setMinute(minute),
        setPaused: (paused) => { clock.paused = paused; },
        get paused() { return clock.paused; },
        sun: () => environment.sun,
        keyLight: environment.keyLight,
        shadowCastersMoved: () => environment.shadowCastersMoved(),
        setNearShadow: (on) => environment.setNearShadow(on),
        get nearShadowRedraws() { return environment.nearShadowRedraws; },
        get stillMaps() { return environment.stillMaps; },
        get metering() { return live?.metering ?? null; },
        setMetered: (factor) => live?.setMetered(factor),
      });
      debugHooks.sky = () => live?.status() ?? null;
      debugHooks.bounce = () => between.status();
      debugHooks.time = () => ({
        ...clock.now,
        sunAltitude: environment.sun.altitude,
        sunAzimuth: environment.sun.azimuth,
        moment: environment.moment,
        paused: clock.paused,
        envRefreshes: environment.envRefreshes,
        shadowRedraws: environment.shadowRedraws,
      });
    },
    frame(frameDt) {
      if (!env) return;
      const camera = stageCamera();
      // A background tab hands over one long frame; the clock takes at most what the game loop does.
      const dt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
      clock.advance(dt);
      if (world) env.setGroundY(world.heightAt(camera.position.x, camera.position.z));
      env.apply(clock.now, camera, dt, clock.paused);
      bounce?.frame(camera, dt);
    },
  };
}
