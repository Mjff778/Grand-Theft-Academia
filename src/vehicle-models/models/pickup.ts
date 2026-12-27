/**
 * A generic crew-cab pickup truck: four doors, a short open bed, a tall upright grille and a raised ride height.
 *
 * Seen: the team's brief for a mid-size crew cab (about 5.4 m long, 1.94 m across the body, 1.86 m roof, 1.28–1.30 m
 * bed rails, 3.45 m wheelbase, 0.39 m tyres, a bed open behind the cab between the wheel wells), and the finished
 * sedans and SUVs in this folder: lofted lower body and cabin, wrapped lamps, dark arch cladding, a one-piece far body.
 * Not read off a reference photograph, and no make's face or badge is copied: the grille, the bar through it and the
 * house emblem are our own.
 * Guessed: the exact depths of the wheel arches and bed tub, the wheel humps, the rear overhang and bumper steps, the
 * headlamp and tail lamp profiles, the mirrors and handles, and the underside. The proportions follow the brief.
 */
import { CircleGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { archEdge, archLines, both, emblem, heightOn as surfaceHeight, lineAt, pair, SIDES, wheelWell, type Arches, type Side } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import { BODY_PAINT } from '../paint.ts';
import { box, merged, painted, plate, roundedBox, split, tube } from '../shapes.ts';
import { steelWheel } from '../truck-parts.ts';

// ---- The pickup's measurements (m) -------------------------------------------------------------

const FRONT = 1.70;
const REAR = -1.75;
const WHEEL_R = 0.39;
/** The middle of a wheel across the car. */
const TRACK = 0.86;
const ARCHES: Arches = { axles: [REAR, FRONT], y: 0.43, r: 0.46 };
/** The gap the loft leaves between the arch edge and the next grid line (m). */
const BESIDE = 0.004;
const SILL = 0.32;
/** The flat face of the nose: the grille, lamps and bumper stand on it. */
const NOSE = 2.64;
/** The back of the body, under the tailgate. */
const TAIL_END = -2.64;
/** The bed's opening: the body's top is cut away between these x. */
const BED_TAIL = -2.60;
const BED_FRONT = -0.80;
const BED_FLOOR = 0.64;
/** Half the width inside the bed's inner walls. */
const BED_HALF = 0.77;
const BED_RAIL = 1.30;
const CAB_BACK = -0.74;
const DOOR_FRONT = 1.14;
const DOOR_SPLIT = 0.14;
const DOOR_BACK = -0.68;
/** The tailgate's outer face. */
const GATE = -2.66;

// ---- Surfaces and their colours ----------------------------------------------------------------

/** The bodywork is the paint the player chooses; the rest are fixed. */
const BODY = BODY_PAINT;
const BLACK = '#16181a';
const CLADDING = '#1b1d1f';
const DARK = '#0c0d0e';
const GAP = '#0a0b0c';
const GLASS_FAR = '#0b0f13';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#f4f7f9';
const HOUSING = '#1d2226';
const CHAMBER = '#6d757c';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAIL_DARK = '#5c0d11';
const LINER = '#17191b';
const RIB = '#242830';
const ALLOY = '#7c8186';
const SKID = '#8d9297';
const GRILLE = '#08090a';
const SLAT = '#2b2f33';
const TIE = '#2a2d30';

type P2 = readonly [number, number];

/** t where the body's side reaches `y`, by default up to the shoulder (point 4). */
const heightOn = (s: LoftSurface, x: number, y: number, upTo = BELT): number => surfaceHeight(s, x, y, upTo);

const at = (body: LoftSurface, x: number, y: number, upTo = 7): P2 => [x, heightOn(body, x, y, upTo)];

/** A flat grid of quads at `x`, facing the nose (1) or the tail (−1), coloured cell by cell. */
function flatCells(x: number, dir: -1 | 1, rows: readonly (readonly P2[])[], hex: (row: number, column: number) => string): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (let r = 0; r + 1 < rows.length; r++) {
    for (let k = 0; k + 1 < rows[r]!.length; k++) {
      const row = rows[r]!, next = rows[r + 1]!;
      out.push(plate([row[k]!, row[k + 1]!, next[k + 1]!, next[k]!], x, dir, hex(r, k)));
    }
  }
  return out;
}

// ---- The lower body and the cabin --------------------------------------------------------------

/** Point indices in a body section. */
const CHAR = 2;
const BELT = 4;
const CREASE = 5;

/** Half a body section at `x`: bottom edge, the widest line at `char`, the shoulder at `belt`, and the top. */
const bodySection = (x: number, w: number, sill: number, char: number, belt: number, crease: number, top: number, low = 0.04): Section => ({
  x,
  points: [
    [w - low - 0.06, sill],
    [w - low * 0.5 - 0.012, sill + (char - sill) * 0.45],
    [w, char],
    [w - 0.02, char + (belt - char) * 0.55],
    [w - 0.045, belt - 0.016],
    [w - 0.13, crease],
    [w * 0.4, (crease + top) / 2 + 0.002],
    [0, top],
  ],
});

/**
 * From the tail forward: the rounded rear corner; the slab-sided bed under the rails; the rail rising into the cab's
 * shoulder behind the cab; the shoulder level under the doors; a short hood falling a little to the tall upright nose.
 */
const BODY_SECTIONS: readonly Section[] = [
  bodySection(TAIL_END, 0.90, 0.46, 0.60, 1.17, 1.225, 1.24, 0.02),
  bodySection(-2.632, 0.918, 0.44, 0.67, 1.19, 1.232, 1.245, 0.02),
  bodySection(-2.615, 0.934, 0.42, 0.77, 1.205, 1.238, 1.25, 0.03),
  bodySection(-2.59, 0.94, 0.40, 0.87, 1.215, 1.242, 1.253, 0.03),
  bodySection(-2.56, 0.94, 0.38, 0.94, 1.225, 1.246, 1.256, 0.04),
  bodySection(-2.45, 0.94, 0.34, 0.99, 1.235, 1.25, 1.26, 0.04),
  bodySection(-2.20, 0.94, SILL, 1.00, 1.24, 1.253, 1.262),
  bodySection(-1.75, 0.94, SILL, 1.00, 1.24, 1.253, 1.262),
  bodySection(-1.20, 0.94, SILL, 1.00, 1.24, 1.253, 1.262),
  bodySection(-0.86, 0.94, SILL, 1.00, 1.24, 1.253, 1.262),
  // The bed's front: a short ramp up to the cab's shoulder.
  bodySection(BED_FRONT, 0.94, SILL, 1.00, 1.24, 1.255, 1.265),
  bodySection(-0.78, 0.94, SILL, 1.00, 1.25, 1.268, 1.278),
  bodySection(-0.76, 0.94, SILL, 1.00, 1.26, 1.285, 1.298),
  bodySection(CAB_BACK, 0.94, SILL, 1.00, 1.275, 1.30, 1.315),
  // The cab's shoulder, level under the doors.
  bodySection(-0.30, 0.94, SILL, 1.005, 1.28, 1.31, 1.325),
  bodySection(0.30, 0.94, SILL, 1.005, 1.28, 1.31, 1.325),
  bodySection(0.85, 0.94, SILL, 1.005, 1.28, 1.308, 1.322),
  bodySection(1.15, 0.94, SILL, 1.00, 1.275, 1.30, 1.314),
  bodySection(1.38, 0.935, SILL, 0.99, 1.27, 1.292, 1.305),
  // The hood, and the nose where the grille stands.
  bodySection(1.62, 0.935, SILL, 0.98, 1.265, 1.288, 1.30),
  bodySection(1.90, 0.932, SILL, 0.97, 1.245, 1.27, 1.285),
  bodySection(2.15, 0.925, 0.33, 0.96, 1.22, 1.248, 1.265),
  bodySection(2.35, 0.915, 0.35, 0.93, 1.195, 1.225, 1.245),
  bodySection(2.48, 0.90, 0.38, 0.88, 1.18, 1.214, 1.24, 0.035),
  bodySection(2.56, 0.885, 0.40, 0.82, 1.17, 1.207, 1.235, 0.03),
  bodySection(2.60, 0.87, 0.41, 0.78, 1.16, 1.20, 1.232, 0.035),
  bodySection(2.625, 0.855, 0.42, 0.74, 1.155, 1.192, 1.228, 0.035),
  bodySection(NOSE, 0.84, 0.42, 0.68, 1.15, 1.185, 1.225, 0.035),
];

/** Half a cabin section: foot on the shoulder, the top of the side glass, the roof's edge, the roof's middle, the centre. */
const cabinSection = (x: number, yFoot: number, yGlass: number, yRail: number, mid: number, top: number): Section => ({
  x,
  points: [[0.872, yFoot], [0.812, yGlass], [0.775, yRail], [0.44, mid], [0, top]],
});

/**
 * The crew cab: an upright rear wall and rear screen behind the back doors, a flat roof, and a raked windscreen down to
 * the cowl at x = 1.34. The rear roof edge sits at the belt, so the rear screen is almost vertical.
 */
const CABIN: readonly Section[] = [
  cabinSection(CAB_BACK, 1.28, 1.29, 1.30, 1.308, 1.313),
  cabinSection(-0.736, 1.28, 1.36, 1.38, 1.392, 1.40),
  cabinSection(-0.724, 1.28, 1.48, 1.52, 1.548, 1.56),
  cabinSection(-0.702, 1.28, 1.60, 1.68, 1.725, 1.745),
  cabinSection(-0.665, 1.28, 1.70, 1.79, 1.838, 1.855),
  cabinSection(-0.60, 1.28, 1.72, 1.80, 1.846, 1.86),
  cabinSection(-0.30, 1.28, 1.725, 1.805, 1.848, 1.86),
  cabinSection(0.10, 1.28, 1.725, 1.805, 1.848, 1.86),
  cabinSection(0.42, 1.28, 1.72, 1.80, 1.845, 1.858),
  cabinSection(0.56, 1.28, 1.70, 1.775, 1.822, 1.838),
  cabinSection(0.66, 1.28, 1.64, 1.70, 1.742, 1.756),
  cabinSection(0.78, 1.28, 1.52, 1.56, 1.588, 1.602),
  cabinSection(0.90, 1.28, 1.40, 1.43, 1.45, 1.462),
  cabinSection(1.02, 1.28, 1.33, 1.35, 1.362, 1.370),
  cabinSection(1.14, 1.28, 1.305, 1.315, 1.322, 1.326),
  cabinSection(1.26, 1.28, 1.292, 1.298, 1.303, 1.306),
  cabinSection(1.32, 1.28, 1.286, 1.29, 1.294, 1.297),
];

/** The body's own grid: arches, doors, the bed's cut, the corners, the cab's ramp and the hood's ends. */
const BODY_EXTRA = [
  ...archLines(ARCHES, BESIDE),
  -2.63, -2.618, -2.6, -2.59, -2.56, -2.45, -0.86, BED_FRONT, -0.78, -0.76, CAB_BACK,
  DOOR_BACK, DOOR_SPLIT, DOOR_FRONT, 0.85, 1.15, 1.38, 1.62, 1.9, 2.15, 2.35, 2.48, 2.56, 2.6, 2.625,
];
/** The cabin's grid: the rear screen's steep rise, the roof's ends and the windscreen's base. */
const CABIN_EXTRA = [-0.736, -0.724, -0.702, -0.665, -0.6, 0.42, 0.56, 0.66, 0.78, 0.9, 1.02, 1.14, 1.26];

/** Where the body's top comes away over the open bed: the inner cells above the rails, between tail and cab. */
const isBedOpening = (x: number, y: number, z: number): boolean => x > BED_TAIL && x < BED_FRONT && y > 0.9 && Math.abs(z) < 0.78;

// ---- Lamps ------------------------------------------------------------------------------------

/** A slim headlamp: a strip on the fender round the front corner onto the nose face beside the grille. */
const HEADLAMP = { low: 1.0, high: 1.12, inner: 0.56 } as const;
/** The back edge of the headlamp on the fender, as (y, x): it leans forward toward the top. */
const HEADLAMP_BACK: readonly P2[] = [[1.0, 2.11], [1.12, 2.19]];

function headlamp(s: LoftSurface, belt: number, top: number, side: Side, lift: number, fine: boolean): BufferGeometry[] {
  const { low, high, inner } = HEADLAMP;
  const ys = fine ? [low, 1.006, 1.026, 1.046, 1.076, 1.104, high] : [low, high];
  // Close together toward the corner, where the fender turns round onto the face.
  const fender = fine ? [0, 0.08, 0.3, 0.55, 0.72, 0.84, 0.92, 0.97, 1] : [0, 1];
  const rows = ys.map((y) => {
    const back = lineAt(HEADLAMP_BACK, y);
    return fender.map((u) => {
      const x = back + (NOSE - back) * u;
      return [x, heightOn(s, x, y, belt)] as const;
    });
  });
  const row = (r: number): string => (fine ? [HOUSING, REFLECTOR, LENS, CHAMBER, LENS, HOUSING][r]! : LENS);
  const rim = (r: number): boolean => fine && (r === 0 || r === ys.length - 2);
  const strip = s.sheet(rows, side, lift, (r, k) => (rim(r) || k === 0 ? HOUSING : k === 1 ? AMBER : row(r)));
  // The face: from the corner's edge in toward the grille, the same rows, the same colours.
  const edge = (y: number): number => s.point(NOSE, heightOn(s, NOSE, y, top), 1).z;
  const faceRows = ys.map((y) => (fine ? [[inner, y], [inner + 0.06, y], [0.71, y], [edge(y), y]] : [[inner, y], [edge(y), y]]) as P2[]);
  const face = flatCells(NOSE + 0.006, 1, faceRows, (r, k) => (rim(r) || k === 0 ? HOUSING : row(r)));
  return [strip, ...face];
}

/** A tall tail lamp: a red block on the bed's rear quarter wrapping round the corner beside the tailgate. */
const TAILLAMP = { low: 0.80, high: 1.14, inner: 0.77 } as const;
/** The front edge of the tail lamp on the side, as (y, x): it leans forward toward the top. */
const TAILLAMP_FRONT: readonly P2[] = [[0.80, -2.44], [0.97, -2.40], [1.14, -2.34]];

function taillamp(s: LoftSurface, belt: number, top: number, side: Side, lift: number, fine: boolean): BufferGeometry[] {
  const { low, high, inner } = TAILLAMP;
  // A white reversing lamp at the foot, red above it with a darker bar across.
  const ys = fine ? [low, 0.808, 0.89, 0.905, 0.99, 1.005, 1.128, 1.14] : [low, high];
  const quarter = fine ? [0, 0.08, 0.35, 0.65, 0.82, 0.92, 0.97, 1] : [0, 1];
  const rows = ys.map((y) => {
    const front = lineAt(TAILLAMP_FRONT, y);
    return quarter.map((u) => {
      const x = front + (TAIL_END - front) * u;
      return [x, heightOn(s, x, y, belt)] as const;
    });
  });
  const row = (r: number): string => (fine ? [HOUSING, REFLECTOR, TAIL_DARK, TAIL, TAIL_DARK, TAIL, HOUSING][r]! : TAIL);
  const rim = (r: number): boolean => fine && (r === 0 || r === ys.length - 2);
  const strip = s.sheet(rows, side, lift, (r, k) => (rim(r) || k === 0 ? HOUSING : row(r)));
  const edge = (y: number): number => s.point(TAIL_END, heightOn(s, TAIL_END, y, top), 1).z;
  const faceRows = ys.map((y) => (fine ? [[edge(y), y], [0.84, y], [0.81, y], [inner, y]] : [[edge(y), y], [inner, y]]) as P2[]);
  const face = flatCells(TAIL_END - 0.006, -1, faceRows, (r, k) => (rim(r) || k === faceRows[0]!.length - 2 ? HOUSING : row(r)));
  return [strip, ...face];
}

// ---- The near body -----------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const body = new LoftSurface(BODY_SECTIONS, {
    along: 15, across: 3, creases: [CHAR, CREASE], bottom: { edge: archEdge(ARCHES), upTo: CHAR }, extraX: BODY_EXTRA,
  });
  const cabin = new LoftSurface(CABIN, { along: 18, across: 2, extraX: CABIN_EXTRA });
  const side = (b: LoftSurface, x: number, y: number, upTo = 7): P2 => [x, heightOn(b, x, y, upTo)];

  // 1. Body and roof. The bed's top comes away; its tub is built below.
  const [, shell] = split(body.geometry(() => BODY), isBedOpening);
  parts.paint.push(shell, cabin.geometry(() => BODY));

  // 2. Glass: windscreen, upright rear screen, the doors', the quarter light behind the back door.
  const pane = (back: P2, front: P2, s: Side, columns: number) => cabin.slanted(0.1, back, 0.95, front, s, 0.005, columns, 2);
  for (const s of SIDES) {
    parts.glass.push(
      painted(cabin.patch(0.60, 1.27, 2.05, 4, s, 0.005)),
      painted(cabin.patch(-0.739, -0.665, 2.02, 4, s, 0.005)),
      pane([0.18, 1.00], [0.18, 0.66], s, 6),
      pane([-0.33, 0.10], [-0.29, 0.10], s, 5),
      pane([-0.64, -0.43], [-0.60, -0.43], s, 3),
    );
    // Black pillars: between the doors, and between the rear door's glass and its quarter light.
    parts.trim.push(cabin.strip([[DOOR_SPLIT, 0.06], [DOOR_SPLIT, 1.0]], s, 0.094, 0.007, BLACK));
    parts.trim.push(cabin.strip([[-0.38, 0.06], [-0.38, 1.0]], s, 0.11, 0.007, BLACK));
    // Black mouldings over and under the side glass.
    parts.trim.push(cabin.strip([[0.86, 1.0], [-0.66, 1.0]], s, 0.016, 0.0075, BLACK), cabin.strip([[0.84, 0.06], [-0.68, 0.06]], s, 0.022, 0.0075, BLACK));
  }
  // The cowl and its two wipers.
  parts.trim.push(...both((s) => painted(cabin.patch(1.255, 1.315, 1.75, 4, s, 0.004), BLACK)));
  for (const z of [-0.02, 0.5]) parts.trim.push(tube([[1.3, 1.312, z - 0.46], [1.29, 1.314, z], [1.28, 1.316, z + 0.06]], 0.008, BLACK, 4, 4));

  // 3. Gaps: doors, hood, fuel door (right).
  for (const s of SIDES) {
    parts.trim.push(body.strip([side(body, DOOR_FRONT, 0.47), [DOOR_FRONT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([side(body, DOOR_SPLIT, 0.47), [DOOR_SPLIT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([side(body, DOOR_BACK, 0.47), [DOOR_BACK, BELT - 0.03]], s, 0.007, 0.004, GAP));
    // The hood shut line: along the fender's shoulder and across the nose's top.
    parts.trim.push(body.strip([[1.44, BELT + 0.18], [1.9, BELT + 0.22], [2.24, CREASE + 0.26], [2.46, CREASE + 0.32], [2.58, CREASE + 0.38], [2.625, 6.2], [2.63, 7]], s, 0.006, 0.003, GAP));
  }
  const fuel = [side(body, -1.16, 0.86), side(body, -1.16, 1.02), side(body, -1.02, 1.02), side(body, -1.02, 0.86)];
  fuel.forEach((from, i) => parts.trim.push(body.strip([from, fuel[(i + 1) % 4]!], 1, 0.005, 0.003, GAP)));

  // 4. Black cladding: sills, lower bumpers, arch mouldings and running boards.
  for (const s of SIDES) {
    parts.trim.push(painted(body.patch(REAR + ARCHES.r + BESIDE, FRONT - ARCHES.r - BESIDE, 0, heightOn(body, 0, 0.46, BELT), s, 0.01), CLADDING));
    parts.trim.push(painted(body.patch(FRONT + ARCHES.r + BESIDE, NOSE, 0, heightOn(body, 2.3, 0.46, BELT), s, 0.008), CLADDING));
    parts.trim.push(painted(body.patch(TAIL_END, REAR - ARCHES.r - BESIDE, 0, heightOn(body, -2.35, 0.50, BELT), s, 0.008), CLADDING));
    for (const axle of ARCHES.axles) {
      const r = ARCHES.r + 0.03;
      const ring = Array.from({ length: 13 }, (_, k) => (k * Math.PI) / 12).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCHES.y + r * Math.sin(a);
        return [x, y, s * (body.point(x, heightOn(body, x, y), 1).z - 0.018)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.trim.push(tube([[start[0], SILL + 0.06, start[2]], ...ring, [foot[0], SILL + 0.06, foot[2]]], 0.045, CLADDING, 16, 4));
    }
    parts.trim.push(roundedBox([-0.02, 0.295, s * 0.905], [1.95, 0.055, 0.13], 0.02, CLADDING));
  }

  // 5. The bed: a dark tub, wheel humps, ribs, tie-downs, rails and the tailgate.
  const tubeHalf = BED_HALF + 0.04;
  parts.trim.push(box([-1.69, 0.6, 0], [1.8, 0.08, 2 * BED_HALF], LINER));
  parts.trim.push(box([-1.69, 0.94, 0], [1.78, 0.6, 0.04], LINER).translate(0, 0, tubeHalf), box([-1.69, 0.94, 0], [1.78, 0.6, 0.04], LINER).translate(0, 0, -tubeHalf));
  parts.trim.push(box([-0.78, 0.94, 0], [0.04, 0.6, 2 * BED_HALF + 0.04], LINER));
  for (const z of [-0.6, -0.38, -0.13, 0.13, 0.38, 0.6]) parts.trim.push(box([-1.7, 0.655, z], [1.58, 0.032, 0.035], RIB));
  for (const s of SIDES) parts.trim.push(roundedBox([-1.75, 0.8, s * 0.69], [0.88, 0.34, 0.16], 0.05, LINER));
  // The tailgate: a flat-topped panel across the bed's back, with its liner, handle and our emblem.
  parts.paint.push(roundedBox([-2.62, 0.95, 0], [0.08, 0.65, 2 * BED_HALF], 0.03, BODY));
  parts.trim.push(box([-2.58, 0.95, 0], [0.03, 0.62, 2 * BED_HALF + 0.03], LINER));
  parts.trim.push(box([-2.663, 1.15, 0], [0.008, 0.07, 1.0], GAP));
  parts.chrome.push(roundedBox([-2.672, 1.15, 0], [0.012, 0.028, 0.34], 0.008));
  const rearBadge = emblem(0, 0.94);
  const flip = (g: BufferGeometry): BufferGeometry => g.rotateY(Math.PI).translate(GATE, 0, 0);
  parts.chrome.push(...rearBadge.chrome.map(flip));
  parts.trim.push(...rearBadge.trim.map(flip));
  for (const s of SIDES) {
    // The dark seam between the tailgate and the corner post.
    parts.trim.push(box([-2.657, 0.94, s * 0.79], [0.01, 0.6, 0.04], GAP));
    // Tie-down cleats on the rails.
    for (const x of [-2.25, -1.0]) parts.trim.push(box([x, 1.313, s * 0.835], [0.09, 0.03, 0.06], TIE));
  }
  // Rail caps: front, sides and the tailgate's, all meeting at square joints.
  parts.trim.push(roundedBox([-0.79, 1.26, 0], [0.08, 0.08, 1.8], 0.02, CLADDING));
  parts.trim.push(roundedBox([-1.69, 1.26, 0.835], [1.72, 0.08, 0.13], 0.02, CLADDING), roundedBox([-1.69, 1.26, -0.835], [1.72, 0.08, 0.13], 0.02, CLADDING));
  parts.trim.push(roundedBox([-2.61, 1.26, 0], [0.13, 0.08, 1.8], 0.02, CLADDING));

  // 6. The nose: bumper and valance, grille with a body-colour bar and our emblem, the plate, fog lamps, headlamps.
  parts.paint.push(roundedBox([2.665, 0.57, 0], [0.07, 0.26, 1.8], 0.03, BODY));
  parts.trim.push(roundedBox([2.66, 0.39, 0], [0.06, 0.13, 1.62], 0.02, CLADDING), roundedBox([2.695, 0.385, 0], [0.03, 0.075, 0.52], 0.012, SKID));
  parts.trim.push(plate([[-0.55, 0.72], [0.55, 0.72], [0.58, 0.78], [0.58, 1.1], [0.56, 1.16], [-0.56, 1.16], [-0.58, 1.1], [-0.58, 0.78]], NOSE + 0.001, 1, GRILLE));
  for (const y of [0.78, 0.84, 1.04, 1.1]) parts.trim.push(box([NOSE + 0.006, y, 0], [0.01, 0.022, 1.02], SLAT));
  parts.paint.push(roundedBox([NOSE + 0.012, 0.94, 0], [0.026, 0.085, 1.08], 0.01, BODY));
  const badge = emblem(NOSE + 0.02, 0.94);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  parts.trim.push(box([2.7, 0.58, 0], [0.008, 0.185, 0.34], '#17191b'), box([2.704, 0.58, 0], [0.012, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    parts.lamp.push(roundedBox([2.701, 0.55, s * 0.68], [0.012, 0.08, 0.18], 0.02, '#17191b'), roundedBox([2.703, 0.55, s * 0.68], [0.014, 0.055, 0.14], 0.02, LENS));
    parts.lamp.push(...headlamp(body, BELT, 7, s, 0.006, true));
  }

  // 7. The tail: bumper with its step pad and valance, plate, reflectors, tail lamps.
  parts.paint.push(roundedBox([-2.67, 0.525, 0], [0.08, 0.21, 1.86], 0.03, BODY));
  parts.trim.push(roundedBox([-2.66, 0.375, 0], [0.06, 0.1, 1.6], 0.02, CLADDING), roundedBox([-2.67, 0.642, 0], [0.1, 0.034, 1.06], 0.012, CLADDING));
  parts.trim.push(box([-2.712, 0.53, 0], [0.008, 0.185, 0.34], '#17191b'), box([-2.716, 0.53, 0], [0.012, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    parts.lamp.push(roundedBox([-2.713, 0.5, s * 0.72], [0.008, 0.03, 0.12], 0.004, TAIL));
    parts.lamp.push(...taillamp(body, BELT, 7, s, 0.006, true));
  }

  // 8. Mirrors and door handles.
  for (const s of SIDES) {
    parts.paint.push(roundedBox([0.84, 1.32, s * 0.95], [0.16, 0.13, 0.17], 0.05, BODY, 2));
    parts.trim.push(roundedBox([0.88, 1.26, s * 0.9], [0.1, 0.06, 0.08], 0.014, BLACK));
    parts.chrome.push(box([0.758, 1.32, s * 0.96], [0.006, 0.1, 0.14]));
    for (const x of [0.46, -0.42]) {
      const z = body.point(x, heightOn(body, x, 1.15), 1).z;
      parts.paint.push(roundedBox([x, 1.15, s * (z + 0.016)], [0.2, 0.032, 0.022], 0.011, BODY));
      parts.trim.push(box([x, 1.15, s * (z - 0.002)], [0.22, 0.048, 0.01], GAP));
    }
  }

  // 9. Underneath: the floor, the overhangs' trays and the wheel wells.
  const tray = (x0: number, x1: number, y: number, width: number) => box([(x0 + x1) / 2, y, 0], [x1 - x0, 0.03, width], DARK);
  parts.trim.push(box([-0.28, 0.33, 0], [4.66, 0.03, 1.74], DARK));
  parts.trim.push(tray(2.0, 2.62, 0.37, 1.7), tray(-2.63, -2.2, 0.39, 1.72));
  for (const axle of ARCHES.axles) parts.trim.push(...wheelWell(ARCHES, axle, 0.55, 0.86, 0.3, DARK).flatMap(pair));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][])
    .filter(([, list]) => list.length > 0)
    .map(([surface, list]) => [surface, merged(list, `pickup ${surface}`)]));
}

// ---- The far body ------------------------------------------------------------------------------

/** One vertex-coloured mesh: the same silhouette as the near body, the open bed, the lamps, the mirrors and the wheels. */
function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick(BODY_SECTIONS, [0, CHAR, BELT, 7]), {
    along: 1, across: 1, creases: [1, 2],
    extraX: [-2.62, BED_TAIL, -2.56, -2.45, -2.2, -1.73, -1.2, -0.86, BED_FRONT, -0.76, CAB_BACK, -0.3, 0.3, 0.85, 1.15, 1.38, 1.9, 2.15, 2.35, 2.5, 2.6, 2.63],
  });
  const cabin = new LoftSurface(pick(CABIN, [0, 1, 2, 4]), {
    along: 1, across: 1,
    extraX: [-0.68, -0.66, -0.6, -0.3, 0.1, 0.5, 0.64, 0.9, 1.0, 1.1, 1.28],
  });
  const [, shell] = split(body.geometry((x, t) => {
    const y = body.point(x, t, 1).y;
    return t < 1 && y < (x < -2.2 ? 0.5 : 0.46) ? CLADDING : BODY;
  }), isBedOpening);
  const parts: BufferGeometry[] = [
    shell,
    cabin.geometry((x, t) => {
      if (t < 1) return x > -0.66 && x < 1.0 ? GLASS_FAR : BODY;
      return t > 2 && (x > 0.64 || x < -0.68) ? GLASS_FAR : BODY;
    }),
  ];
  for (const s of SIDES) {
    parts.push(...headlamp(body, 2, 3, s, 0.012, false), ...taillamp(body, 2, 3, s, 0.012, false));
    parts.push(box([0.84, 1.32, s * 0.95], [0.16, 0.13, 0.17], BODY));
    for (const axle of ARCHES.axles) {
      const arch = new CircleGeometry(ARCHES.r + 0.06, 4, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), CLADDING).translate(axle, ARCHES.y, s * 0.945));
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.24, 8).rotateX(Math.PI / 2), '#1b1c1e').translate(axle, WHEEL_R, s * TRACK));
      const cap = painted(new CircleGeometry(0.2, 6), '#80858a');
      parts.push((s === 1 ? cap : cap.rotateY(Math.PI)).translate(axle, WHEEL_R, s * (TRACK + 0.121)));
    }
  }
  // The bed: floor, inner walls, the front wall and the tailgate. The far body's rails are body colour.
  parts.push(
    box([-1.69, 0.615, 0], [1.8, 0.05, 2 * BED_HALF], LINER),
    box([-1.69, 0.95, 0.79], [1.78, 0.62, 0.04], LINER), box([-1.69, 0.95, -0.79], [1.78, 0.62, 0.04], LINER),
    box([-0.78, 0.95, 0], [0.04, 0.62, 2 * BED_HALF + 0.04], LINER),
  );
  // Rail caps: two dark strips along the bed's sides, covering the cut top edge and meeting the tailgate's shoulders.
  parts.push(
    box([-1.69, 1.25, 0.835], [1.72, 0.1, 0.13], CLADDING), box([-1.69, 1.25, -0.835], [1.72, 0.1, 0.13], CLADDING),
  );
  // Nose and tail furniture: bumpers, plates, grille and the step pad.
  parts.push(
    box([2.665, 0.57, 0], [0.07, 0.26, 1.8], BODY), box([2.675, 0.39, 0], [0.06, 0.13, 1.62], CLADDING),
    box([2.704, 0.58, 0], [0.012, 0.155, 0.31], PLATE),
    box([NOSE + 0.008, 0.94, 0], [0.016, 0.44, 1.06], GRILLE),
    box([-2.67, 0.525, 0], [0.08, 0.21, 1.86], BODY), box([-2.675, 0.375, 0], [0.06, 0.1, 1.6], CLADDING),
    box([-2.67, 0.642, 0], [0.1, 0.034, 1.06], CLADDING),
    box([-2.716, 0.53, 0], [0.012, 0.155, 0.31], PLATE),
  );
  return merged(parts, 'far pickup');
}

// ---- The wheel ---------------------------------------------------------------------------------

/** A 6-hole steel wheel with a chrome cap, and a chunky tyre: 0.39 m radius, 0.24 m wide. */
function wheel(): VehicleParts {
  const w = steelWheel(WHEEL_R, { hex: ALLOY, holes: 6 });
  return w;
}

export default function pickup(): VehicleModel {
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return { kind: 'pickup', near: nearBody(), wheel: wheel(), axles, far: farBody(), lettering: [], lenses: null, lightBar: null, paintable: true };
}
