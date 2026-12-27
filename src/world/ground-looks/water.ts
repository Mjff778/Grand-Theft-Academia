/**
 * Shallow water in basins, pools and ponds. Looking down, the bottom shows through: pale where the water is a hand
 * deep, greener and darker as it deepens, with the light's bright net playing on it and wobbling with the ripples.
 * Along the water the surface takes over: the mirror image of the sky and the buildings lies on it, stirred by
 * slow ripples that drift across. Without a mirror image (WebGL 2) the environment map's sky lies on it instead.
 *
 * How deep the water is comes from wide noise (shallows and deeper hollows some metres across), and at a basin's
 * rim (the strip that carries `edge`) it shelves to a few centimetres, with a dark wet line against the wall.
 *
 * The kind's colour is the water's own, what a deep pool shows.
 * params: a = (the bottom's colour r, g, b; the depth at the rim, metres),
 *         b = (the depth of the deepest hollows, metres; strength of the light's net; —; —).
 */
import { abs, cameraPosition, exp, float, max, mix, normalize, positionWorld, pow, smoothstep, sqrt, time, vec2, vec3 } from 'three/tsl';
import { linear, noise, reach, seen } from '../ground-look-kit.ts';
import type { GroundLook, GroundLookInput, GroundLookSlots } from '../ground-looks.ts';

/** How much of each colour a metre of this water takes from the light passing through (red goes first). */
const ABSORB = [1.25, 0.8, 0.95] as const;
/** Ripples: waves per metre, how fast they drift (m/s), how far they shift the mirror image (screen widths). */
const RIPPLE = 0.9, DRIFT = 0.07, RIPPLE_SHIFT = 0.007;
/** The light's net on the bottom: its meshes per metre and how wide its lines are (0…1 of a mesh). */
const NET = 4.5, NET_LINE = 0.07;
/** Looking straight down the surface gives way to the bottom: this share of the mirror's weight is left there. */
const SHINE_DOWN = 0.25;
/** The wet line at a basin's rim: how much darker. */
const RIM_LINE = 0.4;
/** The bottom's colour under water, and the kind's depths. */
const BED = linear('#9c9f90'), RIM_DEPTH = 0.04, DEEP = 0.9;

function water(i: GroundLookInput, s: GroundLookSlots): void {
  const long = reach(i.pixel).toVar();
  // Two sets of ripples drifting across each other; gone once a wave is a few pixels long.
  const keep = seen(RIPPLE, long.mul(2.5)).toVar();
  const drift = time.mul(DRIFT);
  const q = i.p.mul(RIPPLE).toVar();
  const one = q.add(vec2(drift, drift.mul(0.6)));
  const two = q.mul(1.3).add(vec2(13.1, 7.7)).sub(vec2(drift.mul(0.7), drift.mul(-0.9)));
  const ripple = vec2(noise(one), noise(two)).sub(0.5).mul(keep).toVar();
  // The view: how far down the eye looks, and how much of the light the surface turns back at that angle.
  const down = max(normalize(cameraPosition.sub(positionWorld)).y, 0).toVar();
  const fresnel = pow(down.oneMinus(), 5).mul(0.98).add(0.02).toVar();
  // Depth: shallows and hollows, shelving at the rim. The light's way through the water is longer seen at a slant.
  const shelf = smoothstep(0, 0.9, i.edge).toVar();
  const depth = mix(i.a.w.add(i.b.x.sub(i.a.w).mul(smoothstep(0.2, 0.75, noise(i.p.mul(0.16).add(41))))), i.a.w, shelf).toVar();
  const way = depth.mul(float(1).add(float(1).div(sqrt(down.mul(down).mul(0.44).add(0.56))))).toVar();
  const through = exp(vec3(ABSORB[0], ABSORB[1], ABSORB[2]).mul(way).negate()).toVar();
  // The light's net on the bottom: bright lines where two drifting fields cross, seen displaced by the ripples.
  const at = i.p.add(ripple.mul(depth).mul(0.5)).mul(NET).toVar();
  const cross = abs(noise(at.add(vec2(drift.mul(1.3), 0))).sub(noise(at.mul(1.1).add(vec2(31.7, 5.3)).sub(vec2(0, drift.mul(1.1))))));
  const net = smoothstep(NET_LINE, 0, cross).mul(seen(NET * 6, long)).mul(i.b.y).toVar();
  const bed = i.a.xyz.mul(net.add(0.95));
  // What the eye gets from below the surface; the surface's own image comes on top, by the same angle.
  const albedo = mix(i.colour, bed, through).mul(fresnel.oneMinus()).toVar();
  const line = smoothstep(0.82, 1, i.edge).mul(smoothstep(0.35, 0.12, i.edgeStep));
  albedo.mulAssign(float(1).sub(line.mul(RIM_LINE)));
  s.albedo.assign(albedo);
  s.roughness.assign(0.03);
  s.ripple.assign(ripple.mul(RIPPLE_SHIFT * 2));
  s.pool.assign(1);
  s.sheen.assign(1);
  s.shine.assign(mix(float(1), float(SHINE_DOWN), smoothstep(0.2, 0.7, down)));
  s.lamp.assign(i.lamp);
  s.glare.assign(float(0.6).mul(i.lamp));
}

const look: GroundLook = {
  family: 'water',
  level: 'low',
  kinds: {
    water: {
      colour: linear('#1d2a2c'), roughness: 0.03, wetRoughness: 0.03, wetDarken: 1, lamp: 0.3, mottle: 0,
      params: [BED[0], BED[1], BED[2], RIM_DEPTH, DEEP, 0.3, 0, 0],
    },
  },
  near: water,
  far: water,
};

export default look;
