/**
 * The clouds and the haze of the live sky by the hour (design doc 5.16.3), until the weather system takes them over
 * (step 20). Pure: no three, no GPU. Heights are in km.
 */

export interface SkyWeather {
  /** Cumulus: base and top, how much of the sky they take (about -0.4 none .. 1 overcast), extinction per km. */
  base: number; top: number; cover: number; density: number;
  /** The thin high layer: its height, how much of it there is (0 .. 1), its optical depth. */
  highAt: number; highCover: number; highDepth: number;
  /** Haze in the air (1 a clear day). */
  haze: number;
  /** Wind at the cumulus, m/s, toward x and z. The high layer moves faster by its height, so both turn alike overhead. */
  wind: readonly [number, number];
  /** 0 .. 1: how far a lane is kept open for the sun to reach the camera's place. */
  lane: number;
}

/** A clear afternoon after rain: white cumulus and a little high cloud. */
const DAY = { base: 1.4, top: 2.7, cover: 0.44, density: 80, highAt: 6, highCover: 0.24, highDepth: 0.8, haze: 1.3, wind: [8, 3] as const };
/** Toward evening the cumulus thin out and the high layer, which burns at sunset, draws in: from a sun this high to one this high, degrees. */
const EVENING = { cover: 0.42, highCover: 0.56, from: 24, to: 8 };
/** A low sun shines through the whole cumulus layer lengthwise and would hardly ever reach the street: the lane, by the sun's height in degrees. */
const LANE = { high: 0.3, low: 1, from: 16, to: 9 };

export const lerp = (a: number, b: number, t: number): number => a * (1 - t) + b * t;
/** 0 at `a` and before it, 1 at `b` and past it, smooth between; `a` may be the larger. */
export const smooth = (x: number, a: number, b: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The sky's weather with the sun at `altitude` degrees, before or after noon. */
export function skyWeather(altitude: number, afternoon: boolean): SkyWeather {
  const evening = afternoon ? smooth(altitude, EVENING.from, EVENING.to) : 0;
  return {
    ...DAY,
    cover: lerp(DAY.cover, EVENING.cover, evening),
    highCover: lerp(DAY.highCover, EVENING.highCover, evening),
    lane: lerp(LANE.high, LANE.low, smooth(altitude, LANE.from, LANE.to)),
  };
}
