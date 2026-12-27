/**
 * Stone dust and fine gravel paths: buff grit at three sizes over a compacted bed, paler where feet have scuffed it,
 * darker where it holds the damp; small muddy puddles after rain.
 *
 * params: a = (swing of the pebbles, swing of the grit, swing of the scuffing, puddle level offset).
 */
import { cameraPosition, clamp, float, length, mix, positionWorld, smoothstep } from 'three/tsl';
import { LOOK } from '../../environment/api.ts';
import { farMottle, fbm3, fbm3Coarse, grain, linear, puddle, swing } from '../ground-look-kit.ts';
import type { GroundLook } from '../ground-looks.ts';

const look: GroundLook = {
  family: 'gravel',
  level: 'high',
  kinds: {
    'path-gravel': { colour: linear('#ab9e84'), roughness: 0.95, wetRoughness: 0.62, wetDarken: 0.6, lamp: 0.4, mottle: 0.16, params: [0.2, 0.14, 0.16, 0.1] },
  },
  near(i, s) {
    const p = i.p;
    const pebble = grain(p, 18, i.footprint).toVar();
    const grit = grain(p, 70, i.footprint).toVar();
    const dust = grain(p, 210, i.footprint).toVar();
    const scuff = fbm3(p.mul(0.7).add(29)).toVar();
    const albedo = i.colour.mul(swing(pebble, i.a.x)).mul(swing(grit, i.a.y)).mul(swing(dust, 0.08)).mul(swing(scuff, i.a.z)).toVar();
    const lie = fbm3(p.mul(0.3).add(40)).toVar();
    const pool = puddle(LOOK.puddles.sub(i.a.w).sub(lie)).toVar();
    // Wet stone dust darkens a lot, unevenly; a puddle in it is muddy.
    albedo.mulAssign(mix(float(1), i.far.z, LOOK.wet.mul(scuff.oneMinus().mul(0.4).add(0.8))));
    albedo.mulAssign(mix(float(1), float(0.7), pool));
    s.albedo.assign(albedo);
    s.pool.assign(pool);
    s.roughness.assign(clamp(mix(mix(i.far.x, i.far.y.add(grit.sub(0.5).mul(0.15)), LOOK.wet), float(0.06), pool), 0.04, 1));
    s.height.assign(pebble.sub(0.5).mul(0.006).add(grit.sub(0.5).mul(0.002)).mul(pool.oneMinus()));
    s.bump.assign(smoothstep(40, 8, length(positionWorld.sub(cameraPosition))).mul(smoothstep(0.06, 0.02, i.footprint)).mul(1.5));
    s.lamp.assign(i.lamp);
    s.glare.assign(LOOK.wet.mul(i.lamp));
  },
  // The bed under the same scuffing as up close, its grit at its mean.
  far(i, s) {
    farMottle(i, s, i.colour, fbm3Coarse(i.p.mul(0.7).add(29)), i.a.z);
  },
};

export default look;
