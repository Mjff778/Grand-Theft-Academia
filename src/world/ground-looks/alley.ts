/**
 * A back lane: old asphalt gone pale, its larger stones bared, with rectangular repair patches on the street grid,
 * cracks, gravelly and dusty stretches, and low spots that are darker with damp dirt and hold puddles after rain. It
 * lies on the terrain and shows no mirror image: its puddles show the sky, held back.
 *
 * params: a = (share of the patch grid's cells that hold a patch, a patch's shade, share of the crack cells with a crack, a crack's width in metres),
 *         b = (dust colour r, g, b, share of dust).
 */
import { abs, cameraPosition, clamp, float, floor, fract, length, mix, positionWorld, smoothstep, step, vec2 } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import { cracks, farMottle, fbm3, fbm3Coarse, grain, hash, jointRelief, linear, noise, puddle, reach, swing } from '../ground-look-kit.ts';
import type { GroundLook, GroundLookInput } from '../ground-looks.ts';

/** Swing of the metre-scale mottling. */
const MOTTLE = 0.22;
/** A low spot is this much darker (damp dirt). */
const LOW_SHADE = 0.8;
/** Puddles start this far under the puddle level: fewer than on the road. */
const PUDDLE_OFFSET = 0.08;
/** How pale the old surface's bared stones show. */
const STONES = 0.3;
/** Patches lie one to a cell of this many metres on the street grid, each between PATCH_MIN and PATCH_MAX of the cell a side. */
const PATCH_CELL = 3.4, PATCH_MIN = 0.24, PATCH_MAX = 0.8;

const dust = linear('#8f8776');

/** Repair patches, 0 (none) … 1 (a fresh one): a rectangle of its own size, place and age in some cells of the street grid, its edge a pixel wide. */
function patches(i: GroundLookInput): N {
  const g = i.uv.div(PATCH_CELL).toVar();
  const id = floor(g).toVar();
  const pick = hash(id).toVar(), shape = hash(id.add(17.7)).toVar();
  const half = vec2(shape, fract(shape.mul(7.3))).mul((PATCH_MAX - PATCH_MIN) / 2).add(PATCH_MIN / 2).toVar();
  const centre = vec2(fract(pick.mul(5.1)), fract(pick.mul(11.7))).mul(float(1).sub(half.mul(2))).add(half);
  const outside = abs(fract(g).sub(centre)).sub(half).toVar();
  const edge = i.pixel.max(0.01).div(PATCH_CELL).toVar();
  const inside = clamp(float(0.5).sub(outside.x.div(edge.x)), 0, 1).mul(clamp(float(0.5).sub(outside.y.div(edge.y)), 0, 1));
  // Older patches have paled toward the lane's own grey.
  return inside.mul(step(pick, i.a.x)).mul(fract(shape.mul(13.7)).mul(0.55).oneMinus());
}

/** The lie of the surface, 0 … 1: the mottling's dark spots are its low ones. */
const lieOf = (mottle: N, broad: N): N => mottle.mul(0.6).add(broad.mul(0.4));
/** The darkening of low spots, from the lie of the surface. */
const low = (lie: N): N => smoothstep(0.44, 0.34, lie);

/** The noise the dust lies by, in stretches of some nine metres: wide enough to show from any height. */
const broadOf = (i: GroundLookInput): N => noise(i.p.mul(0.11).add(23));
/** Dust and loose stone, 0 … the kind's share: they lie where the old surface has worn through, not on the patches. */
const dustOf = (i: GroundLookInput, broad: N, mottle: N, patch: N): N =>
  smoothstep(0.46, 0.28, broad.add(mottle.sub(0.5).mul(0.35))).mul(i.b.w).mul(patch.oneMinus());

const look: GroundLook = {
  family: 'alley',
  level: 'high',
  kinds: {
    alley: {
      colour: linear('#62605b'), roughness: 0.9, wetRoughness: 0.36, wetDarken: 0.58, lamp: 0.5, mottle: MOTTLE,
      params: [0.16, 0.74, 0.75, 0.014, dust[0], dust[1], dust[2], 0.8],
    },
  },
  near(i, s) {
    const p = i.p;
    const grit = grain(p, 46, i.footprint).toVar();
    const stone = grain(p, 115, i.footprint).toVar();
    const pebble = grain(p, 14, i.footprint).toVar();
    const mottle = fbm3(p.mul(0.5).add(71)).toVar();
    const broad = broadOf(i).toVar();
    const patch = patches(i).toVar();
    // Cracks where the old surface has broken up, thin and left open.
    const crack = cracks(i.uv, i.pixel, i.a.z.mul(smoothstep(0.3, 0.6, broad).add(0.35)), i.a.w, smoothstep(0.1, 0.03, i.footprint)).mul(patch.oneMinus()).toVar();
    const dusty = dustOf(i, broad, mottle, patch).toVar();
    const albedo = i.colour.mul(swing(mottle, MOTTLE)).mul(swing(grit, 0.2)).mul(swing(pebble, 0.1)).toVar();
    // The binder has worn off the old surface's larger stones, which show pale; a patch is still black.
    albedo.assign(mix(albedo, i.b.xyz, smoothstep(0.6, 0.85, stone).mul(patch.oneMinus()).mul(STONES)));
    albedo.mulAssign(mix(float(1), i.a.y, patch));
    albedo.assign(mix(albedo, i.b.xyz.mul(swing(pebble, 0.32)).mul(swing(grit, 0.16)), dusty));
    // A patch stands a little proud.
    const lie = lieOf(mottle, broad).add(patch.mul(0.05)).toVar();
    albedo.mulAssign(mix(float(1), float(LOW_SHADE), low(lie)));
    albedo.mulAssign(mix(float(1), float(0.4), crack));
    const pool = puddle(LOOK.puddles.sub(PUDDLE_OFFSET).sub(lie)).toVar();
    albedo.mulAssign(mix(float(1), i.far.z, LOOK.wet.mul(mottle.oneMinus().mul(0.4).add(0.8).min(1))));
    albedo.mulAssign(mix(float(1), float(0.75), pool));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    const wetRough = i.far.y.add(mottle.sub(0.5).mul(0.2)).add(grit.sub(0.5).mul(0.1)).add(dusty.mul(0.2));
    s.roughness.assign(clamp(mix(mix(i.far.x, wetRough, LOOK.wet), float(0.04), pool), 0.03, 1));
    // Stones stand proud, more so where they lie loose; a patch stands a few millimetres above the old surface.
    const relief = grit.sub(0.5).mul(0.002).add(pebble.sub(0.5).mul(dusty.mul(0.006).add(0.002))).add(patch.mul(0.004)).sub(crack.mul(0.004).mul(jointRelief(reach(i.pixel))));
    s.height.assign(relief.mul(pool.oneMinus()));
    s.bump.assign(smoothstep(40, 8, length(positionWorld.sub(cameraPosition))).mul(smoothstep(0.06, 0.02, i.footprint)).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // Patches, dust and low spots under the same noise as up close, their finer grain, the cracks and the stones gone.
  far(i, s) {
    const patch = patches(i).toVar();
    const mottle = fbm3Coarse(i.p.mul(0.5).add(71)).toVar();
    const broad = broadOf(i).toVar();
    const old = i.colour.mul(swing(mottle, MOTTLE)).mul(mix(float(1), i.a.y, patch));
    const colour = mix(old, i.b.xyz, dustOf(i, broad, mottle, patch)).mul(mix(float(1), float(LOW_SHADE), low(lieOf(mottle, broad).add(patch.mul(0.05)))));
    farMottle(i, s, colour, mottle, float(0));
  },
};

export default look;
