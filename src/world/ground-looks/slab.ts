/**
 * Concrete laid in slabs: sidewalks (wet-surfaces.ts createSidewalkMaterial's look: 1.52 m slabs, each its own tone,
 * grit, stains, darker joints, damp, small puddles), walks, steps, squares of stone flags, and the kerbs.
 *
 * A used sidewalk shows its age slab by slab: here and there one was replaced and is lighter and cleaner than its
 * neighbours, one has a hairline crack from side to side, dirt has gathered along the joints, and trodden gum has
 * left dark spots. All of it is drawn per slab from hashes, box-filtered or faded by the pixel.
 *
 * params: a = (slab length along the grid, slab width across it, shift of each row in slabs, joint width),
 *         b = (swing of each slab's tone, swing of the stains, wear 0…1: how much of the age above shows,
 *              colour ÷ mean colour).
 */
import { abs, cameraPosition, clamp, float, floor, fract, length, mix, positionWorld, smoothstep, step, vec2 } from 'three/tsl';
import { LOOK } from '../../environment/api.ts';
import { bondCell, bondJoint, fbm3, grain, hash, jointRelief, jointShare, linear, puddle, reach, scaled, seen, swing, unitFade, type Rgb } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook } from '../ground-looks.ts';

/** How much darker a joint is than the slab. */
const JOINT_SHADE = 0.62;
/** Joints are never drawn sharper than this many metres: the soft edge of a sawn or tooled joint. */
const JOINT_SOFT = 0.012;
/** A joint's depth, metres. */
const JOINT_DEEP = 0.004;
/** The smooth margin the edging tool leaves either side of a joint: this many joint widths over all, this much lighter. */
const MARGIN_WIDE = 7, MARGIN = 0.05;

/**
 * Dirt along the joints: a band this many joint widths wide, its edge DIRT_SOFT metres soft, this much darker at
 * full wear where the slab is most stained (DIRT_MEAN of that on average).
 */
const DIRT_WIDE = 3, DIRT_SOFT = 0.05, DIRT = 0.16, DIRT_MEAN = 0.6;
/** Replaced slabs: this share of slabs at full wear, this much lighter, with this share of the others' stains and dirt. */
const REPLACED = 0.07, REPLACED_LIFT = 0.14, REPLACED_SOIL = 0.3;
/** Cracked slabs: this share of slabs at full wear; the crack's width in metres and how much darker it is. */
const CRACKED = 0.09, CRACK_WIDTH = 0.004, CRACK_SHADE = 0.5;
/** Gum: a cell of this many metres may hold a spot of this radius; this share of cells do at full wear; how dark it is. */
const GUM_CELL = 0.37, GUM = 0.016, GUM_SHARE = 0.16, GUM_SHADE = 0.5;

interface Slab { colour: Rgb; length: number; width: number; shift: number; joint: number; tone: number; stain: number; wear: number; lamp: number }

const kind = (s: Slab): GroundKindLook => {
  // The table holds the mean colour; the slabs themselves are a little lighter than that, their joints and the
  // dirt along them darker.
  const mean = 1 - jointShare(s.joint, s.length, s.width) * (1 - JOINT_SHADE) - jointShare(s.joint * DIRT_WIDE, s.length, s.width) * DIRT * DIRT_MEAN * s.wear;
  return {
    colour: scaled(s.colour, mean), roughness: 0.9, wetRoughness: 0.5, wetDarken: 0.68, lamp: s.lamp, mottle: s.stain,
    params: [s.length, s.width, s.shift, s.joint, s.tone, s.stain, s.wear, 1 / mean],
  };
};

const look: GroundLook = {
  family: 'slab',
  level: 'high',
  kinds: {
    // The vertex colour wet-surfaces.ts drew sidewalks with, × its 0.8.
    sidewalk: kind({ colour: scaled(linear('#c9c5bc'), 0.8), length: 1.52, width: 1.52, shift: 0, joint: 0.022, tone: 0.08, stain: 0.15, wear: 1, lamp: 1 }),
    // Walks: poured concrete without joints (the street grid's joints would cross a path at any angle), so without
    // a tone per slab either: with no joint between them, the street grid's cells would show as patches.
    path: kind({ colour: scaled(linear('#c6c1b5'), 0.8), length: 1.5, width: 1.5, shift: 0, joint: 0, tone: 0, stain: 0.17, wear: 0, lamp: 0.5 }),
    steps: kind({ colour: scaled(linear('#bfbab0'), 0.8), length: 1.2, width: 0.4, shift: 0, joint: 0.016, tone: 0.1, stain: 0.18, wear: 0.5, lamp: 0.5 }),
    // Stone flags in a running bond, tighter joints, stone's wider spread of tones.
    plaza: kind({ colour: scaled(linear('#c3bcae'), 0.8), length: 1.2, width: 0.6, shift: 0.5, joint: 0.012, tone: 0.12, stain: 0.12, wear: 0.6, lamp: 0.6 }),
    // Kerb stones and the walls under them: plain concrete, no joints. Lamps light the kerb as they do the sidewalk.
    kerb: kind({ colour: scaled(linear('#c2beb5'), 0.8), length: 1.5, width: 1.5, shift: 0, joint: 0, tone: 0, stain: 0.15, wear: 0, lamp: 1 }),
  },
  near(i, s) {
    const p = i.p;
    const cell = bondCell(i.uv.x, i.uv.y, i.a.x, i.a.y, i.a.z).toVar();
    const joint = bondJoint(cell, i.a.w, i.a.x, i.a.y, i.a.z, i.pixel.max(JOINT_SOFT)).toVar();
    // Each slab its own tone, kept while slabs are several pixels across.
    const long = reach(i.pixel).toVar();
    const units = unitFade(i.a.y.min(i.a.x), long).toVar();
    const pick = hash(cell.xy).toVar();
    const age = hash(cell.xy.add(vec2(7.3, 31.9))).toVar();
    const grit = grain(p, 60, i.footprint).toVar();
    const stain = fbm3(p.mul(0.7)).toVar();
    // A replaced slab: lighter, with little of its neighbours' stains and dirt. The others are as much darker as
    // keeps the mean.
    const share = i.b.z.mul(REPLACED);
    const replaced = step(share.oneMinus(), age).mul(units).toVar();
    const soil = mix(float(1), float(REPLACED_SOIL), replaced).toVar();
    const lift = mix(share.mul(-REPLACED_LIFT).mul(units), float(REPLACED_LIFT), replaced).add(1);
    const albedo = i.colour.mul(i.b.w).mul(swing(pick, i.b.x.mul(units))).mul(lift).mul(swing(grit, 0.07)).mul(swing(stain, i.b.y.mul(soil))).toVar();
    // Dirt along the joints, more where the slab is stained.
    const dirt = bondJoint(cell, i.a.w.mul(DIRT_WIDE), i.a.x, i.a.y, i.a.z, i.pixel.max(DIRT_SOFT));
    albedo.mulAssign(float(1).sub(dirt.mul(clamp(stain.mul(2.4).sub(0.6), 0.15, 1)).mul(i.b.z).mul(soil).mul(DIRT)));
    const margin = bondJoint(cell, i.a.w.mul(MARGIN_WIDE), i.a.x, i.a.y, i.a.z, i.pixel.max(0.01)).mul(unitFade(i.a.w.mul(MARGIN_WIDE), long.mul(0.5))).mul(i.b.z).toVar();
    albedo.mulAssign(margin.mul(MARGIN).add(1));
    albedo.mulAssign(mix(float(1), float(JOINT_SHADE), joint));
    // A hairline crack from side to side of some slabs, bending with the stains. Box-filtered across; a pixel wider
    // than the crack takes its share of it.
    const bend = stain.sub(0.5).mul(0.5).add(fract(age.mul(57.7)).sub(0.5).mul(cell.z.div(i.a.x).sub(0.5)).mul(0.5));
    const off = abs(cell.w.div(i.a.y).sub(fract(age.mul(13.1)).mul(0.5).add(0.25)).sub(bend)).mul(i.a.y);
    const wide = i.pixel.y.max(CRACK_WIDTH * 0.5).toVar();
    const crack = clamp(float(CRACK_WIDTH / 2).sub(off).div(wide).add(0.5), 0, 1).mul(float(CRACK_WIDTH).div(wide).min(1))
      .mul(step(i.b.z.mul(CRACKED).oneMinus(), fract(age.mul(91.3)))).mul(units).toVar();
    albedo.mulAssign(float(1).sub(crack.mul(1 - CRACK_SHADE)));
    // Gum trodden flat: dark round spots, gone once smaller than a pixel.
    const spot = floor(i.uv.div(GUM_CELL)).toVar();
    const where = hash(spot.add(vec2(3.7, 11.1))).toVar();
    const centre = spot.add(vec2(fract(where.mul(37.1)), fract(where.mul(91.7))).mul(0.7).add(0.15)).mul(GUM_CELL);
    const radius = fract(where.mul(17.3)).mul(0.6).add(0.7).mul(GUM);
    const gum = smoothstep(radius.add(i.footprint), radius.sub(i.footprint).max(0), length(i.uv.sub(centre)))
      .mul(step(where, i.b.z.mul(GUM_SHARE))).mul(seen(1 / (GUM * 3), long)).toVar();
    albedo.mulAssign(float(1).sub(gum.mul(1 - GUM_SHADE)));
    const lie = fbm3(p.mul(0.25).add(20)).toVar();
    const pool = puddle(LOOK.puddles.sub(0.14).sub(lie)).mul(joint.oneMinus()).toVar();
    albedo.mulAssign(mix(float(1), float(0.6), LOOK.wet.mul(stain.mul(0.4).add(0.6))));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    s.roughness.assign(clamp(mix(mix(i.far.x, stain.mul(0.25).add(0.38).add(grit.sub(0.5).mul(0.15)), LOOK.wet), float(0.04), pool), 0.03, 1));
    s.height.assign(grit.sub(0.5).mul(margin.mul(-0.7).add(1)).mul(0.0016).sub(joint.mul(JOINT_DEEP).mul(jointRelief(long))).sub(crack.mul(0.002)).mul(pool.oneMinus()));
    s.bump.assign(smoothstep(70, 10, length(positionWorld.sub(cameraPosition))).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
};

export default look;
