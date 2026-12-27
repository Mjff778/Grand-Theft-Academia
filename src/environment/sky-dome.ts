/**
 * The sky (design doc 5.16.3): clear air from the horizon's colours up to the zenith's, and a cloud layer overhead
 * that breaks up above the horizon toward the sun, so a low sun shines in under it and lights the cloud base from
 * below; at night, stars in the gaps and the moon. Its colours are the look uniforms, which the day cycle drives.
 * The 'env' kind is the variant for the environment-map probe: no sun disc (the directional light is the sun there),
 * no stars, and clamped, so the map has no fireflies.
 */
import { BackSide, Mesh, SphereGeometry } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { Fn, asin, atan, clamp, dot, exp, float, floor, fract, length, max, min, mix, normalize, positionLocal, pow, smoothstep, step, time, vec2, vec3, vec4 } from 'three/tsl';
import { fbm, hash12, vnoise, type N } from '../core/noise-nodes.ts';
import { emitter } from '../core/lighting-contract.ts';
import { LOOK } from './look-uniforms.ts';

/** How far round toward the sun's compass direction `d` points: 1 at the sun's azimuth, 0 opposite. */
export function towardSun(d: N): N {
  return clamp(dot(normalize(d.xz.add(vec2(1e-5, 0))), normalize(LOOK.sunDir.xz)).mul(0.5).add(0.5), 0, 1);
}

/** Henyey-Greenstein phase function (forward scattering for g > 0), without the 1/4pi. */
export function henyey(mu: N, g: number): N {
  const g2 = g * g;
  return float(1 - g2).div(pow(max(float(1 + g2).sub(mu.mul(2 * g)), 1e-4), 1.5));
}

/** The colour of the air at the horizon in direction `d`: cool away from the sun, burning toward it. Call inside a Fn. */
export function horizonColor(d: N): N {
  const az = towardSun(d).toVar();
  const band = mix(LOOK.horizonAway, LOOK.horizonWarm, pow(az, 3)).toVar();
  // The hot core of the sunset, a few degrees wide.
  band.addAssign(LOOK.sunColor.mul(pow(az, 22)).mul(2.4).mul(LOOK.horizonCore));
  return band;
}

export type SkyKind = 'full' | 'env';

export function skyColor(kind: SkyKind): N {
  const env = kind === 'env';
  return Fn(() => {
    const d = normalize(positionLocal).toVar();
    const up = max(d.y, 0).toVar();
    const mu = dot(d, LOOK.sunDir).toVar();
    const az = towardSun(d).toVar();
    const horizon = horizonColor(d).toVar();

    // Clear air: the horizon's colour thinning out to the zenith, more slowly toward the sun (the glow stands taller there).
    const fall = mix(9.0, 3.2, pow(az, 2.5));
    const air = mix(LOOK.zenith, horizon, exp(up.mul(fall).negate())).toVar();
    // Forward scattering round the sun: a wide soft lobe and a tight bright one.
    const glow = henyey(mu, 0.72).mul(0.045).add(henyey(mu, 0.965).mul(0.0026)).toVar();
    air.addAssign(LOOK.sunColor.mul(glow).mul(LOOK.sunGlow));

    // Cloud layer: where this direction meets a flat layer overhead (the 0.12 keeps the horizon finite).
    const plane = d.xz.div(up.mul(0.9).add(0.12)).toVar();
    const drift = plane.mul(vec2(0.9, 1.15)).add(vec2(-0.008, 0.003).mul(time)).toVar();
    const bend = vec2(fbm(drift.mul(0.5).add(3.1), 3), fbm(drift.mul(0.5).add(11.7), 3)).sub(0.5);
    const at = drift.add(bend.mul(1.1)).toVar();
    const fine = fbm(at, 5).toVar();
    const mass = vnoise(drift.mul(0.22).add(5.3)).toVar();
    const density = fine.mul(0.7).add(mass.mul(0.4)).toVar();
    const threshold = mix(0.68, 0.26, LOOK.cloudCover);
    const cover = smoothstep(threshold, threshold.add(0.2), density).toVar();
    // The layer breaks up above the horizon toward the sunset; elsewhere it runs down into the haze.
    const breakAt = mix(0.025, 0.25, pow(az, 2)).toVar();
    const ragged = up.add(fine.sub(0.5).mul(0.12).mul(az.add(0.3)));
    cover.mulAssign(smoothstep(breakAt.sub(0.03), breakAt.add(0.1), ragged));
    // Thin the cloud right in front of the sun, so the disc is veiled but never hidden.
    const beforeSun = smoothstep(0.975, 0.999, mu).toVar();
    cover.mulAssign(float(1).sub(beforeSun.mul(0.9)));

    // Cloud light. From below a thick layer is dark slate; thin parts let cold sky light through.
    const depth = smoothstep(0.38, 0.75, density).toVar();
    const base = mix(LOOK.cloudThin, LOOK.cloudThick, depth).toVar();
    // Relief: compare the density a step toward the sun. Denser there means this spot faces away and stays dark.
    const sunward = normalize(LOOK.sunDir.xz).mul(0.2);
    const facing = clamp(fine.sub(fbm(at.add(sunward), 5)).mul(5).add(0.5), 0, 1).toVar();
    base.mulAssign(facing.mul(facing).mul(0.8).add(0.6));
    // The low sun rakes the cloud base: strongest near the sunset's azimuth and near the edge of the break.
    const raked = pow(az, 9).mul(exp(max(up.sub(breakAt), 0).mul(-7))).add(pow(max(mu, 0), 10).mul(0.8)).toVar();
    const lit = (LOOK.horizonWarm as N).mul(vec3(1.25, 0.7, 0.42)).mul(raked).mul(pow(facing, 4).mul(3.4).add(0.025)).mul(LOOK.cloudRake).toVar();
    // Thin edges facing the sun burn.
    const edge = cover.mul(float(1).sub(cover)).mul(4);
    lit.addAssign(LOOK.sunColor.mul(edge).mul(pow(az, 4)).mul(pow(max(mu, 0), 5).mul(1.5).add(0.45)).mul(float(1).sub(beforeSun.mul(0.8))).mul(LOOK.cloudEdge));
    const cloud = base.add(lit).toVar();
    // Distant cloud sinks into the horizon's haze.
    cloud.assign(mix(cloud, mix(cloud, horizon, 0.6), exp(up.mul(-10))));

    // Night: stars in the gaps, the moon and the pale light it puts in thin cloud.
    const clear = float(1).sub(cover).toVar();
    const toMoon = dot(d, LOOK.moonDir).toVar();
    air.addAssign(vec3(0.5, 0.62, 0.9).mul(henyey(toMoon, 0.88).mul(0.0012)).mul(LOOK.moon));
    cloud.addAssign(vec3(0.5, 0.6, 0.8).mul(pow(max(toMoon, 0), 24).mul(0.12)).mul(LOOK.moon).mul(float(1).sub(depth.mul(0.7))));
    if (!env) {
      const grid = vec2(atan(d.z, d.x), asin(clamp(d.y, -1, 1))).mul(64).toVar();
      const cell = floor(grid).toVar();
      const seed = hash12(cell).toVar();
      const spot = fract(grid).sub(vec2(hash12(cell.add(7.7)), hash12(cell.add(19.3))).mul(0.6).add(0.2));
      const star = smoothstep(0.09, 0.02, length(spot)).mul(step(0.9, seed)).mul(seed.sub(0.9).mul(10).pow(2).add(0.12));
      air.addAssign(vec3(0.8, 0.88, 1.0).mul(star).mul(LOOK.stars).mul(smoothstep(0.03, 0.3, up)).mul(0.9));
    }
    const col = mix(air, cloud, cover.mul(0.98)).toVar();
    if (!env) {
      const disc = smoothstep(0.99991, 0.99996, mu);
      col.addAssign(vec3(1.0, 0.8, 0.5).mul(disc).mul(LOOK.sunDisc).mul(float(1).sub(cover.mul(0.9))));
      const moonDisc = smoothstep(0.99992, 0.99996, toMoon);
      col.addAssign(vec3(0.85, 0.9, 1.0).mul(moonDisc).mul(2.4).mul(LOOK.moon).mul(clear.mul(0.85).add(0.15)));
    }
    // Below the horizon (mostly hidden by the city): wet ground and haze.
    const ground = LOOK.horizonAway.mul(env ? 0.22 : 0.4).add(LOOK.horizonWarm.mul(0.35).mul(pow(az, 6)));
    const under = mix(horizon, ground, smoothstep(0, 0.25, d.y.negate()));
    col.assign(d.y.lessThan(0).select(under, col));
    if (env) col.assign((min as N)(col, vec3(6)));
    return vec4(max(col, vec3(0)), 1);
  })();
}

/** A unit dome showing the sky; scale it and keep it on the camera. Dispose its geometry and material when done. */
export function createSkyDome(kind: SkyKind): Mesh<SphereGeometry, MeshBasicNodeMaterial> {
  const material = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false, fog: false });
  material.colorNode = skyColor(kind);
  const mesh = new Mesh(new SphereGeometry(1, 48, 32), material);
  mesh.name = kind === 'env' ? 'sky-env' : 'sky';
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  return emitter(mesh);
}
