/**
 * Concrete unit pavers in a running bond on the street grid: small ones on paths, larger ones on squares, and
 * large-format square ones, weathered, on the campus ground between buildings. Warm greys and buffs, each unit its
 * own tone, a few darker units and, on paths, a minority of units in a muted clay tone;
 * sanded joints box-filtered by the pixel, grit and stains, damp and small puddles as on the sidewalk. From afar
 * units and joints fade to the mean colour, which stays a warm grey: no red stripe across a lawn.
 *
 * params: a = (unit length along the grid, unit width across it, share of clay-tinted units, joint width),
 *         b = (swing of each unit's tone, share of dark units, swing of the stains, colour ÷ mean colour).
 */
import { cameraPosition, clamp, float, length, mix, positionWorld, smoothstep, step, vec3 } from 'three/tsl';
import { LOOK } from '../../environment/api.ts';
import { bondCell, bondJoint, farMottle, fbm3, fbm3Coarse, grain, hash, jointRelief, jointShare, linear, puddle, reach, scaled, swing, unitFade, vec3Of, type Rgb } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook } from '../ground-looks.ts';

/** Sanded joints against the units. */
const JOINT_SHADE = 0.55;
/** Units this much darker are the dark ones (a darker batch, or worn and dirty). */
const DARK_UNIT = 0.72;
/** Each row is shifted by half a unit. */
const BOND_SHIFT = 0.5;
/** A clay-tinted unit's colour ÷ a buff unit's colour, per channel (linear). */
export const CLAY_TINT: Rgb = ((): Rgb => {
  const clay = linear('#a58f80'), buff = linear('#b3a894');
  return [clay[0] / buff[0], clay[1] / buff[1], clay[2] / buff[2]];
})();

/** The mean of the units' tint when this share of them is clay: 1 where none is. */
export const meanTint = (clay: number): Rgb => [1 + (CLAY_TINT[0] - 1) * clay, 1 + (CLAY_TINT[1] - 1) * clay, 1 + (CLAY_TINT[2] - 1) * clay];

interface Pavers { colour: Rgb; length: number; width: number; joint: number; tone: number; dark: number; clay: number; stain: number; lamp: number }

const kind = (s: Pavers): GroundKindLook => {
  const mean = (1 - jointShare(s.joint, s.length, s.width) * (1 - JOINT_SHADE)) * (1 - s.dark * (1 - DARK_UNIT));
  const tint = meanTint(s.clay);
  const c = scaled(s.colour, mean);
  return {
    colour: [c[0] * tint[0], c[1] * tint[1], c[2] * tint[2]],
    roughness: 0.88, wetRoughness: 0.5, wetDarken: 0.66, lamp: s.lamp, mottle: s.stain,
    params: [s.length, s.width, s.clay, s.joint, s.tone, s.dark, s.stain, 1 / mean],
  };
};

const look: GroundLook = {
  family: 'pavers',
  level: 'high',
  kinds: {
    // Holland-size concrete pavers in buff and warm grey, about one in six a muted clay.
    'path-pavers': kind({ colour: linear('#b3a894'), length: 0.2, width: 0.1, joint: 0.005, tone: 0.12, dark: 0.06, clay: 0.16, stain: 0.12, lamp: 0.5 }),
    'plaza-pavers': kind({ colour: linear('#aaa397'), length: 0.4, width: 0.2, joint: 0.006, tone: 0.09, dark: 0.02, clay: 0, stain: 0.12, lamp: 0.6 }),
    // Precast squares 0.6 m a side, each row half a unit along: neither the sidewalk's 1.5 m cast slabs nor a
    // square's oblong flags. Warm grey, wider joints with dirt in them, heavier stains.
    forecourt: kind({ colour: linear('#a8a092'), length: 0.6, width: 0.6, joint: 0.009, tone: 0.07, dark: 0.03, clay: 0, stain: 0.2, lamp: 0.5 }),
  },
  near(i, s) {
    const p = i.p;
    const shift = float(BOND_SHIFT);
    const cell = bondCell(i.uv.x, i.uv.y, i.a.x, i.a.y, shift).toVar();
    const joint = bondJoint(cell, i.a.w, i.a.x, i.a.y, shift, i.pixel.max(0.003)).toVar();
    // Per-unit tone and tint only while units are several pixels across: smaller, they would change from pixel to pixel.
    const keep = unitFade(i.a.y, i.pixel.x.max(i.pixel.y)).toVar();
    const id = cell.xy.toVar();
    const tone = swing(hash(id), i.b.x.mul(keep));
    const dark = mix(float(1), float(DARK_UNIT), step(float(1).sub(i.b.y), hash(id.yx.add(5.3))));
    const unit = mix(float(1).sub(i.b.y.mul(1 - DARK_UNIT)), dark, keep);
    // The table's colour has the clay units mixed in by their share: undo that, then tint this unit buff or clay.
    const clayTint = vec3Of(CLAY_TINT);
    const own = mix(vec3(1, 1, 1), clayTint, step(float(1).sub(i.a.z), hash(id.add(11.7))));
    const tint = mix(vec3(1, 1, 1), own.div(mix(vec3(1, 1, 1), clayTint, i.a.z)), keep);
    const grit = grain(p, 50, i.footprint).toVar();
    const stain = fbm3(p.mul(0.5).add(7)).toVar();
    const albedo = i.colour.mul(i.b.w).mul(tint).mul(tone).mul(unit).mul(swing(grit, 0.06)).mul(swing(stain, i.b.z)).toVar();
    albedo.mulAssign(mix(float(1), float(JOINT_SHADE), joint));
    const lie = fbm3(p.mul(0.25).add(50)).toVar();
    const pool = puddle(LOOK.puddles.sub(0.16).sub(lie)).mul(joint.oneMinus()).toVar();
    albedo.mulAssign(mix(float(1), float(0.6), LOOK.wet.mul(stain.mul(0.4).add(0.6))));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    s.roughness.assign(clamp(mix(mix(i.far.x, stain.mul(0.25).add(0.36).add(grit.sub(0.5).mul(0.12)), LOOK.wet), float(0.04), pool), 0.03, 1));
    s.height.assign(grit.sub(0.5).mul(0.002).sub(joint.mul(0.004).mul(jointRelief(reach(i.pixel)))).mul(pool.oneMinus()));
    s.bump.assign(smoothstep(40, 8, length(positionWorld.sub(cameraPosition))).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // Units and joints at their mean, under the same stains as up close.
  far(i, s) {
    farMottle(i, s, i.colour, fbm3Coarse(i.p.mul(0.5).add(7)), i.b.z);
  },
};

export default look;
