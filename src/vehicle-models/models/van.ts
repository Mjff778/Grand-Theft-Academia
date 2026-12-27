/**
 * A generic high-roof delivery van of no make in particular: 5.90 m long, 2.10 m wide, 2.58 m tall, 3.60 m wheelbase
 * (1.06 m front overhang, 1.12 m rear). A tall, nearly upright cargo box with a short, sloped hood and a steeply raked
 * windscreen in front; the roof runs flat from the windscreen to the rear and rounds down over the shoulders; cab glass
 * only (windscreen and front door windows, and two small windows in the barn doors); dark bumpers, sills, arch mouldings
 * and door handles; steel wheels on 0.39 m tyres; a sliding door with its track on the right side; two barn doors with
 * a centre seam and dark handles at the back.
 *
 * Fixed livery, not a paint colour: an off-white body over a dark blue lower band that wraps round the nose and the
 * barn doors, with CITY and PARCEL stacked in dark blue on both cargo sides beside a small parcel-box mark.
 *
 * Seen (other vehicles of the same set and the class of van they belong to, 2026-12-17): high-roof Transit/Sprinter
 * type vans from the side, front, rear and three-quarter; no particular van was copied. Guessed: every measurement
 * (the loft sections, the wheel arches, the windscreen's rake, the blue band's height, the lettering's and mark's
 * sizes and how far they stand off the side), the underside and the wheel wells, and the shapes of the nose and tail
 * details.
 */
import { CircleGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import {
  archEdge, archLines, emblem, heightOn as surfaceHeight, lineAt, pair, SIDES, wheelWell, type Arches, type Side,
} from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, Lettering, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import {
  box, merged, mirrored, panel, painted, plate, roundedBox, roundedRect, tube, wordPatch,
} from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';
import { rect, steelWheel } from '../truck-parts.ts';

// ---- Colours: the livery and the fittings -------------------------------------------------------

/** The body: off-white over a dark blue lower band. */
const WHITE = '#eef0f1';
const BLUE = '#1c3a5e';
const BLACK = '#16181a';
const CLADDING = '#1b1d1f';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const RAIL = '#2a2d30';
const HANDLE = '#25282b';
const GLASS_FAR = '#0b0f13';
const RUBBER = '#1b1c1e';
const ALLOY = '#aeb2b5';
const CAP = '#7d8287';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#f4f7f9';
const HOUSING = '#1d2226';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAIL_DARK = '#5c0d11';
const GRILLE = '#141618';
const SLAT = '#2f3337';
const SKID = '#9a9ea2';

// ---- The van's measurements (m) -----------------------------------------------------------------

const FRONT = 1.78;
const REAR = -1.82;
const WHEEL_R = 0.39;
/** The middle of a wheel across the van. */
const TRACK = 0.87;
const ARCHES: Arches = { axles: [REAR, FRONT], y: 0.41, r: 0.45 };
/** The gap the loft leaves between the arch edge and the next grid line (m). */
const BESIDE = 0.004;
const SILL = 0.32;
/** The flat face of the nose: the grille and the headlamps stand on it. */
const NOSE = 2.84;
/** The back of the body, under the barn doors. */
const TAIL_END = -2.88;
/** The face of the barn doors, a little proud of TAIL_END. */
const DOOR_FACE = -2.91;
/** The B pillar: the front door's rear edge and the sliding door's front edge. */
const DOOR_FRONT = 0.42;
/** The sliding door's rear edge. */
const SLIDE_REAR = -0.64;
/** The sliding door's track, just under the belt line. */
const TRACK_Y = 1.19;

// The parcel-company mark on both cargo sides: the word patches, the icon tile and how far each stands off the side.
const CITY = { x0: -2.10, x1: -1.28, y0: 1.65, y1: 1.91 } as const;
const PARCEL = { x0: -2.10, x1: -0.84, y0: 1.36, y1: 1.62 } as const;
const ICON = { x0: -2.66, x1: -2.26, y0: 1.42, y1: 1.82 } as const;
const WORD_Z = 0.983;
const ICON_Z = 0.982;

// The barn doors: two leaves over the rear face, dark blue up to the band and white above it.
const DOOR = { z: 0.40, half: 0.38, bottom: 0.66, split: 0.96, top: 2.26 } as const;
const WINDOW = { z0: 0.10, z1: 0.70, y0: 1.50, y1: 2.05 } as const;

// ---- The body's sections ------------------------------------------------------------------------

type P2 = readonly [number, number];

/**
 * One half of the cargo body's section at x: eight points from the bottom edge up the side, over the roof shoulder to
 * the centre line. `belt` is the bottom of the door glass, `glassTop` the top of the side glass and the roof rail's
 * foot, `railY`/`railZ` the roof rail and `mid` the roof's shoulder.
 */
const tall = (x: number, w = 0.98, top = 2.58, railY = 2.25, midY = 2.53, glassTopY = 1.94, beltY = 1.36, charY = 0.94, sill = SILL, low = 0.04): Section => ({
  x,
  points: [
    [w - low - 0.06, sill],
    [w - low * 0.5 - 0.012, sill + (charY - sill) * 0.45],
    [w, charY],
    [w - 0.004, beltY],
    [w - 0.008, glassTopY],
    [w - 0.05, railY],
    [w * 0.53, midY],
    [0, top],
  ],
});

/** A section of the cab front or the hood: belt, glass top / shoulder, rail, top and centre given as points. */
const front = (x: number, w: number, charY: number, belt: P2, glassTop: P2, rail: P2, mid: P2, top: number, sill: number): Section => ({
  x,
  points: [
    [w - 0.10, sill],
    [w - 0.032, sill + (charY - sill) * 0.45],
    [w, charY],
    [belt[0], belt[1]],
    [glassTop[0], glassTop[1]],
    [rail[0], rail[1]],
    [mid[0], mid[1]],
    [0, top],
  ],
});

const SECTIONS: readonly Section[] = [
  // The rear face and its rounded corners: a little narrower and lower than the cargo box proper.
  tall(-2.88, 0.94, 2.52, 2.20, 2.47, 1.92, 1.36, 0.92, 0.38, 0.02),
  tall(-2.862, 0.963, 2.55, 2.23, 2.50, 1.935, 1.36, 0.93, 0.355, 0.03),
  tall(-2.825, 0.977, 2.575, 2.246, 2.523, 1.94, 1.36, 0.94, 0.33, 0.035),
  tall(-2.78),
  tall(-2.50),
  tall(-2.20),
  tall(-1.82),
  tall(-1.35),
  tall(-0.90),
  tall(-0.64),
  tall(-0.30),
  tall(0.10),
  tall(0.42),
  tall(0.72),
  tall(0.95),
  // The roof rolls down at the front of the cab and into the raked windscreen, which runs down to the cowl at x=1.86.
  tall(1.00, 0.98, 2.575, 2.245, 2.525, 1.94, 1.36, 0.94, 0.32, 0.04),
  tall(1.06, 0.98, 2.55, 2.24, 2.505, 1.94, 1.36, 0.94, 0.32, 0.04),
  front(1.11, 0.975, 0.94, [0.971, 1.36], [0.963, 1.94], [0.915, 2.31], [0.51, 2.46], 2.505, 0.32),
  front(1.16, 0.972, 0.94, [0.968, 1.35], [0.960, 1.93], [0.90, 2.31], [0.505, 2.41], 2.445, 0.32),
  front(1.24, 0.968, 0.94, [0.964, 1.34], [0.956, 1.866], [0.90, 2.16], [0.50, 2.255], 2.29, 0.32),
  front(1.40, 0.965, 0.94, [0.961, 1.32], [0.953, 1.738], [0.895, 1.95], [0.495, 2.03], 2.06, 0.32),
  front(1.56, 0.962, 0.94, [0.958, 1.30], [0.949, 1.61], [0.89, 1.74], [0.49, 1.815], 1.845, 0.32),
  front(1.72, 0.958, 0.935, [0.954, 1.29], [0.945, 1.482], [0.885, 1.56], [0.485, 1.615], 1.645, 0.32),
  // The cowl and the short hood, falling to the flat nose.
  front(1.86, 0.955, 0.93, [0.945, 1.29], [0.930, 1.37], [0.870, 1.38], [0.49, 1.40], 1.42, 0.33),
  front(1.96, 0.95, 0.925, [0.94, 1.28], [0.925, 1.355], [0.865, 1.37], [0.485, 1.392], 1.412, 0.33),
  front(2.10, 0.945, 0.91, [0.935, 1.25], [0.92, 1.31], [0.86, 1.325], [0.48, 1.345], 1.365, 0.33),
  front(2.30, 0.94, 0.88, [0.93, 1.21], [0.912, 1.255], [0.85, 1.27], [0.475, 1.29], 1.31, 0.34),
  front(2.50, 0.93, 0.86, [0.92, 1.17], [0.90, 1.20], [0.835, 1.21], [0.46, 1.23], 1.25, 0.36),
  front(2.66, 0.915, 0.84, [0.905, 1.13], [0.885, 1.15], [0.815, 1.16], [0.45, 1.18], 1.20, 0.37),
  front(2.78, 0.90, 0.82, [0.885, 1.10], [0.865, 1.115], [0.795, 1.125], [0.44, 1.14], 1.16, 0.38),
  front(2.84, 0.89, 0.80, [0.87, 1.06], [0.84, 1.11], [0.78, 1.12], [0.43, 1.14], 1.16, 0.40),
];

/** Every section's x, plus the arch grid, so the body sits on the wheel openings and the seams have edges to run on. */
const EXTRA_X: readonly number[] = [...archLines(ARCHES, BESIDE), ...SECTIONS.map((s) => s.x)];

/** The livery: dark blue below the character line (point 2), off-white above it. The cut falls exactly on the crease. */
const paintAt = (x: number, t: number): string => (t < 2 ? BLUE : WHITE);

// ---- Lamp helpers: a wrap round the corner and a flat face, at two levels of detail -----------------

function flatCells(x: number, dir: -1 | 1, rows: readonly (readonly P2[])[], colourAt: (r: number, k: number) => string): BufferGeometry {
  const out: BufferGeometry[] = [];
  for (let r = 0; r < rows.length - 1; r++) {
    const row = rows[r]!, next = rows[r + 1]!;
    for (let k = 0; k < row.length - 1; k++) out.push(plate([row[k]!, row[k + 1]!, next[k + 1]!, next[k]!], x, dir, colourAt(r, k)));
  }
  return merged(out, 'lamp face');
}

const HEADLAMP = { low: 0.82, high: 0.99, inner: 0.52 } as const;
/** The headlamp's back edge on the fender, from the bottom to the top: (y, x). */
const HEADLAMP_BACK: readonly P2[] = [[0.82, 2.56], [0.90, 2.62], [0.99, 2.69]];

/** A headlamp: a lens wrapping round the nose's corner from the fender, and its flat face beside the grille. */
function headlamp(s: LoftSurface, upTo: number, side: Side, lift: number, fine: boolean): BufferGeometry[] {
  const ys = fine ? [0.82, 0.85, 0.88, 0.91, 0.94, 0.97, 0.99] : [0.82, 0.85, 0.94, 0.99];
  const row = fine ? [HOUSING, AMBER, LENS, LENS, REFLECTOR, HOUSING] : [AMBER, LENS, HOUSING];
  const quarter = fine ? [0, 0.12, 0.4, 0.65, 0.85, 1] : [0, 1];
  const cells = ys.length - 1;
  const colour = (r: number, k: number): string => (fine && (r === 0 || r === cells - 1 || k === 0) ? HOUSING : row[r]!);
  const wrap = s.sheet(ys.map((y) => {
    const back = lineAt(HEADLAMP_BACK, y);
    return quarter.map((u) => {
      const x = back + (NOSE - back) * u;
      return [x, surfaceHeight(s, x, y, upTo)] as const;
    });
  }), side, lift, colour);
  const edge = (y: number): number => s.point(NOSE, surfaceHeight(s, NOSE, y, upTo), 1).z;
  const cols = fine ? 3 : 1;
  // The face sits beside the grille on its own side of the nose: mirror the rows for the left lamp, or it would draw
  // on top of the right one and leave the left headlamp with only its wrap.
  const face = ys.map((y) => {
    const e = edge(y);
    return (fine
      ? [[side * HEADLAMP.inner, y], [side * (HEADLAMP.inner + 0.07), y], [side * 0.73, y], [side * e, y]]
      : [[side * HEADLAMP.inner, y], [side * e, y]]) as P2[];
  });
  const flat = flatCells(NOSE + 0.007, 1, face, (r, k) => (fine ? (r === 0 || r === cells - 1 || k === cols ? HOUSING : row[r]!) : row[r]!));
  return [wrap, flat];
}

const TAILLAMP = { low: 0.80, high: 1.32, inner: 0.80 } as const;
/** The tail lamp's forward edge on the side, from the bottom to the top: (y, x). */
const TAILLAMP_FRONT: readonly P2[] = [[0.80, -2.74], [1.00, -2.76], [1.32, -2.80]];

/** A tall tail lamp standing on the rear corner: a wrap from the side round to the rear face, and its flat face. */
function taillamp(s: LoftSurface, upTo: number, side: Side, lift: number, fine: boolean): BufferGeometry[] {
  const ys = fine ? [0.80, 0.86, 0.88, 0.92, 1.24, 1.30, 1.32] : [0.80, 0.86, 1.30, 1.32];
  const row = fine ? [REFLECTOR, HOUSING, TAIL_DARK, TAIL, TAIL, HOUSING] : [REFLECTOR, TAIL, HOUSING];
  const quarter = fine ? [0, 0.12, 0.38, 0.66, 0.86, 1] : [0, 1];
  const cells = ys.length - 1;
  const colour = (r: number, k: number): string => (fine && (r === 0 || r === cells - 1 || k === 0) ? HOUSING : row[r]!);
  const wrap = s.sheet(ys.map((y) => {
    const ahead = lineAt(TAILLAMP_FRONT, y);
    return quarter.map((u) => {
      const x = ahead + (TAIL_END - ahead) * u;
      return [x, surfaceHeight(s, x, y, upTo)] as const;
    });
  }), side, lift, colour);
  const edge = (y: number): number => s.point(TAIL_END, surfaceHeight(s, TAIL_END, y, upTo), 1).z;
  const cols = fine ? 2 : 0;
  // Mirrored left-to-right for the left lamp, for the same reason as the headlamp face.
  const face = ys.map((y) => {
    const e = edge(y);
    return (fine
      ? [[side * e, y], [side * (TAILLAMP.inner + 0.03), y], [side * TAILLAMP.inner, y]]
      : [[side * e, y], [side * TAILLAMP.inner, y]]) as P2[];
  });
  const flat = flatCells(TAIL_END - 0.006, -1, face, (r, k) => (fine ? (r === 0 || r === cells - 1 || k === cols ? HOUSING : row[r]!) : row[r]!));
  return [wrap, flat];
}

// ---- The parcel mark ----------------------------------------------------------------------------

/** The mark: a dark blue tile with a white box and its lid and a strip of blue tape down the middle, flat at z. */
function parcelMark(z: number, round: boolean): BufferGeometry[] {
  const tile = round ? roundedRect(ICON.x0, ICON.x1, ICON.y0, ICON.y1, 0.05) : rect(ICON.x0, ICON.x1, ICON.y0, ICON.y1);
  const right = [
    panel(tile, z, BLUE),
    panel(rect(-2.57, -2.33, 1.49, 1.665), z + 0.004, WHITE),
    panel(rect(-2.595, -2.305, 1.665, 1.72), z + 0.004, WHITE),
    panel(rect(-2.47, -2.43, 1.49, 1.72), z + 0.008, BLUE),
  ];
  return [...right, ...right.map(mirrored)];
}

/** CITY and PARCEL on both sides, dark blue on the off-white body. */
function lettering(): Lettering[] {
  const words = [['CITY', CITY], ['PARCEL', PARCEL]] as const;
  return SIDES.flatMap((s) => words.map(([word, r]) => ({
    geometry: wordPatch(r.x0, r.x1, r.y0, r.y1, s, WORD_Z), word, ink: BLUE, ground: WHITE,
  })));
}

// ---- The near body ------------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const body = new LoftSurface(SECTIONS, {
    along: 20, across: 2, creases: [2, 5], bottom: { edge: archEdge(ARCHES), upTo: 2 }, extraX: EXTRA_X,
  });
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const up = (x: number, y: number): number => surfaceHeight(body, x, y, 7);
  const sideZ = (x: number, y: number): number => body.point(x, up(x, y), 1).z;

  // 1. The shell: off-white over the dark blue lower band, cut along the character line.
  parts.paint.push(body.geometry(paintAt));

  // 2. Glass: the windscreen (two halves meeting on the centre line), the front door windows in black rubber, and the
  //    two small windows in the barn doors.
  for (const s of SIDES) {
    parts.glass.push(painted(body.patch(1.17, 1.83, 5.02, 7.0, s, 0.006)));
    parts.trim.push(painted(body.patch(0.46, 1.19, 3.06, 3.97, s, 0.004), BLACK));
    parts.glass.push(painted(body.patch(0.50, 1.15, 3.15, 3.90, s, 0.008)));
  }

  // 3. The parcel-company mark and the door gaps on both sides.
  parts.trim.push(...parcelMark(ICON_Z, true));
  for (const s of SIDES) {
    // The front door: its rear edge at the B pillar, its bottom edge along the sill, its front edge down from the cowl,
    // the A pillar seam up the windscreen's edge and the top seam under the roof rail.
    parts.trim.push(body.strip([[DOOR_FRONT, up(DOOR_FRONT, 0.56)], [DOOR_FRONT, up(DOOR_FRONT, 1.36)], [DOOR_FRONT, up(DOOR_FRONT, 1.94)], [DOOR_FRONT, 4.94]], s, 0.010, 0.004, GAP));
    parts.trim.push(body.strip([[DOOR_FRONT, up(DOOR_FRONT, 0.56)], [0.80, up(0.80, 0.56)], [1.10, up(1.10, 0.56)], [1.35, up(1.35, 0.56)]], s, 0.010, 0.004, GAP));
    parts.trim.push(body.strip([[1.82, up(1.82, 0.90)], [1.82, up(1.82, 1.36)], [1.82, 4.94]], s, 0.010, 0.004, GAP));
    parts.trim.push(body.strip([[1.82, 4.94], [1.62, 4.94], [1.40, 4.94], [1.16, 4.94]], s, 0.012, 0.005, GAP));
    parts.trim.push(body.strip([[1.16, 4.94], [0.98, 4.94], [0.80, 4.94], [0.60, 4.94], [DOOR_FRONT, 4.94]], s, 0.010, 0.004, GAP));
  }
  // The sliding door: its seams on the right only, and its track running back along the cargo side under the belt.
  parts.trim.push(body.strip([[SLIDE_REAR, up(SLIDE_REAR, 0.56)], [SLIDE_REAR, up(SLIDE_REAR, 1.36)], [SLIDE_REAR, up(SLIDE_REAR, 1.94)], [SLIDE_REAR, 4.94]], 1, 0.010, 0.004, GAP));
  parts.trim.push(body.strip([[SLIDE_REAR, up(SLIDE_REAR, 0.56)], [-0.20, up(-0.20, 0.56)], [0.20, up(0.20, 0.56)], [DOOR_FRONT, up(DOOR_FRONT, 0.56)]], 1, 0.010, 0.004, GAP));
  parts.trim.push(body.strip([[SLIDE_REAR, 4.94], [-0.30, 4.94], [0.10, 4.94], [DOOR_FRONT, 4.94]], 1, 0.010, 0.004, GAP));
  const track = [-2.20, -1.80, -1.40, -1.00, SLIDE_REAR].map((x) => [x, up(x, TRACK_Y)] as const);
  parts.trim.push(body.strip(track, 1, 0.050, 0.004, RAIL));
  parts.trim.push(body.strip(track, 1, 0.018, 0.009, GAP));
  parts.trim.push(roundedBox([-0.74, TRACK_Y, 0.995], [0.16, 0.08, 0.03], 0.012, BLACK));

  // 4. Black cladding: sills, lower overhangs and arch mouldings.
  for (const s of SIDES) {
    parts.trim.push(painted(body.patch(REAR + ARCHES.r + BESIDE, FRONT - ARCHES.r - BESIDE, 0, up(0, 0.50), s, 0.009), CLADDING));
    parts.trim.push(painted(body.patch(FRONT + ARCHES.r + BESIDE, NOSE, 0, up(2.3, 0.50), s, 0.008), CLADDING));
    parts.trim.push(painted(body.patch(TAIL_END, REAR - ARCHES.r - BESIDE, 0, up(-2.35, 0.50), s, 0.008), CLADDING));
    for (const axle of ARCHES.axles) {
      const r = ARCHES.r + 0.03;
      const ring = Array.from({ length: 13 }, (_, k) => (k * Math.PI) / 12).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCHES.y + r * Math.sin(a);
        return [x, y, s * (body.point(x, up(x, y), 1).z - 0.018)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.trim.push(tube([[start[0], SILL + 0.07, start[2]], ...ring, [foot[0], SILL + 0.07, foot[2]]], 0.045, CLADDING, 14, 6));
    }
  }

  // 5. The nose: bumper, valance and skid plate; grille with our emblem; headlamps wrapping the corners; fog lamps,
  //    the plate and the wipers.
  parts.trim.push(roundedBox([2.89, 0.60, 0], [0.10, 0.30, 1.90], 0.045, CLADDING));
  parts.trim.push(roundedBox([2.87, 0.38, 0], [0.09, 0.15, 1.62], 0.03, CLADDING));
  parts.trim.push(roundedBox([2.905, 0.365, 0], [0.03, 0.07, 0.56], 0.012, SKID));
  parts.trim.push(plate([[-0.44, 0.76], [0.44, 0.76], [0.48, 0.80], [0.48, 1.04], [0.42, 1.09], [-0.42, 1.09], [-0.48, 1.04], [-0.48, 0.80]], NOSE + 0.006, 1, GRILLE));
  for (const y of [0.83, 0.89, 1.03]) parts.trim.push(box([NOSE + 0.010, y, 0], [0.007, 0.022, 0.84], SLAT));
  const badge = emblem(NOSE - 0.004, 0.96);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  parts.trim.push(box([2.941, 0.59, 0], [0.006, 0.16, 0.34], BLACK), box([2.9445, 0.59, 0], [0.007, 0.13, 0.30], PLATE));
  for (const s of SIDES) {
    parts.lamp.push(...headlamp(body, 7, s, 0.006, true));
    parts.lamp.push(roundedBox([2.943, 0.54, s * 0.68], [0.008, 0.075, 0.16], 0.03, LENS));
  }
  // The base of the windscreen: a black scuttle, and two wipers lying on it.
  for (const s of SIDES) parts.trim.push(painted(body.patch(1.83, 1.94, 4.55, 7.0, s, 0.004), BLACK));
  const scuttle = (x: number, z: number): [number, number, number] => {
    const p = body.point(x, 7 - Math.min(z, 0.5) / 0.51, 1);
    return [x, p.y + 0.014, z];
  };
  parts.trim.push(tube([scuttle(1.895, -0.52), scuttle(1.875, -0.30), scuttle(1.862, -0.10)], 0.009, BLACK, 8, 5));
  parts.trim.push(tube([scuttle(1.885, 0.10), scuttle(1.865, 0.32), scuttle(1.852, 0.50)], 0.009, BLACK, 8, 5));

  // 6. The barn doors at the back: blue below the band and white above, a centre seam, dark handles, hinges and the
  //    two small windows, our emblem on the left leaf and the tall tail lamps on the corners.
  for (const s of SIDES) {
    const z = s * DOOR.z;
    parts.paint.push(box([-2.895, (DOOR.bottom + DOOR.split) / 2, z], [0.03, DOOR.split - DOOR.bottom, 2 * DOOR.half], BLUE));
    parts.paint.push(box([-2.895, (DOOR.split + DOOR.top) / 2, z], [0.03, DOOR.top - DOOR.split, 2 * DOOR.half], WHITE));
    parts.trim.push(box([-2.9135, 1.28, s * 0.13], [0.005, 0.105, 0.26], GAP));
    parts.trim.push(roundedBox([-2.923, 1.28, s * 0.13], [0.016, 0.06, 0.19], 0.012, HANDLE));
    for (const y of [0.98, 2.10]) parts.trim.push(roundedBox([-2.916, y, s * 0.75], [0.014, 0.12, 0.036], 0.007, RAIL));
    const frame: P2[] = s === 1
      ? [[WINDOW.z0, WINDOW.y0], [WINDOW.z1, WINDOW.y0], [WINDOW.z1, WINDOW.y1], [WINDOW.z0, WINDOW.y1]]
      : [[-WINDOW.z1, WINDOW.y0], [-WINDOW.z0, WINDOW.y0], [-WINDOW.z0, WINDOW.y1], [-WINDOW.z1, WINDOW.y1]];
    const pane: P2[] = s === 1
      ? [[WINDOW.z0 + 0.025, WINDOW.y0 + 0.025], [WINDOW.z1 - 0.025, WINDOW.y0 + 0.025], [WINDOW.z1 - 0.025, WINDOW.y1 - 0.025], [WINDOW.z0 + 0.025, WINDOW.y1 - 0.025]]
      : [[-(WINDOW.z1 - 0.025), WINDOW.y0 + 0.025], [-(WINDOW.z0 + 0.025), WINDOW.y0 + 0.025], [-(WINDOW.z0 + 0.025), WINDOW.y1 - 0.025], [-(WINDOW.z1 - 0.025), WINDOW.y1 - 0.025]];
    parts.trim.push(plate(frame, -2.9125, -1, BLACK));
    parts.glass.push(painted(plate(pane, -2.916, -1)));
  }
  parts.trim.push(box([-2.913, (DOOR.bottom + DOOR.top) / 2, 0], [0.012, DOOR.top - DOOR.bottom, 0.055], GAP));
  const rearBadge = emblem(0, 1.40);
  const flip = (g: BufferGeometry): BufferGeometry => g.rotateY(Math.PI).translate(-2.899, 0, -0.40);
  parts.chrome.push(...rearBadge.chrome.map(flip));
  parts.trim.push(...rearBadge.trim.map(flip));

  // The rear bumper and the plate on it.
  parts.trim.push(roundedBox([-2.908, 0.57, 0], [0.06, 0.26, 1.86], 0.03, CLADDING));
  parts.trim.push(box([-2.940, 0.57, 0], [0.006, 0.16, 0.34], BLACK), box([-2.943, 0.57, 0], [0.006, 0.13, 0.30], PLATE));
  for (const s of SIDES) parts.lamp.push(...taillamp(body, 7, s, 0.006, true));

  // 7. Mirrors on arms at the base of the A pillars, and dark pull handles on the doors.
  for (const s of SIDES) {
    parts.paint.push(roundedBox([1.40, 1.64, s * 0.995], [0.13, 0.24, 0.11], 0.045, WHITE));
    parts.trim.push(tube([[1.52, 1.38, s * 0.955], [1.47, 1.50, s * 0.975], [1.43, 1.58, s * 0.985]], 0.022, BLACK, 6, 6));
    parts.chrome.push(box([1.333, 1.64, s * 0.995], [0.006, 0.17, 0.075]));
    for (const [x, y] of [[0.62, 1.17], [0.22, 1.22]] as const) {
      if (x === 0.22 && s === -1) continue; // the sliding door and its handle are on the right only
      const z = sideZ(x, y);
      parts.trim.push(roundedBox([x, y, s * (z + 0.014)], [0.19, 0.034, 0.024], 0.012, HANDLE));
      parts.trim.push(box([x, y, s * (z - 0.002)], [0.21, 0.05, 0.01], GAP));
    }
  }

  // 8. Underneath: the floor and the wheel wells.
  parts.trim.push(box([-0.05, 0.315, 0], [5.60, 0.03, 1.72], DARK));
  for (const axle of ARCHES.axles) parts.trim.push(...wheelWell(ARCHES, axle, 0.56, 0.86, 0.30, DARK).flatMap(pair));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][])
    .filter(([, list]) => list.length > 0)
    .map(([surface, list]) => [surface, merged(list, `van ${surface}`)]));
}

// ---- The wheel and the far body -----------------------------------------------------------------

function wheel(): VehicleParts {
  return steelWheel(WHEEL_R, { hex: ALLOY, holes: 6 });
}

const FAR_X: readonly number[] = [-2.80, -1.82, -0.64, 0.42, 0.50, 0.98, 1.06, 1.16, 1.36, 1.60, 1.82, 1.84, 1.86, 2.10, 2.30, 2.50, 2.66, 2.78];

/**
 * One vertex-coloured mesh: the same silhouette in fewer faces, the blue band, the glass, the mark and the lettering
 * as flat patches, the barn doors, the lamps, the bumpers, the mirrors and the wheels.
 */
function farBody(): BufferGeometry {
  // The far loft keeps the bottom edge, the character line, the belt, the glass top, the roof rail and the centre: six
  // points, so the blue band is below t=1, the door windows between t=2 and 3 and the windscreen between t=4 and 5.
  const picked = [0, 2, 3, 4, 5, 7];
  const sections = SECTIONS.map((s) => ({ x: s.x, points: picked.map((p) => s.points[p]!) }));
  const body = new LoftSurface(sections, { along: 5, across: 1, extraX: FAR_X });
  const parts: BufferGeometry[] = [body.geometry((x, t) => {
    if (t > 2 && t < 3 && x > 0.50 && x < 1.16) return GLASS_FAR;
    if (t > 4 && t < 5 && x > 1.16 && x < 1.84) return GLASS_FAR;
    return t < 1 ? BLUE : WHITE;
  })];

  // Lamps wrapping the corners, mirrors, wheels and the dark arch shadows on the far sides.
  for (const s of SIDES) {
    parts.push(...headlamp(body, 5, s, 0.006, false), ...taillamp(body, 5, s, 0.006, false));
    parts.push(box([1.40, 1.64, s * 0.995], [0.13, 0.24, 0.11], WHITE));
    for (const axle of ARCHES.axles) {
      const arch = new CircleGeometry(0.50, 4, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), CLADDING).translate(axle, ARCHES.y, s * 0.985));
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.24, 8).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, s * 0.89));
      const hub = painted(new CircleGeometry(0.20, 6), CAP);
      parts.push((s === 1 ? hub : hub.rotateY(Math.PI)).translate(axle, WHEEL_R, s * 1.011));
    }
  }

  // Bumpers and valance, the plates and the grille.
  parts.push(
    box([2.89, 0.60, 0], [0.10, 0.30, 1.90], CLADDING),
    box([2.87, 0.38, 0], [0.09, 0.15, 1.62], CLADDING),
    plate([[-0.17, 0.51], [0.17, 0.51], [0.17, 0.67], [-0.17, 0.67]], 2.943, 1, BLACK),
    plate([[-0.15, 0.525], [0.15, 0.525], [0.15, 0.655], [-0.15, 0.655]], 2.946, 1, PLATE),
    box([-2.908, 0.57, 0], [0.06, 0.26, 1.86], CLADDING),
    plate([[-0.17, 0.49], [0.17, 0.49], [0.17, 0.65], [-0.17, 0.65]], -2.940, -1, BLACK),
    plate([[-0.15, 0.505], [0.15, 0.505], [0.15, 0.635], [-0.15, 0.635]], -2.943, -1, PLATE),
    plate([[-0.44, 0.76], [0.44, 0.76], [0.48, 0.80], [0.48, 1.04], [0.42, 1.09], [-0.42, 1.09], [-0.48, 1.04], [-0.48, 0.80]], NOSE + 0.006, 1, GRILLE),
  );

  // The barn doors, flat: blue below the band, white above, the centre seam, the handles and the two small windows.
  for (const s of SIDES) {
    const z = s * DOOR.z;
    parts.push(
      box([-2.895, (DOOR.bottom + DOOR.split) / 2, z], [0.03, DOOR.split - DOOR.bottom, 2 * DOOR.half], BLUE),
      box([-2.895, (DOOR.split + DOOR.top) / 2, z], [0.03, DOOR.top - DOOR.split, 2 * DOOR.half], WHITE),
      box([-2.918, 1.28, s * 0.13], [0.02, 0.075, 0.20], BLACK),
    );
    const pane: P2[] = s === 1
      ? [[WINDOW.z0 + 0.02, WINDOW.y0 + 0.02], [WINDOW.z1 - 0.02, WINDOW.y0 + 0.02], [WINDOW.z1 - 0.02, WINDOW.y1 - 0.02], [WINDOW.z0 + 0.02, WINDOW.y1 - 0.02]]
      : [[-(WINDOW.z1 - 0.02), WINDOW.y0 + 0.02], [-(WINDOW.z0 + 0.02), WINDOW.y0 + 0.02], [-(WINDOW.z0 + 0.02), WINDOW.y1 - 0.02], [-(WINDOW.z1 - 0.02), WINDOW.y1 - 0.02]];
    parts.push(plate(pane, -2.916, -1, GLASS_FAR));
  }
  parts.push(box([-2.913, (DOOR.bottom + DOOR.top) / 2, 0], [0.012, DOOR.top - DOOR.bottom, 0.055], GAP));

  // The parcel mark and the words, flat on both cargo sides; the door gaps and the sliding door's track as dark strips.
  parts.push(...parcelMark(ICON_Z, false));
  for (const s of SIDES) {
    parts.push(...strokeWord('CITY', CITY.x0, CITY.x1, CITY.y0, CITY.y1, s, WORD_Z, BLUE));
    parts.push(...strokeWord('PARCEL', PARCEL.x0, PARCEL.x1, PARCEL.y0, PARCEL.y1, s, WORD_Z, BLUE));
    parts.push(box([DOOR_FRONT, 1.40, s * 0.982], [0.022, 1.68, 0.012], GAP));
  }
  parts.push(
    box([SLIDE_REAR, 1.40, 0.982], [0.022, 1.68, 0.012], GAP),
    box([-1.42, TRACK_Y, 0.986], [1.56, 0.05, 0.016], RAIL),
  );

  return merged(parts, 'van far');
}

export default function van(): VehicleModel {
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return { kind: 'van', near: nearBody(), wheel: wheel(), axles, far: farBody(), lettering: lettering(), lenses: null, lightBar: null };
}
