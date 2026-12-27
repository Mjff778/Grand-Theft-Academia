import { Color, ShapeUtils, Vector2 } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import { pointInRing, type XZ } from '../../ring.ts';
import type { PartContext, PartDef } from '../part-registry.ts';
import { addOutward, cleanRing, insetPoint, pointFields, pointListFields } from '../primitives.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import type { P3, Skin } from '../sculpture.ts';
import { edwardFar, edwardNear } from '../statues/edward-vii.ts';
import { isPoint } from '../walls.ts';
import type { Wall } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * The equestrian statue on its pedestal, standing on the ground at `at`,
     * away from the building. `facing` is the compass bearing (degrees, 0 north, 90 east) the horse walks towards. The
     * pedestal has bowed ends: a die, a bronze frieze of shells and scrolls, a cap, a bronze plinth. With `platform` it
     * stands on its oval of granite: two steps, `platform` metres from the middle along the horse's way and `across`
     * metres to the side (by default as many), then paving that climbs before the horse and behind it to a slab, juniper
     * beds (`beds`) on either side, and at each end a bronze tablet bent over a stone block. `plaza` paves the ground
     * round it, inside that outline, with hexagons in `paving`. `y` is metres above the building's base; by default it
     * stands on the ground at `at`. `colour` is the granite's (default the wall's), `pedestal` the pedestal's.
     */
    equestrianStatue: {
      at: LocalXZ; facing: number; y?: number; platform?: number; across?: number; beds?: string; plaza?: LocalXZ[]; paving?: string;
      pedestal?: string; bronze?: string;
    };
  }
}
type Spec = RoofPartTypes['equestrianStatue'] & RoofPartBase;

export const DEFAULT_BRONZE = '#544f47';
const PATINA = '#82938a', TABLET = '#6a847b', TABLET_WORN = '#a6b8af', FRIEZE = '#4a463f';
const DEFAULT_PEDESTAL = '#aaa48f', DEFAULT_BEDS = '#5f6b3a', DEFAULT_PAVING = '#9b9a98', BARK = '#7b664a', KERB = '#c6c2b6', PLAQUE = '#3f4440';

// Heights over the ground and lengths, metres.
export const STEP = 0.45;                                       // each granite step
const MOUND = 1.35, SLAB = { top: 1.75, end: 4.1, along: 5.3, across: 2.9 } as const;   // the slab's oval, cut off square at `end`
const TREAD = 0.95, COPING = 0.5;                               // the lower step's width, and the stone edge of the upper one
export const MIN_PLATFORM = 7.6, MIN_ACROSS = 5.6;
const SINK = 0.3;                                               // stone goes this far below the ground
const PAD = 0.05, EDGE = 0.45;                                  // the plaza's paving over the ground, and the width it runs out over
const HEXAGON = 0.62;                                           // its stones, side to side
/** Where the beds end, degrees from the horse's way: at the slab, and at the coping. */
const BED_FRONT = [47, 56.5] as const, BED_BACK = [154.5, 152.5] as const;
/** The pedestal's courses from the bottom: half its straight side, half its width, how far the ends bow, its height. */
const COURSES = {
  die: { l: 1.87, w: 0.95, bow: 0.3, h: 0.58 }, frieze: { l: 1.85, w: 0.93, bow: 0.3, h: 0.34 },
  cap: { l: 1.91, w: 0.99, bow: 0.31, h: 0.18 }, plinth: { l: 1.73, w: 0.8, bow: 0.28, h: 0.2 },
} as const;
export const PEDESTAL_HEIGHT = COURSES.die.h + COURSES.frieze.h + COURSES.cap.h + COURSES.plinth.h;
/** A tablet: the block's ends, metres from the middle; half its width; its sides' top there; how high it bends. */
const BLOCK = { from: 3.95, to: 5.95, half: 0.8, high: 1.75, low: 1.33, bend: 0.4 } as const;
const DESK = { to: 7.1, half: 0.98, high: 1.3, low: 1.17 } as const;   // the sloping slab with the plaque, before the front one

const { min, max, abs, hypot, sin, cos, PI, sqrt, floor } = Math;
const RAD = PI / 180;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const range = (n: number): number[] => Array.from({ length: n }, (_v, i) => i);
/** 0…1, always the same for the same numbers. */
const chance = (i: number, j = 0): number => { const x = sin(i * 127.1 + j * 311.7) * 43758.5453; return x - floor(x); };
const shade = (c: Color, by: number): Color => c.clone().multiplyScalar(by);
const isColour = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The world y of the ground at a point: a zero-length wall there, whose base never holds it up. */
function groundAt(ctx: PartContext, p: LocalXZ): number {
  const w = ctx.at(p);
  const wall: Wall = { part: 0, a: w, b: w, length: 0, normal: [0, 0], side: 'n', base: -Infinity, top: 0 };
  return ctx.groundOf(wall);
}

/** Draws in the statue's own frame, [forward, to its right, up from the ground]. */
interface Frame {
  /** A triangle or a flat four-sided face, its front towards `out`. */
  face(points: readonly P3[], out: P3, colour: Color): void;
  /** Triangles that already face the right way (sculpture.ts), `up` metres higher. */
  skin(skin: Skin, up: number, colourOf: (n: P3, open: number, i: number) => Color): void;
}

function frameAt(ctx: PartContext, [x, z]: XZ, ground: number, facing: number): Frame {
  const s = sin(facing * RAD), c = cos(facing * RAD);
  const p3 = (u: number, v: number, h: number): Vec3 => [x + s * u + c * v, ground + h, z - c * u + s * v];
  const cross = (a: P3, b: P3, d: P3): P3 => {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]] as const;
    return [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  };
  // The frame is left-handed in the world, so a triangle's corners go in the other way round.
  const put = (a: P3, b: P3, d: P3, colour: Color): void => ctx.builder.addTriangle(p3(...a), p3(...d), p3(...b), colour);
  return {
    face(points, out, colour) {
      for (let i = 1; i + 1 < points.length; i++) {
        const [a, b, d] = [points[0]!, points[i]!, points[i + 1]!], n = cross(a, b, d);
        if (hypot(...n) < 1e-9) continue;
        if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] >= 0) put(a, b, d, colour); else put(a, d, b, colour);
      }
    },
    skin({ positions: q, open }, up, colourOf) {
      for (let i = 0; i < open.length; i++) {
        const at = (k: number): P3 => [q[9 * i + k]!, q[9 * i + k + 1]!, q[9 * i + k + 2]! + up];
        const a = at(0), b = at(3), d = at(6), n = cross(a, b, d), l = hypot(...n);
        if (l > 1e-12) put(a, b, d, colourOf([n[0] / l, n[1] / l, n[2] / l], open[i]!, i));
      }
    },
  };
}

// --- The pedestal -------------------------------------------------------------------------------------------------------
interface Stop { p: readonly [number, number]; n: readonly [number, number]; /** Along this side, from its middle. */ x: number; end: boolean }

/** Round a course: its two straight sides and its bowed ends, a stop every `step` metres at most. */
function round({ l, w, bow }: { l: number; w: number; bow: number }, step: number): Stop[] {
  const r = (w * w + bow * bow) / (2 * bow), half = Math.asin(w / r), out: Stop[] = [];
  const along = max(1, Math.ceil((2 * l) / step)), over = max(4, Math.ceil((2 * half * r) / step));
  for (const s of [1, -1] as const) {
    // The end before the horse (s = 1) from its left to its right, then the right side backwards; and so on round.
    for (const i of range(over + 1)) {
      const q = lerp(-half, half, i / over);
      out.push({ p: [s * (l + bow - r + r * cos(q)), s * r * sin(q)], n: [s * cos(q), s * sin(q)], x: r * q, end: true });
    }
    for (const i of range(along + 1)) out.push({ p: [s * lerp(l, -l, i / along), s * w], n: [0, s], x: lerp(l, -l, i / along), end: false });
  }
  return out;
}

const SHELL = 0.3;
/** The frieze's relief, 0…1: scallop shells with scrolls between them. `x` along the side, `y` from the band's middle. */
export function friezeRelief(x: number, y: number, end: boolean): number {
  const edge = COURSES.frieze.h / 2 - abs(y);
  if (edge < 0.028) return 0.55;
  const shells = end ? [-0.42, 0.42] : [-1.24, 0, 1.24];
  let best = 0;
  for (const at of shells) {
    const dx = x - at, dy = y + 0.12, r = hypot(dx, dy), q = Math.atan2(dx, dy);
    if (abs(q) < 1.25 && r < SHELL * (0.93 - 0.09 * q * q)) best = max(best, 0.35 + 0.65 * abs(cos(5.5 * q)) * min(1, r / 0.1));
    // A stem that curls into a ring on either side of the shell.
    for (const s of [1, -1]) {
      const ex = (x - at) * s - 0.34, ey = y - 0.03;
      best = max(best, 0.8 - 14 * abs(hypot(ex, ey) - 0.07), 0.75 - 14 * abs(hypot(ex - 0.13, ey + 0.09) - 0.06), hypot(ex, ey) < 0.025 ? 0.7 : 0);
    }
  }
  return max(0, best);
}

function pedestal(f: Frame, foot: number, stone: Color, near: boolean): void {
  const band = (c: (typeof COURSES)[keyof typeof COURSES], y0: number, step: number, colourOf: (i: number) => Color, cap: Color | null): void => {
    const stops = round(c, step);
    stops.forEach(({ p, n }, i) => {
      const q = stops[(i + 1) % stops.length]!.p;
      if (hypot(q[0] - p[0], q[1] - p[1]) > 1e-6) f.face([[...p, y0], [...q, y0], [...q, y0 + c.h], [...p, y0 + c.h]], [n[0], n[1], 0], colourOf(i));
      if (cap) f.face([[0, 0, y0 + c.h], [...p, y0 + c.h], [...q, y0 + c.h]], [0, 0, 1], cap);
    });
  };
  const { die, frieze, cap, plinth } = COURSES, bronze = new Color(FRIEZE), green = new Color('#84a08a');
  let y = foot;
  // Rain off the bronze has left green runs down the die.
  band({ ...die, h: die.h }, y, near ? 0.17 : 1, (i) => (near ? shade(stone, 0.98 + 0.04 * chance(i, 1)).lerp(green, max(0, chance(i, 2) - 0.6) * 0.7) : stone), stone);
  y += die.h;
  if (near) {
    const stops = round(frieze, 0.034), rows = 10, relief = 0.05;
    const point = ({ p, n, x, end }: Stop, j: number): P3 => {
      const t = (j / rows - 0.5) * frieze.h, out = relief * friezeRelief(x, t, end) - 0.03;
      return [p[0] + n[0] * out, p[1] + n[1] * out, y + frieze.h / 2 + t];
    };
    const worn = new Color(PATINA);
    stops.forEach((a, i) => {
      const b = stops[(i + 1) % stops.length]!;
      if (hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]) < 1e-6) return;
      for (const j of range(rows)) {
        const high = friezeRelief(a.x, (j / rows - 0.5) * frieze.h, a.end), colour = shade(bronze, 0.72 + 0.5 * high).lerp(worn, 0.16 * high);
        const [p, q, r, s] = [point(a, j), point(b, j), point(b, j + 1), point(a, j + 1)];
        f.face([p, q, r], [a.n[0], a.n[1], 0], colour); f.face([p, r, s], [a.n[0], a.n[1], 0], colour);
      }
    });
  } else band(frieze, y, 1, () => bronze, null);
  y += frieze.h;
  // The cap stands out over the frieze; its underside is seen from below.
  const under = round(cap, near ? 0.3 : 1);
  under.forEach(({ p }, i) => f.face([[0, 0, y], [...p, y], [...under[(i + 1) % under.length]!.p, y]], [0, 0, -1], stone));
  band(cap, y, near ? 0.3 : 1, (i) => (near ? shade(stone, 1 + 0.05 * chance(i, 3)) : stone), shade(stone, 1.03));
  y += cap.h;
  const ground = new Color(DEFAULT_BRONZE).lerp(new Color(PATINA), 0.35);
  band(plinth, y, near ? 0.3 : 1, () => ground, shade(ground, 1.05));
}

// --- The granite oval ---------------------------------------------------------------------------------------------------
/** From the middle to an ellipse's edge at an angle from the horse's way. */
const reach = (along: number, across: number, q: number): number => 1 / hypot(cos(q) / along, sin(q) / across);
const slabReach = (q: number): number => min(reach(SLAB.along, SLAB.across, q), SLAB.end / max(1e-6, abs(cos(q))));
const polar = (r: number, q: number, h: number): P3 => [r * cos(q), r * sin(q), h];

function platform(f: Frame, along: number, across: number, granite: Color, spec: Spec, near: boolean): void {
  const up: P3 = [0, 0, 1], joint = shade(granite, 0.55);
  // Two steps of long stones, each its own shade of grey.
  for (const [k, stones] of [[0, near ? 60 : 32], [1, near ? 52 : 32]] as const) {
    const a = along - k * TREAD, b = across - k * TREAD, inner = k === 0 ? TREAD + 0.1 : COPING, y0 = k === 0 ? -SINK : STEP - 0.05, y1 = STEP * (k + 1);
    for (const i of range(stones)) {
      const q0 = (2 * PI * i) / stones, q1 = (2 * PI * (i + 1)) / stones, m = (q0 + q1) / 2;
      const [o0, o1] = [reach(a, b, q0), reach(a, b, q1)], [n0, n1] = [reach(a - inner, b - inner, q0), reach(a - inner, b - inner, q1)];
      const colour = near ? shade(granite, 0.94 + 0.12 * chance(i, k)) : granite;
      f.face([polar(o0, q0, y0), polar(o1, q1, y0), polar(o1, q1, y1), polar(o0, q0, y1)], [cos(m), sin(m), 0], colour);
      f.face([polar(o0, q0, y1), polar(o1, q1, y1), polar(n1, q1, y1), polar(n0, q0, y1)], up, shade(colour, 1.05));
      if (near) {
        const dq = 0.009 / o0, r = o0 + 0.006;
        f.face([polar(r, q0 - dq, max(y0, 0)), polar(r, q0 + dq, max(y0, 0)), polar(r, q0 + dq, y1), polar(r, q0 - dq, y1)], [cos(q0), sin(q0), 0], joint);
      }
    }
  }
  // The slope from the coping up to the slab.
  const top = 2 * STEP, rim = (q: number): number => reach(along - TREAD - COPING, across - TREAD - COPING, q);
  const slope = (q: number, t: number, lift = 0): P3 => polar(lerp(slabReach(q) - 0.05, rim(q) + 0.02, t), q, lerp(MOUND, top, t) + lift);
  const front = (t: number): number => lerp(BED_FRONT[0], BED_FRONT[1], t) * RAD, back = (t: number): number => lerp(BED_BACK[0], BED_BACK[1], t) * RAD;
  const stretch = (from: (t: number) => number, to: (t: number) => number, ns: number, nt: number, lift: (i: number, j: number) => number, colourOf: (i: number, j: number) => Color): void => {
    const at = (i: number, j: number): P3 => { const t = j / nt; return slope(lerp(from(t), to(t), i / ns), t, lift(i, j)); };
    for (const i of range(ns)) for (const j of range(nt)) {
      f.face([at(i, j), at(i + 1, j), at(i + 1, j + 1)], up, colourOf(2 * i, j)); f.face([at(i, j), at(i + 1, j + 1), at(i, j + 1)], up, colourOf(2 * i + 1, j));
    }
  };
  const pavers = shade(granite, 0.97), laid = (i: number, j: number): Color => (near ? shade(pavers, 0.93 + 0.12 * chance(floor(i / 2), j + 7)) : pavers);
  const [fs, ft] = near ? [22, 8] : [6, 1], bs = 8, bt = 2;
  stretch((t) => -front(t), front, fs, ft, () => 0, laid);
  stretch(back, (t) => 2 * PI - back(t), fs, ft, () => 0, laid);
  const green = new Color(isColour(spec.beds) ? spec.beds : DEFAULT_BEDS), bark = new Color(BARK);
  for (const s of [1, -1]) {
    if (near) {
      // Juniper: low sprigs, steep on every side (what lies flat gleams like water at night), over dark soil.
      stretch((t) => s * front(t), (t) => s * back(t), 12, 3, () => 0.02, () => shade(bark, 0.6));
      const rows = 17;
      for (const j of range(rows)) {
        const n = Math.round(lerp(32, 60, j / (rows - 1)));
        for (const i of range(n)) {
          const roll = (k: number): number => chance(i * 7 + k, j * 13 + (s > 0 ? 200 : 300));
          const t = lerp(0.05, 0.95, (j + 0.3 + 0.4 * roll(0)) / rows), q = s * lerp(front(t), back(t), lerp(0.012, 0.988, (i + 0.25 + 0.5 * roll(1)) / n));
          const [u, v, h] = slope(q, t), wide = 0.12 + 0.07 * roll(2), tall = 0.09 + 0.1 * roll(3), turn = 6.3 * roll(4);
          const tip: P3 = [u + 0.17 * (roll(5) - 0.5), v + 0.17 * (roll(6) - 0.5), h + tall], colour = shade(green, 0.78 + 0.4 * roll(7)).lerp(bark, max(0, roll(8) - 0.7) * 1.8);
          for (const k of range(4)) {
            const [a, b] = [turn + (k * PI) / 2, turn + ((k + 1) * PI) / 2], m = (a + b) / 2;
            f.face([[u + wide * cos(a), v + wide * sin(a), h - 0.02], [u + wide * cos(b), v + wide * sin(b), h - 0.02], tip], [cos(m), sin(m), 0.5], shade(colour, 0.92 + 0.16 * chance(k + i, j)));
          }
        }
      }
    } else stretch((t) => s * front(t), (t) => s * back(t), bs, bt, (i, j) => (i === 0 || j === 0 || i === bs || j === bt ? 0.03 : 0.13), () => green);
    // A pale kerb between bed and paving.
    for (const edge of [front, back]) for (const j of range(near ? 5 : 1)) {
      const [t0, t1] = near ? [j / 5, (j + 1) / 5] : [0, 1], w = (t: number): number => 0.07 / lerp(4, rim(edge(t)), t), kerb = new Color(KERB);
      const c = (t: number, side: number, lift: number): P3 => slope(s * (edge(t) + side * w(t)), t, lift);
      f.face([c(t0, -1, 0.07), c(t0, 1, 0.07), c(t1, 1, 0.07), c(t1, -1, 0.07)], up, kerb);
      for (const side of [-1, 1]) { const q = edge(0.5) + (side * PI) / 2; f.face([c(t0, side, -0.05), c(t1, side, -0.05), c(t1, side, 0.07), c(t0, side, 0.07)], [cos(s * q), sin(s * q), 0], kerb); }
    }
  }
  // The slab: straight ends, bowed sides.
  const corner = Math.atan2(SLAB.across * sqrt(1 - (SLAB.end / SLAB.along) ** 2), SLAB.end), sides = near ? 12 : 5;
  const ring = [...range(sides + 1).map((i) => lerp(corner, PI - corner, i / sides)), ...range(sides + 1).map((i) => lerp(PI + corner, 2 * PI - corner, i / sides))];
  ring.forEach((q0, i) => {
    const q1 = ring[(i + 1) % ring.length]! + (i === ring.length - 1 ? 2 * PI : 0), m = (q0 + q1) / 2, colour = near ? shade(granite, 0.95 + 0.1 * chance(i, 9)) : granite;
    const a = polar(slabReach(q0), q0, SLAB.top), b = polar(slabReach(q1), q1, SLAB.top);
    f.face([[a[0], a[1], MOUND - 0.15], [b[0], b[1], MOUND - 0.15], b, a], [cos(m), sin(m), 0], colour);
    f.face([[0, 0, SLAB.top], a, b], up, shade(granite, 1.04));
  });
  tablet(f, 1, granite, near);
  tablet(f, -1, granite, near);
}

// --- The tablets --------------------------------------------------------------------------------------------------------
const near2 = (x: number, y: number, ax: number, ay: number, bx: number, by: number): number => {
  const dx = bx - ax, dy = by - ay, t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return hypot(x - ax - dx * t, y - ay - dy * t);
};
/** A soft-edged raised form: 1 within `r` of the line, 0 a little farther out. */
const raised = (d: number, r: number): number => max(0, min(1, (r - d) / 0.035 + 0.5));
const crown = (x: number, y: number): number => max(raised(near2(x, y, -0.14, 0.1, 0.14, 0.1), 0.03), raised(abs(hypot(x, (y - 0.09) * 1.2) - 0.13), 0.022) * (y < 0.1 ? 1 : 0), raised(hypot(x, y + 0.05), 0.03));

/** The royal arms, 0…1, on the tablet behind the horse: `x` to the reader's right, `y` down from the top edge. */
export function armsRelief(x: number, y: number): number {
  const c = y - 0.98, r = hypot(x, c), l = abs(x);
  const shield = r < 0.25 ? 0.45 + 0.4 * max(raised(l, 0.008), raised(abs(c), 0.008)) + (sin(38 * x) * sin(34 * c) > 0.35 ? 0.3 : 0) : 0;
  // A beast rampant either side, the lion and the unicorn, close enough to one another in outline.
  const beast = max(raised(near2(l, y, 0.5, 1.3, 0.44, 0.86), 0.075), raised(hypot(l - 0.42, y - 0.66), 0.09), raised(near2(l, y, 0.45, 0.9, 0.3, 0.8), 0.03), raised(near2(l, y, 0.47, 1.02, 0.31, 1.05), 0.03),
    raised(near2(l, y, 0.5, 1.28, 0.36, 1.42), 0.035), raised(near2(l, y, 0.52, 1.28, 0.58, 1.46), 0.035), raised(near2(l, y, 0.56, 1.2, 0.64, 0.85), 0.02), x > 0 ? raised(near2(l, y, 0.36, 0.6, 0.28, 0.42), 0.012) : 0);
  return max(shield, raised(abs(r - 0.3), 0.035), beast, crown(x, y - 0.42) * 0.95, raised(abs(y - 1.56 - 0.22 * x * x), 0.05) * (l < 0.62 ? 0.8 : 0));
}
/** The king's cipher in a wreath under a crown, over the front tablet's inscription. */
const cipherRelief = (x: number, y: number): number =>
  max(crown(x, y - 0.12) * 0.9, raised(abs(hypot(x, y - 0.42) - 0.19), 0.035) * (0.7 + 0.3 * sin(20 * Math.atan2(x, y - 0.42))), raised(near2(x, y, -0.05, 0.32, -0.05, 0.52), 0.016), raised(near2(x, y, 0.05, 0.32, 0.05, 0.52), 0.016), raised(near2(x, y, -0.05, 0.42, 0.05, 0.42), 0.014));

/** Lines of letters too small to read, as marks with the gaps between words: [middle x, y] and the width of each. */
function letters(lines: readonly number[], y0: number, pitch: number, width: number): [x: number, y: number, w: number][] {
  return lines.flatMap((half, row) => range(floor((2 * half) / width)).flatMap((i): [number, number, number][] =>
    (chance(i, row + 80) < 0.17 ? [] : [[-half + (i + 0.5) * width, y0 + row * pitch, width * (0.45 + 0.3 * chance(i, row + 90))]])));
}

/** The block at one end (`e` 1 before the horse, -1 behind it), its top bent like a barrel, a sheet of bronze over it. */
function tablet(f: Frame, e: 1 | -1, granite: Color, near: boolean): void {
  const { from, to, half, high, low, bend } = BLOCK, r = (half * half + bend * bend) / (2 * bend);
  const side = (u: number): number => lerp(high, low, (u - from) / (to - from)), arc = (v: number): number => sqrt(r * r - v * v) - (r - bend);
  const n = near ? 10 : 4, vs = range(n + 1).map((i) => lerp(-half, half, i / n)), foot = 2 * STEP - 0.1, up: P3 = [0, 0, 1];
  for (const s of [1, -1]) f.face([[e * from, s * half, foot], [e * to, s * half, foot], [e * to, s * half, side(to)], [e * from, s * half, side(from)]], [0, s, 0], granite);
  for (const i of range(n)) {
    const [a, b] = [vs[i]!, vs[i + 1]!];
    for (const [u, out] of [[from, -e], [to, e]] as const) f.face([[e * u, a, foot], [e * u, b, foot], [e * u, b, side(u) + arc(b)], [e * u, a, side(u) + arc(a)]], [out, 0, 0], granite);
    f.face([[e * from, a, side(from) + arc(a)], [e * to, a, side(to) + arc(a)], [e * to, b, side(to) + arc(b)], [e * from, b, side(from) + arc(b)]], up, granite);
  }
  const sheet = { from: from + 0.06, to: to - 0.05, half: half - 0.05 }, green = new Color(TABLET), worn = new Color(TABLET_WORN);
  const [nu, nv] = near ? [46, 38] : [1, 4], relief = e === 1 ? cipherRelief : armsRelief;
  // The reader stands at the outer end, looking in: the statue's left is on their right.
  const at = (i: number, j: number): P3 & { high?: number } => {
    const u = lerp(sheet.from, sheet.to, i / nu), v = lerp(-sheet.half, sheet.half, j / nv);
    return [e * u, v, side(u) + arc(v) + 0.025 + (near ? 0.035 * relief(-e * v, u - sheet.from) : 0)];
  };
  for (const i of range(nu)) for (const j of range(nv)) {
    const v = lerp(-sheet.half, sheet.half, (j + 0.5) / nv), h = near ? relief(-e * v, ((i + 0.5) / nu) * (sheet.to - sheet.from)) : 0;
    const colour = shade(green, 0.86 + 0.1 * chance(i, j)).lerp(worn, 0.75 * h);
    f.face([at(i, j), at(i + 1, j), at(i + 1, j + 1)], up, colour); f.face([at(i, j), at(i + 1, j + 1), at(i, j + 1)], up, colour);
  }
  if (e === -1) return;
  const mark = (x: number, u: number, w: number, tall: number, top: (u: number, v: number) => number, colour: Color): void =>
    f.face([[-tall / 2, -w / 2], [tall / 2, -w / 2], [tall / 2, w / 2], [-tall / 2, w / 2]].map(([du, dv]): P3 => [u + du!, -x + dv!, top(u + du!, -x + dv!)]), up, colour);
  if (near) for (const [x, y, w] of letters([0.26, 0.58, 0.64, 0.5, 0.66, 0.65, 0.62, 0.34], 0.76, 0.138, 0.046)) mark(x, sheet.from + y, w, 0.07, (u, v) => side(u) + arc(v) + 0.032, shade(worn, 0.92));
  // The desk before the front tablet, with the plaque of 1969 and a small oval one.
  const desk = (u: number): number => lerp(DESK.high, DESK.low, (u - to) / (DESK.to - to)), lip = 0.12;
  const block = (u0: number, u1: number, w: number, y0: (u: number) => number, y1: (u: number) => number, colour: Color): void => {
    f.face([[u0, -w, y1(u0)], [u1, -w, y1(u1)], [u1, w, y1(u1)], [u0, w, y1(u0)]], up, colour);
    f.face([[u0, -w, y0(u0)], [u1, -w, y0(u1)], [u1, w, y0(u1)], [u0, w, y0(u0)]], [0, 0, -1], colour);
    f.face([[u1, -w, y0(u1)], [u1, w, y0(u1)], [u1, w, y1(u1)], [u1, -w, y1(u1)]], [1, 0, 0], colour);
    f.face([[u0, -w, y0(u0)], [u0, w, y0(u0)], [u0, w, y1(u0)], [u0, -w, y1(u0)]], [-1, 0, 0], colour);
    for (const s of [1, -1]) f.face([[u0, s * w, y0(u0)], [u1, s * w, y0(u1)], [u1, s * w, y1(u1)], [u0, s * w, y1(u0)]], [0, s, 0], colour);
  };
  block(to - 0.1, DESK.to - 0.07, DESK.half - 0.07, () => 2 * STEP - 0.1, (u) => desk(u) - lip, shade(granite, 0.92));
  block(to - 0.1, DESK.to, DESK.half, (u) => desk(u) - lip, desk, shade(granite, 1.04));
  block(to + 0.36, DESK.to - 0.08, 0.72, desk, (u) => desk(u) + 0.03, new Color(PLAQUE));
  if (!near) return;
  const copper = new Color('#7d5140');
  f.face(range(12).map((i): P3 => { const u = to + 0.19 + 0.09 * cos((PI * i) / 6); return [u, 0.2 * sin((PI * i) / 6), desk(u) + 0.02]; }), up, copper);
  for (const [x, y, w] of letters([0.42, 0.6, 0.62, 0.6, 0.62, 0.5], to + 0.45, 0.088, 0.045)) mark(x, y, w, 0.04, (u) => desk(u) + 0.036, new Color(PATINA));
}

// --- The plaza ----------------------------------------------------------------------------------------------------------
/** What of a convex outline lies in a triangle, both wound the same way. */
function within(ring: readonly XZ[], corners: readonly XZ[]): XZ[] {
  let out = [...ring];
  corners.forEach((a, k) => {
    const b = corners[(k + 1) % corners.length]!, side = (p: XZ): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    out = out.flatMap((p, i) => {
      const q = out[(i + 1) % out.length]!, s = side(p), t = side(q), cut: XZ[] = s >= 0 === t >= 0 ? [] : [[lerp(p[0], q[0], s / (s - t)), lerp(p[1], q[1], s / (s - t))]];
      return s >= 0 ? [p, ...cut] : cut;
    });
  });
  return out;
}

function plaza(ctx: PartContext, outline: readonly XZ[], y: number, colour: Color, under: (p: XZ) => boolean, near: boolean): void {
  const b = ctx.builder, ring = cleanRing(outline);
  if (!ring) return;
  // Its edge runs out over the walks round it, so that nobody sees or feels a step.
  const edge = ring.map((p, i) => insetPoint(ring[(i + ring.length - 1) % ring.length]!, p, ring[(i + 1) % ring.length]!, -EDGE));
  ring.forEach(([ax, az], i) => {
    const k = (i + 1) % ring.length, [bx, bz] = ring[k]!, [cx, cz] = edge[k]!, [dx, dz] = edge[i]!, below: Vec3 = [(ax + bx) / 2, y - 9, (az + bz) / 2];
    addOutward(b, [ax, y + PAD, az], [bx, y + PAD, bz], [cx, y - 0.01, cz], colour, below);
    addOutward(b, [ax, y + PAD, az], [cx, y - 0.01, cz], [dx, y - 0.01, dz], colour, below);
  });
  if (!near) { b.addRoof(ring, [], y + PAD, colour); return; }
  const flat = (points: readonly XZ[], c: Color): void => {
    for (let i = 1; i + 1 < points.length; i++) {
      const [p, q, r] = [points[0]!, points[i]!, points[i + 1]!], area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      if (abs(area) < 1e-6) continue;
      const [s, t] = area < 0 ? [q, r] : [r, q];
      b.addTriangle([p[0], y + PAD, p[1]], [s[0], y + PAD, s[1]], [t[0], y + PAD, t[1]], c);
    }
  };
  const triangles = ShapeUtils.triangulateShape(ring.map(([x, z]) => new Vector2(x, z)), []).map((t) => {
    const [p, q, r] = t.map((i) => ring[i]!) as [XZ, XZ, XZ];
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0 ? [p, q, r] : [p, r, q];
  });
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), r = HEXAGON / sqrt(3), row = 1.5 * r;
  for (let j = 0; min(...zs) - r + j * row < max(...zs) + r; j++) for (let i = 0; min(...xs) + i * HEXAGON < max(...xs) + HEXAGON; i++) {
    const x = min(...xs) + (i + (j % 2) / 2) * HEXAGON, z = min(...zs) - r + j * row;
    const hexagon = range(6).map((k): XZ => [x + r * sin((k * PI) / 3), z - r * cos((k * PI) / 3)]);
    if (hexagon.every(under)) continue;
    const c = shade(colour, 0.86 + 0.24 * chance(i, j + 100));
    // Near the edge a stone is cut to the outline, a triangle of it at a time.
    if ([...hexagon, ...range(6).map((k): XZ => [x + 1.4 * r * sin((k * PI) / 3 + 0.5), z - 1.4 * r * cos((k * PI) / 3 + 0.5)])].every((p) => pointInRing(p, ring))) flat(hexagon, c);
    else for (const t of triangles) flat(within(hexagon, t), c);
  }
}

function draw(spec: Spec, ctx: PartContext, near: boolean): void {
  const { platform: along = 0, across = along } = spec;
  if (problems(spec).length > 0) return;
  const ground = spec.y !== undefined ? ctx.rb.baseY + spec.y : groundAt(ctx, spec.at), centre = ctx.at(spec.at);
  const f = frameAt(ctx, centre, ground, spec.facing), granite = ctx.colour(spec, 'wall');
  if (along > 0) platform(f, along, across, granite, spec, near);
  if (spec.plaza) {
    const s = sin(spec.facing * RAD), c = cos(spec.facing * RAD);
    const under = ([x, z]: XZ): boolean => { const dx = x - centre[0], dz = z - centre[1]; return along > 0 && hypot((s * dx - c * dz) / (along - 0.1), (c * dx + s * dz) / (across - 0.1)) < 1; };
    plaza(ctx, spec.plaza.map(ctx.at), ground, new Color(spec.paving ?? DEFAULT_PAVING), under, near);
  }
  const foot = along > 0 ? SLAB.top : -SINK / 6;
  pedestal(f, foot, new Color(spec.pedestal ?? DEFAULT_PEDESTAL), near);
  const bronze = new Color(spec.bronze ?? DEFAULT_BRONZE), patina = new Color(PATINA);
  // Rubbed dark metal; the rain leaves a green bloom on what lies open to the sky, dirt stays in the folds.
  f.skin(near ? edwardNear() : edwardFar(), foot + PEDESTAL_HEIGHT, (n, open, i) =>
    shade(bronze, (0.68 + 0.36 * open) * (0.97 + 0.06 * chance(i, 5))).lerp(patina, 0.42 * max(0, n[2] - 0.3) * open));
}

function problems(spec: Spec): string[] {
  const out = pointFields(spec, ['at']);
  if (!finite(spec.facing)) out.push(`facing ${String(spec.facing)} must be a bearing in degrees`);
  if (spec.y !== undefined && !finite(spec.y)) out.push(`y ${String(spec.y)} must be a number`);
  if (spec.platform !== undefined && !(finite(spec.platform) && spec.platform >= MIN_PLATFORM)) out.push(`platform ${String(spec.platform)} must be at least ${MIN_PLATFORM} m`);
  if (spec.across !== undefined && !(finite(spec.across) && spec.across >= MIN_ACROSS)) out.push(`across ${String(spec.across)} must be at least ${MIN_ACROSS} m`);
  if (spec.plaza !== undefined) out.push(...pointListFields(spec, ['plaza']));
  for (const name of ['beds', 'paving', 'pedestal', 'bronze'] as const) if (spec[name] !== undefined && !isColour(spec[name])) out.push(`${name} ${String(spec[name])} must be a #rrggbb colour`);
  return out;
}

export default {
  type: 'equestrianStatue',
  build: (spec, ctx) => draw(spec, ctx, true),
  // The same forms in coarse cells, without the reliefs and the joints; people bump into this one too.
  buildFar: (spec, ctx) => draw(spec, ctx, false),
  check: (spec) => problems(spec),
  // It stands on the ground away from the building (a park, a square), so its point is not held to the footprint.
  points: () => [],
} satisfies PartDef<'equestrianStatue'>;
