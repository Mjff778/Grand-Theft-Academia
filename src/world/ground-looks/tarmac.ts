/**
 * Fine asphalt on the terrain: asphalt footpaths and cycle tracks (a finer, tighter mix than the road's, no mirror),
 * and hard courts coated in acrylic, muted green or blue-grey by court. Damp and small puddles as on the sidewalk.
 *
 * params: a = (swing of the grit, swing of the mottling, share of polygons in the second colour, puddle level offset),
 *         b = (second colour r, g, b, —).
 */
import { cameraPosition, clamp, float, length, mix, positionWorld, select, smoothstep } from 'three/tsl';
import { LOOK } from '../../environment/api.ts';
import type { N } from '../../core/noise-nodes.ts';
import { farMottle, fbm3, fbm3Coarse, grain, linear, mixed, puddle, swing, type Rgb } from '../ground-look-kit.ts';
import type { GroundKindLook, GroundLook, GroundLookInput } from '../ground-looks.ts';

const kind = (colour: Rgb, second: Rgb, share: number, grit: number, mottle: number, roughness: number, wetRoughness: number, lamp: number): GroundKindLook => ({
  // The far path's mean: the two colours by their shares.
  colour: mixed(colour, second, share),
  roughness, wetRoughness, wetDarken: 0.62, lamp, mottle,
  params: [grit, mottle, share, 0.12, second[0], second[1], second[2], 0],
});

/** The kind's two colours (the table's mean undone): the polygon's random number picks one. */
function colourOf(i: GroundLookInput): N {
  const second = i.b.xyz;
  const first = i.colour.sub(second.mul(i.a.z)).div(float(1).sub(i.a.z).max(1e-3));
  return select(i.seed.lessThan(i.a.z), second, first);
}

const pathAsphalt = linear('#4d4e50');
const look: GroundLook = {
  family: 'tarmac',
  level: 'high',
  kinds: {
    'path-asphalt': kind(pathAsphalt, pathAsphalt, 0, 0.16, 0.12, 0.88, 0.32, 0.6),
    // Acrylic courts: sand-textured, smoother than asphalt, a muted green or blue-grey.
    court: kind(linear('#56715d'), linear('#5c6b78'), 0.45, 0.05, 0.06, 0.72, 0.22, 0.5),
  },
  near(i, s) {
    const p = i.p;
    const base = colourOf(i);
    const grit = grain(p, 80, i.footprint).toVar();
    const coarse = grain(p, 24, i.footprint).toVar();
    const mottle = fbm3(p.mul(0.6).add(13)).toVar();
    const albedo = base.mul(swing(grit, i.a.x)).mul(swing(coarse, i.a.x.mul(0.6))).mul(swing(mottle, i.a.y)).toVar();
    const lie = fbm3(p.mul(0.25).add(60)).toVar();
    const pool = puddle(LOOK.puddles.sub(i.a.w).sub(lie)).toVar();
    albedo.mulAssign(mix(float(1), i.far.z, LOOK.wet.mul(mottle.mul(0.4).add(0.8))));
    albedo.mulAssign(mix(float(1), float(0.8), pool));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    s.roughness.assign(clamp(mix(mix(i.far.x, i.far.y.add(mottle.sub(0.5).mul(0.2)).add(grit.sub(0.5).mul(0.1)), LOOK.wet), float(0.04), pool), 0.03, 1));
    s.height.assign(grit.sub(0.5).mul(0.0015).add(coarse.sub(0.5).mul(0.002)).mul(pool.oneMinus()));
    s.bump.assign(smoothstep(40, 8, length(positionWorld.sub(cameraPosition))).mul(smoothstep(0.05, 0.015, i.footprint)));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // The shared far path, but in the court's own colour, not the mean of both.
  far(i, s) {
    farMottle(i, s, colourOf(i), fbm3Coarse(i.p.mul(0.6).add(13)), i.a.y);
  },
};

export default look;
