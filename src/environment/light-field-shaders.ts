/**
 * The compute shaders of the bounce light (light-field.ts), in WGSL (design doc 5.16.5, the ultra tier).
 *
 * Probes stand on three grids round the camera, each three times as coarse as the one before. A probe looks along RAYS
 * directions through the campus (light-scene.ts) and keeps how much of the sun's light, of the sky's and of the street
 * lamps' comes to it from where: not the light itself but its share, so that a cloud before the sun or the dusk takes
 * effect at once (LAY). What a wall sends on is the light that falls on it straight and what the probes near it saw on
 * the sweep before: every sweep adds a bounce. Lengths are metres; x is east, y up and z south, as in the game.
 */
import { rayCode } from './ray-shaders.ts';

/** Rays a probe sends out when it is its turn. */
export const RAYS = 64;
/** The grids: probes along x, y and z, and the metres between two, the finest first. */
export const GRID = { x: 64, y: 20, z: 64, cells: [1, 3, 9] } as const;
export const GRID_PROBES = GRID.x * GRID.y * GRID.z;
export const ALL_PROBES = GRID_PROBES * GRID.cells.length;
/** What a probe keeps: the mean and the slope of the sun's share in red, green and blue, then the sky's, then the lamps': nine vec4. */
const SHARES = 9;
/** A probe's numbers: what tells whose they are, and its shares. */
export const PROBE_BYTES = 16 + 16 * SHARES;
/** The shares as a texture: x by z, and y nine times (those nine vec4) for each grid. */
export const SHARE_TEXTURE = [GRID.x, GRID.z, GRID.y * SHARES * GRID.cells.length] as const;
/** The probes' light of this moment, as the materials read it: the same with three vec4, the mean and the slope in each colour. */
export const SLABS = 3;
export const FIELD_TEXTURE = [GRID.x, GRID.z, GRID.y * SLABS * GRID.cells.length] as const;
/** Bytes of the struct Worth: what the shares are shares of. */
export const LIGHT_NOW_BYTES = 48;
/** A surface looks its light up this many cells off itself, where the probes are out of the wall. */
export const OFF_SURFACE = 0.75;
/** Bytes of the struct Field. */
export const FIELD_BYTES = 16 * (6 + 2 * GRID.cells.length + 2 * RAYS);

const GRIDS = GRID.cells.length;
/** A probe that sees this share of the triangles' backs stands inside a wall or under the ground. */
const INSIDE = 0.25;
/** A probe is needed within this many cells of something that light falls on. */
const NEEDED = 2.6;

const COMMON = /* wgsl */ `
struct Field {
  toSun: vec4f,                      // toward the key light; w: how far on the lamps are
  turn: vec4u,                       // the probes whose turn it is: the first, how many; the step from one to the next; this sweep's number
  scene: vec4u,                      // the first box of the crowns; which light the shares are of; the most probes in a frame; the sweeps a share is the mean of
  open: array<vec4f, 3>,             // the sky's share in the open, for light from farther than the grids reach
  corner: array<vec4i, ${GRIDS}>,    // the least cell of each grid
  shown: array<vec4i, ${GRIDS}>,     // the same of the grids as the texture holds them; w: 1 once it does
  rays: array<vec4f, ${RAYS}>,       // this sweep's directions
  sky: array<vec4f, ${RAYS}>,        // the sky's light from there, as a share of its mean
};
struct Probe {
  cell: u32,          // which cell of the world it stands for
  age: u32,           // the sweeps it has seen, and in the upper half which light they were of
  back: f32,          // the share of its rays that met the back of something
  near: f32,          // the nearest thing it saw, in cells
  share: array<vec4f, ${SHARES}>,
};
@group(0) @binding(0) var<uniform> field: Field;
const SIZE = vec3i(${GRID.x}, ${GRID.y}, ${GRID.z});
const CELL = array<f32, ${GRIDS}>(${GRID.cells.map((c) => c.toFixed(1)).join(', ')});
const PER_GRID = ${GRID_PROBES}u;
const ALL = ${ALL_PROBES}u;
const PI = 3.14159265;

// The probes are kept by their cell modulo the grid's size, so that those still within it stay where they are as it moves.
fn kept(cell: vec3i) -> vec3i { return ((cell % SIZE) + SIZE) % SIZE; }
fn placeOf(grid: u32, cell: vec3i) -> u32 { let k = vec3u(kept(cell)); return grid * PER_GRID + k.x + u32(SIZE.x) * (k.z + u32(SIZE.z) * k.y); }
fn cellOf(grid: u32, place: u32) -> vec3i {
  let i = place % PER_GRID;
  let k = vec3i(i32(i % u32(SIZE.x)), i32(i / u32(SIZE.x * SIZE.z)), i32((i / u32(SIZE.x)) % u32(SIZE.z)));
  let corner = field.corner[grid].xyz;
  return corner + kept(k - corner);
}
fn nameOf(cell: vec3i) -> u32 { let c = vec3u(cell + vec3i(1024, 512, 1024)); return (c.x & 2047u) | ((c.z & 2047u) << 11u) | ((c.y & 1023u) << 22u); }
`;

/** Chooses the probes of this frame: first those that have just come into a grid, then those whose turn it is and that something is near of. */
const PICK = /* wgsl */ `
struct List { groups: atomic<u32>, y: u32, z: u32, spare: u32, places: array<u32> };
@group(0) @binding(1) var<storage, read> probes: array<Probe>;
@group(0) @binding(2) var<storage, read_write> list: List;
fn take(place: u32) {
  let at = atomicAdd(&list.groups, 1u);
  if (at < field.scene.z) { list.places[at] = place; }
}
fn known(place: u32) -> bool { return probes[place].cell == nameOf(cellOf(place / PER_GRID, place)); }
// Nothing asks for the light inside a wall or high in the air, and nothing that stands ever moves.
fn needed(place: u32) -> bool { return probes[place].back < ${INSIDE} && probes[place].near < ${NEEDED}; }
`;
const FRESH = COMMON + PICK + /* wgsl */ `
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let place = id.x;
  if (place >= ALL) { return; }
  if (!known(place) || ((probes[place].age >> 16u) != field.scene.y && needed(place))) { take(place); }
}`;
const DUE = COMMON + PICK + /* wgsl */ `
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= field.turn.y) { return; }
  // In steps coprime to their number, so that every frame has its share of the busy places.
  let place = (((field.turn.x + id.x) % ALL) * field.turn.z) % ALL;
  if (known(place) && needed(place)) { take(place); }
}`;
/** What came in too much waits for its next turn. */
const TRIM = COMMON + PICK + /* wgsl */ `
@compute @workgroup_size(1)
fn main() {
  let wanted = atomicLoad(&list.groups);
  atomicStore(&list.groups, min(wanted, field.scene.z));
  list.y = 1u;
  list.z = 1u;
  list.spare = wanted;
}`;

/** The probes' shader has the campus in buffers of its own. */
const CAMPUS = rayCode({ params: '', args: '', box: (i) => `boxes[${i}]`, triangle: (i) => `triangles[${i}]`, crown: (i) => `crowns[${i}]` });
const TRACE = COMMON + CAMPUS + /* wgsl */ `
struct List { groups: u32, y: u32, z: u32, spare: u32, places: array<u32> };
@group(0) @binding(1) var<storage, read_write> probes: array<Probe>;
@group(0) @binding(2) var<storage, read> list: List;
@group(0) @binding(3) var<storage, read> boxes: array<Box>;
@group(0) @binding(4) var<storage, read> triangles: array<Triangle>;
@group(0) @binding(5) var<storage, read> crowns: array<Crown>;
@group(0) @binding(6) var seen: texture_3d<f32>;
@group(0) @binding(7) var smooth3: sampler;
@group(0) @binding(8) var<storage, read> lamps: array<vec4f>;  // layLamps
// A leaf lets light through as well as sending it back.
const LEAF = 1.5;

// The light of a lamp on a place that faces n, as three's point lights have it; n = 0 for leaves, which take it from all round.
fn glow(lamp: u32, at: vec3f, n: vec3f) -> f32 {
  let p = lamps[lamp]; let to = p.xyz - at; let d2 = dot(to, to); let reach2 = p.w * p.w;
  if (d2 >= reach2) { return 0.0; }
  let facing = select(dot(n, to) / sqrt(max(d2, 1e-6)), 1.0, all(n == vec3f(0.0)));
  let edge = 1.0 - (d2 * d2) / (reach2 * reach2);
  return lamps[lamp + 1u].w * max(facing, 0.0) * edge * edge / max(d2, 0.01);
}
fn firstLamp(cell: i32) -> u32 { return u32(lamps[2 + cell / 4][cell % 4]); }
// The lamps' light there. One is chosen by lot, by how much it would give, and looked at; it stands for them all.
fn lamplit(at: vec3f, n: vec3f, lot: f32) -> vec3f {
  let head = lamps[0]; let columns = i32(head.w); let rows = i32(lamps[1].x); let begin = u32(lamps[1].y);
  let c = vec2i(floor((at.xz - head.xy) * head.z));
  let left = max(c.x - 1, 0); let right = min(c.x + 1, columns - 1);
  if (left > right) { return vec3f(0.0); }
  var sum = 0.0; var chosen = NONE; var l = lot;
  for (var row = max(c.y - 1, 0); row <= min(c.y + 1, rows - 1); row++) {
    for (var i = firstLamp(row * columns + left); i < firstLamp(row * columns + right + 1); i++) {
      let w = glow(begin + i * 2u, at, n);
      if (w <= 0.0) { continue; }
      sum += w;
      // The new one takes the place of the last with its share of all so far; what is left of the lot serves the next.
      let p = w / sum;
      if (l < p) { chosen = begin + i * 2u; l = l / p; } else { l = (l - p) / max(1.0 - p, 1e-6); }
    }
  }
  if (chosen == NONE) { return vec3f(0.0); }
  let to = lamps[chosen].xyz - at; let far = length(to); let d = to / far;
  if (look(at, d, far - 0.3, true, false).triangle != NONE) { return vec3f(0.0); }
  return lamps[chosen + 1u].rgb * sum * leaves(at, d, far, true, field.scene.x).through;
}
// A number from 0 to 1, another for every ray of every probe on every sweep.
fn lotOf(place: u32, ray: u32) -> f32 {
  var h = (place * ${RAYS}u + ray) * 747796405u + field.turn.w * 2891336453u;
  h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  return f32(((h >> 22u) ^ h) >> 8u) / 16777216.0;
}
struct Light { sun: vec3f, sky: vec3f, lamps: vec3f };
// What the probes saw, as the texture holds it: the light that falls on a surface that faces n (over pi), or with n = 0 the mean from all round.
fn fallen(at: vec3f, n: vec3f) -> Light {
  for (var g = 0u; g < ${GRIDS}u; g++) {
    if (field.shown[g].w == 0) { continue; }
    let p = (at + n * ${OFF_SURFACE} * CELL[g]) / CELL[g] - vec3f(field.shown[g].xyz);
    if (any(p < vec3f(1.0)) || any(p > vec3f(SIZE) - 1.0)) { continue; }
    let m = vec4f(1.0, n * (2.0 / 3.0));
    var sh: array<f32, ${SHARES}>;
    for (var k = 0u; k < select(6u, ${SHARES}u, field.toSun.w > 0.0); k++) {
      let w = (f32((g * ${SHARES}u + k) * u32(SIZE.y)) + p.y) / ${SHARE_TEXTURE[2]}.0;
      sh[k] = max(dot(textureSampleLevel(seen, smooth3, vec3f(p.x / f32(SIZE.x), p.z / f32(SIZE.z), w), 0.0), m), 0.0);
    }
    return Light(vec3f(sh[0], sh[1], sh[2]), vec3f(sh[3], sh[4], sh[5]), vec3f(sh[6], sh[7], sh[8]));
  }
  // Beyond the grids: some of what falls in the open.
  let m = vec4f(1.0, n * (2.0 / 3.0));
  return Light(vec3f(0.02) * max(field.toSun.y, 0.0), 0.7 * max(vec3f(dot(field.open[0], m), dot(field.open[1], m), dot(field.open[2], m)), vec3f(0.0)), vec3f(0.0));
}

var<workgroup> suns: array<vec4f, ${RAYS}>;
var<workgroup> skies: array<vec4f, ${RAYS}>;
var<workgroup> glows: array<vec3f, ${RAYS}>;
@compute @workgroup_size(${RAYS})
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) i: u32) {
  let place = list.places[group.x];
  let grid = place / PER_GRID; let cell = cellOf(grid, place); let size = CELL[grid];
  let o = (vec3f(cell) + 0.5) * size;
  let d = field.rays[i].xyz;
  var sun = vec3f(0.0); var sky = vec3f(0.0); var lamp = vec3f(0.0); var back = 0.0;
  // Where a shadow ray may start, which way it faces there (nowhere for leaves), and what is sent on of the light that comes.
  var at = vec3f(0.0); var n = vec3f(0.0); var sends = vec3f(0.0); var wall = false;
  let met = look(o, d, FAR, false, false);
  if (met.triangle == NONE) {
    sky = field.sky[i].rgb;
  } else {
    let t = triangles[met.triangle];
    let out = normalize(cross(t.ab, t.ac));
    if (dot(out, d) > 0.0) {
      back = 1.0;
    } else {
      let colour = unpack4x8unorm(t.colour).rgb; let albedo = colour * colour;
      wall = true; n = out; at = o + d * met.far + n * 0.03; sends = albedo / PI;
      let light = fallen(at, n);
      sun = albedo * light.sun; sky = albedo * light.sky; lamp = albedo * light.lamps;
    }
  }
  let l = leaves(o, d, met.far, false, field.scene.x);
  if (l.main != NONE) {
    let c = crowns[l.main];
    // Where the light it sends on comes from, in the middle: half way through what it takes.
    let depth = (l.leave - l.enter) * THICK / c.radius;
    let inside = o + d * (l.enter - log(1.0 - 0.5 * (1.0 - exp(-depth))) * c.radius / THICK);
    let about = fallen(inside, vec3f(0.0));
    let leaf = min(c.high.yzw * LEAF, vec3f(0.9));
    sun = mix(leaf * 0.6 * about.sun, sun, l.through);
    sky = mix(leaf * 0.6 * about.sky, sky, l.through);
    lamp = mix(leaf * 0.6 * about.lamps, lamp, l.through);
    // Only one of the two asks what light reaches it straight: the leaves as often as they are what the ray sees.
    let theirs = leaf * (1.6 / (4.0 * PI));
    if (!wall) { at = inside; n = vec3f(0.0); sends = theirs * (1.0 - l.through); }
    else if (lotOf(place + ALL, i) >= l.through) { at = inside; n = vec3f(0.0); sends = theirs; }
  }
  if (any(sends > vec3f(0.0))) {
    let facing = select(dot(n, field.toSun.xyz), 1.0, all(n == vec3f(0.0)));
    if (facing > 0.0) { sun += sends * facing * sunlit(at, field.toSun.xyz, field.scene.x); }
    if (field.toSun.w > 0.0) { lamp += sends * lamplit(at, n, lotOf(place, i)); }
  }
  suns[i] = vec4f(clamp(sun, vec3f(0.0), vec3f(20.0)), back);
  skies[i] = vec4f(clamp(sky, vec3f(0.0), vec3f(60.0)), min(met.far, l.nearest) / size);
  glows[i] = clamp(lamp, vec3f(0.0), vec3f(20.0));
  workgroupBarrier();
  if (i != 0u) { return; }

  var share: array<vec4f, ${SHARES}>;
  var backs = 0.0; var near = FAR;
  for (var r = 0u; r < ${RAYS}u; r++) {
    let m = vec4f(1.0, 3.0 * field.rays[r].xyz) / ${RAYS}.0;
    for (var k = 0u; k < 3u; k++) { share[k] += suns[r][k] * m; share[3u + k] += skies[r][k] * m; share[6u + k] += glows[r][k] * m; }
    backs += suns[r].w / ${RAYS}.0;
    near = min(near, skies[r].w);
  }
  let name = nameOf(cell); let before = probes[place];
  let same = before.cell == name && (before.age >> 16u) == field.scene.y;
  let age = min(select(0u, before.age & 0xffffu, same) + 1u, field.scene.w);
  for (var k = 0u; k < ${SHARES}u; k++) { probes[place].share[k] = select(share[k], mix(before.share[k], share[k], 1.0 / f32(age)), same); }
  probes[place].cell = name;
  probes[place].age = age | (field.scene.y << 16u);
  probes[place].back = select(backs, mix(before.back, backs, 1.0 / f32(age)), same);
  probes[place].near = select(near, min(before.near, near), before.cell == name);
}`;

/** Lays one grid's shares out in their texture. A probe inside a wall, or not yet looked from, takes what those round it have. */
const SHOW = COMMON + /* wgsl */ `
struct Which { grid: u32 };
@group(0) @binding(1) var<storage, read> probes: array<Probe>;
@group(0) @binding(2) var<uniform> which: Which;
@group(0) @binding(3) var into: texture_storage_3d<rgba16float, write>;
fn good(place: u32, cell: vec3i) -> bool { return probes[place].cell == nameOf(cell) && probes[place].back < ${INSIDE}; }
@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let grid = which.grid; let corner = field.corner[grid].xyz;
  let at = vec3i(i32(id.x), i32(id.z), i32(id.y)); let cell = corner + at;
  let own = placeOf(grid, cell);
  var share = probes[own].share;
  if (!good(own, cell)) {
    var weight = 0.0;
    var sum: array<vec4f, ${SHARES}>;
    for (var n = 0; n < 27; n++) {
      let by = vec3i(n % 3, (n / 3) % 3, n / 9) - 1;
      let to = at + by;
      if (n == 13 || any(to < vec3i(0)) || any(to >= SIZE)) { continue; }
      let place = placeOf(grid, corner + to);
      if (!good(place, corner + to)) { continue; }
      let w = 1.0 / f32(dot(by, by));
      weight += w;
      for (var k = 0u; k < ${SHARES}u; k++) { sum[k] += probes[place].share[k] * w; }
    }
    if (weight == 0.0 && grid + 1u < ${GRIDS}u) {
      let wide = vec3i(floor((vec3f(cell) + 0.5) * CELL[grid] / CELL[grid + 1u]));
      let place = placeOf(grid + 1u, wide);
      if (good(place, wide)) { weight = 1.0; sum = probes[place].share; }
    }
    for (var k = 0u; k < ${SHARES}u; k++) { share[k] = sum[k] / max(weight, 1e-6); }
  }
  for (var k = 0u; k < ${SHARES}u; k++) { textureStore(into, vec3i(at.x, at.z, i32(grid * ${SHARES}u + k) * SIZE.y + at.y), share[k]); }
}`;

/** Makes the light of this moment of all the shares, every frame: what the materials read has the sun, the sky and the lamps in one. */
const LAY = /* wgsl */ `
struct Worth { sun: vec4f, sky: vec4f, lamps: vec4f };  // what the key light puts on a surface that faces it, the sky's mean light, how far on the lamps are
@group(0) @binding(0) var<uniform> worth: Worth;
@group(0) @binding(1) var shares: texture_3d<f32>;
@group(0) @binding(2) var into: texture_storage_3d<rgba16float, write>;
const HIGH = ${GRID.y}u;
fn share(at: vec2u, slab: u32, y: u32) -> vec4f { return textureLoad(shares, vec3u(at, slab * HIGH + y), 0); }
@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let grid = id.z / HIGH; let y = id.z % HIGH; let first = grid * ${SHARES}u;
  for (var k = 0u; k < 3u; k++) {
    var light = share(id.xy, first + k, y) * worth.sun[k] + share(id.xy, first + 3u + k, y) * worth.sky[k];
    if (worth.lamps.x > 0.0) { light += share(id.xy, first + 6u + k, y) * worth.lamps.x; }
    textureStore(into, vec3u(id.xy, (grid * ${SLABS}u + k) * HIGH + y), light);
  }
}`;

export const FIELD_SHADERS = { fresh: FRESH, due: DUE, trim: TRIM, trace: TRACE, show: SHOW, lay: LAY } as const;
