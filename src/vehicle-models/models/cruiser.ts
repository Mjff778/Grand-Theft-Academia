/**
 * City police cruiser: a Ford Police Interceptor Utility (the 2020– Explorer), 5.05 m long, 5.3 m with its push bar,
 * 2.0 m wide, 1.78 m tall, 3.03 m wheelbase set forward (0.85 m front overhang, 1.18 m rear), belt line at about 1.2 m.
 * Battleship grey with both doors white and a big POLICE across them; no crest, unit number or agency name, and an
 * emblem of our own in the grille.
 *
 * What makes it read as one: a high, nearly flat hood ending in an upright blunt nose; a wide hexagonal black mesh grille
 * between slim headlamps that sweep back round the corners; thick black arch mouldings and sill cladding; a windscreen
 * raked to the roof in one line; a body-grey C pillar slanting between the rear door's glass and a long quarter window,
 * behind which the roof floats on black glass; tail lamps that reach forward along the quarters; a tall Setina push bar.
 *
 * Seen (photographs, 2026-12-16): a city unit straight from the side (the heights, the windows, the door gaps and the
 * livery's border were measured on it, 155.8 px a metre, with the wheelbase as the scale); Battleshield's white patrol
 * unit from the side (checked against it: window layout, arch mouldings, cladding, tail lamp) and from the rear; a city
 * unit from the front and front three-quarter (grille, bumper, push bar, light bar); Gmotorcars' 2022 unit from the rear
 * three-quarter; the black steel wheel's chrome cap. Guessed: depths across the car, the roof seen from close above, the
 * underside and the wheel wells.
 */
import { CircleGeometry, CylinderGeometry, Quaternion, Vector3, type BufferGeometry } from 'three';
import { archEdge, archLines as linesRound, both, emblem, heightOn as surfaceHeight, lineAt, pair, rootOf, SIDES, wheelWell, type Arches, type Side } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, Lettering, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import { box, flasher, lathe, merged, painted, plate, roundedBox, tube } from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';

const GREY = '#6a6e73';
const WHITE = '#f3f3f0';
const INK = '#111111';
const BLACK = '#16181a';
const RUBBER = '#1b1c1e';
const STEEL = '#232629';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#f4f7f9';
const HOUSING = '#1d2226';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAIL_DARK = '#5c0d11';
const RED = '#ff2a2a';
const BLUE = '#2a5cff';

const REAR = -1.476;
const FRONT = 1.549;
const AXLES = [REAR, FRONT] as const;
const WHEEL_R = 0.37;
/** The middle of a wheel across the car. */
const TRACK = 0.845;
/** The wheel arch: a half circle about (axle, ARCH_Y), its ends straight down to the sill. */
const ARCH_Y = 0.38;
const ARCH_R = 0.46;
const SILL = 0.25;
const ARCHES: Arches = { axles: AXLES, y: ARCH_Y, r: ARCH_R };

// ---- The two surfaces -------------------------------------------------------------------------

/**
 * A section of the lower body. `w` is the half width at the door's widest, `sill` the bottom edge, `belt` the shoulder's
 * edge, `crease` the power crease along the hood (or the same place on the flat under the cabin), `top` the centre line.
 * `low` pulls the lower side in (the bumpers' corners).
 */
const bodySection = (x: number, w: number, sill: number, belt: number, crease: number, top: number, low = 0.05): Section => {
  const rise = (share: number) => sill + (belt - sill) * share;
  return { x, points: [
    [w - low - 0.05, sill], [w - low * 0.4, rise(0.22)], [w, rise(0.56)], [w - 0.012, rise(0.85)],
    [w - 0.055, belt], [w * 0.6, crease], [w * 0.32, (crease + top) / 2 + 0.004], [0, top],
  ] };
};
/** Point indices of the lower body: the shoulder's edge and the hood's crease. */
const BELT = 4;
const CREASE = 5;

const BODY: readonly Section[] = [
  bodySection(-2.6, 0.7, 0.36, 0.6, 0.615, 0.62, 0.02),
  bodySection(-2.575, 0.8, 0.33, 0.68, 0.7, 0.71, 0.02),
  bodySection(-2.53, 0.875, 0.3, 0.88, 0.91, 0.93, 0.02),
  bodySection(-2.47, 0.92, 0.28, 1.1, 1.13, 1.15, 0.02),
  bodySection(-2.4, 0.945, 0.27, 1.19, 1.21, 1.22, 0.03),
  bodySection(-2.2, 0.975, SILL, 1.215, 1.23, 1.235),
  bodySection(-1.5, 0.99, SILL, 1.21, 1.225, 1.23),
  bodySection(-0.2, 0.985, SILL, 1.19, 1.2, 1.21),
  bodySection(0.95, 0.985, SILL, 1.17, 1.19, 1.2),
  bodySection(1.3, 0.985, SILL, 1.145, 1.18, 1.195),
  bodySection(1.75, 0.98, SILL, 1.095, 1.145, 1.16),
  bodySection(2.05, 0.955, SILL, 1.045, 1.1, 1.12),
  bodySection(2.2, 0.91, 0.24, 1.01, 1.065, 1.085),
  bodySection(2.3, 0.84, 0.235, 0.98, 1.025, 1.045, 0.03),
  bodySection(2.36, 0.75, 0.235, 0.955, 0.985, 1.0, 0.02),
  bodySection(2.395, 0.66, 0.24, 0.925, 0.94, 0.95, 0.02),
];

/**
 * A section of the cabin: the foot of the side glass (a little under the shoulder), the top of the side glass, the roof's
 * edge, the roof halfway in and its centre line. Over the windscreen and the tailgate all but the foot come down to the belt.
 */
const cabinSection = (x: number, foot: readonly [number, number], glass: readonly [number, number], rail: readonly [number, number], mid: number, top: number): Section =>
  ({ x, points: [foot, glass, rail, [rail[0] * 0.56, mid], [0, top]] });

const CABIN: readonly Section[] = [
  cabinSection(-2.43, [0.83, 1.17], [0.825, 1.175], [0.81, 1.18], 1.19, 1.195),
  cabinSection(-2.36, [0.85, 1.17], [0.8, 1.26], [0.765, 1.3], 1.325, 1.335),
  cabinSection(-2.24, [0.87, 1.17], [0.755, 1.46], [0.69, 1.515], 1.56, 1.575),
  cabinSection(-2.16, [0.88, 1.17], [0.735, 1.555], [0.655, 1.62], 1.665, 1.68),
  cabinSection(-2.0, [0.885, 1.17], [0.725, 1.585], [0.64, 1.655], 1.71, 1.725),
  cabinSection(-1.5, [0.895, 1.17], [0.73, 1.605], [0.65, 1.685], 1.74, 1.757),
  cabinSection(-0.7, [0.9, 1.17], [0.735, 1.62], [0.66, 1.7], 1.758, 1.775),
  cabinSection(-0.05, [0.9, 1.165], [0.735, 1.612], [0.665, 1.69], 1.745, 1.762),
  cabinSection(0.2, [0.9, 1.16], [0.735, 1.575], [0.67, 1.655], 1.71, 1.727),
  cabinSection(0.36, [0.9, 1.155], [0.745, 1.5], [0.69, 1.585], 1.645, 1.665),
  cabinSection(0.7, [0.895, 1.15], [0.8, 1.315], [0.765, 1.39], 1.455, 1.48),
  cabinSection(1.0, [0.88, 1.14], [0.862, 1.16], [0.838, 1.205], 1.275, 1.305),
  cabinSection(1.1, [0.87, 1.13], [0.865, 1.135], [0.85, 1.14], 1.195, 1.22),
];

/** The height of the sill, up and over each wheel. */
const sillEdge = archEdge(ARCHES);

/** The body's lower edge drops from an arch's end to the sill over this length (m); what lies along it starts beyond. */
const BESIDE = 0.004;
const archLines = linesRound(ARCHES, BESIDE);

const DOOR_FRONT = 0.95;
const DOOR_SPLIT = -0.215;

/** t where the body's right side is `y` m up at x. */
const heightOn = (s: LoftSurface, x: number, y: number, upTo = BELT): number => surfaceHeight(s, x, y, upTo);

/** Both doors are white, from behind the front arch to a border that curls round the top of the rear one (unit 6048). */
const WHITE_AREA: readonly (readonly [x: number, y: number])[] = [
  [0.944, 0.42], [0.944, 1.3], [-1.426, 1.3], [-1.426, 1.02], [-1.39, 0.955], [-1.246, 0.93], [-1.096, 0.81], [-1.006, 0.65], [-0.966, 0.42],
];

function inside(polygon: readonly (readonly [number, number])[], x: number, y: number): boolean {
  let within = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i]!, [bx, by] = polygon[j]!;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
  }
  return within;
}

const livery = (s: LoftSurface) => (x: number, t: number): string => {
  // The flat ends are the bumpers' lower faces; the rear one's black runs round the corner.
  if (x > 2.39 && s.point(x, t, 1).y < 0.385) return BLACK;
  if (x < -2.4 && s.point(x, t, 1).y < 0.6) return BLACK;
  return t < BELT + 0.5 && x > -1.43 && x < 0.95 && inside(WHITE_AREA, x, s.point(x, t, 1).y) ? WHITE : GREY;
};
/** The foot of the cabin's side, under the glass, carries the doors' white up to the moulding. */
const cabinLivery = (x: number, t: number): string => (t < 0.13 && x > -1.3 && x < 0.93 ? WHITE : GREY);

// ---- Lamps ------------------------------------------------------------------------------------
// Each is one sheet on the body's surface, its rows at heights of their own so that it runs level round the corner.

/** The headlamp's lower edge (x, y): level beside the grille, rising to a point on the fender. */
const HEADLAMP_FOOT = [[2.02, 1.03], [2.09, 0.935], [2.2, 0.868], [2.395, 0.8]] as const;
/** A headlamp from the grille back to a point under the hood's edge (t `belt`): a dark housing, a lit strip along its foot, an amber end. */
function headlamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const xs = fine ? [2.02, 2.05, 2.08, 2.115, 2.16, 2.2, 2.25, 2.3, 2.33, 2.36, 2.383, 2.395] : [2.02, 2.2, 2.3, 2.395];
  const rows = (fine ? [0, 0.012, 0.03, 0.07, 1] : [0, 1]).map((up) => xs.map((x) => {
    const foot = lineAt(HEADLAMP_FOOT, x), top = s.point(x, belt, 1).y - 0.012;
    return [x, heightOn(s, x, Math.max(foot, Math.min(foot + up, top)), belt)] as const;
  }));
  const last = xs.length - 2;
  return s.sheet(rows, side, lift, (row, k) => {
    if (!fine) return LENS;
    if (k > 0 && k < 3) return row >= 1 ? AMBER : HOUSING;
    return row === 1 && k >= 3 && k < last ? REFLECTOR : HOUSING;
  });
}

const TAILLAMP = { low: 0.915, high: 1.145, inner: 0.655 } as const;
/** The tail lamp's front edge on the quarter, as (y, x): it leans forward to a point at the top. */
const TAILLAMP_FRONT = [[0.915, -2.375], [1.0, -2.3], [1.08, -2.2], [1.145, -2.06]] as const;
/** A tail lamp round the corner at t `belt`: red in a dark rim, a darker line level through it, the reversing lamp on the tailgate. */
function taillamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = TAILLAMP, rim = 0.01;
  const ys = fine ? [low, low + rim, 0.965, 1.028, 1.044, 1.072, 1.1, high - rim, high] : [low, 1.04, high];
  // Columns: shares of the way from the front edge to the corner, then of the way on to the inner edge.
  const quarter = fine ? [0, 0.05, 0.28, 0.52, 0.76, 1] : [0, 0.5, 1];
  const gate = fine ? [0.3, 0.55, 0.87, 0.95, 1] : [1];
  const rows = ys.map((y) => {
    const front = lineAt(TAILLAMP_FRONT, y), corner = rootOf((x) => s.point(x, belt, 1).y - y, s.point(-2.6, belt, 1).x, -2.3);
    /** Where the tailgate is y high at t. */
    const across = (t: number): number => rootOf((x) => s.point(x, t, 1).y - y, -2.6, -2.3);
    const edge = s.point(corner, belt, 1).z;
    return [
      ...quarter.map((u) => { const x = front + (corner - front) * u; return [x, u === 1 ? belt : heightOn(s, x, y, belt)] as const; }),
      ...gate.map((u) => { const z = edge + (inner - edge) * u, t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 1); return [across(t), t] as const; }),
    ];
  });
  const columns = quarter.length + gate.length - 1;
  return s.sheet(rows, side, lift, (row, k) => {
    if (!fine) return TAIL;
    if (row === 0 || row === ys.length - 2 || k === 0 || k === columns - 1) return HOUSING;
    if (k === columns - 3 && row >= 2 && row <= 5) return REFLECTOR;
    return row === 3 ? TAIL_DARK : TAIL;
  });
}

// ---- Small shapes of its own ------------------------------------------------------------------

/** A patch of a surface in a plain colour. */
const tinted = (g: BufferGeometry, hex?: string): BufferGeometry => painted(g, hex);

/** An 18-inch black steel wheel with five long openings, its chrome cap, and the tyre; the centre at the origin. */
function wheel(): VehicleParts {
  const tyre = lathe([
    [0.3, -0.127], [0.345, -0.122], [0.365, -0.098], [0.37, -0.06], [0.37, 0.06], [0.365, 0.098], [0.345, 0.122], [0.3, 0.127], [0.246, 0.118],
  ], 28, RUBBER);
  const rim = lathe([
    [0.246, 0.118], [0.238, 0.122], [0.23, 0.115], [0.226, 0.05], [0.226, 0.05], [0.2, 0.036], [0.16, 0.058], [0.1, 0.078], [0.07, 0.08],
  ], 24, STEEL);
  // What is seen of the wheel from under the car: brake and hub, one dark plate.
  const back = painted(new CircleGeometry(0.305, 14).rotateY(Math.PI).translate(0, 0, -0.125), DARK);
  // Openings between the spokes: near black, lying on the dish, long side along the rim.
  const openings = Array.from({ length: 5 }, (_, k) => painted(new CircleGeometry(1, 10).scale(0.032, 0.06, 1).rotateY(0.42).translate(0.178, 0, 0.0555).rotateZ((k * 2 * Math.PI) / 5 + 0.3), '#040405'));
  return {
    trim: merged([tyre, rim, back, ...openings], 'wheel'),
    chrome: lathe([[0.08, 0.078], [0.078, 0.098], [0.066, 0.11], [0.04, 0.12], [0, 0.123]], 16),
  };
}

const LIGHT_BAR = { x: -0.176, y: 1.855, z: 0.45 } as const;
/** The size of each of the bar's two flashing lamps. */
const LAMP = [0.27, 0.09, 0.5] as const;

// ---- The near body ----------------------------------------------------------------------------

function nearBody(): { parts: VehicleParts; lettering: Lettering[] } {
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const body = new LoftSurface(BODY, {
    along: 14, across: 3, creases: [BELT, CREASE], bottom: { edge: sillEdge, upTo: 3 },
    extraX: [...archLines, DOOR_FRONT, DOOR_SPLIT, -2.575, -2.53, -2.5, -2.47, -2.435, -2.4, 2.2, 2.3, 2.36, 2.38],
  });
  const cabin = new LoftSurface(CABIN, { along: 18, across: 2, extraX: [-2.36, -2.16, -2.24, 0.2, 0.36] });
  const at = (x: number, y: number): readonly [number, number] => [x, heightOn(body, x, y)];

  // 1. Body and roof.
  parts.paint.push(body.geometry(livery(body)), cabin.geometry(cabinLivery));

  // 2. Glass: windscreen, the doors', the quarter window, the tailgate's. The quarter's runs into the tailgate's.
  parts.glass.push(
    ...both((s) => tinted(cabin.patch(0.37, 1.04, 2.22, 4, s, 0.005))),
    ...both((s) => tinted(cabin.patch(DOOR_SPLIT + 0.05, 0.93, 0.13, 0.97, s, 0.004))),
    ...both((s) => cabin.slanted(0.13, [-1.235, DOOR_SPLIT - 0.07], 0.97, [-0.975, DOOR_SPLIT - 0.07], s, 0.007, 6, 2)),
    ...both((s) => cabin.slanted(0.13, [-2.4, -1.72], 0.97, [-2.4, -1.27], s, 0.007, 10, 2)),
    ...both((s) => tinted(cabin.patch(-2.4, -2.175, 1.0, 4, s, 0.004))),
  );
  // Pillars over the glass: black between the doors and in the rear door; behind it the body's own grey slants down.
  for (const s of SIDES) {
    parts.trim.push(cabin.strip([[DOOR_SPLIT - 0.01, 0.1], [DOOR_SPLIT - 0.01, 1.02]], s, 0.125, 0.007, BLACK), cabin.strip([[-0.93, 0.1], [-0.93, 1]], s, 0.026, 0.008, BLACK));
    // Black mouldings round the side glass, broken by the grey pillar.
    for (const [from, to] of [[0.97, -1.26], [-1.7, -2.38]] as const) parts.trim.push(cabin.strip([[from, 0.12], [to, 0.12]], s, 0.028, 0.008, BLACK));
    for (const [from, to] of [[0.86, -0.97], [-1.26, -2.15]] as const) parts.trim.push(cabin.strip([[from, 0.985], [to, 0.985]], s, 0.016, 0.0075, BLACK));
  }
  // The black cowl at the foot of the windscreen.
  parts.trim.push(...both((s) => tinted(cabin.patch(1.035, 1.095, 1.5, 4, s, 0.005), BLACK)));

  // 3. Gaps: doors, hood, tailgate, the fuel door (left).
  for (const s of SIDES) {
    parts.trim.push(body.strip([at(DOOR_FRONT, 0.46), at(DOOR_FRONT, 1.0), [DOOR_FRONT, BELT - 0.02]], s, 0.008, 0.005, GAP));
    parts.trim.push(body.strip([at(DOOR_SPLIT, 0.46), [DOOR_SPLIT, BELT - 0.02]], s, 0.008, 0.005, GAP));
    parts.trim.push(body.strip([at(-0.985, 0.46), at(-1.02, 0.62), at(-1.1, 0.77), at(-1.22, 0.885), at(-1.33, 0.96), at(-1.36, 1.05), [-1.36, BELT - 0.02]], s, 0.008, 0.005, GAP));
    parts.trim.push(body.strip([[1.12, BELT + 0.16], [2.05, BELT + 0.16], [2.2, BELT + 0.2], [2.3, BELT + 0.4], [2.335, CREASE], [2.345, CREASE + 2]], s, 0.007, 0.003, GAP));
  }
  // Four straight strips: one strip round all four corners would be mitred out of shape.
  const fuel = [at(-1.8, 0.98), at(-1.8, 1.11), at(-1.95, 1.11), at(-1.95, 0.98)];
  fuel.forEach((from, i) => parts.trim.push(body.strip([from, fuel[(i + 1) % 4]!], -1, 0.006, 0.003, GAP)));

  // 4. POLICE across both doors, black on their white.
  const lettering = SIDES.map((s): Lettering => ({ geometry: body.patch(-0.72, 0.56, heightOn(body, 0, 0.62), heightOn(body, 0, 0.86), s, 0.003), word: 'POLICE', ink: INK, ground: WHITE }));

  // 6. Cladding and arches, black.
  for (const s of SIDES) {
    parts.trim.push(tinted(body.patch(REAR + ARCH_R + BESIDE, FRONT - ARCH_R - BESIDE, 0, heightOn(body, 0, 0.455), s, 0.012), BLACK));
    parts.trim.push(tinted(body.patch(-2.57, REAR - ARCH_R - BESIDE, 0, heightOn(body, -2.2, 0.6), s, 0.012), BLACK));
    parts.trim.push(tinted(body.patch(FRONT + ARCH_R + BESIDE, 2.395, 0, heightOn(body, 2.1, 0.385), s, 0.006), BLACK));
    for (const axle of AXLES) {
      const r = ARCH_R + 0.03;
      const ring = Array.from({ length: 11 }, (_, k) => (k * Math.PI) / 10).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCH_Y + r * Math.sin(a);
        return [x, y, s * (body.point(x, heightOn(body, x, y), 1).z - 0.02)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.trim.push(tube([[start[0], 0.262, start[2]], ...ring, [foot[0], 0.262, foot[2]]], 0.044, BLACK, 16, 5));
    }
  }

  // 7. The nose: grille, emblem, lower intake, plate, vents, headlamps.
  const NOSE = 2.4;
  /** Half the width of the nose's flat front at a height: the grille ends there and the headlamps begin. */
  const front = (y: number): number => body.point(2.395, heightOn(body, 2.395, y), 1).z;
  const top = front(0.905), waist = front(0.8);
  parts.trim.push(plate([[-top, 0.905], [top, 0.905], [waist, 0.8], [0.5, 0.6], [-0.5, 0.6], [-waist, 0.8]], NOSE, 1, '#08090a'));
  for (let k = 0; k < 6; k++) {
    const y = 0.64 + k * 0.046, half = k < 4 ? 0.52 + k * 0.035 : front(y) - 0.008;
    parts.trim.push(box([NOSE + 0.005, y, 0], [0.014, 0.012, 2 * half], '#2b2f33'));
  }
  for (const s of SIDES) parts.trim.push(tube([[NOSE + 0.004, 0.6, s * 0.5], [NOSE - 0.002, 0.8, s * waist], [NOSE - 0.002, 0.905, s * top]], 0.011, BLACK, 4, 5));
  parts.trim.push(box([NOSE + 0.001, 0.905, 0], [0.02, 0.018, 2 * top], BLACK));
  const badge = emblem(NOSE, 0.765);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  parts.trim.push(plate([[-0.52, 0.53], [0.52, 0.53], [0.44, 0.33], [-0.44, 0.33]], NOSE, 1, '#08090a'));
  parts.trim.push(box([NOSE + 0.016, 0.47, 0], [0.012, 0.155, 0.31], PLATE));
  parts.trim.push(roundedBox([2.36, 0.285, 0], [0.11, 0.1, 1.28], 0.03, BLACK));
  for (const s of SIDES) {
    // Slot vents in the bumper's corners.
    parts.trim.push(tinted(body.patch(2.2, 2.37, heightOn(body, 2.28, 0.5), heightOn(body, 2.28, 0.63), s, 0.004), '#08090a'));
    parts.lamp.push(headlamp(body, BELT, s, 0.005, true));
    for (const [x, y] of [[2.215, 0.947], [2.32, 0.907]] as const) {
      const t = heightOn(body, x, y), p = body.point(x, t, s), n = body.normal(x, t, s);
      const bowl = lathe([[0.034, 0], [0.036, 0.008], [0.028, 0.013], [0, 0.017]], 10, LENS);
      parts.lamp.push(bowl.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), n)).translate(p.x + n.x * 0.004, p.y + n.y * 0.004, p.z + n.z * 0.004));
    }
  }

  // 8. The tail: lamps reaching forward along the quarters, black bumper, spoiler, wiper, plate.
  parts.lamp.push(...both((s) => taillamp(body, BELT, s, 0.011, true)));
  parts.trim.push(roundedBox([-2.565, 0.5, 0], [0.18, 0.22, 1.62], 0.05, BLACK, 2), roundedBox([-2.52, 0.345, 0], [0.2, 0.16, 1.56], 0.04, BLACK));
  parts.lamp.push(...both((s) => roundedBox([-2.655, 0.53, s * 0.56], [0.008, 0.03, 0.24], 0.003, TAIL)));
  // The tailgate's own outline, and the handle strip and plate on it.
  for (const s of SIDES) parts.trim.push(body.strip([[-2.43, CREASE - 0.12], [-2.545, CREASE - 0.12], [-2.565, CREASE + 0.2], [-2.565, 7]], s, 0.007, 0.004, GAP));
  // The tailgate leans: its strip and plate stand on it at their own heights.
  parts.trim.push(roundedBox([-2.495, 1.08, 0], [0.035, 0.055, 1.18], 0.012, BLACK), box([-2.548, 0.87, 0], [0.012, 0.155, 0.31], PLATE));
  // The spoiler carries the roof's line on over the glass, falling a little.
  const spoiler = (g: BufferGeometry): BufferGeometry => g.rotateZ(0.13).translate(-2.2, 1.658, 0);
  parts.paint.push(spoiler(roundedBox([0, 0, 0], [0.3, 0.03, 1.2], 0.013, GREY)));
  parts.trim.push(spoiler(roundedBox([-0.03, -0.018, 0], [0.22, 0.02, 1.16], 0.008, BLACK)), spoiler(box([-0.152, 0, 0], [0.004, 0.014, 0.3], TAIL_DARK)));
  parts.trim.push(tube([[-2.415, 1.24, 0.02], [-2.4, 1.27, -0.2], [-2.385, 1.29, -0.44]], 0.009, BLACK, 4, 5));

  // 9. Mirrors, handles, aerial, push bar, light bar.
  for (const s of SIDES) {
    parts.trim.push(roundedBox([0.66, 1.275, s * 0.995], [0.17, 0.165, 0.19], 0.05, BLACK, 2), roundedBox([0.72, 1.2, s * 0.91], [0.09, 0.04, 0.14], 0.015, BLACK));
    parts.chrome.push(box([0.573, 1.275, s * 0.995], [0.006, 0.12, 0.145]));
    for (const [x, y] of [[0.03, 1.09], [-1.13, 1.12]] as const) {
      const z = body.point(x, heightOn(body, x, y), 1).z;
      parts.trim.push(roundedBox([x, y, s * (z + 0.02)], [0.23, 0.032, 0.024], 0.011, BLACK), box([x, y, s * (z - 0.003)], [0.26, 0.055, 0.012], GAP));
    }
    // Setina push bar: two broad uprights, rubber-faced, bent back over the hood's lip.
    parts.trim.push(tube([[2.46, 0.26, s * 0.4], [2.6, 0.34, s * 0.4], [2.625, 0.55, s * 0.4], [2.62, 0.85, s * 0.4], [2.56, 1.03, s * 0.4], [2.44, 1.1, s * 0.4]], 0.033, BLACK, 14, 7));
    parts.trim.push(roundedBox([2.643, 0.67, s * 0.4], [0.03, 0.5, 0.075], 0.013, '#0d0e0f'), box([2.5, 0.42, s * 0.4], [0.24, 0.06, 0.05], BLACK));
  }
  for (const [y, r] of [[0.36, 0.026], [0.62, 0.022], [1.0, 0.024]] as const) parts.trim.push(tube([[2.6 - (y > 0.9 ? 0.03 : 0), y, -0.4], [2.6 - (y > 0.9 ? 0.03 : 0), y, 0.4]], r, BLACK, 1, 8));
  parts.trim.push(roundedBox([-1.75, 1.785, 0], [0.16, 0.05, 0.035], 0.016, GREY));
  parts.trim.push(roundedBox([LIGHT_BAR.x, 1.797, 0], [0.29, 0.035, 1.38], 0.012, BLACK), ...both((s) => box([LIGHT_BAR.x, 1.755, s * 0.55], [0.1, 0.08, 0.05], BLACK)));
  parts.lamp.push(roundedBox([LIGHT_BAR.x, LIGHT_BAR.y, 0], [0.26, 0.086, 0.39], 0.02, LENS));

  // 10. Underneath: the floor and the wheel wells, so nothing is seen through.
  const floor = 0.27;
  parts.trim.push(box([0, floor, 0], [4.7, 0.03, 1.2], DARK), box([(REAR + FRONT) / 2, floor, 0], [FRONT - REAR - 2 * ARCH_R, 0.03, 1.8], DARK));
  parts.trim.push(box([2.15, floor, 0], [0.28, 0.03, 1.66], DARK), box([-2.21, floor + 0.02, 0], [0.54, 0.03, 1.72], DARK));
  for (const axle of AXLES) parts.trim.push(...wheelWell(ARCHES, axle, 0.6, 0.9, 0.275, DARK).flatMap(pair));

  return {
    parts: Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][]).map(([surface, list]) => [surface, merged(list, `cruiser ${surface}`)])),
    lettering,
  };
}

// ---- The far body -----------------------------------------------------------------------------

/** The same surfaces with fewer points and grid lines, everything else a box or a patch of colour. */
function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick(BODY, [0, 2, BELT, 7]), { along: 1, across: 1, creases: [2], extraX: [-2.47, -2.2, -1.43, -0.75, 0.6, 0.945, 2.05, 2.3] });
  const cabin = new LoftSurface(pick(CABIN, [0, 1, 2, 4]), { along: 1, across: 1, extraX: [-2.16, -1.3, -0.7, 0.2] });
  const parts: BufferGeometry[] = [
    body.geometry((x, t) => {
      if (x > 2.38) return '#0b0c0d';
      // The cladding: along the sills, and higher round the rear bumper.
      if (t < 2 && body.point(x, t, 1).y < (x < -1.9 ? 0.6 : 0.42)) return BLACK;
      return t < 2 && x > -1.43 && x < 0.945 ? WHITE : GREY;
    }),
    cabin.geometry((x, t) => (t < 1 || (t > 2 && (x > 0.2 || x < -2.16)) ? '#0b0f13' : GREY)),
  ];
  for (const s of SIDES) {
    parts.push(tinted(cabin.slanted(0, [-1.72, -1.24], 1, [-1.27, -0.975], s, 0.012, 1, 1), GREY));
    parts.push(...strokeWord('POLICE', -0.72, 0.56, 0.63, 0.85, s, 0.992, INK));
    parts.push(taillamp(body, 2, s, 0.015, false), headlamp(body, 2, s, 0.015, false));
    parts.push(box([0.66, 1.275, s * 0.995], [0.17, 0.165, 0.19], BLACK), box([2.615, 0.68, s * 0.4], [0.08, 0.78, 0.066], BLACK));
    for (const axle of AXLES) {
      // The arch's black edge: a half disc behind the wheel.
      const arch = new CircleGeometry(ARCH_R + 0.06, 8, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), BLACK).translate(axle, ARCH_Y, s * 0.994));
      const disc = (r: number, z: number, hex: string, segments: number) => painted(new CylinderGeometry(r, r, 0.02, segments, 1, false).rotateX(Math.PI / 2), hex).translate(axle, WHEEL_R, s * z);
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.25, 10).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, s * 0.875), disc(0.08, 1.0, '#a9adb1', 5));
    }
  }
  parts.push(box([LIGHT_BAR.x, 1.84, 0], [0.26, 0.11, 0.4], LENS), box([-2.6, 0.49, 0], [0.11, 0.26, 1.5], BLACK));
  return merged(parts, 'far cruiser');
}

export default function cruiser(): VehicleModel {
  const { parts, lettering } = nearBody();
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return {
    kind: 'cruiser', near: parts, wheel: wheel(), axles, far: farBody(), lettering,
    lenses: merged([flasher([LIGHT_BAR.x, LIGHT_BAR.y, -LIGHT_BAR.z], LAMP, RED, 0, 0.025), flasher([LIGHT_BAR.x, LIGHT_BAR.y, LIGHT_BAR.z], LAMP, BLUE, 1, 0.025)], 'cruiser lenses'),
    lightBar: LIGHT_BAR,
  };
}
