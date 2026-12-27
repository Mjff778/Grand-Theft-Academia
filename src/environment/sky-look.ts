/**
 * What the live sky gives the scene, in numbers (design doc 5.16.3, 5.16.5): the sun's colour from the air it came
 * through, the haze's colours from the sky round the horizon, the exposure from the light that falls on level ground.
 * By night, from the moment the sun is well down, everything is handed back to the tuned moment (day-cycle.ts), which
 * the lamps are painted for. Pure: no three, no GPU.
 */
import type { RGB, Vec3Like } from './day-cycle.ts';
import { AIR_TAKES, METER } from './sky-shaders.ts';
import { lerp, smooth } from './sky-weather.ts';

/** Sunlight above the air: white at noon in October once through it (the camera's daylight balance), on the game's scale. */
export const SUN_ABOVE: RGB = [18.46, 18.74, 22.24];
/** The colour of the campus from the air: lawns, trees, roofs, roads. */
export const GROUND: RGB = [0.14, 0.15, 0.10];

/** The city's night: the haze near the horizon, the dark overhead, and what the city's light puts on the clouds. */
export const NIGHT_SKY = { horizon: [0.055, 0.047, 0.055], zenith: [0.006, 0.011, 0.028], cloud: [0.05, 0.043, 0.044] } as const;

/** Radius of the ground and of the top of the air, and the height the air is looked through from, km. */
const RG = 6360, RT = 6460, EYE_KM = 0.12;
const MIE_EXT = 4.44e-3;
/** Half the sun's width, radians. */
const SUN_RADIUS = 0.0047;

/** The share of sunlight that reaches the ground from a sun this high, per colour (the same air as the shaders'). */
export function sunThrough(sinAltitude: number, haze: number): RGB {
  const r = RG + EYE_KM, mu = sinAltitude;
  // The sun is half a degree wide: it sinks behind the horizon, it does not switch off.
  const up = smooth(mu + Math.sqrt(2 * RG * EYE_KM) / r, -SUN_RADIUS, SUN_RADIUS);
  const far = -r * mu + Math.sqrt(r * r * mu * mu + (RT - r) * (RT + r));
  const depth: [number, number, number] = [0, 0, 0];
  let t0 = 0;
  for (let i = 1; i <= 120; i++) {
    const t = far * (i / 120) ** 2, m = (t0 + t) / 2;
    const h = Math.max(0, Math.sqrt(r * r + m * m + 2 * r * m * mu) - RG);
    const rayleigh = Math.exp(-h / 8), mie = Math.exp(-h / 1.2) * haze, ozone = Math.max(0, 1 - Math.abs(h - 25) / 15);
    for (let k = 0; k < 3; k++) depth[k]! += (AIR_TAKES.rayleigh[k]! * rayleigh + MIE_EXT * mie + AIR_TAKES.ozone[k]! * ozone) * (t - t0);
    t0 = t;
  }
  return [Math.exp(-depth[0]) * up, Math.exp(-depth[1]) * up, Math.exp(-depth[2]) * up];
}

/** The sky all round as read back from the GPU. */
export interface SkyReading {
  /** Mean radiance over the upper half, and the light it puts on level ground. */
  mean: RGB; irradiance: RGB;
  /** Mean light (rgba) of every sector (from -180 degrees, x = cos, z = sin) and band, bottom band first. */
  cells: Float32Array;
  /** Share of the sun (or moon) that reaches the camera's place through the clouds. */
  shade: number;
}

/** The sky's mean and the light it puts on level ground, from the cells the shader METER_SKY fills. */
export function readSky(cells: Float32Array): SkyReading {
  const { sectors, bands } = METER;
  const mean: [number, number, number] = [0, 0, 0], irradiance: [number, number, number] = [0, 0, 0];
  for (let b = 0; b < bands; b++) {
    // The band's edges, in the sine of the elevation.
    const low = (b / bands) ** 2, high = ((b + 1) / bands) ** 2;
    for (let s = 0; s < sectors; s++) {
      for (let k = 0; k < 3; k++) {
        const v = cells[(b * sectors + s) * 4 + k]!;
        mean[k]! += (v * (high - low)) / sectors;
        irradiance[k]! += (v * Math.PI * (high * high - low * low)) / sectors;
      }
    }
  }
  return { mean, irradiance, cells, shade: cells[bands * sectors * 4]! };
}

/**
 * The light a settled sky puts on level ground (luminance), by the sun's altitude in degrees: read back from the GPU
 * over the 13th of October, the mean of morning and evening, which are within a quarter of each other. Between two the
 * logarithm is interpolated; beyond the ends it stays what it is there, at night the light of moonlit clouds.
 */
const SKY_LIGHT: readonly (readonly [altitude: number, light: number])[] = [
  [-9, 0.00017], [-8, 0.00024], [-7, 0.00036], [-6, 0.0008], [-5, 0.0029], [-4, 0.0083], [-3, 0.0178], [-2, 0.036], [-1, 0.077], [0, 0.146],
  [1, 0.25], [2, 0.37], [4, 0.63], [6, 0.87], [8, 1.08], [12, 1.42], [16, 1.66], [24, 2.08], [32, 2.48], [38, 2.7],
];
export function skyLight(altitude: number): number {
  const above = SKY_LIGHT.findIndex(([a]) => a >= altitude);
  if (above === 0) return SKY_LIGHT[0]![1];
  if (above < 0) return SKY_LIGHT[SKY_LIGHT.length - 1]![1];
  const [a0, v0] = SKY_LIGHT[above - 1]!, [a1, v1] = SKY_LIGHT[above]!;
  return v0 * (v1 / v0) ** ((altitude - a0) / (a1 - a0));
}

/**
 * A reading taken with the sun at `then` degrees, brought to the light of a sun at `now`. A panorama and its reading
 * are up to two rounds old (live-sky.ts): seconds at a high frame rate, but a minute at a low one, or hours when the
 * clock is set by hand, while the clear sky and the sun are those of this frame. At dawn the light doubles with every
 * degree, and what is worked out from an old reading (`lift` above all) would be the night's.
 */
export function asOf(reading: SkyReading, then: number, now: number): SkyReading {
  const grown = skyLight(now) / skyLight(then);
  if (grown === 1) return reading;
  const { sectors, bands } = METER, cells = reading.cells.slice();
  for (let i = 0; i < sectors * bands * 4; i++) if (i % 4 < 3) cells[i]! *= grown;
  return { mean: each((k) => reading.mean[k] * grown), irradiance: each((k) => reading.irradiance[k] * grown), cells, shade: reading.shade };
}

/** What the tuned moment says, for the night. */
export interface TunedLook { exposure: number; horizonAway: RGB; horizonWarm: RGB; fogAmbient: RGB; fogSun: number; fogSigma: number }

/** The look of the moment as the sky gives it. Light is already lifted (`lift`); names as in look-uniforms.ts. */
export interface SkyLook {
  /** The key light: its colour, the strongest channel 1, and its strength. Null once the moon has it: that light is the tuned moment's. */
  sun: { color: RGB; strength: number } | null;
  /** The sun's light as the disc in the sky shows it. */
  disc: RGB;
  exposure: number;
  /** How much the sky and the sun are brightened in twilight, where the exposure stops, so that they and the lamps fit one picture. */
  lift: number;
  /** 0 by day, 1 when everything is the tuned night's; 0 by day to 1 at dusk, when the land beyond the model is as dark as the haze before it. */
  night: number; dusk: number;
  horizonAway: RGB; horizonWarm: RGB; fogAmbient: RGB; fogSun: number; fogSigma: number;
  /** The ground's colour below the horizon. */
  under: RGB;
  bloom: number;
  /** For the camera's light meter: what a mid-grey world would send to the eye, and the least it may close the exposure to. */
  expected: number; least: number;
}

/** Metered light to exposure: four daytime pictures all looked right within a tenth of this. */
const METER_CONSTANT = 1.4;
/** The night's exposure: the lamps are painted for it, so nothing is exposed longer. */
const LONGEST_EXPOSURE = 1.6;
/**
 * The twilight sky is lifted until level ground has at least this much light, about what it has ten minutes after
 * sunset: left to dim as it does, the campus would get darker than the tuned night and then lighter again.
 */
const TWILIGHT_LEVEL = 0.16;
/** The night sky is lifted by this, whatever is read from it (the moonlit clouds are in that reading); it takes over between these heights of the sun, degrees. */
export const MOST_LIFT = 200;
const LIFT_FIXED = { from: -7, to: -9 };
/** The moon's light on the clouds as a share of the sun's; it comes little by little once the sun has left them. */
const MOON_ON_CLOUDS = { share: 0.00018, from: -6, to: -9 };
export const moonOnClouds = (altitude: number): number => MOON_ON_CLOUDS.share * smooth(altitude, MOON_ON_CLOUDS.from, MOON_ON_CLOUDS.to);
/** The sun's height, degrees, from which and at which the tuned night has taken over, and below which the moon is the key light. */
const NIGHT = { from: -5, to: -10 }, MOON_BELOW = -5.9;
/** The live haze is thinner than the tuned days': its sky already shows the air. */
const HAZE_SHARE = 0.6;
/** A neutral film needs less bloom; the night keeps its own. */
const BLOOM = { day: 0.14, night: 0.42 };

export const luminance = (c: RGB): number => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const each = (f: (k: 0 | 1 | 2) => number): RGB => [f(0), f(1), f(2)];
const lerp3 = (a: RGB, b: RGB, t: number): RGB => each((k) => lerp(a[k], b[k], t));

/** Mean light a little above the horizon, toward the sun and away from it. */
function horizonBands(cells: Float32Array, sun: Vec3Like): { warm: RGB; away: RGB } {
  const { sectors } = METER, warm: [number, number, number] = [0, 0, 0], away: [number, number, number] = [0, 0, 0];
  const flat = Math.hypot(sun.x, sun.z) || 1;
  let nw = 0, na = 0;
  for (let s = 0; s < sectors; s++) {
    const az = ((s + 0.5) / sectors) * Math.PI * 2 - Math.PI;
    const toward = (Math.cos(az) * sun.x + Math.sin(az) * sun.z) / flat;
    const w = Math.max(0, toward - 0.8) * 5, a = Math.max(0, Math.min(1, 0.7 - toward));
    for (const band of [1, 2]) {
      const at = (band * sectors + s) * 4;
      for (let k = 0; k < 3; k++) { warm[k]! += cells[at + k]! * w; away[k]! += cells[at + k]! * a; }
      nw += w;
      na += a;
    }
  }
  return { warm: each((k) => warm[k] / Math.max(nw, 1e-4)), away: each((k) => away[k] / Math.max(na, 1e-4)) };
}

/**
 * The look under the sky that fades from one reading to the next, with the sun here and this much haze. `seen` is what
 * the camera's light meter multiplies the exposure by (src/render/picture-meter.ts).
 */
export function skyLook(skies: { from: SkyReading; to: SkyReading; mix: number }, sun: { dir: Vec3Like; altitude: number }, haze: number, tuned: TunedLook, seen = 1): SkyLook {
  const { from, to, mix } = skies, { altitude } = sun;
  const night = smooth(altitude, NIGHT.from, NIGHT.to);
  const through = sunThrough(sun.dir.y, haze);
  const sunlight = each((k) => SUN_ABOVE[k] * through[k]), strongest = Math.max(...sunlight, 1e-6);
  const mean = lerp3(from.mean, to.mean, mix), irradiance = lerp3(from.irradiance, to.irradiance, mix), shade = lerp(from.shade, to.shade, mix);
  const a = horizonBands(from.cells, sun.dir), b = horizonBands(to.cells, sun.dir);
  const away = lerp3(a.away, b.away, mix);
  // Once the sun is well down only a thin strip still glows; the haze in front of the town no longer does.
  const warm = lerp3(lerp3(a.warm, b.warm, mix), away, 0.85 * smooth(altitude, -1.5, -5));

  // The meter reads the light that falls on level ground; under a passing cloud it opens up a little, not all the way.
  const falling = each((k) => irradiance[k] + sunlight[k] * Math.max(sun.dir.y, 0) * (0.35 + 0.65 * shade));
  const level = Math.max(luminance(falling), 1e-6), wanted = METER_CONSTANT / Math.sqrt(level);
  const asRead = Math.min(MOST_LIFT, Math.max(1, wanted / LONGEST_EXPOSURE, TWILIGHT_LEVEL / level));
  const lift = Math.exp(lerp(Math.log(asRead), Math.log(MOST_LIFT), smooth(altitude, LIFT_FIXED.from, LIFT_FIXED.to)));
  const bySun = altitude > MOON_BELOW;
  return {
    sun: bySun ? { color: each((k) => sunlight[k] / strongest), strength: strongest * lift } : null,
    disc: each((k) => sunlight[k] * lift),
    exposure: lerp(Math.min(wanted, LONGEST_EXPOSURE) * seen, tuned.exposure, night),
    lift,
    night,
    dusk: smooth(altitude, 4, -1),
    horizonAway: lerp3(each((k) => away[k] * lift), tuned.horizonAway, night),
    horizonWarm: lerp3(each((k) => warm[k] * lift), tuned.horizonWarm, night),
    fogAmbient: lerp3(each((k) => (0.55 * away[k] + 0.25 * mean[k]) * lift), tuned.fogAmbient, night),
    fogSun: tuned.fogSun * (bySun ? Math.min(1, strongest / 3) * (0.25 + 0.75 * shade) : 1),
    fogSigma: tuned.fogSigma * lerp(HAZE_SHARE, 1, night),
    under: lerp3(each((k) => (GROUND[k] * falling[k] * lift) / Math.PI), each((k) => tuned.horizonAway[k] * 0.5), night),
    bloom: lerp(BLOOM.day, BLOOM.night, night),
    expected: (0.18 * luminance(falling) * lift) / Math.PI,
    least: lerp(0.36, 0.8, smooth(altitude, 4, -3)),
  };
}
