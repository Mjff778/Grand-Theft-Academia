/**
 * The live sky as three sees it (design doc 5.16.3): the dome, the same dome for the light it gives, and the clouds'
 * shadow on the ground. The panoramas are textures made on the device itself (live-sky.ts); three only samples them.
 */
import { BackSide, Color, ExternalTexture, HalfFloatType, LinearFilter, Mesh, RepeatWrapping, RGBAFormat, SphereGeometry, Vector2, type Texture } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { Fn, asin, atan, clamp, dot, exp, float, floor, fract, length, max, min, mix, normalize, positionLocal, pow, smoothstep, sqrt, step, texture, uniform, uniformTexture, vec2, vec3, vec4 } from 'three/tsl';
import { emitter } from '../core/lighting-contract.ts';
import { hash12, type N } from '../core/noise-nodes.ts';
import type { RGB, Vec3Like } from './day-cycle.ts';
import type { LiveSky, SkyState } from './live-sky.ts';
import { LOOK } from './look-uniforms.ts';
import { horizonColor } from './sky-dome.ts';
import { NIGHT_SKY, type SkyLook } from './sky-look.ts';
import { PANORAMA_POWER, SHADOW, TABLE } from './sky-shaders.ts';
import type { SkyWeather } from './sky-weather.ts';

type Dome = Mesh<SphereGeometry, MeshBasicNodeMaterial>;

export interface SkyNodes {
  readonly dome: Dome;
  /**
   * The dome as a light: no disc, no stars, and clamped, so the map made from it has no fireflies. It is drawn as a share
   * of how light the sky is (`set`): the map is made anew now and then and a little at a time, and what is made of it is
   * multiplied by how light the sky is in the very frame, so the light on the scene never goes in steps.
   */
  readonly lightDome: Dome;
  /** The share of the key light the clouds let through to a point in the world. */
  shadeAt(position: N): N;
  /** Which panoramas are shown and how far their clouds have moved. */
  follow(camera: Vec3Like, weather: SkyWeather): void;
  set(look: SkyLook, level: number): void;
  dispose(): void;
}

const HALF_PI = Math.PI / 2;
/** Radius of the ground and the height the panorama is seen from, km (live-sky.ts). */
const RG = 6360, EYE = 0.12;
/** How much brighter than the sunlight at the ground the sun's disc is drawn. */
const DISC = 12;
/** The most a direction of the sky counts for in the environment map. */
const MOST = 12;

const colour = (c: RGB): N => vec3(c[0], c[1], c[2]);

export function createSkyNodes(live: LiveSky): SkyNodes {
  const u = {
    /** Sunlight at the ground, for the disc; how far the sky is lifted in twilight; the ground's colour below the horizon. */
    sun: uniform(new Color(1, 1, 1)), gain: uniform(1), under: uniform(new Color(0.1, 0.1, 0.1)),
    dusk: uniform(0), night: uniform(0),
    /** One over how light the sky is. */
    even: uniform(1),
    /** How far the clouds have moved since each panorama, km, and how far along the fade between them is. */
    movedFrom: uniform(new Vector2()), movedTo: uniform(new Vector2()), mix: uniform(1),
    /** How many times as light the sky is now as in each: the clear sky behind the clouds is this frame's. */
    grownFrom: uniform(1), grownTo: uniform(1),
    /** The height the clouds are carried along at, km. */
    layer: uniform(1.65),
  };

  /** One of three's textures for each of the device's; those of a size no longer used go. */
  const wrapped = new Map<GPUTexture, Texture>();
  const wrap = (source: GPUTexture, around = false): Texture => {
    const known = wrapped.get(source);
    if (known) return known;
    const t: Texture = new ExternalTexture(source);
    t.format = RGBAFormat;
    t.type = HalfFloatType;
    t.minFilter = t.magFilter = LinearFilter;
    t.generateMipmaps = false;
    if (around) t.wrapS = RepeatWrapping;
    t.image = { width: source.width, height: source.height };
    t.needsUpdate = true;
    wrapped.set(source, t);
    return t;
  };
  const viewMap = wrap(live.view), shadeMap = wrap(live.shade);

  /** Where a direction lies in the clear sky's table: across, half way round from the sun; up, finest at the horizon (sky-shaders.ts, VIEW). */
  const clearUv = (d: N): N => {
    const c = dot(normalize(d.xz.add(vec2(1e-6, 0))), normalize(LOOK.sunDir.xz));
    const [w, h] = TABLE.view;
    return vec2(sqrt(clamp(c.mul(-0.5).add(0.5), 0, 1)), sqrt(asin(clamp(d.y, 0, 1)).div(HALF_PI))).mul(vec2(w - 1, h - 1)).add(0.5).div(vec2(w, h));
  };
  /** Where a direction lies in the panorama (sky-shaders.ts, PANORAMA). */
  const panoramaUv = (d: N): N => vec2(atan(d.z, d.x).div(Math.PI * 2).add(0.5), pow(asin(clamp(d.y, 0, 1)).div(HALF_PI), 1 / PANORAMA_POWER));

  const makeDome = (light: boolean): { mesh: Dome; from: N; to: N } => {
    // Never taken for one: three binds two nodes with the same texture as one for good, and when the shader is made the first
    // sky is faded to from itself. The fade would then show the old sky to its end and the new one at a stroke.
    const from: N = uniformTexture(wrap(live.from.panorama, true)), to: N = uniformTexture(wrap(live.to.panorama, true));
    const material = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false, fog: false });
    material.colorNode = Fn(() => {
      const d: N = normalize(positionLocal).toVar();
      const flat: N = normalize(vec3(d.x, max(d.y, 0.0005), d.z)).toVar();
      const clear: N = texture(viewMap, clearUv(flat)).rgb.toVar();
      // Where this direction meets the layer the clouds are carried along in; each panorama is looked up where that spot was when it was made.
      const r = RG + EYE, b: N = flat.y.mul(r).toVar();
      const reach: N = sqrt(b.mul(b).add(u.layer.sub(EYE).mul(u.layer.add(EYE + 2 * RG)))).sub(b).toVar();
      const was = (moved: N): N => panoramaUv(normalize(flat.mul(reach).sub(vec3(moved.x, 0, moved.y))));
      const lit = (panorama: N, moved: N, grown: N): N => panorama.sample(was(moved)).mul(vec4(grown, grown, grown, 1));
      const cloud: N = mix(lit(from, u.movedFrom, u.grownFrom), lit(to, u.movedTo, u.grownTo), u.mix).toVar();
      const col: N = clear.mul(cloud.a).add(cloud.rgb).mul(u.gain).toVar();

      const up: N = flat.y;
      const dark: N = mix(colour(NIGHT_SKY.horizon), colour(NIGHT_SKY.zenith), float(1).sub(exp(up.mul(-7)))).toVar();
      col.addAssign(mix(colour(NIGHT_SKY.cloud), dark, cloud.a).mul(u.night));
      if (!light) {
        const mu: N = dot(d, LOOK.sunDir), toMoon: N = dot(d, LOOK.moonDir).toVar();
        col.addAssign(u.sun.mul(DISC).mul(smoothstep(0.99991, 0.99996, mu)).mul(cloud.a).mul(d.y.greaterThan(0).select(float(1), float(0))));
        const grid: N = vec2(atan(d.z, d.x), asin(clamp(d.y, -1, 1))).mul(64).toVar();
        const cell: N = floor(grid).toVar(), seed: N = hash12(cell).toVar();
        const spot = fract(grid).sub(vec2(hash12(cell.add(7.7)), hash12(cell.add(19.3))).mul(0.6).add(0.2));
        const star = smoothstep(0.09, 0.02, length(spot)).mul(step(0.9, seed)).mul(seed.sub(0.9).mul(10).pow(2).add(0.12));
        col.addAssign(vec3(0.8, 0.88, 1.0).mul(star).mul(u.night).mul(smoothstep(0.03, 0.3, up)).mul(cloud.a).mul(0.9));
        col.addAssign(vec3(0.85, 0.9, 1.0).mul(smoothstep(0.99992, 0.99996, toMoon)).mul(2.4).mul(u.night).mul(cloud.a.mul(0.85).add(0.15)));
      }
      // Below the horizon: the ground for the light; for the eye by day the bright haze the land is lost in, at dusk the haze in front of it.
      const below: N = light ? mix(col, u.under, smoothstep(0, 0.12, d.y.negate()))
        : mix(col, mix(u.under, (horizonColor(flat) as N).mul(0.55).add(LOOK.fogAmbient), u.dusk), smoothstep(0, mix(float(0.25), float(0.012), u.dusk), d.y.negate()));
      col.assign(d.y.lessThan(0).select(below, col));
      if (light) col.assign((min as N)(col, vec3(MOST)).mul(u.even));
      return vec4(max(col, vec3(0)), 1);
    })();
    const mesh = emitter(new Mesh(new SphereGeometry(1, 48, 32), material));
    mesh.name = light ? 'sky-env' : 'sky';
    mesh.frustumCulled = false;
    mesh.renderOrder = -1000;
    return { mesh, from, to };
  };
  const seen = makeDome(false), giving = makeDome(true);

  return {
    dome: seen.mesh,
    lightDome: giving.mesh,
    shadeAt(position) {
      // Along the light down to the ground the map was made for.
      const at: N = position.xz.sub(LOOK.lightDir.xz.div(max(LOOK.lightDir.y, 0.05)).mul(position.y)).div(SHADOW.km * 1000).add(0.5);
      const s: N = texture(shadeMap, clamp(at, 0.002, 0.998));
      return s.r.mul(s.g);
    },
    follow(camera, weather) {
      const map = (s: SkyState): Texture => wrap(s.panorama, true);
      seen.from.value = giving.from.value = map(live.from);
      seen.to.value = giving.to.value = map(live.to);
      u.movedFrom.value.set(...live.movedSince(live.from, camera));
      u.movedTo.value.set(...live.movedSince(live.to, camera));
      u.grownFrom.value = live.grownSince(live.from);
      u.grownTo.value = live.grownSince(live.to);
      u.mix.value = live.mix;
      u.layer.value = weather.base + 0.3 * (weather.top - weather.base);
      const used = new Set([live.view, live.shade, ...live.panoramas]);
      for (const [source, t] of wrapped) {
        if (used.has(source)) continue;
        t.dispose();
        wrapped.delete(source);
      }
    },
    set(look, level) {
      u.even.value = 1 / level;
      u.sun.value.setRGB(...look.disc);
      u.gain.value = look.lift;
      u.under.value.setRGB(...look.under);
      u.dusk.value = look.dusk;
      u.night.value = look.night;
    },
    dispose() {
      for (const { mesh } of [seen, giving]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      for (const t of wrapped.values()) t.dispose();
      wrapped.clear();
    },
  };
}
