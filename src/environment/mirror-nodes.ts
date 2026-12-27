/**
 * What glass and car paint show at the ultra tier (design doc 5.16.5): not the open sky, which is all the environment
 * map holds, but what stands there, the buildings with their windows, the ground and the trees, in the light they are in
 * at that moment, and the sky behind them. Every pixel of so smooth a surface sends a ray through the campus the
 * probes look through (light-field.ts), in the material's own shader. A material asks for it with `mirrorsTheCampus`.
 * People, vehicles and street furniture are not in the picture.
 */
import { Color, DepthTexture, LessCompare, type DirectionalLight, type Material } from 'three';
import type { StorageBufferAttribute } from 'three/webgpu';
import { If, clamp, dot, exp, float, lightShadowMatrix, max, min, mix, normalize, pow, reflect, select, storage, texture, uniform, vec3, vec4, wgsl, wgslFn } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import type { RGB } from './day-cycle.ts';
import { LOOK } from './look-uniforms.ts';
import { rayCode } from './ray-shaders.ts';
import { horizonColor } from './sky-dome.ts';
import { builtWindowLot, drawnWindowLot, windowLight } from './window-light.ts';

/**
 * A material whose smooth parts mirror the campus, and with how many faces of glass. The mark is a property of its own,
 * and a text: three gives two materials one shader when their properties look alike to it, and it looks at texts whole,
 * at numbers only for whether they are 0, and at userData not at all. A clone does not have it: mark it again.
 */
interface Mirroring { campusMirror?: `${number}` }

/**
 * Says that the smooth parts of this material mirror what stands round them, at the tier that draws it. `faces`: a window
 * has two panes, and light is thrown back where it enters and where it leaves each; the material itself reckons with one.
 */
export function mirrorsTheCampus<M extends Material>(material: M, faces = 1): M {
  (material as Mirroring).campusMirror = `${faces}`;
  return material;
}
/** How many faces of glass a material mirrors the campus with; 0 when it does not. */
export const mirrors = (material: Material): number => Number((material as Mirroring).campusMirror ?? 0);

/** Of the light that comes to one face of glass, the share it throws back, `along` being how straight the light comes (1) or how it grazes (0). */
const oneFace = (along: N): N => mix(float(0.04), float(1), pow(clamp(along, 0, 1).oneMinus(), 5));
/** How many times more so many faces throw back than one, seen under the same angle: they pass the light to and fro. */
export const allFaces = (faces: number, along: N): N => float(faces).div(oneFace(along).mul(faces - 1).add(1));

/** A window's faces: two panes, two faces each. */
export const WINDOW_FACES = 4;
/** Of a window's colour in the scene (LightMesh.colour), what is its own; the rest stood for what it mirrors. */
const PANE_BODY = 0.3;
/** A lit window seen from outside is this bright over all of its room. */
const ROOM = 0.75;
/** A leaf lets light through as well as sending it back. */
const LEAF = 1.5;

/** The campus is handed from function to function; the numbers in it that are not lengths come as they are. */
const CAMPUS = 'boxes: ptr<storage, array<vec4u>, read>, triangles: ptr<storage, array<vec4u>, read>, crowns: ptr<storage, array<vec4f>, read>, ';
const HANDED = 'boxes, triangles, crowns, ';

const LIBRARY = /* wgsl */ `
fn boxOf(a: vec4u, b: vec4u) -> Box { return Box(bitcast<vec3f>(a.xyz), a.w, bitcast<vec3f>(b.xyz), b.w); }
fn triangleOf(a: vec4u, b: vec4u, c: vec4u) -> Triangle { return Triangle(bitcast<vec3f>(a.xyz), a.w, bitcast<vec3f>(b.xyz), b.w, bitcast<vec3f>(c.xyz), c.w); }
${rayCode({
  params: CAMPUS, args: HANDED,
  box: (i) => `boxOf((*boxes)[2u * (${i})], (*boxes)[2u * (${i}) + 1u])`,
  triangle: (i) => `triangleOf((*triangles)[3u * (${i})], (*triangles)[3u * (${i}) + 1u], (*triangles)[3u * (${i}) + 2u])`,
  crown: (i) => `Crown((*crowns)[2u * (${i})].xyz, (*crowns)[2u * (${i})].w, (*crowns)[2u * (${i}) + 1u])`,
})}
fn cornerLot(p: vec3f) -> f32 { var q = fract(p * 0.1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); }
fn clumps(p: vec3f) -> f32 {
  let i = floor(p); let f = p - i; let u = f * f * (3.0 - 2.0 * f);
  let low = mix(mix(cornerLot(i), cornerLot(i + vec3f(1.0, 0.0, 0.0)), u.x), mix(cornerLot(i + vec3f(0.0, 1.0, 0.0)), cornerLot(i + vec3f(1.0, 1.0, 0.0)), u.x), u.y);
  let high = mix(mix(cornerLot(i + vec3f(0.0, 0.0, 1.0)), cornerLot(i + vec3f(1.0, 0.0, 1.0)), u.x), mix(cornerLot(i + vec3f(0.0, 1.0, 1.0)), cornerLot(i + vec3f(1.0)), u.x), u.y);
  return mix(low, high, u.z);
}
`;

/**
 * The surface a ray comes to: where, and how far off (FAR when there is none); which way it faces, and how squarely to
 * the key light; its colour; and the window there: its place in the wall's grid, or its number, its building's seed, and
 * whether it is drawn (1), a pane (2) or none at all (0).
 */
const SURFACE_SEEN = /* wgsl */ `
fn surfaceSeen(${CAMPUS}walls: ptr<storage, array<vec4f>, read>, o: vec3f, d: vec3f, toSun: vec3f) -> mat4x4f {
  let met = look(${HANDED}o, d, FAR, false, true);
  if (met.triangle == NONE) { return mat4x4f(vec4f(o + d * FAR, FAR), vec4f(0.0), vec4f(0.0), vec4f(0.0)); }
  let t = triangleOf((*triangles)[3u * met.triangle], (*triangles)[3u * met.triangle + 1u], (*triangles)[3u * met.triangle + 2u]);
  let n = normalize(cross(t.ab, t.ac)); let p = o + d * met.far;
  let packed = unpack4x8unorm(t.colour).rgb; var colour = packed * packed; var window = vec4f(0.0);
  if (t.drawn >= 0x80000000u) { window = vec4f(f32(t.drawn & 0x7fffffffu), 0.0, f32(t.seed), 2.0); }
  else if (t.drawn > 0u) {
    let row = 3u * (t.drawn - 1u); let across = (*walls)[row]; let up = (*walls)[row + 1u]; let w = (*walls)[row + 2u];
    let at = vec2f(dot(p.xz, across.xy) + across.z, p.y * up.x + up.y); let cell = floor(at); let within = at - cell;
    let share = (w.z - w.x) * (w.w - w.y);
    if (all(within >= w.xy) && all(within < w.zw)) { window = vec4f(cell, across.w, 1.0); colour = vec3f(up.z); }
    else { colour = max(colour - share * up.z, vec3f(0.0)) / max(1.0 - share, 0.1); }
  }
  return mat4x4f(vec4f(p, met.far), vec4f(n, max(dot(n, toSun), 0.0)), vec4f(colour, 0.0), window);
}`;

/**
 * The trees a ray goes through, as leaves in clumps with gaps between them, not as the smooth bodies they are to the
 * probes: the middle of what is seen of them, and the share of light they let past; their leaves' colour, and what the
 * leaves round them leave of the key light; how open they are to the light from all round, and how far it is out of the
 * leaves toward the key light.
 */
const TREES_SEEN = /* wgsl */ `
fn treesSeen(${CAMPUS}o: vec3f, d: vec3f, far: f32, toSun: vec3f, root: u32) -> mat4x4f {
  let inv = 1.0 / select(d, vec3f(1e-9), abs(d) < vec3f(1e-9));
  // The four nearest crowns, the nearest first: where the ray enters and leaves them, and which they are.
  var enter4 = array<f32, 4>(FAR, FAR, FAR, FAR); var leave4 = array<f32, 4>(0.0, 0.0, 0.0, 0.0); var which = array<u32, 4>(NONE, NONE, NONE, NONE);
  var stack: array<u32, 24>; var top = 0u; var at = root;
  loop {
    let b = boxOf((*boxes)[2u * at], (*boxes)[2u * at + 1u]);
    if (b.count > 0u) {
      for (var q = b.first; q < b.first + b.count; q++) {
        let c = (*crowns)[2u * q]; let size = vec3f(c.w, (*crowns)[2u * q + 1u].x, c.w);
        let s = (o - c.xyz) / size; let v = d / size;
        let a = dot(v, v); let h = dot(s, v); let k = h * h - a * (dot(s, s) - 1.0);
        if (!(k > 0.0)) { continue; }
        let r = sqrt(k); let enter = max((-h - r) / a, 0.0); let leave = min((-h + r) / a, far);
        if (leave <= enter || enter >= enter4[3]) { continue; }
        var i = 3;
        while (i > 0 && enter4[max(i - 1, 0)] > enter) { enter4[i] = enter4[i - 1]; leave4[i] = leave4[i - 1]; which[i] = which[i - 1]; i--; }
        enter4[i] = enter; leave4[i] = leave; which[i] = q;
      }
    } else if (top < 23u) {
      if (enters(boxOf((*boxes)[2u * b.first], (*boxes)[2u * b.first + 1u]), o, inv, far) < FAR) { stack[top] = b.first; top++; }
      if (enters(boxOf((*boxes)[2u * b.first + 2u], (*boxes)[2u * b.first + 3u]), o, inv, far) < FAR) { stack[top] = b.first + 1u; top++; }
    }
    if (top == 0u) { break; }
    top--;
    at = stack[top];
  }
  var through = 1.0; var sun = 0.0; var open = 0.0; var out = 0.0; var colour = vec3f(0.0); var middle = vec3f(0.0); var weight = 0.0;
  for (var i = 0; i < 4 && through > 0.03; i++) {
    if (which[i] == NONE) { break; }
    let c = (*crowns)[2u * which[i]]; let look1 = (*crowns)[2u * which[i] + 1u]; let size = vec3f(c.w, look1.x, c.w);
    let step = min(leave4[i] - enter4[i], 2.4 * c.w) / 10.0; let v = toSun / size; let vv = dot(v, v);
    for (var k = 0; k < 10 && through > 0.03; k++) {
      let p = o + d * (enter4[i] + (f32(k) + 0.5) * step); let s = (p - c.xyz) / size;
      let clump = 0.6 * clumps(p * 1.4) + 0.4 * clumps(p * 4.1 + 11.0);
      let a = 1.0 - exp(-smoothstep(0.0, 0.2, 1.0 - length(s) + (clump - 0.62) * 0.7) * step * 2.6);
      if (a < 1e-3) { continue; }
      // The sun comes to here through this much of the crown.
      let h = dot(s, v); let deep = max((sqrt(max(h * h - vv * (dot(s, s) - 1.0), 0.0)) - h) / vv, 0.0);
      let gain = through * a;
      sun += gain * exp(-deep * (0.25 + 0.9 * clump)); out += gain * deep;
      open += gain * clamp(0.5 + 0.35 * s.y + 0.5 * dot(s, s) * clump, 0.25, 1.0);
      colour += gain * look1.yzw * (0.75 + 0.5 * clump); middle += gain * p; weight += gain; through *= 1.0 - a;
    }
  }
  if (weight < 1e-3) { return mat4x4f(vec4f(o, 1.0), vec4f(0.0), vec4f(0.0), vec4f(0.0)); }
  return mat4x4f(vec4f(middle / weight, through), vec4f(colour, sun) / weight, vec4f(open, out, 0.0, 0.0) / weight, vec4f(0.0));
}`;

/** The street lamps' light on a place that faces n, or n = 0 for leaves: all that reach it (layLamps), as the lamps' pools on the street, without asking what stands between. */
const LAMPS_SEEN = /* wgsl */ `
fn lampsSeen(lamps: ptr<storage, array<vec4f>, read>, at: vec3f, n: vec3f) -> vec3f {
  let head = (*lamps)[0]; let columns = i32(head.w); let rows = i32((*lamps)[1].x); let begin = u32((*lamps)[1].y);
  let c = vec2i(floor((at.xz - head.xy) * head.z)); let left = max(c.x - 1, 0); let right = min(c.x + 1, columns - 1); var sum = vec3f(0.0);
  if (left > right) { return sum; }
  for (var row = max(c.y - 1, 0); row <= min(c.y + 1, rows - 1); row++) {
    let first = row * columns + left; let after = row * columns + right + 1;
    for (var i = u32((*lamps)[2 + first / 4][first % 4]); i < u32((*lamps)[2 + after / 4][after % 4]); i++) {
      let p = (*lamps)[begin + 2u * i]; let way = p.xyz - at; let d2 = dot(way, way); let reach2 = p.w * p.w;
      if (d2 >= reach2) { continue; }
      let facing = select(dot(n, way) / sqrt(max(d2, 1e-6)), 1.0, all(n == vec3f(0.0))); let edge = 1.0 - (d2 * d2) / (reach2 * reach2); let lamp = (*lamps)[begin + 2u * i + 1u];
      sum += lamp.rgb * lamp.w * max(facing, 0.0) * edge * edge / max(d2, 0.01);
    }
  }
  return sum;
}`;

/** A function written in WGSL, with its parameters by name. */
type Shader = (inputs: Record<string, N>) => N;
const library = wgsl(LIBRARY);
const surfaceSeen: Shader = wgslFn(SURFACE_SEEN, [library]), treesSeen: Shader = wgslFn(TREES_SEEN, [library]), lampsSeen: Shader = wgslFn(LAMPS_SEEN);

/** All of it as a shader of its own, which draws nothing: only to see whether it compiles. */
const TRIAL = /* wgsl */ `${LIBRARY}${SURFACE_SEEN}
${TREES_SEEN}
${LAMPS_SEEN}
@group(0) @binding(0) var<storage, read> trialBoxes: array<vec4u>;
@group(0) @binding(1) var<storage, read> trialTriangles: array<vec4u>;
@group(0) @binding(2) var<storage, read> trialCrowns: array<vec4f>;
@group(0) @binding(3) var<storage, read> trialWalls: array<vec4f>;
@group(0) @binding(4) var<storage, read> trialLamps: array<vec4f>;
@fragment fn main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let a = surfaceSeen(&trialBoxes, &trialTriangles, &trialCrowns, &trialWalls, at.xyz, at.yzw, at.zwx);
  let b = treesSeen(&trialBoxes, &trialTriangles, &trialCrowns, at.xyz, at.yzw, 1.0, at.zwx, 1u);
  return a[0] + b[0] + vec4f(lampsSeen(&trialLamps, at.xyz, at.yzw), 0.0);
}`;

/**
 * Whether this browser's shaders can do it. A material whose shader does not compile is not drawn at all, and every
 * building has glass: so this is asked first, and says on the console why not.
 */
export async function canMirror(device: GPUDevice): Promise<boolean> {
  const wrong = (await device.createShaderModule({ label: 'light mirror', code: TRIAL }).getCompilationInfo()).messages.filter((m) => m.type === 'error');
  if (wrong.length > 0) console.warn(`environment: glass shows only the sky: ${wrong.map((m) => `line ${m.lineNum}: ${m.message}`).join('; ')}`);
  return wrong.length === 0;
}

/** The buffers of the campus on the graphics card, as three knows them (gpu.ts, `wrapBuffer`). */
export interface CampusBuffers { boxes: StorageBufferAttribute; triangles: StorageBufferAttribute; crowns: StorageBufferAttribute; walls: StorageBufferAttribute; lamps: StorageBufferAttribute; crownRoot: number }

/** The light that comes to a place: `toward` one way (`slope` 1), or gathered by a surface that faces that way (`slope` 2/3), over pi; `normal` is the way off the surface, where it is asked for. */
export type LightAt = (place: { at: N; normal: N; toward: N; slope: N }) => N;

export interface MirrorNodes {
  /** What comes along `toward` to a surface at `at`; `sky` is what would come if nothing stood there. Call inside a Fn. */
  seen(place: { at: N; toward: N; sky: N; lightAt: LightAt }): N;
  /** The campus, once it is there, and what the key light puts on a surface that faces it now. */
  follow(campus: CampusBuffers | null, sun: RGB): void;
  /** Whether there is a campus to mirror yet, 0 or 1. */
  readonly there: N;
}

/** Off a surface, metres, where its shadow is looked up: a texel of the map lies across a slanting wall. */
const OFF_WALL = 0.2;
/** ... and past the last leaf of a crown, which else would lie in its own shadow. */
const PAST_LEAVES = 1.5;

/** `empty` makes a small buffer that stands in until the campus is there: each is another. `light` is the key light, whose wide shadow map tells where the sun shines on what is mirrored. */
export function createMirrorNodes(empty: (integers: boolean) => StorageBufferAttribute, light: DirectionalLight): MirrorNodes {
  const buffer = (type: 'uvec4' | 'vec4'): N => (storage(empty(type === 'uvec4'), type, 1) as N).toReadOnly();
  const boxes = buffer('uvec4'), triangles = buffer('uvec4'), crowns = buffer('vec4'), walls = buffer('vec4'), lamps = buffer('vec4');
  const root = uniform(0, 'uint'), sun = uniform(new Color()), there = uniform(0);
  const noShadows = new DepthTexture(1, 1);
  noShadows.compareFunction = LessCompare;
  const shadows: N = texture(noShadows);

  /** Whether the key light reaches a point of what is mirrored: from the map, which a ray through the campus would cost ten times over; lit beyond its edge. */
  const reaches = (p: N): N => {
    const clip: N = (lightShadowMatrix(light) as N).mul(vec4(p, 1)).xyz.toVar(), inside = min(min(clip.x, clip.x.oneMinus()), min(clip.y, clip.y.oneMinus()));
    return select(inside.greaterThan(0), shadows.sample(clip.xy).compare(clip.z), float(1));
  };

  /** What the haze lets through over `far` metres, and what it adds: the air's own reckoning for what is far (src/render/air.ts). */
  const throughAir = (light: N, at: N, toward: N, far: N): N => {
    const thickness = (y: N): N => exp(max(y.sub(LOOK.groundY), 0).div(LOOK.fogHeight).negate()).mul(0.78).add(0.22);
    const kept = exp(LOOK.fogSigma.mul(thickness(at.y).add(thickness(at.y.add(toward.y.mul(far))))).mul(far).mul(-0.275)).toVar();
    return light.mul(kept).add(horizonColor(toward).mul(0.55).add(LOOK.fogAmbient).mul(kept.oneMinus()));
  };

  return {
    there,
    seen({ at, toward, sky, lightAt }) {
      const o: N = at.add(toward.mul(0.01)).toVar(), d: N = normalize(toward).toVar(), toSun = LOOK.lightDir;
      const met: N = surfaceSeen({ boxes, triangles, crowns, walls, o, d, toSun }).toVar();
      const place: N = met.element(0).toVar(), face: N = met.element(1).toVar(), window: N = met.element(3).toVar(), out: N = vec3(sky).toVar();
      If(place.w.lessThan(3999), () => {
        const p = place.xyz, n = face.xyz, glass = window.w.greaterThan(0.5);
        const fallen: N = lightAt({ at: p, normal: n, toward: n, slope: float(2 / 3) }).toVar();
        If(face.w.greaterThan(0), () => { fallen.addAssign(sun.mul(face.w).mul(reaches(p.add(n.mul(OFF_WALL)))).div(Math.PI)); });
        If(LOOK.lamps.greaterThan(0), () => { fallen.addAssign(lampsSeen({ lamps, at: p, n }).mul(LOOK.lamps).div(Math.PI)); });
        out.assign(met.element(2).xyz.mul(fallen).mul(select(glass, float(PANE_BODY), float(1))));
        If(glass, () => {
          // The pane there mirrors in its turn: what comes to it from that way, as the probes know it.
          const along: N = dot(d, n).negate().toVar(), shine = oneFace(along).mul(allFaces(WINDOW_FACES, along));
          const lot: N = select(window.w.greaterThan(1.5), builtWindowLot(window.x, window.z), drawnWindowLot(window.xy, window.z)).toVar();
          out.addAssign(lightAt({ at: p, normal: n, toward: normalize(reflect(d, n)), slope: float(1) }).mul(shine));
          out.addAssign(windowLight(lot).mul(ROOM));
        });
        out.assign(throughAir(out, o, d, place.w));
      });
      const trees: N = treesSeen({ boxes, triangles, crowns, o, d, far: place.w, toSun, root }).toVar(), middle: N = trees.element(0).toVar(), leaves: N = trees.element(1).toVar();
      If(middle.w.lessThan(0.999), () => {
        const leaf: N = leaves.xyz.mul(LEAF).min(0.9).toVar(), none = vec3(0, 0, 0), crown: N = trees.element(2).toVar();
        const lit = leaves.w.mul(reaches(middle.xyz.add(toSun.mul(crown.y.add(PAST_LEAVES)))));
        const fallen: N = lightAt({ at: middle.xyz, normal: none, toward: none, slope: float(0) }).mul(0.6).mul(crown.x).add(sun.mul(lit).mul(1.6 / (4 * Math.PI))).toVar();
        If(LOOK.lamps.greaterThan(0), () => { fallen.addAssign(lampsSeen({ lamps, at: middle.xyz, n: none }).mul(LOOK.lamps).mul(1.6 / (4 * Math.PI))); });
        out.assign(mix(throughAir(leaf.mul(fallen), o, d, middle.xyz.sub(o).length()), out, middle.w));
      });
      return out;
    },
    follow(campus, [r, g, b]) {
      sun.value.setRGB(r, g, b);
      there.value = campus ? 1 : 0;
      // The map is made with the first picture, and anew when its size changes.
      shadows.value = light.shadow.map?.depthTexture ?? noShadows;
      if (!campus || boxes.value === campus.boxes) return;
      boxes.value = campus.boxes;
      triangles.value = campus.triangles;
      crowns.value = campus.crowns;
      walls.value = campus.walls;
      lamps.value = campus.lamps;
      root.value = campus.crownRoot;
    },
  };
}
