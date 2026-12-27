/**
 * Worn asphalt (design doc 5.16.4): stone grit, metre-scale mottling, faintly darker strips along the road, cracks
 * along and across it sealed with tar; standing water in the low spots, a soaked band round each puddle, damp
 * elsewhere; a near mirror in the puddles, a rough one elsewhere. The road is the look wet-surfaces.ts createGroundMaterial gives road pixels; lanes
 * and parking lots are older: paler, more patched, more cracked.
 *
 * Here and there a utility cut: a rectangle along the street grid relaid in newer, darker asphalt or left from long
 * ago and paler, its edge sealed with a line of tar. On parking lots, oil stains where engines stand.
 *
 * Along a kerb (the strip that carries `edge`) lies the gutter: grit and litter in a darker, dirtier band of uneven
 * width, a dark line at the kerb's foot, damp that lingers when the road has dried, and the first water to stand
 * when it rains. With `edge` at 0 the drawing is the plain road.
 *
 * params: a = (strip threshold, strip shade, share of the crack cells with a crack, width of the tar on it in metres),
 *         b = (share of the street grid's cells with a utility cut, strength of the oil stains, —, —).
 */
import { If, abs, clamp, float, floor, fract, length, mix, smoothstep, step, vec2, vec3 } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import { cracks, fbm3, fbm4, grain, hash, jointRelief, noise, reach, seen, unitFade } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook, GroundLookInput, GroundLookSlots } from '../ground-looks.ts';

/** Utility cuts: one may lie in each cell of this many metres along and across the street grid (a lane's width across). */
const CUT_CELL = [7.3, 3.4] as const;
/** A cut's half-length along the street and half-width across it, metres: from, to. */
const CUT_ALONG = [0.6, 3.2] as const, CUT_ACROSS = [0.4, 1.4] as const;
/** The tar that seals a cut's edge: its width in metres and its shade. */
const CUT_SEAL = 0.045, CUT_SEAL_SHADE = 0.55;
/** A cut's tone: this share of cuts are newer and darker (from, to), the rest older and paler (from, to). */
const CUT_NEW = 0.6, CUT_NEW_TONE = [0.66, 0.86] as const, CUT_OLD_TONE = [1.1, 1.25] as const;
/** How much of the road's mottling a cut covers with its own even tone. */
const CUT_EVEN = 0.8;
/** How much of the stones' relief a dry road shows, and how far its bared stones pale. */
const DRY_RELIEF = 0.4, DRY_STONES = 0.45;
/** The tar on a crack: its shade. */
const TAR = 0.5;
/** The road's mottling as a factor on its colour, 0.72 to 1.27 up close; from above, where a pixel covers a foot of road, half that: a road seen from a tower is one even grey. */
const mottling = (mottle: N, footprint: N): N => mottle.sub(0.5).mul(mix(float(0.55), float(0.26), smoothstep(0.03, 0.14, footprint))).add(0.995);
/** A cut's tone gives way to the road's own as a pixel grows from the one to the other of these, metres. */
const CUT_FADE = [0.03, 0.16] as const;
/** Oil stains: one may lie in each parking stall of this size (metres), a soft blot of up to this radius. */
const STALL = [2.6, 5.4] as const, OIL_RADIUS = 0.38;
/** The gutter: how much darker the road is stained there, the colour of the silt on it, how much darker the line at the kerb's foot. */
const GUTTER_STAIN = 0.3, GUTTER_SILT = [0.15, 0.135, 0.11] as const, GUTTER_LINE = 0.4;
/** The gutter lies this much lower in the lie of the road (puddles fill it first), and keeps damp as if the road were this power of its wetness. */
const GUTTER_DIP = 0.14, GUTTER_DAMP = 0.4;
/** The gutter is drawn in full while what shows of its strip is five pixels wide, and not at all under two and a half. */
const GUTTER_SEEN = { from: 0.2, to: 0.4 } as const;

const kind = (colour: readonly [number, number, number], strip: number, stripShade: number, cracked: number, tar: number, cuts: number, oil: number): GroundKindLook => ({
  colour, roughness: 0.86, wetRoughness: 0.4, wetDarken: 0.5, lamp: 1, mottle: 0.14,
  params: [strip, stripShade, cracked, tar, cuts, oil, 0, 0],
});

/** The share of [x − pixel/2, x + pixel/2] inside [−half, half], for x = `d` + half measured from the edge: 1 well inside, 0 well outside. */
const inside = (d: N, pixel: N): N => clamp(float(0.5).sub(d.div(pixel)), 0, 1);

/**
 * Utility cuts at this spot: (how much of the pixel a cut covers, how much of it the tar on the cut's edge covers,
 * the cut's tone as a factor on the kind's colour). Box-filtered by the pixel; a cut only a few pixels wide has the
 * road's own tone.
 */
function cuts(i: GroundLookInput): N {
  const size = vec2(CUT_CELL[0], CUT_CELL[1]);
  const cell = floor(i.uv.div(size)).toVar();
  const pick = hash(cell).toVar();
  const shape = hash(cell.add(vec2(17.3, 5.1))).toVar();
  const half = vec2(mix(float(CUT_ALONG[0]), float(CUT_ALONG[1]), shape), mix(float(CUT_ACROSS[0]), float(CUT_ACROSS[1]), fract(shape.mul(31.7)))).toVar();
  // Anywhere in its cell that keeps it clear of the cell's edges.
  const room = size.mul(0.5).sub(half).sub(0.15);
  const centre = cell.add(0.5).mul(size).add(vec2(fract(pick.mul(37.1)), fract(pick.mul(91.7))).mul(2).sub(1).mul(room));
  const d = abs(i.uv.sub(centre)).sub(half).toVar();
  const pixel = i.pixel.max(0.004).toVar();
  const cover = inside(d.x, pixel.x).mul(inside(d.y, pixel.y)).mul(step(i.b.x.oneMinus(), pick)).toVar();
  const within = inside(d.x.add(CUT_SEAL), pixel.x).mul(inside(d.y.add(CUT_SEAL), pixel.y));
  const age = fract(pick.mul(53.3)).toVar();
  const newer = mix(float(CUT_NEW_TONE[0]), float(CUT_NEW_TONE[1]), age.div(CUT_NEW));
  const older = mix(float(CUT_OLD_TONE[0]), float(CUT_OLD_TONE[1]), age.sub(CUT_NEW).div(1 - CUT_NEW));
  const tone = mix(float(1), mix(older, newer, step(age, float(CUT_NEW))), unitFade(half.y.mul(2), reach(pixel)).mul(smoothstep(CUT_FADE[1], CUT_FADE[0], i.footprint).mul(0.75).add(0.25)));
  return vec3(cover, cover.mul(within.oneMinus()), tone);
}

/** `albedo` with the cut `cut` (from cuts) laid over it: `fresh` is the cut's own surface, without the road's mottling. */
const withCut = (albedo: N, cut: N, fresh: N): N =>
  mix(albedo, mix(albedo, fresh, CUT_EVEN).mul(cut.z), cut.x).mul(mix(float(1), float(CUT_SEAL_SHADE), cut.y));

/** Where the road was resurfaced in strips along the street grid: noise stretched along it. strip01 is how it lies (0 or 1), stripTone how it looks, its edges long worn away. */
const strips = (i: GroundLookInput): N => noise(vec2(i.uv.x.mul(0.045), i.uv.y.mul(0.3)).add(41)).toVar();
const strip01 = (i: GroundLookInput, n: N): N => smoothstep(i.a.x, i.a.x.add(0.03), n);
const stripTone = (i: GroundLookInput, n: N): N => mix(float(1), i.a.y, smoothstep(i.a.x.sub(0.14), i.a.x.add(0.16), n));

/** The puddles' outlines on a road half dry fade by CALM_SHARE as a pixel grows from the one to the other of these, metres. */
const CALM = [0.02, 0.12] as const, CALM_SHARE = 0.75;

/** The lie rises or falls by about this much over a metre: what a pixel covering a metre of ground spans of it. */
const LIE_SLOPE = 0.3;

/**
 * The water on it, from the lie of the surface (`lie`) and how wet the spot is (`wet`: LOOK.wet, more in a gutter);
 * writes the slots the mirror reads and returns the colour factor.
 */
function water(s: GroundLookSlots, lie: N, wet: N, grit: N, relief: N, footprint: N): N {
  const under = LOOK.puddles.sub(lie).toVar();
  // A puddle's edge is drawn no thinner than the ground a pixel covers: far off it would flicker as a hard line.
  const blur = footprint.mul(LIE_SLOPE / 2).toVar();
  const pool = smoothstep(blur.negate(), blur.add(0.03), under).mul(wet).toVar();
  const soaked = smoothstep(-0.16, 0.0, under).mul(wet).toVar();
  const damp = wet.mul(soaked.mul(0.45).add(0.55)).toVar();
  const wetRough = mix(float(0.36), float(0.17), soaked).add(grit.sub(0.5).mul(0.1)).add(relief.oneMinus().mul(0.1));
  s.roughness.assign(clamp(mix(mix(float(0.86), wetRough, wet), float(0.03), pool), 0.02, 1));
  s.pool.assign(pool);
  s.sheen.assign(clamp(pool.add(soaked.mul(0.45)).add(damp.mul(0.2)), 0, 1));
  s.shine.assign(wet);
  s.lamp.assign(1);
  s.glare.assign(wet);
  // On a drying road seen from above, damp and dry give way to their mean: small puddles would be blotches on it.
  const calm = smoothstep(CALM[0], CALM[1], footprint).mul(smoothstep(0.9, 0.4, wet)).mul(CALM_SHARE);
  return mix(mix(float(1), float(0.5), damp).mul(mix(float(1), float(0.55), pool)), float(1).sub(wet.mul(0.35)), calm);
}

const look: GroundLook = {
  family: 'asphalt',
  level: 'low',
  kinds: {
    road: kind([0.064, 0.066, 0.07], 0.6, 0.86, 0.3, 0.045, 0.05, 0),
    lane: kind([0.082, 0.083, 0.086], 0.52, 0.88, 0.5, 0.035, 0.2, 0),
    parking: kind([0.076, 0.078, 0.082], 0.55, 0.88, 0.45, 0.035, 0.1, 0.45),
  },
  near(i, s) {
    const p = i.p;
    // Each grain of noise fades to its average once it is smaller than a pixel or two: left in, it shimmers. The
    // relief as a whole goes the same way: where a pixel covers more ground than its bumps are wide, the bumps are
    // drawn as a rougher surface instead (a wider, steadier highlight) and not as normals.
    const relief = smoothstep(0.09, 0.02, i.footprint).toVar();
    const grit = grain(p, 46, i.footprint).toVar();
    const fineGrit = grain(p, 140, i.footprint).toVar();
    const mottle = fbm3(p.mul(0.55)).toVar();
    const resurfaced = strips(i);
    const strip = strip01(i, resurfaced).toVar();
    const crack = cracks(i.uv, i.pixel, i.a.z, i.a.w, smoothstep(0.12, 0.05, i.footprint)).toVar();
    const albedo = i.colour.mul(mottling(mottle, i.footprint)).mul(grit.mul(0.34).add(0.83)).toVar();
    albedo.mulAssign(smoothstep(0.62, 0.85, fineGrit).mul(LOOK.wet.oneMinus()).mul(DRY_STONES).add(1));
    albedo.mulAssign(stripTone(i, resurfaced));
    albedo.mulAssign(mix(float(1), float(TAR), crack));
    albedo.assign(withCut(albedo, cuts(i).toVar(), i.colour.mul(grit.mul(0.34).add(0.83))));
    // Oil where engines stand: a soft blot in some stalls, broken up by the mottling, gone once it is a few pixels wide.
    const stall = floor(i.uv.div(vec2(STALL[0], STALL[1]))).toVar();
    const drip = hash(stall.add(vec2(9.1, 2.3))).toVar();
    const from = fract(i.uv.div(vec2(STALL[0], STALL[1]))).sub(vec2(0.5, 0.3).add(vec2(drip, fract(drip.mul(47.9))).sub(0.5).mul(vec2(0.3, 0.25)))).mul(vec2(STALL[0], STALL[1]));
    const oil = smoothstep(0.25, 1, length(from).div(fract(drip.mul(19.3)).mul(0.6).add(0.4).mul(OIL_RADIUS)).add(mottle.sub(0.5).mul(0.9))).oneMinus()
      .mul(step(0.4, fract(drip.mul(7.7)))).mul(i.b.y).mul(seen(4, i.footprint));
    albedo.mulAssign(float(1).sub(oil));
    // The gutter: `gutter` is 1 at the kerb's foot and 0 where the strip ends and wherever there is no strip.
    const gutter = float(0).toVar(), dirt = float(0).toVar();
    If(i.edge.greaterThan(0), () => {
      const shown = smoothstep(GUTTER_SEEN.from, GUTTER_SEEN.to, i.edgeStep).oneMinus().toVar();
      gutter.assign(smoothstep(0, 0.6, i.edge).mul(shown));
      // The road is stained along the kerb, more on some stretches than on others.
      const drift = noise(p.mul(0.9).add(23)).toVar();
      albedo.mulAssign(float(1).sub(gutter.mul(drift.mul(0.8).add(0.6)).mul(GUTTER_STAIN)));
      // Silt and grit drift against the kerb in a band of uneven width, none on some stretches, with litter in it:
      // dark flecks and paler ones the size of a leaf or a butt.
      const to = clamp(drift.mul(1.6).sub(0.1).add(grit.sub(0.5).mul(0.3)), -0.2, 0.75).toVar();
      const soft = i.edgeStep.max(0.1).toVar();
      dirt.assign(smoothstep(to.sub(soft), to.add(soft), i.edge.oneMinus()).oneMinus().mul(smoothstep(0, 0.2, i.edge)).mul(shown));
      const silt = vec3(GUTTER_SILT[0], GUTTER_SILT[1], GUTTER_SILT[2]).mul(grit.mul(0.5).add(0.75));
      albedo.assign(mix(albedo, silt, dirt.mul(mottle.mul(0.45).add(0.5))));
      albedo.assign(mix(albedo, vec3(0.02, 0.02, 0.018), smoothstep(0.7, 0.78, fineGrit).mul(dirt).mul(0.6)));
      albedo.assign(mix(albedo, vec3(0.2, 0.15, 0.07), smoothstep(0.3, 0.22, fineGrit).mul(dirt).mul(0.5)));
      // Shadow and dirt at the kerb's foot; a line thinner than a pixel is as much fainter.
      const line = smoothstep(float(0.8).sub(i.edgeStep), float(1), i.edge).mul(float(0.2).div(i.edgeStep.add(0.2))).mul(shown);
      albedo.mulAssign(float(1).sub(line.mul(GUTTER_LINE)));
    });
    // Damp lingers there, and the road falls to it.
    const wet = mix(LOOK.wet, LOOK.wet.pow(GUTTER_DAMP), gutter).toVar();
    // `lie` is the lie of the surface; puddles fill it up to the puddle level.
    const lie = fbm4(p.mul(0.1)).mul(0.78).add(noise(p.mul(0.8).add(5)).mul(0.16)).sub(strip.mul(0.05)).sub(crack.mul(0.04)).sub(gutter.mul(GUTTER_DIP)).toVar();
    albedo.mulAssign(water(s, lie, wet, grit, relief, i.footprint));
    s.albedo.assign(albedo);
    // The stones break the mirror image up outside standing water, while a stone is a few pixels long along the
    // view as well: seen at a grazing angle it is not, well before the grit's colour fades, and the image it
    // scatters sparkles. The wider swell stirs the image at any distance.
    const swell = fbm3(p.mul(2.3).add(31)).toVar();
    const open = s.pool.oneMinus();
    const stones = seen(46, reach(i.pixel));
    s.ripple.assign(vec2(grit, fineGrit).sub(0.5).mul(open).mul(stones).mul(0.035).add(vec2(swell).sub(0.5).mul(0.02).mul(open)));
    // Relief in metres: stones stand a millimetre or two proud; water lies flat.
    s.height.assign(grit.sub(0.5).mul(0.002).add(fineGrit.sub(0.5).mul(0.0007)).add(swell.mul(0.012)).add(mottle.mul(0.01)).sub(crack.mul(0.003).mul(jointRelief(reach(i.pixel).mul(0.4)))));
    // Dry, the stones lie level with the binder and tell by their tone; a film of water makes them stand out.
    s.bump.assign(relief.mul(open).mul(mix(float(DRY_RELIEF), float(1), smoothstep(0.3, 0.85, LOOK.wet))));
  },
  // What the near drawing comes to once grit and relief are below a pixel, less the hairline cracks, the oil and the gutter.
  far(i, s) {
    const p = i.p;
    const mottle = fbm3(p.mul(0.55)).toVar();
    const resurfaced = strips(i);
    const strip = strip01(i, resurfaced).toVar();
    const albedo = withCut(i.colour.mul(mottling(mottle, i.footprint)).mul(stripTone(i, resurfaced)), cuts(i).toVar(), i.colour).toVar();
    const lie = fbm4(p.mul(0.1)).mul(0.78).add(noise(p.mul(0.8).add(5)).mul(0.16)).sub(strip.mul(0.05)).toVar();
    albedo.mulAssign(water(s, lie, LOOK.wet, float(0.5), float(0), i.footprint));
    s.albedo.assign(albedo);
    const swell = fbm3(p.mul(2.3).add(31));
    s.ripple.assign(vec2(swell).sub(0.5).mul(0.02).mul(s.pool.oneMinus()));
  },
};

export default look;
