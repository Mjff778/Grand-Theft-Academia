/**
 * City fire pumper: a Spartan custom cab on a pumper body, 9.66 m bumper to rear step, 2.48 m across
 * the body, 2.95 m to the crew cab's roof, a 4.78 m wheelbase with duals at the back. Red with a gold reflective band; on
 * the sides only FIRE, no agency name, crest, unit number or maker's mark.
 *
 * What makes it read as one: a flat upright cab with big round corners, its two-piece windscreen wrapping round them; a low
 * roof over the driver that carries the light bar and steps up to the crew's; the front wheel set back between the two doors
 * under a polished arch; a tall chrome grille between quad lamps in chrome boxes; a deep red bumper standing well forward;
 * behind the cab the pump panel, then aluminium shutters under a red band lettered FIRE; polished wheels.
 *
 * Seen (photographs, 2026-12-16): P227 straight from the side (alamy.com: pump panel, wheelbase half the length) and P121
 * straight from the side (instagram.com; every x and y here was measured on it, 128.6 px a metre, its length set to
 * 9.66 m); P331 from the front (instagram.com: windscreen, grille, lamps, bumper, mirrors); P333 and P432 from the front
 * three-quarter (youtube.com, instagram.com: corners, light bar, wheels, shutters); a city rescue body from the rear
 * three-quarter (facebook.com: lamp stacks, tread plate, step). The real ones are about 9.2 m long: this one fills the same
 * footprint as the model before it. Guessed: the pump panel's fittings, the rear shutter, the roof and the ladder on it, the
 * underside.
 */
import { CircleGeometry, CylinderGeometry, Shape, type BufferGeometry } from 'three';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, Lettering, VehicleModel, VehicleParts } from '../model.ts';
import { box, flasher, lathe, merged, mirrored, outlineOf, painted, panel, plate, prism, roundedBox, roundedRect, tube, wordPatch } from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';
import { arched, archTrim, column, handHoles, lists, rect, RUBBER, shell, surfacesOf, tyre, type Arch, type Lists } from '../truck-parts.ts';

const RED = '#b5121b';
const GOLD = '#e8b422';
const GOLD_SHADE = '#b98d18';
const ALU = '#8d9296';
const SHUTTER = '#b7bbbe';
const RIB = '#878c90';
const BLACK = '#16181a';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const PLATE = '#cfd1ce';
const DIAL = '#e9ebe8';
const LENS = '#d9dee2';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const FLASH_RED = '#ff2a2a';
const FLASH_WHITE = '#f2f4ff';

const FRONT = 2.37;
const REAR = -2.41;
const WHEEL_R = 0.54;
const ARCH_Y = 0.6;
const ARCH_R = 0.7;
const FRONT_ARCH: Arch = { x: FRONT, y: ARCH_Y, r: ARCH_R };
const REAR_ARCH: Arch = { x: REAR, y: ARCH_Y, r: ARCH_R };
/** The underside of cab and body. */
const FOOT = 0.51;
const CAB_BACK = 0.9;
const CAB_HALF = 1.22;
const CREW_ROOF = 2.95;
const LOW_ROOF = 2.71;
const BODY_BACK = -4.53;
const BODY_FRONT = 0.76;
const BODY_TOP = 2.88;
const HALF = 1.24;
/** The gold band, all along the truck. */
const BAND = [1.42, 1.65] as const;
/** The red band over the shutters, and the word on it. */
const WORD = { x0: -3.45, x1: -1.75, y0: 2.4, y1: 2.77 } as const;
const STEP_BACK = -4.83;
const BUMPER = 4.83;

type Side = -1 | 1;
const SIDES: readonly Side[] = [-1, 1];

// ---- The nose ---------------------------------------------------------------------------------

/** How far round the nose its corners start to turn, and how far its face bows out. */
const CORNER = 0.3;
const BOW = 0.05;
/** The nose starts here, inside the crew cab's prism. */
const NOSE_BACK = 3.15;

/**
 * The nose's outline in plan at height `y`: from the side (half width `w`), round the corner to the middle of the face at `x`.
 * Lofted along the height, so a section's "x" is −y and its "y" is how far forward it reaches (see `upright`).
 */
const noseSection = (y: number, w: number, x: number): Section => {
  const cz = w - CORNER, cx = x - BOW - CORNER;
  const arc = (degrees: number): [number, number] => [cz + CORNER * Math.cos((degrees * Math.PI) / 180), cx + CORNER * Math.sin((degrees * Math.PI) / 180)];
  return { x: -y, points: [[w, NOSE_BACK], [w, cx - 0.16], [w, cx], arc(30), arc(60), [cz, x - BOW], [cz / 2, x - BOW / 4], [0, x]] };
};
/** Point indices of the nose: where its side stops being straight, where its corner starts, its middle. */
const STRAIGHT = 1;
const TURN = 2;
const MIDDLE = 7;
/** From the roof down. The face leans back a little, the windscreen more. */
const NOSE: readonly Section[] = [
  noseSection(LOW_ROOF, 1.14, 3.76), noseSection(2.695, 1.175, 3.83), noseSection(2.665, 1.205, 3.885), noseSection(2.62, CAB_HALF, 3.92),
  noseSection(2.2, CAB_HALF, 4.07), noseSection(1.93, CAB_HALF, 4.165), noseSection(1.84, CAB_HALF, 4.195), noseSection(1.3, CAB_HALF, 4.22), noseSection(FOOT, CAB_HALF, 4.24),
];
/** Stands a piece of the nose up: what was lofted along x runs down, what was y runs forward. */
const upright = (g: BufferGeometry, hex?: string): BufferGeometry => (hex === undefined ? g : painted(g, hex)).rotateZ(-Math.PI / 2);
/** How far forward the middle of the nose reaches at height y. */
const faceAt = (nose: LoftSurface, y: number): number => nose.point(-y, MIDDLE, 1).y;
const plainUv = (g: BufferGeometry): BufferGeometry => g.deleteAttribute('uv');

// ---- Shapes of its own ------------------------------------------------------------------------

/** An outline (z, y), the same on both sides of the middle, given thickness along x. */
const slab = (points: readonly (readonly [z: number, y: number])[], x: number, thick: number, radius: number, hex?: string): BufferGeometry =>
  prism(outlineOf(points), thick, radius, hex).rotateY(Math.PI / 2).translate(x, 0, 0);

/** Red squares and gold ones in three rows over the band's height, from x0 forward: the gold ones, `columns` across. */
function checker(x0: number, columns: number, z: number): BufferGeometry[] {
  const size = (BAND[1] - BAND[0]) / 3, out: BufferGeometry[] = [];
  for (let c = 0; c < columns; c++) for (let r = 0; r < 3; r++) {
    if ((c + r) % 2 === 0) out.push(panel(rect(x0 + c * size * 1.25, x0 + (c + 1) * size * 1.25, BAND[0] + r * size, BAND[0] + (r + 1) * size), z, GOLD));
  }
  return out;
}

/** The front wheel: polished aluminium, its disc near the outer face, a round chrome hub cover. */
function frontWheel(): VehicleParts {
  return {
    trim: merged([tyre(WHEEL_R, 0.3, 0.165), painted(new CircleGeometry(0.31, 14).rotateY(Math.PI).translate(0, 0, -0.15), DARK), ...handHoles(10, 0.03, 0.2, 0.1215)], 'front wheel'),
    chrome: merged([
      lathe([[0.3, 0.15], [0.302, 0.165], [0.285, 0.168], [0.272, 0.15], [0.262, 0.125], [0.25, 0.12], [0.25, 0.12], [0.13, 0.12]], 28),
      lathe([[0.13, 0.12], [0.128, 0.165], [0.115, 0.18], [0.115, 0.18], [0.07, 0.185], [0.066, 0.2], [0.03, 0.21], [0, 0.212]], 16),
    ], 'front wheel'),
  };
}

/** The rear pair: the outer wheel's disc lies deep inside its rim. */
function dualWheel(): VehicleParts {
  const at = 0.165, out = at + 0.14;
  return {
    trim: merged([tyre(WHEEL_R, 0.3, 0.14, -at), tyre(WHEEL_R, 0.3, 0.14, at), painted(new CylinderGeometry(0.28, 0.28, 0.1, 14, 1, true).rotateX(Math.PI / 2), DARK),
      painted(new CircleGeometry(0.31, 14).rotateY(Math.PI).translate(0, 0, -out + 0.015), DARK), ...handHoles(10, 0.03, 0.2, out - 0.1485)], 'dual wheel'),
    chrome: merged([
      lathe([[0.3, out - 0.012], [0.302, out + 0.002], [0.285, out + 0.004], [0.272, out - 0.02], [0.264, out - 0.14], [0.25, out - 0.15], [0.25, out - 0.15], [0.13, out - 0.15]], 28),
      lathe([[0.13, out - 0.15], [0.126, out - 0.06], [0.11, out - 0.04], [0.11, out - 0.04], [0.06, out - 0.035], [0, out - 0.03]], 16),
    ], 'dual wheel'),
  };
}

// ---- The near body ----------------------------------------------------------------------------

const LIGHT_BAR = { x: 3.5, y: 2.86, z: 0.56 } as const;

/** The shutters on each side: back and front (x), foot (y); they all end under the red band. */
const SHUTTERS: readonly (readonly [number, number, number])[] = [[-1.62, -0.82, 0.74], [-3.09, -1.73, 1.4], [-4.44, -3.2, 0.74]];
const SHUTTER_TOP = 2.26;

function lenses(): BufferGeometry {
  const lamps = [
    flasher([LIGHT_BAR.x, LIGHT_BAR.y, -LIGHT_BAR.z], [0.3, 0.11, 0.74], FLASH_RED, 0),
    flasher([LIGHT_BAR.x, LIGHT_BAR.y, LIGHT_BAR.z], [0.3, 0.11, 0.74], FLASH_WHITE, 1),
  ];
  for (const s of SIDES) {
    const beat = s < 0 ? 0 : 1;
    lamps.push(flasher([4.185, 1.69, s * 0.84], [0.07, 0.1, 0.24], FLASH_RED, beat), flasher([BODY_BACK - 0.025, 2.62, s * 1.0], [0.05, 0.18, 0.3], FLASH_RED, beat));
  }
  return merged(lamps, 'fire truck lenses');
}

/** The cab; `right` takes what is mirrored onto the left. */
function cab(parts: Lists, right: Lists): void {
  const nose = new LoftSurface(NOSE, { along: 5, across: 2, creases: [STRAIGHT], extraX: NOSE.map((s) => s.x) });
  const face = (y: number): number => faceAt(nose, y);
  parts.paint.push(upright(nose.geometry((x) => (x > -FOOT - 1e-6 ? DARK : RED))));
  // The crew cab: its roof stands higher and slopes down to the driver's.
  shell(parts, arched(CAB_BACK, 3.28, FOOT, FRONT_ARCH, [[3.28, 2.62], [3.0, CREW_ROOF], [CAB_BACK, CREW_ROOF]]), 2 * CAB_HALF, 0.06, FOOT, FRONT_ARCH, RED);

  // The windscreen in two halves, each in its rubber, wrapping round the corner.
  right.trim.push(upright(plainUv(nose.patch(-2.585, -1.925, TURN + 0.25, MIDDLE, 1, 0.004)), BLACK));
  right.glass.push(upright(plainUv(nose.patch(-2.555, -1.955, TURN + 0.42, MIDDLE - 0.09, 1, 0.012))));
  // Side glass in black surrounds: the front door's, a narrow pane behind it, the crew door's.
  const glass = (points: readonly (readonly [number, number])[], middle: readonly [number, number]): void => {
    const grown = points.map(([x, y]) => [x + Math.sign(x - middle[0]) * 0.03, y + Math.sign(y - middle[1]) * 0.03] as const);
    right.trim.push(panel(outlineOf(grown), CAB_HALF + 0.004, BLACK));
    right.glass.push(panel(outlineOf(points), CAB_HALF + 0.01));
  };
  glass([[2.79, 1.93], [3.71, 1.93], [3.53, 2.55], [2.79, 2.55]], [3.2, 2.2]);
  glass([[1.94, 1.93], [2.34, 1.93], [2.34, 2.55], [1.94, 2.55]], [2.14, 2.2]);
  glass([[1.06, 1.93], [1.74, 1.93], [1.74, 2.55], [1.06, 2.55]], [1.4, 2.2]);

  // Door gaps, down to the arch or the foot, over the band.
  const z = CAB_HALF + 0.005;
  const gap = (x0: number, x1: number, y0: number, y1: number): void => { right.trim.push(panel(rect(x0, x1, y0, y1), z + 0.002, GAP)); };
  const archAt = (x: number): number => ARCH_Y + Math.sqrt(Math.max(0, (ARCH_R + 0.03) ** 2 - (x - FRONT) ** 2));
  gap(3.796, 3.804, FOOT + 0.05, 2.6);
  gap(2.706, 2.714, archAt(2.71), 2.6);
  gap(2.706, 3.6, 2.6, 2.608);
  gap(1.826, 1.834, archAt(1.83), 2.64);
  gap(0.976, 0.984, FOOT + 0.05, 2.64);
  gap(0.976, 1.834, 2.64, 2.648);

  // The band with its squares, and two thin gold lines.
  right.trim.push(panel(rect(2.14, 3.33, BAND[0], BAND[1]), z, GOLD), ...checker(3.35, 5, z), ...checker(1.62, 5, z), ...checker(1.0, 3, z));
  right.trim.push(panel(rect(3.1, 3.83, 0.83, 0.85), z, GOLD), panel(rect(0.96, 1.62, 0.83, 0.85), z, GOLD), panel(rect(0.96, 2.95, 2.83, 2.85), z, GOLD));

  // Handles in dark recesses, grab rails, steps, a scene lamp, the arch.
  for (const x of [2.9, 1.14]) right.trim.push(panel(roundedRect(x - 0.14, x + 0.14, 1.49, 1.59, 0.02), CAB_HALF + 0.007, BLACK));
  for (const x of [2.9, 1.14]) right.chrome.push(roundedBox([x, 1.54, CAB_HALF + 0.02], [0.2, 0.045, 0.02], 0.009));
  for (const [x, y0, y1] of [[2.58, 1.5, 2.1], [0.94, 1.25, 2.15]] as const) {
    right.chrome.push(tube([[x, y0, CAB_HALF - 0.01], [x, y0 + 0.03, CAB_HALF + 0.055], [x, y1 - 0.03, CAB_HALF + 0.055], [x, y1, CAB_HALF - 0.01]], 0.017, undefined, 14, 6));
  }
  for (const [x0, x1] of [[3.14, 3.86], [0.94, 1.62]] as const) right.trim.push(roundedBox([(x0 + x1) / 2, 0.47, 1.1], [x1 - x0, 0.075, 0.26], 0.015, ALU));
  right.chrome.push(roundedBox([2.1, 2.72, CAB_HALF + 0.012], [0.22, 0.12, 0.03], 0.012), archTrim(FRONT_ARCH, FOOT, CAB_HALF, 0.034));
  right.lamp.push(box([2.1, 2.72, CAB_HALF + 0.028], [0.17, 0.08, 0.006], LENS), box([3.72, 1.02, CAB_HALF + 0.01], [0.09, 0.05, 0.02], AMBER));

  // The grille: a chrome face, the slots of its mesh dark, the top left plain where a maker's mark would be.
  parts.chrome.push(slab([[-0.6, 1.8], [0.6, 1.8], [0.6, 1.63], [0.54, 0.93], [-0.54, 0.93], [-0.6, 1.63]].reverse() as [number, number][], 4.245, 0.09, 0.018));
  for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
    const y = 0.975 + r * 0.08 + (r > 3 ? 0.03 : 0), w = 0.153 + r * 0.0025, at = (c - 2.5) * (w + 0.018);
    parts.trim.push(plate([[at - w / 2, y], [at + w / 2, y], [at + w / 2, y + 0.05], [at - w / 2, y + 0.05]], 4.294, 1, '#08090a'));
  }
  // Quad lamps in chrome boxes that reach round the corner.
  right.chrome.push(column([[3.96, 0.66], [4.29, 0.66], [4.29, 0.99], [4.17, 1.17], [3.93, 1.255], [3.93, 1.1]], 1.09, 1.55, 0.022));
  for (const y of [1.205, 1.43]) for (const lampZ of [0.745, 0.905]) {
    right.trim.push(plate([[lampZ - 0.074, y - 0.094], [lampZ + 0.074, y - 0.094], [lampZ + 0.074, y + 0.094], [lampZ - 0.074, y + 0.094]], 4.294, 1, BLACK));
    right.lamp.push(roundedBox([4.294, y, lampZ], [0.028, 0.15, 0.122], 0.013, LENS));
  }
  right.lamp.push(roundedBox([4.235, 1.32, 1.09], [0.02, 0.3, 0.05], 0.009, AMBER).translate(-4.235, 0, -1.09).rotateY(0.98).translate(4.238, 0, 1.085));

  // The bumper: a red box standing forward, its corners cut, tread plate on top, the gold band and the plate across it.
  const bumper = (inset: number): [number, number][] => [[4.12, -1.27 + inset], [4.52, -1.27 + inset], [BUMPER - inset, -1.04], [BUMPER - inset, 1.04], [4.52, 1.27 - inset], [4.12, 1.27 - inset]];
  parts.paint.push(column(bumper(0), 0.55, 0.87, 0.03, RED));
  parts.trim.push(column(bumper(0.02), 0.85, 0.895, 0.012, ALU));
  parts.trim.push(plate([[-1.02, 0.645], [1.02, 0.645], [1.02, 0.775], [-1.02, 0.775]], BUMPER + 0.004, 1, GOLD), box([BUMPER + 0.008, 0.71, 0], [0.012, 0.155, 0.31], PLATE));
  right.chrome.push(lathe([[0.075, 0], [0.078, 0.02], [0.062, 0.026], [0.05, 0.005], [0, -0.005]], 14).rotateY(Math.PI / 2).translate(BUMPER, 0.71, 0.66));

  // Wipers, marker lamps along the roof's edge, mirrors on their arms.
  const ahead = (y: number, zed: number, out: number): readonly [number, number, number] => [face(y) - BOW * (zed / 0.92) ** 2 + out, y, zed];
  right.trim.push(tube([ahead(1.86, 0.86, 0.03), ahead(1.98, 0.6, 0.045), ahead(2.1, 0.38, 0.035)], 0.011, BLACK, 4, 5), tube([ahead(2.1, 0.1, 0.03), ahead(2.1, 0.66, 0.03)], 0.012, BLACK, 2, 4));
  right.lamp.push(...[0.22, 0.8].map((lampZ) => box([face(2.655) - 0.055 - (lampZ > 0.5 ? 0.035 : 0), 2.685, lampZ], [0.09, 0.035, 0.08], AMBER)));
  parts.lamp.push(box([face(2.655) - 0.045, 2.685, 0], [0.09, 0.035, 0.08], AMBER));
  right.chrome.push(roundedBox([4.05, 2.26, 1.27], [0.11, 0.56, 0.148], 0.045, undefined, 2));
  right.trim.push(box([3.993, 2.26, 1.27], [0.006, 0.48, 0.11], '#101418'));
  right.chrome.push(tube([[3.7, 2.63, 1.2], [3.9, 2.64, 1.27], [4.04, 2.6, 1.28], [4.05, 2.5, 1.28]], 0.014, undefined, 8, 5), tube([[4.05, 2.02, 1.28], [4.02, 1.86, 1.275], [3.8, 1.76, 1.21]], 0.014, undefined, 8, 5));

  // The light bar on the low roof; its clear middle.
  parts.trim.push(roundedBox([LIGHT_BAR.x, 2.785, 0], [0.33, 0.04, 1.9], 0.012, BLACK), ...SIDES.map((s) => box([LIGHT_BAR.x, 2.74, s * 0.6], [0.16, 0.08, 0.06], BLACK)));
  parts.lamp.push(roundedBox([LIGHT_BAR.x, LIGHT_BAR.y, 0], [0.28, 0.1, 0.36], 0.02, LENS));
}

/** The body behind the cab. */
function rear(parts: Lists, right: Lists): void {
  shell(parts, arched(BODY_BACK, BODY_FRONT, FOOT, REAR_ARCH, [[BODY_FRONT, BODY_TOP], [BODY_BACK, BODY_TOP]]), 2 * HALF, 0.02, FOOT, REAR_ARCH, RED);
  // Between cab and body.
  parts.trim.push(box([(CAB_BACK + BODY_FRONT) / 2, 1.6, 0], [0.2, 2.0, 2.2], DARK));
  const on = (out: number): number => HALF + out;

  // The band on the red, the lines at the foot, the gap behind the pump.
  right.trim.push(panel(rect(BODY_BACK + 0.02, BODY_FRONT - 0.02, BAND[0], BAND[1]), on(0.004), GOLD), panel(rect(-0.755, -0.725, FOOT, BODY_TOP - 0.02), on(0.007), GAP));
  right.trim.push(box([(BODY_BACK - 1.71 - ARCH_R) / 2 - 0.35, 0.56, on(0.008)], [1.4, 0.08, 0.03], ALU), box([-0.48, 0.56, on(0.008)], [2.4, 0.08, 0.03], ALU));

  // The pump panel: black, gauges over the inlets, a row of valve handles between.
  right.trim.push(panel(roundedRect(-0.66, 0.68, 0.68, 2.3, 0.03), on(0.008), '#1d1f22'));
  right.trim.push(panel(rect(-0.64, 0.66, 2.36, 2.8), on(0.006), ALU));
  const dial = (x: number, y: number, r: number): void => {
    right.chrome.push(lathe([[r * 1.18, 0], [r * 1.16, 0.018], [r, 0.02], [r, 0.008]], 14).translate(x, y, on(0.008)));
    right.trim.push(painted(new CircleGeometry(r, 14), DIAL).translate(x, y, on(0.018)), panel(rect(-0.006, 0.006, 0, r * 0.8), 0, BLACK).rotateZ(x * 2.5).translate(x, y, on(0.021)));
  };
  dial(-0.16, 2.06, 0.095);
  dial(0.16, 2.06, 0.095);
  for (let k = 0; k < 6; k++) dial(-0.5 + k * 0.2, 1.8, 0.045);
  for (let k = 0; k < 6; k++) {
    const x = -0.5 + k * 0.2;
    right.chrome.push(tube([[x, 1.52, on(0)], [x, 1.5, on(0.06)], [x, 1.42, on(0.07)]], 0.012, undefined, 4, 5));
    right.trim.push(roundedBox([x, 1.4, on(0.07)], [0.05, 0.07, 0.028], 0.012, ['#b3161b', '#1f4fa8', GOLD, '#2c6e3f', '#d9801f', '#c9cdd1'][k]!));
  }
  // The two big inlets with their caps, two smaller outlets over them.
  for (const [x, y, r] of [[-0.3, 0.96, 0.13], [0.32, 0.96, 0.13], [-0.36, 1.24, 0.06], [0, 1.24, 0.06], [0.36, 1.24, 0.06]] as const) {
    right.chrome.push(lathe([[r * 1.25, 0], [r * 1.25, 0.012], [r, 0.014], [r, 0.014], [r, 0.06], [r * 1.08, 0.062], [r * 1.08, 0.085], [r * 0.95, 0.092], [0, 0.094]], 16).translate(x, y, on(0.006)));
  }

  // Shutters of aluminium slats in their frames, the band across them, a lift bar along each foot.
  for (const [x0, x1, foot] of SHUTTERS) {
    right.trim.push(box([(x0 + x1) / 2, (foot + SHUTTER_TOP) / 2, on(0.004)], [x1 - x0 + 0.07, SHUTTER_TOP - foot + 0.07, 0.02], ALU));
    right.paint.push(panel(rect(x0, x1, foot, SHUTTER_TOP), on(0.018), SHUTTER));
    const low = Math.max(BAND[0], foot);
    right.trim.push(panel(rect(x0, x1, low, BAND[1]), on(0.022), GOLD));
    for (let y = foot + 0.075; y < SHUTTER_TOP - 0.03; y += 0.075) {
      right.trim.push(panel(rect(x0, x1, y, y + 0.01), on(0.026), y > BAND[0] - 0.01 && y < BAND[1] ? GOLD_SHADE : RIB));
    }
    right.chrome.push(roundedBox([(x0 + x1) / 2, foot + 0.04, on(0.04)], [x1 - x0 - 0.12, 0.035, 0.026], 0.011));
    for (const x of [x0 + 0.14, x1 - 0.14]) right.trim.push(box([x, foot + 0.04, on(0.03)], [0.05, 0.06, 0.03], BLACK));
  }
  // Tread plate round the arch, the polished trim, the fuel door.
  const around = new Shape();
  around.moveTo(REAR - ARCH_R - 0.09, 0.72);
  around.lineTo(REAR - ARCH_R, 0.72);
  around.absarc(REAR, ARCH_Y, ARCH_R, Math.PI - 0.17, 0.17, true);
  around.lineTo(REAR + ARCH_R + 0.09, 0.72);
  around.lineTo(REAR + ARCH_R + 0.09, 1.36);
  around.lineTo(REAR - ARCH_R - 0.09, 1.36);
  around.closePath();
  right.trim.push(panel(around, on(0.006), ALU), panel(roundedRect(REAR + 0.54, REAR + 0.74, 1.12, 1.3, 0.02), on(0.01), '#d2d5d7'));
  right.chrome.push(archTrim(REAR_ARCH, FOOT, HALF, 0.034));

  // A ledge under the red band, scene lamps at its ends, the thin line over it.
  right.trim.push(box([(BODY_BACK - 0.76) / 2, 2.325, on(0.008)], [-0.8 - BODY_BACK, 0.045, 0.03], ALU));
  for (const x of [-4.3, -0.98]) {
    right.chrome.push(roundedBox([x, 2.58, on(0.012)], [0.24, 0.14, 0.03], 0.012));
    right.lamp.push(box([x, 2.58, on(0.028)], [0.19, 0.1, 0.006], LENS));
  }
  right.trim.push(panel(rect(BODY_BACK + 0.03, -0.79, 2.83, 2.845), on(0.004), GOLD));

  // On the roof: tread plate, the hose bed's cover, handrails, the ladder in its rack on the right.
  parts.trim.push(box([0.02, BODY_TOP + 0.006, 0], [1.4, 0.02, 2.36], ALU), roundedBox([-2.65, BODY_TOP + 0.02, 0], [3.5, 0.12, 2.08], 0.03, '#26282b'));
  right.chrome.push(tube([[-4.4, BODY_TOP - 0.02, 1.2], [-4.4, BODY_TOP + 0.06, 1.2], [-4.34, BODY_TOP + 0.1, 1.2], [-4.2, BODY_TOP + 0.1, 1.2], [-1.0, BODY_TOP + 0.1, 1.2], [-0.86, BODY_TOP + 0.1, 1.2], [-0.8, BODY_TOP + 0.06, 1.2], [-0.8, BODY_TOP - 0.02, 1.2]], 0.016, undefined, 18, 6));
  for (const z of [0.6, 1.0]) parts.trim.push(box([-2.0, 3.03, z], [4.2, 0.07, 0.032], '#a6abae'));
  for (let k = 0; k < 13; k++) parts.trim.push(box([-3.92 + k * 0.32, 3.03, 0.8], [0.032, 0.032, 0.4], '#a6abae'));
  for (const x of [-3.4, -0.6]) parts.trim.push(box([x, 2.95, 0.8], [0.06, 0.12, 0.5], BLACK));

  // The back: tread plate beside a shutter, the hose bed's flap over it, lamp stacks, handrails, the step.
  const back = (zs: readonly [number, number], ys: readonly [number, number], out: number, hex: string): BufferGeometry =>
    plate([[zs[0], ys[0]], [zs[1], ys[0]], [zs[1], ys[1]], [zs[0], ys[1]]], BODY_BACK - out, -1, hex);
  parts.trim.push(back([-1.2, 1.2], [0.56, 2.34], 0.004, ALU), back([-0.78, 0.78], [2.36, 2.84], 0.006, '#202225'));
  parts.trim.push(box([BODY_BACK - 0.008, 1.58, 0], [0.024, 1.42, 1.56], '#9ea2a6'));
  parts.paint.push(back([-0.74, 0.74], [0.91, 2.25], 0.024, SHUTTER));
  parts.trim.push(back([-0.74, 0.74], BAND, 0.028, GOLD));
  for (let y = 0.985; y < 2.22; y += 0.075) parts.trim.push(back([-0.74, 0.74], [y, y + 0.01], 0.032, y > BAND[0] - 0.01 && y < BAND[1] ? GOLD_SHADE : RIB));
  parts.chrome.push(roundedBox([BODY_BACK - 0.045, 0.95, 0], [0.026, 0.035, 1.3], 0.011));
  right.chrome.push(roundedBox([BODY_BACK - 0.012, 1.3, 1.02], [0.03, 0.56, 0.24], 0.012), tube([[BODY_BACK, 1.75, 0.85], [BODY_BACK - 0.07, 1.78, 0.85], [BODY_BACK - 0.07, 2.27, 0.85], [BODY_BACK, 2.3, 0.85]], 0.016, undefined, 12, 6));
  for (const [y, hex] of [[1.47, TAIL], [1.3, AMBER], [1.13, LENS]] as const) right.lamp.push(roundedBox([BODY_BACK - 0.03, y, 1.02], [0.02, 0.145, 0.19], 0.009, hex));
  parts.trim.push(box([BODY_BACK - 0.01, 0.72, 0.5], [0.012, 0.155, 0.31], PLATE));
  parts.trim.push(column([[BODY_BACK + 0.05, -1.2], [BODY_BACK - 0.12, -1.2], [STEP_BACK, -1.08], [STEP_BACK, 1.08], [BODY_BACK - 0.12, 1.2], [BODY_BACK + 0.05, 1.2]].reverse() as [number, number][], 0.45, 0.53, 0.012, ALU));
  for (let k = 0; k < 8; k++) parts.trim.push(plate([[-1.04 + k * 0.26, 0.468], [-0.78 + k * 0.26, 0.468], [-0.78 + k * 0.26, 0.512], [-1.04 + k * 0.26, 0.512]], STEP_BACK - 0.003, -1, k % 2 === 0 ? TAIL : '#eeeeea'));
}

function nearBody(): { parts: VehicleParts; lettering: Lettering[] } {
  const parts = lists(), right = lists();
  cab(parts, right);
  rear(parts, right);
  // Underneath: the wheel wells' inner walls, the frame, axles, tanks.
  for (const axle of [FRONT, REAR]) parts.trim.push(box([axle, (FOOT + ARCH_Y + ARCH_R) / 2, 0], [2 * ARCH_R - 0.01, ARCH_Y + ARCH_R - FOOT, 1.04], DARK));
  right.trim.push(box([-0.2, 0.46, 0.42], [8.5, 0.2, 0.09], DARK));
  for (const axle of [FRONT, REAR]) parts.trim.push(painted(new CylinderGeometry(0.07, 0.07, 1.7, 10).rotateX(Math.PI / 2), DARK).translate(axle, axle === FRONT ? 0.46 : WHEEL_R, 0));
  parts.trim.push(lathe([[0, -0.2], [0.14, -0.16], [0.2, 0], [0.14, 0.16], [0, 0.2]], 12, DARK).translate(REAR, WHEEL_R, 0), box([-0.2, 0.42, 0], [1.7, 0.24, 0.7], DARK));
  // Mud flaps.
  right.trim.push(box([REAR - 0.78, 0.36, 0.89], [0.02, 0.42, 0.6], BLACK), box([FRONT - 0.775, 0.37, 1.02], [0.02, 0.36, 0.36], BLACK));

  const lettering = SIDES.map((s): Lettering => ({ geometry: wordPatch(WORD.x0, WORD.x1, WORD.y0, WORD.y1, s, HALF + 0.005), word: 'FIRE', ink: GOLD, ground: RED }));
  return { parts: surfacesOf(parts, right, 'fire truck'), lettering };
}

// ---- The far body -----------------------------------------------------------------------------

function farBody(): BufferGeometry {
  const pick = [0, TURN, 4, 5, MIDDLE];
  const nose = new LoftSurface([NOSE[0]!, NOSE[3]!, NOSE[5]!, NOSE[8]!].map((s) => ({ x: s.x, points: pick.map((p) => s.points[p]!) })), { along: 1, across: 1, extraX: [-2.62, -1.93] });
  const parts: BufferGeometry[] = [
    upright(nose.geometry((x, t) => (x > -2.62 && x < -1.93 && t > 1 ? '#0b0f13' : RED))),
    prism(outlineOf([[CAB_BACK, FOOT], [3.28, FOOT], [3.28, 2.62], [3.0, CREW_ROOF], [CAB_BACK, CREW_ROOF]]), 2 * CAB_HALF, 0, RED),
    prism(outlineOf([[BODY_BACK, FOOT], [BODY_FRONT, FOOT], [BODY_FRONT, BODY_TOP], [BODY_BACK, BODY_TOP]]), 2 * HALF, 0, RED),
    // Bumper, grille, hose bed, ladder, light bar, the back.
    box([4.47, 0.71, 0], [0.72, 0.34, 2.5], RED), box([4.47, 0.885, 0], [0.7, 0.02, 2.46], '#a9adb1'),
    plate([[-0.54, 0.93], [0.54, 0.93], [0.6, 1.8], [-0.6, 1.8]], 4.27, 1, '#a9adb1'), plate([[-0.48, 1.0], [0.48, 1.0], [0.52, 1.6], [-0.52, 1.6]], 4.275, 1, '#2b2e31'),
    box([-2.65, 2.92, 0], [3.5, 0.08, 2.1], '#26282b'), box([-2.0, 3.03, 0.8], [4.2, 0.07, 0.43], '#83878a'),
    box([LIGHT_BAR.x, 2.785, 0], [0.33, 0.15, 1.9], BLACK), box([LIGHT_BAR.x, LIGHT_BAR.y, 0], [0.28, 0.1, 0.37], LENS),
    plate([[-1.2, 0.56], [1.2, 0.56], [1.2, 2.34], [-1.2, 2.34]], BODY_BACK - 0.01, -1, SHUTTER), plate([[-0.78, 2.36], [0.78, 2.36], [0.78, 2.84], [-0.78, 2.84]], BODY_BACK - 0.01, -1, '#202225'),
    plate([[-0.74, BAND[0]], [0.74, BAND[0]], [0.74, BAND[1]], [-0.74, BAND[1]]], BODY_BACK - 0.02, -1, GOLD),
    box([BODY_BACK - 0.15, 0.49, 0], [0.3, 0.08, 2.3], '#83878a'),
  ];
  const right: BufferGeometry[] = [
    panel(outlineOf([[2.79, 1.93], [3.71, 1.93], [3.53, 2.55], [2.79, 2.55]]), CAB_HALF + 0.01, '#0b0f13'),
    panel(rect(1.06, 2.34, 1.93, 2.55), CAB_HALF + 0.01, '#0b0f13'),
    panel(rect(CAB_BACK, 3.75, BAND[0], BAND[1]), CAB_HALF + 0.01, GOLD),
    panel(rect(-0.66, 0.68, 0.68, 2.3), HALF + 0.01, '#1d1f22'), panel(rect(-0.64, 0.66, 2.36, 2.8), HALF + 0.01, ALU),
    ...SHUTTERS.map(([x0, x1, foot]) => panel(rect(x0, x1, foot, SHUTTER_TOP), HALF + 0.012, SHUTTER)),
    panel(rect(BODY_BACK + 0.02, -0.76, BAND[0], BAND[1]), HALF + 0.02, GOLD),
    box([4.11, 1.32, 0.95], [0.38, 0.46, 0.56], '#a9adb1'), plate([[0.7, 1.15], [0.96, 1.15], [0.96, 1.49], [0.7, 1.49]], 4.305, 1, LENS),
    box([4.05, 2.26, 1.27], [0.11, 0.56, 0.148], '#a9adb1'),
    plate([[0.92, 1.05], [1.12, 1.05], [1.12, 1.54], [0.92, 1.54]], BODY_BACK - 0.02, -1, TAIL),
  ];
  const disc = (r: number, segments: number, x: number, z: number, hex: string) => painted(new CircleGeometry(r, segments), hex).translate(x, WHEEL_R, z);
  for (const [axle, outer, wide] of [[FRONT, 1.205, 0.33], [REAR, 1.19, 0.61]] as const) {
    // The arch: a bright rim round a dark half disc behind the wheel.
    const half = axle === FRONT ? CAB_HALF : HALF;
    right.push(painted(new CircleGeometry(ARCH_R + 0.045, 10, 0, Math.PI), '#a9adb1').translate(axle, ARCH_Y, half + 0.024), painted(new CircleGeometry(ARCH_R - 0.01, 10, 0, Math.PI), DARK).translate(axle, ARCH_Y, half + 0.032));
    right.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, wide, 12).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, outer - wide / 2 + 0.07), disc(0.29, 10, axle, outer + 0.078, '#a9adb1'), disc(0.1, 6, axle, outer + 0.085, '#5d6165'));
  }
  for (const s of SIDES) parts.push(...strokeWord('FIRE', WORD.x0 + 0.1, WORD.x1 - 0.1, WORD.y0 + 0.03, WORD.y1 - 0.03, s, HALF + 0.015, GOLD));
  return merged([...parts, ...right, ...right.map(mirrored)], 'far fire truck');
}

export default function fireTruck(): VehicleModel {
  const { parts, lettering } = nearBody();
  const axles: Axle[] = [
    ...SIDES.map((s) => ({ x: FRONT, z: s * 1.04, radius: WHEEL_R, steers: true })),
    ...SIDES.map((s): Axle => ({ x: REAR, z: s * 0.885, radius: WHEEL_R, steers: false, dual: true })),
  ];
  return { kind: 'fire-truck', near: parts, wheel: frontWheel(), dual: dualWheel(), axles, far: farBody(), lettering, lenses: lenses(), lightBar: LIGHT_BAR };
}
