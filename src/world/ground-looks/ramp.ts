/**
 * A sidewalk's slope down to a dropped kerb: cast concrete, a little lighter and cleaner than the slabs round it,
 * scored with faint parallel grooves a few centimetres apart, which run along the dropped kerb (a ramp's uv.x) and are
 * gone before a pixel is as wide as one: from standing height it reads as plain concrete. Its stains
 * are the sidewalk's (the same noise), so they run across the two. Damp darkens it and gathers in the grooves; a slope
 * holds no puddles.
 *
 * params: a = (groove spacing, groove width, swing of the stains, swing of the grit), b = (colour ÷ mean colour, —, —, —).
 */
import { cameraPosition, clamp, float, length, mix, positionWorld, smoothstep } from 'three/tsl';
import { LOOK } from '../../environment/api.ts';
import { farMottle, fbm3, fbm3Coarse, grain, linear, scaled, stripeCover, swing } from '../ground-look-kit.ts';
import type { GroundLook } from '../ground-looks.ts';

/** A groove's shade against the face: the dirt it holds. */
export const GROOVE_SHADE = 0.72;
/** Grooves are never drawn sharper than this many metres: a tooled groove's rounded lip. */
const GROOVE_SOFT = 0.006;
const SPACING = 0.04, WIDTH = 0.009;
/** Grooves are drawn in full while a pixel spans this many metres across them and give way to their mean by the second. */
const SEEN = { from: 0.005, to: 0.014 } as const;
const STAIN = 0.1;
/** The face's colour × this is the mean colour, grooves included. */
const MEAN = 1 - (WIDTH / SPACING) * (1 - GROOVE_SHADE);

const look: GroundLook = {
  family: 'ramp',
  level: 'high',
  kinds: {
    ramp: {
      colour: scaled(linear('#d2cfc7'), 0.8 * MEAN), roughness: 0.9, wetRoughness: 0.5, wetDarken: 0.68, lamp: 1, mottle: STAIN,
      params: [SPACING, WIDTH, STAIN, 0.06, 1 / MEAN],
    },
  },
  near(i, s) {
    const p = i.p;
    const kept = smoothstep(SEEN.to, SEEN.from, i.pixel.y).toVar();
    const groove = mix(float(WIDTH / SPACING), stripeCover(i.uv.y, i.a.y, i.a.x, i.pixel.y.max(GROOVE_SOFT)), kept).toVar();
    const grit = grain(p, 60, i.footprint).toVar();
    const stain = fbm3(p.mul(0.7)).toVar();
    const albedo = i.colour.mul(i.b.x).mul(swing(grit, i.a.w)).mul(swing(stain, i.a.z)).toVar();
    albedo.mulAssign(mix(float(1), float(GROOVE_SHADE), groove));
    albedo.mulAssign(mix(float(1), float(0.6), LOOK.wet.mul(stain.mul(0.4).add(0.6))));
    s.albedo.assign(albedo);
    // Wet, the grooves hold water and shine.
    const wetRough = stain.mul(0.25).add(0.38).add(grit.sub(0.5).mul(0.15)).sub(groove.mul(0.2));
    s.roughness.assign(clamp(mix(i.far.x, wetRough, LOOK.wet), 0.05, 1));
    s.height.assign(grit.sub(0.5).mul(0.0015).sub(groove.mul(kept).mul(0.0015)));
    s.bump.assign(smoothstep(70, 10, length(positionWorld.sub(cameraPosition))).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // Grooves at their mean, under the same stains as up close.
  far(i, s) {
    farMottle(i, s, i.colour, fbm3Coarse(i.p.mul(0.7)), i.a.z);
  },
};

export default look;
