/**
 * The day as a handful of hand-tuned moments with everything in between interpolated (design doc 5.16.3).
 * A moment sits at a sun altitude in the morning or the afternoon, or at the sun's highest or lowest point, so the
 * moments keep their meaning on any date; the sun itself follows solar.ts.
 * Pure data and maths: no three.js, so tools and tests can import it. Colours are scene-linear RGB.
 */
import { skyDirection, sunPosition, torontoToUtc, TORONTO, type SkyPosition } from './solar.ts';
import type { LocalDateTime } from './world-clock.ts';

const DEG = Math.PI / 180;
const MINUTES_PER_DAY = 1440;

export type RGB = readonly [number, number, number];
export type Vec3Like = { x: number; y: number; z: number };

/** Everything that changes over the day. */
export interface Moment {
  /** The key light (the sun by day, the moon at night): colour and strength. */
  light: RGB; lightIntensity: number;
  /** Strength of the sky's light on the scene (the environment map is the sky itself). */
  env: number;
  /** The sun's colour in the sky (its glow, the burning cloud edges) and how strong its glow, horizon core and disc are. */
  skySun: RGB; sunGlow: number; horizonCore: number; sunDisc: number;
  zenith: RGB; horizonWarm: RGB; horizonAway: RGB;
  /** Cloud seen from below: thin parts, thick parts, how much a low sun rakes the base, how much the edges burn. */
  cloudThin: RGB; cloudThick: RGB; cloudRake: number; cloudEdge: number;
  /** Air: extinction per metre at the ground, the key light's colour and share in it, the sky's share. */
  fogSigma: number; fogLight: RGB; fogSun: number; fogAmbient: RGB;
  exposure: number; saturation: number;
  windowsLit: number; windowGlow: number; lamps: number; stars: number; moon: number;
  /** Weather that follows the hour until the weather system takes it over (step 20): ground wetness, cloud cover. */
  wet: number; cloud: number;
}

/** The moment the user approved first (2026-12-10): after rain, the sun 7.5 degrees up in the afternoon. */
export const DUSK: Moment = {
  light: [1.0, 0.56, 0.27], lightIntensity: 9, env: 1.7,
  skySun: [1.0, 0.6, 0.3], sunGlow: 1, horizonCore: 1, sunDisc: 120,
  zenith: [0.07, 0.14, 0.3], horizonWarm: [1.0, 0.52, 0.2], horizonAway: [0.16, 0.24, 0.36],
  cloudThin: [0.15, 0.2, 0.28], cloudThick: [0.026, 0.037, 0.058], cloudRake: 1, cloudEdge: 1,
  fogSigma: 0.0022, fogLight: [1.0, 0.6, 0.3], fogSun: 1.3, fogAmbient: [0.1, 0.13, 0.18],
  exposure: 0.58, saturation: 1.06,
  windowsLit: 0.34, windowGlow: 1.5, lamps: 1, stars: 0, moon: 0,
  wet: 1, cloud: 0.54,
};

const NIGHT: Moment = {
  light: [0.55, 0.68, 1.0], lightIntensity: 0.55, env: 1.6,
  skySun: [0, 0, 0], sunGlow: 0, horizonCore: 0, sunDisc: 0,
  // A city night: the sky is never black, the haze near the horizon glows with the city's own light.
  zenith: [0.006, 0.011, 0.028], horizonWarm: [0.06, 0.05, 0.055], horizonAway: [0.055, 0.047, 0.055],
  cloudThin: [0.022, 0.028, 0.048], cloudThick: [0.05, 0.043, 0.044], cloudRake: 0, cloudEdge: 0,
  fogSigma: 0.0019, fogLight: [0.5, 0.62, 1.0], fogSun: 0.1, fogAmbient: [0.016, 0.017, 0.024],
  exposure: 1.6, saturation: 1.0,
  windowsLit: 0.3, windowGlow: 1.9, lamps: 0.42, stars: 1, moon: 1,
  wet: 0.9, cloud: 0.5,
};

const BLUE_HOUR: Moment = {
  light: [0.55, 0.68, 1.0], lightIntensity: 0, env: 1.6,
  skySun: [0.9, 0.42, 0.22], sunGlow: 0.22, horizonCore: 0.5, sunDisc: 0,
  zenith: [0.022, 0.05, 0.15], horizonWarm: [0.4, 0.22, 0.17], horizonAway: [0.05, 0.09, 0.2],
  cloudThin: [0.05, 0.075, 0.15], cloudThick: [0.012, 0.018, 0.036], cloudRake: 0.3, cloudEdge: 0,
  fogSigma: 0.0022, fogLight: [0.9, 0.42, 0.22], fogSun: 0, fogAmbient: [0.028, 0.042, 0.085],
  exposure: 1.3, saturation: 1.04,
  windowsLit: 0.5, windowGlow: 1.8, lamps: 0.55, stars: 0.25, moon: 0,
  wet: 1, cloud: 0.54,
};

const SUNSET: Moment = {
  light: [1.0, 0.4, 0.15], lightIntensity: 3.5, env: 1.8,
  skySun: [1.0, 0.48, 0.2], sunGlow: 1, horizonCore: 1.2, sunDisc: 90,
  zenith: [0.05, 0.1, 0.26], horizonWarm: [1.0, 0.42, 0.14], horizonAway: [0.12, 0.18, 0.32],
  cloudThin: [0.1, 0.14, 0.22], cloudThick: [0.02, 0.028, 0.048], cloudRake: 1.2, cloudEdge: 1,
  fogSigma: 0.0024, fogLight: [1.0, 0.48, 0.2], fogSun: 1.1, fogAmbient: [0.07, 0.09, 0.14],
  exposure: 0.8, saturation: 1.06,
  windowsLit: 0.45, windowGlow: 1.7, lamps: 0.85, stars: 0, moon: 0,
  wet: 1, cloud: 0.54,
};

const GOLDEN: Moment = {
  light: [1.0, 0.74, 0.46], lightIntensity: 8.5, env: 1.3,
  skySun: [1.0, 0.76, 0.46], sunGlow: 0.7, horizonCore: 0.5, sunDisc: 120,
  zenith: [0.1, 0.2, 0.46], horizonWarm: [1.0, 0.72, 0.4], horizonAway: [0.3, 0.4, 0.6],
  cloudThin: [0.9, 0.86, 0.82], cloudThick: [0.2, 0.22, 0.28], cloudRake: 0.55, cloudEdge: 1,
  fogSigma: 0.0016, fogLight: [1.0, 0.76, 0.46], fogSun: 0.6, fogAmbient: [0.2, 0.25, 0.34],
  exposure: 0.4, saturation: 1.07,
  windowsLit: 0.14, windowGlow: 1.0, lamps: 0, stars: 0, moon: 0,
  wet: 0.7, cloud: 0.46,
};

const AFTERNOON: Moment = {
  light: [1.0, 0.92, 0.8], lightIntensity: 13, env: 0.8,
  skySun: [1.0, 0.94, 0.82], sunGlow: 0.6, horizonCore: 0, sunDisc: 400,
  zenith: [0.14, 0.29, 0.68], horizonWarm: [0.95, 0.97, 1.02], horizonAway: [0.6, 0.76, 1.02],
  cloudThin: [2.0, 2.02, 2.05], cloudThick: [0.7, 0.74, 0.82], cloudRake: 0, cloudEdge: 0.6,
  fogSigma: 0.001, fogLight: [1.0, 0.94, 0.82], fogSun: 1.8, fogAmbient: [0.42, 0.54, 0.76],
  exposure: 0.47, saturation: 1.08,
  windowsLit: 0.05, windowGlow: 0.6, lamps: 0, stars: 0, moon: 0,
  wet: 0.45, cloud: 0.4,
};

const NOON: Moment = {
  light: [1.0, 0.97, 0.91], lightIntensity: 14, env: 0.8,
  skySun: [1.0, 0.97, 0.9], sunGlow: 0.5, horizonCore: 0, sunDisc: 500,
  zenith: [0.16, 0.34, 0.85], horizonWarm: [0.9, 0.98, 1.08], horizonAway: [0.64, 0.8, 1.06],
  cloudThin: [2.3, 2.35, 2.4], cloudThick: [0.85, 0.9, 1.0], cloudRake: 0, cloudEdge: 0.5,
  fogSigma: 0.0008, fogLight: [1.0, 0.97, 0.9], fogSun: 1.8, fogAmbient: [0.46, 0.59, 0.82],
  exposure: 0.48, saturation: 1.08,
  windowsLit: 0.04, windowGlow: 0.5, lamps: 0, stars: 0, moon: 0,
  wet: 0.35, cloud: 0.36,
};

/** The morning's moments: the evening's with cooler, pinker light and more mist. */
const MORNING: Moment = { ...AFTERNOON, light: [1.0, 0.9, 0.78], fogSigma: 0.0013, windowsLit: 0.08, wet: 0.5, cloud: 0.38 };
const MORNING_GOLD: Moment = {
  ...GOLDEN, light: [1.0, 0.72, 0.5], lightIntensity: 9.5, skySun: [1.0, 0.74, 0.52], horizonWarm: [1.0, 0.7, 0.5],
  fogSigma: 0.0026, fogLight: [1.0, 0.76, 0.56], fogSun: 1.5, fogAmbient: [0.2, 0.24, 0.32], exposure: 0.5, windowsLit: 0.2, lamps: 0, wet: 0.8, cloud: 0.42,
  zenith: [0.14, 0.26, 0.55], horizonAway: [0.42, 0.48, 0.66], cloudThin: [1.3, 1.12, 1.02], cloudThick: [0.4, 0.38, 0.42],
};
const SUNRISE: Moment = {
  ...SUNSET, light: [1.0, 0.46, 0.26], skySun: [1.0, 0.5, 0.32], horizonWarm: [1.0, 0.46, 0.28], cloudThin: [0.42, 0.3, 0.34],
  fogSigma: 0.003, fogLight: [1.0, 0.52, 0.34], windowsLit: 0.22, lamps: 0.85, wet: 0.9, cloud: 0.48,
  zenith: [0.08, 0.13, 0.3], horizonAway: [0.3, 0.26, 0.4], cloudThick: [0.12, 0.1, 0.13],
};
const DAWN: Moment = {
  ...BLUE_HOUR, skySun: [0.9, 0.44, 0.34], horizonWarm: [0.38, 0.22, 0.24], fogSigma: 0.003, windowsLit: 0.14, stars: 0.3, wet: 0.9, cloud: 0.5,
};

/** Where a moment sits: at a sun altitude (degrees) in the morning or the afternoon, or where the sun is highest or lowest. */
export type MomentAt = { altitude: number; pm: boolean } | 'noon' | 'midnight';

/** The thirteen moments, in the order of the day from the sun's lowest point. */
export const MOMENTS: readonly { at: MomentAt; name: string; look: Moment }[] = [
  { at: 'midnight', name: 'Night', look: { ...NIGHT, windowsLit: 0.16 } },
  { at: { altitude: -14, pm: false }, name: 'Night', look: { ...NIGHT, windowsLit: 0.1 } },
  { at: { altitude: -6, pm: false }, name: 'Dawn', look: DAWN },
  { at: { altitude: 0.5, pm: false }, name: 'Sunrise', look: SUNRISE },
  { at: { altitude: 8, pm: false }, name: 'Early morning', look: MORNING_GOLD },
  { at: { altitude: 24, pm: false }, name: 'Morning', look: MORNING },
  { at: 'noon', name: 'Noon', look: NOON },
  { at: { altitude: 27, pm: true }, name: 'Afternoon', look: AFTERNOON },
  { at: { altitude: 15, pm: true }, name: 'Golden hour', look: GOLDEN },
  { at: { altitude: 7.5, pm: true }, name: 'Dusk', look: DUSK },
  { at: { altitude: 0.5, pm: true }, name: 'Sunset', look: SUNSET },
  { at: { altitude: -6, pm: true }, name: 'Blue hour', look: BLUE_HOUR },
  { at: { altitude: -14, pm: true }, name: 'Night', look: { ...NIGHT, windowsLit: 0.42 } },
];

export interface TimelineKey {
  /** Minute of the local day, 0 to 1440. */
  minute: number;
  name: string;
  look: Moment;
}

type CalendarDate = Pick<LocalDateTime, 'year' | 'month' | 'day'>;

const wrapMinute = (minute: number): number => ((minute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

/** A moment whose altitude the sun comes within this of without clearly passing it is left out for the day. */
const ALTITUDE_MARGIN = 0.5;

/**
 * The moments of this date as minutes of the local day, ascending. A moment whose altitude the sun does not reach
 * that day (a high afternoon sun in December) is left out.
 */
export function timelineFor(date: CalendarDate): TimelineKey[] {
  const altitudeAt = (minute: number): number => sunPosition(torontoToUtc({ ...date, minute })).altitude;
  // The sun's highest point: the altitude rises to it and falls from it, so a ternary search between 10:00 and 15:00.
  let lo = 10 * 60, hi = 15 * 60;
  for (let i = 0; i < 40; i++) {
    const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3;
    if (altitudeAt(a) < altitudeAt(b)) lo = a;
    else hi = b;
  }
  const noon = (lo + hi) / 2;
  const highest = altitudeAt(noon), lowest = altitudeAt(noon - MINUTES_PER_DAY / 2);
  /** The minute at which the sun passes `altitude`, on the way up (before noon) or down (after it). */
  const crossing = (altitude: number, pm: boolean): number => {
    let rising = pm ? noon + MINUTES_PER_DAY / 2 : noon - MINUTES_PER_DAY / 2;
    let high = noon;
    // `rising` is the end where the sun is below the altitude, `high` the end where it is above.
    for (let i = 0; i < 40; i++) {
      const mid = (rising + high) / 2;
      if (altitudeAt(mid) > altitude) high = mid;
      else rising = mid;
    }
    return (rising + high) / 2;
  };
  const keys: TimelineKey[] = [];
  for (const { at, name, look } of MOMENTS) {
    let minute: number;
    if (at === 'noon') minute = noon;
    else if (at === 'midnight') minute = noon - MINUTES_PER_DAY / 2;
    else if (at.altitude > highest - ALTITUDE_MARGIN || at.altitude < lowest + ALTITUDE_MARGIN) continue;
    else minute = crossing(at.altitude, at.pm);
    keys.push({ minute: wrapMinute(minute), name, look });
  }
  return keys.sort((a, b) => a.minute - b.minute);
}

let cached: { key: string; timeline: TimelineKey[] } | null = null;
function cachedTimeline(date: CalendarDate): TimelineKey[] {
  const key = `${date.year}-${date.month}-${date.day}`;
  if (cached?.key !== key) cached = { key, timeline: timelineFor(date) };
  return cached.timeline;
}

const mixNumber = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Every field of `a` moved the share `t` of the way to `b`'s. */
export function mixMoment(a: Moment, b: Moment, t: number): Moment {
  const out: Record<string, number | RGB> = {};
  for (const key of Object.keys(a) as (keyof Moment)[]) {
    const x = a[key], y = b[key];
    out[key] = typeof x === 'number'
      ? mixNumber(x, y as number, t)
      : [mixNumber(x[0], (y as RGB)[0], t), mixNumber(x[1], (y as RGB)[1], t), mixNumber(x[2], (y as RGB)[2], t)];
  }
  return out as unknown as Moment;
}

/**
 * The moon is a stand-in until the night sky gets the real one: always full, opposite the sun (it rises at sunset)
 * and on a higher path, so every night has the moonlight the night moment was tuned with. The real moon is new and
 * below the horizon on the game's default date.
 */
const MOON_DECLINATION = 14 * DEG;

function standInMoon(sun: SkyPosition): Vec3Like {
  const lat = TORONTO.lat * DEG, alt = sun.altitude * DEG, az = sun.azimuth * DEG;
  const east = Math.cos(alt) * Math.sin(az), north = Math.cos(alt) * Math.cos(az), up = Math.sin(alt);
  // The sun's hour angle (0 at its highest, positive afterwards), from where it stands.
  const sunHour = Math.atan2(-east, up * Math.cos(lat) - north * Math.sin(lat));
  const h = sunHour + Math.PI, dec = MOON_DECLINATION;
  const moonUp = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h);
  const moonEast = -Math.cos(dec) * Math.sin(h);
  const moonNorth = Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(h);
  // World axes: x east, y up, z south.
  return { x: moonEast, y: moonUp, z: -moonNorth };
}

/** The key light is the sun until it stands this low (degrees), then the moon; the moments hold its strength at zero across the change. */
const SUN_LIGHT_UNTIL = -5.9;
/** Within this many degrees of the change the light's direction means less and less (DayLook.lightSure). */
const CHANGEOVER = 4;
/** Neither is allowed to shine from flatter than this (degrees): shadows would run for ever. */
const SUN_FLOOR = 2, MOON_FLOOR = 14;

export interface DayLook {
  /** The nearer moment's name. */
  name: string;
  look: Moment;
  /** The sun's altitude and azimuth, degrees. */
  sun: SkyPosition;
  /** Unit vectors in world axes: toward the sun (may be below the horizon), the moon, and whichever lights the scene. */
  sunDir: Vec3Like; moonDir: Vec3Like; lightDir: Vec3Like;
  /** True while the key light is the sun. */
  bySun: boolean;
  /**
   * 1, but down to 0 where the key light changes from the sun to the moon or back. The light itself has no strength
   * there; what leans on its direction alone (the leaves, turned toward it) fades with this, or it would flip in a frame.
   */
  lightSure: number;
}

/** The look of the day at this local date and time. */
export function dayLook(t: LocalDateTime): DayLook {
  const timeline = cachedTimeline(t);
  const n = timeline.length;
  const minute = wrapMinute(t.minute);
  // The last key at or before this minute; before the day's first key that is the previous night's last.
  let i = n - 1;
  for (let k = 0; k < n; k++) if (timeline[k]!.minute <= minute) i = k;
  const a = timeline[i]!, b = timeline[(i + 1) % n]!;
  const span = wrapMinute(b.minute - a.minute) || MINUTES_PER_DAY;
  const share = wrapMinute(minute - a.minute) / span;
  // Ease in and out of every key, so nothing changes speed abruptly at one.
  const eased = share * share * (3 - 2 * share);
  const look = mixMoment(a.look, b.look, eased);

  const sun = sunPosition(torontoToUtc(t));
  const sunDir = skyDirection(sun);
  const moonDir = standInMoon(sun);
  const bySun = sun.altitude > SUN_LIGHT_UNTIL;
  // No direct sunlight from a sun that has not cleared the horizon, whatever the keys on either side say.
  if (bySun) {
    const up = Math.min(1, Math.max(0, (sun.altitude + 1.5) / 2));
    look.lightIntensity *= up * up * (3 - 2 * up);
  }
  const source = bySun ? sunDir : moonDir;
  const floor = Math.sin((bySun ? SUN_FLOOR : MOON_FLOOR) * DEG);
  let lightDir: Vec3Like = { ...source };
  if (lightDir.y < floor) {
    const flat = Math.hypot(lightDir.x, lightDir.z) || 1;
    const c = Math.sqrt(1 - floor * floor) / flat;
    lightDir = { x: lightDir.x * c, y: floor, z: lightDir.z * c };
  }
  const clear = Math.min(1, Math.abs(sun.altitude - SUN_LIGHT_UNTIL) / CHANGEOVER);
  return { name: share < 0.5 ? a.name : b.name, look, sun, sunDir, moonDir, lightDir, bySun, lightSure: clear * clear * (3 - 2 * clear) };
}
