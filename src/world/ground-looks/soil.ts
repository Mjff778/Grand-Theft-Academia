/**
 * Bare ground under plants: the woodland floor (dark soil under a litter of leaves, moss in its damp patches) and
 * planting beds (bark mulch with paler chips in it). Damp darkens it; it holds no puddles.
 *
 * params: a = (share of litter, share of moss, swing of the fine flecks, —), b = (litter colour r, g, b, —).
 */
import { float, mix, smoothstep } from 'three/tsl';
import type { N } from '../../core/noise-nodes.ts';
import { LOOK } from '../../environment/api.ts';
import { GROUND_PALETTE as P, fbm3, fbm3Coarse, grain, mixed, noise, seen, swing, vec3Of, type Rgb } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook, GroundLookInput, GroundLookSlots } from '../ground-looks.ts';

/** The share of ground the litter mask covers on average (the mean of its smoothstep over value noise). */
const LITTER_MEAN = 0.38;

const kind = (colour: Rgb, litter: Rgb, litterShare: number, moss: number, fleck: number): GroundKindLook => ({
  colour: mixed(colour, litter, litterShare * LITTER_MEAN), roughness: 0.96, wetRoughness: 0.7, wetDarken: 0.62, lamp: 0.15, mottle: 0.2,
  params: [litterShare, moss, fleck, 0, litter[0], litter[1], litter[2], 0],
});

/** The soil's colour with litter covering `cover` of it (0…1) and moss in its damp patches. */
function ground(i: GroundLookInput, cover: N): N {
  const soil = i.colour.sub(i.b.xyz.mul(i.a.x.mul(LITTER_MEAN))).div(float(1).sub(i.a.x.mul(LITTER_MEAN)));
  const c = mix(soil, i.b.xyz, cover.mul(i.a.x));
  return mix(c, vec3Of(P.moss), smoothstep(0.6, 0.8, noise(i.p.mul(0.12).add(11))).mul(i.a.y));
}

function finish(i: GroundLookInput, s: GroundLookSlots, albedo: N): void {
  s.albedo.assign(albedo.mul(mix(float(1), i.far.z, LOOK.wet)));
  s.roughness.assign(mix(i.far.x, i.far.y, LOOK.wet));
  s.lamp.assign(i.lamp);
  s.glare.assign(LOOK.wet.mul(i.lamp));
}

const look: GroundLook = {
  family: 'soil',
  level: 'high',
  kinds: {
    wood: kind(P.soil, P.litter, 0.85, 0.5, 0.25),
    bed: kind(P.mulch, P.chips, 0.45, 0, 0.3),
  },
  near(i, s) {
    const p = i.p;
    // Leaves a hand across: drawn while they are a few pixels wide, then their average cover.
    const leaf = noise(p.mul(7)).toVar();
    const cover = mix(float(LITTER_MEAN), smoothstep(0.45, 0.7, leaf), seen(7, i.footprint));
    const fleck = grain(p, 23, i.footprint).toVar();
    const soil = fbm3(p.mul(0.6).add(5)).toVar();
    finish(i, s, ground(i, cover).mul(swing(soil, 0.2)).mul(swing(fleck, i.a.z)));
    s.height.assign(leaf.sub(0.5).mul(0.01).mul(seen(7, i.footprint)).add(fleck.sub(0.5).mul(0.004)));
    s.bump.assign(smoothstep(0.05, 0.01, i.footprint).mul(1.5));
  },
  far(i, s) {
    finish(i, s, ground(i, float(LITTER_MEAN)).mul(swing(fbm3Coarse(i.p.mul(0.6).add(5)), 0.2)));
  },
};

export default look;
