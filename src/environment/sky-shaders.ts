/**
 * The compute shaders of the live sky (live-sky.ts), in WGSL (design doc 5.16.3).
 *
 * The air is Hillaire's 2020 model: a table of how much sunlight survives the way to a height, a table of light
 * scattered many times, and from both the clear sky as seen from the ground. The clouds are marched through a cumulus
 * layer built from tiling noise, with a thin high layer behind it, into a panorama of the upper hemisphere.
 * Lengths are kilometres, the planet's centre is the origin, y is up; x is east and z south, as in the game.
 */

/** Sizes of the tables, in texels. */
export const TABLE = { transmittance: [256, 64], multi: [32, 32], view: [192, 108] } as const;
/** The tiling noise: voxels a side and the kilometres one tile covers. */
export const NOISE = { shape: { size: 128, km: 8.33 }, detail: { size: 64, km: 1.54 }, flat: { size: 512, km: 64 } } as const;
/** The cloud shadow on the ground: texels a side, and the kilometres it covers round the middle of the campus. */
export const SHADOW = { size: 256, km: 6 } as const;
/** The sky is measured in this many sectors round the compass and bands up to the zenith. */
export const METER = { sectors: 16, bands: 8 } as const;

/**
 * What the air takes out of the light, per km at the ground (ozone: at its thickest), for red, green and blue.
 * One wavelength stands for each colour, but an eye or a camera sees a broad band: with the usual 680, 550 and 440 nm
 * a low sun comes out twice as red against green as it looks, and the twilight sky magenta instead of blue. These are
 * for 615, 530 and 435 nm, the three that come nearest to 48 wavelengths seen through the eye's own curves, for the
 * sun and the sky from noon to four degrees below the horizon.
 */
export const AIR_TAKES = { rayleigh: [8.595e-3, 15.77e-3, 35.305e-3], ozone: [2.162e-3, 1.481e-3, 0.065e-3] } as const;

const COMMON = /* wgsl */ `
struct Sky {
  sun: vec4f,     // toward the sun; w: how many times as light the sky is as in the last panorama
  light: vec4f,   // toward what lights the clouds; w: its strength (1 the sun)
  size: vec4f,    // panorama width and height, camera height km, jitter for this panorama
  drift: vec4f,   // how far the cumulus (x, z) and the high layer (x, z) have drifted, km, camera position included
  cumulus: vec4f, // base km, top km, cover, extinction per km
  high: vec4f,    // height km, cover, optical depth; w: how much of the last panorama is kept
  above: vec4f,   // sunlight above the air; w: how much haze is in the air
  ground: vec4f,  // the ground's colour; w: how far the clouds are kept out of the sun's way
  shift: vec4f,   // how far the cumulus moved since the last panorama, km (x, z); where the camera is, km (x, z)
};
struct Job { first: u32, stride: u32, total: u32, across: u32, grown: f32 };  // grown: how many times as light the sky is as when the panorama was begun
@group(0) @binding(0) var<uniform> u: Sky;
@group(0) @binding(1) var clampS: sampler;
const PI = 3.14159265;
const RG = 6360.0;
const RT = 6460.0;
const H_TOP = 1132.2544;  // sqrt(RT^2 - RG^2)
const RAYLEIGH = vec3f(${AIR_TAKES.rayleigh.join(', ')});
const OZONE = vec3f(${AIR_TAKES.ozone.join(', ')});
const MIE = 3.996e-3;
const MIE_EXT = 4.44e-3;
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn remap(x: f32, a: f32, b: f32) -> f32 { return sat((x - a) / (b - a)); }
// Where the ray from o along d meets the sphere of radius r: near and far, or -1.
fn sphere(o: vec3f, d: vec3f, r: f32) -> vec2f {
  let b = dot(o, d); let l = length(o); let h = b * b - (l - r) * (l + r);
  if (h < 0.0) { return vec2f(-1.0); }
  let s = sqrt(h); return vec2f(-b - s, -b + s);
}
struct Air { rayleigh: vec3f, mie: f32, extinction: vec3f };
fn airAt(h: f32) -> Air {
  var o: Air; let hr = exp(-h / 8.0); let hm = exp(-h / 1.2) * u.above.w;
  o.rayleigh = RAYLEIGH * hr; o.mie = MIE * hm;
  o.extinction = o.rayleigh + vec3f(MIE_EXT * hm) + OZONE * max(0.0, 1.0 - abs(h - 25.0) / 15.0);
  return o;
}
`;

const TRANSMITTANCE = /* wgsl */ `
@group(0) @binding(2) var outT: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(outT)); if (any(vec2f(id.xy) >= size)) { return; }
  let uv = vec2f(id.xy) / (size - 1.0);
  let rho = H_TOP * uv.y; let r = sqrt(rho * rho + RG * RG); let h = r - RG;
  let dMin = RT - r; let dMax = rho + H_TOP; let d = dMin + uv.x * (dMax - dMin);
  let mu = select(clamp((H_TOP * H_TOP - rho * rho - d * d) / (2.0 * r * d), -1.0, 1.0), 1.0, d <= 0.0);
  var depth = vec3f(0.0); var t0 = 0.0; let n = 64;
  for (var i = 1; i <= n; i++) {
    let f = f32(i) / f32(n); let t = d * f * f; let m = (t0 + t) * 0.5;
    let at = sqrt(r * r + m * m + 2.0 * r * m * mu) - RG;
    depth += airAt(max(at, 0.0)).extinction * (t - t0); t0 = t;
  }
  textureStore(outT, id.xy, vec4f(exp(-depth), 1.0));
}
`;

/** Looking the first table up: sunlight that reaches a point, from its height and the sun's height over the horizon there. */
const SUN_AT = /* wgsl */ `
@group(0) @binding(3) var tableT: texture_2d<f32>;
fn sunAt(p: vec3f, s: vec3f) -> vec3f {
  let r = length(p); let h = max(r - RG, 0.0); let mu = dot(p, s) / r;
  let rho = sqrt(h * (2.0 * RG + h));
  let d = max(0.0, -r * mu + sqrt(max(r * r * mu * mu + (RT - r) * (RT + r), 0.0)));
  let uv = vec2f((d - (RT - r)) / (rho + H_TOP - (RT - r)), rho / H_TOP);
  let size = vec2f(textureDimensions(tableT));
  // The sun is half a degree wide: it sinks behind the horizon, it does not switch off.
  let up = smoothstep(-0.0047, 0.0047, mu + rho / r);
  return textureSampleLevel(tableT, clampS, (uv * (size - 1.0) + 0.5) / size, 0.0).rgb * up;
}
`;

const MULTI = /* wgsl */ `
@group(0) @binding(4) var outM: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(outM)); if (any(vec2f(id.xy) >= size)) { return; }
  let uv = vec2f(id.xy) / (size - 1.0); let c = uv.x * 2.0 - 1.0;
  let x = vec3f(0.0, RG + 0.01 + uv.y * uv.y * 99.9, 0.0); let s = vec3f(sqrt(max(0.0, 1.0 - c * c)), c, 0.0);
  var light = vec3f(0.0); var again = vec3f(0.0); let N = 8;
  for (var a = 0; a < N; a++) { for (var b = 0; b < N; b++) {
    let y = 1.0 - 2.0 * (f32(a) + 0.5) / f32(N); let ph = 2.0 * PI * (f32(b) + 0.5) / f32(N); let q = sqrt(1.0 - y * y);
    let d = vec3f(q * cos(ph), y, q * sin(ph));
    let g = sphere(x, d, RG); let hit = g.x > 0.0; let far = select(sphere(x, d, RT).y, g.x, hit);
    var through = vec3f(1.0); let n = 20; let dt = far / f32(n);
    for (var i = 0; i < n; i++) {
      let p = x + d * dt * (f32(i) + 0.5); let m = airAt(max(0.0, length(p) - RG)); let sc = m.rayleigh + vec3f(m.mie);
      let kept = exp(-m.extinction * dt); let per = (vec3f(1.0) - kept) / max(m.extinction, vec3f(1e-7));
      light += through * sc * sunAt(p, s) / (4.0 * PI) * per; again += through * sc * per; through *= kept;
    }
    if (hit) { let p = x + d * far; let nn = normalize(p); light += through * sunAt(p + nn * 0.001, s) * max(0.0, dot(nn, s)) * u.ground.rgb / PI; }
  } }
  let k = 1.0 / f32(N * N);
  textureStore(outM, id.xy, vec4f(light * k / (vec3f(1.0) - min(again * k, vec3f(0.95))), 1.0));
}
`;

/** The air between the eye and a point: the light it adds and the share that survives, after both tables. */
const AIR_ALONG = /* wgsl */ `
@group(0) @binding(5) var tableM: texture_2d<f32>;
fn manyAt(p: vec3f, s: vec3f) -> vec3f {
  let r = length(p); let size = vec2f(textureDimensions(tableM));
  let uv = vec2f(sat(dot(p, s) / r * 0.5 + 0.5), sqrt(sat((r - RG) / 100.0)));
  return textureSampleLevel(tableM, clampS, (uv * (size - 1.0) + 0.5) / size, 0.0).rgb;
}
struct Path { light: vec3f, through: vec3f };
fn airAlong(x: vec3f, d: vec3f, s: vec3f, from0: f32, far: f32, n: i32, start: Path) -> Path {
  var o = start; let mu = dot(d, s); let g = 0.8;
  let pr = 3.0 / (16.0 * PI) * (1.0 + mu * mu);
  let pm = 3.0 / (8.0 * PI) * (1.0 - g * g) * (1.0 + mu * mu) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
  var t0 = from0;
  for (var i = 1; i <= n; i++) {
    let f = f32(i) / f32(n); let t = from0 + (far - from0) * f * f; let dt = t - t0; let p = x + d * (t0 + dt * 0.5);
    let m = airAt(max(0.0, length(p) - RG)); let kept = exp(-m.extinction * dt);
    let src = (m.rayleigh * pr + vec3f(m.mie * pm)) * sunAt(p, s) + (m.rayleigh + vec3f(m.mie)) * manyAt(p, s);
    o.light += o.through * src * (vec3f(1.0) - kept) / max(m.extinction, vec3f(1e-7)); o.through *= kept; t0 = t;
  }
  return o;
}
`;

const VIEW = /* wgsl */ `
@group(0) @binding(6) var outV: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(outV)); if (any(vec2f(id.xy) >= size)) { return; }
  let uv = vec2f(id.xy) / (size - 1.0);
  // Across: half way round the compass, from the sun's side to the opposite one. Up: finest at the horizon.
  let c = 1.0 - 2.0 * uv.x * uv.x; let el = uv.y * uv.y * PI * 0.5;
  let d = vec3f(cos(el) * c, max(sin(el), 0.0015), cos(el) * sqrt(max(0.0, 1.0 - c * c)));
  let s = vec3f(sqrt(max(0.0, 1.0 - u.sun.y * u.sun.y)), u.sun.y, 0.0);
  let x = vec3f(0.0, RG + u.size.z, 0.0);
  var start: Path; start.light = vec3f(0.0); start.through = vec3f(1.0);
  let o = airAlong(x, normalize(d), s, 0.0, sphere(x, normalize(d), RT).y, 40, start);
  textureStore(outV, id.xy, vec4f(o.light * u.above.rgb, 1.0));
}
`;

/** Tiling gradient and cell noise. `n` is the number of cells in a tile. */
const NOISE_LIB = /* wgsl */ `
fn h3(q: vec3i) -> vec3f {
  var v = vec3u(q) * vec3u(1597334673u, 3812015801u, 2798796415u); let n = v.x ^ v.y ^ v.z;
  v = vec3u(n) * vec3u(1597334673u, 3812015801u, 2798796415u); v = v ^ (v >> vec3u(15u));
  v = v * vec3u(2246822519u, 3266489917u, 668265263u); v = v ^ (v >> vec3u(13u));
  return vec3f(v) * (1.0 / 4294967295.0);
}
fn wrap3(q: vec3i, n: i32) -> vec3i { return ((q % n) + n) % n; }
fn grad3(x: vec3f, n: i32, seed: i32) -> f32 {
  let p = x * f32(n); let i = vec3i(floor(p)); let f = fract(p); let w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); var r = 0.0;
  for (var k = 0; k < 8; k++) {
    let c = vec3i(k & 1, (k >> 1) & 1, (k >> 2) & 1); let g = h3(wrap3(i + c, n) + vec3i(seed)) * 2.0 - 1.0;
    let m = mix(1.0 - w, w, vec3f(c)); r += m.x * m.y * m.z * dot(g, f - vec3f(c));
  }
  return r;
}
fn cell3(x: vec3f, n: i32, seed: i32) -> f32 {
  let p = x * f32(n); let i = vec3i(floor(p)); let f = fract(p); var m = 1.0;
  for (var a = -1; a <= 1; a++) { for (var b = -1; b <= 1; b++) { for (var c = -1; c <= 1; c++) {
    let o = vec3i(a, b, c); let d = vec3f(o) + h3(wrap3(i + o, n) + vec3i(seed)) - f; m = min(m, dot(d, d));
  } } }
  return 1.0 - sqrt(m);
}
`;

/** Fills a tile of one-byte noise into a buffer, rows padded to 256 bytes, four voxels to an invocation. */
const NOISE_3D = (value: string): string => /* wgsl */ `
${NOISE_LIB}
struct Tile { size: u32, row: u32, z: u32, pad: u32 };
@group(0) @binding(0) var<uniform> tile: Tile;
@group(0) @binding(1) var<storage, read_write> bytes: array<u32>;
fn value(x: vec3f) -> f32 { ${value} }
@compute @workgroup_size(8, 8, 1) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x * 4u >= tile.size || id.y >= tile.size) { return; }
  var word = 0u;
  for (var k = 0u; k < 4u; k++) {
    let x = (vec3f(f32(id.x * 4u + k), f32(id.y), f32(id.z + tile.z)) + 0.5) / f32(tile.size);
    word |= u32(clamp(value(x), 0.0, 1.0) * 255.0 + 0.5) << (8u * k);
  }
  bytes[(id.z * tile.size + id.y) * (tile.row / 4u) + id.x] = word;
}
`;

const SHAPE = NOISE_3D(/* wgsl */ `
  let puffs = cell3(x, 6, 0) * 0.54 + cell3(x, 13, 40) * 0.3 + cell3(x, 27, 80) * 0.16;
  let rough = grad3(x, 7, 120) * 0.5 + grad3(x, 14, 160) * 0.25 + grad3(x, 28, 200) * 0.125;
  return puffs + rough * 0.55;`);
const DETAIL = NOISE_3D(/* wgsl */ `return cell3(x, 8, 0) * 0.5 + cell3(x, 17, 60) * 0.31 + cell3(x, 33, 120) * 0.19;`);

/** Half as many voxels a side as the level above, each the mean of eight. */
const HALVE = /* wgsl */ `
struct Tile { size: u32, row: u32, z: u32, pad: u32 };
@group(0) @binding(0) var<uniform> tile: Tile;
@group(0) @binding(1) var<storage, read_write> bytes: array<u32>;
@group(0) @binding(2) var above: texture_3d<f32>;
@compute @workgroup_size(8, 8, 1) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x * 4u >= tile.size || id.y >= tile.size) { return; }
  var word = 0u;
  for (var k = 0u; k < 4u; k++) {
    let at = vec3u(id.x * 4u + k, id.y, id.z + tile.z) * 2u; var sum = 0.0;
    for (var c = 0u; c < 8u; c++) { sum += textureLoad(above, at + vec3u(c & 1u, (c >> 1u) & 1u, (c >> 2u) & 1u), 0).r; }
    word |= u32(sum / 8.0 * 255.0 + 0.5) << (8u * k);
  }
  bytes[(id.z * tile.size + id.y) * (tile.row / 4u) + id.x] = word;
}
`;

/** Flat tiling noise: where cumulus stand (r), the ripples of the high layer (g), its broad patches (a). */
const FLAT = /* wgsl */ `
${NOISE_LIB}
@group(0) @binding(0) var outF: texture_storage_2d<rgba16float, write>;
fn g(p: vec2f, n: i32, seed: i32) -> f32 { return grad3(vec3f(p, 0.37 / f32(n)), n, seed); }
fn fbm(p: vec2f, n: i32, oct: i32, seed: i32) -> f32 { var a = 0.5; var r = 0.0; var m = n; for (var i = 0; i < oct; i++) { r += a * g(p, m, seed + i * 17); m *= 2; a *= 0.5; } return r; }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(outF)); let p = (vec2f(id.xy) + 0.5) / size;
  let field = fbm(p, 7, 3, 1) * 1.25 + fbm(p, 22, 2, 90) * 0.55;
  let bend = vec2f(fbm(p, 9, 3, 300), fbm(p, 9, 3, 400));
  let q = p + bend * 0.028;
  // Ripples: rows of small cells, thicker and thinner in broad patches.
  let ripples = cell3(vec3f(q, 0.5 / 44.0), 44, 500) * 0.7 + cell3(vec3f(q, 0.5 / 101.0), 101, 540) * 0.3;
  textureStore(outF, id.xy, vec4f(field, ripples, 0.0, fbm(p, 3, 4, 900)));
}
`;

const CLOUD_LIB = /* wgsl */ `
@group(0) @binding(7) var repeatS: sampler;
@group(0) @binding(8) var shapeT: texture_3d<f32>;
@group(0) @binding(9) var detailT: texture_3d<f32>;
@group(0) @binding(10) var flatT: texture_2d<f32>;
// The tiles are laid at an angle to the streets: seen along a row, their repeats would show.
fn turned(w: vec2f) -> vec2f { return vec2f(0.809 * w.x - 0.588 * w.y, 0.588 * w.x + 0.809 * w.y); }
// A lane along the light to the camera's place, half a kilometre wide there and wider with distance: 1 in its middle.
// A low sun shines through the whole layer lengthwise and would hardly ever reach the street.
fn lane(p: vec3f) -> f32 {
  let v = p - vec3f(0.0, RG, 0.0); let along = dot(v, u.light.xyz); let off = length(v - u.light.xyz * along);
  return 1.0 - smoothstep(0.45, 2.3, off / (0.5 + 0.11 * max(along, 0.0)));
}
// Extinction per km of the cumulus at p; without \`fine\` its edges are not yet worn away, so it is never less.
fn cumulus(p: vec3f, lod: f32, fine: bool) -> f32 {
  let alt = length(p) - RG; let h = (alt - u.cumulus.x) / (u.cumulus.y - u.cumulus.x);
  if (h <= 0.0 || h >= 1.0) { return 0.0; }
  let w = turned(p.xz + u.drift.xy);
  var cover = u.cumulus.z + textureSampleLevel(flatT, repeatS, w / ${NOISE.flat.km}.0, 0.0).r * 1.35;
  if (u.ground.w > 0.0) { cover -= u.ground.w * lane(p); }
  cover = sat(cover);
  if (cover <= 0.02) { return 0.0; }
  let top = mix(0.28, 1.0, remap(cover, 0.25, 0.85));
  let profile = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(top * 0.62, top, h));
  if (profile <= 1.0 - cover) { return 0.0; }
  let e = vec3f(w.x, alt * 1.1, w.y);
  var d = remap(textureSampleLevel(shapeT, repeatS, e / ${NOISE.shape.km}, lod).r * profile, 1.0 - cover, 1.0);
  if (d <= 0.0) { return 0.0; }
  if (fine) {
    var puff = textureSampleLevel(detailT, repeatS, e / ${NOISE.detail.km}, lod).r;
    if (lod < 0.5) { puff = puff * 0.74 + textureSampleLevel(detailT, repeatS, e.zxy / 0.43, lod).r * 0.26; }
    d = remap(d, mix(1.0 - puff, puff, sat(h * 4.0)) * 0.72 * (1.0 - d * 0.5), 1.0);
  }
  return d * u.cumulus.w * (0.55 + 0.45 * h);
}
// Optical depth of the high layer straight through, at a place on it \`far\` km away.
fn highDepth(at: vec2f, far: f32) -> f32 {
  let w = turned(at); let f = textureSampleLevel(flatT, repeatS, w / 27.0, 0.0);
  // Broad patches: in the heart of one the cells close up until only thin gaps are left, toward its edge they part and vanish.
  let broad = textureSampleLevel(flatT, repeatS, w / 190.0 + 0.37, 0.0); let middle = textureSampleLevel(flatT, repeatS, w / 57.0 + 0.71, 0.0).a;
  let patchy = broad.r * 2.4 + middle * 2.1 + u.high.y * 2.2 - 0.62;
  if (patchy <= 0.0) { return 0.0; }
  let small = textureSampleLevel(flatT, repeatS, w / 8.3 + 0.19, 0.0).g;
  // Too far to tell the cells apart: their mean.
  let cells = mix(f.g * 0.76 + small * 0.24, 0.56, smoothstep(45.0, 120.0, far));
  let gaps = (1.0 - cells) * 1.55;
  return u.high.z * (smoothstep(-0.05, 0.85, patchy - gaps) * (0.45 + 0.55 * sat(patchy)) + 0.12 * smoothstep(0.0, 0.9, patchy));
}
// A low sun's light has grazed a hundred km and more of other cumulus on its way in: the share of it that found a gap.
// So the low clouds go grey soon after sunset, while the high layer, lit over their heads, burns on.
fn gap(p: vec3f, s: vec3f) -> f32 {
  let r = length(p); let at = dot(p, s); let top = RG + u.cumulus.y; let low = sqrt(max(0.0, r * r - at * at));
  if (u.cumulus.z <= 0.0 || low >= top) { return 1.0; }
  let half = sqrt(top * top - low * low);
  return exp(-0.013 * sat(u.cumulus.z) * (half - clamp(at, -half, half)));
}
fn hg(mu: f32, g: f32) -> f32 { return (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * mu, 1.5)); }
`;

/** Where a direction lies in the panorama, and back: across the compass, and up to the zenith, finer toward the horizon. */
export const PANORAMA_POWER = 1.4;
const PANORAMA = /* wgsl */ `
fn panoramaUv(d: vec3f) -> vec2f { return vec2f(atan2(d.z, d.x) / (2.0 * PI) + 0.5, pow(sat(asin(clamp(d.y, 0.0, 1.0)) / (PI * 0.5)), 1.0 / ${PANORAMA_POWER})); }
fn panoramaDir(uv: vec2f) -> vec3f { let az = uv.x * 2.0 * PI - PI; let el = pow(uv.y, ${PANORAMA_POWER}) * PI * 0.5; return vec3f(cos(el) * cos(az), sin(el), cos(el) * sin(az)); }
`;

const CLOUDS = /* wgsl */ `
@group(0) @binding(11) var outP: texture_storage_2d<rgba16float, write>;
@group(0) @binding(12) var lastP: texture_2d<f32>;
@group(0) @binding(13) var<uniform> job: Job;
@group(0) @binding(14) var<storage, read> clear: array<vec4f>;
@group(0) @binding(15) var panoramaS: sampler;
${PANORAMA}
@compute @workgroup_size(8, 8) fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) lid: vec3u) {
  // The groups of a panorama are done in scattered order, so every frame's share holds as much cloud as the next.
  let k = ((job.first + wg.x) * job.stride) % job.total; let px = vec2u(k % job.across, k / job.across) * 8u + lid.xy;
  let d = panoramaDir((vec2f(px) + 0.5) / u.size.xy);
  let x = vec3f(0.0, RG + u.size.z, 0.0); let s = u.light.xyz; let mu = dot(d, s);
  // Interleaved gradient noise, moved on by the golden ratio for every panorama.
  let j = fract(52.9829189 * fract(dot(vec2f(px), vec2f(0.06711056, 0.00583715))) + u.size.w);
  let elevation = max(d.y, 0.003);
  let dd = normalize(vec3f(d.x, elevation, d.z));

  let around = clear[0].rgb; let overhead = clear[1].rgb;

  // Phase: five orders of scattering, each weaker, less forward and less dimmed by the cloud than the one before.
  var phase: array<f32, 5>; var dim: array<f32, 5>;
  { var ea = 1.0; var eb = 1.0; var ec = 1.0; for (var o = 0; o < 5; o++) { phase[o] = ea * mix(hg(mu, 0.82 * ec), hg(mu, -0.22 * ec), 0.32); dim[o] = eb; ea *= 0.62; eb *= 0.4; ec *= 0.6; } }

  var through = 1.0; var glow = vec3f(0.0); var weight = 0.0; var depth = 0.0;
  let near = sphere(x, dd, RG + u.cumulus.x).y; let far = min(sphere(x, dd, RG + u.cumulus.y).y, near + 30.0);
  if (u.cumulus.z > -0.5) {
    let mid = x + dd * near + vec3f(0.0, 0.6, 0.0);
    // Under a closed deck a low sun has no gap to come in by (the march toward the light is too short to find that out).
    let closed = smoothstep(0.8, 1.1, u.cumulus.z); let shut = closed * (1.0 - smoothstep(0.1, 0.35, s.y));
    let arrives = u.above.rgb * u.light.w * sunAt(mid, s) * gap(mid, s); let sunlit = arrives * (1.0 - shut);
    // What falls on top of the deck comes out below without a direction: grey under a white sky, blue-grey at dusk.
    let deck = 0.36 * (overhead + arrives * max(s.y, 0.0) / PI);
    let bounce = u.ground.rgb / PI * u.above.rgb * u.light.w * sunAt(x, s) * max(s.y, 0.0);
    let long = far - near; let step1 = clamp(long / 72.0, 0.045, 0.16); let step0 = step1 * 3.0;
    let lod = clamp(log2(max(near, 2.0) / 9.0), 0.0, 2.0);
    var t = near + step0 * j; var inside = false; var clear = 0;
    for (var i = 0; i < 110; i++) {
      if (t >= far || through < 0.012) { break; }
      let p = x + dd * t;
      if (!inside) {
        if (cumulus(p, lod, false) > 0.0) { inside = true; clear = 0; t = max(t - step0 + step1, near + step1 * j); continue; }
        t += step0; continue;
      }
      let de = cumulus(p, lod, true);
      if (de <= 0.0) { clear++; if (clear > 4) { inside = false; } t += step1; continue; }
      clear = 0;
      var od = 0.0; var a = 0.0; var st = 0.035;
      for (var n = 0; n < 6; n++) { od += cumulus(p + s * (a + st * 0.5), lod + f32(n) * 0.35, n < 3) * st; a += st; st *= 1.95; }
      var src = 0.0; for (var o = 0; o < 5; o++) { src += phase[o] * exp(-od * dim[o]); }
      let h = sat((length(p) - RG - u.cumulus.x) / (u.cumulus.y - u.cumulus.x));
      let above1 = cumulus(p + vec3f(0.0, 0.22, 0.0), lod + 0.7, false);
      // A side sees half the sky and a base the light that came through; without it a cloud after sunset is lit by nothing but red.
      let sky = mix(mix(around * (0.2 + 0.18 * h), overhead * 0.85, exp(-above1 * 0.34)), deck * mix(1.35, 0.7, sat(de / u.cumulus.w * 1.4)), closed);
      // Five orders leave out about as much light as they hold: a thick white cloud sends back most of what falls on it.
      let light = sunlit * src * 1.8 + sky + bounce * exp(-h * 3.0) * 0.55;
      let kept = exp(-de * step1); let part = through * (1.0 - kept);
      glow += part * light; depth += part * t; weight += part; through *= kept; t += step1;
    }
    if (through < 0.012) { through = 0.0; }
    // Farther than the eye can make a cloud out, the layer dissolves into the air.
    let gone = smoothstep(60.0, 130.0, near); through = mix(through, 1.0, gone); glow *= 1.0 - gone; weight *= 1.0 - gone;
  }

  // The high layer: thin enough to be a sheet. Its own relief comes from comparing its depth a step toward the sun.
  let tHigh = sphere(x, dd, RG + u.high.x).y; var highThrough = 1.0; var highGlow = vec3f(0.0);
  if (u.high.y > 0.0 && through > 0.0) {
    let p = x + dd * tHigh; let w = p.xz + u.drift.zw; let straight = highDepth(w, tHigh);
    if (straight > 0.0) {
      let n = normalize(p); let slant = max(abs(dot(dd, n)), 0.12); let od = straight / slant;
      highThrough = exp(-od);
      let toward = normalize(s.xz + vec2f(1e-5, 0.0)) * mix(0.3, 0.1, sat(s.y * 3.0));
      let shade = exp(-max(highDepth(w + toward, tHigh) * 0.7 + highDepth(w + toward * 2.3, tHigh) * 0.5 - straight * 0.45, 0.0) * mix(2.6, 0.7, sat(s.y * 2.5)));
      let lit = u.above.rgb * u.light.w * sunAt(p, s) * gap(p, s) * (hg(mu, 0.82) * 0.45 + hg(mu, 0.3) * 0.35 + 0.032) * shade;
      highGlow = (lit + around * 0.5) * (1.0 - highThrough);
      let gone = smoothstep(120.0, 260.0, tHigh); highThrough = mix(highThrough, 1.0, gone); highGlow *= 1.0 - gone;
    }
  }

  // The air in front of both layers.
  var start: Path; start.light = vec3f(0.0); start.through = vec3f(1.0); var rgb = vec3f(0.0);
  let all = through * highThrough;
  if (all < 0.999) {
    let mean = select(near, depth / max(weight, 1e-4), weight > 0.0);
    let front = airAlong(x, dd, u.sun.xyz, 0.0, mean, 7, start);
    rgb = front.light * u.above.rgb * (1.0 - through) + glow * front.through;
    if (highThrough < 0.999) {
      let behind = airAlong(x, dd, u.sun.xyz, mean, max(tHigh, mean), 5, front);
      rgb += through * (behind.light * u.above.rgb * (1.0 - highThrough) + highGlow * behind.through);
    }
  }
  var out = vec4f(rgb, all);
  // Part of the last panorama is kept, looked up where this piece of cloud stood then.
  if (u.high.w > 0.0) {
    let reach = near + 0.3 * (u.cumulus.y - u.cumulus.x); let was = normalize(dd * reach - vec3f(u.shift.x, 0.0, u.shift.y));
    let last = textureSampleLevel(lastP, panoramaS, panoramaUv(was), 0.0);
    out = mix(out, vec4f(last.rgb * u.sun.w, last.a), u.high.w);
  }
  textureStore(outP, px, out);
}
`;

const SHADOW_MAP = /* wgsl */ `
@group(0) @binding(11) var outS: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  // How much of the light gets through the clouds to each spot of the campus. The drift holds the camera's own place, so take it off.
  let size = vec2f(textureDimensions(outS)); let g = ((vec2f(id.xy) + 0.5) / size - 0.5) * ${SHADOW.km}.0;
  let x = vec3f(g.x - u.shift.z, RG, g.y - u.shift.w); let s = normalize(vec3f(u.light.x, max(u.light.y, 0.03), u.light.z));
  let near = sphere(x, s, RG + u.cumulus.x).y; let far = min(sphere(x, s, RG + u.cumulus.y).y, near + 24.0);
  let n = 20; let dt = (far - near) / f32(n); var od = 0.0;
  if (u.cumulus.z > -0.5) { for (var i = 0; i < n; i++) { od += cumulus(x + s * (near + dt * (f32(i) + 0.5)), 1.0, false) * dt; } }
  let p = x + s * sphere(x, s, RG + u.high.x).y;
  let veil = select(0.0, highDepth(p.xz + u.drift.zw, 10.0), u.high.y > 0.0);
  // Even a thick cloud passes some light on, scattered downward.
  textureStore(outS, id.xy, vec4f(exp(-od * 0.75) * 0.93 + 0.07 * exp(-od * 0.05), exp(-veil * 0.6), 0.0, 1.0));
}
`;

/** The cloud shadow as it lies now: the two finished maps, each carried along by the wind since it was made. */
const BLEND = /* wgsl */ `
struct Now { a: vec4f, b: vec4f };  // how far the clouds have moved since each map was made, km (x, z); a.z: how far along the fade is
@group(0) @binding(0) var<uniform> now: Now;
@group(0) @binding(1) var clampS: sampler;
@group(0) @binding(2) var first: texture_2d<f32>;
@group(0) @binding(3) var second: texture_2d<f32>;
@group(0) @binding(4) var outB: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let uv = (vec2f(id.xy) + 0.5) / vec2f(textureDimensions(outB));
  let a = textureSampleLevel(first, clampS, uv - now.a.xy / ${SHADOW.km}.0, 0.0); let b = textureSampleLevel(second, clampS, uv - now.b.xy / ${SHADOW.km}.0, 0.0);
  textureStore(outB, id.xy, mix(a, b, now.a.z));
}
`;

/** Mean light of the sky in each sector and band, as the eye sees it: the clear sky behind, the clouds in front. */
const METER_SKY = /* wgsl */ `
@group(0) @binding(2) var pano: texture_2d<f32>;
@group(0) @binding(3) var view: texture_2d<f32>;
@group(0) @binding(4) var shade: texture_2d<f32>;
@group(0) @binding(5) var<storage, read_write> cells: array<vec4f>;
@group(0) @binding(6) var<uniform> job: Job;
@compute @workgroup_size(4, 4) fn main(@builtin(workgroup_id) wg: vec3u) { cells[wg.y * ${METER.sectors}u + wg.x] = one(wg.xy); }
fn viewUv(d: vec3f) -> vec2f {
  let c = dot(normalize(d.xz), normalize(u.sun.xz + vec2f(1e-5, 0.0))); let size = vec2f(textureDimensions(view));
  return (vec2f(sqrt(sat(0.5 - 0.5 * c)), sqrt(asin(clamp(d.y, 0.0, 1.0)) / (PI * 0.5))) * (size - 1.0) + 0.5) / size;
}
fn one(cell: vec2u) -> vec4f {
  if (cell.y == ${METER.bands}u) { return textureSampleLevel(shade, clampS, vec2f(0.5) + u.shift.zw / ${SHADOW.km}.0, 0.0); }
  var sum = vec4f(0.0); let n = 14;
  for (var a = 0; a < n; a++) { for (var b = 0; b < n; b++) {
    let f = (vec2f(cell) + (vec2f(f32(a), f32(b)) + 0.5) / f32(n)) / vec2f(${METER.sectors}.0, ${METER.bands}.0);
    // Bands of equal height in the sine of the elevation hold equal shares of the sky; squared, the lowest are the thinnest.
    let y = f.y * f.y; let az = f.x * 2.0 * PI - PI; let c = sqrt(1.0 - y * y); let d = vec3f(c * cos(az), y, c * sin(az));
    let p = textureSampleLevel(pano, clampS, panoramaUv(d), 0.0); let v = textureSampleLevel(view, clampS, viewUv(d), 0.0).rgb;
    sum += vec4f(min(v * p.a + p.rgb * job.grown, vec3f(30.0)), p.a);
  } }
  return sum / f32(n * n);
}
${PANORAMA}
`;

/** The clear sky's light on the clouds: 0 the mean over the whole upper half, what their sides see; 1 weighted as it falls on a level top, bluer at dusk, when the red lies low. */
const CLEAR = /* wgsl */ `
@group(0) @binding(2) var view: texture_2d<f32>;
@group(0) @binding(3) var<storage, read_write> clear: array<vec4f>;
@compute @workgroup_size(1) fn main() {
  var sum = vec3f(0.0); var level = vec3f(0.0); let n = 24;
  for (var a = 0; a < n; a++) { for (var b = 0; b < n; b++) {
    let y = (f32(b) + 0.5) / f32(n); let az = (f32(a) + 0.5) / f32(n) * PI; let size = vec2f(textureDimensions(view));
    let uv = vec2f(sqrt(sat(0.5 - 0.5 * cos(az))), sqrt(asin(y) / (PI * 0.5)));
    let v = min(textureSampleLevel(view, clampS, (uv * (size - 1.0) + 0.5) / size, 0.0).rgb, vec3f(20.0)); sum += v; level += v * y * 2.0;
  } }
  clear[0] = vec4f(sum / f32(n * n), 1.0); clear[1] = vec4f(level / f32(n * n), 1.0);
}
`;

export const SHADERS = {
  transmittance: COMMON + TRANSMITTANCE,
  multi: COMMON + SUN_AT + MULTI,
  view: COMMON + SUN_AT + AIR_ALONG + VIEW,
  shape: SHAPE,
  detail: DETAIL,
  halve: HALVE,
  flat: FLAT,
  clouds: COMMON + SUN_AT + AIR_ALONG + CLOUD_LIB + CLOUDS,
  shadow: COMMON + CLOUD_LIB + SHADOW_MAP,
  clear: COMMON + CLEAR,
  blend: BLEND,
  meter: COMMON + METER_SKY,
} as const;
