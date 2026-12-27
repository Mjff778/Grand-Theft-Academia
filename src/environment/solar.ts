import type { LocalDateTime } from './world-clock.ts';

/** Centre of the play area (design doc 5.16.3). Longitude is negative west of Greenwich. */
export const TORONTO = { lat: 43.6629, lon: -79.3957 } as const;

const DEG = Math.PI / 180;
const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

/** Day of the month of the nth Sunday (n = 1 is the first) of a month. */
function nthSunday(year: number, month: number, n: number): number {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday
  return 1 + ((7 - firstWeekday) % 7) + (n - 1) * 7;
}

/**
 * Local time to a UTC epoch in ms (Eastern time with North American DST rules).
 * DST (UTC-4) runs from 02:00 on the second Sunday of March to 02:00 on the first Sunday of November.
 * Both switches happen at wall time 02:00. The skipped hour 02:00-03:00 in March maps as EDT (UTC-4)
 * and the repeated hour 01:00-02:00 in November maps as EDT too. A wall-clock reading cannot be
 * continuous in UTC across those two moments: UTC jumps back 1 h at March 02:00 and forward 1 h at
 * November 02:00 (both in the middle of the night).
 */
export function torontoToUtc(t: LocalDateTime): number {
  // The local wall-clock reading as if it were UTC, used to compare against the transition readings.
  const wall = Date.UTC(t.year, t.month - 1, t.day) + t.minute * MS_PER_MINUTE;
  const dstStart = Date.UTC(t.year, 2, nthSunday(t.year, 3, 2)) + 2 * 60 * MS_PER_MINUTE;
  const dstEnd = Date.UTC(t.year, 10, nthSunday(t.year, 11, 1)) + 2 * 60 * MS_PER_MINUTE;
  const offsetHours = wall >= dstStart && wall < dstEnd ? -4 : -5;
  return wall - offsetHours * 60 * MS_PER_MINUTE;
}

/** Degrees; azimuth is clockwise from north (north 0, east 90, south 180, west 270). */
export interface SkyPosition {
  altitude: number;
  azimuth: number;
}

function mod(x: number, m: number): number {
  return ((x % m) + m) % m;
}

/** Geometric altitude and azimuth in degrees from declination, hour angle (radians) and latitude. */
function horizontal(decl: number, hourAngle: number, latDeg: number): SkyPosition {
  const phi = latDeg * DEG;
  const sinAlt = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(hourAngle);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / DEG;
  // atan2 gives the azimuth measured from south, westward positive; shift to clockwise from north.
  const fromSouth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));
  return { altitude, azimuth: mod(fromSouth / DEG + 180, 360) };
}

/**
 * NOAA solar position (Meeus-based). The altitude is geometric, with no refraction, so the sun's
 * centre sits at about -0.833 degrees at sunrise and sunset once refraction and the solar radius
 * are accounted for. lon is positive east.
 */
export function sunPosition(utcMs: number, lat: number = TORONTO.lat, lon: number = TORONTO.lon): SkyPosition {
  const jd = utcMs / MS_PER_DAY + 2440587.5;
  const T = (jd - 2451545) / 36525;

  const L0 = mod(280.46646 + T * (36000.76983 + 0.0003032 * T), 360);
  const M = mod(357.52911 + T * (35999.05029 - 0.0001537 * T), 360);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * DEG;
  const C =
    Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * Mr) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = (trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG)) * DEG;
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = (eps0 + 0.00256 * Math.cos(omega * DEG)) * DEG;
  const decl = Math.asin(Math.sin(eps) * Math.sin(lambda));

  // Equation of time in minutes.
  const y = Math.tan(eps / 2) ** 2;
  const L0r = L0 * DEG;
  const eqTime =
    4 *
    (y * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * y * y * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr)) /
    DEG;

  const utcMinutes = mod(utcMs, MS_PER_DAY) / MS_PER_MINUTE;
  const trueSolarMinutes = mod(utcMinutes + eqTime + 4 * lon, 1440);
  const hourAngle = (trueSolarMinutes / 4 - 180) * DEG;
  return horizontal(decl, hourAngle, lat);
}

/**
 * Low-precision lunar position and phase (the SunCalc formulas, about 0.5 degrees). The altitude has
 * no parallax correction (up to about 1 degree) and no refraction. illumination is the lit fraction
 * of the disc, 0 at new moon and 1 at full moon.
 */
export function moonPosition(
  utcMs: number,
  lat: number = TORONTO.lat,
  lon: number = TORONTO.lon,
): SkyPosition & { illumination: number } {
  const d = utcMs / MS_PER_DAY - 10957.5; // days since J2000
  const obliquity = 23.4397 * DEG;

  // Moon: ecliptic longitude, latitude and distance in km.
  const Lm = (218.316 + 13.176396 * d) * DEG;
  const Mm = (134.963 + 13.064993 * d) * DEG;
  const Fm = (93.272 + 13.22935 * d) * DEG;
  const lonEcl = Lm + 6.289 * DEG * Math.sin(Mm);
  const latEcl = 5.128 * DEG * Math.sin(Fm);
  const dist = 385001 - 20905 * Math.cos(Mm);

  const ra = Math.atan2(
    Math.sin(lonEcl) * Math.cos(obliquity) - Math.tan(latEcl) * Math.sin(obliquity),
    Math.cos(lonEcl),
  );
  const decl = Math.asin(
    Math.sin(latEcl) * Math.cos(obliquity) + Math.cos(latEcl) * Math.sin(obliquity) * Math.sin(lonEcl),
  );

  const siderealTime = (280.16 + 360.9856235 * d) * DEG + lon * DEG;
  const pos = horizontal(decl, siderealTime - ra, lat);

  // Sun for the phase: mean anomaly, ecliptic longitude, right ascension and declination.
  const Ms = (357.5291 + 0.98560028 * d) * DEG;
  const Cs = (1.9148 * Math.sin(Ms) + 0.02 * Math.sin(2 * Ms) + 0.0003 * Math.sin(3 * Ms)) * DEG;
  const sunLon = Ms + Cs + 102.9372 * DEG + Math.PI;
  const sunRa = Math.atan2(Math.sin(sunLon) * Math.cos(obliquity), Math.cos(sunLon));
  const sunDecl = Math.asin(Math.sin(obliquity) * Math.sin(sunLon));
  const sunDist = 149598000;

  // Geocentric elongation, then the phase angle (sun-moon-earth); lit fraction = (1 + cos(phase angle)) / 2.
  const elongation = Math.acos(
    Math.max(-1, Math.min(1, Math.sin(sunDecl) * Math.sin(decl) + Math.cos(sunDecl) * Math.cos(decl) * Math.cos(sunRa - ra))),
  );
  const phaseAngle = Math.atan2(sunDist * Math.sin(elongation), dist - sunDist * Math.cos(elongation));
  const illumination = Math.max(0, Math.min(1, (1 + Math.cos(phaseAngle)) / 2));

  return { ...pos, illumination };
}

/** Unit vector toward a sky position in world axes (x east, y up, z south). */
export function skyDirection(p: SkyPosition): { x: number; y: number; z: number } {
  const alt = p.altitude * DEG;
  const az = p.azimuth * DEG;
  const horiz = Math.cos(alt);
  return { x: horiz * Math.sin(az), y: Math.sin(alt), z: -horiz * Math.cos(az) };
}
