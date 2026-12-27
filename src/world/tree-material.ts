/**
 * How a tree's shape (tree-shape.ts) becomes a tree of its own size, place and colour: one node material for all
 * species and levels, fed by instance attributes. The vertex shader stretches the crown's unit frame, thins the
 * leaves with distance (drawing the rest larger, so the crown stays as full and nothing pops when a level changes)
 * and sways them. Design doc 5.21.
 */
import { DoubleSide } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  array, attribute, cameraPosition, clamp, cos, deltaTime, dot, float, Fn, If, int, max, mix, normalize, positionPrevious, positionWorld, pow, sin, smoothstep, time,
  transformNormalToView, uniform, varyingProperty, vec2, vec3,
} from 'three/tsl';
import { vnoise, type N } from '../core/noise-nodes.ts';
import { LOOK, PLAIN_SHADOWS } from '../environment/api.ts';
import { MASS_CLUMPS, MASS_RANK, MASS_STEP } from './tree-shape.ts';
import { massEnd, REFILL } from './tree-levels.ts';

/** Floats an instance takes: place and turn; height, crown radius, lowest leaves, seed; lean and the ground's slope; summer colour and litter radius; autumn colour and the share turned; trunk radius and three spare. */
export const TREE_INSTANCE = 24;

/**
 * Full detail up to `full` metres from the eye; beyond, the share of leaves falls as (full / distance)^power, past
 * `knee` metres faster by (knee / distance)^farPower, and not below `least`. `scale` stretches the distances: the
 * quality tier's knob.
 */
export const LEAF_FALLOFF = { full: 9, power: 1.4, least: 0.002, knee: 80, farPower: 1.1 } as const;
/** Leaves within this share of the cut-off rank are on their way out: they shrink to nothing. */
const LEAF_EDGE = 0.25;
/** Leaves drawn per tree at a distance as a share of all (the same sum as the shader's). */
export function leafShare(distance: number, scale: number): number {
  const { full, power, least, knee, farPower } = LEAF_FALLOFF;
  const d = Math.max(distance, 0.01), past = Math.max(1, d / (knee * scale));
  return Math.max(least, Math.min(1, ((full * scale) / d) ** power) / past ** farPower);
}
/** The highest rank drawn at all at a distance. */
export const drawnRank = (distance: number, scale: number): number => Math.min(1, leafShare(distance, scale) * (1 + LEAF_EDGE));

/** The masses inside the crowns grow from nothing at `from` metres to their full size at `to` (at detail 1). */
export const MASS = { from: 30, to: 70 } as const;
/** Where each mass is left out (tree-levels.ts massEnd), metres at detail 1; a large number for one never left out. */
const MASS_ENDS = array(Array.from({ length: MASS_CLUMPS }, (_, k) => float(Math.min(massEnd(k), 1e6))));
/** The power of the share by which a thinned leaf is drawn larger: −0.5 would keep the crown's cover; the masses make up the rest. */
const LEAF_GROWTH = -0.36;

/**
 * Where a fine shadow map holds whole crowns (LOOK.softShadows), a leaf looks up its shadow this many metres nearer the
 * light: the leaf in the map hangs still and this one sways, and it would pass in and out of its own shadow.
 */
const CLEAR_OF_ITSELF = 0.08;

/** Uniforms shared by every tree: how far detail reaches (the tier), and how hard the wind blows (0 stills the trees). */
export const TREES = { detail: uniform(1), wind: uniform(1) };

/** Sway at time `t` of a point `y` metres up, `open` (0…1) out on the crown: the whole tree leans, the leaves flutter. */
const sway = (t: N, at: N, y: N, open: N, seed: N): N => {
  const gust: N = sin(t.mul(0.37).add(at.x.mul(0.021)).add(at.z.mul(0.017))).mul(0.5).add(0.6);
  const lean: N = sin(t.mul(1.1).add(seed.mul(40))).mul(0.5).add(0.5).mul(y.mul(y)).mul(0.00035);
  const flutter: N = open.mul(0.028);
  const x: N = lean.add(sin(t.mul(2.9).add(at.x.mul(1.7)).add(at.y.mul(1.3))).mul(flutter));
  const up: N = sin(t.mul(3.7).add(at.z.mul(2.1)).add(at.x)).mul(flutter).mul(0.7);
  const z: N = lean.mul(0.4).add(sin(t.mul(2.3).add(at.z.mul(1.9)).add(at.y)).mul(flutter));
  return vec3(x, up, z).mul(gust).mul(TREES.wind);
};

/**
 * The material. `caster` is a still one for the shadow maps and the wet road's mirror image: every triangle it is
 * given is drawn, at the size that makes up for the leaves left out (the share of them drawn, to the power `growth`).
 */
export function createTreeMaterial(caster?: { share: number; growth?: number }): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 0, side: DoubleSide });
  material.name = caster ? 'tree-casters' : 'trees';
  material.userData[PLAIN_SHADOWS] = true;
  const anchor: N = attribute('position', 'vec3'), offset: N = attribute('offset', 'vec3'), info: N = attribute('info', 'vec4');
  const own: N = attribute('normal', 'vec3');
  const place: N = attribute('iPlace', 'vec4'), size: N = attribute('iSize', 'vec4'), lean: N = attribute('iLean', 'vec4');
  const summer: N = attribute('iSummer', 'vec4'), autumn: N = attribute('iAutumn', 'vec4'), more: N = attribute('iMore', 'vec4');
  const vColour: N = varyingProperty('vec3', 'treeColour'), vNormal: N = varyingProperty('vec3', 'treeNormal');
  /** Open to the sky, and whether this is wood. */
  const vInfo: N = varyingProperty('vec2', 'treeInfo'), vBark: N = varyingProperty('vec3', 'treeBark');

  const turn = (v: N, c: N, s: N): N => vec3(v.x.mul(c).add(v.z.mul(s)), v.y, v.z.mul(c).sub(v.x.mul(s)));

  material.positionNode = Fn((builder: N) => {
    const c: N = cos(place.w).toVar(), s: N = sin(place.w).toVar();
    const height = size.x, radius = size.y, base = size.z, seed = size.w;
    const isWood: N = info.y.greaterThan(0.5).and(info.y.lessThan(1.5)).toVar(), isLitter: N = info.y.greaterThan(1.5).and(info.y.lessThan(2.5)).toVar();
    const isMass: N = info.y.greaterThan(2.5).toVar();
    const a: N = turn(anchor, c, s).toVar(), o: N = turn(offset, c, s).toVar();

    // How many of the leaves are drawn from here, and how much larger for it.
    const far = cameraPosition.sub(place.xyz).sub(vec3(0, height.mul(0.5), 0)).length();
    const past = far.div(TREES.detail.mul(LEAF_FALLOFF.knee)).max(1);
    const near = pow(float(LEAF_FALLOFF.full).mul(TREES.detail).div(far.max(0.01)), LEAF_FALLOFF.power).min(1);
    const share: N = (caster ? float(caster.share) : near.div(pow(past, LEAF_FALLOFF.farPower)).max(LEAF_FALLOFF.least)).toVar();
    const keep: N = (caster ? float(1) : smoothstep(share.mul(1 + LEAF_EDGE), share, info.x)).toVar();

    const crown = height.sub(base);
    const y = a.y.lessThan(0).select(a.y.add(1).mul(base), base.add(a.y.mul(crown)));
    const up = clamp(y.div(height), 0, 1);
    const p: N = vec3(a.x.mul(radius), y, a.z.mul(radius)).toVar();
    p.x.addAssign(lean.x.mul(up.mul(up.oneMinus().mul(0.5).add(1)).min(1)));
    p.z.addAssign(lean.y.mul(up.mul(up.oneMinus().mul(0.5).add(1)).min(1)));
    If(isMass, () => {
      // Pulled in to its middle near the eye, out to the clump's size afar.
      // Grown with distance, and shrunk back to its middle a little before the level that leaves it out (tree-levels.ts).
      const k = int(info.x.sub(MASS_RANK).div(MASS_STEP).round());
      const end = MASS_ENDS.element(k).mul(TREES.detail);
      const leaving = smoothstep(end.mul(0.75), end.sub(REFILL.move + 1), far).oneMinus();
      const grow = caster ? float(1) : smoothstep(float(MASS.from).mul(TREES.detail), float(MASS.to).mul(TREES.detail), far).mul(leaving);
      const at = a.add(o.mul(grow.oneMinus()));
      const my = base.add(at.y.mul(crown));
      p.assign(vec3(at.x.mul(radius), my, at.z.mul(radius)));
      p.x.addAssign(lean.x.mul(clamp(my.div(height), 0, 1)));
      p.z.addAssign(lean.y.mul(clamp(my.div(height), 0, 1)));
    }).ElseIf(isLitter, () => {
      p.assign(vec3(a.x.mul(summer.w), a.x.mul(lean.z).add(a.z.mul(lean.w)).mul(summer.w), a.z.mul(summer.w)));
      p.addAssign(o.mul(keep).mul(smoothstep(0.3, 1, summer.w)).mul(share.max(0.08).pow(-0.3)));
    }).ElseIf(isWood, () => {
      p.addAssign(o.mul(more.x).mul(info.x.lessThanEqual(0).select(1, keep)));
    }).Else(() => {
      // Bigger crowns carry more leaves than the shape has: part of the difference is made up in their size.
      const grown = pow(radius.mul(crown).div(26).max(0.15), 0.3);
      p.addAssign(o.mul(grown).mul(keep).mul(pow(share, caster?.growth ?? LEAF_GROWTH)));
    });

    // Colour: each leaf summer's or autumn's, the outer ones turning first.
    const turnsAt = info.z.mul(0.75).add(info.w.oneMinus().mul(0.25));
    const turned = isLitter.select(float(1), smoothstep(autumn.w.add(0.06), autumn.w.sub(0.06), turnsAt));
    const tone = info.z.mul(7.31).fract().mul(0.42).add(0.79);
    const leafColour = mix(summer.xyz, autumn.xyz, turned).mul(tone);
    // A mass is the leaves deep in the crown: their colour in the shade they make, mottled clump by clump.
    const massColour = mix(summer.xyz, autumn.xyz, autumn.w.mul(0.8)).mul(info.z.mul(0.15).add(0.42));
    vColour.assign(isWood.select(more.yzw, isLitter.select(mix(leafColour, vec3(0.16, 0.09, 0.04), info.z.mul(0.5)), isMass.select(massColour, leafColour))));
    vInfo.assign(vec2(info.w, isWood.select(1, 0)));
    vNormal.assign(turn(own, c, s));
    vBark.assign(vec3(anchor.x.mul(radius).add(offset.x), y, anchor.z.mul(radius).add(offset.z)));

    if (caster) return p.add(place.xyz);
    const still: N = p.add(place.xyz).toVar();
    const loose = isLitter.or(isMass).or(isWood).select(0, info.w.mul(smoothstep(140, 40, far))).toVar();
    const rise = isLitter.select(0, p.y).toVar();
    // The motion vectors need last frame's sway; three keeps only the geometry's own previous position.
    if (builder.needsPreviousData()) positionPrevious.assign(still.add(sway(time.sub(deltaTime), still, rise, loose, seed)));
    return still.add(sway(time, still, rise, loose, seed));
  })();

  material.colorNode = Fn(() => {
    const colour: N = vColour.toVar();
    If(vInfo.y.greaterThan(0.5), () => {
      // Bark: long furrows up the stem.
      const round = vec2(vBark.x.add(vBark.z.mul(1.7)).mul(16), vBark.y.mul(2.6));
      colour.mulAssign(vnoise(round).mul(0.55).add(vnoise(round.mul(vec2(2.7, 3.1))).mul(0.35)).add(0.55));
    }).Else(() => {
      // Light shines through leaves seen against it: yellower and brighter.
      const toEye = normalize(cameraPosition.sub(positionWorld));
      const against = max(dot(toEye, LOOK.lightDir).negate(), 0).pow(2).mul(vInfo.x).mul(LOOK.lightSure);
      colour.mulAssign(mix(vec3(1), vec3(1.7, 1.6, 0.9), against));
    });
    return colour;
  })();
  // Leaves are thin: lit from behind they glow, so their normals are bent towards the light (less and less where the
  // sun hands over to the moon, which stands opposite). Never flipped for the far side of a blade: the normals are the
  // crown's, not the blade's.
  material.normalNode = Fn(() => {
    const n: N = normalize(vNormal).toVar();
    const wood = vInfo.y.greaterThan(0.5);
    const bent = normalize(n.add(LOOK.lightDir.mul(LOOK.lightSure.mul(0.75))));
    return transformNormalToView(wood.select(n, bent)).normalize();
  })();
  if (!caster) material.receivedShadowPositionNode = (positionWorld as N).add(LOOK.lightDir.mul(LOOK.softShadows.mul(CLEAR_OF_ITSELF)));
  material.roughnessNode = vInfo.y.greaterThan(0.5).select(0.95, 0.72);
  material.aoNode = mix(float(0.28), float(1), vInfo.x);
  return material;
}

