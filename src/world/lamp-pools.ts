/**
 * Where the street lamps' light lies on the ground, as a picture from above (design doc 5.16.6): only the lamps nearest
 * the camera are real lights, and farther off surface-nodes.ts paints the light on from this picture. Made once, when
 * the lamps change.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGFormat, UnsignedByteType } from 'three';
import type { LampSite } from './api.ts';

/** Texels a side, and metres a texel: the picture covers two kilometres, more than the play area. */
export const POOL_MAP = { size: 1024, texel: 2 } as const;

/** Candela and height over the ground (m) of the two kinds of lamp, as the real lights have them (street-lights.ts). */
export const LAMP_POWER = { tall: { candela: 300, height: 8.6, reach: 44 }, post: { candela: 90, height: 3.9, reach: 26 } } as const;
/** The colour of their light, a warm white LED (scene-linear), and how far the real lights reach, metres. */
export const LAMP_LIGHT = { colour: [1.0, 0.74, 0.46], tall: 70, post: 32 } as const;
/** What a street light gives the ground right under it: 1 in the picture. */
const FULL = LAMP_POWER.tall.candela / LAMP_POWER.tall.height ** 2;

/** Light on level ground `distance` m from the foot of a lamp, as a share of what a street light gives right under it. */
export function poolLight(tall: boolean, distance: number): number {
  return poolLightSquared(tall, distance * distance);
}

function poolLightSquared(tall: boolean, flat2: number): number {
  const { candela, height, reach } = tall ? LAMP_POWER.tall : LAMP_POWER.post;
  const r2 = flat2 / (reach * reach);
  if (r2 >= 1) return 0;
  const d2 = flat2 + height * height;
  return ((candela * height) / (d2 * Math.sqrt(d2)) / FULL) * (1 - r2 * r2);
}

/** Beyond these distances (m) from any lamp the picture knows less and less, and the light is uneven as anywhere. */
const KNOWN = { to: 80, none: 130 } as const;
/** The grid "known" is worked out on (m). */
const COARSE = 32;

export interface LampPools {
  /** Red: the light, square-rooted (the dim edges need the steps most). Green: how far the picture knows the lamps here. */
  data: Uint8Array;
  /** The picture's lowest corner, world metres. */
  x0: number; z0: number;
}

export function bakeLampPools(sites: readonly LampSite[]): LampPools {
  const { size, texel } = POOL_MAP, span = size * texel;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const s of sites) {
    minX = Math.min(minX, s.x);
    maxX = Math.max(maxX, s.x);
    minZ = Math.min(minZ, s.z);
    maxZ = Math.max(maxZ, s.z);
  }
  const x0 = (minX + maxX - span) / 2, z0 = (minZ + maxZ - span) / 2;
  const light = new Float32Array(size * size);
  for (const { x, z, tall } of sites) {
    const reach = (tall ? LAMP_POWER.tall : LAMP_POWER.post).reach;
    const cx = (x - x0) / texel - 0.5, cz = (z - z0) / texel - 0.5, r = reach / texel;
    for (let j = Math.max(0, Math.ceil(cz - r)); j <= Math.min(size - 1, cz + r); j++) {
      for (let i = Math.max(0, Math.ceil(cx - r)); i <= Math.min(size - 1, cx + r); i++) {
        light[j * size + i]! += poolLightSquared(tall, ((i - cx) ** 2 + (j - cz) ** 2) * texel * texel);
      }
    }
  }
  const step = COARSE / texel, cells = size / step, known = new Float32Array((cells + 1) * (cells + 1));
  for (let j = 0; j <= cells; j++) {
    for (let i = 0; i <= cells; i++) {
      let d2 = Infinity;
      const x = x0 + i * COARSE, z = z0 + j * COARSE;
      for (const s of sites) d2 = Math.min(d2, (s.x - x) ** 2 + (s.z - z) ** 2);
      known[j * (cells + 1) + i] = Math.min(1, Math.max(0, (KNOWN.none - Math.sqrt(d2)) / (KNOWN.none - KNOWN.to)));
    }
  }
  const data = new Uint8Array(size * size * 2);
  for (let j = 0; j < size; j++) {
    const v = j / step, cj = Math.floor(v), fj = v - cj;
    for (let i = 0; i < size; i++) {
      const u = i / step, ci = Math.floor(u), fi = u - ci, k = cj * (cells + 1) + ci;
      const a = known[k]! * (1 - fi) + known[k + 1]! * fi, b = known[k + cells + 1]! * (1 - fi) + known[k + cells + 2]! * fi;
      data[(j * size + i) * 2] = Math.round(Math.sqrt(Math.min(1, light[j * size + i]!)) * 255);
      // The picture's own border knows nothing, so that beyond it, where its edge is repeated, nothing is known either.
      const border = i === 0 || j === 0 || i === size - 1 || j === size - 1;
      data[(j * size + i) * 2 + 1] = border ? 0 : Math.round((a * (1 - fj) + b * fj) * 255);
    }
  }
  return { data, x0, z0 };
}

export function lampPoolTexture(data: Uint8Array, size: number): DataTexture {
  const map = new DataTexture(data as Uint8Array<ArrayBuffer>, size, size, RGFormat, UnsignedByteType);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
