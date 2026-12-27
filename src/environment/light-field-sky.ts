/**
 * The sky as the probes of the bounce light see it (light-field.ts): this sweep's directions, and the light that comes
 * from each where nothing is in the way. From the same reading of the live sky that the sun and the haze are set from
 * (sky-look.ts). Pure: no three, no GPU.
 */
import type { RGB } from './day-cycle.ts';
import { RAYS } from './light-field-shaders.ts';
import { NIGHT_SKY, type SkyReading } from './sky-look.ts';
import { METER } from './sky-shaders.ts';
import { lerp } from './sky-weather.ts';

/** The sky now: the readings it fades between, what twilight lifts it by, the share of the tuned night in it, and the ground's colour below the horizon (SkyLook). */
export interface SkyNow { from: SkyReading; to: SkyReading; mix: number; lift: number; night: number; under: RGB }

/** Light from all round in each colour, as its mean and its slope along x, y and z: three times four numbers. */
export type Spread = Float32Array;

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const frac = (v: number): number => v - Math.floor(v);

/** The directions of a sweep, four floats each: spread evenly over the sphere, and turned as a whole from sweep to sweep. */
export function sweepRays(sweep: number): Float32Array<ArrayBuffer> {
  // A turn of its own for every sweep, from three numbers that never line up (a point of the unit cube to a quaternion).
  const u = frac(sweep * 0.8191725134), v = frac(sweep * 0.6710436067) * Math.PI * 2, w = frac(sweep * 0.5497004779) * Math.PI * 2;
  const a = Math.sqrt(1 - u), b = Math.sqrt(u);
  const qx = a * Math.sin(v), qy = a * Math.cos(v), qz = b * Math.sin(w), qw = b * Math.cos(w);
  const out = new Float32Array(RAYS * 4);
  for (let i = 0; i < RAYS; i++) {
    const y = 1 - (2 * i + 1) / RAYS, r = Math.sqrt(1 - y * y), x = r * Math.cos(i * GOLDEN), z = r * Math.sin(i * GOLDEN);
    const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
    out.set([x + qw * tx + qy * tz - qz * ty, y + qw * ty + qz * tx - qx * tz, z + qw * tz + qx * ty - qy * tx], i * 4);
  }
  return out;
}

/** The mean light of the sky in a direction, between the middles of the cells it was read in. */
function lightFrom(cells: Float32Array, x: number, y: number, z: number, k: number): number {
  const { sectors, bands } = METER;
  const s = ((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * sectors - 0.5, b = Math.max(0, Math.min(bands - 1, Math.sqrt(Math.max(0, y)) * bands - 0.5));
  const s0 = Math.floor(s), b0 = Math.min(bands - 2, Math.floor(b));
  const cell = (band: number, sector: number): number => cells[(band * sectors + ((sector + sectors) % sectors)) * 4 + k]!;
  return lerp(lerp(cell(b0, s0), cell(b0, s0 + 1), s - s0), lerp(cell(b0 + 1, s0), cell(b0 + 1, s0 + 1), s - s0), b - b0);
}

/** The sky's mean light, and what comes from each ray's direction as a share of it (four floats a ray): the sky, or the ground below the horizon. */
export function skyShare({ from, to, mix, lift, night, under }: SkyNow, rays: Float32Array): { mean: RGB; light: Float32Array<ArrayBuffer> } {
  const light = new Float32Array(RAYS * 4), mean: [number, number, number] = [0, 0, 0];
  let above = 0;
  for (let i = 0; i < RAYS; i++) {
    const [x, y, z] = rays.subarray(i * 4) as unknown as [number, number, number];
    if (y >= 0) above++;
    const town = Math.exp(-7 * Math.max(0, y));
    for (let k = 0; k < 3; k++) {
      const seen = y < 0 ? under[k]! : lerp(lightFrom(from.cells, x, y, z, k), lightFrom(to.cells, x, y, z, k), mix) * lift + night * lerp(NIGHT_SKY.zenith[k]!, NIGHT_SKY.horizon[k]!, town);
      light[i * 4 + k] = seen;
      if (y >= 0) mean[k]! += seen;
    }
  }
  for (let k = 0; k < 3; k++) mean[k] = Math.max(mean[k]! / above, 1e-6);
  for (let i = 0; i < RAYS * 4; i++) if (i % 4 < 3) light[i]! /= mean[i % 4]!;
  return { mean, light };
}

/** The mean light of the upper half of the sky, as skyShare finds it, for every frame. */
export function skyMean({ from, to, mix, lift, night }: SkyNow): RGB {
  // Of the town's glow, the mean over the upper half of exp(-7 up).
  const town = (1 - Math.exp(-7)) / 7;
  const mean = (k: 0 | 1 | 2): number => Math.max(1e-6, lerp(from.mean[k], to.mean[k], mix) * lift + night * lerp(NIGHT_SKY.zenith[k], NIGHT_SKY.horizon[k], town));
  return [mean(0), mean(1), mean(2)];
}

/** What a probe with nothing round it would keep of this light (light-field-shaders.ts, TRACE). */
export function spreadOver(rays: Float32Array, light: Float32Array): Spread {
  const out = new Float32Array(12);
  for (let i = 0; i < RAYS; i++) {
    for (let k = 0; k < 3; k++) {
      const v = light[i * 4 + k]! / RAYS;
      out[k * 4]! += v;
      for (let a = 0; a < 3; a++) out[k * 4 + 1 + a]! += 3 * v * rays[i * 4 + a]!;
    }
  }
  return out;
}

/** The light of colour `k` that falls on a surface facing `n`, over pi. */
export const fallsOn = (s: Spread, k: number, n: readonly [number, number, number]): number =>
  s[k * 4]! + (2 / 3) * (s[k * 4 + 1]! * n[0] + s[k * 4 + 2]! * n[1] + s[k * 4 + 3]! * n[2]);
