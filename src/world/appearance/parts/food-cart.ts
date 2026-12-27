import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import { GAP, GLYPHS, SPACE, type Stroke } from '../../profiles/kit/lettering.ts';
import type { XZ } from '../../ring.ts';
import type { PartContext, PartDef } from '../part-registry.ts';
import { addOutward, pointFields } from '../primitives.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import { isPoint } from '../walls.ts';
import type { Wall } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A hot dog stand on the ground near the building: a stainless-steel trailer cart (grill, display case, sauces) under
     * a striped canopy 2.5 m long and 2 m deep, and behind it the vendor's booth, a red panel with a window at each end and
     * a black tarp across the back. Behind the tarp stand a blue umbrella, a tote and boxes; a cooler and a water can by
     * the right end. `at` is the middle of the canopy, `facing` the compass bearing (degrees, 0 north, 90 east) of the
     * serving side; left and right are a customer's. `y` is metres above the building's base; by default everything stands
     * on the ground. `colour` is the red panels'. `stripes` are the canopy's colours from the left: its left end's, one
     * or more across the front, its right end's. `name` (capitals) is painted on the cart and heads the menus.
     */
    foodCart: { at: LocalXZ; facing: number; y?: number; stripes?: string[]; name?: string };
  }
}

/** The canopy: half its length and depth, its eave, and its section from the back eave to the front one as [v, y, how far its ends lean in]. */
const HALF = { u: 1.25, v: 1 } as const;
const EAVE = 2.05;
const SECTION: readonly (readonly [v: number, y: number, inset: number])[] = [[-1, EAVE, 0], [-0.62, 2.29, 0.15], [0, 2.38, 0.2], [0.62, 2.29, 0.15], [1, EAVE, 0]];
export const CANOPY_TOP = 2.38;
export const CANOPY_LENGTH = 2 * HALF.u;
/** The valance hangs this far below the eave between its scallops and at their lowest. */
const VALANCE = [0.08, 0.12] as const;
/** The trailer's body (u0, u1, v0, v1) and the heights of its underside and its counter; the booth reaches from its back to the tarp. */
const BODY = { u: 0.9, back: -0.2, front: 0.7, foot: 0.4, top: 1 } as const;
const COUNTER = 1.04;
const PANEL = { outer: 0.95, inner: 0.9, back: -0.92, top: 2.03 } as const;
const TARP = -0.97;
/** The umbrella: the foot of its pole, its spread, how high its middle and its rim's plane are, and the rim's fall away from the cart per metre. */
const UMBRELLA = { u: -0.05, v: -1.65, radius: 1.15, crown: 2.72, rim: 2.2, fall: 0.2, ribs: 8 } as const;
/** Painted things lie this far off what they are painted on, one over the other. */
const LAYER = 0.004;
const MAX_NAME = 14;

const RED = '#c42b30', BLUE = '#2d57a6';
const DEFAULT_STRIPES = [RED, BLUE, RED, BLUE, RED];
const C = {
  booth: '#c8262d', rail: '#8f1c22', tarp: '#1c1d20', grommet: '#b9bcbe', glass: '#2f3a44', frame: '#e6e4dd',
  steel: '#b8bcbf', steelDark: '#8b9094', counter: '#d5d7d9', chassis: '#2e3032', tyre: '#232323', hub: '#b4b7b9',
  grill: '#26282a', sausage: '#9c3f24', bun: '#d99c50', mustard: '#f0c22e', ketchup: '#c3221f', relish: '#5c8a34', vinyl: '#c9ced0',
  board: '#f3f1ea', ink: '#26305e', redInk: '#c4232a', black: '#1d1e20',
  umbrella: ['#2c62c4', '#3a73d4'], umbrellaUnder: '#24509f', pole: '#bfc2c4', stone: '#a9a598',
  tote: '#26272a', lid: '#dfa640', pallet: '#191a1b', carton: '#b18b66', tape: '#c9ab86', cooler: '#e8eae9', can: '#1e6fc2',
} as const;

/** What the kit's alphabet lacks. */
const MORE: Record<string, { w: number; strokes: Stroke[] }> = {
  "'": { w: 0.12, strokes: [[0.08, 0.72, 0.08, 0.95]] },
  '.': { w: 0.12, strokes: [[0.06, 0.04, 0.06, 0.08]] },
  $: { w: 0.55, strokes: [...GLYPHS.S!.strokes, [0.28, -0.12, 0.28, 1.12]] },
  1: { w: 0.3, strokes: [[0.2, 0, 0.2, 1], [0.2, 1, 0, 0.8]] },
  5: { w: 0.58, strokes: [[0.55, 1, 0.05, 1], [0.05, 1, 0.05, 0.56], [0.05, 0.56, 0.42, 0.56], [0.42, 0.56, 0.58, 0.36], [0.58, 0.36, 0.5, 0.04], [0.5, 0.04, 0, 0.02]] },
  6: { w: 0.58, strokes: [[0.5, 1, 0.12, 0.72], [0.12, 0.72, 0, 0.3], [0, 0.3, 0.15, 0], [0.15, 0, 0.45, 0], [0.45, 0, 0.58, 0.28], [0.58, 0.28, 0.42, 0.54], [0.42, 0.54, 0.05, 0.46]] },
};
const glyphOf = (c: string) => MORE[c] ?? GLYPHS[c];
const widthOf = (text: string, size: number): number => [...text].reduce((sum, c) => sum + (glyphOf(c)?.w ?? SPACE - GAP) + GAP, -GAP) * size;

const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const isName = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= MAX_NAME && [...v].every((c) => c === ' ' || glyphOf(c));

/** The world y of the ground at a point: a zero-length wall there, whose base never holds it up. */
function groundAt(ctx: PartContext, w: XZ): number {
  const wall: Wall = { part: 0, a: w, b: w, length: 0, normal: [0, 0], side: 'n', base: -Infinity, top: 0 };
  return ctx.groundOf(wall);
}

/** A flat side of something, seen from its front: `s` to the right, `y` up, `out` towards whoever looks at it. */
type Face = (s: number, y: number, out: number) => Vec3;

/**
 * The stand. Without `detail` it is the simplified body, which is also what people bump into: the same outline, without
 * what is painted, the small things on the counter and the fittings. Both make the same glass() calls in the same order.
 */
function draw(spec: RoofPartTypes['foodCart'] & RoofPartBase, ctx: PartContext, detail: boolean): void {
  if (!isPoint(spec.at) || !Number.isFinite(spec.facing)) return;
  const b = ctx.builder;
  const centre = ctx.at(spec.at);
  const r = (spec.facing * Math.PI) / 180;
  const front: XZ = [Math.sin(r), -Math.cos(r)];
  const right: XZ = [front[1], -front[0]];
  const xz = (u: number, v: number): XZ => [centre[0] + right[0] * u + front[0] * v, centre[1] + right[1] * u + front[1] * v];
  const fixed = typeof spec.y === 'number' && Number.isFinite(spec.y) ? ctx.rb.baseY + spec.y : null;
  const groundOf = (u: number, v: number): number => fixed ?? groundAt(ctx, xz(u, v));
  /** Heights count from here: the ground under the canopy's middle, or for what stands beside the cart, its own. */
  let foot = groundOf(0, 0);
  const standingAt = (u: number, v: number, thing: () => void): void => {
    const before = foot;
    foot = groundOf(u, v);
    thing();
    foot = before;
  };
  /** `u` metres to the right of the middle, `v` toward the customer, `y` up. */
  const p3 = (u: number, v: number, y: number): Vec3 => { const [x, z] = xz(u, v); return [x, foot + y, z]; };
  const paint = new Map<string, Color>();
  const colour = (c: string): Color => paint.get(c) ?? paint.set(c, new Color(c)).get(c)!;
  const quad = (p: readonly [Vec3, Vec3, Vec3, Vec3], c: string, inside: Vec3): void => {
    addOutward(b, p[0], p[1], p[2], colour(c), inside);
    addOutward(b, p[0], p[2], p[3], colour(c), inside);
  };
  /**
   * A box, its top `taper` m narrower all round (or wider, below 0). Drawn face by face: outlines drop edges of 5 cm or
   * less. `bottom`: it is seen from below.
   */
  const box = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, c: string, { bottom = false, taper = 0 } = {}): void => {
    const ring = (y: number, t: number): Vec3[] => [p3(u0 + t, v0 + t, y), p3(u1 - t, v0 + t, y), p3(u1 - t, v1 - t, y), p3(u0 + t, v1 - t, y)];
    const lo = ring(y0, 0) as [Vec3, Vec3, Vec3, Vec3], hi = ring(y1, taper) as [Vec3, Vec3, Vec3, Vec3];
    const inside = p3((u0 + u1) / 2, (v0 + v1) / 2, (y0 + y1) / 2);
    for (let i = 0; i < 4; i++) quad([lo[i]!, lo[(i + 1) % 4]!, hi[(i + 1) % 4]!, hi[i]!], c, inside);
    quad(hi, c, inside);
    if (bottom) quad(lo, c, inside);
  };
  /** A wheel on an axle along v, its outer side at v1 with a lighter hub. */
  const wheel = (u: number, v0: number, v1: number, radius: number, sides = 14): void => {
    const rim = (i: number, v: number, k = 1): Vec3 => p3(u + k * radius * Math.cos((2 * Math.PI * i) / sides), v, radius + k * radius * Math.sin((2 * Math.PI * i) / sides));
    const inside = p3(u, (v0 + v1) / 2, radius), out = Math.sign(v1 - v0) * 0.01;
    for (let i = 0; i < sides; i++) {
      quad([rim(i, v0), rim(i + 1, v0), rim(i + 1, v1), rim(i, v1)], C.tyre, inside);
      addOutward(b, p3(u, v1, radius), rim(i, v1), rim(i + 1, v1), colour(C.tyre), inside);
      addOutward(b, p3(u, v1 + out, radius), rim(i, v1 + out, 0.52), rim(i + 1, v1 + out, 0.52), colour(C.hub), inside);
      addOutward(b, p3(u, v1 + 2 * out, radius), rim(i, v1 + 2 * out, 0.18), rim(i + 1, v1 + 2 * out, 0.18), colour(C.steelDark), inside);
    }
  };

  // --- What is painted on a side.
  const flat = (f: Face, points: readonly (readonly [number, number])[], c: string, layer: number): void => {
    const [s0, y0] = points[0]!, behind = f(s0, y0, -1), at = points.map(([s, y]) => f(s, y, layer * LAYER));
    for (let i = 1; i + 1 < at.length; i++) addOutward(b, at[0]!, at[i]!, at[i + 1]!, colour(c), behind);
  };
  const plate = (f: Face, s0: number, s1: number, y0: number, y1: number, c: string, layer = 1): void => flat(f, [[s0, y0], [s1, y0], [s1, y1], [s0, y1]], c, layer);
  const line = (f: Face, s0: number, y0: number, s1: number, y1: number, half: number, c: string, layer: number): void => {
    const l = Math.hypot(s1 - s0, y1 - y0) || 1, ds = ((s1 - s0) / l) * half, dy = ((y1 - y0) / l) * half;
    flat(f, [[s0 - ds - dy, y0 - dy + ds], [s1 + ds - dy, y1 + dy + ds], [s1 + ds + dy, y1 + dy - ds], [s0 - ds + dy, y0 - dy - ds]], c, layer);
  };
  const write = (f: Face, s: number, y: number, size: number, text: string, c: string, { bold = 0.16, layer = 2, align = 0 } = {}): void => {
    let at = s - widthOf(text, size) * align;   // align: 0 from s, 0.5 about it, 1 up to it
    for (const ch of text) {
      const glyph = glyphOf(ch);
      for (const [u0, v0, u1, v1] of glyph?.strokes ?? []) line(f, at + u0 * size, y + v0 * size, at + u1 * size, y + v1 * size, (bold * size) / 2, c, layer);
      at += ((glyph?.w ?? SPACE - GAP) + GAP) * size;
    }
  };
  const oval = (s: number, y: number, a: number, h: number): [number, number][] =>
    Array.from({ length: 10 }, (_v, i) => [s + a * Math.cos((Math.PI * i) / 5), y + h * Math.sin((Math.PI * i) / 5)]);
  /** A hot dog `l` m long. */
  const hotDog = (f: Face, s: number, y: number, l: number): void => {
    flat(f, oval(s, y, l * 0.46, l * 0.19), C.bun, 2);
    flat(f, oval(s, y + l * 0.03, l / 2, l * 0.085), C.sausage, 3);
    for (let i = 0; i < 6; i++) line(f, s + l * (i / 6.6 - 0.45), y + l * (i % 2 ? 0.06 : 0), s + l * ((i + 1) / 6.6 - 0.45), y + l * (i % 2 ? 0 : 0.06), l * 0.012, C.mustard, 4);
  };
  const name = isName(spec.name) ? spec.name : null;
  /** The price board, 0.86 × 0.72 m at scale 1, about (s, y0). */
  const menu = (f: Face, s: number, y0: number, k: number): void => {
    const w = 0.43 * k, y = (v: number): number => y0 + v * k;
    plate(f, s - w, s + w, y0, y(0.72), C.board);
    if (name) write(f, s, y(0.595), Math.min(0.09 * k, (0.78 * k) / widthOf(name, 1)), name, C.redInk, { bold: 0.22, align: 0.5 });
    const head = (at: number, v: number, text: string): void => write(f, s + at * k, y(v), 0.034 * k, text, C.redInk, { bold: 0.2, align: 0.5 });
    const item = (from: number, to: number, v: number, text: string, price: string): void => {
      write(f, s + from * k, y(v), 0.019 * k, text, C.ink);
      write(f, s + to * k, y(v), 0.019 * k, price, C.ink, { align: 1 });
    };
    head(-0.2, 0.525, 'BEEF'); item(-0.41, 0, 0.485, 'ALL BEEF HOT DOG', '$5.00'); item(-0.41, 0, 0.45, 'HALAL BEEF SAUSAGE', '$6.00');
    head(0.22, 0.525, 'CHICKEN'); item(0.03, 0.41, 0.485, 'JUMBO CHICKEN DOG', '$5.00');
    head(0, 0.345, 'VEGGIE'); item(-0.13, 0.13, 0.3, 'VEGGIE DOG', '$5.00');
    hotDog(f, s - 0.28 * k, y(0.33), 0.24 * k); hotDog(f, s + 0.28 * k, y(0.33), 0.24 * k);
    head(-0.2, 0.2, 'PORK'); item(-0.41, 0, 0.16, 'ITALIAN HOT SAUSAGE', '$6.00'); item(-0.41, 0, 0.12, 'POLISH MILD SAUSAGE', '$6.00'); item(-0.41, 0, 0.08, 'GERMAN MILD SAUSAGE', '$6.00');
    head(0.22, 0.2, 'COLD DRINKS'); item(0.08, 0.36, 0.16, 'POP', '$2.00'); item(0.08, 0.36, 0.12, 'WATER', '$1.00');
    write(f, s + 0.22 * k, y(0.06), 0.017 * k, 'TAX INCLUDED', C.ink, { align: 0.5 });
  };

  const FRONT: Face = (s, y, o) => p3(s, BODY.front + o, y);
  const cartEnd = (side: 1 | -1, at: number): Face => (s, y, o) => p3(side * (at + o), -side * s, y);   // s counts from v = 0
  const BACK: Face = (s, y, o) => p3(-s, TARP - o, y);

  // --- The booth: a red panel with a window at each end, the tarp across the back.
  const red = isHex(spec.colour) ? spec.colour : C.booth;
  const half = (PANEL.back + BODY.back) / 2;   // the middle of a panel, along v
  for (const side of [-1, 1] as const) {
    const [u0, u1] = side < 0 ? [-PANEL.outer, -PANEL.inner] : [PANEL.inner, PANEL.outer];
    box(u0, u1, PANEL.back, BODY.back, -0.05, PANEL.top, red, { bottom: true });
    const f = cartEnd(side, PANEL.outer);
    b.glass(() => plate(f, -side * half - 0.24, -side * half + 0.24, 1.2, 1.84, C.glass, 2));
    if (!detail) continue;
    plate(f, -side * half - 0.27, -side * half + 0.27, 1.17, 1.87, side < 0 ? C.frame : C.rail);
    if (side < 0) {   // a poster behind the left end's window, and the rail both doors have
      plate(f, half * -side - 0.17, half * -side + 0.17, 1.35, 1.75, C.frame, 3);
      hotDog((s, y, o) => f(s, y, o + 2 * LAYER), half * -side, 1.56, 0.26);
    }
    plate(f, -side * half - 0.33, -side * half + 0.33, 1.02, 1.07, C.rail);
    box(...(side < 0 ? [-PANEL.outer - 0.03, -PANEL.outer] as const : [PANEL.outer, PANEL.outer + 0.03] as const), BODY.back - 0.09, BODY.back - 0.06, 0.95, 1.12, C.chassis, { bottom: true });
  }
  box(-PANEL.outer, PANEL.outer, TARP, PANEL.back, 0, PANEL.top, C.tarp);
  if (detail) {
    for (let k = 0; k < 14; k++) for (const s of [-0.91, 0.02, 0.91]) plate(BACK, s - 0.009, s + 0.009, 0.08 + k * 0.143, 0.098 + k * 0.143, C.grommet);
    menu(BACK, 0.5, 1.28, 0.92);
  }

  // --- The trailer: chassis, steel body, counter, two wheels and a leg at each end.
  const u = BODY.u;
  box(-u, u, BODY.back, BODY.front, BODY.foot - 0.06, BODY.foot, C.chassis, { bottom: true });
  box(-u, u, BODY.back, BODY.front, BODY.foot, BODY.top, C.steel);
  box(-u - 0.03, u + 0.03, BODY.back, BODY.front + 0.08, BODY.top, COUNTER, C.counter, { bottom: true });
  if (detail) {
    wheel(-0.4, 0.46, 0.64, 0.21);
    wheel(-0.4, 0.04, -0.14, 0.21);
    box(-0.43, -0.37, -0.1, 0.6, 0.18, 0.34, C.chassis);
    for (const s of [-0.82, 0.78]) box(s, s + 0.05, 0.2, 0.25, 0, 0.36, C.steelDark);
    // The front: a drawer, the seams of the steel, the name on a white banner and what there is to eat.
    plate(FRONT, -0.84, -0.46, 0.79, 0.95, C.steelDark);
    plate(FRONT, -0.825, -0.475, 0.805, 0.935, C.counter, 2);
    plate(FRONT, -0.7, -0.6, 0.9, 0.915, C.chassis, 3);
    plate(FRONT, 0.075, 0.085, BODY.foot, BODY.top, C.steelDark);
    plate(FRONT, -u, u, BODY.foot, BODY.foot + 0.02, C.steelDark);
    /** Painted letters with a dark edge. */
    const painted = (s: number, y: number, size: number, text: string, c: string): void => {
      write(FRONT, s, y, size, text, C.black, { bold: 0.34, align: 0.5 });
      write(FRONT, s, y, size, text, c, { bold: 0.2, layer: 3, align: 0.5 });
    };
    write(FRONT, 0.49, 0.865, 0.085, 'GOURMET', C.redInk, { bold: 0.24, align: 0.5 });
    write(FRONT, 0.49, 0.735, 0.1, 'HOT DOGS', C.redInk, { bold: 0.24, align: 0.5 });
    if (name) {
      const fit = (text: string, most: number, size: number): number => Math.min(size, most / widthOf(text, 1));
      plate(FRONT, -0.8, 0.02, 0.5, 0.72, C.board);
      write(FRONT, -0.39, 0.56, fit(name, 0.72, 0.1), name, C.redInk, { bold: 0.22, align: 0.5 });
      const sausages = `${name.split(' ')[0]} SAUSAGES`;
      painted(0.49, 0.57, fit(sausages, 0.74, 0.08), sausages, C.mustard);
      const company = `${name} INC.`;
      for (const [text, y] of [[company, 0.63], ['TORONTO ONT', 0.53]] as const) write(cartEnd(1, u), -0.25, y, fit(text, 0.72, 0.06), text, C.black, { bold: 0.2, align: 0.5 });
      // The left end: the name again over two hot dogs, on a board hung from the counter.
      box(-u - 0.035, -u, -0.13, 0.66, 0.52, 0.98, C.board, { bottom: true });
      const f = cartEnd(-1, u + 0.035);
      write(f, 0.265, 0.83, fit(name, 0.7, 0.09), name, C.redInk, { bold: 0.22, align: 0.5 });
      hotDog(f, 0.09, 0.7, 0.28); hotDog(f, 0.44, 0.7, 0.28);
      write(f, 0.265, 0.56, 0.045, 'HOT DOGS $5.00', C.ink, { align: 0.5 });
    }
  }
  // The right end is closed above the counter with clear vinyl; the price board hangs on it.
  b.glass(() => box(u - 0.02, u, BODY.back, BODY.front, COUNTER, EAVE, C.glass));
  if (detail) {
    box(u, u + 0.035, -0.18, 0.68, 0.8, 1.52, C.board, { bottom: true });
    menu(cartEnd(1, u + 0.035), -0.25, 0.8, 1);
  }

  // --- On the counter: the display case, the grill, the sauces.
  b.glass(() => box(-0.68, 0.12, 0.08, 0.56, COUNTER + 0.05, 1.4, C.glass));
  box(-0.71, 0.15, 0.05, 0.59, 1.4, 1.44, C.steel);
  if (detail) {
    box(-0.71, 0.15, 0.05, 0.59, COUNTER, COUNTER + 0.05, C.steel);
    for (const s of [-0.71, -0.29, 0.12]) for (const v of [0.05, 0.56]) box(s, s + 0.03, v, v + 0.03, COUNTER + 0.05, 1.4, C.steel);
    box(0.2, 0.56, 0.05, 0.55, COUNTER, COUNTER + 0.09, C.steelDark);
    box(0.22, 0.54, 0.07, 0.53, COUNTER + 0.09, COUNTER + 0.1, C.grill);
    for (let k = 0; k < 6; k++) box(0.25, 0.44, 0.1 + k * 0.07, 0.135 + k * 0.07, COUNTER + 0.1, COUNTER + 0.135, C.sausage, { taper: 0.006 });
    for (let k = 0; k < 2; k++) box(0.47, 0.53, 0.12 + k * 0.2, 0.28 + k * 0.2, COUNTER + 0.1, COUNTER + 0.15, C.bun, { taper: 0.01 });
    [C.ketchup, C.mustard, C.relish, C.ketchup, C.mustard].forEach((c, k) => {
      const s = 0.61 + (k % 3) * 0.085, v = 0.62 - Math.floor(k / 3) * 0.1;
      box(s, s + 0.06, v, v + 0.06, COUNTER, COUNTER + 0.17, c);
      box(s + 0.02, s + 0.04, v + 0.02, v + 0.04, COUNTER + 0.17, COUNTER + 0.23, c);
    });
    box(-0.86, -0.74, 0.45, 0.6, COUNTER, COUNTER + 0.14, C.frame);   // napkins
  }

  // --- The posts and the canopy.
  for (const s of [-1, 1]) {
    const post = (at: number, v: number, w: number, c: string): void => box(s * at - w / 2, s * at + w / 2, v - w / 2, v + w / 2, COUNTER, EAVE, c);
    post(u - 0.04, BODY.front - 0.04, 0.04, C.pole);
    if (detail) post(PANEL.inner + 0.025, BODY.back, 0.07, red);
  }
  if (detail) {
    box(-u + 0.01, -u + 0.07, BODY.back + 0.05, BODY.back + 0.12, COUNTER, EAVE, C.vinyl);   // the left end's vinyl, rolled up
    // Notices on the right front post.
    const post: Face = (s, y, o) => p3(s, BODY.front - 0.015 + o, y);
    for (const [y0, y1] of [[1.62, 1.92], [1.28, 1.56]] as const) {
      box(0.64, 0.87, BODY.front - 0.025, BODY.front - 0.015, y0, y1, C.board, { bottom: true });
      flat(post, oval(0.7, y1 - 0.06, 0.035, 0.035), C.redInk, 1);
      for (let k = 0; k < 5; k++) plate(post, 0.67, 0.84 - (k % 2) * 0.04, y1 - 0.14 - k * 0.026, y1 - 0.13 - k * 0.026, C.ink);
    }
  }
  const stripes = Array.isArray(spec.stripes) && spec.stripes.length >= 3 && spec.stripes.every(isHex) ? spec.stripes : DEFAULT_STRIPES;
  const across = stripes.slice(1, -1), wide = (2 * HALF.u) / across.length;
  const shade = new Map(stripes.map((c) => [c, `#${new Color(c).multiplyScalar(0.6).getHexString()}`]));
  const inCanopy = p3(0, 0, EAVE + 0.02), overhead = p3(0, 0, EAVE + 1);
  /** The valance below the eave from q0 to q1 ([u, v]) in three scallops: its stripe's colour outside, the shade inside. */
  const valance = (q0: readonly [number, number], q1: readonly [number, number], c: string): void => {
    const at = (t: number, y: number): Vec3 => p3(q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t, y);
    const middle = at(0.5, EAVE), inside = p3(0, 0, EAVE), outside: Vec3 = [2 * middle[0] - inside[0], inside[1], 2 * middle[2] - inside[2]];
    const n = detail ? 6 : 1, low = (i: number): number => EAVE - (detail ? VALANCE[i % 2]! : VALANCE[1]);
    for (let i = 0; i < n; i++) {
      const face = [at(i / n, EAVE), at((i + 1) / n, EAVE), at((i + 1) / n, low(i + 1)), at(i / n, low(i))] as const;
      quad(face, c, inside);
      quad(face, shade.get(c)!, outside);
    }
  };
  across.forEach((c, k) => {
    const from = -HALF.u + k * wide, to = from + wide;
    const left = (inset: number): number => (k === 0 ? from + inset : from), rightEnd = (inset: number): number => (k === across.length - 1 ? to - inset : to);
    for (let i = 0; i + 1 < SECTION.length; i++) {
      const [v0, y0, i0] = SECTION[i]!, [v1, y1, i1] = SECTION[i + 1]!;
      quad([p3(left(i0), v0, y0), p3(rightEnd(i0), v0, y0), p3(rightEnd(i1), v1, y1), p3(left(i1), v1, y1)], c, inCanopy);
    }
    quad([p3(from, -HALF.v, EAVE), p3(to, -HALF.v, EAVE), p3(to, HALF.v, EAVE), p3(from, HALF.v, EAVE)], shade.get(c)!, overhead);
    valance([from, HALF.v], [to, HALF.v], c);
    valance([from, -HALF.v], [to, -HALF.v], c);
  });
  for (const [side, c] of [[-1, stripes[0]!], [1, stripes.at(-1)!]] as const) {
    for (let i = 0; i + 1 < SECTION.length; i++) {
      const [v0, y0, i0] = SECTION[i]!, [v1, y1, i1] = SECTION[i + 1]!;
      addOutward(b, p3(side * HALF.u, 0, EAVE), p3(side * (HALF.u - i0), v0, y0), p3(side * (HALF.u - i1), v1, y1), colour(c), inCanopy);
    }
    valance([side * HALF.u, -HALF.v], [side * HALF.u, 0], c);
    valance([side * HALF.u, 0], [side * HALF.u, HALF.v], c);
  }

  // --- Behind the tarp: the umbrella, its rim higher by the cart, tied to a stone; a tote and two cartons on pallets.
  standingAt(UMBRELLA.u, UMBRELLA.v, () => {
    const { u: pu, v: pv, radius, crown, rim, fall, ribs } = UMBRELLA;
    const rings = detail ? 8 : 2;
    const at = (i: number, k: number): Vec3 => {
      const a = (2 * Math.PI * (i + 0.5)) / ribs, q = k / rings, dv = q * radius * Math.sin(a);
      return p3(pu + q * radius * Math.cos(a), pv + dv, crown + (rim - crown) * q ** 1.7 + fall * dv);
    };
    const below = p3(pu, pv, 1), above = p3(pu, pv, 6);
    for (let k = 0; k < rings; k++) {
      for (let i = 0; i < ribs; i++) {
        const face = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)] as const;
        if (k === 0) {
          addOutward(b, face[0], face[2], face[3], colour(C.umbrella[0]), below);
          addOutward(b, face[0], face[2], face[3], colour(C.umbrellaUnder), above);
        } else {
          quad(face, C.umbrella[k % 2]!, below);
          quad(face, C.umbrellaUnder, above);
        }
      }
    }
    box(pu - 0.02, pu + 0.02, pv - 0.02, pv + 0.02, 0, crown + 0.02, C.pole);
    box(pu - 0.16, pu + 0.16, pv - 0.14, pv + 0.14, 0, 0.24, C.stone, { taper: 0.05 });
    if (!detail) return;
    box(pu - 0.03, pu + 0.03, pv - 0.03, pv + 0.03, 1.1, 1.22, C.steelDark);
    box(pu - 0.06, pu + 0.06, pv - 0.06, pv + 0.06, 0.24, 0.36, C.umbrella[0], { taper: 0.02 });
    // The ends of the cloth it is tied with hang over the stone and trail on the ground.
    const strap = (points: readonly (readonly [du: number, dv: number, y: number])[], c: string): void => {
      for (let i = 0; i + 1 < points.length; i++) {
        const [u0, v0, y0] = points[i]!, [u1, v1, y1] = points[i + 1]!, l = Math.hypot(u1 - u0, v1 - v0) || 1;
        const su = (-(v1 - v0) / l) * 0.05, sv = ((u1 - u0) / l) * 0.05;
        const at = (du: number, dv: number, y: number): Vec3 => p3(pu + du, pv + dv, y);
        quad([at(u0 - su, v0 - sv, y0), at(u0 + su, v0 + sv, y0), at(u1 + su, v1 + sv, y1), at(u1 - su, v1 - sv, y1)], c, at(0, 0, -1));
      }
    };
    strap([[0, -0.04, 0.3], [0.05, -0.12, 0.25], [0.09, -0.19, 0.03], [0.14, -0.34, 0.02]], C.umbrella[1]);
    strap([[-0.03, -0.03, 0.3], [-0.13, -0.08, 0.25], [-0.2, -0.12, 0.03], [-0.36, -0.2, 0.03], [-0.5, -0.19, 0.02]], C.umbrella[0]);
  });
  standingAt(0.58, -1.35, () => {
    box(0.17, 0.99, -1.64, -1.06, 0, 0.08, C.pallet);
    box(0.24, 0.92, -1.57, -1.13, 0.08, 0.42, C.tote, { taper: -0.03 });
    box(0.19, 0.97, -1.62, -1.08, 0.42, 0.5, C.lid, { bottom: true, taper: 0.02 });
    if (detail) box(0.27, 0.89, -1.54, -1.16, 0.5, 0.515, C.lid);
  });
  standingAt(-0.62, -1.3, () => {
    box(-1.02, -0.3, -1.6, -1.06, 0, 0.07, C.pallet);
    box(-0.95, -0.37, -1.53, -1.13, 0.07, 0.35, C.carton);
    box(-0.97, -0.39, -1.51, -1.11, 0.35, 0.62, C.carton);
    if (!detail) return;
    const side: Face = (s, y, o) => p3(-s, -1.53 - o, y);
    plate(side, 0.55, 0.78, 0.15, 0.27, C.board);
    for (let k = 0; k < 3; k++) plate(side, 0.58, 0.75 - k * 0.03, 0.235 - k * 0.03, 0.245 - k * 0.03, C.ink, 2);
    box(-0.97, -0.39, -1.335, -1.285, 0.62, 0.624, C.tape);
  });

  // --- By the right end: a cooler on a dolly and a water can.
  standingAt(1.6, 0.45, () => {
    box(1.4, 1.82, 0.12, 0.8, 0.07, 0.1, C.chassis, { bottom: true });
    box(1.41, 1.81, 0.13, 0.79, 0.1, 0.46, C.cooler, { taper: -0.015 });
    box(1.385, 1.835, 0.105, 0.815, 0.46, 0.54, C.cooler, { bottom: true, taper: 0.015 });
    if (!detail) return;
    for (const s of [1.44, 1.72]) for (const v of [0.18, 0.68]) box(s, s + 0.06, v, v + 0.06, 0, 0.07, C.tyre);
    const side: Face = (s, y, o) => p3(1.825 + o, -s, y);
    line(side, -0.58, 0.38, -0.58, 0.26, 0.012, C.black, 2); line(side, -0.34, 0.38, -0.34, 0.26, 0.012, C.black, 2); line(side, -0.58, 0.26, -0.34, 0.26, 0.012, C.black, 2);
    for (const s of [-0.68, -0.24]) plate(side, s - 0.02, s + 0.02, 0.4, 0.5, C.steelDark, 3);
  });
  standingAt(1.2, -0.05, () => {
    box(1.1, 1.3, -0.2, 0.12, 0, 0.3, C.can);
    if (!detail) return;
    box(1.13, 1.27, -0.17, 0.09, 0.3, 0.33, C.can, { taper: 0.02 });
    for (const v of [-0.13, 0.01]) box(1.18, 1.22, v, v + 0.03, 0.33, 0.38, C.can);
    box(1.18, 1.22, -0.13, 0.04, 0.38, 0.41, C.can, { bottom: true });
    box(1.18, 1.22, 0.06, 0.1, 0.32, 0.46, C.mustard);
  });
}

export default {
  type: 'foodCart',
  build: (spec, ctx) => draw(spec, ctx, true),
  buildFar: (spec, ctx) => draw(spec, ctx, false),
  check(spec) {
    const out = pointFields(spec, ['at']);
    if (!(typeof spec.facing === 'number' && Number.isFinite(spec.facing))) out.push(`facing ${String(spec.facing)} must be a bearing in degrees`);
    if (spec.y !== undefined && !(typeof spec.y === 'number' && Number.isFinite(spec.y))) out.push(`y ${String(spec.y)} must be a number`);
    if (spec.stripes !== undefined && !(Array.isArray(spec.stripes) && spec.stripes.length >= 3 && spec.stripes.every(isHex))) {
      out.push('stripes must be a list of at least 3 #rrggbb colours');
    }
    if (spec.name !== undefined && !isName(spec.name)) out.push(`name "${String(spec.name)}" must be 1-${MAX_NAME} capitals, digits, spaces or any of ' . $`);
    return out;
  },
  // The stand is on the ground outside the building (a plaza, a sidewalk), so its point is not held to the footprint.
  points: () => [],
} satisfies PartDef<'foodCart'>;
