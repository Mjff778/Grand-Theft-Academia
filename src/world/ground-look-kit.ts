/**
 * Shader pieces the ground looks share (design doc 5.19): the noise as laid-out functions, so each body is written
 * into a shader once however many looks call it; noise that fades to its mean below a pixel; box-filtered joints
 * for slabs and pavers; and the palette the living ground takes its colours from.
 *
 * Nothing here takes a derivative or samples a texture: the ground material does both before its branch on the
 * look (WGSL wants them in uniform control flow), and hands the looks `footprint` and `pixel` instead.
 */
import { Color } from 'three';
import { Fn, If, abs, clamp, float, floor, fract, mat2, max, min, mix, smoothstep, step, vec2, vec3, vec4 } from 'three/tsl';
import { hash12, vnoise, type N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import type { GroundLookInput, GroundLookSlots } from './ground-looks.ts';

/** A colour as written in sRGB hex, as the linear base colour the shader works in. */
export type Rgb = readonly [number, number, number];
export function linear(hex: string): Rgb {
  const c = new Color(hex);
  return [c.r, c.g, c.b];
}

/** `c` × k, per channel. */
export const scaled = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k];

/** A colour as a shader constant. */
export const vec3Of = (c: Rgb): N => vec3(c[0], c[1], c[2]);

/** From `a` (t = 0) to `b` (t = 1), per channel. */
export const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * The colours of the living ground, base colours under neutral daylight. One object so a season can drive it later.
 */
export const GROUND_PALETTE = {
  /** Mown lawn, a park's rougher lawn (the same green: the map draws a line between them, the ground does not), sports turf. */
  grass: linear('#667c42'),
  garden: linear('#667c42'),
  pitch: linear('#5d7c42'),
  /** The paler green of lit blade tips, which a lawn shows at a grazing angle; clover's deeper one. */
  tip: linear('#92995c'),
  clover: linear('#4f6b36'),
  /** Lawn gone straw-coloured in dry spells and on poor soil. */
  dry: linear('#8c8a55'),
  /** Lawn trodden thin: soil showing through. */
  worn: linear('#7f7650'),
  /** Woodland floor and its litter of leaves; moss in its damp patches. */
  soil: linear('#4b3d2e'),
  litter: linear('#7a5a36'),
  moss: linear('#4e5a30'),
  /** Bark mulch in planting beds, and the paler chips in it. */
  mulch: linear('#3d2b1f'),
  chips: linear('#6a4c33'),
} as const satisfies Record<string, Rgb>;

/** Hash of a 2D point to [0, 1). */
export const hash = Fn(([p]: N[]) => hash12(p), { p: 'vec2', return: 'float' });

/** Value noise in [0, 1] (noise-nodes.ts vnoise). */
export const noise = Fn(([p]: N[]) => vnoise(p), { p: 'vec2', return: 'float' });

const turn = (): N => mat2(1.6, 1.2, -1.2, 1.6);

/** noise-nodes.ts fbm, computed the same way, each octave a call of `noise`. */
function octaves(p: N, count: number): N {
  const q: N = vec2(p).toVar();
  const sum: N = float(0).toVar();
  let amp = 0.5, norm = 0;
  for (let k = 0; k < count; k++) {
    sum.addAssign(noise(q).mul(amp));
    norm += amp;
    amp *= 0.5;
    if (k < count - 1) q.assign(turn().mul(q).add(17.3));
  }
  return sum.div(norm);
}

/** Fractal noise of three and four octaves, about [0, 1] (noise-nodes.ts fbm). */
export const fbm3 = Fn(([p]: N[]) => octaves(p, 3), { p: 'vec2', return: 'float' });
export const fbm4 = Fn(([p]: N[]) => octaves(p, 4), { p: 'vec2', return: 'float' });

/** fbm3 with its two finer octaves at their mean: what fbm3 tends to once they are below a pixel. One noise. */
export const fbm3Coarse = (p: N): N => noise(p).mul(0.5).add(0.1875).div(0.875);

/** How much of a layer of this many waves per metre is left at this footprint: 1 up close, 0 once a wave is under a pixel or two. */
export const seen = (scale: number | N, footprint: N): N => smoothstep(1.0, 0.4, footprint.mul(scale));

/** Noise at `scale` waves per metre, fading to its mean 0.5 as it shrinks below a pixel (as the road's grit does); once it has, no noise is computed. */
export const grain = Fn(([p, scale, footprint]: N[]) => {
  const left = seen(scale, footprint).toVar();
  const value = float(0.5).toVar();
  If(left.greaterThan(0), () => {
    value.assign(mix(float(0.5), noise(p.mul(scale)), left));
  });
  return value;
}, { p: 'vec2', scale: 'float', footprint: 'float', return: 'float' });

/**
 * The puddles on ground on the terrain, 0 … 1, where water stands `under` (0…1 of the lie's range) above the surface.
 * They are there while the ground is soaked and gone once it is half dry: thinner water would leave them half rough,
 * and a half rough patch catches the sun over a wide angle and shows as a pale stain.
 */
export const puddle = (under: N): N => smoothstep(0.0, 0.03, under).mul(smoothstep(0.5, 0.9, LOOK.wet));

/** 1 + amp·(x − 0.5)·2: a factor about 1 that swings by ±amp as x runs over 0…1. */
export const swing = (x: N, amp: N): N => x.sub(0.5).mul(amp).mul(2).add(1);

/**
 * The longer side of a pixel along the street grid's axes, metres. Seen at a grazing angle a pixel is short across
 * the view and long along it, and its footprint (the mean of the two) stays small: a pattern that would shimmer
 * along the view fades by this instead.
 */
export const reach = (pixel: N): N => max(pixel.x, pixel.y);

/**
 * The far drawing most looks come to: `colour` × one mottle noise (`mottle` over 0…1, swinging the colour by ±amp),
 * darker and smoother when wet; no relief, no puddles.
 */
export function farMottle(i: GroundLookInput, s: GroundLookSlots, colour: N, mottle: N, amp: N): void {
  s.albedo.assign(colour.mul(swing(mottle, amp)).mul(mix(float(1), i.far.z, LOOK.wet)));
  s.roughness.assign(mix(i.far.x, i.far.y, LOOK.wet));
  s.lamp.assign(i.lamp);
  s.glare.assign(LOOK.wet.mul(i.lamp));
}

/** The share of [x − pixel/2, x + pixel/2] that stripes of `width` repeated every `period` cover; stripes start at 0. */
const stripeIntegral = (t: N, width: N, period: N): N => {
  const k = floor(t.div(period));
  return k.mul(width).add(min(t.sub(k.mul(period)), width));
};
export const stripeCover = Fn(([x, width, period, pixel]: N[]) => {
  const h = max(pixel, 1e-6).mul(0.5).toVar();
  return stripeIntegral(x.add(h), width, period).sub(stripeIntegral(x.sub(h), width, period)).div(h.mul(2));
}, { x: 'float', width: 'float', period: 'float', pixel: 'float', return: 'float' });

/**
 * Units of `len` × `course` laid in rows across y, each row shifted by `shift` of a unit: (column, row, s within the
 * unit, y within the row).
 */
export const bondCell = Fn(([s, y, len, course, shift]: N[]) => {
  const row = floor(y.div(course)).toVar();
  const u = s.add(row.mul(shift).mul(len)).toVar();
  const col = floor(u.div(len)).toVar();
  return vec4(col, row, u.sub(col.mul(len)), y.sub(row.mul(course)));
}, { s: 'float', y: 'float', len: 'float', course: 'float', shift: 'float', return: 'vec4' });

/**
 * The share of a pixel (`pixel` metres along s and along y) the joints of a bond cover: joints `width` wide centred
 * on the units' edges, `cell` from bondCell. A pixel that reaches into the next row takes that row's head joints,
 * shifted. Box-filtered: as the units shrink below a pixel the result tends to the joints' share of the area.
 */
export const bondJoint = Fn(([cell, width, len, course, shift, pixel]: N[]) => {
  const half = width.mul(0.5).toVar();
  const hy = max(pixel.y, 1e-6).mul(0.5).toVar();
  const below = clamp(hy.sub(cell.w).div(hy.mul(2)), 0, 1).toVar();
  const above = clamp(cell.w.add(hy).sub(course).div(hy.mul(2)), 0, 1).toVar();
  const own = stripeCover(cell.z.add(half), width, len, pixel.x).toVar();
  const down = stripeCover(cell.z.sub(shift.mul(len)).add(half), width, len, pixel.x).toVar();
  const up = stripeCover(cell.z.add(shift.mul(len)).add(half), width, len, pixel.x).toVar();
  const head = own.mul(float(1).sub(below).sub(above)).add(down.mul(below)).add(up.mul(above)).toVar();
  const bed = stripeCover(cell.w.add(half), width, course, pixel.y).toVar();
  return float(1).sub(float(1).sub(bed).mul(float(1).sub(head)));
}, { cell: 'vec4', width: 'float', len: 'float', course: 'float', shift: 'float', pixel: 'vec2', return: 'float' });

/** The share of the area a bond's joints take (what bondJoint tends to far off). */
export const jointShare = (width: number, len: number, course: number): number =>
  1 - (1 - Math.min(width / len, 1)) * (1 - Math.min(width / course, 1));

/**
 * How much of a joint's depth to draw where a pixel's longer side is `long` metres: all of it while the joint is a
 * few pixels wide, none once it is about one, where relief comes out as a row of dots.
 */
export const jointRelief = (long: N): N => smoothstep(0.011, 0.004, long);

/**
 * How much of a per-unit pattern (each unit its own tone) to keep when units are `smallest` metres and a pixel spans
 * `pixel`: all of it from 8 pixels a unit, none under 4, where the units would flicker from pixel to pixel.
 */
export const unitFade = (smallest: N, pixel: N): N => clamp(smallest.div(max(pixel, 1e-6).mul(4)).sub(1), 0, 1);

/** Cracks: one at most lies in each cell of this many metres along it and across it. */
const CRACK_CELL = [9.5, 4.6] as const;
/** How far a crack wanders either side of its line over metres, and how far it jags over a hand's breadth, metres. */
const CRACK_WANDER = 0.34, CRACK_JAG = 0.05;
/** How steeply a branch leaves its crack (metres across per metre along), and how far along it gets, metres. */
const BRANCH_SLOPE = 0.9, BRANCH_REACH = 1.9;

/** The share of a pixel a line `width` wide covers, `off` metres from it, the pixel spanning `pixel` metres across it. */
const lineCover = (off: N, width: N, pixel: N): N => {
  const w = max(pixel, width.mul(0.5)).toVar();
  return clamp(width.mul(0.5).sub(abs(off)).div(w).add(0.5), 0, 1).mul(min(width.div(w), 1));
};

/** The crack a cell of cracksAlong holds: `pick` and `cell` are its random number and its place. */
const crackIn = Fn(([q, pixel, width, cell, pick]: N[]) => {
  const shape = hash(cell.add(vec2(83.1, 7.7))).toVar();
  const along = q.x.sub(cell.x.mul(CRACK_CELL[0])).toVar();
  const from = fract(shape.mul(17.3)).mul(0.35).mul(CRACK_CELL[0]).toVar();
  const reachTo = from.add(shape.mul(0.35).add(0.28).mul(CRACK_CELL[0])).toVar();
  const ends = smoothstep(from, from.add(0.25), along).mul(smoothstep(reachTo, reachTo.sub(0.25), along));
  const wander = noise(vec2(q.x.mul(0.55), cell.y.mul(3.7).add(0.5))).sub(0.5).mul(CRACK_WANDER * 2)
    .add(noise(vec2(q.x.mul(5.3), cell.y.mul(3.7).add(9.5))).sub(0.5).mul(CRACK_JAG * 2)).toVar();
  const middle = cell.y.add(0.5).add(fract(shape.mul(41.9)).sub(0.5).mul(0.5)).mul(CRACK_CELL[1]);
  const off = q.y.sub(middle).sub(wander).sub(along.sub(CRACK_CELL[0] / 2).mul(pick.sub(0.5).mul(0.12))).toVar();
  const crack = lineCover(off, width, pixel).mul(ends).toVar();
  // The branch leaves the crack to one side from its middle and stops after a metre or two.
  const past = along.sub(mix(from, reachTo, 0.45)).toVar();
  const slope = mix(float(-BRANCH_SLOPE), float(BRANCH_SLOPE), step(0.5, fract(shape.mul(71.3))));
  const branch = lineCover(off.sub(past.mul(slope)), width.mul(0.7), pixel).mul(smoothstep(0, 0.05, past)).mul(smoothstep(BRANCH_REACH, BRANCH_REACH - 0.4, past)).mul(step(0.55, fract(shape.mul(29.3))));
  return max(crack, branch);
}, { q: 'vec2', pixel: 'float', width: 'float', cell: 'vec2', pick: 'float', return: 'float' });

/** The cracks that run along `q`.x: `share` of the cells have one, `width` wide, some with a branch. */
const cracksAlong = Fn(([q, pixel, share, width]: N[]) => {
  const cell: N = floor(q.div(vec2(CRACK_CELL[0], CRACK_CELL[1]))).toVar();
  const pick = hash(cell.add(vec2(2.9, 61.7))).toVar();
  const crack = float(0).toVar();
  If(pick.lessThan(share), () => {
    crack.assign(crackIn(q, pixel, width, cell, pick));
  });
  return crack;
}, { q: 'vec2', pixel: 'float', share: 'float', width: 'float', return: 'float' });

/**
 * Cracks in asphalt, or the tar that seals them: lines along the polygon's axes that wander a little, start and stop,
 * and here and there throw a branch. `share` of the cells along each axis have one; `width` metres wide. Box-filtered,
 * so a crack thinner than a pixel is as much fainter. They are drawn `shown` (0…1) strong; at 0 nothing is computed.
 */
export const cracks = Fn(([uv, pixel, share, width, shown]: N[]) => {
  const crack = float(0).toVar();
  If(shown.greaterThan(0), () => {
    crack.assign(max(cracksAlong(uv, pixel.y, share, width), cracksAlong(uv.yx.add(vec2(311.7, 173.3)), pixel.x, share.mul(0.7), width)).mul(shown));
  });
  return crack;
}, { uv: 'vec2', pixel: 'vec2', share: 'float', width: 'float', shown: 'float', return: 'float' });
