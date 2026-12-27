/**
 * Private and commercial hardscape, in three makes: poured concrete, broom-finished, with a sawn joint every 3 m;
 * dark sealed asphalt; warm unit pavers. A driveway is of one make, picked with its tone by the polygon's random
 * number, so neighbours differ. The ground nothing maps on commercial land is laid in large pours on the street
 * grid, each of one make and tone: concrete mostly, patched with asphalt. Grit, stains, damp and small puddles as on
 * the sidewalk.
 *
 * params: a = (share of asphalt, share of pavers, a pour's width in metres or 0 for one make per polygon,
 *              swing of the tone from one polygon or pour to the next).
 */
import { cameraPosition, clamp, float, floor, fract, length, mix, positionWorld, select, smoothstep, step, vec2, vec4 } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import {
  bondCell, bondJoint, farMottle, fbm3, fbm3Coarse, grain, hash, jointRelief, jointShare, linear, noise, puddle, reach, scaled, swing, unitFade, vec3Of, type Rgb
} from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook, GroundLookInput } from '../ground-looks.ts';

/** How much darker a joint is than the unit. */
const JOINT_SHADE = 0.5;
/** Swing of the stains. */
const STAIN = 0.15;
/** Broom marks on the concrete: fine ridges this many to the metre across the grid's x. */
const BROOM = 60;

/** One make: its units (length, width, shift of each row in units, joint width), colour, and how it takes light. */
interface Make { colour: Rgb; units: readonly [number, number, number, number]; tone: number; grit: number; broom: number; roughness: number; wetRoughness: number }
export const MAKES = {
  concrete: { colour: scaled(linear('#bdb9af'), 0.8), units: [3, 3, 0, 0.004], tone: 0.03, grit: 0.07, broom: 0.06, roughness: 0.9, wetRoughness: 0.5 },
  asphalt: { colour: linear('#404143'), units: [3, 3, 0, 0], tone: 0, grit: 0.16, broom: 0, roughness: 0.84, wetRoughness: 0.3 },
  pavers: { colour: linear('#9d8d7f'), units: [0.2, 0.1, 0.5, 0.005], tone: 0.13, grit: 0.06, broom: 0, roughness: 0.88, wetRoughness: 0.5 },
} as const satisfies Record<string, Make>;

/** A make's mean colour, joints included. */
const meanOf = (m: Make): Rgb => scaled(m.colour, 1 - jointShare(m.units[3], m.units[0], m.units[1]) * (1 - JOINT_SHADE));

/** The mean colour of ground with these shares of asphalt and pavers, the rest concrete. */
export function meanColour(asphalt: number, pavers: number): Rgb {
  const c = meanOf(MAKES.concrete), a = meanOf(MAKES.asphalt), p = meanOf(MAKES.pavers);
  const k = 1 - asphalt - pavers;
  return [c[0] * k + a[0] * asphalt + p[0] * pavers, c[1] * k + a[1] * asphalt + p[1] * pavers, c[2] * k + a[2] * asphalt + p[2] * pavers];
}

const kind = (asphalt: number, pavers: number, pour: number, tone: number, lamp: number): GroundKindLook => ({
  colour: meanColour(asphalt, pavers), roughness: 0.9, wetRoughness: 0.5, wetDarken: 0.66, lamp, mottle: STAIN,
  params: [asphalt, pavers, pour, tone],
});

/** The pixel's make number and tone number, both 0…1: its pour's (columns of the street grid, each cut at its own lengths), or its polygon's. */
function draw(i: GroundLookInput): N {
  const width = i.a.z.max(1);
  const col = floor(i.uv.x.div(width)).toVar();
  const len = hash(vec2(col, 3.7)).mul(1.2).add(0.8).mul(width);
  const row = floor(i.uv.y.add(hash(vec2(col, 9.1)).mul(50)).div(len)).toVar();
  const pour = vec2(hash(vec2(col, row)), hash(vec2(row, col).add(13.3)));
  return select(i.a.z.greaterThan(0), pour, vec2(i.seed, fract(i.seed.mul(7.31))));
}

/** (asphalt, pavers): 1 for the make the number picks, both 0 for concrete. */
const makeOf = (i: GroundLookInput, number: N): N => vec2(float(1).sub(step(i.a.x, number)), step(float(1).sub(i.a.y), number));

/** One of the three makes' values, by `make` from makeOf. */
const pick = (make: N, concrete: N, asphalt: N, pavers: N): N => mix(mix(concrete, asphalt, make.x), pavers, make.y);

/**
 * The colour of this pixel's make and tone, `mean` true for the make's mean colour and false for its units'. Pours
 * give way to the kind's mean colour as they shrink toward a pixel's longer side, where they would flicker.
 */
function colourOf(i: GroundLookInput, d: N, make: N, mean: boolean): N {
  const of = (m: Make): N => vec3Of(mean ? meanOf(m) : m.colour);
  const own = pick(make, of(MAKES.concrete), of(MAKES.asphalt), of(MAKES.pavers)).mul(swing(d.y, i.a.w));
  const keep = select(i.a.z.greaterThan(0), unitFade(i.a.z, reach(i.pixel)), float(1));
  return mix(i.colour, own, keep);
}

const look: GroundLook = {
  family: 'paving',
  level: 'high',
  kinds: {
    // Asphalt most often, then concrete, then interlocking pavers.
    driveway: kind(0.45, 0.2, 0, 0.1, 0.4),
    // Pours about 12 m wide and 10 to 24 m long.
    base: kind(0.08, 0, 12, 0.09, 0.35),
  },
  near(i, s) {
    const p = i.p;
    const d = draw(i).toVar();
    const make = makeOf(i, d.x).toVar();
    const C = MAKES.concrete, A = MAKES.asphalt, P = MAKES.pavers;
    const units = pick(make, vec4(...C.units), vec4(...A.units), vec4(...P.units)).toVar();
    // (swing of each unit's tone, swing of the grit, roughness dry, roughness wet)
    const takes = pick(make, vec4(C.tone, C.grit, C.roughness, C.wetRoughness), vec4(A.tone, A.grit, A.roughness, A.wetRoughness), vec4(P.tone, P.grit, P.roughness, P.wetRoughness)).toVar();
    const cell = bondCell(i.uv.x, i.uv.y, units.x, units.y, units.z).toVar();
    const joint = bondJoint(cell, units.w, units.x, units.y, units.z, i.pixel.max(0.003)).toVar();
    const tone = swing(hash(cell.xy), takes.x.mul(unitFade(units.y, reach(i.pixel))));
    const grit = grain(p, 55, i.footprint).toVar();
    const stain = fbm3(p.mul(0.6).add(37)).toVar();
    // Broom marks on concrete only, fading to their mean once they are under a pixel or two.
    const brushed = make.x.oneMinus().mul(make.y.oneMinus()).mul(C.broom);
    const broom = mix(float(0.5), noise(vec2(i.uv.x.mul(BROOM), i.uv.y.mul(3))), smoothstep(1.0, 0.4, i.pixel.x.mul(BROOM))).toVar();
    const albedo = colourOf(i, d, make, false).mul(tone).mul(swing(grit, takes.y)).mul(swing(stain, STAIN)).mul(swing(broom, brushed)).toVar();
    albedo.mulAssign(mix(float(1), float(JOINT_SHADE), joint));
    // Puddles lie in the stains' dark spots: the low ones, where water stood before.
    const pool = puddle(LOOK.puddles.sub(0.14).sub(stain)).mul(joint.oneMinus()).toVar();
    albedo.mulAssign(mix(float(1), float(0.6), LOOK.wet.mul(stain.mul(0.4).add(0.6))));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    const wetRough = takes.w.add(stain.sub(0.5).mul(0.25)).add(grit.sub(0.5).mul(0.15));
    s.roughness.assign(clamp(mix(mix(takes.z, wetRough, LOOK.wet), float(0.04), pool), 0.03, 1));
    s.height.assign(grit.sub(0.5).mul(0.003).add(broom.sub(0.5).mul(brushed.mul(0.02))).sub(joint.mul(0.004).mul(jointRelief(reach(i.pixel)))).mul(pool.oneMinus()));
    s.bump.assign(smoothstep(60, 10, length(positionWorld.sub(cameraPosition))).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // The make's mean colour and tone under the same stains as up close.
  far(i, s) {
    const d = draw(i).toVar();
    farMottle(i, s, colourOf(i, d, makeOf(i, d.x), true), fbm3Coarse(i.p.mul(0.6).add(37)), float(STAIN));
  },
};

export default look;
