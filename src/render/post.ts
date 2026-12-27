/**
 * From the lit scene to the screen (design doc 5.16.5):
 * scene (colour, normal, velocity, depth) -> ambient occlusion on the unlit parts -> the air (air.ts, half resolution,
 * blurred) -> temporal anti-aliasing (steady-traa.ts) -> bloom -> exposure, tone curve, colour grade, vignette.
 */
import { MaterialBlending, type DepthTexture, type DirectionalLight, type Texture } from 'three';
import { BlendMode, RenderPipeline, type Node, type WebGPURenderer } from 'three/webgpu';
import {
  Fn, acesFilmicToneMapping, agxToneMapping, colorToDirection, directionToColor, float, fract, length, luminance, max, min, mix, mrt, normalView, output, pass,
  rtt, sRGBTransferOETF, sample, screenCoordinate, screenSize, smoothstep, time, uv, vec2, vec3, vec4, velocity,
} from 'three/tsl';
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { gaussianBlur } from 'three/examples/jsm/tsl/display/GaussianBlurNode.js';
import { ao } from 'three/examples/jsm/tsl/display/GTAONode.js';
import { hash12, type N } from '../core/noise-nodes.ts';
import type { QualityQuery, QualitySettings } from '../core/quality.ts';
import type { RenderBackend } from '../core/render-readout.ts';
import type { PostFactory, Stage } from '../core/stage.ts';
import { LOOK } from '../environment/api.ts';
import { airNode } from './air.ts';
import { steadyTraa } from './steady-traa.ts';

/**
 * The brightest a pixel counts for in the bloom, scene-linear luminance: about a lit street-lamp lens. The sun's disc
 * is several times brighter: seen directly (down a street, a little before sunset) it would bloom the whole middle of
 * the picture white.
 */
export const BLOOM_CEILING = 20;
/** Bloom radius and threshold; the threshold is a brightness on screen, tuned at exposure BLOOM_TUNED_EXPOSURE. */
export const BLOOM = { radius: 0.75, threshold: 1.6 };
const BLOOM_TUNED_EXPOSURE = 0.58;
/** Ambient occlusion: radius and thickness in metres (drawn at the tier's `aoScale` of the resolution). */
export const AO = { radius: 1.8, thickness: 1.4 };
/** The air is drawn at this share of the resolution, then blurred. */
export const AIR = { resolutionScale: 0.5, blur: 2.5 };

/** Parts of the pipeline that can be left out (the bench's comparisons; a backend that cannot run them). */
export interface Fx { air: boolean; ao: boolean; bloom: boolean; grade: boolean }
export const ALL_FX: Fx = { air: true, ao: true, bloom: true, grade: true };

/**
 * What the backend can run. The WebGL 2 fallback draws without the air and the ambient occlusion: it is there so the
 * game still starts where WebGPU is missing (and for the headless smoke test, in software), not to carry the look.
 */
export function fxFor(backend: RenderBackend): Fx {
  return backend === 'webgpu' ? ALL_FX : { ...ALL_FX, air: false, ao: false };
}

/**
 * A RenderPipeline that also disposes the nodes it built. RenderPipeline.dispose frees only its own quad material,
 * not the render targets of the scene pass, the occlusion, the air, bloom or TRAA; a tier switch must free them.
 */
export class OwningRenderPipeline extends RenderPipeline {
  /** In the order built: scene pass, then occlusion, the air's texture and its blur, the texture TRAA reads, TRAA, bloom. */
  readonly owned: readonly Node[];

  constructor(renderer: WebGPURenderer, outputNode: Node, owned: readonly Node[]) {
    super(renderer, outputNode);
    this.owned = owned;
  }

  override dispose(): void {
    super.dispose();
    for (const node of this.owned) node.dispose();
  }
}

/**
 * One MRT for every build of the pipeline. The renderer keys its render contexts by the MRT node's id and never frees
 * them, and every mesh's render object is keyed by its render context: a new MRT per rebuild would leave a full set
 * of render objects behind on every tier switch or camera change.
 *
 * The normal and motion targets blend as each material does, like the colour. Opaque materials do not blend, so they
 * write all three as before. An additive glow would by default overwrite the two over its whole square (the renderer
 * takes each target's blending from this MRT alone, never from a material's own `mrtNode`), and the ambient occlusion
 * would darken that square; blended additively, the zeros it gives them (core/glow-nodes.ts) keep what is there.
 */
const AS_MATERIAL = new BlendMode(MaterialBlending);
const SCENE_MRT = mrt({ output, normal: directionToColor(normalView), velocity })
  .setBlendMode('normal', AS_MATERIAL)
  .setBlendMode('velocity', AS_MATERIAL);

/**
 * The neutral film (LOOK.neutral 1), for light that brings its own colours from the live sky. `vibrance`: how much more
 * colour it gives to what has little of its own; bricks and leaves, which have plenty, stay as they are. Set so that the
 * evening skies hold as much colour as those in some seventy photos. `overlap`: a camera's red, green and blue each take
 * in some of the others' light, so even the last red of the sun comes out coral, not as pure red.
 */
export const NEUTRAL_FILM = { vibrance: 0.75, overlap: 0.16 };

/** Exposure, tone curve and grade: scene-linear in, display (sRGB-encoded) out. */
function film(input: N, graded: boolean): N {
  return Fn(() => {
    const { neutral } = LOOK;
    const hdr: N = max(input.rgb, vec3(0)).mul(LOOK.exposure).toVar();
    hdr.assign(mix(hdr, vec3(hdr.r.add(hdr.g).add(hdr.b).div(3)), neutral.mul(NEUTRAL_FILM.overlap)));
    // ACES keeps the fire in the oranges; AgX rolls highlights off to white. A mix of the two.
    const col: N = (mix as N)((acesFilmicToneMapping as N)(hdr, float(1)), (agxToneMapping as N)(hdr, float(1)), LOOK.agxMix).toVar();
    if (graded) {
      const l: N = luminance(col).toVar();
      // Cool shadows, warm highlights; hardly any of either on the neutral film.
      const cool = mix(vec3(0.84, 0.99, 1.12), vec3(0.98, 1.0, 1.02), neutral), warm = mix(vec3(1.06, 1.0, 0.91), vec3(1.01, 1.0, 0.985), neutral);
      col.mulAssign(mix(cool, warm, smoothstep(0.04, 0.6, l)));
      // A little more contrast in the middle.
      col.assign(mix(col, col.mul(col).mul(float(3).sub(col.mul(2))), 0.24));
      // Blacks never quite reach zero, and lean blue; the neutral film's are black.
      col.assign(mix(col.mul(0.985).add(vec3(0.007, 0.009, 0.013)), col, neutral));
      const most: N = max(col.r, max(col.g, col.b)), least: N = min(col.r, min(col.g, col.b));
      const colourful: N = most.sub(least).div(max(most, 1e-4));
      const more: N = neutral.mul(NEUTRAL_FILM.vibrance).mul(float(1).sub(smoothstep(0.2, 0.8, colourful)));
      col.assign(mix(vec3(luminance(col)), col, (LOOK.saturation as N).add(more)));
      const aspect = screenSize.x.div(screenSize.y);
      const fromCentre = length(uv().sub(0.5).mul(vec2(aspect, 1)).mul(vec2(0.85, 1)));
      col.mulAssign(float(1).sub(LOOK.vignette.mul(smoothstep(0.25, 0.95, fromCentre))));
    }
    const display: N = (sRGBTransferOETF as N)(col.clamp(0, 1)).toVar();
    if (graded) {
      // Grain, off by default (LOOK.grain 0). Added after the display encoding: added before it, the encoding
      // multiplies it several times over in the shadows and it reads as flickering black specks.
      const seed: N = screenCoordinate.add(fract(time.mul(vec2(7.31, 3.17))).mul(vec2(311.7, 173.3)));
      const noise = hash12(seed).add(hash12(seed.add(57.3))).sub(1);
      display.addAssign(noise.mul(LOOK.grain));
    }
    return vec4(display.clamp(0, 1), 1);
  })();
}

/**
 * The pipeline for these settings. `light` is the environment's key light: the air reads its shadow map, which exists
 * once the scene has been rendered with the light in it, so the factory renders the scene once, plainly, when it does
 * not exist yet. Without a shadow map even then, the air is left out. `onLit` is told, whenever a pipeline is built,
 * which texture holds its lit picture before the film (for the light meter, picture-meter.ts).
 */
export function createPostFactory(settings: QualitySettings, light: DirectionalLight, fx: Fx = ALL_FX, onLit?: (picture: Texture) => void): PostFactory {
  return (renderer, scene, camera) => {
    const scenePass = pass(scene, camera);
    scenePass.setMRT(SCENE_MRT);
    const owned: Node[] = [scenePass];
    const colour: N = scenePass.getTextureNode('output');
    const depth: N = scenePass.getTextureNode('depth');
    let beauty: N = colour;

    if (fx.ao && settings.aoSamples > 0) {
      const normalTexture: N = scenePass.getTextureNode('normal');
      const sceneNormal = sample((st: N) => colorToDirection(normalTexture.sample(st)));
      const aoPass = ao(depth, sceneNormal, camera);
      aoPass.resolutionScale = settings.aoScale;
      aoPass.samples.value = settings.aoSamples;
      aoPass.radius.value = AO.radius;
      aoPass.thickness.value = AO.thickness;
      owned.push(aoPass);
      const aoTexture: N = aoPass.getTextureNode();
      const lit = beauty;
      beauty = Fn(() => {
        const c: N = lit.rgb.toVar();
        // Occlusion belongs to ambient light: keep it off surfaces the sun is on.
        const bright = smoothstep(0.18, 0.9, luminance(c).mul(LOOK.exposure));
        const a = mix(float(1), aoTexture.r, LOOK.aoStrength.mul(float(1).sub(bright.mul(0.8))));
        // The tuned film's shadows lean blue: there the occlusion takes less of the blue.
        return vec4(c.mul(mix(vec3(a), vec3(1), mix(vec3(0, 0.03, 0.07), vec3(0), LOOK.neutral))), 1);
      })();
    }

    if (fx.air && settings.airSteps > 0) {
      let shadowMap: DepthTexture | null = light.shadow.map?.depthTexture ?? null;
      if (!shadowMap) {
        renderer.render(scene, camera);
        shadowMap = light.shadow.map?.depthTexture ?? null;
      }
      if (shadowMap) {
        const air = rtt(airNode(depth, camera, light, shadowMap, settings.airSteps), null, null, { resolutionScale: AIR.resolutionScale });
        const soft: N = gaussianBlur(air, null, AIR.blur);
        owned.push(air, soft);
        const lit = beauty;
        beauty = Fn(() => {
          const a: N = soft.toVar();
          return vec4(lit.rgb.mul(a.a).add(a.rgb), 1);
        })();
      } else {
        console.warn('post: the key light has no shadow map; drawing without the air');
      }
    }

    // TRAA reads its input as a texture: the picture so far is rendered to one.
    const lit = rtt(beauty);
    onLit?.(lit.renderTarget!.texture);
    const resolved: N = steadyTraa(lit, depth, scenePass.getTextureNode('velocity'), camera);
    owned.push(lit, resolved);

    // Bloom comes after the anti-aliasing: taken from the jittered frame, every bright thing thinner than a pixel
    // would bloom in some frames and not in others, and the bloom spreads that flicker over the pixels around it.
    let withGlow: N = resolved;
    if (fx.bloom) {
      // The threshold is a brightness on screen, so the bloom sees the picture as exposed.
      const exposed = LOOK.exposure.div(BLOOM_TUNED_EXPOSURE);
      const steady = resolved;
      const source: N = Fn(() => {
        const c: N = steady.rgb.toVar();
        return vec4(c.mul(min(float(1), float(BLOOM_CEILING).div(max(luminance(c), 1e-4)))).mul(exposed), 1);
      })();
      const glow = bloom(source, 1, BLOOM.radius, BLOOM.threshold);
      glow.strength = LOOK.bloom as N;
      owned.push(glow);
      const sum = resolved.rgb.add((glow as N).rgb.div(exposed));
      withGlow = vec4(sum, 1);
    }

    // The film does the tone mapping and the display encoding itself.
    const pipeline = new OwningRenderPipeline(renderer, film(withGlow, fx.grade), owned);
    pipeline.outputColorTransform = false;
    return pipeline;
  };
}

/**
 * Follows the store: setPost and setMaxPixelRatio on every change, with what the stage's backend can run.
 * `onLit` as in createPostFactory. Returns the unsubscribe function. For the game's render module and the labs.
 */
export function installPost(stage: Pick<Stage, 'setPost' | 'setMaxPixelRatio' | 'backend'>, store: QualityQuery, light: DirectionalLight, onLit?: (picture: Texture) => void): () => void {
  return store.subscribe((_tier, settings) => {
    stage.setPost(createPostFactory(settings, light, fxFor(stage.backend), onLit));
    stage.setMaxPixelRatio(settings.maxPixelRatio);
  });
}
