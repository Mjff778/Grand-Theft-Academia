/**
 * Following a ray through the campus as light-scene.ts lays it out, in WGSL. Two kinds of shader do it: the probes'
 * (light-field-shaders.ts), and that of a pane of glass, which shows what stands opposite (mirror-nodes.ts).
 */
import { MOST_DEEP } from './bvh.ts';

/** How a shader comes by the campus. */
export interface RayBuffers {
  /** What every function is handed before its own parameters, each with a comma after it, and the same as it is handed on. Empty where the buffers are the shader's own. */
  params: string; args: string;
  /** Reads the box, the triangle or the crown with this number, as the structs below. */
  box(i: string): string; triangle(i: string): string; crown(i: string): string;
}

/**
 * The structs, and what can be asked:
 * - `look(o, d, far, whichever, front)`: the nearest triangle within `far`; with `whichever` the first that comes up;
 *   with `front` only those that face the ray;
 * - `leaves(o, d, far, own, root)`: the trees' crowns along the way, `root` being the first of their boxes;
 * - `sunlit(at, toSun, root)`: the share of the key light that reaches a point.
 */
export const rayCode = ({ params, args, box, triangle, crown }: RayBuffers): string => /* wgsl */ `
struct Box { low: vec3f, first: u32, high: vec3f, count: u32 };
struct Triangle { at: vec3f, colour: u32, ab: vec3f, drawn: u32, ac: vec3f, seed: u32 };
struct Crown { at: vec3f, radius: f32, high: vec4f };  // high: half its height, and its colour
const FAR = 4000.0;
const NONE = 0xffffffffu;
// How thick a crown is: this many times the way light goes in leaves, across its middle.
const THICK = 1.35;

// How far off the ray enters the box, or FAR when it misses it or is stopped before.
fn enters(b: Box, o: vec3f, inv: vec3f, far: f32) -> f32 {
  let a = (b.low - o) * inv; let c = (b.high - o) * inv;
  let lo = min(a, c); let hi = max(a, c);
  let near = max(max(lo.x, lo.y), max(lo.z, 0.0));
  return select(FAR, near, near <= min(min(hi.x, hi.y), min(hi.z, far)));
}
// Where the ray meets the triangle, or FAR.
fn meets(t: Triangle, o: vec3f, d: vec3f, front: bool) -> f32 {
  let p = cross(d, t.ac); let det = dot(t.ab, p);
  if (select(abs(det), det, front) < 1e-9) { return FAR; }
  let inv = 1.0 / det; let s = o - t.at; let u = dot(s, p) * inv;
  let q = cross(s, t.ab); let v = dot(d, q) * inv; let at = dot(t.ac, q) * inv;
  return select(FAR, at, u >= 0.0 && v >= 0.0 && u + v <= 1.0 && at > 1e-3);
}
struct Met { far: f32, triangle: u32 };
fn look(${params}o: vec3f, d: vec3f, far: f32, whichever: bool, front: bool) -> Met {
  let inv = 1.0 / select(d, vec3f(1e-9), abs(d) < vec3f(1e-9));
  var stack: array<u32, ${MOST_DEEP + 1}>;
  var top = 0u; var b = ${box('0u')}; var met = Met(far, NONE);
  loop {
    if (b.count > 0u) {
      for (var q = b.first; q < b.first + b.count; q++) {
        let t = meets(${triangle('q')}, o, d, front);
        if (t < met.far) { met = Met(t, q); if (whichever) { return met; } }
      }
    } else {
      let left = ${box('b.first')}; let right = ${box('b.first + 1u')};
      let l = enters(left, o, inv, met.far); let r = enters(right, o, inv, met.far);
      if (min(l, r) < FAR) {
        if (max(l, r) < FAR) { stack[top] = select(b.first, b.first + 1u, l <= r); top++; }
        if (l <= r) { b = left; } else { b = right; }
        continue;
      }
    }
    if (top == 0u) { break; }
    top--;
    b = ${box('stack[top]')};
  }
  return met;
}
struct Leaves { through: f32, main: u32, enter: f32, leave: f32, nearest: f32 };
// The crowns along a ray: the share of light they let through, the one that takes most of it, and the nearest. "own": those the ray starts in count too.
fn leaves(${params}o: vec3f, d: vec3f, far: f32, own: bool, root: u32) -> Leaves {
  let inv = 1.0 / select(d, vec3f(1e-9), abs(d) < vec3f(1e-9));
  var stack: array<u32, 24>;
  var top = 0u; var at = root; var out = Leaves(1.0, NONE, 0.0, 0.0, FAR); var most = 0.0;
  loop {
    let b = ${box('at')};
    if (b.count > 0u) {
      for (var q = b.first; q < b.first + b.count; q++) {
        let c = ${crown('q')};
        let size = vec3f(c.radius, c.high.x, c.radius);
        let s = (o - c.at) / size; let v = d / size;
        let a = dot(v, v); let h = dot(s, v); let e = dot(s, s) - 1.0; let k = h * h - a * e;
        if (!(k > 0.0)) { continue; }
        let r = sqrt(k); let enter = max((-h - r) / a, 0.0); let leave = min((-h + r) / a, far);
        if (leave <= enter) { continue; }
        out.nearest = min(out.nearest, enter);
        if (e < 0.0 && !own) { continue; }
        let depth = (leave - enter) * THICK / c.radius;
        out.through *= exp(-depth);
        if (depth > most) { most = depth; out.main = q; out.enter = enter; out.leave = leave; }
      }
    } else if (top < 23u) {
      if (enters(${box('b.first')}, o, inv, far) < FAR) { stack[top] = b.first; top++; }
      if (enters(${box('b.first + 1u')}, o, inv, far) < FAR) { stack[top] = b.first + 1u; top++; }
    }
    if (top == 0u) { break; }
    top--;
    at = stack[top];
  }
  return out;
}
fn sunlit(${params}at: vec3f, toSun: vec3f, root: u32) -> f32 {
  if (look(${args}at, toSun, FAR, true, false).triangle != NONE) { return 0.0; }
  return leaves(${args}at, toSun, FAR, true, root).through;
}
`;
