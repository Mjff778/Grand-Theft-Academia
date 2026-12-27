/**
 * The air (design doc 5.16.3). For every pixel, walk from the eye to the surface it shows and add up the light the
 * haze scatters toward the eye: the key light's where its shadow map says the air is lit (so buildings cut shafts
 * through it), sky light everywhere. Returns (scattered light, share of the surface's own light that survives).
 * Meant to run at half resolution and be blurred.
 */
import type { Camera, DepthTexture, DirectionalLight } from 'three';
import {
  Fn, Loop, clamp, dot, exp, float, frameId, getViewPosition, interleavedGradientNoise, length, lightShadowMatrix, max, min, mix, screenCoordinate,
  texture, uniform, uv, vec2, vec3, vec4,
} from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK, henyey, horizonColor } from '../environment/api.ts';

/**
 * The share of the sky's light that air scatters where the key light reaches it (`lit` 1) or does not (0): what stands
 * in shadow sees less of the sky too. Where the key light changes between the moon and the sun its shadows lie the other
 * way from one frame to the next, so there they count for nothing (LOOK.lightSure).
 */
export const skyInAir = (lit: N): N => mix(float(0.75), lit.mul(0.5).add(0.5), LOOK.lightSure);

/**
 * `depthTexture` is the scene pass's depth; `shadowMap` the key light's shadow depth texture (it exists once the
 * scene has been rendered with the light in it).
 */
export function airNode(depthTexture: N, camera: Camera, light: DirectionalLight, shadowMap: DepthTexture, steps: number): N {
  const projectionInverse = uniform(camera.projectionMatrixInverse);
  const cameraWorld = uniform(camera.matrixWorld);
  const shadowMatrix: N = lightShadowMatrix(light);

  /** 1 where the key light reaches `p`, 0 in shadow; lit outside the shadow map. */
  const sunReaches = (p: N): N => {
    const clip = shadowMatrix.mul(vec4(p, 1)).toVar();
    const c = clip.xyz.div(clip.w).toVar();
    const st = vec2(c.x, c.y.oneMinus()).toVar();
    const inside = st.x.greaterThan(0).and(st.x.lessThan(1)).and(st.y.greaterThan(0)).and(st.y.lessThan(1)).and(c.z.greaterThan(0)).and(c.z.lessThan(1));
    const lit = texture(shadowMap, clamp(st, 0.001, 0.999)).compare(c.z);
    return inside.select(lit, float(1));
  };

  /** How thick the haze is at height y, relative to the ground: thickest low down, never quite clear. */
  const thickness = (y: N): N => exp(max(y.sub(LOOK.groundY), 0).div(LOOK.fogHeight).negate()).mul(0.78).add(0.22);

  return Fn(() => {
    const st = uv();
    const depth = depthTexture.sample(st).r.toVar();
    const viewPosition = getViewPosition(st, depth, projectionInverse).toVar();
    const surface = cameraWorld.mul(vec4(viewPosition, 1)).xyz.toVar();
    const eye = cameraWorld.mul(vec4(0, 0, 0, 1)).xyz.toVar();
    const ray = surface.sub(eye).toVar();
    const distance = length(ray).toVar();
    const dir = ray.div(distance).toVar();
    const isSky = depth.greaterThanEqual(0.99999).toVar();
    const reach = min(distance, isSky.select(LOOK.fogMaxDistance.mul(0.6), LOOK.fogMaxDistance)).toVar();

    const mu = dot(dir, LOOK.lightDir).toVar();
    // Mostly forward scattering (the gold glare toward the sun) with a broad part so side-lit shafts still show.
    const phase = min(henyey(mu, 0.74).mul(0.05).add(henyey(mu, 0.2).mul(0.045)), 1.1).toVar();
    const sunLight = LOOK.fogLight.mul(LOOK.fogSun).mul(phase).toVar();
    const jitter = interleavedGradientNoise(screenCoordinate.add(vec2(float(frameId).mod(16).mul(5.588), float(frameId).mod(9).mul(3.17)))).toVar();

    const scattered = vec3(0).toVar();
    const through = float(1).toVar();
    const from = float(0).toVar();
    Loop(steps, ({ i }: { i: N }) => {
      const f = float(i).add(1).div(steps).toVar();
      // Shorter steps near the eye, where shafts are seen edge-on.
      const to = reach.mul(f).mul(f.mul(0.6).add(0.4)).toVar();
      const span = to.sub(from).toVar();
      const p = eye.add(dir.mul(from.add(span.mul(jitter)))).toVar();
      const lit = sunReaches(p).toVar();
      const sigma = LOOK.fogSigma.mul(thickness(p.y)).toVar();
      const kept = exp(sigma.mul(span).negate()).toVar();
      const source = sunLight.mul(lit).add(LOOK.fogAmbient.mul(skyInAir(lit)));
      scattered.addAssign(source.mul(through).mul(kept.oneMinus()));
      through.mulAssign(kept);
      from.assign(to);
    });

    // Past the marched distance (far towers, the skyline): the rest of the haze in one step, in the horizon's colour.
    const beyond = max(distance.sub(reach), 0).toVar();
    const farSigma = LOOK.fogSigma.mul(0.5).mul(thickness(eye.y.add(dir.y.mul(reach))).add(thickness(surface.y))).mul(0.55);
    const farKept = isSky.select(float(1), exp(farSigma.mul(beyond).negate())).toVar();
    scattered.addAssign(horizonColor(dir).mul(0.55).add(LOOK.fogAmbient).mul(through).mul(farKept.oneMinus()));
    through.mulAssign(farKept);
    // The sky dome already shows hazy air: let most of it through.
    through.assign(isSky.select(mix(float(1), through, 0.3), through));
    return vec4(scattered, through);
  })();
}
