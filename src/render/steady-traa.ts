/**
 * three's temporal anti-aliasing (TRAANode: the jitter, the velocity, the history) with our own resolve, one that
 * holds still (design doc 5.16.5). three's resolve lets what is thinner than a pixel (far window bars, a narrow wall
 * seen edge-on, a lit window a street away) blink with the jitter: it takes the jittered pixel as the picture's
 * current value and clips the history to one standard deviation of that pixel's neighbours, in linear HDR, where one
 * bright sample outweighs everything. This resolve differs in three ways, each measured on a still camera
 * (lighting-implementation.md, section 7):
 * - the colours are compressed (c / (1 + max c)) before they are compared and blended, and expanded after;
 * - the pixel's current value is rebuilt from its 3 x 3 neighbours, each weighted by how far its jittered sample fell
 *   from this pixel's centre, so a thin thing counts for its share in every frame and not all-or-nothing;
 * - the history is clipped more loosely while nothing moves.
 * It reaches into TRAANode's private fields (REQUIRED_FIELDS; a test fails when a three upgrade renames one).
 */
import { Vector2, type Camera } from 'three';
import type { Node, NodeFrame, TextureNode } from 'three/webgpu';
import { Fn, exp, float, ivec2, max, mix, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import TRAANode from 'three/examples/jsm/tsl/display/TRAANode.js';
import { clipAABB, computeHaltonOffsets, sampleCurrentDepth, samplePreviousDepth } from 'three/examples/jsm/tsl/utils/TAAUtils.js';
import type { N } from '../core/noise-nodes.ts';

export const STEADY = {
  /** How many standard deviations of its neighbourhood the history may stand off, at rest and at full motion. */
  clipAtRest: 1.5,
  clipMoving: 0.75,
  /** Width of the filter that rebuilds the current pixel: weight exp(-sharpness d^2), d in pixels (a Blackman-Harris fit). */
  sharpness: 2.29,
  /** The current frame's least share of the result. */
  minWeight: 0.05,
};

/** TRAANode's private fields this file reads (three r187). */
export const REQUIRED_FIELDS = [
  '_jitterIndex', '_historyRenderTarget', '_resolveMaterial', '_previousDepthNode', '_cameraNearFar',
  '_previousCameraProjectionMatrixInverse', '_previousCameraWorldMatrix', '_cameraWorldMatrixInverse',
] as const;

/** TRAANode's jitter sequence (its own table is private): 32 Halton (2, 3) points in the unit square. */
const HALTON = computeHaltonOffsets(32);

/** Where frame `index`'s samples fell, in pixels from the pixel centre, x right and y down: TRAANode's view offset. */
export function jitterOffset(index: number): [number, number] {
  const point = HALTON[index % HALTON.length]!;
  return [point[0] - 0.5, point[1] - 0.5];
}

const peak = (c: N): N => max(c.r, max(c.g, c.b));
const compress = (c: N): N => c.div(peak(c).add(1));
const expand = (c: N): N => c.div(max(float(1).sub(peak(c)), 1e-3));

type Internals = Record<(typeof REQUIRED_FIELDS)[number], any>;

export class SteadyTRAANode extends TRAANode {
  /** This frame's jitter (jitterOffset), for the resolve. */
  readonly jitter = uniform(new Vector2());

  constructor(beauty: TextureNode, depth: TextureNode, velocity: TextureNode, camera: Camera) {
    super(beauty, depth, velocity, camera);
  }

  override updateBefore(frame: NodeFrame): boolean | undefined {
    // TRAANode moves on to the next jitter after the pipeline has drawn: during it, the index is this frame's.
    const [x, y] = jitterOffset((this as unknown as Internals)._jitterIndex);
    this.jitter.value.set(x, y);
    return super.updateBefore(frame);
  }

  override setup(builder: never): Node {
    // TRAANode's set-up builds its targets and hooks the jitter into the pipeline; only its resolve is replaced.
    const out = (super.setup as (builder: never) => Node)(builder);
    const self = this as unknown as Internals;
    const beauty: N = this.beautyNode;
    const history: N = texture(self._historyRenderTarget.texture);

    self._resolveMaterial.colorNode = Fn(() => {
      const uvNode: N = uv();
      const size: N = beauty.size();
      const texel: N = uvNode.mul(size);

      // As TRAANode: the history is good where its pixel is on screen and nothing was uncovered there.
      const depths = sampleCurrentDepth(this.depthNode, texel, self._cameraNearFar);
      const closest: N = depths.get('closestDepth');
      const farthest: N = depths.get('farthestDepth');
      const offsetUV: N = (this.velocityNode as N).load(depths.get('closestPositionTexel')).xy.mul(vec2(0.5, -0.5));
      const historyUV: N = uvNode.sub(offsetUV);
      const previousDepth: N = samplePreviousDepth(
        self._previousDepthNode, historyUV, self._previousCameraProjectionMatrixInverse, self._previousCameraWorldMatrix,
        self._cameraWorldMatrixInverse, self._cameraNearFar, this.camera,
      );
      const onScreen = historyUV.greaterThanEqual(0).all().and(historyUV.lessThanEqual(1).all());
      const isEdge = farthest.sub(closest).greaterThan(this.edgeDepthDiff);
      const uncovered = closest.sub(previousDepth).greaterThan(this.depthThreshold);
      const valid = onScreen.and(isEdge.or(uncovered.not()));
      const motion: N = uvNode.sub(historyUV).mul(size).length().div(this.maxVelocityLength).saturate();

      // The 3 x 3 neighbourhood, read once: its mean and spread, and the pixel rebuilt from it.
      const m1: N = vec3(0).toVar(), m2: N = vec3(0).toVar(), sum: N = vec3(0).toVar(), weight: N = float(0).toVar();
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          const c: N = compress(beauty.offset(ivec2(x, y)).load(texel).rgb.max(0)).toVar();
          m1.addAssign(c);
          m2.addAssign(c.mul(c));
          // Where this neighbour's sample fell, from this pixel's centre.
          const d: N = vec2(x, y).add(this.jitter);
          const w: N = exp(d.dot(d).mul(-STEADY.sharpness));
          sum.addAssign(c.mul(w));
          weight.addAssign(w);
        }
      }
      const current: N = sum.div(weight);
      const mean: N = m1.div(9);
      const spread: N = m2.div(9).sub(mean.mul(mean)).max(0).sqrt().mul(mix(STEADY.clipMoving, STEADY.clipAtRest, motion.oneMinus().pow2()));
      const low: N = mean.sub(spread), high: N = mean.add(spread);
      const past: N = compress(history.sample(historyUV).rgb.max(0));
      const clipped: N = (clipAABB(vec4(mean, 1), vec4(past, 1), vec4(low, 1), vec4(high, 1)) as N).rgb;
      const share: N = valid.select(float(STEADY.minWeight).add(motion).saturate(), 1);
      return vec4(expand(mix(clipped, current, share)), 1);
    })();
    return out;
  }
}

/** The anti-aliased picture: `beauty` must be a texture node (an rtt or a pass texture). */
export function steadyTraa(beauty: Node, depth: Node, velocity: Node, camera: Camera): SteadyTRAANode {
  return new SteadyTRAANode(beauty as TextureNode, depth as TextureNode, velocity as TextureNode, camera);
}
