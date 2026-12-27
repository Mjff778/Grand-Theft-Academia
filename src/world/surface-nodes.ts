/**
 * Pieces the world's surface materials share (design doc 5.16.4): relief from a height, the street lamps' light
 * painted on in the distance, the direction the street grid runs. Everything is computed in the shader from world
 * position: no image textures (design doc 5.11).
 */
import { Vector2, Vector3 } from 'three';
import { abs, cameraPosition, cross, dFdx, dFdy, dot, length, mix, normalView, normalize, positionView, positionWorld, sign, smoothstep, texture, uniform, vec2, vec3 } from 'three/tsl';
import { vnoise, type N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import type { LampSite } from './api.ts';
import { bakeLampPools, lampPoolTexture, POOL_MAP } from './lamp-pools.ts';

/** The city's street grid is turned about 16 degrees: its east-west streets run this way toward the west in world x/z (x east, z south). */
export const STREET_WEST = new Vector3(-0.96, 0, 0.279).normalize();
/** Along and across the east-west streets, as shader constants. */
export const ALONG: N = vec2(STREET_WEST.x, STREET_WEST.z);
export const ACROSS: N = vec2(-STREET_WEST.z, STREET_WEST.x);

/**
 * The view-space normal of a surface whose height (metres, along its normal) is `height`, from screen derivatives.
 * `strength` scales the slope; 0 leaves the surface flat.
 */
export function bumpedNormal(height: N, strength: N): N {
  const dpdx = dFdx(positionView).toVar(), dpdy = dFdy(positionView).toVar();
  const hx = dFdx(height).toVar(), hy = dFdy(height).toVar();
  const n = normalize(normalView).toVar();
  const r1 = cross(dpdy, n).toVar(), r2 = cross(n, dpdx).toVar();
  const det = dot(dpdx, r1).toVar();
  const gradient = sign(det).mul(hx.mul(r1).add(hy.mul(r2)));
  return normalize(abs(det).mul(n).sub(gradient.mul(strength)));
}

/** Metres from the eye. */
export const eyeDistance = (): N => length(positionWorld.sub(cameraPosition));

/** The picture of the lamps' light on the ground (lamp-pools.ts) and its lowest corner; until there are lamps it knows nothing. */
const pools: N = texture(lampPoolTexture(new Uint8Array(2), 1));
const poolCorner = uniform(new Vector2());

/** Makes the light painted on in the distance follow these lamps. */
export function paintLampPools(sites: readonly LampSite[]): void {
  pools.value.dispose();
  if (sites.length === 0) {
    pools.value = lampPoolTexture(new Uint8Array(2), 1);
    return;
  }
  const { data, x0, z0 } = bakeLampPools(sites);
  poolCorner.value.set(x0, z0);
  pools.value = lampPoolTexture(data, POOL_MAP.size);
}

/**
 * Street lighting in the distance. Only the lamps nearest the camera are real lights; farther off, streets, sidewalks
 * and the feet of walls are given the lamps' warm light directly: in pools under the lamps (paintLampPools) and, far
 * from any lamp that is known, unevenly, as if in pools. `albedo` is the surface's colour, `sheen` (0 to 1) how much of
 * the light a wet surface also throws back as glare.
 */
export const distantLampLight = (albedo: N, sheen: N): N => {
  const p = positionWorld.xz;
  const far = smoothstep(LOOK.lampFade.x, LOOK.lampFade.y, eyeDistance());
  const uneven = vnoise(p.mul(0.055)).mul(0.75).add(0.25);
  const here: N = pools.sample(p.sub(poolCorner).div(POOL_MAP.size * POOL_MAP.texel)).toVar();
  // Never quite dark between two lamps: what walls and the wet air throw back.
  const lit = here.r.mul(here.r).mul(0.92).add(0.08);
  return vec3(1.0, 0.74, 0.46).mul(LOOK.lamps).mul(far).mul(mix(uneven, lit, here.g)).mul(albedo.mul(1.3).add(sheen.mul(0.045)));
};
