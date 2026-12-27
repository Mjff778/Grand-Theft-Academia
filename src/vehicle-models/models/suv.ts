/**
 * A compact SUV of no make in particular: 4.60 m long, 1.86 m wide, 1.70 m tall to the top of its roof rails, 2.69 m
 * wheelbase (0.93 m front overhang, 0.98 m rear). A high, flat hood ending in an upright face; one long roof running flat
 * to the back over an upright tailgate with a small spoiler on top; a high belt that kicks up toward the back; black
 * arch mouldings, sills and lower bumpers all round; three side windows, the last one drawn in toward the top in front of
 * a thick D pillar; slim headlamps beside a tall grille; tail lamps standing upright on the corners; roof rails; five
 * twin-spoke alloys.
 *
 * Kept apart from the cruiser, its near relative: shorter, with a higher belt that rises toward the back, an upright
 * rear screen under a spoiler instead of a raked one, upright tail lamps, and a body in one colour.
 *
 * Seen (photographs, 2026-12-17): a recent compact SUV straight from the side on a white ground, its outline read off
 * the picture at 254.6 px a metre (the 2 x enlargement) with the wheelbase as the scale (the hood, the screens, the roof,
 * the belt and the side glass, the door gaps, the arch mouldings and the cladding, the lamps' places along the side; the
 * ends are foreshortened in it, so the overhangs are the published ones); search results of the same car from the front,
 * the rear and both three-quarters. The face, the lamps' shapes and the wheels are our own. Guessed: depths across the
 * car, the roof seen from close above, the underside and the wheel wells.
 */
import { CircleGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { archEdge, archLines, both, emblem, heightOn as surfaceHeight, lineAt, pair, rootOf, SIDES, wheelWell, type Arches, type Side } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import { BODY_PAINT } from '../paint.ts';
import { box, lathe, merged, outlineOf, painted, plate, prism, roundedBox, tube } from '../shapes.ts';

const BODY = BODY_PAINT;
const BLACK = '#16181a';
const CLADDING = '#1c1e20';
const RUBBER = '#1b1c1e';
const ALLOY = '#a6abb0';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const GLASS_FAR = '#0b0f13';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#f4f7f9';
const HOUSING = '#1d2226';
const CHAMBER = '#6d757c';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAIL_DARK = '#5c0d11';
const RAIL = '#2a2d30';

const FRONT = 1.37;
const REAR = -1.32;
const WHEEL_R = 0.36;
/** The middle of a wheel across the car. */
const TRACK = 0.8;
const ARCHES: Arches = { axles: [REAR, FRONT], y: 0.385, r: 0.41 };
/** The body's lower edge drops from an arch's end to the sill over this length (m). */
const BESIDE = 0.004;
const SILL = 0.22;
/** The front of the body, its flat face under the grille's top: the grille and the plate stand on it. Above it the face leans back to the hood. */
const NOSE = 2.26;
/** The back of the body, the bumper's flat face; above it the tailgate leans forward. */
const TAIL_END = -2.288;

// ---- The two surfaces -------------------------------------------------------------------------

/**
 * A section of the lower body, as in the sedan: `w` the half width at the shoulder crease (`char`, the widest), `sill`
 * the bottom edge, `belt` the shoulder's edge under the glass (the hood's edge), `crease` a soft line along the hood,
 * `top` the centre line, `low` pulling the lower side in.
 */
const bodySection = (x: number, w: number, sill: number, char: number, belt: number, crease: number, top: number, low = 0.04): Section => ({
  x, points: [
    [w - low - 0.05, sill], [w - low * 0.5 - 0.01, sill + (char - sill) * 0.45], [w, char], [w - 0.018, char + (belt - char) * 0.55],
    // The shoulder rolls over into the hood: a round from the side to a soft line on top.
    [w - 0.045, belt - 0.016], [w - 0.13, belt + 0.013], [w * 0.4, (crease + top) / 2 + 0.002], [0, top],
  ],
});
const CHAR = 2;
const BELT = 4;
const CREASE = 5;

const BODY_SECTIONS: readonly Section[] = [
  bodySection(TAIL_END, 0.7, 0.36, 0.56, 0.72, 0.728, 0.732, 0.02),
  bodySection(-2.28, 0.8, 0.34, 0.63, 0.8, 0.808, 0.812, 0.02),
  bodySection(-2.267, 0.85, 0.32, 0.72, 0.92, 0.928, 0.932, 0.02),
  bodySection(-2.25, 0.875, 0.31, 0.8, 1.02, 1.028, 1.032, 0.03),
  bodySection(-2.227, 0.892, 0.3, 0.87, 1.09, 1.098, 1.102, 0.03),
  bodySection(-2.19, 0.906, 0.29, 0.93, 1.13, 1.138, 1.142),
  bodySection(-2.1, 0.917, 0.28, 0.98, 1.17, 1.178, 1.182),
  bodySection(-1.85, 0.925, 0.25, 1.01, 1.215, 1.222, 1.226),
  bodySection(-1.5, 0.93, SILL, 1.0, 1.215, 1.222, 1.226),
  bodySection(-0.8, 0.93, SILL, 0.975, 1.19, 1.198, 1.202),
  bodySection(0.2, 0.93, SILL, 0.945, 1.165, 1.172, 1.176),
  bodySection(0.95, 0.93, SILL, 0.925, 1.15, 1.158, 1.163),
  bodySection(1.3, 0.928, SILL, 0.91, 1.125, 1.145, 1.155),
  bodySection(1.75, 0.922, 0.235, 0.89, 1.085, 1.115, 1.128),
  bodySection(2.0, 0.91, 0.24, 0.87, 1.05, 1.085, 1.097),
  bodySection(2.14, 0.89, 0.245, 0.845, 1.02, 1.055, 1.066, 0.035),
  bodySection(2.18, 0.875, 0.252, 0.82, 0.995, 1.022, 1.032, 0.03),
  bodySection(2.22, 0.855, 0.26, 0.785, 0.96, 0.98, 0.988, 0.03),
  bodySection(2.24, 0.825, 0.27, 0.74, 0.915, 0.93, 0.936, 0.02),
  bodySection(2.252, 0.78, 0.28, 0.69, 0.86, 0.872, 0.878, 0.02),
  bodySection(NOSE, 0.72, 0.29, 0.64, 0.8, 0.81, 0.815, 0.02),
];

/** A section of the cabin, as in the sedan: the foot of the side glass, its top, the roof's edge, the roof halfway in, its centre line. */
const cabinSection = (x: number, foot: readonly [number, number], glass: readonly [number, number], rail: readonly [number, number], mid: number, top: number): Section =>
  ({ x, points: [foot, glass, rail, [rail[0] * 0.56, mid], [0, top]] });

const CABIN: readonly Section[] = [
  cabinSection(-2.22, [0.82, 1.11], [0.815, 1.115], [0.805, 1.12], 1.126, 1.128),
  cabinSection(-2.19, [0.84, 1.128], [0.81, 1.2], [0.785, 1.245], 1.258, 1.262),
  cabinSection(-2.12, [0.855, 1.168], [0.8, 1.35], [0.765, 1.425], 1.447, 1.453),
  cabinSection(-2.03, [0.865, 1.19], [0.785, 1.45], [0.742, 1.53], 1.565, 1.575),
  cabinSection(-1.9, [0.872, 1.205], [0.768, 1.495], [0.722, 1.575], 1.608, 1.62),
  cabinSection(-1.6, [0.878, 1.212], [0.756, 1.52], [0.708, 1.593], 1.624, 1.636),
  cabinSection(-1.0, [0.88, 1.19], [0.75, 1.54], [0.704, 1.602], 1.632, 1.644),
  cabinSection(-0.3, [0.88, 1.172], [0.75, 1.545], [0.704, 1.6], 1.63, 1.642),
  cabinSection(0.1, [0.88, 1.168], [0.752, 1.532], [0.706, 1.585], 1.612, 1.622),
  cabinSection(0.3, [0.88, 1.166], [0.758, 1.495], [0.714, 1.54], 1.567, 1.577),
  cabinSection(0.5, [0.88, 1.164], [0.775, 1.415], [0.737, 1.452], 1.481, 1.49),
  cabinSection(0.7, [0.878, 1.161], [0.805, 1.32], [0.773, 1.347], 1.376, 1.386),
  cabinSection(0.88, [0.874, 1.158], [0.84, 1.228], [0.818, 1.243], 1.268, 1.277),
  cabinSection(1.0, [0.87, 1.155], [0.865, 1.165], [0.857, 1.17], 1.182, 1.187),
];

/** t where the body's right side is `y` m up at x. */
const heightOn = (s: LoftSurface, x: number, y: number, upTo = BELT): number => surfaceHeight(s, x, y, upTo);

const DOOR_FRONT = 0.86;
const DOOR_SPLIT = -0.24;
const DOOR_BACK = -1.2;

/** Where a surface's front is `y` m up and `z` m out: the place on the face leaning back over the grille, as (x, t) with t past `belt`. */
function onFront(s: LoftSurface, belt: number, y: number, z: number): readonly [number, number] {
  const across = (t: number): number => rootOf((x) => y - s.point(x, t, 1).y, 2.0, NOSE);
  const t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 3);
  return [across(t), t];
}

/** Where a surface's back is `y` m up and `z` m out: the place on the leaning tailgate, as (x, t) with t past `belt`. */
function onBack(s: LoftSurface, belt: number, y: number, z: number): readonly [number, number] {
  const across = (t: number): number => rootOf((x) => s.point(x, t, 1).y - y, TAIL_END, -2.1);
  const t = rootOf((v) => z - s.point(across(v), v, 1).z, belt, belt + 3);
  return [across(t), t];
}

// ---- Lamps ------------------------------------------------------------------------------------

/** The headlamp: a slim band from far back on the fender round the corner onto the face, its heights, its back edge as (y, x), how far in it reaches. */
const HEADLAMP = { low: 0.832, high: 0.9, inner: 0.5 } as const;
const HEADLAMP_BACK = [[0.832, 1.8], [0.9, 2.0]] as const;
/** One sheet round the corner: a lit strip along its foot, the chamber and lens over it, an amber end at the back. */
function headlamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = HEADLAMP;
  const ys = fine ? [low, low + 0.008, 0.85, 0.872, 0.892, high] : [low, high];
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

/** The tail lamp stands on the corner: its heights, its front edge on the side as (y, x), how far in it reaches on the back. */
const TAILLAMP = { low: 0.83, high: 1.11, inner: 0.6 } as const;
const TAILLAMP_FRONT = [[0.83, -2.17], [1.0, -2.12], [1.13, -2.03]] as const;
/** An upright tail lamp round the corner: red in a dark rim, two darker bars across it, the reversing lamp at its inner edge. */
function taillamp(s: LoftSurface, belt: number, side: Side, lift: number, fine: boolean): BufferGeometry {
  const { low, high, inner } = TAILLAMP, rim = 0.01;
  const ys = fine ? [low, low + rim, 0.9, 0.915, 0.98, 0.995, 1.06, 1.075, high - rim, high] : [low, high];
  // Close together toward the corner, where the quarter turns round onto the tailgate: wider apart, the lamp's flat cells cut under it.
  const quarter = fine ? [0, 0.08, 0.35, 0.65, 0.82, 0.92, 0.97, 1] : [0, 1];
  const face = fine ? [0.3, 0.6, 0.82, 1] : [1];
  const rows = ys.map((y) => {
    const front = lineAt(TAILLAMP_FRONT, y), corner = rootOf((x) => s.point(x, belt, 1).y - y, TAIL_END, -2.1);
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
    if (k === columns - 2 && row >= 3 && row <= 5) return REFLECTOR;
    return row === 2 || row === 6 ? TAIL_DARK : TAIL;
  });
}

// ---- Wheels -----------------------------------------------------------------------------------

/** An 18-inch alloy with five twin spokes, its cap, and the tyre. */
function wheel(): VehicleParts {
  const tyre = lathe([
    [0.25, -0.115], [0.325, -0.112], [0.35, -0.092], [0.36, -0.055], [0.36, 0.055], [0.35, 0.092], [0.325, 0.112], [0.25, 0.115], [0.23, 0.106],
  ], 28, RUBBER);
  const rim = lathe([[0.23, 0.106], [0.226, 0.112], [0.218, 0.104], [0.21, 0.06], [0.21, 0.06], [0.075, 0.072], [0.06, 0.087]], 30, '#33373b');
  const back = painted(new CircleGeometry(0.255, 16).rotateY(Math.PI).translate(0, 0, -0.108), DARK);
  // Each pair splays apart toward the rim.
  const spokes = Array.from({ length: 5 }, (_, k) => [-1, 1].map((side) => {
    const a = (k * 2 * Math.PI) / 5;
    return box([0.14, 0, 0.088], [0.16, 0.024, 0.024], ALLOY).rotateZ(side * 0.085).translate(0, side * 0.012, 0).rotateZ(a);
  })).flat();
  const lip = lathe([[0.226, 0.114], [0.216, 0.116], [0.208, 0.108]], 30, ALLOY);
  const hub = lathe([[0.075, 0.082], [0.072, 0.098], [0.05, 0.104], [0, 0.106]], 14, ALLOY);
  return { trim: merged([tyre, rim, back, lip, hub, ...spokes], 'suv wheel') };
}

// ---- The near body ----------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const body = new LoftSurface(BODY_SECTIONS, {
    along: 15, across: 3, creases: [CHAR, CREASE], bottom: { edge: archEdge(ARCHES), upTo: CHAR },
    extraX: [...archLines(ARCHES, BESIDE), DOOR_FRONT, DOOR_SPLIT, DOOR_BACK, -2.28, -2.267, -2.25, -2.227, -2.19, -2.1, 2.14, 2.18, 2.22, 2.24, 2.252],
  });
  const cabin = new LoftSurface(CABIN, { along: 16, across: 2, extraX: [-2.19, -2.12, -2.03, 0.5, 0.7, 0.88] });
  const at = (x: number, y: number): readonly [number, number] => [x, heightOn(body, x, y)];

  // 1. Body and roof.
  parts.paint.push(body.geometry(() => BODY), cabin.geometry(() => BODY));

  // 2. Glass: windscreen, rear screen, the doors', the last side window drawn in toward the top.
  const pane = (back: readonly [number, number], front: readonly [number, number], s: Side, columns: number) => cabin.slanted(0.1, back, 0.95, front, s, 0.005, columns, 2);
  for (const s of SIDES) {
    parts.glass.push(
      painted(cabin.patch(0.32, 0.97, 2.05, 4, s, 0.005)),
      painted(cabin.patch(-2.2, -2.04, 2.0, 4, s, 0.005)),
      pane([DOOR_SPLIT + 0.04, 0.66], [DOOR_SPLIT + 0.04, 0.24], s, 6),
      pane([-1.13, DOOR_SPLIT - 0.04], [-1.13, DOOR_SPLIT - 0.04], s, 5),
      pane([-1.62, -1.2], [-1.42, -1.2], s, 3),
    );
    // Black pillars between the doors, and between the rear door and the last window.
    parts.trim.push(cabin.strip([[DOOR_SPLIT, 0.06], [DOOR_SPLIT, 1.0]], s, 0.092, 0.007, BLACK));
    parts.trim.push(cabin.strip([[-1.165, 0.06], [-1.165, 1.0]], s, 0.082, 0.007, BLACK));
    // Black mouldings over and under the side glass.
    parts.trim.push(cabin.strip([[0.7, 1.0], [-1.45, 1.0]], s, 0.016, 0.0075, BLACK), cabin.strip([[0.68, 0.06], [-1.64, 0.06]], s, 0.022, 0.0075, BLACK));
    // The roof rail: two feet and a bar.
    // Each foot reaches down into the roof under it: the roof falls away toward the windscreen.
    for (const [x, y, h] of [[0.22, 1.61, 0.09], [-1.82, 1.64, 0.06]] as const) parts.trim.push(roundedBox([x, y, s * 0.56], [0.14, h, 0.05], 0.012, RAIL));
    parts.trim.push(tube([[0.25, 1.67, s * 0.56], [-0.2, 1.68, s * 0.56], [-1.4, 1.68, s * 0.56], [-1.85, 1.665, s * 0.56]], 0.016, RAIL, 6, 6));
  }
  // The cowl, the wipers, the rear wiper.
  parts.trim.push(...both((s) => painted(cabin.patch(0.97, 1.0, 1.8, 4, s, 0.004), BLACK)));
  for (const z of [-0.05, 0.52]) parts.trim.push(tube([[0.985, 1.19, z - 0.46], [0.98, 1.195, z], [0.975, 1.198, z + 0.06]], 0.008, BLACK, 4, 4));
  parts.trim.push(tube([[-2.19, 1.25, 0.0], [-2.16, 1.33, 0.25], [-2.14, 1.38, 0.4]], 0.008, BLACK, 4, 4));
  // The spoiler over the rear screen, carrying the roof's line on.
  const spoiler = (g: BufferGeometry): BufferGeometry => g.rotateZ(0.08).translate(-2.06, 1.595, 0);
  parts.paint.push(spoiler(roundedBox([0, 0, 0], [0.26, 0.035, 1.3], 0.014, BODY)));
  parts.trim.push(spoiler(roundedBox([-0.02, -0.02, 0], [0.2, 0.012, 1.24], 0.005, BLACK)));

  // 3. Gaps: doors, hood, tailgate, the fuel door (right).
  for (const s of SIDES) {
    parts.trim.push(body.strip([at(DOOR_FRONT, 0.4), [DOOR_FRONT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(DOOR_SPLIT, 0.36), [DOOR_SPLIT, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([at(-0.88, 0.4), at(-0.9, 0.7), at(-0.96, 0.84), at(-1.06, 0.93), at(-1.16, 0.98), [-1.2, BELT - 0.03]], s, 0.007, 0.004, GAP));
    parts.trim.push(body.strip([[1.0, BELT + 0.25], [1.75, BELT + 0.25], [2.14, BELT + 0.4], [2.19, CREASE + 0.4], [2.2, 7]], s, 0.006, 0.003, GAP));
    // The tailgate's edges: up the corner beside the lamp, and across under the lamp's foot.
    parts.trim.push(body.strip([onBack(body, BELT, 0.78, 0.62), onBack(body, BELT, 1.12, 0.62)], s, 0.006, 0.003, GAP));
    parts.trim.push(body.strip([onBack(body, BELT, 0.78, 0.62), onBack(body, BELT, 0.78, 0.3), onBack(body, BELT, 0.78, 0.0)], s, 0.006, 0.003, GAP));
  }
  const fuel = [at(-1.55, 0.98), at(-1.55, 1.1), at(-1.72, 1.1), at(-1.72, 0.98)];
  fuel.forEach((from, i) => parts.trim.push(body.strip([from, fuel[(i + 1) % 4]!], 1, 0.005, 0.003, GAP)));

  // 4. Black cladding all round: arch mouldings, sills, the lower bumpers.
  for (const s of SIDES) {
    parts.trim.push(painted(body.patch(REAR + ARCHES.r + BESIDE, FRONT - ARCHES.r - BESIDE, 0, heightOn(body, 0, 0.36), s, 0.01), CLADDING));
    parts.trim.push(painted(body.patch(FRONT + ARCHES.r + BESIDE, NOSE, 0, heightOn(body, 2.1, 0.42), s, 0.008), CLADDING));
    parts.trim.push(painted(body.patch(TAIL_END, REAR - ARCHES.r - BESIDE, 0, heightOn(body, -2.0, 0.5), s, 0.008), CLADDING));
    for (const axle of ARCHES.axles) {
      const r = ARCHES.r + 0.03;
      const ring = Array.from({ length: 13 }, (_, k) => (k * Math.PI) / 12).map((a) => {
        const x = axle + r * Math.cos(a), y = ARCHES.y + r * Math.sin(a);
        return [x, y, s * (body.point(x, heightOn(body, x, y), 1).z - 0.018)] as const;
      });
      const foot = ring.at(-1)!, start = ring[0]!;
      parts.trim.push(tube([[start[0], SILL + 0.06, start[2]], ...ring, [foot[0], SILL + 0.06, foot[2]]], 0.04, CLADDING, 18, 5));
    }
  }
  // Across the front and the back under the bumpers.
  parts.trim.push(plate([[-0.62, 0.29], [0.62, 0.29], [0.7, 0.42], [-0.7, 0.42]], NOSE + 0.001, 1, CLADDING));
  parts.trim.push(plate([[-0.62, 0.36], [0.62, 0.36], [0.66, 0.5], [-0.66, 0.5]], TAIL_END - 0.001, -1, CLADDING));
  parts.trim.push(box([TAIL_END - 0.004, 0.43, 0], [0.006, 0.03, 0.9], '#3a3e42'));

  // 5. The nose: a tall grille, our emblem, the plate, headlamps.
  const front = (y: number): number => body.point(NOSE, heightOn(body, NOSE, y), 1).z;
  // The grille: a tall hexagon between the lamps, body colour beside it.
  const gTop = 0.79, gWaist = 0.6, gLow = 0.44, gHalf = 0.5;
  parts.trim.push(plate([[-gHalf + 0.06, gTop], [gHalf - 0.06, gTop], [gHalf, gWaist], [0.42, gLow], [-0.42, gLow], [-gHalf, gWaist]], NOSE + 0.001, 1, '#08090a'));
  for (let k = 0; k < 6; k++) {
    const y = 0.47 + k * 0.055, half = y > gWaist ? gHalf - 0.06 * ((y - gWaist) / (gTop - gWaist)) - 0.03 : 0.42 + ((gHalf - 0.42) * (y - gLow)) / (gWaist - gLow) - 0.03;
    parts.trim.push(box([NOSE + 0.004, y, 0], [0.008, 0.014, 2 * half], '#2b2f33'));
  }
  const badge = emblem(NOSE + 0.002, 0.66);
  parts.chrome.push(...badge.chrome);
  parts.trim.push(...badge.trim);
  parts.trim.push(box([NOSE + 0.018, 0.36, 0], [0.012, 0.155, 0.31], PLATE));
  for (const s of SIDES) {
    parts.lamp.push(headlamp(body, BELT, s, 0.005, true));
    // Fog lamps in the cladding's corners.
    parts.lamp.push(roundedBox([0, 0, 0], [0.02, 0.04, 0.14], 0.012, LENS).rotateY(s * 0.3).translate(NOSE - 0.04, 0.38, s * 0.66));
  }

  // 6. The tail: upright lamps, the plate on the tailgate, its handle, reflectors, exhaust.
  parts.lamp.push(...both((s) => taillamp(body, BELT, s, 0.006, true)));
  /** A rectangle on the tailgate, from its middle out to `half` m each side. */
  const onGate = (y0: number, y1: number, half: number, lift: number, hex: string) =>
    both((s) => body.sheet([y0, y1].map((y) => [0.001, half / 2, half].map((z) => onBack(body, BELT, y, z))), s, lift, () => hex));
  parts.trim.push(...onGate(0.85, 1.025, 0.175, 0.002, '#101214'), ...onGate(0.86, 1.015, 0.155, 0.006, PLATE), ...onGate(1.045, 1.07, 0.3, 0.006, BLACK));
  for (const s of SIDES) {
    parts.lamp.push(roundedBox([TAIL_END - 0.004, 0.46, s * 0.6], [0.006, 0.025, 0.12], 0.004, TAIL));
  }
  parts.trim.push(lathe([[0.034, -0.05], [0.036, 0.02], [0.029, 0.02], [0.027, -0.04]], 12, '#2b2e31').rotateY(-Math.PI / 2).translate(TAIL_END + 0.013, 0.33, -0.48));

  // 7. Mirrors, handles, aerial.
  for (const s of SIDES) {
    parts.paint.push(roundedBox([0.6, 1.27, s * 0.985], [0.15, 0.12, 0.16], 0.045, BODY, 2));
    parts.trim.push(roundedBox([0.66, 1.2, s * 0.895], [0.1, 0.05, 0.08], 0.014, BLACK));
    parts.chrome.push(box([0.524, 1.27, s * 0.99], [0.005, 0.095, 0.13]));
    for (const [x, y] of [[0.2, 1.06], [-0.92, 1.1]] as const) {
      const z = body.point(x, heightOn(body, x, y), 1).z;
      parts.paint.push(roundedBox([x, y, s * (z + 0.016)], [0.2, 0.032, 0.022], 0.011, BODY));
      parts.trim.push(box([x, y, s * (z - 0.002)], [0.22, 0.048, 0.01], GAP));
    }
  }
  parts.paint.push(prism(outlineOf([[-1.5, 1.62], [-1.7, 1.62], [-1.685, 1.655], [-1.65, 1.69], [-1.625, 1.699], [-1.605, 1.695]]), 0.05, 0.012, BODY));

  // 8. Underneath: the floor, the overhangs' trays and the wheel wells.
  const tray = (x0: number, x1: number, y: number, width: number) => box([(x0 + x1) / 2, y, 0], [x1 - x0, 0.03, width], DARK);
  parts.trim.push(box([0.02, 0.24, 0], [4.0, 0.03, 1.2], DARK), box([(REAR + FRONT) / 2, 0.24, 0], [FRONT - REAR - 2 * ARCHES.r, 0.03, 1.74], DARK));
  parts.trim.push(tray(1.78, 2.2, 0.255, 1.66), tray(2.2, 2.259, 0.28, 1.3), tray(-2.19, -1.73, 0.29, 1.66), tray(-2.25, -2.19, 0.31, 1.6), tray(-2.287, -2.25, 0.345, 1.3));
  for (const axle of ARCHES.axles) parts.trim.push(...wheelWell(ARCHES, axle, 0.55, 0.8, 0.25, DARK).flatMap(pair));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][]).filter(([, list]) => list.length > 0).map(([surface, list]) => [surface, merged(list, `suv ${surface}`)]));
}

// ---- The far body -----------------------------------------------------------------------------

function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick(BODY_SECTIONS, [0, CHAR, BELT, 7]), { along: 1, across: 1, creases: [1, 2], extraX: [-2.25, -2.19, -1.73, -0.91, 0.96, 1.78, 2.14, 2.245] });
  const cabin = new LoftSurface(pick(CABIN, [0, 1, 2, 4]), { along: 1, across: 1, extraX: [-2.12, -1.9, -1.6, -1.0, -0.3, 0.1, 0.3, 0.7] });
  const parts: BufferGeometry[] = [
    body.geometry((x, t) => (t < 1 && body.point(x, t, 1).y < (x < -1.73 ? 0.5 : x > 1.78 ? 0.42 : 0.36) ? CLADDING : BODY)),
    cabin.geometry((x, t) => (t < 1 || (t > 2 && (x > 0.32 || x < -2.04)) ? GLASS_FAR : BODY)),
  ];
  for (const s of SIDES) {
    parts.push(taillamp(body, 2, s, 0.012, false), headlamp(body, 2, s, 0.012, false));
    parts.push(box([0.6, 1.27, s * 0.985], [0.15, 0.12, 0.16], BODY), box([-0.8, 1.675, s * 0.56], [2.1, 0.04, 0.05], RAIL));
    for (const axle of ARCHES.axles) {
      const arch = new CircleGeometry(ARCHES.r + 0.06, 8, 0, Math.PI);
      parts.push(painted(s === 1 ? arch : arch.rotateY(Math.PI), CLADDING).translate(axle, ARCHES.y, s * 0.92));
      const disc = (r: number, z: number, hex: string, segments: number) => painted(new CylinderGeometry(r, r, 0.02, segments, 1, false).rotateX(Math.PI / 2), hex).translate(axle, WHEEL_R, s * z);
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.23, 10).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, s * TRACK), disc(0.2, 0.912, '#80858a', 10));
    }
  }
  parts.push(box([NOSE + 0.01, 0.68, 0], [0.02, 0.42, 0.95], '#08090a'));
  return merged(parts, 'far suv');
}

export default function suv(): VehicleModel {
  const axles: Axle[] = [FRONT, REAR].flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: x === FRONT })));
  return { kind: 'suv', near: nearBody(), wheel: wheel(), axles, far: farBody(), lettering: [], lenses: null, lightBar: null, paintable: true };
}
