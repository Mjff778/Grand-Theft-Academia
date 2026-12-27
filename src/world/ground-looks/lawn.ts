/**
 * Lawns, park grass and sports turf, drawn at three scales. Over tens of metres a lawn is lusher here and thinner and
 * drier there. Over metres it is uneven from mowing and wear: clover in deeper green patches, ground worn to soil,
 * and on pitches the mower's stripes. Up close there are tufts, clumps and blades (ground-sward.ts), with a clover or
 * dandelion flower here and there. Seen at a grazing angle or against the
 * light a lawn is paler and silkier (the eye meets lit blade tips), seen from above it is deeper (the eye looks into
 * the sward): a factor on the base colour by the direction of view. Damp darkens it a little; grass holds no puddles.
 *
 * Along paving a lawn's edge is frayed (the strip that carries `edge`): the grass thins to dry, trodden ground in
 * tongues of uneven reach, tufts stand to the paving in between, and against the paving runs a dark line of soil
 * and shadow. With `edge` at 0 the drawing is the plain lawn.
 *
 * params: a = (swing of the mowing stripes, share of worn patches, share of dry tint, width of a mowing stripe in metres),
 *         b = (swing of the blades, swing of the clumps, how unkempt: clover, flowers and uneven growth 0…1, —).
 */
import { If, clamp, float, floor, fract, length, mix, smoothstep, step, vec2, vec3 } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import { GROUND_PALETTE as P, fbm3, fbm3Coarse, hash, noise, seen, stripeCover, swing, vec3Of } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook, GroundLookInput, GroundLookSlots } from '../ground-looks.ts';
import { silk, sward, swardBump, swardHeight } from '../ground-sward.ts';

/** Swing of the mowing-scale unevenness: enough to break a lawn up, not so much that its dark patches go black in shade. */
const MOW = 0.2;
/** Swing of the tone between a lawn's lush and thin areas, tens of metres across. */
const LUSH = 0.14;
/** Clover patches: this many waves of noise per metre, and how far the colour moves to clover's in them. */
const CLOVER_SCALE = 0.7, CLOVER = 0.45;
/** Flowers in the grass: a cell of this many metres may hold one, a dot of this radius; at most this share of cells do. */
const FLOWER_CELL = 0.09, FLOWER = 0.014, FLOWER_SHARE = 0.035;
/** The frayed edge: the line against the paving is this much darker, and lies this much lower than the turf (metres); this share of what grows on the bare soil is gone. */
const FRINGE_LINE = 0.22, FRINGE_DEEP = 0.008, FRINGE_BARE = 0.7;
/**
 * The frayed edge is drawn in full while it is eight pixels wide (a pixel spans an eighth of `edge`) and not at all
 * under three: dark soil a pixel or two wide against pale paving would flicker.
 */
const FRINGE_SEEN = { from: 0.12, to: 0.33 } as const;

const kind = (colour: GroundKindLook['colour'], stripes: number, stripeWidth: number, worn: number, dry: number, unkempt: number, roughness: number, blades = 0.2): GroundKindLook => ({
  colour, roughness, wetRoughness: roughness - 0.25, wetDarken: 0.78, lamp: 0.15, mottle: 0.12,
  params: [stripes, worn, dry, stripeWidth, blades, 0.12, unkempt, 0],
});

/**
 * The green of this spot before the fine detail: lush and thin areas, dry tint, mowing unevenness, stripes, clover,
 * worn patches, and the view's factor. `rough` (0…1, mean 0.5) breaks the patches' edges.
 */
function green(i: GroundLookInput, mow: N, rough: N): N {
  const p = i.p;
  const broad = noise(p.mul(0.09).add(7)).toVar();
  const lush = noise(p.mul(0.028).add(19)).toVar();
  // Thin areas dry out to straw; lush ones are deeper.
  const c = mix(i.colour, vec3Of(P.dry), smoothstep(0.2, 0.5, lush).oneMinus().mul(i.a.z)).toVar();
  c.mulAssign(swing(lush, float(-LUSH)).mul(swing(mow, float(MOW))));
  // Stripes across the street grid, box-filtered: from afar they keep their mean.
  c.mulAssign(swing(stripeCover(i.uv.y, i.a.w, i.a.w.mul(2), i.pixel.y), i.a.x));
  // Clover keeps to the better ground, in patches a metre or two across; their edges soften as a pixel grows.
  const soft = i.footprint.mul(CLOVER_SCALE).toVar();
  const patch = noise(p.mul(CLOVER_SCALE).add(40)).add(rough.sub(0.5).mul(0.16));
  const clover = smoothstep(float(0.6).sub(soft), float(0.7).add(soft), patch).mul(smoothstep(0.35, 0.6, broad).oneMinus()).mul(i.b.z).mul(seen(CLOVER_SCALE * 2, i.footprint));
  c.assign(mix(c, vec3Of(P.clover).mul(swing(mow, float(MOW))), clover.mul(CLOVER)));
  const worn = smoothstep(0.66, 0.8, broad.add(rough.sub(0.5).mul(0.25))).mul(i.a.y).toVar();
  c.assign(mix(c, vec3Of(P.worn), worn));
  return silk(c, worn);
}

function finish(i: GroundLookInput, s: GroundLookSlots, albedo: N): void {
  s.albedo.assign(albedo.mul(mix(float(1), i.far.z, LOOK.wet)));
  s.roughness.assign(mix(i.far.x, i.far.y, LOOK.wet));
  s.lamp.assign(i.lamp);
  s.glare.assign(LOOK.wet.mul(i.lamp));
}

const look: GroundLook = {
  family: 'lawn',
  level: 'high',
  kinds: {
    // Grass and garden meet along straight lines of the map that nothing on the ground shows, so what they draw over
    // metres (colour, dry and worn areas, clover) is the same on both; only the finest of it differs.
    // A mown lawn.
    grass: kind(P.grass, 0, 1.5, 0.3, 0.55, 0.8, 0.95),
    // Park grass: longer, its blades showing more.
    garden: kind(P.garden, 0, 1.5, 0.3, 0.55, 0.8, 0.95, 0.24),
    // Sports turf: even, weeded, striped by the mower in bands.
    pitch: kind(P.pitch, 0.08, 5, 0.1, 0.15, 0, 0.93),
  },
  near(i, s) {
    const p = i.p;
    const w = sward(i);
    const { tuft, clump, blade, span } = w;
    const mow = fbm3(p.mul(0.35).add(3)).toVar();
    // Rank growth shows its blades more than a close-cut sward does.
    const rank = mow.mul(0.8).add(0.6);
    const albedo = green(i, mow, clump).mul(swing(blade, i.b.x.mul(rank))).mul(swing(clump, i.b.y)).mul(swing(tuft, float(0.08))).toVar();
    // A flower in a few cells, more of them on unkempt ground: white clover or a dandelion.
    const cell = floor(p.div(FLOWER_CELL)).toVar();
    const pick = hash(cell).toVar();
    const centre = vec2(pick, fract(pick.mul(57.3))).mul(0.4).add(0.3);
    const dot1 = smoothstep(FLOWER * 0.5, FLOWER, length(fract(p.div(FLOWER_CELL)).sub(centre)).mul(FLOWER_CELL)).oneMinus();
    const blooms = step(float(1).sub(i.b.z.mul(FLOWER_SHARE).mul(mow.add(0.3))), fract(pick.mul(13.7)));
    const flower = dot1.mul(blooms).mul(seen(1 / (FLOWER * 3), span));
    const petal = mix(vec3(0.5, 0.5, 0.42), vec3(0.55, 0.42, 0.04), step(0.6, fract(pick.mul(91.1))));
    albedo.assign(mix(albedo, petal, flower.mul(0.85)));
    const height = swardHeight(w, mow).toVar();
    // The frayed edge along paving, where there is a strip and it is wide enough on screen.
    const fringe = smoothstep(FRINGE_SEEN.from, FRINGE_SEEN.to, i.edgeStep).oneMinus().mul(smoothstep(0, 0.2, i.edge)).toVar();
    If(fringe.greaterThan(0), () => {
      // How far in from the paving the soil lies bare, as a share of the strip: tongues half a metre long, longer on
      // some stretches than on others, frayed by clumps and blades; below 0, tufts stand to the paving.
      const tongue = noise(p.mul(1.9).add(71)).toVar();
      const fray = clump.sub(0.5).mul(0.4).add(blade.sub(0.5).mul(0.3));
      const bareTo = clamp(tongue.mul(1.3).sub(1.0).add(mow.mul(0.7)).add(fray), -0.2, 0.6).toVar();
      const soft = i.edgeStep.max(0.08).toVar();
      // A tongue a pixel or two long is left out: so thin a dark sliver flickers.
      const bare = smoothstep(bareTo.sub(soft), bareTo.add(soft), i.edge.oneMinus()).oneMinus().mul(fringe).mul(smoothstep(1.5, 3.5, bareTo.div(i.edgeStep.max(1e-4)))).toVar();
      const soil = mix(vec3Of(P.worn), vec3Of(P.dry), tongue.mul(0.4).add(0.1)).mul(blade.mul(0.4).add(0.75));
      albedo.assign(mix(albedo, soil, bare.mul(FRINGE_BARE)));
      // Soil and shadow against the paving, fainter under tufts; a line thinner than a pixel is as much fainter.
      const line = smoothstep(float(0.86).sub(i.edgeStep), float(0.98), i.edge).mul(float(0.12).div(i.edgeStep.add(0.12))).mul(fringe).toVar();
      albedo.mulAssign(float(1).sub(line.mul(bare.mul(0.45).add(0.55)).mul(FRINGE_LINE)));
      // The line lies lower, drawn so while the strip is a dozen pixels wide: on a thinner one its shaded side would
      // be a dark line a pixel wide. The bare soil has no step of its own: blades fray its edge from one pixel to the
      // next, and a step there would stand on end and come out as a string of black specks.
      height.subAssign(line.mul(FRINGE_DEEP).mul(smoothstep(0.04, 0.09, i.edgeStep).oneMinus()));
    });
    finish(i, s, albedo);
    s.height.assign(height);
    s.bump.assign(swardBump());
  },
  far(i, s) {
    finish(i, s, green(i, fbm3Coarse(i.p.mul(0.35).add(3)), float(0.5)));
  },
};

export default look;
