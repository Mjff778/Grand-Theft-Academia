/**
 * The key light's shadow (design doc 5.20.7; lighting implementation, section 6), in two maps. The cached 640 m map
 * (environment.ts, SHADOW) holds what stands still and is drawn only when the camera or the light has moved far enough.
 * People and vehicles sit on a layer of their own (MOVER_LAYER) that the cached map does not see; a small map that
 * follows the camera sees that layer only and is drawn every frame. A surface is as dark as the darker of the two, so
 * where both penumbras overlap it is no darker than either. The small map fades out over the outer `fade` of its side,
 * so a shadow leaving it goes softly. The live sky's clouds darken both (live-sky-nodes.ts).
 *
 * At the ultra tier the near part of the cached map is replaced by finer ones of what stands still (still-maps.ts),
 * and every map is filtered softly (shadow-filter.ts). Which of the still maps a pixel reads is drawn by lot over the
 * edge between two, a new lot every frame, so each pixel reads one and the anti-aliasing makes the change gradual.
 *
 * three r187 lets a light's shadow be any node (`light.shadow.shadowNode`, read by AnalyticLightNode when it first sets
 * up the light's shadow): set it before the first frame and every lit material uses it as it is.
 */
import { DirectionalLight } from 'three';
import { ShadowBaseNode, type NodeBuilder, type UniformNode } from 'three/webgpu';
import { Fn, If, clamp, dot, float, lightShadowMatrix, min, mix, normalWorld, shadow, shadowPositionWorld, uniform, vec4 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from './look-uniforms.ts';
import { keyShadowFilter, movingNoise, setSoft } from './shadow-filter.ts';

/**
 * The near map: its offsets (`bias` a share of its depth, `normalBias` metres), the blur of its edges in texels, its
 * depth from `near` to `far` metres with the light standing `distance` metres off its centre, and the share of its
 * side over which it fades out.
 */
export const NEAR_SHADOW = { bias: -0.0001, normalBias: 0.03, radius: 1.5, near: 1, far: 300, distance: 150, fade: 0.15 };
/** How the soft filter looks for people and vehicles: none stands higher than a streetcar, whose half-shadow is 20 cm wide even under a sun at 5 degrees. */
const MOVERS = { samples: 8, widest: 0.2 };
/** The share of a still map's side over which the next takes over. */
const STILL_FADE = 0.1;

/** The key light's shadow: its own cached map, darkened further by the near map of the movers, which fades out over its outer edge. */
export class KeyShadowNode extends ShadowBaseNode {
  /** Never added to the scene; its shadow camera sees MOVER_LAYER only. Placed and asked to draw by the environment. */
  readonly nearLight: DirectionalLight;
  /** Share of the near map's side over which it fades out, from each edge inward. */
  readonly fade: UniformNode<'float', number>;
  /** The lights of the near maps of what stands still, the finest first; `stillMaps` of them are in use. */
  readonly stillLights: readonly DirectionalLight[];
  private inUse = 0;
  private readonly far: N;
  private readonly near: N;
  private readonly still: readonly N[];
  private readonly shade: ((position: N) => N) | null;

  /** `shade`: the share of the light the clouds let through to a point in the world. */
  constructor(key: DirectionalLight, layer: number, shade: ((position: N) => N) | null = null, stillLights: readonly DirectionalLight[] = []) {
    super(key);
    this.shade = shade;
    this.stillLights = stillLights;
    const nearLight = new DirectionalLight();
    nearLight.name = 'near-shadow-light';
    nearLight.castShadow = true;
    const { shadow: near } = nearLight;
    near.bias = NEAR_SHADOW.bias;
    near.normalBias = NEAR_SHADOW.normalBias;
    near.radius = NEAR_SHADOW.radius;
    near.camera.near = NEAR_SHADOW.near;
    near.camera.far = NEAR_SHADOW.far;
    near.camera.updateProjectionMatrix();
    // With a layer other than 0 set, three draws the map with this mask instead of the drawing camera's (r187 ShadowNode.updateShadow).
    near.camera.layers.set(layer);
    // Drawn when the environment asks, once a frame. Left to itself it would be drawn again for the mirror image's camera.
    near.autoUpdate = false;
    for (const { shadow: s } of [key, nearLight, ...stillLights]) (s as { filterNode?: N }).filterNode = keyShadowFilter;
    this.nearLight = nearLight;
    this.fade = uniform(NEAR_SHADOW.fade);
    this.far = shadow(key, key.shadow);
    this.near = shadow(nearLight, nearLight.shadow);
    this.still = stillLights.map((l) => shadow(l, l.shadow));
  }

  get stillMaps(): number { return this.inUse; }

  /**
   * How many of the still maps are looked up; with any, every map is filtered softly. A material follows when its
   * shader is made next, which three does when the lights of the scene have changed: the caller sees to that.
   */
  useStillMaps(count: number): void {
    this.inUse = count;
    for (const { shadow: s } of [this.light as DirectionalLight, ...this.stillLights]) setSoft(s, count > 0);
    setSoft(this.nearLight.shadow, count > 0, MOVERS);
  }

  override setup(builder: NodeBuilder): N {
    return Fn(() => {
      this.setupShadowPosition(builder);
      const position: N = shadowPositionWorld;
      /** How far inside a light's map the point falls: 0 on its edge and outside, 1 from `fade` of its side inward. */
      const inside = (light: DirectionalLight, fade: N): N => {
        const clip: N = lightShadowMatrix(light).mul(vec4(position, 1)).toVar();
        const st: N = clip.xy.div(clip.w).toVar();
        return clamp((min as N)(st.x, st.x.oneMinus(), st.y, st.y.oneMinus()).div(fade), 0, 1);
      };
      const w: N = inside(this.nearLight, this.fade);
      let reaches: N;
      if (this.inUse === 0) reaches = min(this.far, mix(float(1), this.near, w));
      else {
        // The soft filter takes many samples: none of them for what faces away from the light, and none of the movers'
        // map where it is dark already.
        reaches = float(0).toVar();
        If(dot(normalWorld, LOOK.lightDir).greaterThan(0), () => {
          reaches.assign(this.stillShadow(inside));
          If(reaches.greaterThan(0).and(w.greaterThan(0)), () => { reaches.assign(min(reaches, mix(float(1), this.near, w))); });
        });
      }
      return this.shade ? reaches.mul(this.shade(position)) : reaches;
    })();
  }

  /** The shadow of what stands still: from the finest map the point is in. */
  private stillShadow(inside: (light: DirectionalLight, fade: N) => N): N {
    const lot: N = movingNoise(2).toVar(), reaches: N = float(1).toVar();
    const shares: N[] = this.stillLights.slice(0, this.inUse).map((l) => inside(l, float(STILL_FADE)).toVar());
    let chain: N = null;
    shares.forEach((share, i) => {
      const take = (): void => { reaches.assign(this.still[i]); };
      chain = i === 0 ? If(share.greaterThan(lot), take) : chain.ElseIf(share.greaterThan(lot), take);
    });
    chain.Else(() => { reaches.assign(this.far); });
    return reaches;
  }

  /** The maps are drawn by their own nodes; this one draws nothing (left out, three warns "Abstract function" every render). */
  override updateBefore(): undefined {
    return undefined;
  }

  override dispose(): void {
    this.far.dispose();
    this.near.dispose();
    for (const s of this.still) s.dispose();
    super.dispose();
  }
}
