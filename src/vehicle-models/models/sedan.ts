/**
 * A mid-size sedan of no make in particular: 4.88 m long, 1.84 m wide, 1.45 m tall to the top of its aerial, 2.82 m
 * wheelbase (0.96 m front overhang, 1.10 m rear). Three boxes: a long low hood, a cabin with both screens well raked, a
 * short boot lid; a shoulder crease from the headlamp's top back into the tail lamp; slim headlamps and tail lamps that
 * run round the corners; a thin grille band between the headlamps over a wide lower intake; ten-spoke alloys.
 *
 * Seen (photographs, 2026-12-17): a render of a recent mid-size sedan straight from the side, its outline read off
 * the picture at 95.75 px a metre with the wheelbase as the scale (heights, the belt and the side glass, the door gaps,
 * the arches, the lamps' places along the side; the ends are foreshortened in it, so the overhangs are the published
 * ones); search results of the same car from the front, the rear and both three-quarters (the lamps' heights, the plate's
 * place, the bumpers). The face, the lamps' shapes and the wheels are our own. Guessed: depths across the car, the roof
 * seen from close above, the underside and the wheel wells.
 */
import { CircleGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { archEdge, archLines, both, emblem, heightOn as surfaceHeight, lineAt, pair, rootOf, SIDES, wheelWell, type Arches, type Side } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import { BODY_PAINT } from '../paint.ts';
import { box, lathe, merged, outlineOf, painted, plate, prism, roundedBox, tube } from '../shapes.ts';

const BODY = BODY_PAINT;
const BLACK = '#16181a';
const RUBBER = '#1b1c1e';
const ALLOY = '#a6abb0';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const GLASS_FAR = '#0b0f13';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#f4f7f9';
const HOUSING = '#1d2226';
/** The headlamp's chamber behind its lens. */
const CHAMBER = '#6d757c';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAIL_DARK = '#5c0d11';

const FRONT = 1.48;
const REAR = -1.34;
const WHEEL_R = 0.335;
/** The middle of a wheel across the car. */
const TRACK = 0.795;
const ARCHES: Arches = { axles: [REAR, FRONT], y: 0.32, r: 0.385 };
/** The body's lower edge drops from an arch's end to the sill over this length (m). */
const BESIDE = 0.004;
const SILL = 0.17;
/** The front of the body, its flat face; the grille and the plate stand on it. */
const NOSE = 2.4;
/** The back of the body, its flat face: the bumper's. Above it the boot lid's face leans forward. */
const TAIL_END = -2.43;

// ---- The two surfaces -------------------------------------------------------------------------

/**
 * A section of the lower body. `w` is the half width at the shoulder crease (`char`, the widest), `sill` the bottom
 * edge, `belt` the shoulder's edge under the glass (the hood's and the boot lid's edge), `crease` a soft line along the
 * hood and the boot lid, `top` the centre line. `low` pulls the lower side in (the bumpers' corners).
 */
const bodySection = (x: number, w: number, sill: number, char: number, belt: number, crease: number, top: number, low = 0.05): Section => ({
  x, points: [
    [w - low - 0.06, sill], [w - low * 0.5 - 0.012, sill + (char - sill) * 0.45], [w, char], [w - 0.02, char + (belt - char) * 0.55],
    // The shoulder rolls over into the hood and the boot lid: a round from the side to a soft line on top.
    [w - 0.05, belt - 0.018], [w - 0.14, belt + 0.014], [w * 0.4, (crease + top) / 2 + 0.003], [0, top],
  ],
});
/** Point indices of the lower body: the shoulder crease, the shoulder's edge (rounded), the soft line where the round meets the top. */
const CHAR = 2;
const BELT = 4;
const CREASE = 5;

const BODY_SECTIONS: readonly Section[] = [
  bodySection(TAIL_END, 0.62, 0.33, 0.5, 0.64, 0.652, 0.656, 0.02),
  bodySection(-2.425, 0.72, 0.31, 0.56, 0.72, 0.732, 0.736, 0.02),
  bodySection(-2.415, 0.8, 0.29, 0.66, 0.84, 0.852, 0.856, 0.02),
  bodySection(-2.4, 0.85, 0.27, 0.75, 0.94, 0.952, 0.956, 0.03),
  bodySection(-2.38, 0.875, 0.26, 0.8, 1.0, 1.013, 1.018, 0.03),
  bodySection(-2.35, 0.89, 0.25, 0.83, 1.035, 1.049, 1.054, 0.04),
  bodySection(-2.3, 0.9, 0.245, 0.85, 1.05, 1.064, 1.07, 0.04),
  bodySection(-2.2, 0.908, 0.235, 0.862, 1.056, 1.073, 1.08),
  bodySection(-1.95, 0.917, 0.2, 0.866, 1.052, 1.075, 1.085),
  bodySection(-1.5, 0.92, SILL, 0.86, 1.0, 1.02, 1.03),
  bodySection(-0.6, 0.92, SILL, 0.845, 0.975, 0.99, 1.0),
  bodySection(0.4, 0.92, SILL, 0.83, 0.955, 0.97, 0.98),
  bodySection(1.05, 0.92, SILL, 0.82, 0.945, 0.958, 0.965),
  bodySection(1.4, 0.918, SILL, 0.81, 0.925, 0.945, 0.952),
  bodySection(1.75, 0.913, 0.18, 0.795, 0.885, 0.915, 0.925),
  bodySection(2.05, 0.9, 0.19, 0.765, 0.835, 0.866, 0.876),
  bodySection(2.22, 0.88, 0.195, 0.72, 0.79, 0.815, 0.825, 0.04),
  bodySection(2.32, 0.84, 0.205, 0.665, 0.745, 0.765, 0.775, 0.03),
  bodySection(2.37, 0.775, 0.22, 0.615, 0.705, 0.722, 0.73, 0.02),
  bodySection(2.392, 0.69, 0.24, 0.575, 0.672, 0.688, 0.695, 0.02),
  bodySection(NOSE, 0.6, 0.26, 0.55, 0.648, 0.662, 0.668, 0.02),
];

/**
 * A section of the cabin: the foot of the side glass (on the shoulder), the top of the side glass, the roof's edge, the
 * roof halfway in and its centre line. Under the screens all but the foot come down to the shoulder.
 */
const cabinSection = (x: number, foot: readonly [number, number], glass: readonly [number, number], rail: readonly [number, number], mid: number, top: number): Section =>
  ({ x, points: [foot, glass, rail, [rail[0] * 0.56, mid], [0, top]] });

const CABIN: readonly Section[] = [
  cabinSection(-2.0, [0.84, 1.04], [0.835, 1.046], [0.825, 1.05], 1.062, 1.066),
  cabinSection(-1.94, [0.855, 1.038], [0.83, 1.06], [0.8, 1.075], 1.093, 1.098),
  cabinSection(-1.75, [0.862, 1.02], [0.79, 1.1], [0.752, 1.145], 1.172, 1.18),
  cabinSection(-1.55, [0.866, 1.003], [0.762, 1.165], [0.712, 1.215], 1.247, 1.256),
  cabinSection(-1.3, [0.868, 0.99], [0.737, 1.235], [0.682, 1.29], 1.327, 1.336),
  cabinSection(-1.0, [0.868, 0.98], [0.722, 1.285], [0.666, 1.338], 1.376, 1.386),
  cabinSection(-0.6, [0.868, 0.97], [0.716, 1.312], [0.66, 1.362], 1.398, 1.408),
  cabinSection(-0.1, [0.868, 0.962], [0.716, 1.318], [0.66, 1.366], 1.4, 1.41),
  cabinSection(0.2, [0.868, 0.958], [0.721, 1.298], [0.668, 1.345], 1.379, 1.389),
  cabinSection(0.4, [0.868, 0.955], [0.735, 1.25], [0.69, 1.292], 1.326, 1.338),
  cabinSection(0.6, [0.868, 0.951], [0.765, 1.172], [0.725, 1.21], 1.244, 1.258),
  cabinSection(0.8, [0.868, 0.948], [0.8, 1.082], [0.77, 1.11], 1.145, 1.16),
  cabinSection(1.0, [0.865, 0.945], [0.84, 0.985], [0.82, 1.0], 1.03, 1.04),
  cabinSection(1.1, [0.86, 0.938], [0.855, 0.944], [0.845, 0.948], 0.962, 0.968),
];

/** t where the body's right side is `y` m up at x. */
const heightOn = (s: LoftSurface, x: number, y: number, upTo = BELT): number => surfaceHeight(s, x, y, upTo);

const DOOR_FRONT = 1.03;
const DOOR_SPLIT = -0.17;
const DOOR_BACK = -1.12;
/** The front edge of the boot lid, across the deck. */
const BOOT = -1.99;

// ---- Lamps ------------------------------------------------------------------------------------

/** The headlamp's lower edge (x, y): low beside the grille band, rising to a point on the fender under the hood's edge. */
const HEADLAMP_FOOT = [[1.93, 0.86], [2.0, 0.8], [2.12, 0.745], [2.26, 0.695], [2.36, 0.66], [2.4, 0.625]] as const;
/** A headlamp from the grille band back to a point under the hood's edge: a dark housing, a lit strip along its top, an amber end. */
function headlamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const xs = fine ? [1.93, 1.97, 2.02, 2.08, 2.14, 2.2, 2.26, 2.31, 2.35, 2.375, 2.39, 2.399] : [1.93, 2.15, 2.399];
  const rows = (fine ? [0, 0.015, 0.035, 0.06, 1] : [0, 1]).map((up) => xs.map((x) => {
    const foot = lineAt(HEADLAMP_FOOT, x), top = s.point(x, belt, 1).y - 0.01;
    return [x, heightOn(s, x, Math.max(foot, Math.min(foot + up, top)), belt)] as const;
  }));
  // Rows: the lit strip along the foot, the dark rim over it, the lens, the inner housing under the hood's edge.
  return s.sheet(rows, side, lift, (row, k) => {
    if (!fine) return LENS;
    if (row === 0) return k < 2 ? AMBER : REFLECTOR;
    if (row === 1) return HOUSING;
    return k < 2 || k > xs.length - 3 ? HOUSING : row === 2 ? LENS : CHAMBER;
  });
}

/** The tail lamp's heights and how far in it reaches on the back; its front edge on the quarter as (y, x), leaning forward toward the top. */
const TAILLAMP = { low: 0.845, high: 0.975, inner: 0.43 } as const;
const TAILLAMP_FRONT = [[0.845, -2.2], [0.91, -2.11], [0.975, -2.04]] as const;
/**
 * A tail lamp from the quarter round the corner (where the shoulder's edge is at its height) and on across the boot lid's
 * leaning face: red in a dark rim, a darker line through it, a white reversing lamp at its inner end.
 */
function taillamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = TAILLAMP, rim = 0.008;
  const ys = fine ? [low, low + rim, 0.885, 0.905, 0.917, 0.945, high - rim, high] : [low, high];
  // Columns: shares of the way from the front edge to the corner, then of the way on to the inner edge.
  // Close together toward the corner, where the quarter turns round onto the back: wider apart, the lamp's flat cells cut under it.
  const quarter = fine ? [0, 0.04, 0.2, 0.4, 0.6, 0.75, 0.85, 0.92, 0.97, 1] : [0, 1];
  const face = fine ? [0.2, 0.4, 0.6, 0.78, 0.9, 1] : [0.5, 1];
  const rows = ys.map((y) => {
    const front = lineAt(TAILLAMP_FRONT, y), corner = rootOf((x) => s.point(x, belt, 1).y - y, TAIL_END, -2.3);
    /** Where the boot lid's face is y high at t. */
    const across = (t: number): number => rootOf((x) => s.point(x, t, 1).y - y, TAIL_END, -2.3);
    const edge = s.point(corner, belt, 1).z;
    return [
      ...quarter.map((u) => { const x = front + (corner - front) * u; return [x, u === 1 ? belt : heightOn(s, x, y, belt)] as const; }),
      ...face.map((u) => { const z = edge + (inner - edge) * u, t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 2.5); return [across(t), t] as const; }),
    ];
  });
  const columns = quarter.length + face.length - 1;
  return s.sheet(rows, side, lift, (row, k) => {
    if (!fine) return TAIL;
    if (row === 0 || row === ys.length - 2 || k === 0 || k === columns - 1) return HOUSING;
    if (k === columns - 2) return row >= 2 && row <= 4 ? REFLECTOR : HOUSING;
    return row === 3 ? TAIL_DARK : TAIL;
  });
}

// ---- Wheels -----------------------------------------------------------------------------------

/** A 17-inch alloy with ten spokes, broad and slim by turns (a half turn of a spoke does not repeat it), its cap, and the tyre. */
function wheel(): VehicleParts {
  const tyre = lathe([
    [0.24, -0.113], [0.305, -0.11], [0.328, -0.09], [0.335, -0.055], [0.335, 0.055], [0.328, 0.09], [0.305, 0.11], [0.24, 0.113], [0.218, 0.104],
  ], 28, RUBBER);
  const rim = lathe([[0.218, 0.104], [0.214, 0.11], [0.207, 0.102], [0.2, 0.06], [0.2, 0.06], [0.07, 0.07], [0.055, 0.085]], 30, '#33373b');
  // What is seen of the wheel from under the car: brake and hub, one dark plate.
  const back = painted(new CircleGeometry(0.245, 16).rotateY(Math.PI).translate(0, 0, -0.106), DARK);
  const spokes = Array.from({ length: 10 }, (_, k) => {
    const wide = k % 2 === 0 ? 0.038 : 0.022, a = (k * Math.PI) / 5;
    return box([0.13, 0, 0.085 - (k % 2) * 0.006], [0.15, wide, 0.022], ALLOY).rotateZ(a);
  });
  const lip = lathe([[0.214, 0.112], [0.205, 0.114], [0.197, 0.106]], 30, ALLOY);
  const hub = lathe([[0.06, 0.08], [0.058, 0.096], [0.04, 0.102], [0, 0.104]], 14, ALLOY);
  return {
    trim: merged([tyre, rim, back, lip, hub, ...spokes], 'sedan wheel'),
  };
}

// ---- The near body ----------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const body = new LoftSurface(BODY_SECTIONS, {
    along: 16, across: 3, creases: [CHAR, CREASE], bottom: { edge: archEdge(ARCHES), upTo: CHAR },
    extraX: [...archLines(ARCHES, BESIDE), DOOR_FRONT, DOOR_SPLIT, DOOR_BACK, BOOT, -2.425, -2.415, -2.4, -2.38, -2.35, -2.3, -2.2, 2.22, 2.32, 2.37, 2.392],
  });
  const cabin = new LoftSurface(CABIN, { along: 18, across: 2, extraX: [-1.94, -1.75, 0.6, 0.8, 1.0] });
  const at = (x: number, y: number): readonly [number, number] => [x, heightOn(body, x, y)];

  // 1. Body and roof, the lower bumpers' undersides black.
  parts.paint.push(body.geometry(() => BODY), cabin.geometry(() => BODY));

  // 2. Glass: windscreen, the doors', the quarter light, the rear screen.
  const pane = (t0: number, t1: number, back: readonly [number, number], front: readonly [number, number], s: Side, columns: number) =>
    cabin.slanted(t0, back, t1, front, s, 0.005, columns, 2);
  for (const s of SIDES) {
    parts.glass.push(
      painted(cabin.patch(0.42, 1.02, 2.05, 4, s, 0.005)),
      painted(cabin.patch(-1.9, -1.2, 2.05, 4, s, 0.005)),
      pane(0.1, 0.96, [DOOR_SPLIT + 0.04, 0.82], [DOOR_SPLIT + 0.04, 0.36], s, 6),
      pane(0.1, 0.96, [-0.86, DOOR_SPLIT - 0.04], [-0.99, DOOR_SPLIT - 0.04], s, 5),
      pane(0.1, 0.96, [-1.34, -0.9], [-1.06, -1.0], s, 3),
    );
    // Black B pillar, the quarter light's divider, chrome along the foot of the glass.
    parts.trim.push(cabin.strip([[DOOR_SPLIT, 0.08], [DOOR_SPLIT, 0.98]], s, 0.09, 0.007, BLACK));
    parts.trim.push(cabin.strip([[-0.88, 0.1], [-0.995, 0.97]], s, 0.046, 0.007, BLACK));
    parts.chrome.push(painted(cabin.strip([[0.86, 0.06], [-1.48, 0.06]], s, 0.012, 0.007, BLACK)));
  }
  // The black cowl under the windscreen.
  parts.trim.push(...both((s) => painted(cabin.patch(1.02, 1.09, 1.8, 4, s, 0.004), BLACK)));
  // Wipers resting on the cowl.
  for (const z of [-0.05, 0.5]) parts.trim.push(tube([[1.04, 0.968, z - 0.45], [1.035, 0.972, z], [1.03, 0.975, z + 0.06]], 0.008, BLACK, 4, 4));

  // 3. Gaps: doors, hood, boot lid, the fuel door (right).
  for (const s of SIDES) {
    parts.trim.push(body.strip([at(DOOR_FRONT, 0.24), [DOOR_FRONT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(DOOR_SPLIT, 0.22), [DOOR_SPLIT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(-0.93, 0.24), at(-0.95, 0.5), at(-1.0, 0.64), at(-1.06, 0.74), at(-1.1, 0.82), [-1.12, BELT - 0.03]], s, 0.007, 0.004, GAP));
    // The hood's edge, along the fender and round the headlamp's top.
    parts.trim.push(body.strip([[1.12, BELT + 0.25], [1.9, BELT + 0.25], [2.3, BELT + 0.45], [2.385, CREASE + 0.5], [2.392, 7]], s, 0.006, 0.003, GAP));
    // The boot lid: across the deck, then down the back over the tail lamp.
    parts.trim.push(body.strip([[BOOT, 7], [BOOT, BELT + 0.25], [-2.3, BELT + 0.25], [-2.37, BELT + 0.25]], s, 0.006, 0.003, GAP));
  }
  const fuel = [at(-1.62, 0.8), at(-1.62, 0.93), at(-1.79, 0.93), at(-1.79, 0.8)];
  fuel.forEach((from, i) => parts.trim.push(body.strip([from, fuel[(i + 1) % 4]!], 1, 0.005, 0.003, GAP)));

  // 4. Black only where it must be: a narrow strip along the sills, the bumpers' lower lips.
  for (const s of SIDES) {
    parts.trim.push(painted(body.patch(REAR + ARCHES.r + BESIDE, FRONT - ARCHES.r - BESIDE, 0, heightOn(body, 0, 0.215), s, 0.006), BLACK));
    parts.trim.push(painted(body.patch(2.25, NOSE, 0, heightOn(body, 2.3, 0.235), s, 0.006), BLACK));
    parts.trim.push(painted(body.patch(-2.42, -2.0, 0, heightOn(body, -2.2, 0.27), s, 0.006), BLACK));
    // A thin lip of paint turned out round each arch.
    for (const axle of ARCHES.axles) {
      const r = ARCHES.r + 0.012;
      const ring = Array.from({ length: 13 }, (_, k) => (k * Math.PI) / 12).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCHES.y + r * Math.sin(a);
        return [x, y, s * (body.point(x, heightOn(body, x, y), 1).z - 0.012)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.paint.push(tube([[start[0], SILL + 0.06, start[2]], ...ring, [foot[0], SILL + 0.06, foot[2]]], 0.016, BODY, 18, 5));
    }
  }

  // 5. The nose: grille band, emblem, lower intake, plate, corner vents, headlamps.
  /** Half the width of the nose's flat front at a height. */
  const front = (y: number): number => body.point(NOSE, heightOn(body, NOSE, y), 1).z;
  const bandLow = 0.575, bandHigh = 0.625;
  parts.trim.push(plate([[-front(bandHigh) + 0.01, bandHigh], [front(bandHigh) - 0.01, bandHigh], [front(bandLow) - 0.01, bandLow], [-front(bandLow) + 0.01, bandLow]], NOSE + 0.001, 1, '#08090a'));
  for (const y of [0.59, 0.61]) parts.chrome.push(box([NOSE + 0.003, y, 0], [0.004, 0.004, 2 * front(y) - 0.06]));
  const badge = emblem(NOSE + 0.002, 0.6);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  // The lower intake, wide and low, a honeycomb of bars, the plate standing on it.
  parts.trim.push(plate([[-0.6, 0.5], [0.6, 0.5], [0.52, 0.3], [-0.52, 0.3]], NOSE + 0.001, 1, '#08090a'));
  for (let k = 0; k < 4; k++) parts.trim.push(box([NOSE + 0.004, 0.33 + k * 0.045, 0], [0.008, 0.008, 1.08 - k * 0.0 + (k - 1.5) * 0.07], '#25282b'));
  parts.trim.push(box([NOSE + 0.018, 0.405, 0], [0.012, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    // Slim vents in the bumper's corners.
    parts.trim.push(painted(body.patch(2.3, 2.392, heightOn(body, 2.34, 0.3), heightOn(body, 2.34, 0.36), s, 0.004), '#08090a'));
    parts.lamp.push(headlamp(body, BELT, s, 0.005, true));
  }

  // 6. The tail: lamps round the corners, the lip on the boot lid, plate, reflectors, exhausts.
  parts.lamp.push(...both((s) => taillamp(body, BELT, s, 0.006, true)));
  const lip = (g: BufferGeometry): BufferGeometry => g.rotateZ(-0.14).translate(-2.355, 1.048, 0);
  parts.paint.push(lip(roundedBox([0, 0, 0], [0.07, 0.016, 1.3], 0.007, BODY)));
  // The plate in its recess on the bumper.
  parts.trim.push(plate([[-0.18, 0.44], [0.18, 0.44], [0.18, 0.615], [-0.18, 0.615]], TAIL_END - 0.001, -1, '#101214'));
  parts.trim.push(box([TAIL_END - 0.006, 0.527, 0], [0.008, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    // The bumper's seam under the boot lid, round the corner and along the quarter.
    const seam = (x: number, y: number) => [x, heightOn(body, x, y, 7)] as const;
    parts.trim.push(body.strip([seam(-1.9, 0.68), seam(-2.2, 0.695), seam(-2.32, 0.7), seam(-2.38, 0.7), seam(-2.4, 0.7), seam(-2.41, 0.7), seam(-2.418, 0.7), seam(-2.422, 0.7), [-2.425, heightOn(body, -2.425, 0.7, 7)], [-2.425, 7]], s, 0.006, 0.003, GAP));
    parts.lamp.push(painted(body.patch(-2.415, -2.3, heightOn(body, -2.35, 0.4), heightOn(body, -2.35, 0.425), s, 0.004), TAIL));
    parts.trim.push(lathe([[0.03, -0.05], [0.032, 0.02], [0.026, 0.02], [0.024, -0.04]], 12, '#2b2e31').rotateY(-Math.PI / 2).translate(TAIL_END + 0.013, 0.29, s * 0.42));
  }
  // A strip of black across the back under the bumper.
  parts.trim.push(plate([[-0.72, 0.3], [0.72, 0.3], [0.68, 0.34], [-0.68, 0.34]], TAIL_END - 0.001, -1, BLACK));

  // 7. Mirrors, handles, aerial.
  for (const s of SIDES) {
    // The shell in the body's colour on a black foot, the glass chrome.
    parts.paint.push(roundedBox([0.7, 1.06, s * 0.966], [0.14, 0.11, 0.16], 0.045, BODY, 2));
    parts.trim.push(roundedBox([0.75, 1.0, s * 0.89], [0.09, 0.04, 0.08], 0.012, BLACK));
    parts.chrome.push(box([0.629, 1.06, s * 0.971], [0.005, 0.085, 0.13]));
    for (const [x, y] of [[0.36, 0.905], [-0.72, 0.92]] as const) {
      const z = body.point(x, heightOn(body, x, y), 1).z;
      parts.paint.push(roundedBox([x, y, s * (z + 0.016)], [0.19, 0.03, 0.022], 0.01, BODY));
      parts.trim.push(box([x, y, s * (z - 0.002)], [0.21, 0.046, 0.01], GAP));
    }
  }
  // Shark-fin aerial at the back of the roof.
  parts.paint.push(prism(outlineOf([[-1.06, 1.37], [-1.25, 1.37], [-1.235, 1.405], [-1.2, 1.44], [-1.175, 1.449], [-1.155, 1.445]]), 0.05, 0.012, BODY));

  // 8. Underneath: the floor and the wheel wells.
  const floor = 0.19;
  parts.trim.push(box([0.07, floor, 0], [4.3, 0.03, 1.2], DARK), box([(REAR + FRONT) / 2, floor, 0], [FRONT - REAR - 2 * ARCHES.r, 0.03, 1.74], DARK));
  // Under the overhangs, narrower toward the bumpers' rounded corners.
  const tray = (x0: number, x1: number, y: number, width: number) => box([(x0 + x1) / 2, y, 0], [x1 - x0, 0.03, width], DARK);
  parts.trim.push(tray(1.86, 2.3, 0.205, 1.66), tray(2.3, 2.399, 0.225, 1.12), tray(-2.3, -1.72, 0.245, 1.66), tray(-2.38, -2.3, 0.265, 1.5), tray(-2.429, -2.38, 0.29, 1.2));
  for (const axle of ARCHES.axles) parts.trim.push(...wheelWell(ARCHES, axle, 0.55, 0.79, 0.2, DARK).flatMap(pair));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][]).filter(([, list]) => list.length > 0).map(([surface, list]) => [surface, merged(list, `sedan ${surface}`)]));
}

// ---- The far body -----------------------------------------------------------------------------

/** The same surfaces with fewer points and grid lines, everything else a box or a patch of colour. */
function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick(BODY_SECTIONS, [0, CHAR, BELT, 7]), { along: 1, across: 1, creases: [1, 2], extraX: [-2.375, -2.2, -1.73, -0.95, 1.1, 1.87, 2.22, 2.37] });
  const cabin = new LoftSurface(pick(CABIN, [0, 1, 2, 4]), { along: 1, across: 1, extraX: [-1.94, -1.55, -1.2, -0.6, -0.1, 0.2, 0.4, 0.8] });
  const parts: BufferGeometry[] = [
    body.geometry((x, t) => (t < 1 && body.point(x, t, 1).y < 0.24 ? BLACK : BODY)),
    cabin.geometry((x, t) => (t < 1 || (t > 2 && (x > 0.42 || x < -1.2)) ? GLASS_FAR : BODY)),
  ];
  for (const s of SIDES) {
    parts.push(taillamp(body, 2, s, 0.012, false), headlamp(body, 2, s, 0.012, false));
    parts.push(box([0.7, 1.06, s * 0.966], [0.14, 0.11, 0.16], BODY));
    for (const axle of ARCHES.axles) {
      const arch = new CircleGeometry(ARCHES.r + 0.01, 8, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), DARK).translate(axle, ARCHES.y, s * 0.905));
      const disc = (r: number, z: number, hex: string, segments: number) => painted(new CylinderGeometry(r, r, 0.02, segments, 1, false).rotateX(Math.PI / 2), hex).translate(axle, WHEEL_R, s * z);
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 10).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, s * 0.795), disc(0.19, 0.9, '#80858a', 10));
    }
  }
  parts.push(box([NOSE + 0.01, 0.4, 0], [0.02, 0.2, 1.1], '#08090a'));
  return merged(parts, 'far sedan');
}

export default function sedan(): VehicleModel {
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return { kind: 'sedan', near: nearBody(), wheel: wheel(), axles, far: farBody(), lettering: [], lenses: null, lightBar: null, paintable: true };
}
