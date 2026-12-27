/**
 * A compact five-door hatchback of no make in particular: 4.24 m long, 1.80 m wide (1.96 m across the mirrors), 1.46 m
 * tall, 2.62 m wheelbase (0.86 m front overhang, 0.76 m rear). A short bonnet, a steeply raked windscreen and a long roof
 * over a near-upright rear hatch: the tailgate and its glass are the whole back of the car, with a small roof spoiler
 * above them and no boot lid. A rising belt, three side windows a side, two doors a side; black sills, arch mouldings and
 * lower bumpers; slim headlamps wrapping round the front corners, tail lamps wrapping round the rear corners and in
 * across the tailgate; a slim grille band with our emblem; ten-spoke alloys.
 *
 * Kept apart from the sedan and the SUV, its near relatives: shorter than both, with the sedan's low roof and the SUV's
 * upright back, a tailgate where the sedan has a boot lid, and less glass and cladding than the SUV.
 *
 * Seen: no one car. The outline is the usual one of a current compact five-door hatchback, read off the package given
 * for it (4.24 m long, 2.62 m wheelbase, 0.32 m wheels, 1.80 m body, roof around 1.46 m), with the body, arches, lamps
 * and wheels built from the same patterns as the sedan and the SUV and restyled to read as a hatchback beside them. The
 * face, the lamps' shapes and the wheels are our own. Guessed: depths across the car, the roof seen from close above,
 * the underside and the wheel wells; the exact heights of the lamps and the seams.
 */
import { CircleGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { archEdge, archLines, both, emblem, heightOn as surfaceHeight, lineAt, pair, rootOf, SIDES, wheelWell, type Arches, type Side } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import { BODY_PAINT } from '../paint.ts';
import { box, lathe, merged, painted, plate, roundedBox, tube } from '../shapes.ts';

const BODY = BODY_PAINT;
const BLACK = '#16181a';
const CLADDING = '#1b1d1f';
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

const FRONT = 1.25;
const REAR = -1.37;
const WHEEL_R = 0.32;
/** The middle of a wheel across the car. */
const TRACK = 0.79;
const ARCHES: Arches = { axles: [REAR, FRONT], y: 0.305, r: 0.38 };
/** The body's lower edge drops from an arch's end to the sill over this length (m). */
const BESIDE = 0.004;
const SILL = 0.18;
/** The front of the body, its flat face: the grille and the plate stand on it. Above it the face leans back to the bonnet. */
const NOSE = 2.11;
/** The back of the body, the bumper's flat face; above it the tailgate leans forward. */
const TAIL_END = -2.13;

// ---- The two surfaces -------------------------------------------------------------------------

/**
 * A section of the lower body: `w` the half width at the shoulder crease (`char`, the widest), `sill` the bottom edge,
 * `belt` the shoulder's edge under the glass (the bonnet's, the tailgate's and the quarter's edge), `crease` a soft line
 * along the bonnet and the tailgate, `top` the centre line, `low` pulling the lower side in.
 */
const bodySection = (x: number, w: number, sill: number, char: number, belt: number, crease: number, top: number, low = 0.04): Section => ({
  x, points: [
    [w - low - 0.06, sill], [w - low * 0.5 - 0.012, sill + (char - sill) * 0.45], [w, char], [w - 0.02, char + (belt - char) * 0.55],
    // The shoulder rolls over into the bonnet and the tailgate: a round from the side to a soft line on top.
    [w - 0.05, belt - 0.018], [w - 0.14, belt + 0.014], [w * 0.4, (crease + top) / 2 + 0.003], [0, top],
  ],
});
/** Point indices of the lower body: the shoulder crease, the shoulder's edge (rounded), the soft line where the round meets the top. */
const CHAR = 2;
const BELT = 4;
const CREASE = 5;

const BODY_SECTIONS: readonly Section[] = [
  // The bumper's flat face, then the tailgate leaning forward, then the rear quarters.
  bodySection(TAIL_END, 0.61, 0.34, 0.54, 0.63, 0.642, 0.647, 0.02),
  bodySection(-2.125, 0.7, 0.325, 0.585, 0.705, 0.718, 0.723, 0.02),
  bodySection(-2.115, 0.78, 0.31, 0.65, 0.79, 0.802, 0.807, 0.02),
  bodySection(-2.095, 0.825, 0.29, 0.72, 0.875, 0.888, 0.894, 0.025),
  bodySection(-2.07, 0.855, 0.27, 0.78, 0.935, 0.95, 0.956, 0.03),
  bodySection(-2.04, 0.875, 0.25, 0.82, 0.985, 1, 1.008, 0.03),
  bodySection(-2, 0.887, 0.23, 0.842, 1.015, 1.032, 1.041, 0.035),
  bodySection(-1.96, 0.893, 0.21, 0.856, 1.032, 1.05, 1.06, 0.04),
  bodySection(-1.9, 0.897, 0.195, 0.866, 1.045, 1.063, 1.074, 0.04),
  bodySection(-1.78, 0.899, SILL, 0.872, 1.052, 1.07, 1.083),
  bodySection(-1.55, 0.9, SILL, 0.872, 1.052, 1.073, 1.087),
  bodySection(-1.25, 0.9, SILL, 0.87, 1.047, 1.067, 1.081),
  bodySection(-0.85, 0.9, SILL, 0.862, 1.03, 1.048, 1.06),
  bodySection(-0.45, 0.9, SILL, 0.85, 1.012, 1.028, 1.04),
  bodySection(-0.05, 0.9, SILL, 0.838, 0.995, 1.01, 1.021),
  bodySection(0.35, 0.899, SILL, 0.828, 0.983, 0.997, 1.007),
  bodySection(0.7, 0.897, SILL, 0.82, 0.971, 0.986, 0.996),
  bodySection(0.95, 0.895, SILL, 0.815, 0.955, 0.972, 0.982),
  bodySection(1.2, 0.892, SILL, 0.806, 0.938, 0.958, 0.967),
  bodySection(1.45, 0.888, 0.185, 0.795, 0.915, 0.938, 0.948),
  bodySection(1.72, 0.876, 0.19, 0.775, 0.878, 0.905, 0.916),
  bodySection(1.9, 0.855, 0.2, 0.745, 0.83, 0.86, 0.872),
  bodySection(2, 0.82, 0.21, 0.705, 0.795, 0.825, 0.836, 0.035),
  bodySection(2.06, 0.78, 0.22, 0.665, 0.755, 0.78, 0.79, 0.03),
  bodySection(2.095, 0.72, 0.235, 0.625, 0.725, 0.745, 0.754, 0.025),
  bodySection(2.105, 0.66, 0.25, 0.585, 0.68, 0.696, 0.704, 0.02),
  bodySection(NOSE, 0.61, 0.265, 0.55, 0.652, 0.668, 0.676, 0.02),
];

/**
 * A section of the cabin: the foot of the side glass (on the shoulder), the top of the side glass, the roof's edge, the
 * roof halfway in and its centre line. Under the screens all but the foot come down to the shoulder.
 */
const cabinSection = (x: number, foot: readonly [number, number], glass: readonly [number, number], rail: readonly [number, number], mid: number, top: number): Section =>
  ({ x, points: [foot, glass, rail, [rail[0] * 0.56, mid], [0, top]] });

const CABIN: readonly Section[] = [
  // The rear screen rising off the tailgate, then the roof to the top of the windscreen.
  cabinSection(-1.99, [0.848, 1.016], [0.842, 1.024], [0.802, 1.036], 1.044, 1.052),
  cabinSection(-1.96, [0.848, 1.027], [0.836, 1.054], [0.798, 1.068], 1.081, 1.089),
  cabinSection(-1.92, [0.848, 1.037], [0.832, 1.1], [0.795, 1.122], 1.141, 1.149),
  cabinSection(-1.87, [0.848, 1.043], [0.826, 1.165], [0.78, 1.198], 1.224, 1.233),
  cabinSection(-1.81, [0.848, 1.046], [0.812, 1.25], [0.752, 1.298], 1.333, 1.343),
  cabinSection(-1.74, [0.848, 1.047], [0.78, 1.35], [0.712, 1.4], 1.432, 1.443),
  cabinSection(-1.55, [0.848, 1.047], [0.722, 1.355], [0.69, 1.406], 1.439, 1.45),
  cabinSection(-1.35, [0.848, 1.043], [0.712, 1.365], [0.68, 1.412], 1.445, 1.456),
  cabinSection(-1.1, [0.848, 1.036], [0.705, 1.37], [0.675, 1.416], 1.449, 1.46),
  cabinSection(-0.8, [0.848, 1.022], [0.7, 1.369], [0.67, 1.418], 1.451, 1.462),
  cabinSection(-0.45, [0.848, 1.007], [0.698, 1.36], [0.668, 1.414], 1.449, 1.46),
  cabinSection(-0.1, [0.848, 0.992], [0.7, 1.348], [0.668, 1.404], 1.441, 1.452),
  cabinSection(0.15, [0.848, 0.984], [0.706, 1.328], [0.675, 1.388], 1.425, 1.436),
  cabinSection(0.33, [0.848, 0.979], [0.72, 1.295], [0.692, 1.362], 1.399, 1.41),
  // The windscreen dropping to the cowl.
  cabinSection(0.5, [0.848, 0.974], [0.742, 1.235], [0.728, 1.262], 1.297, 1.308),
  cabinSection(0.68, [0.848, 0.968], [0.778, 1.125], [0.768, 1.148], 1.178, 1.19),
  cabinSection(0.82, [0.848, 0.961], [0.816, 1.035], [0.808, 1.055], 1.078, 1.088),
  cabinSection(0.93, [0.848, 0.953], [0.843, 0.975], [0.838, 0.982], 0.992, 0.998),
  cabinSection(1, [0.848, 0.946], [0.846, 0.948], [0.844, 0.955], 0.982, 0.99),
];

/** t where the body's right side is `y` m up at x. */
const heightOn = (s: LoftSurface, x: number, y: number, upTo = BELT): number => surfaceHeight(s, x, y, upTo);

const DOOR_FRONT = 0.82;
const DOOR_SPLIT = -0.1;
const DOOR_BACK = -1.06;

/** Where a surface's front is `y` m up and `z` m out: the place on the face leaning back over the grille, as (x, t) with t past `belt`. */
function onFront(s: LoftSurface, belt: number, y: number, z: number): readonly [number, number] {
  const across = (t: number): number => rootOf((x) => y - s.point(x, t, 1).y, 2, NOSE);
  const t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 3);
  return [across(t), t];
}

/** Where a surface's back is `y` m up and `z` m out: the place on the leaning tailgate, as (x, t) with t past `belt`. */
function onBack(s: LoftSurface, belt: number, y: number, z: number): readonly [number, number] {
  const across = (t: number): number => rootOf((x) => s.point(x, t, 1).y - y, TAIL_END, -1.9);
  const t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 3);
  return [across(t), t];
}

// ---- Lamps ------------------------------------------------------------------------------------

/** The headlamp's heights, the back edge on the fender as (y, x), how far in it reaches on the face. */
const HEADLAMP = { low: 0.705, high: 0.79, inner: 0.4 } as const;
const HEADLAMP_BACK = [[0.705, 1.62], [0.79, 1.84]] as const;
/**
 * A slim headlamp round the corner: a lit strip along its foot, the chamber and lens over it, an amber end at the back
 * on the fender.
 */
function headlamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = HEADLAMP;
  const ys = fine ? [low, low + 0.008, 0.725, 0.75, 0.772, high] : [low, high];
  // Columns: shares of the way from the back edge to the corner, then of the way on across the face.
  // Close together toward the corner, where the fender turns round onto the face: wider apart, the lamp's flat cells cut under it.
  const fender = fine ? [0, 0.08, 0.3, 0.55, 0.72, 0.84, 0.92, 0.97, 1] : [0, 1];
  const face = fine ? [0.35, 0.7, 1] : [1];
  const rows = ys.map((y) => {
    const back = lineAt(HEADLAMP_BACK, y), corner = rootOf((x) => y - s.point(x, belt, 1).y, 1.9, NOSE);
    const edge = s.point(corner, belt, 1).z;
    return [
      ...fender.map((u) => { const x = back + (corner - back) * u; return [x, u === 1 ? belt : heightOn(s, x, y, belt)] as const; }),
      ...face.map((u) => onFront(s, belt, y, edge + (inner - edge) * u)),
    ];
  });
  const columns = fender.length + face.length - 1;
  return s.sheet(rows, side, lift, (row, k) => {
    if (!fine) return LENS;
    if (row === 0 || row === ys.length - 2 || k === columns - 1) return HOUSING;
    if (row === 1) return REFLECTOR;
    if (k < 2) return AMBER;
    return row === 2 ? CHAMBER : LENS;
  });
}

/** The tail lamp's heights and how far in it reaches across the tailgate; its front edge on the quarter as (y, x), leaning forward toward the top. */
const TAILLAMP = { low: 0.85, high: 0.99, inner: 0.42 } as const;
const TAILLAMP_FRONT = [[0.85, -1.87], [0.92, -1.82], [0.99, -1.77]] as const;
/**
 * A tail lamp from the quarter round the corner and on across the tailgate: red in a dark rim, a darker bar through it,
 * a white reversing lamp at its inner end.
 */
function taillamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = TAILLAMP, rim = 0.008;
  const ys = fine ? [low, low + rim, 0.888, 0.91, 0.922, 0.942, high - rim, high] : [low, high];
  // Columns: shares of the way from the front edge to the corner, then of the way on across the tailgate.
  // Close together toward the corner, where the quarter turns round onto the back: wider apart, the lamp's flat cells cut under it.
  const quarter = fine ? [0, 0.04, 0.2, 0.4, 0.6, 0.75, 0.85, 0.92, 0.97, 1] : [0, 1];
  const face = fine ? [0.2, 0.4, 0.6, 0.78, 0.9, 1] : [0.5, 1];
  const rows = ys.map((y) => {
    const front = lineAt(TAILLAMP_FRONT, y), corner = rootOf((x) => s.point(x, belt, 1).y - y, TAIL_END, -1.9);
    const edge = s.point(corner, belt, 1).z;
    return [
      ...quarter.map((u) => { const x = front + (corner - front) * u; return [x, u === 1 ? belt : heightOn(s, x, y, belt)] as const; }),
      ...face.map((u) => onBack(s, belt, y, edge + (inner - edge) * u)),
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

/** A 16-inch alloy with ten spokes, broad and slim by turns (a half turn of a spoke does not repeat it), its cap, and the tyre. */
function wheel(): VehicleParts {
  const tyre = lathe([
    [0.23, -0.108], [0.29, -0.105], [0.313, -0.086], [0.32, -0.052], [0.32, 0.052], [0.313, 0.086], [0.29, 0.105], [0.23, 0.108], [0.21, 0.1],
  ], 28, RUBBER);
  const rim = lathe([[0.21, 0.1], [0.206, 0.106], [0.199, 0.098], [0.192, 0.058], [0.192, 0.058], [0.068, 0.068], [0.053, 0.082]], 30, '#33373b');
  // What is seen of the wheel from under the car: brake and hub, one dark plate.
  const back = painted(new CircleGeometry(0.235, 16).rotateY(Math.PI).translate(0, 0, -0.102), DARK);
  const spokes = Array.from({ length: 10 }, (_, k) => {
    const wide = k % 2 === 0 ? 0.036 : 0.021, a = (k * Math.PI) / 5;
    return box([0.125, 0, 0.082 - (k % 2) * 0.006], [0.145, wide, 0.022], ALLOY).rotateZ(a);
  });
  const lip = lathe([[0.206, 0.108], [0.197, 0.11], [0.189, 0.102]], 30, ALLOY);
  const hub = lathe([[0.058, 0.078], [0.056, 0.093], [0.038, 0.098], [0, 0.1]], 14, ALLOY);
  return {
    trim: merged([tyre, rim, back, lip, hub, ...spokes], 'hatchback wheel'),
  };
}

// ---- The near body ----------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const body = new LoftSurface(BODY_SECTIONS, {
    along: 16, across: 3, creases: [CHAR, CREASE], bottom: { edge: archEdge(ARCHES), upTo: CHAR },
    extraX: [...archLines(ARCHES, BESIDE), DOOR_FRONT, DOOR_SPLIT, DOOR_BACK, -2.115, -2.07, -2, -1.96, -1.9, 1.72, 1.9, 2, 2.06, 2.095],
  });
  const cabin = new LoftSurface(CABIN, {
    along: 14, across: 2,
    extraX: [-1.985, -1.96, -1.92, -1.87, -1.81, -1.74, -1.55, -1.35, -1.1, -0.8, -0.45, -0.1, 0.15, 0.31, 0.33, 0.5, 0.68, 0.82, 0.93, 0.97],
  });
  const at = (x: number, y: number): readonly [number, number] => [x, heightOn(body, x, y)];

  // 1. Body and roof.
  parts.paint.push(body.geometry(() => BODY), cabin.geometry(() => BODY));

  // 2. Glass: windscreen, the doors', the quarter light, the rear screen.
  const pane = (back: readonly [number, number], front: readonly [number, number], s: Side, columns: number) =>
    cabin.slanted(0.1, back, 0.95, front, s, 0.005, columns, 2);
  for (const s of SIDES) {
    parts.glass.push(
      painted(cabin.patch(0.31, 0.97, 2.05, 4, s, 0.005)),
      painted(cabin.patch(-1.985, -1.74, 2, 4, s, 0.005)),
      pane([DOOR_SPLIT + 0.04, 0.68], [DOOR_SPLIT + 0.04, 0.26], s, 6),
      pane([-0.89, DOOR_SPLIT - 0.04], [-1, DOOR_SPLIT - 0.04], s, 5),
      pane([-1.56, -0.94], [-1.43, -1.05], s, 3),
    );
    // Black B pillar and the divider between the rear door's glass and the quarter light.
    parts.trim.push(cabin.strip([[DOOR_SPLIT, 0.08], [DOOR_SPLIT, 0.98]], s, 0.085, 0.007, BLACK));
    parts.trim.push(cabin.strip([[-0.9, 0.06], [-1.02, 0.98]], s, 0.075, 0.007, BLACK));
    // Black mouldings along the top of the glass and under it.
    parts.trim.push(cabin.strip([[0.68, 1], [-1.52, 1]], s, 0.016, 0.0075, BLACK), cabin.strip([[0.68, 0.06], [-1.62, 0.06]], s, 0.022, 0.0075, BLACK));
  }
  // The black cowl under the windscreen, the wipers resting on it, and the rear wiper on the hatch's glass.
  parts.trim.push(...both((s) => painted(cabin.patch(0.97, 1, 1.8, 4, s, 0.004), BLACK)));
  for (const z of [-0.05, 0.48]) parts.trim.push(tube([[0.986, 0.999, z - 0.42], [0.979, 1.001, z], [0.973, 1.004, z + 0.06]], 0.008, BLACK, 4, 4));
  parts.trim.push(tube([[-1.955, 1.1, -0.05], [-1.935, 1.145, 0.14], [-1.91, 1.19, 0.32], [-1.895, 1.225, 0.42]], 0.008, BLACK, 5, 4));
  // The spoiler over the rear screen, carrying the roof's line on.
  const spoiler = (g: BufferGeometry): BufferGeometry => g.rotateZ(-0.05).translate(-1.75, 1.452, 0);
  parts.paint.push(spoiler(roundedBox([0, 0, 0], [0.22, 0.036, 1.3], 0.014, BODY)));
  parts.trim.push(spoiler(roundedBox([-0.02, -0.022, 0], [0.18, 0.012, 1.22], 0.005, BLACK)));

  // 3. Gaps: doors, bonnet, the hatch's shut line, the fuel door (right).
  for (const s of SIDES) {
    parts.trim.push(body.strip([at(DOOR_FRONT, 0.24), [DOOR_FRONT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(DOOR_SPLIT, 0.22), [DOOR_SPLIT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(-0.93, 0.24), at(-0.95, 0.5), at(-0.98, 0.72), at(-1.02, 0.87), at(-1.05, 0.97), [DOOR_BACK, BELT - 0.03]], s, 0.007, 0.004, GAP));
    // The bonnet's edge, along the fender and round the top of the nose.
    parts.trim.push(body.strip([[0.94, BELT + 0.2], [1.72, BELT + 0.2], [2, BELT + 0.38], [2.085, CREASE + 0.45], [2.102, 7]], s, 0.006, 0.003, GAP));
    // The hatch: up the back beside the lamps (hidden under them where they cross) and across under them.
    parts.trim.push(body.strip([onBack(body, BELT, 0.69, 0.66), onBack(body, BELT, 0.86, 0.655), onBack(body, BELT, 1, 0.65)], s, 0.006, 0.003, GAP));
    parts.trim.push(body.strip([onBack(body, BELT, 0.69, 0.66), onBack(body, BELT, 0.69, 0.33), onBack(body, BELT, 0.69, 0)], s, 0.006, 0.003, GAP));
  }
  const fuel = [at(-1.42, 0.86), at(-1.42, 0.98), at(-1.54, 0.98), at(-1.54, 0.86)];
  fuel.forEach((from, i) => parts.trim.push(body.strip([from, fuel[(i + 1) % 4]!], 1, 0.005, 0.003, GAP)));

  // 4. Black only where it must be: the sill, the bumpers' lower corners, black arch mouldings.
  for (const s of SIDES) {
    parts.trim.push(painted(body.patch(REAR + ARCHES.r + BESIDE, FRONT - ARCHES.r - BESIDE, 0, heightOn(body, 0, 0.265), s, 0.006), BLACK));
    parts.trim.push(painted(body.patch(2, NOSE, 0, heightOn(body, 2.06, 0.31), s, 0.006), CLADDING));
    parts.trim.push(painted(body.patch(TAIL_END, -1.9, 0, heightOn(body, -2.02, 0.62), s, 0.008), CLADDING));
    for (const axle of ARCHES.axles) {
      const r = ARCHES.r + 0.022;
      const ring = Array.from({ length: 13 }, (_, k) => (k * Math.PI) / 12).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCHES.y + r * Math.sin(a);
        return [x, y, s * (body.point(x, heightOn(body, x, y), 1).z - 0.016)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.trim.push(tube([[start[0], SILL + 0.06, start[2]], ...ring, [foot[0], SILL + 0.06, foot[2]]], 0.028, CLADDING, 16, 5));
    }
  }

  // 5. The nose: a slim grille band with our emblem between the lamps, a wide lower intake with the plate, the headlamps.
  const front = (y: number): number => body.point(NOSE, heightOn(body, NOSE, y), 1).z;
  const bandLow = 0.575, bandHigh = 0.655;
  parts.trim.push(plate([[-front(bandHigh) + 0.01, bandHigh], [front(bandHigh) - 0.01, bandHigh], [front(bandLow) - 0.01, bandLow], [-front(bandLow) + 0.01, bandLow]], NOSE + 0.001, 1, '#08090a'));
  for (const y of [0.596, 0.634]) parts.chrome.push(box([NOSE + 0.003, y, 0], [0.004, 0.005, 2 * front(y) - 0.08]));
  const badge = emblem(NOSE + 0.002, 0.615);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  // The lower intake, wide and low, dark bars across it, the plate standing on it.
  parts.trim.push(plate([[-0.58, 0.5], [0.58, 0.5], [0.5, 0.3], [-0.5, 0.3]], NOSE + 0.001, 1, '#08090a'));
  for (let k = 0; k < 4; k++) parts.trim.push(box([NOSE + 0.004, 0.33 + k * 0.045, 0], [0.008, 0.008, 1.02 + (k - 1.5) * 0.07], '#25282b'));
  parts.trim.push(box([NOSE + 0.018, 0.405, 0], [0.012, 0.155, 0.31], PLATE));
  for (const s of SIDES) parts.lamp.push(headlamp(body, BELT, s, 0.005, true));

  // 6. The tail: lamps round the corners and across the tailgate, the plate on the bumper, reflectors, exhaust.
  parts.lamp.push(...both((s) => taillamp(body, BELT, s, 0.006, true)));
  const back = (y: number): number => body.point(TAIL_END, heightOn(body, TAIL_END, y, 7), 1).z;
  // A low black panel across the bumper's face, under the plate.
  parts.trim.push(plate([[-back(0.56) + 0.02, 0.56], [back(0.56) - 0.02, 0.56], [back(0.32) - 0.02, 0.32], [-back(0.32) + 0.02, 0.32]], TAIL_END - 0.001, -1, CLADDING));
  parts.trim.push(plate([[-0.19, 0.41], [0.19, 0.41], [0.19, 0.585], [-0.19, 0.585]], TAIL_END - 0.001, -1, '#101214'));
  parts.trim.push(box([TAIL_END - 0.006, 0.4975, 0], [0.008, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    parts.lamp.push(painted(body.patch(-2.12, -2.03, heightOn(body, -2.07, 0.42), heightOn(body, -2.07, 0.455), s, 0.012), TAIL));
    parts.trim.push(lathe([[0.03, -0.05], [0.032, 0.02], [0.026, 0.02], [0.024, -0.04]], 12, '#2b2e31').rotateY(-Math.PI / 2).translate(TAIL_END + 0.015, 0.35, s * 0.46));
  }

  // 7. Mirrors, handles.
  for (const s of SIDES) {
    // The shell in the body's colour on a black foot, the glass chrome.
    parts.paint.push(roundedBox([0.72, 1.05, s * 0.915], [0.14, 0.11, 0.13], 0.045, BODY, 2));
    parts.trim.push(roundedBox([0.77, 0.988, s * 0.86], [0.09, 0.04, 0.08], 0.012, BLACK));
    parts.chrome.push(box([0.652, 1.05, s * 0.918], [0.005, 0.085, 0.11]));
    for (const [x, y] of [[0.38, 0.895], [-0.68, 0.915]] as const) {
      const z = body.point(x, heightOn(body, x, y), 1).z;
      parts.paint.push(roundedBox([x, y, s * (z + 0.016)], [0.19, 0.03, 0.022], 0.01, BODY));
      parts.trim.push(box([x, y, s * (z - 0.002)], [0.21, 0.046, 0.01], GAP));
    }
  }

  // 8. Underneath: the floor and the wheel wells.
  const tray = (x0: number, x1: number, y: number, width: number) => box([(x0 + x1) / 2, y, 0], [x1 - x0, 0.03, width], DARK);
  parts.trim.push(box([-0.06, 0.195, 0], [4, 0.03, 1.2], DARK), box([(REAR + FRONT) / 2, 0.195, 0], [FRONT - REAR - 2 * ARCHES.r, 0.03, 1.74], DARK));
  parts.trim.push(tray(1.64, 2.02, 0.21, 1.68), tray(2.02, 2.09, 0.235, 1.5), tray(2.09, 2.105, 0.26, 1.2));
  parts.trim.push(tray(-1.95, -1.76, 0.215, 1.68), tray(-2.04, -1.95, 0.23, 1.68), tray(-2.1, -2.04, 0.255, 1.45), tray(-2.13, -2.1, 0.29, 1.15));
  for (const axle of ARCHES.axles) parts.trim.push(...wheelWell(ARCHES, axle, 0.54, 0.79, 0.21, DARK).flatMap(pair));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][]).filter(([, list]) => list.length > 0).map(([surface, list]) => [surface, merged(list, `hatchback ${surface}`)]));
}

// ---- The far body -----------------------------------------------------------------------------

/** The same surfaces with fewer points and grid lines, everything else a box or a patch of colour. */
function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick(BODY_SECTIONS, [0, CHAR, BELT, 7]), { along: 1, across: 1, creases: [1, 2], extraX: [-2.115, -2.04, -1.9, -1.74, -0.95, 0.86, 1.63, 1.9, 2, 2.06] });
  const cabin = new LoftSurface(pick(CABIN, [0, 1, 2, 4]), { along: 1, across: 1, extraX: [-1.96, -1.92, -1.87, -1.81, -1.74, -1.35, -0.8, -0.1, 0.31, 0.33, 0.5, 0.82] });
  const parts: BufferGeometry[] = [
    body.geometry((x, t) => (t < 1 && body.point(x, t, 1).y < (x < -1.9 ? 0.52 : x > 2 ? 0.31 : 0.27) ? CLADDING : BODY)),
    cabin.geometry((x, t) => (t < 1 || (t > 2 && (x > 0.31 || x < -1.74)) ? GLASS_FAR : BODY)),
  ];
  for (const s of SIDES) {
    parts.push(taillamp(body, 2, s, 0.012, false), headlamp(body, 2, s, 0.012, false));
    parts.push(box([0.72, 1.05, s * 0.915], [0.14, 0.11, 0.13], BODY));
    for (const axle of ARCHES.axles) {
      const arch = new CircleGeometry(ARCHES.r + 0.025, 8, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), CLADDING).translate(axle, ARCHES.y, s * 0.915));
      const disc = (r: number, z: number, hex: string, segments: number) => painted(new CylinderGeometry(r, r, 0.02, segments, 1, false).rotateX(Math.PI / 2), hex).translate(axle, WHEEL_R, s * z);
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 10).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, s * TRACK), disc(0.195, 0.9, '#80858a', 10));
    }
  }
  parts.push(box([-1.75, 1.452, 0], [0.22, 0.04, 1.3], BODY), box([NOSE + 0.005, 0.615, 0], [0.02, 0.085, 0.9], '#08090a'), box([NOSE + 0.005, 0.4, 0], [0.02, 0.19, 1.05], '#08090a'));
  return merged(parts, 'far hatchback');
}

export default function hatchback(): VehicleModel {
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return { kind: 'hatchback', near: nearBody(), wheel: wheel(), axles, far: farBody(), lettering: [], lenses: null, lightBar: null, paintable: true };
}
