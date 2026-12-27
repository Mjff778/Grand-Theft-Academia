/**
 * Value noise and fractal noise as TSL node builders, for materials that compute their detail from world position
 * (design doc 5.11: no image textures).
 */
import { dot, float, floor, fract, mat2, mix, vec2, vec3 } from 'three/tsl';

/** TSL nodes are chained freely here; three's node typings do not follow such chains. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type N = any;

/** Hash of a 2D point to [0, 1) without sin, so large world coordinates stay random. */
export function hash12(p: N): N {
  const p3: N = fract(vec3(p.x, p.y, p.x).mul(0.1031)).toVar();
  p3.addAssign(dot(p3, vec3(p3.y, p3.z, p3.x).add(33.33)));
  return fract(p3.x.add(p3.y).mul(p3.z));
}

/** Value noise in [0, 1], smooth between integer lattice points. Call inside a Fn (it makes variables). */
export function vnoise(p: N): N {
  const i: N = floor(p).toVar();
  const f: N = fract(p).toVar();
  const u: N = f.mul(f).mul(float(3).sub(f.mul(2))).toVar();
  const a = hash12(i), b = hash12(i.add(vec2(1, 0))), c = hash12(i.add(vec2(0, 1))), d = hash12(i.add(vec2(1, 1)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

/** Hash of a point in space to [0, 1), as hash12. */
export function hash13(p: N): N {
  const p3: N = fract(vec3(p).mul(0.1031)).toVar();
  p3.addAssign(dot(p3, vec3(p3.z, p3.y, p3.x).add(31.32)));
  return fract(p3.x.add(p3.y).mul(p3.z));
}

/** Value noise of a point in space, in [0, 1]: for things with no flat surface to lay a pattern on. Call inside a Fn. */
export function vnoise3(p: N): N {
  const i: N = floor(p).toVar();
  const f: N = fract(p).toVar();
  const u: N = f.mul(f).mul(float(3).sub(f.mul(2))).toVar();
  const at = (x: number, y: number, z: number): N => hash13(i.add(vec3(x, y, z)));
  const low = mix(mix(at(0, 0, 0), at(1, 0, 0), u.x), mix(at(0, 1, 0), at(1, 1, 0), u.x), u.y);
  const high = mix(mix(at(0, 0, 1), at(1, 0, 1), u.x), mix(at(0, 1, 1), at(1, 1, 1), u.x), u.y);
  return mix(low, high, u.z);
}

const turn = (): N => mat2(1.6, 1.2, -1.2, 1.6);

/** Fractal value noise, about [0, 1], `octaves` layers each twice as fine. Call inside a Fn. */
export function fbm(p: N, octaves: number): N {
  const q: N = vec2(p).toVar();
  const sum: N = float(0).toVar();
  let amp = 0.5, norm = 0;
  for (let k = 0; k < octaves; k++) {
    sum.addAssign(vnoise(q).mul(amp));
    norm += amp;
    amp *= 0.5;
    if (k < octaves - 1) q.assign(turn().mul(q).add(17.3));
  }
  return sum.div(norm);
}
