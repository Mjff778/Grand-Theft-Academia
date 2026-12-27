/**
 * The share of a street lamp's light that reaches a place (design doc 5.16.6, the ultra tier), from a map of how far
 * below the lamp the first thing lies in each direction (lamp-shadows.ts draws it). The lamp's glass is as wide as a
 * plate: what stands on the ground throws a sharp shadow, what hangs near the lamp a soft one.
 *
 * All of it is reckoned in slopes, metres aside for every metre down, and in nearness, one over the metres down: what a
 * plane does to the one is linear in the other, and so is the depth a camera draws.
 */
import type { PerspectiveCamera, Vector3 } from 'three';
import { If, Loop, abs, clamp, cos, dot, float, floor, length, max, min, mix, sin, sqrt, step as tslStep, vec2, vec3, vec4 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';

/** What a lamp's map holds: everything below the lamp out to `spread` metres aside for every metre down, and `far` metres down; and how wide its glass is, as a radius in metres. */
export const LAMP_VIEW = { spread: 4.5, far: 45, radius: 0.18 } as const;

/** Metres below the light where its map begins: under the lamp's own head, and under the cup a lantern's glass stands in. */
export const LAMP_NEAR = { tall: 0.25, post: 0.55 } as const;

/** A lamp's map, read at four places at once (as DepthMap of src/environment/shadow-filter.ts): the depths there, and the shares of the texels round them that do not stand before the depths `z`. */
export interface LampMap { load(s: N, t: N): N; compare(s: N, t: N, z: N): N }
/** A point as metres east, down and south of the lamp; the map's near plane, metres; and its side in texels. */
export interface LampPlace { away: N; near: N; texels: N }

/**
 * Samples that look for what casts, and that soften the edge, four at a time: each costs, for every lamp that reaches a
 * pixel. The widest half-shadow looked for, as a slope: that of a leaf a metre and a quarter under the light. How sharp
 * an edge may be, texels; how near the surface a caster is still the surface itself, metres; how flat the light may
 * graze a surface whose slope is followed.
 */
const SOFT = { search: 8, filter: 12, widest: 0.12, sharpest: 1, least: 0.015, graze: 0.04 } as const;
/** Where a lamp gives less than this, in lux (a street light gives 4 right under it), nobody sees how soft the edge of its shadow is: one look tells light from shade. */
export const FAINT = 0.28;
/** Over the last share of the map toward its rim its shadows give way to the light as it comes without them. */
const RIM = 0.1;
/** Leaves look from this far toward the lamp, metres, so as not to stand in the shadow of themselves, and over so wide a disc, a slope. */
const LEAF = { off: 0.12, soft: 0.012 } as const;
const TURN = Math.PI * 2, GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Hangs the camera that draws a lamp's map at the lamp, looking straight down, north at the top. */
export function aimLampCamera(camera: PerspectiveCamera, at: Vector3, near: number): void {
  camera.fov = (Math.atan(LAMP_VIEW.spread) * 360) / Math.PI;
  camera.aspect = 1;
  camera.near = near;
  camera.far = LAMP_VIEW.far;
  camera.updateProjectionMatrix();
  camera.position.copy(at);
  camera.rotation.set(-Math.PI / 2, 0, 0);
  camera.updateMatrixWorld();
}

/** A camera's depth is this times (1 - near times the nearness). */
const depthScale = (near: N): N => float(LAMP_VIEW.far).div(float(LAMP_VIEW.far).sub(near));
/** Where a slope lies in the map, 0 to 1. */
const inMap = (slope: N): N => slope.div(2 * LAMP_VIEW.spread).add(0.5);
/** How much the map has to say of a point: 1 inside it, 0 at its rim and beyond, and for what is level with the lamp or higher. */
const known = ({ away, near }: LampPlace, slope: N): N =>
  clamp(float(1).sub(max(abs(slope.x), abs(slope.y)).div(LAMP_VIEW.spread)).div(RIM), 0, 1).mul(tslStep(near, away.y));
const slopeOf = ({ away }: LampPlace): N => vec2(away.x, away.z).div(max(away.y, 1e-3));
const NEXT = (): N => vec4(0, 1, 2, 3);

/**
 * `normal`: of the plane the point is on, whichever way it looks. `grain`: two noises in [0, 1). `light`: what the lamp
 * gives there when nothing is in the way, in lux.
 */
export function lampShadow(map: LampMap, place: LampPlace & { normal: N }, grain: { turn: N; step: N }, light: N = float(1)): N {
  const share: N = float(1).toVar();
  If(light.lessThan(FAINT), () => { share.assign(leafLampShadow(map, place, grain)); }).Else(() => { share.assign(softLampShadow(map, place, grain)); });
  return share;
}

function softLampShadow(map: LampMap, place: LampPlace & { normal: N }, grain: { turn: N; step: N }): N {
  const { away, normal, near } = place;
  const share: N = float(1).toVar(), p: N = slopeOf(place).toVar(), sure: N = known(place, p).toVar();
  If(sure.greaterThan(0), () => {
    const nearness: N = float(1).div(away.y).toVar(), texel: N = float(2 * LAMP_VIEW.spread).div(place.texels).toVar();
    // How the plane's nearness changes to either side, from its distance to the lamp.
    const off: N = dot(normal, vec3(away.x, away.y.negate(), away.z)).toVar();
    const tilt: N = vec2(normal.x, normal.z).div(max(abs(off), length(away).mul(SOFT.graze))).mul(off.lessThan(0).select(-1, 1)).toVar();
    const least: N = nearness.mul(nearness).mul(SOFT.least).toVar(), step: N = abs(tilt.x).add(abs(tilt.y)).mul(texel).toVar();
    const turn: N = grain.turn.mul(TURN).toVar(), scale: N = depthScale(near).toVar();
    /**
     * Four places `r` aside in the directions `a`: where they are in the map, and how much nearer the lamp than the point
     * a thing must be there to stand before it. What lies past the surface but no nearer than the point (the ground at
     * the foot of a wall) is in nobody's way.
     */
    const round = (r: N, a: N): { s: N; t: N; past: N } => {
      const x: N = cos(a).mul(r).toVar(), z: N = sin(a).mul(r).toVar();
      return { s: inMap(p.x.add(x)), t: inMap(p.y.add(z)), past: max(x.mul(tilt.x).add(z.mul(tilt.y)), 0) };
    };

    const reach: N = min(float(1).div(near).sub(nearness).mul(LAMP_VIEW.radius), SOFT.widest).add(texel).toVar();
    const before: N = float(0).toVar(), found: N = float(0).toVar(), open: N = float(SOFT.widest * 2).toVar();
    Loop(SOFT.search / 4, ({ i }: { i: N }) => {
      const k: N = float(i).mul(4).add(NEXT()).toVar(), part: N = k.add(grain.step).div(SOFT.search).toVar(), r: N = part.mul(part).mul(reach).toVar();
      const { s, t, past } = round(r, k.mul(GOLDEN).add(turn));
      const gap: N = float(1).sub(map.load(s, t).div(scale)).div(near).sub(nearness).toVar();
      // It counts when it stands before the surface, and before the lamp's glass.
      const casts: N = tslStep(step.mul(0.6).add(least), gap.sub(past)).mul(tslStep(r, gap.mul(LAMP_VIEW.radius).add(texel))).toVar();
      before.addAssign(dot(gap, casts));
      found.addAssign(dot(casts, vec4(1, 1, 1, 1)));
      const clear: N = r.add(casts.mul(SOFT.widest * 2)).toVar();
      open.assign((min as N)((min as N)(open, clear.x), (min as N)((min as N)(clear.y, clear.z), clear.w)));
    });

    If(found.greaterThan(0.5), () => {
      const wide: N = max(before.div(found).mul(LAMP_VIEW.radius), texel.mul(SOFT.sharpest)).toVar(), lit: N = float(0).toVar();
      const add = (k: N): void => {
        const { s, t, past } = round(sqrt(k.add(0.5).div(SOFT.filter)).mul(wide).toVar(), k.mul(GOLDEN).add(turn));
        lit.addAssign(dot(map.compare(s, t, float(1).sub(past.add(nearness).add(step).add(least).mul(near)).mul(scale)), vec4(1, 1, 1, 1)));
      };
      // Every third first: where none of those sees light, and the search saw none so near either, there is none.
      add(NEXT().mul(3).toVar());
      If(lit.greaterThan(0).or(open.lessThan(wide)), () => {
        Loop(SOFT.filter / 6, ({ i }: { i: N }) => { add(floor(float(i).mul(4).add(NEXT()).mul(1.5)).add(1).toVar()); });
      });
      share.assign(mix(float(1), lit.div(SOFT.filter), sure));
    });
  });
  return share;
}

/** The same where the edges of shadows are not to be seen, as on leaves, which are too small and restless: one look, four places at once. */
export function leafLampShadow(map: LampMap, place: LampPlace, grain: { turn: N }): N {
  const share: N = float(1).toVar(), away: N = place.away.mul(float(1).sub(float(LEAF.off).div(max(length(place.away), LEAF.off)))).toVar();
  const there: LampPlace = { ...place, away }, p: N = slopeOf(there).toVar(), sure: N = known(there, p).toVar();
  If(sure.greaterThan(0), () => {
    // Four corners of a square, turned.
    const a: N = grain.turn.mul(TURN).toVar(), c: N = cos(a).mul(LEAF.soft).toVar(), s: N = sin(a).mul(LEAF.soft).toVar(), z: N = float(1).sub(place.near.div(away.y)).mul(depthScale(place.near));
    const lit: N = map.compare(inMap(p.x.add(vec4(c, s.negate(), c.negate(), s))), inMap(p.y.add(vec4(s, c, s.negate(), c.negate()))), vec4(z, z, z, z));
    share.assign(mix(float(1), dot(lit, vec4(0.25, 0.25, 0.25, 0.25)), sure));
  });
  return share;
}
