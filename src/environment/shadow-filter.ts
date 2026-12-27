/**
 * The key light's shadow filters (design doc 5.16.5). Set `keyShadowFilter` as `light.shadow.filterNode` before the
 * first frame; it filters a map in one of two ways:
 * - steady (every tier): three's PCFShadowFilter (r187), five comparisons on a disc turned by a noise, with one
 *   difference. three's noise is the same every frame, so the anti-aliasing cannot average it and it stays on the
 *   ground as hatching; here it moves with every frame.
 * - soft (`setSoft`, the ultra tier): a shadow whose edge is as wide as the sun makes it, sharp where a thing stands on
 *   the ground and softer the higher up what casts it (sunShadow).
 */
import type { DepthTexture, LightShadow, Material } from 'three';
import {
  Fn, If, Loop, abs, add, cameraViewMatrix, clamp, cos, cross, dot, float, floor, frameId, interleavedGradientNoise, ivec2, max, min, normalFlat, normalize, reference, renderGroup,
  screenCoordinate, sin, sqrt, step as tslStep, texture, textureLoad, uniform, vec2, vec3, vec4, vogelDiskSample,
} from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from './look-uniforms.ts';

interface FilterInputs { depthTexture: DepthTexture; shadowCoord: N; shadow: LightShadow }

/** What the filters read of a shadow, one set of uniforms each, whichever materials it is looked up in. */
interface ShadowSize { mapSize: N; radius: N; span: N; depth: N }
const sizes = new WeakMap<LightShadow, ShadowSize>();
function sizeOf(shadow: LightShadow): ShadowSize {
  let own = sizes.get(shadow);
  if (!own) {
    // The key light's shadow cameras are orthographic.
    const camera = shadow.camera as unknown as { left: number; right: number; near: number; far: number };
    const metres = (of: () => number): N => (uniform(of()) as N).setGroup(renderGroup).onRenderUpdate(of);
    own = {
      mapSize: (reference('mapSize', 'vec2', shadow) as N).setGroup(renderGroup), radius: (reference('radius', 'float', shadow) as N).setGroup(renderGroup),
      span: metres(() => camera.right - camera.left), depth: metres(() => camera.far - camera.near),
    };
    sizes.set(shadow, own);
  }
  return own;
}

/** A noise in [0, 1) that is another one every frame: interleaved gradient noise, its pattern moved by a step that never lines up. `other` gives a second one. */
export const movingNoise = (other = 0): N => interleavedGradientNoise(screenCoordinate.xy.add(vec2(float(frameId).mod(16).mul(5.588).add(other * 47.3), float(frameId).mod(9).mul(3.17).add(other * 91.7))));

/** Half the width of the sun, and of the moon, as a slope: for every metre between what casts a shadow and what catches it, its edge is this much soft to either side. */
export const SUN_SLOPE = 0.00465;

/**
 * The soft shadow's numbers: samples that look for what casts, and that soften its edge, both taken four at a time (a
 * graphics card waits as long for one as for four); how sharp an edge may be, texels; how near the surface a caster is
 * still the surface itself, metres; how flat the light may graze a surface whose slope is followed, and how far, metres.
 */
const SOFT = { search: 16, filter: 24, sharpest: 0.75, least: 0.012, graze: 0.05, follow: 2 };
/** The widest half-shadow looked for, metres: that of a tower 260 m off. */
const WIDEST = 1.2;
const TURN = Math.PI * 2, GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** A shadow map to read at four places at once, `s` and `t` the coordinates of each: the depths there, and the shares of the texels round them that do not stand before the depths `z`. */
export interface DepthMap { load(s: N, t: N): N; compare(s: N, t: N, z: N): N }

/**
 * The share of the sun that reaches a point, from a map drawn from where the sun stands (percentage-closer soft
 * shadows): first the mean distance of what stands before the sun's disc as seen from there, then the light past it
 * over the disc's image at that distance. `at` is the point's place and depth in the map; `metres` the map's side in
 * texels and its side and depth in metres; `surface` the plane the point is on, whichever way its normal looks, which
 * a large image would else find in its own way; `grain` two noises in [0, 1). `look`: how many samples search, a
 * multiple of four, and how far, metres.
 */
export function sunShadow(
  map: DepthMap, at: { st: N; z: N }, metres: { texels: N; span: N; depth: N }, surface: { normal: N; light: N }, grain: { turn: N; step: N },
  look: { samples: number; widest: number } = { samples: SOFT.search, widest: WIDEST },
): N {
  const { span, depth } = metres, { normal, light } = surface;
  const texel: N = span.div(metres.texels).toVar(), z: N = at.z.toVar(), turn: N = grain.turn.mul(TURN).toVar();
  // Across the light as its camera sees it (Object3D.lookAt with y up).
  const right: N = normalize(cross(vec3(0, 1, 0), light)).toVar(), up: N = cross(light, right).toVar();
  const facing: N = dot(normal, light).toVar();
  /** Metres farther from the light the surface lies for every metre to the right and up across it. */
  const slope: N = vec2(dot(normal, right), dot(normal, up)).mul(facing.lessThan(0).select(-1, 1)).div(max(abs(facing), SOFT.graze)).toVar();
  /** What the slope makes of a texel's width. */
  const step: N = abs(slope.x).add(abs(slope.y)).mul(texel).toVar();
  /** Four places `r` metres off, in the directions `a`: their offsets to the right and up, their coordinates, and how much farther the surface lies there. */
  const round = (r: N, a: N): { s: N; t: N; deeper: N } => {
    const x: N = cos(a).mul(r).toVar(), y: N = sin(a).mul(r).toVar();
    return { s: x.div(span).add(at.st.x), t: y.div(span).negate().add(at.st.y), deeper: x.mul(slope.x).add(y.mul(slope.y)) };
  };
  const NEXT: N = vec4(0, 1, 2, 3);

  const reach: N = min(z.mul(depth).mul(SUN_SLOPE), look.widest).add(texel).toVar();
  const far: N = float(0).toVar(), found: N = float(0).toVar();
  /** How near the middle light was seen, metres. */
  const open: N = float(look.widest * 2).toVar();
  Loop(look.samples / 4, ({ i }: { i: N }) => {
    // Denser toward the middle, where near and small casters are.
    const k: N = float(i).mul(4).add(NEXT).toVar(), share: N = k.add(grain.step).div(look.samples).toVar(), r: N = share.mul(share).mul(reach).toVar();
    const { s, t, deeper } = round(r, k.mul(GOLDEN).add(turn));
    const gap: N = z.sub(map.load(s, t)).mul(depth).add(deeper).toVar();
    // It counts when it stands before the surface, and before the sun's disc.
    const casts: N = tslStep(step.mul(0.6).add(SOFT.least), gap).mul(tslStep(r, gap.mul(SUN_SLOPE).add(texel))).toVar();
    far.addAssign(dot(gap, casts));
    found.addAssign(dot(casts, vec4(1)));
    const clear: N = r.add(casts.mul(look.widest * 2)).toVar();
    open.assign((min as N)(open, clear.x, clear.y, clear.z, clear.w));
  });

  // Nothing found, the middle included: the whole sun is seen.
  const lit: N = found.lessThan(0.5).select(float(SOFT.filter), float(0)).toVar();
  If(found.greaterThan(0.5), () => {
    const radius: N = max(far.div(found).mul(SUN_SLOPE), texel.mul(SOFT.sharpest)).toVar();
    const add = (k: N): void => {
      const { s, t, deeper } = round(sqrt(k.add(0.5).div(SOFT.filter)).mul(radius).toVar(), k.mul(GOLDEN).add(turn));
      lit.addAssign(dot(map.compare(s, t, clamp(deeper, -SOFT.follow, SOFT.follow).sub(step).sub(SOFT.least).div(depth).add(z)), vec4(1)));
    };
    // Every third first: where none of those sees light, and the search saw none within the image either, there is none.
    Loop(SOFT.filter / 12, ({ i }: { i: N }) => { add(float(i).mul(4).add(NEXT).mul(3).toVar()); });
    If(lit.greaterThan(0).or(open.lessThan(radius)), () => {
      Loop(SOFT.filter / 6, ({ i }: { i: N }) => { add(floor(float(i).mul(4).add(NEXT).mul(1.5)).add(1).toVar()); });
    });
  });
  return lit.div(SOFT.filter);
}

const soft = new WeakSet<LightShadow>();
const looks = new WeakMap<LightShadow, { samples: number; widest: number }>();
/** Whether a shadow is filtered softly from now on: materials follow when their shaders are made next. `look`: sunShadow's, for a map in which nothing stands high. */
export function setSoft(shadow: LightShadow, on: boolean, look?: { samples: number; widest: number }): void {
  if (on) soft.add(shadow);
  else soft.delete(shadow);
  if (look) looks.set(shadow, look);
}
export const isSoft = (shadow: LightShadow): boolean => soft.has(shadow);

function steadyLookup({ depthTexture, shadowCoord, shadow }: FilterInputs): N {
  const { mapSize, radius } = sizeOf(shadow);
  const reach = radius.mul(vec2(1).div(mapSize));
  const phi = movingNoise().mul(Math.PI * 2);
  const at = (i: number): N => (texture(depthTexture, shadowCoord.xy.add((vogelDiskSample as N)(i, 5, phi).mul(reach))) as N).compare(shadowCoord.z);
  return (add as N)(at(0), at(1), at(2), at(3), at(4)).mul(1 / 5);
}

/** A shadow map of three's as a filter reads it: `texels` its side; `layer` which one, for an array of maps. */
export function depthMap(depthTexture: DepthTexture, texels: N, layer?: N): DepthMap {
  const four = (read: (axis: 'x' | 'y' | 'z' | 'w') => N): N => vec4(read('x'), read('y'), read('z'), read('w'));
  const of = (lookup: N): N => (layer === undefined ? lookup : lookup.depth(layer));
  return {
    load(s, t) {
      const last = texels.sub(1), x: N = clamp(s.mul(texels), 0, last).toVar(), y: N = clamp(t.mul(texels), 0, last).toVar();
      return four((k) => float(of(textureLoad(depthTexture, ivec2(x[k], y[k])))));
    },
    compare(s, t, z) {
      const x: N = s.toVar(), y: N = t.toVar(), at: N = z.toVar();
      return four((k) => of(texture(depthTexture, vec2(x[k], y[k]))).compare(at[k]));
    },
  };
}

/** The normal, in the world, of the triangle drawn: a shaded normal is bent by the bumps drawn on it, and a leaf's by its crown. */
export const triangleNormal = (): N => (normalFlat as N).transformNormalByInverseViewMatrix(cameraViewMatrix);

function softLookup({ depthTexture, shadowCoord, shadow }: FilterInputs): N {
  const { mapSize, span, depth } = sizeOf(shadow), texels: N = mapSize.x, map = depthMap(depthTexture, texels), normal = triangleNormal();
  return sunShadow(map, { st: shadowCoord.xy, z: shadowCoord.z }, { texels, span, depth }, { normal, light: LOOK.lightDir }, { turn: movingNoise(), step: movingNoise(1) }, looks.get(shadow));
}

/** A material whose surface is too small and restless for its shadows' edges to be seen (leaves) says so in its userData: it gets the steady lookup at every tier. */
export const PLAIN_SHADOWS = 'plainShadows';

export const keyShadowFilter: N = /*@__PURE__*/ (Fn as N)((inputs: FilterInputs, builder: { material: Material }) =>
  (soft.has(inputs.shadow) && !builder.material.userData[PLAIN_SHADOWS] ? softLookup(inputs) : steadyLookup(inputs)));
