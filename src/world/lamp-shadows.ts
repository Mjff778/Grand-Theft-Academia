/**
 * The shadows the nearest street lamps throw (design doc 5.16.6, the ultra tier). All the lamps' maps are the layers of
 * one texture, so that a material spends one of its few texture places on them: first a layer a lamp with what stands
 * still, then the layers in which people and vehicles are drawn on top of a copy of that. lamp-shadow-plan.ts says what
 * is drawn when, lamp-shadow-filter.ts what a pixel makes of it.
 */
import { DepthTexture, LessEqualCompare, LinearFilter, NoBlending, PerspectiveCamera, RenderTarget, Scene, UnsignedShortType, type Object3D } from 'three';
import { NodeMaterial, RendererUtils, type WebGPURenderer } from 'three/webgpu';
import { cameraWorldMatrix, float, If, int, uniform, vec3, vec4 } from 'three/tsl';
import { gpuDevice, gpuTexture } from '../core/gpu.ts';
import type { N } from '../core/noise-nodes.ts';
import { depthMap, movingNoise, PLAIN_SHADOWS, triangleNormal } from '../environment/api.ts';
import { aimLampCamera, LAMP_NEAR, lampShadow, leafLampShadow } from './lamp-shadow-filter.ts';
import { LampShadowPlan, type LitLamp, type Whole } from './lamp-shadow-plan.ts';
import { FINE_LAYERS, MOVER_LAYER } from './layers.ts';

const { resetRendererState, restoreRendererState, resetSceneState, restoreSceneState } = RendererUtils;

export interface LampShadowOptions {
  /** How many lamps there can be, and for how many of them, the nearest, people and vehicles are drawn. */
  lamps: number; movers: number;
  /** The objects of the scene that people and vehicles hang on. */
  whoMoves(): readonly Object3D[];
  whole: Whole;
}

/** Draws depths alone, as three's own shadow maps are drawn (r187 ShadowBaseNode): each object with its own material's position and cut-outs. */
function depthOnly(): NodeMaterial {
  const material = new NodeMaterial();
  material.name = 'lamp-shadow';
  material.colorNode = vec4(0, 0, 0, 1);
  material.blending = NoBlending;
  material.fog = false;
  (material as unknown as { isShadowPassMaterial: boolean }).isShadowPassMaterial = true;
  return material;
}

function lampCamera(...layers: number[]): PerspectiveCamera {
  const camera = new PerspectiveCamera();
  camera.layers.disableAll();
  for (const layer of layers) camera.layers.enable(layer);
  return camera;
}

/** What one pixel makes of a lamp's shadow: the share of its light that arrives, from what the plan says of it (LampShadowPlan.slots), the way to it as the camera sees it, and the light it gives there, in lux. */
export type LampLookup = (slot: N, toLamp: N, light: N) => N;

export class LampShadows {
  readonly plan: LampShadowPlan;
  /** One layer a map. Sixteen bits tell 5 mm apart at the foot of a street light. */
  readonly map: DepthTexture;
  private readonly target: RenderTarget;
  private readonly options: LampShadowOptions;
  private readonly depths: number;
  private readonly texels: N = uniform(1);
  private readonly material = depthOnly();
  /** Trees and furniture are on the layer of the wider still map (fine-casters.ts): the finest one's leaves are smaller than a texel here. */
  private readonly still = lampCamera(0, FINE_LAYERS[1]);
  private readonly moving = lampCamera(MOVER_LAYER);
  /** Never shown: holds who moves by reference, so that drawing them does not go through the whole scene. */
  private readonly movers = new Scene();
  private size = 0;

  constructor(options: LampShadowOptions) {
    this.options = options;
    this.plan = new LampShadowPlan(options.lamps, options.movers);
    this.depths = options.lamps + options.movers;
    const map = new DepthTexture(1, 1, UnsignedShortType, undefined, undefined, undefined, LinearFilter, LinearFilter, undefined, undefined, this.depths);
    map.name = 'lamp-shadows';
    map.compareFunction = LessEqualCompare;
    this.map = map;
    this.target = new RenderTarget(1, 1, { count: 0, depth: this.depths, depthTexture: map });
    this.movers.matrixWorldAutoUpdate = false;
    this.movers.overrideMaterial = this.material;
  }

  get on(): boolean { return this.size > 0; }

  /** The maps' side in texels; 0 for no shadows. A material follows when its shader is made next: the caller sees to that. */
  resize(size: number): void {
    if (size === this.size) return;
    this.size = size;
    const side = Math.max(size, 1), image = this.map.image as { width: number; height: number };
    image.width = image.height = side;
    this.target.setSize(side, side, this.depths);
    this.texels.value = side;
    this.plan.forget();
  }

  /** Once a frame: the lamps that are on, the nearest first, and how far the list reaches (street-lights.ts). */
  follow(lamps: readonly LitLamp[], range: number): void {
    if (this.on) this.plan.follow(lamps, range, this.options.whole);
  }

  /** Draws what this frame's lamps lack. Inside the frame's own render, once everybody is where they are to be seen (light-pool.ts). */
  draw(renderer: WebGPURenderer, scene: Scene): void {
    const { plan, target, size } = this, device = gpuDevice(renderer);
    if (!this.on || !device || plan.still.length + plan.moving.length === 0) return;
    const before = { renderer: resetRendererState(renderer, {} as never), scene: resetSceneState(scene, {} as never) }, updates = scene.matrixWorldAutoUpdate;
    scene.matrixWorldAutoUpdate = false;
    scene.overrideMaterial = this.material;
    (renderer as N).setRenderObjectFunction((object: Object3D, ...rest: unknown[]) => { if (object.castShadow) (renderer as N).renderObject(object, ...rest); });
    const draw = (what: Scene, camera: PerspectiveCamera, { at, site }: LitLamp, layer: number): void => {
      aimLampCamera(camera, at, site.tall ? LAMP_NEAR.tall : LAMP_NEAR.post);
      renderer.setRenderTarget(target, layer);
      renderer.render(what, camera);
    };
    for (const { lamp, layer } of plan.still) draw(scene, this.still, lamp, layer);
    if (plan.moving.length > 0) {
      const texture = gpuTexture(renderer, this.map)!, encoder = device.createCommandEncoder({ label: 'lamp-shadows' });
      for (const { from, to } of plan.moving) {
        encoder.copyTextureToTexture({ texture, origin: { x: 0, y: 0, z: from } }, { texture, origin: { x: 0, y: 0, z: to } }, { width: size, height: size, depthOrArrayLayers: 1 });
      }
      device.queue.submit([encoder.finish()]);
      // Every child knows its true parent, and goes on drawing from there.
      this.movers.children = [...this.options.whoMoves()];
      renderer.autoClear = false;
      for (const { lamp, to } of plan.moving) draw(this.movers, this.moving, lamp, to);
      this.movers.children = [];
    }
    scene.matrixWorldAutoUpdate = updates;
    restoreRendererState(renderer, before.renderer);
    restoreSceneState(scene, before.scene);
    plan.done();
  }

  /** For a material's shader, before it goes through the lamps: what does not differ from lamp to lamp is worked out here. */
  lookup(builder: { material: { userData: Record<string, unknown> } }): LampLookup {
    const plain = builder.material.userData[PLAIN_SHADOWS] === true, { map, texels } = this;
    const turn: N = movingNoise().toVar(), lot: N = movingNoise(3).toVar();
    const step: N = plain ? null : movingNoise(1).toVar(), normal: N = plain ? null : triangleNormal().toVar();
    return (slot, toLamp, light) => {
      const share: N = float(1).toVar();
      If(slot.x.greaterThanEqual(0), () => {
        // Over the ranks where a lamp's people and vehicles come in, as many pixels see them as their share says; a new lot every frame.
        const layer: N = int(lot.lessThan(slot.z).select(slot.y, slot.x)).toVar();
        const way: N = (cameraWorldMatrix as N).mul(vec4(toLamp, 0)).xyz.toVar();
        const maps = depthMap(map, texels, layer), place = { away: vec3(way.x.negate(), way.y, way.z.negate()).toVar(), near: slot.w, texels };
        share.assign(plain ? leafLampShadow(maps, place, { turn }) : lampShadow(maps, { ...place, normal }, { turn, step }, light));
      });
      return share;
    };
  }

  dispose(): void {
    this.target.dispose();
    this.map.dispose();
    this.material.dispose();
  }
}
