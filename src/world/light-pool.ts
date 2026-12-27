/**
 * Many small point lights as one light of the scene, costing only what they light. three writes every PointLight of the
 * scene into the shader of every lit material and runs the whole surface lighting for each at every pixel, also where
 * it adds nothing: beyond its `distance`, or with intensity 0 (the street lamps by day). Ten of them cost about 4 ms a
 * frame on a MacBook Air M2 at noon. The pool is one loop over the lights that are on just now, and leaves out the
 * pixels each does not reach; the light that arrives is three's own (directPointLight), so the picture is the same.
 * Lights going on and off change a count, not a shader. A pool may have shadows (lamp-shadows.ts, the ultra tier).
 */
import { Light, Vector4, type Camera, type PointLight, type Scene } from 'three';
import { AnalyticLightNode, type NodeFrame, type WebGPURenderer } from 'three/webgpu';
import { If, Loop, directPointLight, dot, float, int, normalView, positionView, renderGroup, sqrt, uniform, uniformArray, vec3 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import type { LampShadows } from './lamp-shadows.ts';

/** The fall-off with distance of every light in a pool (PointLight's `decay`). */
export const POOL_DECAY = 2;

/**
 * The lights that are on, as the shader reads them: colour times intensity (rgb), and where each stands as `camera`
 * sees it (xyz) with its reach (w). Returns how many there are. The slots' positions are in the world. `more`: something
 * else known of each slot, given in the same order as the lights.
 */
export function packPool(slots: readonly PointLight[], camera: Pick<Camera, 'matrixWorldInverse'>, colours: Vector4[], places: Vector4[], more?: { of: readonly Vector4[]; to: Vector4[] }): number {
  let count = 0;
  for (const [i, slot] of slots.entries()) {
    if (!slot.visible || slot.intensity <= 0) continue;
    const { r, g, b } = slot.color;
    colours[count]!.set(r * slot.intensity, g * slot.intensity, b * slot.intensity, 0);
    const { x, y, z } = slot.position;
    places[count]!.set(x, y, z, 1).applyMatrix4(camera.matrixWorldInverse);
    places[count]!.w = slot.distance;
    if (more) more.to[count]!.copy(more.of[i]!);
    count++;
  }
  return count;
}

class LightPoolNode extends AnalyticLightNode<LightPool> {
  private readonly colours: Vector4[];
  private readonly places: Vector4[];
  private readonly shades: Vector4[];
  private readonly coloursNode: N;
  private readonly placesNode: N;
  private readonly shadesNode: N;
  private readonly countNode: N = (uniform(0, 'int') as N).setGroup(renderGroup);

  constructor(light: LightPool) {
    super(light);
    this.colours = light.slots.map(() => new Vector4());
    this.places = light.slots.map(() => new Vector4());
    this.shades = light.slots.map(() => new Vector4());
    this.coloursNode = (uniformArray(this.colours, 'vec4') as N).setGroup(renderGroup);
    this.placesNode = (uniformArray(this.places, 'vec4') as N).setGroup(renderGroup);
    this.shadesNode = (uniformArray(this.shades, 'vec4') as N).setGroup(renderGroup);
    // Once a render and not once a frame: the places are the camera's, and the mirror image has a camera of its own.
    this.updateType = 'render';
    this.updateBeforeType = 'frame';
  }

  override setup(builder: N): null {
    // three starts these two sums where they are first used. They must start before the loop, also when the pool is the
    // scene's first light: started inside it, they would go back to zero for every light.
    const { directDiffuse, directSpecular } = builder.context.reflectedLight;
    directDiffuse.addAssign(vec3(0));
    directSpecular.addAssign(vec3(0));
    const surface: N = builder.context.positionView ?? positionView;
    const { shadows } = this.light!, lookup = shadows?.on && builder.object.receiveShadow ? shadows.lookup(builder) : null;
    Loop({ start: int(0), end: this.countNode, type: 'int' }, ({ i }: { i: N }) => {
      const place: N = this.placesNode.element(i).toVar();
      const lightVector: N = place.xyz.sub(surface).toVar();
      If(lightVector.dot(lightVector).lessThan(place.w.mul(place.w)), () => {
        let color: N = vec3(this.coloursNode.element(i).xyz);
        if (lookup) {
          color = color.toVar();
          // What faces away from a lamp is dark without looking.
          const facing: N = dot(normalView, lightVector).toVar(), d2: N = lightVector.dot(lightVector);
          If(facing.greaterThan(0), () => { color.mulAssign(lookup(this.shadesNode.element(i).toVar(), lightVector, color.r.mul(facing).div(d2.mul(sqrt(d2))))); });
        }
        const data = (directPointLight as N)({ color, lightVector, cutoffDistance: place.w, decayExponent: float(POOL_DECAY) });
        builder.lightsNode.setupDirectLight(builder, this, data);
      });
    });
    return null;
  }

  override update(frame: NodeFrame): undefined {
    const { slots, shadows } = this.light!;
    this.countNode.value = packPool(slots, (frame as unknown as { camera: Camera }).camera, this.colours, this.places, shadows?.on ? { of: shadows.plan.slots, to: this.shades } : undefined);
  }

  /** The maps are drawn from here, as three draws its own: inside the render that needs them, when everything in the scene has its place. */
  override updateBefore(frame: NodeFrame): undefined {
    const { renderer, scene } = frame as unknown as { renderer: WebGPURenderer & { _precompilationState: unknown }; scene: Scene };
    if (renderer._precompilationState === null) this.light!.shadows?.draw(renderer, scene);
  }
}

/**
 * Goes into the scene once, in place of its `slots`: PointLights that are not in the scene themselves and are used for
 * their colour, intensity, world position, `distance` (which they must have) and `visible`. Casts no shadow unless it is
 * given `shadows`, whose plan (lamp-shadow-plan.ts) then has the lights in the order of the slots.
 */
export class LightPool extends Light {
  readonly slots: readonly PointLight[];
  readonly shadows: LampShadows | null;

  constructor(slots: readonly PointLight[], shadows: LampShadows | null = null) {
    super();
    this.slots = slots;
    this.shadows = shadows;
  }
}
LightPool.registerNode(LightPoolNode as never);
