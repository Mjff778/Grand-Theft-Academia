/**
 * The scene's light from the live sky (design doc 5.16.3, 5.16.5). Each frame the environment sets the look of the
 * tuned moment first (day-cycle.ts: the lamps, the windows, the wet ground) and this puts what follows from the sky in
 * its place: the sun's colour and strength, the haze, the exposure, the film. Deep in the night it leaves everything
 * but the sky itself to the tuned moment.
 */
import type { BufferGeometry, DirectionalLight, Material, Mesh } from 'three';
import type { N } from '../core/noise-nodes.ts';
import type { RGB, Vec3Like } from './day-cycle.ts';
import { skyMean, type SkyNow } from './light-field-sky.ts';
import { createSkyNodes } from './live-sky-nodes.ts';
import { LiveSky, type LiveSkySize } from './live-sky.ts';
import { LOOK } from './look-uniforms.ts';
import { asOf, luminance, moonOnClouds, skyLook, type SkyLook, type SkyReading } from './sky-look.ts';
import { lerp, skyWeather } from './sky-weather.ts';

/** The moment as the environment has it: the clock's minute of the day, the sun's altitude in degrees, the camera's place. */
export interface LiveMoment { minute: number; altitude: number; camera: Vec3Like }

export interface LiveLight {
  /** The sky the camera sees, for the scene; and the same as a light, for the environment map (env-light.ts). */
  readonly dome: Mesh<BufferGeometry, Material>;
  readonly lightDome: Mesh<BufferGeometry, Material>;
  /** The share of the key light the clouds let through to a point in the world. */
  shadeAt(position: N): N;
  /** Computes the first sky, so that it is there before the first picture. */
  first(m: LiveMoment): Promise<void>;
  /**
   * One frame: the sky's share of work, then its light in place of the tuned moment's. `dt` is the time the wind
   * blows, 0 while the clock is held, `passed` that since the last frame. True when a new sky begins to show, and when
   * one that was hurried in is all there, for the environment map to be made from.
   */
  apply(m: LiveMoment & { dt: number; passed: number; key: DirectionalLight }): boolean;
  /** Shows the sky for a changed hour at once; apply does it by itself when the clock is set by hand. */
  jump(): void;
  setSize(size: LiveSkySize): void;
  /** The sky as it is shown, for whoever traces its light (bounce-light.ts), and the share of the key light its clouds let through where the camera is; null until the first is there. */
  readonly sky: (SkyNow & { shade: number }) | null;
  /** How light the sky is now: the mean over its upper half (luminance); 1 until the first is there. `lightDome` is drawn as a share of it. */
  readonly level: number;
  /** What the camera's light meter needs (src/render/picture-meter.ts); null until the first sky is there. */
  readonly metering: { expected: number; least: number } | null;
  /** What the light meter found: the exposure is multiplied by it. */
  setMetered(factor: number): void;
  /** For the debug hook: skies shown, how far along the fade to the last is, and the numbers of the look. */
  status(): Record<string, unknown>;
  dispose(): void;
}

/** The clock was set by hand when it moves more than this many minutes in a frame: four times what it does by itself in the longest frame it takes (MAX_FRAME_DT). */
const JUMP_MINUTES = 0.5;
const DAY = 1440, NOON = 720;
/** The first sky is given up on after this many rounds: the game then starts under the tuned one and fades over. */
const FIRST_ROUNDS = 40;
/** The corners of a neutral film darken less. */
const VIGNETTE = 0.2;

export async function createLiveLight(device: GPUDevice, size: LiveSkySize): Promise<LiveLight> {
  const sky = await LiveSky.create(device, size);
  const nodes = createSkyNodes(sky);
  let lastMinute: number | null = null, shown = 0, seen = 1, level = 1;
  let look: SkyLook | null = null;
  /** The two skies faded between, in this frame's light. */
  let now: { from: SkyReading; to: SkyReading } | null = null;

  const compute = ({ minute, altitude, camera }: LiveMoment, dt: number, passed?: number): ReturnType<typeof skyWeather> => {
    const weather = skyWeather(altitude, minute > NOON);
    sky.advance(dt, { sun: LOOK.sunDir.value, moon: LOOK.moonDir.value, moonlight: moonOnClouds(altitude), camera }, weather, passed);
    return weather;
  };

  return {
    dome: nodes.dome,
    lightDome: nodes.lightDome,
    shadeAt: nodes.shadeAt,
    async first(m) {
      for (let i = 0; i < FIRST_ROUNDS && sky.finished < 1; i++) {
        compute(m, 0);
        await device.queue.onSubmittedWorkDone();
        // The reading comes back in a task of its own.
        await new Promise((done) => { setTimeout(done, 0); });
      }
    },
    apply(m) {
      const moved = lastMinute === null ? 0 : Math.abs(m.minute - lastMinute);
      if (Math.min(moved, DAY - moved) > JUMP_MINUTES) sky.jump();
      lastMinute = m.minute;
      const weather = compute(m, m.dt, m.passed);
      nodes.follow(m.camera, weather);
      const { from: older, to: newer, mix } = sky;
      if (!older.reading || !newer.reading) return false;
      const to = asOf(newer.reading, newer.readAt, m.altitude), from = older === newer ? to : asOf(older.reading, older.readAt, m.altitude);
      now = { from, to };

      const rgb = (c: { r: number; g: number; b: number }): RGB => [c.r, c.g, c.b];
      look = skyLook({ from, to, mix }, { dir: LOOK.sunDir.value, altitude: m.altitude }, weather.haze, {
        exposure: LOOK.exposure.value, horizonAway: rgb(LOOK.horizonAway.value), horizonWarm: rgb(LOOK.horizonWarm.value), fogAmbient: rgb(LOOK.fogAmbient.value),
        fogSun: LOOK.fogSun.value, fogSigma: LOOK.fogSigma.value,
      }, seen);
      if (look.sun) {
        m.key.color.setRGB(...look.sun.color);
        m.key.intensity = look.sun.strength;
        LOOK.fogLight.value.setRGB(...look.sun.color);
      }
      LOOK.exposure.value = look.exposure;
      LOOK.horizonAway.value.setRGB(...look.horizonAway);
      LOOK.horizonWarm.value.setRGB(...look.horizonWarm);
      LOOK.horizonCore.value = 0;
      LOOK.fogAmbient.value.setRGB(...look.fogAmbient);
      LOOK.fogSun.value = look.fogSun;
      LOOK.fogSigma.value = look.fogSigma;
      LOOK.bloom.value = look.bloom;
      LOOK.vignette.value = VIGNETTE;
      LOOK.neutral.value = 1;
      level = Math.max(luminance(skyMean({ from, to, mix, lift: look.lift, night: look.night, under: look.under })), 1e-6);
      nodes.set(look, level);
      const showing = sky.finished + sky.hurried, changed = showing !== shown;
      shown = showing;
      return changed;
    },
    jump: () => sky.jump(),
    setSize: (next) => sky.setSize(next),
    get sky() {
      if (!look || !now) return null;
      const { from, to } = now, { mix } = sky;
      return { from, to, mix, lift: look.lift, night: look.night, under: look.under, shade: lerp(from.shade, to.shade, mix) };
    },
    get level() { return level; },
    get metering() { return look && { expected: look.expected, least: look.least }; },
    setMetered(factor) { seen = factor; },
    status() {
      const round = (v: number): number => Number(v.toPrecision(3));
      return { skies: sky.finished, fade: round(sky.mix), exposure: round(LOOK.exposure.value), metered: round(seen), lift: round(look?.lift ?? 1), night: round(look?.night ?? 0), shade: round(sky.to.reading?.shade ?? 1) };
    },
    dispose() {
      nodes.dispose();
      sky.dispose();
    },
  };
}
