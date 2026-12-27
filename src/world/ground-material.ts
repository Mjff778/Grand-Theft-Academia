/**
 * The materials of the play area's ground meshes (design doc 5.19), one per level: road level (road, lane, parking,
 * water), which shows the mirror image, and the ground on the terrain (every other kind, the kerbs included), which
 * does not. Each draws its kinds by look family (ground-looks.ts) in three parts:
 *
 * - prelude, in uniform control flow: the kind, the polygon's random number and its direction from the flat `ground`
 *   attribute; world position, and the same turned to run along the polygon; the pixel's footprint from screen
 *   derivatives; the kind's table entries;
 * - the branch on the look family: noise and box-filtered patterns only, writing property() slots declared before
 *   it. A far path (footprint over GROUND_FAR) takes the place of the near drawing and blends into it;
 * - epilogue, in uniform control flow again: the bump normal from the height slot (derivatives), the roughness, and
 *   the emissive: the mirror image (road level) and the painted distant lamp light.
 *
 * Nothing created inside a branch is read after it: TSL would quietly compute it again outside, for every kind.
 * Ground meshes carry the `ground` vertex attribute (ground-kinds.ts): kind index, random number and direction per polygon,
 * and the `edge` attribute: 0 on ordinary ground, 1 down to 0 across the strips laid along kerbs and lawn edges.
 */
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  Fn, If, abs, array, attribute, cameraPosition, clamp, cos, dFdx, dFdy, dot, float, floor, fwidth, int, length, max, mix, normalWorldGeometry,
  normalize, positionWorld, pow, property, screenUV, sin, smoothstep, varying, vec2, vec3, vec4,
} from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { GROUND_ATTRIBUTE, GROUND_EDGE_ATTRIBUTE, type GroundLevel } from './ground-kinds.ts';
import { farMottle, fbm3Coarse } from './ground-look-kit.ts';
import { groundLookTables, looksAt, type GroundLook, type GroundLookInput, type GroundLookSlots } from './ground-looks.ts';
import { STRIP_EDGE_AT_GROUND } from './ground-mesh.ts';
import type { Mirror } from './mirror.ts';
import { ACROSS, ALONG, bumpedNormal, distantLampLight } from './surface-nodes.ts';

/**
 * A strip shows from its line (`edge` 1) to where it passes under the ground it lies on (STRIP_EDGE_AT_GROUND). The
 * looks get that stretch as 1 down to 0, reaching 0 this much of the attribute's range before the strip goes under:
 * the two surfaces are a millimetre or two apart there, and whichever of them the depth test picks, the pixel is the
 * plain ground.
 */
export const EDGE_MARGIN = 0.06;

/** Metres of ground per pixel over which the near drawing gives way to the far path. */
export const GROUND_FAR = { from: 0.18, to: 0.25 } as const;

/**
 * Further off still, every kind's colour moves part of the way to one shared grey (linear), from none at `from` metres
 * of ground per pixel to `amount` at `to`: at most half way, so lawns stay green and roads the darkest. Polygon edges
 * cannot be blurred, and where a pixel spans metres a pale walk beside a lawn flickers as the anti-aliasing's jitter
 * moves the edge across it; with neighbouring kinds closer in colour there, the edge changes a pixel by less.
 */
export const GROUND_FAR_PULL = { from: 0.3, to: 2.5, amount: 0.5, toward: [0.2, 0.2, 0.19] } as const;

/**
 * Seen at a grazing angle a pixel is narrow across the view and metres long along it, so its footprint (the mean of
 * the two) stays small and the pull above weak, just where a far lawn's edge and the walk beyond it are thinner than
 * a pixel: the last rows of ground under the horizon at eye level. There the colour also moves toward the same grey
 * by the pixel's longer side, from none at `from` metres to `amount` at `to`, as haze would take it.
 */
export const GROUND_GRAZE_PULL = { from: 8, to: 24, amount: 0.8 } as const;

/**
 * The light the street throws back onto upright ground (kerb faces, the walls under them), as a share of the light
 * that falls on it: the environment map knows only the sky, which leaves a kerb that faces away from the sun navy
 * blue. Scaled by the sun's height, so it is a daytime thing: by moonlight it would outshine the moon. Where the light
 * between the buildings is traced (LOOK.bounce) the traced light takes its place.
 */
export const STREET_BOUNCE = 0.3;

/** That light at this moment, per unit of base colour, on ground that stands upright. */
export const streetBounce = (): N => LOOK.fogLight.mul(max(LOOK.sunDir.y, 0)).mul(LOOK.bounce.oneMinus().mul(STREET_BOUNCE));

/**
 * On the terrain, where there is no mirror image, a puddle shows the environment map, which knows only the sky: at the
 * foot of a wall it would shine pale blue where a real one shows the wall. This share of the map's light is held back.
 */
export const PUDDLE_SHADE = 0.35;

type SlotName = keyof GroundLookSlots;
const SLOT_TYPES: Readonly<Record<SlotName, 'float' | 'vec2' | 'vec3'>> = {
  albedo: 'vec3', roughness: 'float', height: 'float', bump: 'float', lamp: 'float', glare: 'float',
  shine: 'float', sheen: 'float', pool: 'float', ripple: 'vec2',
};
const SLOT_NAMES = Object.keys(SLOT_TYPES) as SlotName[];
const zero = (type: 'float' | 'vec2' | 'vec3'): N => (type === 'float' ? float(0) : type === 'vec2' ? vec2(0, 0) : vec3(0, 0, 0));

/**
 * The shared far path, for looks without their own: the kind's mean colour × one mottle noise, darker and smoother
 * when wet; no relief, no puddles.
 */
function sharedFar(i: GroundLookInput, s: GroundLookSlots): void {
  farMottle(i, s, i.colour, fbm3Coarse(i.p.mul(0.7)), i.far.w);
}

/** Runs `run` for the look whose family number `family` (int) holds, as an If / ElseIf chain. */
function byFamily(family: N, looks: readonly GroundLook[], run: (look: GroundLook) => void): void {
  let chain: N = null;
  looks.forEach((look, n) => {
    chain = chain === null ? If(family.equal(n), () => run(look)) : chain.ElseIf(family.equal(n), () => run(look));
  });
}

/** `shaded`: puddles hold back part of the sky's light (PUDDLE_SHADE). */
function groundMaterial(level: GroundLevel, mirror: Mirror | null, shaded: boolean): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 0 });
  const looks = looksAt(level);
  const t = groundLookTables(level);
  const prefix = level === 'low' ? 'GroundLow' : 'GroundHigh';
  const slots = Object.fromEntries(SLOT_NAMES.map((name) => [name, property(SLOT_TYPES[name], `${prefix}${name[0]!.toUpperCase()}${name.slice(1)}`)])) as unknown as GroundLookSlots;

  material.colorNode = Fn(() => {
    // Prelude: every derivative before the first branch.
    const own = attribute<'vec3'>(GROUND_ATTRIBUTE, 'vec3');
    const ground = varying(vec4(own.x, own.y, cos(own.z), sin(own.z))).setInterpolation('flat', 'either');
    const kind = int(floor(ground.x.add(0.5))).toVar();
    const seed = ground.y.toVar();
    // On walls (kerb faces) the height is folded into the plane, so their detail runs up the face, not in streaks.
    const n = normalize(normalWorldGeometry).toVar();
    const wall = smoothstep(0.7, 0.3, abs(n.y));
    const p = positionWorld.xz.add(vec2(abs(n.x), abs(n.z)).mul(positionWorld.y.mul(wall))).toVar();
    // Along the polygon's own direction: the grid's axes turned by it.
    const grid = vec2(dot(p, ALONG), dot(p, ACROSS)).toVar();
    const uv = vec2(grid.x.mul(ground.z).add(grid.y.mul(ground.w)), grid.y.mul(ground.z).sub(grid.x.mul(ground.w))).toVar();
    const right = length(dFdx(p)).toVar(), down = length(dFdy(p)).toVar();
    const footprint = right.mul(down).sqrt().toVar();
    const longSide = max(right, down).toVar();
    const pixel = fwidth(uv).toVar();
    const from = STRIP_EDGE_AT_GROUND + EDGE_MARGIN;
    const edge = clamp(varying(attribute<'float'>(GROUND_EDGE_ATTRIBUTE, 'float')).sub(from).div(1 - from), 0, 1).toVar();
    const edgeStep = fwidth(edge).toVar();
    const input: GroundLookInput = {
      p, uv, pixel, footprint, kind, seed, edge, edgeStep,
      colour: array(t.colour.map((c) => vec3(c[0], c[1], c[2]))).element(kind).toVar(),
      far: array(t.far.map((v) => vec4(v[0], v[1], v[2], v[3]))).element(kind).toVar(),
      lamp: array(t.lamp.map((v) => float(v))).element(kind).toVar(),
      a: array(t.a.map((v) => vec4(v[0], v[1], v[2], v[3]))).element(kind).toVar(),
      b: array(t.b.map((v) => vec4(v[0], v[1], v[2], v[3]))).element(kind).toVar(),
    };
    const family = array(t.family.map((v) => int(v))).element(kind).toVar();
    const farShare = smoothstep(GROUND_FAR.from, GROUND_FAR.to, footprint).toVar();
    for (const name of SLOT_NAMES) slots[name].assign(zero(SLOT_TYPES[name]));
    slots.albedo.assign(input.colour);
    slots.roughness.assign(input.far.x);

    // Branch: the far path, then the near drawing blended into it.
    If(farShare.greaterThan(0), () => {
      byFamily(family, looks, (look) => (look.far ?? sharedFar)(input, slots));
      const pull = max(
        smoothstep(GROUND_FAR_PULL.from, GROUND_FAR_PULL.to, footprint).mul(GROUND_FAR_PULL.amount),
        smoothstep(GROUND_GRAZE_PULL.from, GROUND_GRAZE_PULL.to, longSide).mul(GROUND_GRAZE_PULL.amount),
      );
      slots.albedo.assign(mix(slots.albedo, vec3(...GROUND_FAR_PULL.toward), pull));
    });
    const farSlots = Object.fromEntries(SLOT_NAMES.map((name) => [name, slots[name].toVar()])) as unknown as Record<SlotName, N>;
    If(farShare.lessThan(1), () => {
      byFamily(family, looks, (look) => look.near(input, slots));
      for (const name of SLOT_NAMES) slots[name].assign(mix(slots[name], farSlots[name], farShare));
    });
    return vec4(slots.albedo, 1);
  })();

  // Epilogue.
  material.roughnessNode = slots.roughness;
  material.normalNode = Fn(() => bumpedNormal(slots.height, slots.bump))();
  const lampLight = (): N => distantLampLight(slots.albedo.mul(slots.lamp), slots.glare);
  if (level === 'low' && mirror) {
    // The mirror image replaces the environment map's reflection where the ground is a mirror: the map knows only
    // the sky, the mirror image has the buildings and their lit windows in it.
    material.aoNode = slots.shine.mul(0.94).oneMinus();
    material.emissiveNode = Fn(() => {
      const toEye = normalize(cameraPosition.sub(positionWorld));
      const fresnel = pow(float(1).sub(max(toEye.y, 0)), 5).mul(0.98).add(0.02);
      // Sharper where wetter: three blurs of the same image. Sampled here, after the branch, where control flow is
      // uniform again; the sample point moves with the ripple slot.
      const at = screenUV.flipX().add(slots.ripple.mul(fresnel.mul(0.6).add(0.4)));
      const image = mix(mix(mirror.dull.sample(at).rgb, mirror.soft.sample(at).rgb, smoothstep(0.25, 0.7, slots.sheen)), mirror.sharp.sample(at).rgb, slots.pool);
      // Rougher, drier ground returns less of it.
      return image.mul(fresnel).mul(slots.shine).mul(mix(float(0.55), float(1), slots.sheen)).add(lampLight());
    })();
  } else {
    if (shaded) material.aoNode = slots.pool.mul(PUDDLE_SHADE).oneMinus();
    material.emissiveNode = Fn(() => {
      const upright = smoothstep(0.5, 0.1, abs(normalize(normalWorldGeometry).y));
      return slots.albedo.mul(streetBounce()).mul(upright).add(lampLight());
    })();
  }
  return material;
}

/**
 * Road-level ground (road, lane, parking, water): wet asphalt and water, showing the mirror image when there is one.
 * `shaded` is for asphalt beside streets that do show it, such as a bridge's deck: water without the image has to shine.
 */
export function createGroundLowMaterial(mirror: Mirror | null, shaded = false): MeshStandardNodeMaterial {
  return groundMaterial('low', mirror, shaded);
}

/** Ground on the terrain (every other kind, the kerbs included): no mirror image. */
export function createGroundHighMaterial(): MeshStandardNodeMaterial {
  return groundMaterial('high', null, true);
}
