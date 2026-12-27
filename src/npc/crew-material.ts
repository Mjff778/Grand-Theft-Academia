/**
 * The track crew's clothes (design doc 5.20.3): the construction characters wear blue overalls and an orange or a yellow
 * vest; on the street they are in safety orange from neck to boot. The colour is changed in the shader, so there is no
 * second set of maps to load: cloth is told from skin, hair, gloves' leather, helmets and the grey reflective bands by
 * how its red, green and blue stand to each other, and keeps its folds and dirt.
 */
import { Color, type MeshStandardMaterial } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { float, Fn, mix, smoothstep, texture, vec3, vec4 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';

/** The vest's orange, and the overalls' a little deeper, so that the one shows on the other. */
const VEST = new Color('#ff6414'), OVERALLS = new Color('#f2560c');
/** The overalls' blue in the maps is dark: this much brighter gives an orange as light as the vest's (linear). */
const OVERALLS_GAIN = 3;

type RGB = readonly [r: number, g: number, b: number];
const ramp = (a: number, b: number, x: number): number => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
/** Where each kind of cloth begins and is sure: blue by how far red lies under blue; yellow by green over red and blue over red. */
const BLUE = [0.35, 0.6] as const, YELLOW = { green: [0.55, 0.72], blue: [0.15, 0.3] } as const;

/** How much of a linear colour is taken for blue and for yellow cloth, 0–1: what the shader does, for the tests. */
export function clothShares([r, g, b]: RGB): { blue: number; yellow: number } {
  return {
    blue: ramp(...BLUE, (b - r) / Math.max(b, 1e-3)),
    yellow: ramp(...YELLOW.green, g / Math.max(r, 1e-3)) * (1 - ramp(...YELLOW.blue, b / Math.max(r, 1e-3))),
  };
}

const between = ([a, b]: readonly [number, number], x: N): N => smoothstep(float(a), float(b), x);

/** The character's material with the cloth in orange. */
export function crewMaterial(own: MeshStandardMaterial): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ map: own.map, normalMap: own.normalMap, roughnessMap: own.roughnessMap, metalness: own.metalness });
  material.name = 'crew';
  material.normalScale.copy(own.normalScale);
  if (own.map) {
    const map = own.map;
    material.colorNode = Fn(() => {
      const c: N = (texture(map) as N).rgb.toVar();
      const blue: N = between(BLUE, c.b.sub(c.r).div(c.b.max(1e-3)));
      const red: N = c.r.max(1e-3);
      const yellow: N = between(YELLOW.green, c.g.div(red)).mul(between(YELLOW.blue, c.b.div(red)).oneMinus());
      const vest: N = vec3(...VEST.toArray()).mul(c.r);
      const overalls: N = vec3(...OVERALLS.toArray()).mul(c.b.mul(OVERALLS_GAIN).min(1));
      const dressed: N = mix(mix(c, vest, yellow), overalls, blue);
      return vec4(dressed, 1);
    })();
  }
  return material;
}
