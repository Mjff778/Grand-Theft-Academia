/**
 * Ground that answers the light and the weather (design doc 5.16.4), computed in the shader from world position:
 * - ground: worn asphalt with repair strips and cracks, standing water in the low spots, a soaked band round each
 *   puddle, damp elsewhere; water is a near mirror, damp asphalt a rough one.
 * - sidewalks: concrete slabs with joints, damp, small puddles.
 * - road paint: worn, and wet like the road under it.
 * How wet it all is comes from the look uniforms (LOOK.wet, LOOK.puddles).
 */
import type { Texture } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  Fn, abs, cameraPosition, clamp, dFdx, dFdy, dot, float, floor, fract, length, luminance, max, min, mix, normalize, positionWorld, pow, property,
  screenUV, smoothstep, texture, uv, vec2, vec3, vec4, vertexColor,
} from 'three/tsl';
import { fbm, hash12, vnoise, type N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import type { Mirror } from './mirror.ts';
import { ACROSS, ALONG, bumpedNormal, distantLampLight, eyeDistance } from './surface-nodes.ts';

/** Gentle unevenness of the road at half-metre scale, 0 to 1. Call inside a Fn. */
const swellFor = (p: N): N => fbm(p.mul(2.3).add(31), 3);

/** The terrain: the ground texture decides what is road; the road becomes wet asphalt. */
export function createGroundMaterial(map: Texture, mirror: Mirror | null): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 0 });
  const roughness = property('float', 'GroundRoughness');
  const height = property('float', 'GroundHeight');
  const still = property('float', 'GroundPool');
  const sheen = property('float', 'GroundSheen');
  const wetRoad = property('float', 'GroundWetRoad');
  const ripple = property('vec2', 'GroundRipple');
  const relief = property('float', 'GroundRelief');
  const surfaceColour = property('vec3', 'GroundColour');

  material.colorNode = Fn(() => {
    const p = positionWorld.xz.toVar();
    const paint = texture(map, uv()).rgb.toVar();
    const lum = luminance(paint).toVar();
    const hi = max(paint.r, max(paint.g, paint.b)), lo = min(paint.r, min(paint.g, paint.b));
    const chroma = hi.sub(lo).div(hi.add(1e-3)).toVar();
    // Roads are the dark greys of the ground texture; grass, paving and bike lanes are lighter or coloured.
    const road = smoothstep(0.24, 0.16, lum).mul(smoothstep(0.26, 0.1, chroma)).toVar();
    const along = dot(p, ALONG).toVar(), across = dot(p, ACROSS).toVar();

    // Asphalt: stone grit, metre-scale mottling, darker repair strips along the road, tar-filled cracks.
    // Each grain of noise fades to its average once it is smaller than a pixel or two: left in, it shimmers.
    const footprint = length(dFdx(p)).mul(length(dFdy(p))).sqrt().toVar();
    // The relief as a whole goes the same way: where a pixel covers more ground than its bumps are wide, the bumps
    // are drawn as a rougher surface instead (a wider, steadier highlight) and not as normals.
    relief.assign(smoothstep(0.09, 0.02, footprint));
    const grit = mix(float(0.5), vnoise(p.mul(46)), smoothstep(1.0, 0.4, footprint.mul(46))).toVar();
    const fineGrit = mix(float(0.5), vnoise(p.mul(140)), smoothstep(1.0, 0.4, footprint.mul(140))).toVar();
    const mottle = fbm(p.mul(0.55), 3).toVar();
    const strip = smoothstep(0.6, 0.63, vnoise(vec2(along.mul(0.045), across.mul(0.3)).add(41))).toVar();
    const wander = fbm(p.mul(0.3).add(9), 3).toVar();
    const crackLine = abs(vnoise(p.mul(0.42).add(wander.mul(2.2))).sub(0.5)).toVar();
    const crack = smoothstep(0.014, 0.004, crackLine).mul(smoothstep(0.42, 0.6, vnoise(p.mul(0.07).add(3)))).toVar();
    const asphalt = vec3(0.064, 0.066, 0.07).mul(mottle.mul(0.55).add(0.72)).mul(grit.mul(0.34).add(0.83)).toVar();
    asphalt.mulAssign(mix(float(1), float(0.68), strip));
    asphalt.mulAssign(mix(float(1), float(0.35), crack));
    // Everything else keeps its painted colour, broken up a little.
    const other = paint.mul(mottle.mul(0.4).add(0.8)).mul(grit.mul(0.16).add(0.92));
    const albedo = mix(other, asphalt, road).toVar();

    // Water. `lie` is the lie of the surface; puddles fill it up to the puddle level.
    const lie = fbm(p.mul(0.1), 4).mul(0.78).add(vnoise(p.mul(0.8).add(5)).mul(0.16)).add(strip.mul(-0.05)).add(crack.mul(-0.04)).toVar();
    const under = LOOK.puddles.sub(lie).toVar();
    const pool = smoothstep(0.0, 0.03, under).mul(LOOK.wet).mul(road.mul(0.9).add(0.1)).toVar();
    const soaked = smoothstep(-0.16, 0.0, under).mul(LOOK.wet).toVar();
    const damp = LOOK.wet.mul(soaked.mul(0.45).add(0.55)).toVar();
    albedo.mulAssign(mix(float(1), float(0.5), damp));
    albedo.mulAssign(mix(float(1), float(0.55), pool));

    const dry = mix(float(0.86), float(0.94), road.oneMinus());
    const wetRough = mix(float(0.36), float(0.17), soaked).add(grit.sub(0.5).mul(0.1)).add(road.oneMinus().mul(0.3)).add(relief.oneMinus().mul(0.1));
    roughness.assign(clamp(mix(mix(dry, wetRough, LOOK.wet), float(0.03), pool), 0.02, 1));
    still.assign(pool);
    // How sharp a mirror the surface is: standing water 1, the soaked band about a half, damp asphalt a little.
    sheen.assign(clamp(pool.add(soaked.mul(0.45)).add(damp.mul(0.2)), 0, 1));
    wetRoad.assign(LOOK.wet.mul(road.mul(0.85).add(0.15)));
    // The stones break the mirror image up outside standing water.
    const swell = swellFor(p).toVar();
    ripple.assign(vec2(grit, fineGrit).sub(0.5).mul(pool.oneMinus()).mul(0.035).add(vec2(swell).sub(0.5).mul(0.02).mul(pool.oneMinus())));
    // Relief in metres: stones stand a millimetre or two proud; water lies flat.
    // Lamps stand along streets: lawns and yards get little of their light.
    surfaceColour.assign(albedo.mul(road.mul(0.85).add(0.15)));
    height.assign(grit.sub(0.5).mul(0.002).add(fineGrit.sub(0.5).mul(0.0007)).add(swell.mul(0.012)).add(mottle.mul(0.01)).sub(crack.mul(0.004)).mul(road.mul(0.7).add(0.3)));
    return vec4(albedo, 1);
  })();
  material.roughnessNode = roughness;
  material.normalNode = Fn(() => {
    return bumpedNormal(height, relief.mul(still.oneMinus()));
  })();
  if (mirror) {
    // The mirror image replaces the environment map's reflection where the ground is a mirror: the map knows only
    // the sky, the mirror image has the buildings and their lit windows in it.
    material.aoNode = wetRoad.mul(0.94).oneMinus();
    material.emissiveNode = Fn(() => {
      const toEye = normalize(cameraPosition.sub(positionWorld));
      const fresnel = pow(float(1).sub(max(toEye.y, 0)), 5).mul(0.98).add(0.02);
      // Sharper where wetter: three blurs of the same image.
      const at = screenUV.flipX().add(ripple.mul(fresnel.mul(0.6).add(0.4)));
      const image = mix(mix(mirror.dull.sample(at).rgb, mirror.soft.sample(at).rgb, smoothstep(0.25, 0.7, sheen)), mirror.sharp.sample(at).rgb, still);
      // Rougher, drier asphalt returns less of it.
      return image.mul(fresnel).mul(wetRoad).mul(mix(float(0.55), float(1), sheen)).add(distantLampLight(surfaceColour, wetRoad));
    })();
  } else {
    material.emissiveNode = Fn(() => distantLampLight(surfaceColour, wetRoad))();
  }
  return material;
}

/** Sidewalks and kerbs (vertex-coloured): concrete slabs, damp, small puddles. */
export function createSidewalkMaterial(): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 0 });
  const roughness = property('float', 'WalkRoughness');
  const height = property('float', 'WalkHeight');
  const surfaceColour = property('vec3', 'WalkColour');
  material.colorNode = Fn(() => {
    const p = positionWorld.xz.toVar();
    const slab = vec2(dot(p, ALONG), dot(p, ACROSS)).div(1.52).toVar();
    const cell = floor(slab).toVar();
    const inCell = fract(slab).toVar();
    const edge = min(min(inCell.x, inCell.x.oneMinus()), min(inCell.y, inCell.y.oneMinus())).mul(1.52).toVar();
    const joint = smoothstep(0.016, 0.006, edge).toVar();
    const tone = hash12(cell).mul(0.16).add(0.92);
    const grit = vnoise(p.mul(60)).toVar();
    const stain = fbm(p.mul(0.7), 3).toVar();
    const albedo = vertexColor().rgb.mul(0.8).mul(tone).mul(grit.mul(0.14).add(0.93)).mul(stain.mul(0.3).add(0.85)).toVar();
    albedo.mulAssign(mix(float(1), float(0.45), joint));
    const lie = fbm(p.mul(0.25).add(20), 3).toVar();
    const pool = smoothstep(0.0, 0.03, LOOK.puddles.sub(0.14).sub(lie)).mul(LOOK.wet).mul(joint.oneMinus()).toVar();
    albedo.mulAssign(mix(float(1), float(0.6), LOOK.wet.mul(stain.mul(0.4).add(0.6))));
    roughness.assign(clamp(mix(mix(float(0.9), stain.mul(0.25).add(0.38).add(grit.sub(0.5).mul(0.15)), LOOK.wet), float(0.04), pool), 0.03, 1));
    height.assign(grit.sub(0.5).mul(0.003).sub(joint.mul(0.008)).mul(pool.oneMinus()));
    surfaceColour.assign(albedo);
    return vec4(albedo, 1);
  })();
  material.roughnessNode = roughness;
  material.normalNode = Fn(() => bumpedNormal(height, smoothstep(70, 10, eyeDistance()).mul(1.5)))();
  material.emissiveNode = Fn(() => distantLampLight(surfaceColour, LOOK.wet))();
  return material;
}

/** Road paint (vertex-coloured, laid over the road): worn, and wet like the road under it. */
export function createPaintMaterial(mirror: Mirror | null, offset: { factor: number; units: number }): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 0, polygonOffset: true, polygonOffsetFactor: offset.factor, polygonOffsetUnits: offset.units });
  const roughness = property('float', 'PaintRoughness');
  material.colorNode = Fn(() => {
    const p = positionWorld.xz.toVar();
    const wear = smoothstep(0.3, 0.75, fbm(p.mul(1.7), 4)).toVar();
    const grit = vnoise(p.mul(46));
    const worn = vec3(0.07, 0.072, 0.076);
    const albedo = mix(vertexColor().rgb.mul(0.5), worn, wear.mul(0.8)).mul(grit.mul(0.2).add(0.9)).toVar();
    albedo.mulAssign(mix(float(1), float(0.62), LOOK.wet));
    roughness.assign(mix(float(0.7), wear.mul(0.15).add(0.16), LOOK.wet));
    return vec4(albedo, 1);
  })();
  material.roughnessNode = roughness;
  if (mirror) {
    material.aoNode = LOOK.wet.mul(0.94).oneMinus();
    material.emissiveNode = Fn(() => {
      const toEye = normalize(cameraPosition.sub(positionWorld));
      const fresnel = pow(float(1).sub(max(toEye.y, 0)), 5).mul(0.98).add(0.02);
      return mirror.soft.rgb.mul(fresnel).mul(LOOK.wet).mul(0.8);
    })();
  }
  return material;
}
