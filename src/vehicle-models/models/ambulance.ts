/**
 * City ambulance: a Crestline modular box on a Chevrolet Express cutaway, 7.1 m bumper to rear step,
 * 2.36 m across the box, 2.95 m tall, a 4.1 m wheelbase with duals at the back. It stands at a call with both rear doors
 * swung straight back, 7.4 m long with them. White with a blue livery; on the sides only AMBULANCE, no agency name, crest,
 * unit number or maker's mark.
 *
 * What makes it read as one: a van's cab, narrower and much lower than the white box behind it, a short sloped hood and a
 * windscreen raked the same way; a black grille with a chrome bar across it and the lamps; the box with soft round edges,
 * square floodlights along its top, a black flare over the rear wheels; the blue that climbs from the rear foot to a peak by
 * the front and folds back down, a white arrowhead in the fold; at the back two doors with windows, lamps in a column on
 * either side, a tread-plate step, and behind the doors a dark compartment.
 *
 * Seen (photographs, 2026-12-16): unit EDU 985 straight from the right (flickr.com; every x and y here was measured on it,
 * the 4.1 m wheelbase as the scale: livery, entry door, floodlights, cab glass, mirror); a unit straight from the left
 * (dreamstime.com: the left side's doors); units 920 and 839 from the front three-quarter (facebook.com, instagram.com:
 * grille, lamps, bumper, light bar); unit 982 straight from the rear (dreamstime.com: doors, windows, lamps, tread plate,
 * step) and one from the rear three-quarter (dreamstime.com); another maker's ambulance with both doors open (dreamstime.com:
 * cabinets on the left). Guessed: the outside of the open doors seen from the side, the compartment, the roof, the underside.
 */
import { CircleGeometry, CylinderGeometry, Shape, type BufferGeometry } from 'three';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, Lettering, VehicleModel, VehicleParts } from '../model.ts';
import { box, flasher, lathe, merged, mirrored, outlineOf, painted, panel, plate, prism, roundedBox, roundedRect, split, tube, wordPatch } from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';
import { arched, column, lists, rect, RUBBER, shell, steelDual, steelWheel, surfacesOf, type Arch, type Lists } from '../truck-parts.ts';

const WHITE = '#f4f5f3';
const BLUE = '#1f4fa8';
const BLACK = '#16181a';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const ALU = '#8d9296';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const HOUSING = '#1d2226';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const FLASH_RED = '#ff2a2a';
const FLASH_WHITE = '#f2f4ff';
/** The compartment: its walls, its floor, its cabinets. */
const INSIDE = '#2b3035';
const INSIDE_FLOOR = '#1d2023';
const CABINET = '#3d434a';

const FRONT = 2.8545;
const REAR = -1.2455;
const WHEEL_R = 0.4;
const RIM = { hex: '#a4a8ab', holes: 8 } as const;
/** The cab: its sill, its wheel arch, how far it runs back into the box. */
const SILL = 0.48;
const CAB_ARCH: Arch = { x: FRONT, y: 0.48, r: 0.47 };
const CAB_BACK = 1.0;
const NOSE = 3.5;
/** The box: back and front (x), foot and roof (y), half width (z), how round its edges are. */
const BACK = -3.0955;
const BOX_FRONT = 1.1045;
const FOOT = 0.64;
const TOP = 2.95;
const HALF = 1.18;
const ROUND = 0.1;
const BOX_ARCH: Arch = { x: REAR, y: 0.64, r: 0.5 };
/** The doorway in the back (z either side, y), and how far the doors reach back from it. */
const DOORWAY = { z: 0.66, y0: 0.95, y1: 2.7 } as const;
const DOOR = { z: 0.69, x0: BACK - 0.63, x1: BACK - 0.025 } as const;
const WORD = { x0: -2.5, x1: -0.5, y0: 2.13, y1: 2.5 } as const;

type Side = -1 | 1;
const SIDES: readonly Side[] = [-1, 1];

// ---- The cab's surfaces -----------------------------------------------------------------------

/** A section of the lower cab, as the cruiser's: sides up to the shoulder (`belt`), the hood's crease, its centre line. */
const bodySection = (x: number, w: number, sill: number, belt: number, crease: number, top: number): Section => {
  const rise = (share: number) => sill + (belt - sill) * share;
  return { x, points: [
    [w - 0.06, sill], [w - 0.018, rise(0.2)], [w, rise(0.55)], [w - 0.008, rise(0.86)],
    [w - 0.045, belt], [w * 0.62, crease], [w * 0.32, (crease + top) / 2 + 0.004], [0, top],
  ] };
};
const BELT = 4;
const CREASE = 5;
const BODY: readonly Section[] = [
  bodySection(CAB_BACK, 0.99, SILL, 1.42, 1.44, 1.45),
  bodySection(2.5, 0.99, SILL, 1.42, 1.44, 1.45),
  bodySection(2.75, 0.99, SILL, 1.41, 1.44, 1.455),
  bodySection(2.95, 0.985, SILL, 1.365, 1.41, 1.43),
  bodySection(3.2, 0.975, SILL, 1.255, 1.3, 1.32),
  bodySection(3.36, 0.95, SILL, 1.185, 1.225, 1.24),
  bodySection(3.45, 0.915, 0.5, 1.14, 1.175, 1.19),
  bodySection(NOSE, 0.86, 0.52, 1.105, 1.13, 1.14),
];

/** A section of the greenhouse: the foot of the side glass, its top, the roof's edge, the roof halfway in, its centre line. */
const cabinSection = (x: number, foot: readonly [number, number], glass: readonly [number, number], rail: readonly [number, number], mid: number, top: number): Section =>
  ({ x, points: [foot, glass, rail, [rail[0] * 0.56, mid], [0, top]] });
const CABIN: readonly Section[] = [
  cabinSection(CAB_BACK, [0.95, 1.4], [0.865, 2.09], [0.78, 2.2], 2.255, 2.27),
  cabinSection(1.85, [0.95, 1.4], [0.865, 2.085], [0.78, 2.195], 2.25, 2.265),
  cabinSection(2.05, [0.95, 1.4], [0.868, 2.045], [0.785, 2.155], 2.21, 2.228),
  cabinSection(2.14, [0.95, 1.4], [0.872, 1.985], [0.8, 2.08], 2.135, 2.155),
  cabinSection(2.4, [0.95, 1.4], [0.892, 1.79], [0.84, 1.86], 1.915, 1.935),
  cabinSection(2.7, [0.945, 1.395], [0.917, 1.555], [0.887, 1.605], 1.655, 1.675),
  cabinSection(2.93, [0.935, 1.36], [0.925, 1.4], [0.91, 1.43], 1.465, 1.48),
  cabinSection(3.0, [0.925, 1.33], [0.92, 1.34], [0.91, 1.35], 1.39, 1.405),
];

/** The height of the sill, up and over the front wheel. */
const sillEdge = (x: number): number => {
  const d = Math.abs(x - FRONT);
  return d <= CAB_ARCH.r + 1e-6 ? CAB_ARCH.y + Math.sqrt(Math.max(0, CAB_ARCH.r ** 2 - d ** 2)) : 0;
};
const BESIDE = 0.004;
const archLines = [-1, -0.95, -0.8, -0.55, -0.2, 0.2, 0.55, 0.8, 0.95, 1].map((s) => FRONT + s * CAB_ARCH.r).concat([FRONT - CAB_ARCH.r - BESIDE, FRONT + CAB_ARCH.r + BESIDE]);

/** t where the cab's side is `y` m up at x. */
function heightOn(s: LoftSurface, x: number, y: number): number {
  let lo = 0, hi = BELT;
  for (let k = 0; k < 24; k++) {
    const t = (lo + hi) / 2;
    if (s.point(x, t, 1).y < y) lo = t;
    else hi = t;
  }
  return (lo + hi) / 2;
}

// ---- Outlines ---------------------------------------------------------------------------------

/** The box from the side: its arch, its roof's corners a little round. */
const boxOutline = (): Shape => arched(BACK, BOX_FRONT, FOOT, BOX_ARCH, [
  [BOX_FRONT, TOP - 0.08], [BOX_FRONT - 0.023, TOP - 0.023], [BOX_FRONT - 0.08, TOP], [BACK + 0.08, TOP], [BACK + 0.023, TOP - 0.023], [BACK, TOP - 0.08],
]);

/** The blue: from the rear foot up to its peak by the front, down the fold to the foot again, round the arch. */
function blue(): Shape {
  const s = new Shape();
  s.moveTo(-2.95, 0.73);
  s.lineTo(REAR - 0.6, 0.73);
  s.absarc(REAR, BOX_ARCH.y, 0.6, Math.PI - 0.15, 0.5, true);
  s.lineTo(-0.39, 0.73);
  for (const [x, y] of [[0.6, 0.73], [1.03, 1.79], [0.45, 2.54]] as const) s.lineTo(x, y);
  s.closePath();
  return s;
}
/** The white arrowhead in the fold. */
const ARROW = outlineOf([[-0.1, 0.92], [0.46, 1.74], [-0.38, 1.22]]);

/** The black flare round the box's arch. */
function flare(inner: number, outer: number, foot: number): Shape {
  const s = new Shape();
  s.moveTo(REAR - outer, foot);
  s.lineTo(REAR - inner, foot);
  s.lineTo(REAR - inner, BOX_ARCH.y);
  s.absarc(REAR, BOX_ARCH.y, inner, Math.PI, 0, true);
  s.lineTo(REAR + inner, foot);
  s.lineTo(REAR + outer, foot);
  s.lineTo(REAR + outer, BOX_ARCH.y);
  s.absarc(REAR, BOX_ARCH.y, outer, 0, Math.PI, false);
  s.closePath();
  return s;
}

/** Tread plate bent round a corner of the box at x = `end`, the box lying `toward` it. */
function cornerPlate(end: number, toward: Side): BufferGeometry {
  const ring = (r: number): [number, number][] => [0, 1, 2, 3].map((k) => (k * Math.PI) / 6).map((a) => [end + toward * (ROUND - r * Math.cos(a)), HALF - ROUND + r * Math.sin(a)]);
  const side = (r: number): [number, number] => [end + toward * (ROUND + 0.035), HALF - ROUND + r];
  const points = [...ring(ROUND + 0.006), side(ROUND + 0.006), side(ROUND - 0.01), ...ring(ROUND - 0.01).reverse()];
  return column(toward > 0 ? points.reverse() : points, FOOT + 0.06, 1.04, 0, ALU);
}

/** A shape facing the middle of the vehicle from the right-hand side. */
const inward = (shape: Shape, z: number, hex?: string): BufferGeometry => mirrored(panel(shape, -z, hex));
const back = (zs: readonly [number, number], ys: readonly [number, number], out: number, hex: string): BufferGeometry =>
  plate([[zs[0], ys[0]], [zs[1], ys[0]], [zs[1], ys[1]], [zs[0], ys[1]]], BACK - out, -1, hex);
const ahead = (zs: readonly [number, number], ys: readonly [number, number], x: number, hex: string): BufferGeometry =>
  plate([[zs[0], ys[0]], [zs[1], ys[0]], [zs[1], ys[1]], [zs[0], ys[1]]], x, 1, hex);

// ---- The near body ----------------------------------------------------------------------------

/** The white lamp on the box's front face over the cab; the red one is its mirror image. */
const LIGHT_BAR = { x: BOX_FRONT + 0.045, y: 2.76, z: 0.56 } as const;

function lenses(): BufferGeometry {
  const lamps = [
    flasher([LIGHT_BAR.x, LIGHT_BAR.y, -LIGHT_BAR.z], [0.05, 0.13, 0.34], FLASH_RED, 0),
    flasher([LIGHT_BAR.x, LIGHT_BAR.y, LIGHT_BAR.z], [0.05, 0.13, 0.34], FLASH_WHITE, 1),
  ];
  for (const s of SIDES) {
    const beat = s < 0 ? 0 : 1;
    lamps.push(
      flasher([BOX_FRONT + 0.045, LIGHT_BAR.y, s * 0.9], [0.05, 0.13, 0.26], FLASH_RED, beat),
      flasher([BACK - 0.03, 2.79, s * 0.9], [0.05, 0.13, 0.3], FLASH_RED, beat),
      flasher([NOSE + 0.035, 0.925, s * 0.36], [0.02, 0.05, 0.13], FLASH_RED, beat),
    );
  }
  return merged(lamps, 'ambulance lenses');
}

function cab(parts: Lists, right: Lists): void {
  const body = new LoftSurface(BODY, { along: 8, across: 3, creases: [BELT, CREASE], bottom: { edge: sillEdge, upTo: 3 }, extraX: [...archLines, 2.75, 2.95, 3.2, 3.36, 3.45] });
  const cabin = new LoftSurface(CABIN, { along: 8, across: 2, extraX: [1.85, 2.05, 2.14, 2.4, 2.7, 2.93] });
  const at = (x: number, y: number): readonly [number, number] => [x, heightOn(body, x, y)];
  const sideAt = (x: number, y: number): number => body.point(x, heightOn(body, x, y), 1).z;
  const bare = (g: BufferGeometry, hex?: string): BufferGeometry => painted(g, hex);
  parts.paint.push(body.geometry(() => WHITE), cabin.geometry(() => WHITE));

  // Glass in black rubber: the windscreen, the door's window with its slanted front edge.
  right.trim.push(bare(cabin.patch(2.1, 2.93, 2.12, 4, 1, 0.004), BLACK), bare(cabin.slanted(0.06, [1.42, 2.78], 1.0, [1.42, 2.2], 1, 0.005, 9, 5), BLACK));
  right.glass.push(bare(cabin.patch(2.15, 2.89, 2.26, 4, 1, 0.01)), bare(cabin.slanted(0.14, [1.46, 2.69], 0.94, [1.46, 2.19], 1, 0.011, 9, 5)));
  right.trim.push(cabin.strip([[2.36, 0.1], [2.36, 0.83]], 1, 0.03, 0.012, BLACK), bare(cabin.patch(2.91, 2.99, 1.4, 4, 1, 0.006), BLACK));
  for (const z of [0.1, -0.62]) parts.trim.push(tube([[2.95, 1.475, z], [2.82, 1.605, z + 0.28], [2.8, 1.62, z + 0.52]], 0.01, BLACK, 4, 5));

  // Gaps: the door, the hood; the door's handle, the side moulding.
  right.trim.push(body.strip([at(1.34, 0.56), at(1.34, 1.1), [1.34, BELT - 0.02]], 1, 0.008, 0.004, GAP), cabin.strip([[1.34, 0.02], [1.34, 1]], 1, 0.008, 0.008, GAP));
  right.trim.push(body.strip([at(2.56, 0.96), at(2.56, 1.2), [2.56, BELT - 0.02]], 1, 0.008, 0.004, GAP), body.strip([at(1.34, 0.56), at(2.36, 0.56)], 1, 0.008, 0.004, GAP));
  right.trim.push(body.strip([[2.88, BELT + 0.1], [3.2, BELT + 0.12], [3.38, BELT + 0.3], [3.46, CREASE], [3.475, 7]], 1, 0.008, 0.003, GAP));
  right.trim.push(roundedBox([1.45, 1.2, sideAt(1.45, 1.2) + 0.008], [0.06, 0.17, 0.024], 0.01, BLACK));

  // The nose: a black grille in two halves, the chrome bar between running on over the lamps and round the corners.
  const front = NOSE + 0.004;
  parts.trim.push(ahead([-0.86, 0.86], [0.76, 1.09], front - 0.002, HOUSING), ahead([-0.5, 0.5], [0.955, 1.095], front, '#08090a'), ahead([-0.5, 0.5], [0.765, 0.895], front, '#08090a'));
  for (const y of [0.985, 1.02, 1.055, 0.8, 0.835, 0.87]) parts.trim.push(ahead([-0.49, 0.49], [y, y + 0.01], front + 0.004, '#33383d'));
  parts.chrome.push(roundedBox([NOSE + 0.012, 0.925, 0], [0.03, 0.05, 1.72], 0.012));
  const wrap = (y0: number, y1: number, x0: number, lift: number, hex?: string): BufferGeometry =>
    bare(body.sheet([y0, y1].map((y) => [x0, 3.32, 3.36, 3.405, 3.45, 3.475, NOSE].map((x) => at(x, Math.min(y, body.point(x, BELT, 1).y - 0.006)))), 1, lift, () => hex ?? WHITE), hex);
  right.lamp.push(ahead([0.5, 0.86], [0.955, 1.085], front, HOUSING), ahead([0.52, 0.86], [0.77, 0.893], front, AMBER), wrap(0.955, 1.085, 3.27, 0.006, HOUSING), wrap(0.77, 0.893, 3.3, 0.006, AMBER));
  right.lamp.push(roundedBox([front, 1.02, 0.7], [0.02, 0.095, 0.2], 0.009, LENS), box([front, 1.02, 0.835], [0.012, 0.09, 0.04], AMBER));
  right.chrome.push(wrap(0.9, 0.95, 3.26, 0.012));

  // The bumper: a black step over a chrome bar that curves back at its ends, a black valance, the plate.
  const curve = (grow: number): [number, number][] => {
    const half: [number, number][] = [[3.71 + grow, 0], [3.7 + grow, 0.45], [3.665 + grow, 0.72], [3.59 + grow, 0.9 + grow], [3.46, 1.0 + grow], [3.36, 1.005 + grow]];
    return [...half, ...[...half].reverse().slice(0, -1).map(([x, z]): [number, number] => [x, -z])];
  };
  const bar = (grow: number, y0: number, y1: number, r: number, hex?: string): BufferGeometry => column(curve(grow).reverse(), y0, y1, r, hex);
  parts.trim.push(bar(-0.02, 0.69, 0.76, 0.015, BLACK), bar(-0.05, 0.34, 0.48, 0.015, BLACK));
  parts.chrome.push(bar(0, 0.47, 0.7, 0.025));
  parts.trim.push(box([3.716, 0.585, 0], [0.012, 0.155, 0.31], PLATE));

  // Mirrors: tall black housings on two arms, a round one over each.
  right.trim.push(roundedBox([2.44, 1.72, 1.195], [0.12, 0.4, 0.19], 0.045, BLACK, 2));
  right.trim.push(tube([[2.52, 1.62, 0.93], [2.46, 1.62, 1.13]], 0.016, BLACK, 1, 5), tube([[2.45, 1.84, 0.89], [2.45, 1.84, 1.13]], 0.016, BLACK, 1, 5), tube([[2.45, 1.9, 1.2], [2.45, 1.97, 1.2]], 0.012, BLACK, 1, 5));
  right.trim.push(lathe([[0, -0.03], [0.07, -0.02], [0.09, 0.01], [0.09, 0.01], [0.08, 0.016], [0, 0.016]], 14, BLACK).rotateY(-Math.PI / 2).translate(2.45, 2.04, 1.2));
  right.chrome.push(box([2.378, 1.72, 1.195], [0.006, 0.33, 0.15]));

  // The running board, the arch's lip, a clearance lamp.
  right.trim.push(roundedBox([1.74, 0.41, 0.92], [1.24, 0.09, 0.26], 0.015, ALU), box([1.74, 0.46, 0.8], [1.24, 0.06, 0.06], DARK));
  const lip = Array.from({ length: 9 }, (_, k) => (k * Math.PI) / 8).map((a) => {
    const x = FRONT + (CAB_ARCH.r + 0.012) * Math.cos(a), y = CAB_ARCH.y + (CAB_ARCH.r + 0.012) * Math.sin(a);
    return [x, y, sideAt(x, Math.max(y, SILL)) - 0.004] as const;
  });
  right.paint.push(tube(lip, 0.018, WHITE, 18, 5));

  // Underneath and the wheel well.
  const r = CAB_ARCH.r + 0.02, high = CAB_ARCH.y + CAB_ARCH.r + 0.03;
  parts.trim.push(box([FRONT, (0.35 + high) / 2, 0], [2 * r, high - 0.35, 1.04], DARK));
  right.trim.push(box([FRONT, high, 0.72], [2 * r, 0.02, 0.4], DARK), box([FRONT - r, 0.72, 0.72], [0.02, high - 0.46, 0.4], DARK), box([FRONT + r, 0.72, 0.72], [0.02, high - 0.46, 0.4], DARK));
  parts.trim.push(box([1.705, SILL + 0.02, 0], [1.39, 0.03, 1.86], DARK), box([3.39, 0.52, 0], [0.14, 0.03, 1.7], DARK));
}

function module(parts: Lists, right: Lists, left: Lists): void {
  shell(parts, boxOutline(), 2 * HALF, ROUND, FOOT, BOX_ARCH, WHITE);
  // The arch is higher than the compartment's floor: its crown goes, or it would stand in there; a dark wall closes the well instead.
  const [, under] = split(parts.trim.pop()!, (x, y) => y > DOORWAY.y0 - 0.03 && Math.abs(x - REAR) < BOX_ARCH.r);
  parts.trim.push(under);
  right.trim.push(panel(rect(REAR - BOX_ARCH.r, REAR + BOX_ARCH.r, DOORWAY.y0 - 0.06, BOX_ARCH.y + BOX_ARCH.r + 0.02), 1.084, DARK));
  // The rounded edge round the arch lies behind the black flare: dark, or it shows white from behind the wheel.
  const [edge, sides] = split(parts.paint.pop()!, (x, y, z) => Math.abs(z) < HALF - 1e-3 && Math.hypot(x - REAR, Math.max(y - BOX_ARCH.y, 0)) < BOX_ARCH.r + ROUND);
  parts.trim.push(painted(edge, DARK));
  // The back is open: its wall goes, four plates frame the doorway.
  const [, open] = split(sides, (x) => x < BACK + 1e-4);
  const side = HALF - ROUND;
  parts.paint.push(open, back([-side, side], [DOORWAY.y1, TOP - 0.08], 0, WHITE), back([-side, side], [FOOT, DOORWAY.y0], 0, WHITE), back([-side, -DOORWAY.z], [DOORWAY.y0, DOORWAY.y1], 0, WHITE), back([DOORWAY.z, side], [DOORWAY.y0, DOORWAY.y1], 0, WHITE));

  // The compartment: dark, five sides, cabinets along the left, a bench on the right. It starts behind the frame's plates, never in their plane.
  const inner = -0.6, mouth = BACK + 0.01, long = inner - mouth, middle = (inner + mouth) / 2;
  parts.trim.push(
    box([middle, DOORWAY.y0 - 0.015, 0], [long, 0.03, 2.14], INSIDE_FLOOR), box([middle, DOORWAY.y1 + 0.015, 0], [long, 0.03, 2.14], INSIDE),
    box([inner, 1.825, 0], [0.02, 1.78, 2.14], INSIDE), box([middle, 1.825, 1.07], [long, 1.78, 0.02], INSIDE), box([middle, 1.825, -1.07], [long, 1.78, 0.02], INSIDE),
    box([middle + 0.1, 1.33, -0.84], [long - 0.25, 0.76, 0.44], CABINET), box([middle + 0.1, 2.4, -0.84], [long - 0.25, 0.58, 0.44], CABINET), box([middle + 0.3, 1.18, 0.84], [long - 0.7, 0.46, 0.4], INSIDE_FLOOR),
  );
  for (let k = 1; k < 4; k++) for (const [y0, y1] of [[0.97, 1.69], [2.13, 2.67]] as const) parts.trim.push(panelLeftInside(BACK + 0.1 + k * 0.56, y0, y1));

  const on = (out: number): number => HALF + out;
  // Livery.
  right.trim.push(panel(blue(), on(0.004), BLUE), panel(ARROW, on(0.008), WHITE));
  // The black flare with its lamp, the rail under the roof's curve, tread plate at the corners, marker lamps.
  right.trim.push(panel(flare(0.47, 0.64, 0.6), on(0.006), BLACK), tube([[REAR + 0.63, 0.6, on(0)], ...Array.from({ length: 9 }, (_, k) => (k * Math.PI) / 8).map((a) => [REAR + 0.63 * Math.cos(a), BOX_ARCH.y + 0.63 * Math.sin(a), on(0)] as const), [REAR - 0.63, 0.6, on(0)]], 0.045, BLACK, 20, 6));
  right.trim.push(roundedBox([REAR, 1.36, on(0.015)], [0.26, 0.09, 0.05], 0.02, BLACK));
  right.lamp.push(box([REAR, 1.36, on(0.042)], [0.2, 0.05, 0.006], AMBER));
  right.trim.push(box([(BACK + BOX_FRONT) / 2, 2.8, on(0.003)], [BOX_FRONT - BACK - 0.24, 0.022, 0.024], '#c9ccce'));
  right.trim.push(cornerPlate(BACK, 1), cornerPlate(BOX_FRONT, -1));
  for (const [x, y, hex] of [[BACK + 0.14, 2.86, TAIL], [BOX_FRONT - 0.14, 2.86, AMBER], [-2.82, 0.76, TAIL], [0.86, 0.76, AMBER]] as const) right.lamp.push(box([x, y, on(0.002)], [0.09, 0.04, 0.02], hex));
  // Floodlights along the top.
  for (const x of [-2.85, -2.5, -1.3, -0.24, 0.8]) {
    right.chrome.push(box([x, 2.65, on(0.01)], [0.26, 0.19, 0.03]));
    right.lamp.push(box([x, 2.65, on(0.026)], [0.21, 0.145, 0.006], LENS));
  }

  // Doors in the sides: gaps round them, hinges along one edge, a handle in a chrome pan.
  const door = (to: Lists, x0: number, x1: number, y0: number, y1: number, hinge: 'back' | 'front', handle: number, handleY: number): void => {
    const z = on(0.011), w = 0.005;
    to.trim.push(panel(rect(x0 - w, x0 + w, y0, y1), z, GAP), panel(rect(x1 - w, x1 + w, y0, y1), z, GAP), panel(rect(x0, x1, y0 - w, y0 + w), z, GAP), panel(rect(x0, x1, y1 - w, y1 + w), z, GAP));
    const at = hinge === 'back' ? x0 : x1;
    for (const share of [0.12, 0.88]) to.chrome.push(box([at, y0 + (y1 - y0) * share, on(0.01)], [0.03, 0.11, 0.02]));
    to.chrome.push(roundedBox([handle, handleY, on(0.008)], [0.13, 0.12, 0.024], 0.01));
    to.trim.push(box([handle, handleY, on(0.0215)], [0.085, 0.07, 0.005], BLACK));
  };
  // Both sides: a locker behind the wheel. Left: one over the wheel and a tall one. Right: the entry door with its window and step.
  door(right, -2.95, -2.36, 0.97, 1.52, 'front', -2.85, 1.24);
  door(left, -1.9, -1.05, 1.42, 1.97, 'back', -1.15, 1.7);
  door(left, -0.36, 0.56, 0.78, 2.62, 'front', -0.26, 1.5);
  left.chrome.push(lathe([[0.09, 0], [0.09, 0.012], [0.075, 0.016], [0.075, 0.016], [0.02, 0.006], [0, 0.006]], 16).translate(-0.5, 1.12, on(0.006)));
  const entry: Lists = lists();
  door(entry, -0.02, 0.9, 0.78, 2.52, 'front', 0.08, 1.5);
  entry.trim.push(panel(roundedRect(0.2, 0.66, 1.6, 2.44, 0.12), on(0.014), BLACK), box([0.43, 2.06, on(0.02)], [0.4, 0.028, 0.012], BLACK), box([0.4, 0.5, 1.0], [0.74, 0.05, 0.28], ALU), box([0.4, 0.57, 0.9], [0.5, 0.14, 0.04], DARK));
  entry.glass.push(panel(roundedRect(0.235, 0.625, 1.635, 2.405, 0.09), on(0.018)));
  entry.chrome.push(tube([[0.08, 1.7, on(0)], [0.08, 1.73, on(0.05)], [0.08, 2.1, on(0.05)], [0.08, 2.13, on(0)]], 0.013, undefined, 10, 5));
  for (const surface of Object.keys(entry) as (keyof Lists)[]) parts[surface].push(...entry[surface]);

  // The light bar's housing over the cab, clear lamps between the flashing ones.
  parts.trim.push(roundedBox([BOX_FRONT + 0.012, LIGHT_BAR.y, 0], [0.05, 0.19, 2.12], 0.02, BLACK));
  for (const z of [-0.24, 0, 0.24]) parts.lamp.push(box([LIGHT_BAR.x, LIGHT_BAR.y, z], [0.04, 0.13, 0.2], z === 0 ? AMBER : LENS));

  // The back: tread plate under the doorway, the plate, lamps in a column, the rubber round the doorway, the step.
  parts.trim.push(back([-side, side], [FOOT + 0.01, 0.92], 0.004, ALU), box([BACK - 0.008, 0.78, 0.74], [0.012, 0.155, 0.31], PLATE));
  parts.trim.push(box([BACK - 0.006, DOORWAY.y0 - 0.01, 0], [0.02, 0.03, 1.36], '#5a5f64'), box([BACK - 0.004, DOORWAY.y1 + 0.01, 0], [0.02, 0.025, 1.36], BLACK));
  right.trim.push(box([BACK - 0.004, 1.825, DOORWAY.z + 0.01], [0.02, 1.78, 0.025], BLACK));
  for (const [y, hex] of [[2.31, AMBER], [2.15, TAIL], [1.99, TAIL], [1.83, LENS]] as const) {
    right.trim.push(box([BACK - 0.005, y, 0.9], [0.014, 0.105, 0.24], BLACK));
    right.lamp.push(roundedBox([BACK - 0.02, y, 0.9], [0.016, 0.065, 0.19], 0.007, hex));
  }
  right.chrome.push(tube([[BACK, 1.1, 0.8], [BACK - 0.06, 1.13, 0.8], [BACK - 0.06, 1.6, 0.8], [BACK, 1.63, 0.8]], 0.014, undefined, 12, 5));
  const step = [[BACK + 0.04, -1.12], [BACK - 0.1, -1.12], [BACK - 0.3, -1.0], [BACK - 0.3, 1.0], [BACK - 0.1, 1.12], [BACK + 0.04, 1.12]] as [number, number][];
  parts.trim.push(column(step, 0.5, 0.585, 0.012, ALU));
  for (let k = 0; k < 8; k++) parts.trim.push(box([BACK - 0.15, 0.589, -0.77 + k * 0.22], [0.24, 0.008, 0.06], '#6d7276'));
  for (let k = 0; k < 8; k++) parts.trim.push(back([-0.8 + k * 0.2, -0.6 + k * 0.2], [0.52, 0.565], 0.303, k % 2 === 0 ? TAIL : '#eeeeea'));
  right.trim.push(box([BACK - 0.31, 0.49, 0.9], [0.05, 0.07, 0.2], BLACK));

  // The rear doors, straight back. What was their outside now faces away from the middle: window, blue, handle.
  const { x0, x1, z } = DOOR, w = x1 - x0;
  const leaf = (share: number): number => x1 - w * share;
  right.paint.push(roundedBox([(x0 + x1) / 2, 1.83, z], [w, 1.74, 0.055], 0.016, WHITE));
  const limb = outlineOf(([[0.14, 1.27], [0.76, 2.5], [0.97, 2.5], [0.97, 1.27]] as const).map(([u, y]) => [leaf(u), y] as const).reverse());
  right.trim.push(panel(limb, z + 0.031, BLUE), panel(rect(x0 + 0.02, x1 - 0.02, 1.02, 1.14), z + 0.031, BLUE));
  right.trim.push(panel(roundedRect(leaf(0.86), leaf(0.16), 1.5, 2.42, 0.09), z + 0.035, BLACK), inward(roundedRect(leaf(0.86), leaf(0.16), 1.5, 2.42, 0.09), z - 0.0315, BLACK), inward(rect(x0 + 0.05, x1 - 0.05, 1.0, 1.4), z - 0.0315, '#8f9498'));
  right.glass.push(panel(roundedRect(leaf(0.81), leaf(0.21), 1.535, 2.385, 0.07), z + 0.039), inward(roundedRect(leaf(0.81), leaf(0.21), 1.535, 2.385, 0.07), z - 0.036));
  right.chrome.push(roundedBox([leaf(0.86), 1.2, z + 0.035], [0.11, 0.09, 0.02], 0.009));
  for (const y of [1.15, 1.85, 2.5]) right.chrome.push(box([BACK - 0.02, y, z + 0.0095], [0.04, 0.12, 0.066]));
}

/** A dark line down the front of the cabinets on the left, facing the aisle. */
const panelLeftInside = (x: number, y0: number, y1: number): BufferGeometry => panel(rect(x - 0.006, x + 0.006, y0, y1), -0.616, GAP);

function nearBody(): { parts: VehicleParts; lettering: Lettering[] } {
  const parts = lists(), right = lists(), left = lists();
  cab(parts, right);
  module(parts, right, left);
  for (const surface of Object.keys(left) as (keyof Lists)[]) parts[surface].push(...left[surface].map(mirrored));
  // Underneath: the wells' inner wall, the frame, the rear axle, the tank, mud flaps.
  parts.trim.push(box([REAR, 0.765, 0], [2 * BOX_ARCH.r - 0.01, 0.33, 1.0], DARK));
  right.trim.push(box([0, 0.48, 0.4], [6.1, 0.2, 0.08], DARK), box([REAR - 0.56, 0.36, 0.86], [0.02, 0.42, 0.5], BLACK));
  for (const [x, y] of [[FRONT, 0.34], [REAR, WHEEL_R]] as const) parts.trim.push(painted(new CylinderGeometry(0.055, 0.055, 1.5, 8).rotateX(Math.PI / 2), DARK).translate(x, y, 0));
  parts.trim.push(lathe([[0, -0.16], [0.11, -0.12], [0.16, 0], [0.11, 0.12], [0, 0.16]], 10, DARK).translate(REAR, WHEEL_R, 0), box([0.5, 0.45, 0], [1.2, 0.26, 0.7], DARK));
  const lettering = SIDES.map((s): Lettering => ({ geometry: wordPatch(WORD.x0, WORD.x1, WORD.y0, WORD.y1, s, HALF + 0.004), word: 'AMBULANCE', ink: BLUE, ground: WHITE }));
  return { parts: surfacesOf(parts, right, 'ambulance'), lettering };
}

// ---- The far body -----------------------------------------------------------------------------

function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const body = new LoftSurface(pick([0, 2, 4, 5, 7].map((i) => BODY[i]!), [0, 2, BELT, 7]), { along: 1, across: 1, creases: [2], extraX: [2.75, 3.2, 3.36] });
  const cabin = new LoftSurface(pick([0, 1, 3, 6].map((i) => CABIN[i]!), [0, 1, 2, 4]), { along: 1, across: 1, extraX: [1.4, 1.85, 2.14] });
  const open = split(prism(outlineOf([[BACK, FOOT], [BOX_FRONT, FOOT], [BOX_FRONT, TOP], [BACK, TOP]]), 2 * HALF, 0, WHITE), (x) => x < BACK + 1e-4)[1];
  const side = HALF;
  const parts: BufferGeometry[] = [
    body.geometry((x) => (x > NOSE - 1e-4 ? HOUSING : WHITE)), cabin.geometry((x, t) => ((t < 1 && x > 1.4) || (t > 2 && x > 2.14) ? '#0b0f13' : WHITE)), open,
    back([-side, side], [DOORWAY.y1, TOP], 0, WHITE), back([-side, side], [FOOT, DOORWAY.y0], 0, ALU), back([-side, -DOORWAY.z], [DOORWAY.y0, DOORWAY.y1], 0, WHITE), back([DOORWAY.z, side], [DOORWAY.y0, DOORWAY.y1], 0, WHITE),
    // The dark inside, as a lid set well back and what lies between.
    back([-0.7, 0.7], [DOORWAY.y0, DOORWAY.y1], -0.9, '#15181b'), box([BACK + 0.46, DOORWAY.y0 - 0.02, 0], [0.9, 0.03, 1.4], INSIDE_FLOOR), box([BACK + 0.46, DOORWAY.y1 + 0.02, 0], [0.9, 0.03, 1.4], INSIDE),
    box([BACK + 0.46, 1.82, 0.71], [0.9, 1.75, 0.02], INSIDE), box([BACK + 0.46, 1.82, -0.71], [0.9, 1.75, 0.02], INSIDE),
    box([3.53, 0.585, 0], [0.36, 0.23, 1.9], '#8b8f93'), box([3.5, 0.725, 0], [0.38, 0.07, 1.86], BLACK), ahead([-0.86, 0.86], [0.9, 0.95], NOSE + 0.01, '#a9adb1'),
    box([BACK - 0.13, 0.54, 0], [0.34, 0.085, 2.2], ALU), box([BOX_FRONT + 0.012, LIGHT_BAR.y, 0], [0.05, 0.19, 2.12], BLACK),
    panel(roundedRect(0.2, 0.66, 1.6, 2.44, 0.001), HALF + 0.018, '#0b0f13'),
  ];
  const right: BufferGeometry[] = [
    panel(outlineOf([[-2.95, 0.73], [-0.39, 0.73], [0.6, 0.73], [1.03, 1.79], [0.45, 2.54]]), HALF + 0.006, BLUE), panel(ARROW, HALF + 0.012, WHITE),
    ahead([0.5, 0.86], [0.77, 0.893], NOSE + 0.01, AMBER), ahead([0.5, 0.84], [0.965, 1.08], NOSE + 0.01, LENS),
    box([2.44, 1.8, 1.195], [0.12, 0.62, 0.19], BLACK), box([1.74, 0.41, 0.92], [1.24, 0.09, 0.26], ALU),
    back([0.79, 1.01], [1.78, 2.37], 0.01, TAIL),
    box([(DOOR.x0 + DOOR.x1) / 2, 1.83, DOOR.z], [DOOR.x1 - DOOR.x0, 1.74, 0.055], WHITE), panel(rect(DOOR.x0 + 0.08, DOOR.x1 - 0.1, 1.5, 2.42), DOOR.z + 0.034, '#0b0f13'), panel(rect(DOOR.x0 + 0.02, DOOR.x1 - 0.02, 1.02, 1.3), DOOR.z + 0.034, BLUE),
    inward(rect(DOOR.x0 + 0.08, DOOR.x1 - 0.1, 1.5, 2.42), DOOR.z - 0.034, '#0b0f13'),
    // The arches: dark half discs behind the wheels.
    painted(new CircleGeometry(0.66, 9, 0, Math.PI), BLACK).translate(REAR, 0.62, HALF + 0.02), painted(new CircleGeometry(CAB_ARCH.r, 9, 0, Math.PI), DARK).translate(FRONT, CAB_ARCH.y, 0.996),
  ];
  for (const [axle, outer, wide] of [[FRONT, 0.98, 0.24], [REAR, 1.07, 0.48]] as const) {
    const out = axle === REAR ? outer + 0.14 : outer + 0.03;
    right.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, wide, 12).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, out - wide / 2), painted(new CircleGeometry(0.22, 8), '#9a9ea1').translate(axle, WHEEL_R, out + 0.006));
  }
  for (const s of SIDES) parts.push(...strokeWord('AMBULANCE', WORD.x0 + 0.04, WORD.x1 + 0.02, WORD.y0 + 0.04, WORD.y1 - 0.04, s, HALF + 0.014, BLUE));
  return merged([...parts, ...right, ...right.map(mirrored)], 'far ambulance');
}

export default function ambulance(): VehicleModel {
  const { parts, lettering } = nearBody();
  const axles: Axle[] = [
    ...SIDES.map((s) => ({ x: FRONT, z: s * 0.86, radius: WHEEL_R, steers: true })),
    ...SIDES.map((s): Axle => ({ x: REAR, z: s * 0.83, radius: WHEEL_R, steers: false, dual: true })),
  ];
  return { kind: 'ambulance', near: parts, wheel: steelWheel(WHEEL_R, RIM), dual: steelDual(WHEEL_R, RIM), axles, far: farBody(), lettering, lenses: lenses(), lightBar: LIGHT_BAR };
}
