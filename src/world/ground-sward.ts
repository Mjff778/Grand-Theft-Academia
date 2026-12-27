/**
 * The grass itself, shared by the looks that draw it (lawns, yards), so that one runs on into the other: tufts,
 * clumps and blades, their relief, and how a sward's colour changes with the direction of view. Not a look: the
 * family files call it.
 */
import { cameraPosition, dot, exp2, float, floor, fract, log2, mix, normalize, positionWorld, smoothstep } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { GROUND_PALETTE as P, grain, noise, reach, vec3Of } from './ground-look-kit.ts';
import type { GroundLookInput } from './ground-looks.ts';

/**
 * The factor on the colour by the direction of view: `down` looking straight down into the sward, `graze` along the
 * ground, where the eye meets only lit blade tips, and `against` more on top looking along the ground toward the
 * light, which shines through the blades. `tip` is how far the colour moves to the blade tips' paler green at a
 * grazing angle.
 */
export const SILK = { down: 0.92, graze: 1.3, against: 0.25, tip: 0.15 } as const;
/**
 * The grain: a wave of its finer octave is at least this many pixels long, no octave is finer than 2^GRAIN_FINEST
 * waves per metre (the finer of the pair twice that), and its relief is this share of a wave high.
 */
const GRAIN_WAVE = 2.5, GRAIN_FINEST = 7, GRAIN_RELIEF = 0.1;
/**
 * Relief of some wavelength is drawn in full while a pixel's longer side spans under `from` of a wave and not at all
 * over `to`: a low sun lights a slope many times brighter than the flat, so relief a pixel cannot resolve along the
 * view sparkles long before colour of the same size would.
 */
const RELIEF_SEEN = { from: 0.15, to: 0.4 } as const;
/** How much of relief at `scale` waves per metre is drawn where a pixel's longer side is `long` metres. */
const lit = (scale: number | N, long: N): N => smoothstep(RELIEF_SEEN.to, RELIEF_SEEN.from, long.mul(scale));
/**
 * Under a low light the relief is flattened to `keep` of itself (in full from a light `to` high, as the sine of its
 * height): a sward is soft and lets light through, and does not throw the hard light and shade a solid surface of
 * its shape would.
 */
const LOW_LIGHT = { from: 0.05, to: 0.45, keep: 0.22 } as const;

/** The noise of a sward at this pixel, each 0…1 about 0.5. */
export interface Sward {
  /** Tufts a hand or two across, clumps of a few blades, the blades themselves. */
  tuft: N; clump: N; blade: N;
  /** The blades' coarser octave, waves per metre. */
  coarse: N;
  /** A pixel's longer side, and what it spans of the clumps and tufts, metres. */
  long: N; span: N;
}

export function sward(i: GroundLookInput): Sward {
  const p = i.p;
  // A pixel's longer side counts too: at a grazing angle clumps narrower than that would crawl.
  const long = reach(i.pixel).toVar();
  const span = i.footprint.max(long.mul(0.35)).toVar();
  const tuft = grain(p, 2.7, span).toVar();
  const clump = grain(p, 9, span).toVar();
  // Grass has detail at every size, down to the blade. The finest of it a pixel can hold is drawn: of the octaves
  // of noise, the two whose waves are nearest GRAIN_WAVE pixels long, cross-faded, so the lawn is as grainy from
  // twenty metres as from two and nothing in it is finer than a pixel.
  const octave = log2(float(1 / GRAIN_WAVE).div(i.footprint.max(1e-4))).min(GRAIN_FINEST + 0.999).toVar();
  const coarse = exp2(floor(octave)).toVar();
  const finer = fract(octave).toVar();
  const blade = noise(p.mul(coarse)).sub(0.5).mul(finer.oneMinus().sqrt()).add(noise(p.mul(coarse.mul(2)).add(13.7)).sub(0.5).mul(finer.sqrt())).add(0.5).toVar();
  return { tuft, clump, blade, coarse, long, span };
}

/** The sward's relief in metres: the ground's own lumps (`mow`, the mowing-scale noise), then tufts, clumps and blades. */
export const swardHeight = (w: Sward, mow: N): N => mow.sub(0.5).mul(0.03).mul(lit(1.4, w.long))
  .add(w.tuft.sub(0.5).mul(0.014).mul(lit(2.7, w.long)))
  .add(w.clump.sub(0.5).mul(0.014).mul(lit(9, w.long)))
  .add(w.blade.sub(0.5).mul(float(GRAIN_RELIEF).div(w.coarse)).mul(lit(w.coarse, w.long)));

/** How much of that relief to draw under the light there is. */
export const swardBump = (): N => smoothstep(LOW_LIGHT.from, LOW_LIGHT.to, LOOK.lightDir.y).mul(1 - LOW_LIGHT.keep).add(LOW_LIGHT.keep).mul(1.5);

/** `c` as the direction of view shows it: deeper from above, paler along the ground and against the light. `bare` (0…1) is soil, which has no blade tips. */
export function silk(c: N, bare: N): N {
  const toEye = normalize(cameraPosition.sub(positionWorld)).toVar();
  const graze = float(1).sub(toEye.y.max(0)).pow(2).toVar();
  const against = dot(toEye.xz, LOOK.lightDir.xz).negate().max(0).mul(graze);
  const tone = mix(float(SILK.down), float(SILK.graze), graze).add(against.mul(SILK.against));
  return mix(c, vec3Of(P.tip), graze.mul(SILK.tip).mul(bare.oneMinus())).mul(tone);
}
