/**
 * The ground of residential lots that nothing maps: front and back yards. Lots about 6 m wide lie side by side, and
 * what tells one from the next is mostly how its grass is kept: a little greener here, gone to straw there, worn to
 * earth in spots, the change at the lot line soft. Along some stretches of the lot lines runs a bed or a hedge of
 * uneven width, shrubs with mulch between them; a few lots have a patio, a weathered rectangle of pavers or concrete.
 * The grass is the lawns' own sward (ground-sward.ts), so a yard runs on into a mapped lawn beside it. Damp darkens it;
 * yards hold no puddles.
 *
 * params: a = (share of the lots' plots with a patio, where along a lot line its noise starts a bed, swing of the tone
 *              from lot to lot, —),
 *         b = (swing of the blades, swing of the clumps, —, —).
 */
import { abs, clamp, float, floor, fract, mix, smoothstep, step, vec2 } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import {
  GROUND_PALETTE as P, bondCell, bondJoint, fbm3, fbm3Coarse, grain, hash, jointRelief, jointShare, linear, mixed, noise, reach, scaled, swing, unitFade, vec3Of, type Rgb,
} from '../ground-look-kit.ts';
import type { GroundLook, GroundLookInput, GroundLookSlots } from '../ground-looks.ts';
import { silk, sward, swardBump, swardHeight } from '../ground-sward.ts';

/** A lot's width, and the stretch of its depth that may hold one patio. Lots lie across the grid's y: the residential streets run along it. */
export const LOT = 6.1, PLOT = 13;
/** The tone changes from lot to lot over this share of a lot. */
const BLEND = 0.12;
/** How much of a lot's upkeep changes along its depth: the front is not kept as the back is. */
const ALONG_LOT = 0.5;
/** A patio's size, metres: from, to, along the depth and across the lot; it keeps this far off the lot lines. */
const PATIO_DEEP = [2.2, 4.4] as const, PATIO_WIDE = [2.2, 3.8] as const, PATIO_OFF = 0.8;
/** A patio's units and joints, metres, and how much darker a joint is. */
const UNIT = 0.4, COURSE = 0.4, JOINT = 0.008, JOINT_SHADE = 0.62;
/** A bed reaches this far from its lot line either way at its widest, metres, and its edge is this soft. */
const BED = 0.85, BED_SOFT = 0.22;
/**
 * Seen from higher up a bed gives way to the grass: in full while a pixel covers `from` metres of ground, down to
 * `left` of it at `to`. Beds lie along lot lines that are straight and parallel, and from a roof what is left of them
 * are short dark strokes, all one way: a pattern, where real ones melt into the shade of hedges and fences.
 */
const BED_SEEN = { from: 0.03, to: 0.14, left: 0.25 } as const;
/** The share of a bed its shrubs cover; what shows between them is mulch and soil. */
const PLANTED = 0.85;
/** Swing of the mowing-scale unevenness, as on lawns. */
const MOW = 0.2;
/** How far the worst kept lot has gone to straw, and how far its thin spots have worn to earth. */
const STRAW = 0.5, WORN = 0.6;

/** A patio: weathered concrete, or clay-coloured pavers on some lots. */
const concrete = linear('#8d887d'), clay = linear('#87756a');
const shrub = scaled(P.garden, 0.66);
/** What lies between a bed's shrubs: old mulch, dry soil and leaves. */
const litter = mixed(P.soil, P.dry, 0.35);

const MEANS = {
  grass: mixed(mixed(P.grass, P.dry, STRAW * 0.3), P.worn, WORN * 0.06),
  bed: mixed(litter, shrub, PLANTED),
  patio: scaled(mixed(concrete, clay, 0.35), 1 - jointShare(JOINT, UNIT, COURSE) * (1 - JOINT_SHADE)),
} as const satisfies Record<string, Rgb>;

/** The share of a plot its patio covers on average, and of all yard ground the beds do. */
export const PATIO_COVER = ((PATIO_DEEP[0] + PATIO_DEEP[1]) / 2) * ((PATIO_WIDE[0] + PATIO_WIDE[1]) / 2) / (LOT * PLOT), BED_COVER = 0.05;

/** The mean colour of yards where this share of plots has a patio. */
export function meanColour(patios: number): Rgb {
  return mixed(mixed(MEANS.grass, MEANS.bed, BED_COVER), MEANS.patio, patios * PATIO_COVER);
}

const PATIOS = 0.16;

interface Yard {
  /** The share of the pixel on a bed and on a patio; the rest is grass. */
  bed: N; patio: N;
  /** Upkeep, 0 (neglected) … 1 (tended), blended across the lot lines. */
  kept: N;
  /** The patio's own number, 0…1. */
  pick: N;
  /** How much of the lots is left: they give way to the mean colour as they shrink toward a pixel's longer side. */
  keep: N;
}

/** The yard at this pixel; `fray` (0…1, mean 0.5) frays the beds' edges and, a little, the patios'. */
function yardAt(i: GroundLookInput, fray: N): Yard {
  // Across the lots, half a lot off: the lot lines are where `t` is a half.
  const across = i.uv.y.div(LOT).add(noise(i.p.mul(0.21).add(47)).sub(0.5).mul(0.05)).toVar();
  const line = floor(across.sub(0.5)).toVar();
  const t = fract(across.sub(0.5)).toVar();
  const own = mix(hash(vec2(line, 7.3)), hash(vec2(line.add(1), 7.3)), smoothstep(0.5 - BLEND, 0.5 + BLEND, t));
  const kept = mix(own, noise(vec2(i.uv.x.mul(0.06), across.mul(0.9).add(0.2))), ALONG_LOT).toVar();
  // A bed along the lot line, where the noise of this line is over the gate, as wide as it is over it.
  const wide = smoothstep(i.a.y, 1, noise(vec2(i.uv.x.mul(0.17), line.mul(5.7).add(0.31)))).mul(BED).toVar();
  const off = abs(t.sub(0.5)).mul(LOT).toVar();
  const soft = reach(i.pixel).mul(0.5).max(BED_SOFT).toVar();
  const bed = smoothstep(wide.add(soft), wide.sub(soft), off.add(fray.sub(0.5).mul(0.5))).mul(smoothstep(0.02, 0.2, wide))
    .mul(mix(float(1), float(BED_SEEN.left), smoothstep(BED_SEEN.from, BED_SEEN.to, i.footprint))).toVar();
  // A patio: one rectangle at most in each plot of a lot.
  const lot = floor(across).toVar();
  const down = i.uv.x.add(hash(vec2(lot, 19.1)).mul(PLOT)).toVar();
  const id = vec2(lot, floor(down.div(PLOT))).toVar();
  const pick = hash(id.add(3.7)).toVar(), shape = hash(id.add(vec2(11.3, 5.1))).toVar();
  const half = vec2(mix(float(PATIO_DEEP[0]), float(PATIO_DEEP[1]), shape), mix(float(PATIO_WIDE[0]), float(PATIO_WIDE[1]), fract(shape.mul(7.9)))).mul(0.5).toVar();
  const room = vec2(PLOT / 2, LOT / 2 - PATIO_OFF).sub(half);
  const centre = vec2(fract(shape.mul(23.1)), fract(shape.mul(53.7))).mul(2).sub(1).mul(room);
  const at = vec2(fract(down.div(PLOT)).sub(0.5).mul(PLOT), fract(across).sub(0.5).mul(LOT)).sub(centre);
  const past = abs(at).sub(half).add(fray.sub(0.5).mul(0.025)).toVar();
  const cover = clamp(float(0.5).sub(past.div(i.pixel.max(0.02))), 0, 1).toVar();
  const patio = cover.x.mul(cover.y).mul(step(pick, i.a.x)).toVar();
  return { bed: bed.mul(patio.oneMinus()), patio, kept, pick: pick.div(i.a.x.max(1e-3)), keep: unitFade(float(LOT), reach(i.pixel)).toVar() };
}

/** The grass of a lot kept this well, before its fine detail; `rough` (0…1, mean 0.5) breaks the worn spots' edges. (colour; how worn: w) */
function turf(i: GroundLookInput, kept: N, mow: N, rough: N): { colour: N; worn: N } {
  const broad = noise(i.p.mul(0.16).add(7)).toVar();
  const straw = smoothstep(0.6, 0.0, kept.add(broad.sub(0.5).mul(0.7))).mul(STRAW);
  const worn = smoothstep(0.62, 0.8, mow.add(rough.sub(0.5).mul(0.2))).mul(smoothstep(0.75, 0.15, kept)).mul(WORN).toVar();
  const c = mix(vec3Of(P.grass), vec3Of(P.dry), straw).mul(swing(mow, MOW)).mul(swing(kept, i.a.z.negate()));
  return { colour: silk(mix(c, vec3Of(P.worn), worn), worn), worn };
}

/** A patio's own stone. */
const stone = (yard: Yard): N => mix(vec3Of(concrete), vec3Of(clay), step(0.65, fract(yard.pick.mul(5.3)))).mul(swing(yard.pick, 0.12));

function finish(i: GroundLookInput, s: GroundLookSlots, yard: Yard, colour: N): void {
  const albedo = mix(i.colour, colour, yard.keep);
  // Paving darkens more than grass when wet, and is smoother.
  s.albedo.assign(albedo.mul(mix(float(1), mix(i.far.z, float(0.64), yard.patio), LOOK.wet)));
  s.roughness.assign(mix(i.far.x, i.far.y, LOOK.wet).sub(yard.patio.mul(0.1)));
  s.lamp.assign(i.lamp);
  s.glare.assign(LOOK.wet.mul(i.lamp));
}

const look: GroundLook = {
  family: 'yard',
  level: 'high',
  kinds: {
    yard: {
      colour: meanColour(PATIOS), roughness: 0.95, wetRoughness: 0.7, wetDarken: 0.78, lamp: 0.15, mottle: MOW,
      params: [PATIOS, 0.6, 0.1, 0, 0.2, 0.12],
    },
  },
  near(i, s) {
    const p = i.p;
    const w = sward(i);
    // The lawns' own mowing-scale noise.
    const mow = fbm3(p.mul(0.35).add(3)).toVar();
    const yard = yardAt(i, w.clump);
    const t = turf(i, yard.kept, mow, w.clump);
    // A badly kept lawn is longer and rougher.
    const rank = yard.kept.oneMinus().mul(0.8).add(0.6);
    const grass = t.colour.mul(swing(w.blade, i.b.x.mul(rank))).mul(swing(w.clump, i.b.y)).mul(swing(w.tuft, float(0.1)));
    // Shrubs stand in rounded clumps with mulch between them.
    const clump = noise(p.mul(1.7).add(11)).toVar();
    const planted = smoothstep(0.2, 0.42, clump.add(w.clump.sub(0.5).mul(0.3))).toVar();
    const mulch = mix(vec3Of(litter), vec3Of(P.dry), smoothstep(0.5, 0.8, w.clump).mul(0.35)).mul(swing(w.blade, 0.3));
    const bed = mix(mulch, vec3Of(shrub).mul(swing(clump, 0.35)).mul(swing(w.blade, 0.3)).mul(swing(w.clump, 0.2)), planted);
    const cell = bondCell(i.uv.x, i.uv.y, float(UNIT), float(COURSE), float(0.5)).toVar();
    const joint = bondJoint(cell, float(JOINT), float(UNIT), float(COURSE), float(0.5), i.pixel.max(0.004)).toVar();
    const tones = swing(hash(cell.xy), unitFade(float(COURSE), w.long).mul(0.08));
    const grit = grain(p, 60, i.footprint);
    const patio = stone(yard).mul(swing(mow, 0.3)).mul(tones).mul(swing(grit, 0.1)).mul(mix(float(1), float(JOINT_SHADE), joint));
    finish(i, s, yard, mix(mix(grass, bed, yard.bed), patio, yard.patio));
    const soft = swardHeight(w, mow).add(planted.mul(yard.bed).mul(clump.sub(0.4)).mul(0.05).mul(smoothstep(0.3, 0.1, w.long)));
    s.height.assign(mix(soft, grit.sub(0.5).mul(0.0012).sub(joint.mul(0.003).mul(jointRelief(w.long))), yard.patio));
    s.bump.assign(swardBump());
  },
  far(i, s) {
    const mow = fbm3Coarse(i.p.mul(0.35).add(3)).toVar();
    const yard = yardAt(i, float(0.5));
    const t = turf(i, yard.kept, mow, float(0.5));
    const patio = stone(yard).mul(swing(mow, 0.3)).mul(1 - jointShare(JOINT, UNIT, COURSE) * (1 - JOINT_SHADE));
    finish(i, s, yard, mix(mix(t.colour, vec3Of(MEANS.bed), yard.bed), patio, yard.patio));
  },
};

export default look;
