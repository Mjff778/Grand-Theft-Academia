import type { FacadeStyle } from './appearance/palette.ts';

/**
 * Wall surfaces drawn at true scale by the building shader (spec 5.15.1): brick courses, stone blocks, siding strips and
 * so on, as functions of the wall's world position. Pure TypeScript: the reference the tests check; building-node-material.ts
 * mirrors every function here in TSL.
 */
export type WallSurface = 'none' | 'brick' | 'painted-brick' | 'stone' | 'rough-stone' | 'stucco' | 'siding' | 'shingle' | 'fishscale' | 'panel' | 'metal';

/** The order is the shader's surface number ('none' = 0), as the FacadeGridTable stores it. */
export const WALL_SURFACES: readonly WallSurface[] = ['none', 'brick', 'painted-brick', 'stone', 'rough-stone', 'stucco', 'siding', 'shingle', 'fishscale', 'panel', 'metal'];

/** The surface a style's own window grid carries: the brick and stone layers no longer paint their joints, the shader does. */
export const STYLE_SURFACE: Record<FacadeStyle, WallSurface> = {
  blank: 'none', plain: 'none', brick: 'brick', stone: 'stone', concrete: 'none', glass: 'none',
};

/** What every pattern has: the size its fade counts from, and its means (see surfaceShade). */
interface Means {
  /** The pattern's smallest size (m): it fades to its mean from 2 px down to 1 px on screen. */
  smallest: number;
  /** Mean of the shape factor over a large area (each cell's tone averages 1): the shade is divided by it, so it averages 1. */
  mean: number;
  /** The same over the faces only (joints left out): the divisor when the joints take a mortar colour instead. */
  faceMean: number;
  /** Share of the area in joints. */
  jointShare: number;
}

/**
 * Running bond masonry: courses `course` m tall (joint included), units `length` m long, each course shifted half a
 * unit; a `joint` m joint at the bottom and the start of each unit, × jointShade; each unit's brightness ±tone, plus
 * value noise ±noise at noiseScale m.
 */
function masonry(course: number, length: number, joint: number, tone: number, jointShade: number, noise = 0, noiseScale = 1) {
  const face = ((course - joint) * (length - joint)) / (course * length);
  const means: Means = {
    smallest: noise > 0 ? Math.min(course, noiseScale) : course,
    mean: face + (1 - face) * jointShade, faceMean: 1, jointShare: 1 - face,
  };
  return { course, length, joint, tone, jointShade, noise, noiseScale, ...means };
}

/** Shingles: rows `course` m tall of tiles `length` m wide, each row shifted half a tile. */
const SHINGLE = { course: 0.14, length: 0.18, gap: 0.008, gapShade: 0.75, shadow: 0.015, shadowShade: 0.80, tone: 0.05 };
const shingleMean = (1 - SHINGLE.gap / SHINGLE.length) * ((SHINGLE.shadow / SHINGLE.course) * SHINGLE.shadowShade + (1 - SHINGLE.shadow / SHINGLE.course))
  + (SHINGLE.gap / SHINGLE.length) * SHINGLE.gapShade;
const FISH_RADIUS = 0.09;
/** Fishscale: the shadowed rim is a half annulus `shadow` wide inside each tile's half circle; the gaps run only above it. */
const fishMean = 1
  - ((1 - SHINGLE.shadowShade) * (Math.PI / 2) * (FISH_RADIUS ** 2 - (FISH_RADIUS - SHINGLE.shadow) ** 2)
    + (1 - SHINGLE.gapShade) * SHINGLE.gap * (SHINGLE.course - FISH_RADIUS)) / (SHINGLE.course * SHINGLE.length);
const SIDING = { course: 0.15, shadow: 0.02, shadowShade: 0.70, top: 0.95 };
const sidingMean = (SIDING.shadow * SIDING.shadowShade + (SIDING.course - SIDING.shadow) * (1 + SIDING.top) / 2) / SIDING.course;
const PANEL = { length: 1.2, course: 3.0, joint: 0.015, jointShade: 0.70 };
const panelFace = ((PANEL.course - PANEL.joint) * (PANEL.length - PANEL.joint)) / (PANEL.course * PANEL.length);
const METAL = { pitch: 0.3, rib: 0.04, ribShade: 1.12, groove: 0.03, grooveShade: 0.85 };
const metalMean = (METAL.rib * METAL.ribShade + 2 * METAL.groove * METAL.grooveShade + (METAL.pitch - METAL.rib - 2 * METAL.groove)) / METAL.pitch;
const flat = (smallest: number, mean: number): Means => ({ smallest, mean, faceMean: mean, jointShare: 0 });

/** The sizes and factors of every pattern (spec 5.15.1's table), with the means surfaceShade divides by. */
export const SURFACE_PATTERNS = {
  none: flat(1, 1),
  brick: masonry(0.075, 0.225, 0.01, 0.06, 0.78),
  'painted-brick': masonry(0.075, 0.225, 0.01, 0.015, 0.88),
  stone: masonry(0.30, 0.60, 0.012, 0.04, 0.80),
  'rough-stone': masonry(0.35, 0.50, 0.02, 0.10, 0.70, 0.05, 0.1),
  /** Value noise at two scales, each ±amp. */
  stucco: { scales: [0.05, 0.2] as const, amp: 0.04, ...flat(0.05, 1) },
  /** Strips `course` m tall: the bottom `shadow` m × shadowShade, the face shading from 1 at its bottom to `top` at its top. */
  siding: { ...SIDING, ...flat(SIDING.course, sidingMean) },
  /** A `gap` m gap between tiles × gapShade, the bottom `shadow` m of each row × shadowShade; each tile ±tone. */
  shingle: { ...SHINGLE, ...flat(SHINGLE.course, shingleMean) },
  /** Shingles whose bottom edge is a half circle `radius` m across, the shadowed rim following the arc. */
  fishscale: { ...SHINGLE, radius: FISH_RADIUS, ...flat(SHINGLE.course, fishMean) },
  /** Stack bond panels `length` × `course` m with `joint` m joints × jointShade. */
  panel: { ...PANEL, smallest: PANEL.length, mean: panelFace + (1 - panelFace) * PANEL.jointShade, faceMean: 1, jointShare: 1 - panelFace },
  /** A rib every `pitch` m, `rib` m wide × ribShade, with a `groove` m groove × grooveShade on each side. */
  metal: { ...METAL, ...flat(METAL.pitch, metalMean) },
} as const;
SURFACE_PATTERNS satisfies Record<WallSurface, Means>;

const fract = (x: number): number => x - Math.floor(x);

/** A cell's random value in [0, 1) from its integer coordinates. */
export function surfaceHash(ix: number, iy: number): number {
  return fract(Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453);
}

/** Smooth value noise in [0, 1], one random value per unit cell. */
export function valueNoise(px: number, py: number): number {
  const ix = Math.floor(px), iy = Math.floor(py);
  const fx = px - ix, fy = py - iy;
  const wx = fx * fx * (3 - 2 * fx), wy = fy * fy * (3 - 2 * fy);
  const a = surfaceHash(ix, iy), b = surfaceHash(ix + 1, iy), c = surfaceHash(ix, iy + 1), d = surfaceHash(ix + 1, iy + 1);
  const mix = (p: number, q: number, t: number) => p + (q - p) * t;
  return mix(mix(a, b, wx), mix(c, d, wx), wy);
}

/**
 * The cell of a bond of `length` × `course` units at (s, y), each course shifted `shift` × length from the one below:
 * [column, row, m into the unit along, m above the course's bottom].
 */
export function bondCell(s: number, y: number, length: number, course: number, shift: number): [number, number, number, number] {
  const row = Math.floor(y / course);
  const u = s + row * shift * length;
  const col = Math.floor(u / length);
  return [col, row, u - col * length, y - row * course];
}

/**
 * The integral from 0 to t of a stripe pattern: stripes `width` m wide starting every `period` m (at 0, period, ...).
 * stripeCover box-filters the stripes with it.
 */
export function stripeIntegral(t: number, width: number, period: number): number {
  const k = Math.floor(t / period);
  return k * width + Math.min(t - k * period, width);
}

/**
 * Share of the pixel around x (`pixel` m wide) that stripes `width` m wide every `period` m cover: 1 or 0 while the
 * pixel is small, the stripe's coverage spread over the pixel when it is thinner than one, so a thin line blends
 * instead of being on in one pixel and off in the next. Its mean over a period stays width / period.
 */
export function stripeCover(x: number, width: number, period: number, pixel: number): number {
  const h = Math.max(pixel, 1e-6) * 0.5;
  return (stripeIntegral(x + h, width, period) - stripeIntegral(x - h, width, period)) / (2 * h);
}

/** Share of the pixel around d (`pixel` m wide) inside the band [lo, hi]: a single band, box-filtered like stripeCover. */
export function bandCover(d: number, lo: number, hi: number, pixel: number): number {
  const h = Math.max(pixel, 1e-6) * 0.5;
  const clampTo = (v: number) => Math.min(Math.max(v, lo), hi);
  return (clampTo(d + h) - clampTo(d - h)) / (2 * h);
}

/**
 * Share of the pixel (`pixel` m square) around bond cell `c` (bondCell) that the units' vertical joints, `width` m wide
 * at the start of each unit, cover: each course's own stripes, weighted by how much of the pixel lies in that course
 * (the course below and above are shifted ∓/± shift × length), so the coverage does not jump where courses meet.
 */
export function headCover(c: readonly [number, number, number, number], width: number, length: number, course: number, shift: number, pixel: number): number {
  const h = Math.max(pixel, 1e-6) * 0.5;
  const below = Math.min(Math.max((h - c[3]) / (2 * h), 0), 1);
  const above = Math.min(Math.max((c[3] + h - course) / (2 * h), 0), 1);
  const own = stripeCover(c[2], width, length, pixel);
  const down = stripeCover(c[2] - shift * length, width, length, pixel);
  const up = stripeCover(c[2] + shift * length, width, length, pixel);
  return own * (1 - below - above) + down * below + up * above;
}

/**
 * [face, jointShade, joint]: a pattern at one point, before it is divided by its mean. `face` is the shade of what is
 * not joint (cell tone and the thin shading lines: siding shadows, shingle gaps, metal ribs, each blended by its pixel
 * coverage); `joint` is the share of the pixel in mortar joints (brick, stone, panels), whose shade is `jointShade`.
 */
type Raw = [face: number, jointShade: number, joint: number];

function masonryRaw(s: number, y: number, pixel: number, p: ReturnType<typeof masonry>): Raw {
  const c = bondCell(s, y, p.length, p.course, 0.5);
  const joint = 1 - (1 - stripeCover(c[3], p.joint, p.course, pixel)) * (1 - headCover(c, p.joint, p.length, p.course, 0.5, pixel));
  let tone = 1 + p.tone * (2 * surfaceHash(c[0], c[1]) - 1);
  if (p.noise > 0) tone += p.noise * (2 * valueNoise(s / p.noiseScale, y / p.noiseScale) - 1);
  return [tone, p.jointShade, joint];
}

/** The raw pattern of `surface` at (s, y): s m along the wall, y m up (world), seen at `pixel` m per pixel. */
export function surfaceRaw(surface: WallSurface, s: number, y: number, pixel: number): Raw {
  if (surface === 'brick' || surface === 'painted-brick' || surface === 'stone' || surface === 'rough-stone') return masonryRaw(s, y, pixel, SURFACE_PATTERNS[surface]);
  if (surface === 'stucco') {
    const p = SURFACE_PATTERNS.stucco;
    const fine = valueNoise(s / p.scales[0], y / p.scales[0]), coarse = valueNoise(s / p.scales[1] + 17, y / p.scales[1] + 17);
    return [1 + p.amp * (2 * fine - 1) + p.amp * (2 * coarse - 1), 1, 0];
  }
  if (surface === 'siding') {
    const p = SURFACE_PATTERNS.siding;
    const fy = y - Math.floor(y / p.course) * p.course;
    const shadow = stripeCover(fy, p.shadow, p.course, pixel);
    const strip = 1 + (p.top - 1) * Math.min(Math.max((fy - p.shadow) / (p.course - p.shadow), 0), 1);
    return [strip + (p.shadowShade - strip) * shadow, 1, 0];
  }
  if (surface === 'shingle') {
    const p = SURFACE_PATTERNS.shingle;
    const c = bondCell(s, y, p.length, p.course, 0.5);
    const gap = headCover(c, p.gap, p.length, p.course, 0.5, pixel);
    const tone = 1 + p.tone * (2 * surfaceHash(c[0], c[1]) - 1);
    const tile = tone * (1 + (p.shadowShade - 1) * stripeCover(c[3], p.shadow, p.course, pixel));
    return [tile + (p.gapShade - tile) * gap, 1, 0];
  }
  if (surface === 'fishscale') {
    const p = SURFACE_PATTERNS.fishscale;
    let c = bondCell(s, y, p.length, p.course, 0.5);
    const h = Math.max(pixel, 1e-6) * 0.5;
    const w = p.length, r = p.radius;
    // Share of the pixel below the half circles' tops (the rims are only on the lower half of each tile).
    const low = Math.min(Math.max((r - c[3] + h) / (2 * h), 0), 1);
    // The shadowed rims inside the half circles, blended by coverage: this row's three nearest tiles, and the two tiles
    // of the row above whose half circles reach down to this row's top.
    const rim = low * (bandCover(Math.hypot(c[2] + w / 2, c[3] - r), r - p.shadow, r, pixel)
      + bandCover(Math.hypot(c[2] - w / 2, c[3] - r), r - p.shadow, r, pixel)
      + bandCover(Math.hypot(c[2] - 1.5 * w, c[3] - r), r - p.shadow, r, pixel))
      + bandCover(Math.hypot(c[2], c[3] - p.course - r), r - p.shadow, r, pixel)
      + bandCover(Math.hypot(c[2] - w, c[3] - p.course - r), r - p.shadow, r, pixel);
    // Below the half circle, the tile of the row below shows (its top, which this row overlaps).
    if (c[3] < r && Math.hypot(c[2] - w / 2, c[3] - r) > r) {
      const row = c[1] - 1;
      const u = s + row * 0.5 * w;
      const col = Math.floor(u / w);
      c = [col, row, u - col * w, c[3] + p.course];
    }
    const tone = 1 + p.tone * (2 * surfaceHash(c[0], c[1]) - 1);
    // The gaps between tiles run from the half circles' tops up: the share of the pixel above that, × their coverage.
    const gap = Math.min(Math.max((c[3] - r + h) / (2 * h), 0), 1) * stripeCover(c[2], p.gap, w, pixel);
    const tile = tone * (1 + (p.shadowShade - 1) * rim);
    return [tile + (p.gapShade - tile) * gap, 1, 0];
  }
  if (surface === 'panel') {
    const p = SURFACE_PATTERNS.panel;
    const c = bondCell(s, y, p.length, p.course, 0);
    const joint = 1 - (1 - stripeCover(c[3], p.joint, p.course, pixel)) * (1 - headCover(c, p.joint, p.length, p.course, 0, pixel));
    return [1, p.jointShade, joint];
  }
  if (surface === 'metal') {
    const p = SURFACE_PATTERNS.metal;
    const fx = s - Math.floor(s / p.pitch) * p.pitch;
    const rib = stripeCover(fx, p.rib, p.pitch, pixel);
    const groove = stripeCover(fx - p.rib, p.groove, p.pitch, pixel) + stripeCover(fx + p.groove, p.groove, p.pitch, pixel);
    return [1 + (p.ribShade - 1) * rib + (p.grooveShade - 1) * groove, 1, 0];
  }
  return [1, 1, 0];
}

/**
 * How much of the pattern shows at `pixel` m per pixel: 1 while its smallest size is at least 2 px on screen, falling to
 * 0 (only its mean) at 1 px.
 */
export function surfaceFade(surface: WallSurface, pixel: number): number {
  return Math.min(1, Math.max(0, SURFACE_PATTERNS[surface].smallest / Math.max(pixel, 1e-6) - 1));
}

/**
 * The pattern of `surface` at (s, y), seen at `pixel` m per pixel. s is metres along the wall, dot(world xz, tangent)
 * with tangent (−normal.z, normal.x); y the world y.
 * `joint` is the share of the pixel in mortar joints (brick, stone, panels; 0 elsewhere), blended by coverage.
 * Without `mortar`, `shade` multiplies the wall colour (joints included, darker) and averages 1 over a large area.
 * With `mortar` (the joints take a mortar colour), the pixel is mix(wall × shade, mortar, joint): `shade` is then the
 * faces' alone, which average 1.
 * A pattern smaller than a pixel is its mean: shade 1, joint its joints' share of the area (so with a mortar colour, the
 * wall and mortar mixed in proportion).
 */
export function surfaceShade(surface: WallSurface, s: number, y: number, pixel: number, mortar = false): { shade: number; joint: number } {
  const fade = surfaceFade(surface, pixel);
  const p = SURFACE_PATTERNS[surface];
  if (surface === 'none' || fade <= 0) return { shade: 1, joint: p.jointShare };
  const raw = surfaceRaw(surface, s, y, pixel);
  const joint = p.jointShare + (raw[2] - p.jointShare) * fade;
  // mix(wall × shade, mortar, joint) = mix(the mean colour, the pattern, fade), the mean colour being mix(wall, mortar, jointShare).
  if (mortar) return { shade: ((1 - fade) * (1 - p.jointShare) + (fade * (1 - raw[2]) * raw[0]) / p.faceMean) / Math.max(1 - joint, 1e-6), joint };
  return { shade: 1 + (((1 - raw[2]) * raw[0] + raw[2] * raw[1]) / p.mean - 1) * fade, joint };
}
