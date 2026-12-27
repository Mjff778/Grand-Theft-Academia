/**
 * The one material of all street furniture (design doc 5.21): colour, roughness and metalness come with the vertices
 * (shapes.ts), the place, the tint and the pose with the instance (near-instances.ts). Wood and soil are broken up by
 * noise up close; rain darkens what faces the sky and makes it shine.
 */
import { MeshStandardNodeMaterial, PhysicalLightingModel } from 'three/webgpu';
import { abs, attribute, cameraViewMatrix, clamp, float, Fn, If, mix, normalWorldGeometry, positionGeometry, smoothstep, varying, vec2, vec3, vec4 } from 'three/tsl';
import { vnoise, type N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import { instancePosition, type Growth } from '../near-instances.ts';
import { eyeDistance } from '../surface-nodes.ts';

/** The name of the street lights' pool of real lights (street-lights.ts). */
export const LAMP_POOL_NAME = 'lamp-pool';

/**
 * A street light's LEDs shine down and out, not sideways: a lamp's own arm, head and the top of its pole, about as high
 * as the light, get none of it. The real lights are points that shine every way, so the cut-off is made here, on what
 * stands higher than `CUTOFF_FROM` (`high`, 0 to 1): benches, bins and bikes along the street are lit as the paving is.
 */
class StreetLightCutoff extends PhysicalLightingModel {
  private readonly high: N;

  constructor(high: N) {
    super();
    this.high = high;
  }

  override direct(input: N, builder: N): void {
    if (input.lightNode?.light?.name === LAMP_POOL_NAME) {
      const up: N = (cameraViewMatrix as N).mul(vec4(0, 1, 0, 0)).xyz;
      const cut: N = mix(float(1), smoothstep(0.3, 0.85, input.lightDirection.dot(up)), this.high);
      input = { ...input, lightColor: input.lightColor.mul(cut) };
    }
    super.direct(input, builder);
  }
}

/** Metres over its foot from which a part of a placed model is cut off from the street lights' sideways light. */
export const CUTOFF_FROM = [2, 3] as const;

class FurnitureMaterial extends MeshStandardNodeMaterial {
  high: N = float(1);

  override setupLightingModel(): PhysicalLightingModel {
    return new StreetLightCutoff(this.high);
  }
}

/**
 * `placed` false is for geometry already standing in the world (the casters). `grow` thickens thin parts with distance
 * (near-instances.ts), for the lamp posts, which are drawn much farther out than the rest.
 */
export function createFurnitureMaterial(placed = true, grow?: Growth): MeshStandardNodeMaterial {
  const material = new FurnitureMaterial();
  material.name = placed ? (grow ? 'street-furniture-posts' : 'street-furniture') : 'street-furniture-casters';
  const surface: N = attribute('surface', 'vec4');
  const tint: N = placed ? attribute('tint', 'vec4') : null, pose: N = placed ? attribute('pose', 'vec4') : null;
  if (placed) {
    material.positionNode = instancePosition('thin', grow);
    material.high = varying(smoothstep(CUTOFF_FROM[0], CUTOFF_FROM[1], positionGeometry.y));
  }
  const vertexColour: N = attribute('color', 'vec3');
  // One bench is a little greyer than the next.
  const own: N = (varying as N)(placed ? (mix(vertexColour, tint.xyz, surface.z) as N).mul(pose.w.mul(0.2).add(0.9)) : vertexColour);
  const soaked = (): N => LOOK.wet.mul(smoothstep(0.25, 0.9, normalWorldGeometry.y));
  material.colorNode = Fn(() => {
    const colour: N = own.toVar();
    const grain: N = varying(surface.w);
    If(abs(grain).greaterThan(0.05), () => {
      const p: N = positionGeometry;
      const near = smoothstep(14, 4, eyeDistance()).toVar();
      const seed: N = placed ? (varying(pose.w) as N).mul(40) : float(0);
      // Along x: the grain of a slat, each slat its own. Otherwise: chips and crumbs.
      const streak = vnoise(vec2(p.x.mul(3).add(seed), p.y.add(p.z).mul(95))).mul(0.5).add(vnoise(vec2(p.x.mul(1.3).add(seed), p.y.sub(p.z).mul(22)))).sub(0.75).mul(0.75);
      const crumbs = vnoise(p.xz.mul(34).add(seed)).mul(0.6).add(vnoise(vec2(p.x.add(p.z).mul(21), p.x.sub(p.z).mul(55)))).sub(0.8).mul(1.1);
      colour.mulAssign(mix(crumbs, streak, smoothstep(0.1, -0.1, grain)).mul(near).add(1).max(0.15));
    });
    return vec3(colour.mul(soaked().mul(0.28).oneMinus()));
  })();
  material.metalnessNode = varying(surface.y);
  material.roughnessNode = Fn(() => {
    const dry: N = varying(surface.x);
    return clamp(mix(dry, dry.mul(0.5), soaked()), 0.12, 1);
  })();
  return material;
}
