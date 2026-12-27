/**
 * Film crew's cube truck: a cab-over light truck (Hino 195, Isuzu NPR) with a 17 ft box, the grip and electric truck of every
 * film shoot. 7.0 m from bumper to rear step, 2.44 m across the box, 3.3 m to its roof, a 3.8 m wheelbase with duals at the
 * back. White all over; no lettering, no company, no maker's mark.
 *
 * What makes it read as one: a flat-faced cab, narrower than the box and only two thirds as high, a big raked windscreen
 * wrapping round its corners, the front wheel under the back half of the door, black mirrors on long arms; the plain white
 * box with bright round front corners, aluminium rails, thin upright seams and red-and-white tape along its foot; daylight
 * and black frame under it, a round fuel tank; at the back a white roll-up door in an aluminium frame.
 *
 * Seen (photographs, 2026-12-16): a Hino 195 with a 20 ft box straight from the left and from the right (jardineauctioneers:
 * wheels, box, door in the side, tank, tape, rear frame; every x measured on it, the length as the scale), another from the
 * rear three-quarter (repo.com: rear frame, handles, latch, step), an Isuzu NPR from the front three-quarter and from the side
 * (cab, windscreen, side glass, mirrors, lamps, front corners of the box); Morgan boxes straight from behind (door, lamps,
 * latch). Guessed: the lift gate's folded platform, the rack and the ladder on the roof, the underside.
 */
import { CircleGeometry, CylinderGeometry, Shape, type BufferGeometry } from 'three';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, VehicleModel, VehicleParts } from '../model.ts';
import { box, lathe, merged, mirrored, outlineOf, painted, panel, plate, roundedBox, roundedRect, tube } from '../shapes.ts';
import { archTrim, column, lists, rect, RUBBER, shell, steelDual, steelWheel, surfacesOf, type Arch, type Lists } from '../truck-parts.ts';

const WHITE = '#f1f2f0';
const BOX = '#ecece8';
const SEAM = '#b9bbb9';
const ALU = '#8d9296';
const ALU_SHADE = '#5f6468';
const BLACK = '#16181a';
const DARK = '#0c0d0e';
const GAP = '#0b0c0d';
const STEEL = '#6d7276';
const PLATE = '#cfd1ce';
const LENS = '#d9dee2';
const REFLECTOR = '#9aa4ab';
const HOUSING = '#23282c';
const AMBER = '#d9801f';
const TAIL = '#a3161b';
const TAPE_RED = '#b01c22';
const TAPE_WHITE = '#dfe0dc';

const FRONT = 2.5;
const REAR = -1.3;
const WHEEL_R = 0.4;
const RIM = { hex: '#d4d5d1', holes: 5 } as const;

/** The cab: back (x), foot, belt and half width; its wheel arch runs out at the cab's back. */
const CAB_BACK = 2.0;
const FOOT = 0.5;
const BELT = 1.25;
const CAB_HALF = 1.0;
const CAB_ARCH: Arch = { x: FRONT, y: 0.55, r: 0.5 };

/** The box: back and front (x), foot and roof (y), half width, how round its front corners are. */
const BACK = -3.44;
const BOX_FRONT = 1.84;
const FLOOR = 0.88;
const ROOF = 3.3;
const HALF = 1.22;
const CORNER = 0.14;
/** The middle of its straight side (x). */
const MID = (BACK + BOX_FRONT - CORNER) / 2;

type Side = -1 | 1;
const SIDES: readonly Side[] = [-1, 1];

// ---- The cab's surfaces -----------------------------------------------------------------------

/** How far round the cab's front corners turn, and how far its face bows out. */
const TURN_R = 0.2;
const BOW = 0.05;

/**
 * The cab in plan at height `y`, lofted along the height as the fire truck's nose: a section's "x" is −y and its "y" is how
 * far forward it reaches. `w` is the half width, `x` the middle of the face, `b` the back.
 */
const corner = (w: number, x: number): [number, number][] => {
  const cz = w - TURN_R, cx = x - BOW - TURN_R;
  const arc = (degrees: number): [number, number] => [cz + TURN_R * Math.cos((degrees * Math.PI) / 180), cx + TURN_R * Math.sin((degrees * Math.PI) / 180)];
  return [[w, cx - 0.08], [w, cx], arc(30), arc(60), [cz, x - BOW], [cz / 2, x - BOW / 4], [0, x]];
};
const upperSection = (y: number, w: number, x: number, b = CAB_BACK): Section =>
  ({ x: -y, points: [[0, b], [w - 0.08, b], [w - 0.023, b + 0.023], [w, b + 0.08], ...corner(w, x)] });
/** Below the belt only what lies ahead of the arch. */
const lowerSection = (y: number, x: number): Section => ({ x: -y, points: [[CAB_HALF, CAB_ARCH.x + CAB_ARCH.r], ...corner(CAB_HALF, x)] });

/** Point indices above the belt: where the front corner starts, the middle of the face. Below it: the same. */
const TURN = 5;
const MIDDLE = 10;
const LOW_TURN = 2;
const LOW_MIDDLE = 7;
const UPPER: readonly Section[] = [
  upperSection(2.26, 0.78, 2.78, 2.14), upperSection(2.245, 0.855, 2.9, 2.06), upperSection(2.21, 0.91, 3.0, 2.015), upperSection(2.15, 0.94, 3.065),
  upperSection(2.05, 0.952, 3.115), upperSection(1.7, 0.975, 3.26), upperSection(1.4, 0.995, 3.385), upperSection(1.32, CAB_HALF, 3.412), upperSection(BELT, CAB_HALF, 3.42),
];
const LOWER: readonly Section[] = [lowerSection(BELT, 3.42), lowerSection(1.0, 3.425), lowerSection(FOOT, 3.425)];

/** Stands a piece of the cab up: what was lofted along x runs down, what was y runs forward. */
const upright = (g: BufferGeometry, hex?: string): BufferGeometry => painted(g, hex).rotateZ(-Math.PI / 2);

/** t where the cab's side, at height `y`, has come `x` forward. */
function forwardOn(s: LoftSurface, y: number, x: number): number {
  let lo = 3, hi = MIDDLE;
  for (let k = 0; k < 24; k++) {
    const t = (lo + hi) / 2;
    if (s.point(-y, t, 1).y < x) lo = t;
    else hi = t;
  }
  return (lo + hi) / 2;
}

/** The door's glass, its edges moved out by `grow`: straight up at the back, along the pillar in front, its foot stepping down toward the front. */
function sideGlass(s: LoftSurface, grow: number, lift: number, hex?: string): BufferGeometry {
  const top = 2.06 + grow, back = 2.27 - grow;
  const foot = (x: number): number => 1.5 - grow - 0.21 * Math.min(Math.max((x - 2.55) / 0.5, 0), 1);
  const pillar = (y: number): number => s.point(-y, TURN, 1).y - 0.02 + grow;
  const rows = [0, 0.3, 0.65, 1].map((v) => [0, 0.2, 0.35, 0.5, 0.75, 1].map((u): [number, number] => {
    const along = back + (pillar(1.4) - back) * u, y = foot(along) + (top - foot(along)) * v;
    return [-y, forwardOn(s, y, back + (pillar(y) - back) * u)];
  }));
  return upright(s.sheet(rows, 1, lift, () => BLACK), hex);
}

// ---- Outlines ---------------------------------------------------------------------------------

/** The cab's side below the belt: the arch runs out at its back, which stops where the round corner above it starts. */
function lowSide(): Shape {
  const s = new Shape(), from = Math.PI - 0.6, behind = CAB_BACK + 0.07;
  s.moveTo(behind, 0.86);
  s.lineTo(CAB_ARCH.x + CAB_ARCH.r * Math.cos(from), CAB_ARCH.y + CAB_ARCH.r * Math.sin(from));
  s.absarc(CAB_ARCH.x, CAB_ARCH.y, CAB_ARCH.r, from, 0, true);
  for (const [x, y] of [[3.0, FOOT], [3.08, FOOT], [3.08, BELT], [behind, BELT]] as const) s.lineTo(x, y);
  s.closePath();
  return s;
}

/** The round front corner of the box on the right, `out` m outside it, from the side to the front. */
const boxCorner = (out: number, steps: number): [number, number][] => Array.from({ length: steps + 1 }, (_, k) => {
  const a = (Math.PI / 2) * (1 - k / steps), r = CORNER + out;
  return [BOX_FRONT - CORNER + r * Math.cos(a), HALF - CORNER + r * Math.sin(a)];
});
/** The box in plan, square behind and round in front. */
const boxPlan = (steps: number): [number, number][] => {
  const right = boxCorner(0, steps);
  return [[BACK, HALF], ...right, ...[...right].reverse().map(([x, z]): [number, number] => [x, -z]), [BACK, -HALF]].reverse() as [number, number][];
};

const back = (zs: readonly [number, number], ys: readonly [number, number], out: number, hex: string): BufferGeometry =>
  plate([[zs[0], ys[0]], [zs[1], ys[0]], [zs[1], ys[1]], [zs[0], ys[1]]], BACK - out, -1, hex);
/** A round lamp on the box's side. */
const button = (x: number, y: number, hex: string): BufferGeometry => lathe([[0.034, 0], [0.032, 0.014], [0.02, 0.02], [0, 0.021]], 10, hex).translate(x, y, HALF + 0.01);

// ---- The near body ----------------------------------------------------------------------------

function cab(parts: Lists, right: Lists): void {
  const upper = new LoftSurface(UPPER, { along: 8, across: 2, creases: [1, 3, 4], extraX: UPPER.map((s) => s.x) });
  const lower = new LoftSurface(LOWER, { along: 3, across: 2, creases: [1] });
  parts.paint.push(upright(upper.geometry(() => WHITE), WHITE), lower.geometry((x) => (x > -FOOT - 1e-6 ? DARK : WHITE)).rotateZ(-Math.PI / 2));
  shell(parts, lowSide(), 2 * CAB_HALF, 0.012, FOOT, CAB_ARCH, WHITE);
  const onFace = (y0: number, y1: number, t0: number, t1: number, lift: number, hex?: string): BufferGeometry => upright(lower.patch(-y1, -y0, t0, t1, 1, lift), hex);

  // Glass in black rubber: the windscreen wrapping round the corners, the door's window; two wipers.
  right.trim.push(upright(upper.patch(-2.085, -1.315, TURN + 0.75, MIDDLE, 1, 0.005), BLACK), sideGlass(upper, 0.03, 0.005, BLACK));
  right.glass.push(upright(upper.patch(-2.05, -1.37, TURN + 1, MIDDLE, 1, 0.011)), sideGlass(upper, 0, 0.011));
  right.trim.push(upright(upper.sheet([2.08, 1.5].map((y) => [2.335, 2.36].map((x): [number, number] => [-y, forwardOn(upper, y, x)])), 1, 0.013, () => BLACK), BLACK));
  for (const z of [0.12, -0.6]) parts.trim.push(tube([[3.425, 1.335, z], [3.42, 1.39, z + 0.24], [3.4, 1.43, z + 0.5]], 0.015, BLACK, 5, 5));

  // Gaps: the door down to the arch and the sill, the panel under the windscreen.
  const z = CAB_HALF + 0.004;
  const line = (x0: number, x1: number, y0: number, y1: number): void => { right.trim.push(panel(rect(x0, x1, y0, y1), z, GAP)); };
  right.trim.push(upper.strip([[-2.12, forwardOn(upper, 2.12, 2.17)], [-BELT, forwardOn(upper, BELT, 2.17)]], 1, 0.009, 0.004, GAP).rotateZ(-Math.PI / 2));
  line(2.166, 2.174, 0.93, BELT);
  line(3.126, 3.134, 0.56, BELT);
  line(3.0, 3.13, 0.556, 0.564);
  right.trim.push(lower.strip([[-1.06, 2.2], [-1.06, LOW_MIDDLE]], 1, 0.01, 0.004, GAP).rotateZ(-Math.PI / 2));

  // The front: lamps running round the corners, a black grille with chrome bars between them, black down to the bumper.
  right.trim.push(onFace(0.6, 1.035, LOW_TURN + 3.75, LOW_MIDDLE, 0.004, BLACK), onFace(0.6, 0.71, LOW_TURN - 0.2, LOW_TURN + 3.75, 0.004, BLACK));
  right.lamp.push(onFace(0.7, 1.035, LOW_TURN + 0.1, LOW_TURN + 3.75, 0.005, HOUSING));
  right.lamp.push(onFace(0.86, 1.01, LOW_TURN + 1, LOW_TURN + 3.6, 0.013, REFLECTOR), onFace(0.725, 0.835, LOW_TURN + 2.1, LOW_TURN + 3.6, 0.013, REFLECTOR), onFace(0.725, 0.835, LOW_TURN + 0.3, LOW_TURN + 2, 0.013, AMBER));
  for (const [y, w, r] of [[0.935, 0.79, 0.055], [0.935, 0.645, 0.055], [0.78, 0.66, 0.042]] as const) {
    right.lamp.push(lathe([[r, 0], [r * 0.85, 0.012], [0, 0.018]], 14, LENS).rotateY(Math.PI / 2).translate(lower.point(-y, LOW_TURN + 3 + (0.8 - w) / 0.4, 1).y + 0.012, y, w));
  }
  for (const [y0, y1] of [[0.985, 1.015], [0.875, 0.895], [0.775, 0.795]] as const) right.chrome.push(onFace(y0, y1, LOW_TURN + 3.85, LOW_MIDDLE, 0.014));
  for (const y of [0.83, 0.935]) right.trim.push(onFace(y, y + 0.012, LOW_TURN + 3.85, LOW_MIDDLE, 0.008, HOUSING));

  // The bumper, painted, its ends curving back; a fog lamp in either end, the plate, a black valance.
  const curve = (grow: number): [number, number][] => {
    const half: [number, number][] = [[3.505 + grow, 0], [3.5 + grow, 0.5], [3.475 + grow, 0.8], [3.4 + grow, 0.965 + grow], [3.28, 1.02 + grow], [3.1, 1.02 + grow]];
    return [...half, ...[...half].reverse().slice(0, -1).map(([x, w]): [number, number] => [x, -w])].reverse();
  };
  parts.paint.push(column(curve(0), 0.4, 0.64, 0.025, WHITE));
  parts.trim.push(column(curve(-0.05), 0.31, 0.42, 0.015, BLACK), box([3.51, 0.51, 0], [0.012, 0.155, 0.31], PLATE));
  right.trim.push(box([3.478, 0.51, 0.68], [0.05, 0.1, 0.2], BLACK));
  right.lamp.push(box([3.49, 0.51, 0.68], [0.04, 0.06, 0.14], LENS));

  // Door handle in its recess, a marker lamp on the door, the step, lamps along the roof.
  right.trim.push(panel(roundedRect(2.21, 2.29, 1.06, 1.24, 0.02), z + 0.002, BLACK), roundedBox([2.25, 1.15, z + 0.012], [0.03, 0.15, 0.02], 0.008, HOUSING));
  right.trim.push(panel(roundedRect(2.99, 3.1, 0.69, 0.77, 0.015), z + 0.001, BLACK));
  right.lamp.push(box([3.045, 0.73, z + 0.004], [0.08, 0.05, 0.01], AMBER));
  right.trim.push(box([3.08, 0.44, 0.93], [0.28, 0.1, 0.16], BLACK));
  for (const w of [-0.72, -0.17, 0, 0.17, 0.72]) parts.lamp.push(roundedBox([2.84, w === 0.72 || w === -0.72 ? 2.25 : 2.265, w], [0.08, 0.045, 0.06], 0.018, AMBER));

  // Mirrors: a black arm from the roof out, down and back to the door, a tall mirror on it, a round one at its foot.
  right.trim.push(tube([[2.9, 2.07, 0.93], [3.06, 2.1, 1.1], [3.11, 2.02, 1.17], [3.12, 1.8, 1.18], [3.12, 1.35, 1.18], [3.11, 1.22, 1.14], [3.08, 1.2, 0.985]], 0.015, BLACK, 18, 5));
  right.trim.push(roundedBox([3.07, 1.71, 1.165], [0.1, 0.44, 0.2], 0.04, BLACK));
  right.chrome.push(box([3.018, 1.71, 1.165], [0.006, 0.37, 0.15]));
  right.trim.push(lathe([[0, -0.035], [0.07, -0.025], [0.085, 0.01], [0.085, 0.01], [0.075, 0.016], [0, 0.016]], 12, BLACK).rotateY(-Math.PI / 2).translate(3.08, 1.3, 1.18));

  // The arch in black, the wheel well, the flap behind the wheel, the air intake up the cab's back.
  right.trim.push(archTrim(CAB_ARCH, FOOT, CAB_HALF, 0.035, BLACK));
  parts.trim.push(box([FRONT, 0.8, 0], [2 * CAB_ARCH.r - 0.02, 0.56, 1.3], DARK));
  right.trim.push(box([CAB_BACK - 0.02, 0.58, 0.82], [0.02, 0.5, 0.36], BLACK));
  parts.trim.push(roundedBox([1.925, 1.5, 0.82], [0.1, 1.15, 0.24], 0.03, BLACK), box([1.93, 0.95, 0.1], [0.12, 0.5, 1.2], DARK));
}

function cargo(parts: Lists, right: Lists): void {
  parts.paint.push(column(boxPlan(5), FLOOR, ROOF, 0.012, BOX));
  const on = HALF + 0.004, length = BOX_FRONT - BACK;

  // Aluminium: the round corner posts and the band over the front, rails along roof and foot, the back posts.
  const post = [...boxCorner(0.006, 5), ...[...boxCorner(-0.01, 5)].reverse()].reverse() as [number, number][];
  right.trim.push(column(post, FLOOR, ROOF - 0.02, 0, ALU));
  parts.trim.push(box([BOX_FRONT + 0.002, ROOF - 0.08, 0], [0.02, 0.18, 2 * (HALF - CORNER)], ALU), box([BOX_FRONT + 0.002, FLOOR + 0.07, 0], [0.02, 0.15, 2 * (HALF - CORNER)], ALU));
  const straight = length - CORNER;
  right.trim.push(box([MID, ROOF - 0.035, HALF], [straight - 0.01, 0.09, 0.03], ALU), box([MID, FLOOR + 0.07, HALF], [straight - 0.01, 0.15, 0.024], ALU));
  right.trim.push(box([MID, FLOOR + 0.042, HALF + 0.013], [straight, 0.008, 0.006], ALU_SHADE), panel(rect(BACK, BACK + 0.09, FLOOR + 0.145, ROOF - 0.08), on, ALU));
  // Upright seams, and the tape on the foot rail.
  for (let k = 1; k <= 11; k++) {
    const x = BACK + 0.09 + (k * (straight - 0.09)) / 12;
    right.trim.push(panel(rect(x - 0.004, x + 0.004, FLOOR + 0.145, ROOF - 0.08), on - 0.002, SEAM));
  }
  right.trim.push(panel(rect(BACK + 0.16, BOX_FRONT - 0.3, FLOOR + 0.085, FLOOR + 0.135), HALF + 0.015, TAPE_WHITE));
  for (let k = 0; k < 17; k++) right.trim.push(panel(rect(BACK + 0.16 + k * 0.29, BACK + 0.305 + k * 0.29, FLOOR + 0.085, FLOOR + 0.135), HALF + 0.018, TAPE_RED));
  right.lamp.push(button(BACK + 0.12, FLOOR + 0.2, TAIL), button(BOX_FRONT - 0.2, FLOOR + 0.2, AMBER), box([MID, FLOOR + 0.04, HALF + 0.016], [0.09, 0.035, 0.016], AMBER));
  right.lamp.push(box([BACK + 0.12, ROOF - 0.035, HALF + 0.018], [0.09, 0.035, 0.012], TAIL), box([BOX_FRONT - 0.22, ROOF - 0.035, HALF + 0.018], [0.09, 0.035, 0.012], AMBER));
  for (const w of [-0.95, 0.95]) parts.lamp.push(box([BOX_FRONT + 0.015, ROOF - 0.08, w], [0.016, 0.04, 0.1], AMBER));

  // The door in the right side: an aluminium frame, a black seal, the leaf; a lock bar, two strap hinges, a folding step.
  const door = { x0: 0.15, x1: 1.03, y0: 1.02, y1: 2.76 }, { x0, x1, y0, y1 } = door;
  parts.trim.push(panel(rect(x0 - 0.1, x1 + 0.1, y0 - 0.02, y1 + 0.1), HALF + 0.019, ALU), panel(rect(x0 - 0.03, x1 + 0.03, y0 - 0.01, y1 + 0.03), HALF + 0.022, BLACK), panel(rect(x0, x1, y0 + 0.02, y1), HALF + 0.026, BOX));
  parts.chrome.push(tube([[x0 + 0.08, y0 + 0.02, HALF + 0.045], [x0 + 0.08, y1 + 0.02, HALF + 0.045]], 0.012, undefined, 1, 6), box([x0 + 0.2, 1.42, HALF + 0.045], [0.26, 0.035, 0.02]), box([x0 + 0.22, 1.42, HALF + 0.034], [0.06, 0.1, 0.016]));
  for (const y of [y0 + 0.04, 1.42, y1 - 0.2, y1 - 0.02]) parts.chrome.push(box([x0 + 0.08, y, HALF + 0.036], [0.07, 0.05, 0.022]));
  for (const y of [y0 + 0.2, y1 - 0.2]) parts.chrome.push(box([x1 - 0.06, y, HALF + 0.032], [0.3, 0.045, 0.014]));
  parts.trim.push(box([0.59, 0.5, 1.06], [0.62, 0.035, 0.24], STEEL), box([0.59, 0.7, 1.0], [0.62, 0.03, 0.2], STEEL));
  for (const x of [0.3, 0.88]) parts.trim.push(box([x, 0.69, 0.97], [0.03, 0.4, 0.03], STEEL));

  // On the roof a rack of aluminium bars, a ladder lying on it.
  const bar = (centre: readonly [number, number, number], size: readonly [number, number, number]): void => { parts.trim.push(box(centre, size, ALU)); };
  const racks = [BACK + 0.4, MID, BOX_FRONT - 0.45];
  for (const w of [-0.95, 0.95]) {
    bar([MID, ROOF + 0.1, w], [straight - 0.5, 0.04, 0.04]);
    for (const x of racks) bar([x, ROOF + 0.04, w], [0.04, 0.1, 0.04]);
  }
  for (const x of racks) bar([x, ROOF + 0.1, 0], [0.04, 0.035, 1.9]);
  for (const w of [0.38, 0.76]) bar([MID - 0.1, ROOF + 0.145, w], [3.7, 0.07, 0.03]);
  for (let k = 0; k < 12; k++) parts.trim.push(tube([[MID - 1.83 + k * 0.315, ROOF + 0.145, 0.39], [MID - 1.83 + k * 0.315, ROOF + 0.145, 0.75]], 0.014, ALU, 1, 5));
}

function rear(parts: Lists, right: Lists): void {
  // The frame round the roll-up door: header, posts, sill; a line where one panel of the door meets the next.
  const inside = HALF - 0.13, head = ROOF - 0.27, sill = FLOOR + 0.14;
  parts.trim.push(box([BACK - 0.012, (head + ROOF) / 2, 0], [0.04, ROOF - head, 2 * HALF + 0.01], ALU), box([BACK - 0.02, FLOOR + 0.06, 0], [0.056, 0.16, 2 * HALF + 0.01], ALU));
  right.trim.push(box([BACK - 0.012, (head + sill) / 2, (inside + HALF) / 2 + 0.002], [0.04, head - sill, HALF - inside], ALU));
  parts.trim.push(back([-inside, inside], [head - 0.03, head], 0.004, BLACK), back([-inside, inside], [sill, sill + 0.03], 0.004, BLACK));
  for (let k = 1; k < 5; k++) {
    const y = sill + (k * (head - sill)) / 5;
    parts.trim.push(back([-inside, inside], [y - 0.011, y + 0.011], 0.009, '#8e9295'));
  }
  // Latch, pull strap, grab handles on the posts.
  parts.trim.push(box([BACK - 0.02, sill + 0.13, 0.12], [0.04, 0.16, 0.07], BLACK), box([BACK - 0.02, sill + 0.11, -0.08], [0.03, 0.05, 0.3], STEEL), box([BACK - 0.012, sill + 0.3, -0.3], [0.014, 0.4, 0.035], BLACK));
  right.chrome.push(tube([[BACK - 0.03, 1.35, HALF - 0.065], [BACK - 0.065, 1.37, HALF - 0.065], [BACK - 0.075, 1.42, HALF - 0.065], [BACK - 0.075, 1.88, HALF - 0.065], [BACK - 0.065, 1.93, HALF - 0.065], [BACK - 0.03, 1.95, HALF - 0.065]], 0.012, undefined, 15, 5));
  // Lamps: three and one at either end over the door, tape along the sill, the tail lamps in a panel under it.
  for (const w of [-0.95, -0.16, 0, 0.16, 0.95]) parts.lamp.push(box([BACK - 0.036, ROOF - 0.1, w], [0.014, 0.04, 0.1], TAIL));
  parts.trim.push(back([-1.16, 1.16], [FLOOR + 0.045, FLOOR + 0.095], 0.05, TAPE_WHITE));
  for (let k = 0; k < 8; k++) parts.trim.push(back([-1.16 + k * 0.29, -1.015 + k * 0.29], [FLOOR + 0.045, FLOOR + 0.095], 0.052, TAPE_RED));
  right.trim.push(box([BACK + 0.02, 0.765, 0.88], [0.05, 0.15, 0.6], BLACK));
  for (const [w, wide, hex] of [[1.06, 0.18, TAIL], [0.865, 0.17, TAIL], [0.69, 0.12, LENS]] as const) right.lamp.push(box([BACK - 0.01, 0.765, w], [0.02, 0.09, wide], hex));
  parts.trim.push(box([BACK - 0.005, 0.75, -0.36], [0.012, 0.155, 0.31], PLATE));
  // The lift gate folded under the floor, on its arms; the bar under the back.
  parts.trim.push(box([BACK + 0.42, 0.6, 0], [0.72, 0.06, 1.5], STEEL), box([BACK + 0.4, 0.535, 0], [0.66, 0.05, 1.5], ALU_SHADE), box([BACK + 0.055, 0.57, 0], [0.03, 0.13, 1.52], ALU));
  for (let k = 0; k < 9; k++) parts.trim.push(box([BACK + 0.036, 0.57, -0.68 + k * 0.17], [0.01, 0.12, 0.02], ALU_SHADE));
  right.trim.push(box([BACK + 0.75, 0.6, 0.62], [0.9, 0.07, 0.06], BLACK));
  parts.trim.push(roundedBox([BACK - 0.02, 0.41, 0], [0.1, 0.1, 2.26], 0.02, BLACK));
  right.trim.push(box([BACK + 0.02, 0.55, 0.84], [0.07, 0.3, 0.06], BLACK), box([BACK + 0.2, 0.46, 0.84], [0.4, 0.05, 0.05], BLACK));
}

function chassis(parts: Lists, right: Lists): void {
  // The floor's cross members, the frame rails, axles and differential.
  parts.trim.push(box([(BACK + BOX_FRONT) / 2, FLOOR - 0.04, 0], [BOX_FRONT - BACK - 0.06, 0.09, 2.36], DARK));
  for (let k = 0; k < 12; k++) parts.trim.push(box([BACK + 0.25 + k * 0.42, FLOOR - 0.1, 0], [0.05, 0.06, 2.3], BLACK));
  right.trim.push(box([-0.2, 0.68, 0.42], [6.2, 0.22, 0.07], BLACK));
  for (const [x, y] of [[FRONT, 0.36], [REAR, WHEEL_R]] as const) parts.trim.push(painted(new CylinderGeometry(0.055, 0.055, 1.5, 8).rotateX(Math.PI / 2), DARK).translate(x, y, 0));
  parts.trim.push(lathe([[0, -0.17], [0.12, -0.13], [0.17, 0], [0.12, 0.13], [0, 0.17]], 10, DARK).translate(REAR, WHEEL_R, 0), painted(new CylinderGeometry(0.04, 0.04, 2.6, 7).rotateZ(Math.PI / 2), DARK).translate(0.1, 0.5, 0));
  // Left: the round fuel tank with its straps, a box behind the cab. Right: the battery box.
  const tank = [[0.02, -0.585], [0.12, -0.585], [0.155, -0.57], [0.165, -0.54], [0.165, 0.54], [0.155, 0.57], [0.12, 0.585], [0, 0.585]] as const;
  parts.trim.push(lathe(tank, 18, '#a3a7a5').rotateY(Math.PI / 2).translate(0.42, 0.5, -0.83));
  for (const x of [0.16, 0.7]) parts.trim.push(lathe([[0.166, -0.02], [0.172, -0.02], [0.172, -0.02], [0.172, 0.02], [0.172, 0.02], [0.166, 0.02]], 18, STEEL).rotateY(Math.PI / 2).translate(x, 0.5, -0.83), box([x, 0.7, -0.66], [0.034, 0.1, 0.34], BLACK));
  parts.trim.push(roundedBox([1.4, 0.56, -0.8], [0.34, 0.36, 0.34], 0.02, BLACK), roundedBox([1.45, 0.55, 0.8], [0.52, 0.34, 0.38], 0.02, BLACK), box([1.45, 0.735, 0.8], [0.54, 0.03, 0.4], STEEL));
  right.trim.push(box([REAR - 0.66, 0.46, 0.9], [0.02, 0.7, 0.54], BLACK));
}

// ---- The far body -----------------------------------------------------------------------------

function farBody(): BufferGeometry {
  const pick = (sections: readonly Section[], points: readonly number[]): Section[] => sections.map((s) => ({ x: s.x, points: points.map((p) => s.points[p]!) }));
  const upper = new LoftSurface(pick([0, 2, 4, 7, 8].map((i) => UPPER[i]!), [0, 1, 3, 5, 8, 10]), { along: 1, across: 1, creases: [1, 2, 3, 4], extraX: [-2.21, -2.05, -1.32] });
  const lower = new LoftSurface(pick([LOWER[0]!, LOWER[2]!], [0, 2, 5, 7]), { along: 1, across: 1, creases: [1, 2] });
  const glazed = (x: number, t: number): boolean => x > -2.05 && x < -1.36 && t > 3.5;
  // The door's glass lies on the side, which leans in above the belt.
  const window = panel(outlineOf([[2.27, 0.1], [2.55, 0.1], [3.05, -0.11], [3.13, -0.11], [2.84, 0.66], [2.27, 0.66]]), 0, '#0b0f13').rotateX(-0.066).translate(0, 1.4, 1.007);
  const post = [...boxCorner(0.006, 1), ...[...boxCorner(-0.01, 1)].reverse()].reverse() as [number, number][];
  const zs = HALF + 0.006;
  const parts: BufferGeometry[] = [
    upper.geometry((x, t) => (glazed(x, t) ? '#0b0f13' : WHITE)).rotateZ(-Math.PI / 2), lower.geometry(() => WHITE).rotateZ(-Math.PI / 2),
    box([2.53, (0.95 + BELT) / 2, 0], [1.06, BELT - 0.95, 2 * CAB_HALF], WHITE),
    column(boxPlan(1), FLOOR, ROOF, 0, BOX),
    box([3.43, 0.52, 0], [0.15, 0.24, 2.0], WHITE), plate([[-0.45, 0.68], [0.45, 0.68], [0.45, 1.03], [-0.45, 1.03]], 3.435, 1, BLACK), box([1.925, 1.5, 0.82], [0.1, 1.15, 0.24], BLACK),
    // Rails, the back's frame and the seams between the door's panels.
    box([(BACK + BOX_FRONT) / 2 - 0.05, FLOOR + 0.07, 0], [BOX_FRONT - BACK - 0.12, 0.15, 2 * HALF + 0.024], ALU), box([(BACK + BOX_FRONT) / 2 - 0.05, ROOF - 0.04, 0], [BOX_FRONT - BACK - 0.12, 0.085, 2 * HALF + 0.024], ALU),
    back([-HALF, HALF], [ROOF - 0.27, ROOF], 0.012, ALU), back([-HALF, HALF], [FLOOR, FLOOR + 0.14], 0.016, ALU), back([-1.16, 1.16], [FLOOR + 0.045, FLOOR + 0.095], 0.03, TAPE_RED),
    ...[1, 2, 3, 4].map((k) => back([-1.09, 1.09], [1.02 + k * 0.402, 1.04 + k * 0.402], 0.006, '#9a9d9e')),
    panel(rect(0.05, 1.13, 1.0, 2.86), zs, ALU), panel(rect(0.15, 1.03, 1.04, 2.76), zs + 0.008, BOX),
    // Under the floor: the frame, the tank, the battery box, the gate and the bar.
    box([-0.2, 0.7, 0], [6.2, 0.27, 0.92], DARK), box([(BACK + BOX_FRONT) / 2, FLOOR - 0.04, 0], [BOX_FRONT - BACK - 0.06, 0.07, 2.36], DARK),
    painted(new CylinderGeometry(0.165, 0.165, 1.17, 8).rotateZ(Math.PI / 2), '#a3a7a5').translate(0.42, 0.5, -0.83), box([1.45, 0.56, 0.8], [0.52, 0.36, 0.38], BLACK), box([1.4, 0.56, -0.8], [0.34, 0.36, 0.34], BLACK),
    box([BACK + 0.4, 0.57, 0], [0.7, 0.13, 1.5], STEEL), box([BACK - 0.02, 0.41, 0], [0.1, 0.1, 2.26], BLACK),
    // The rack and the ladder.
    box([MID, ROOF + 0.145, 0.38], [3.7, 0.07, 0.03], ALU), box([MID, ROOF + 0.145, 0.76], [3.7, 0.07, 0.03], ALU),
  ];
  const right: BufferGeometry[] = [
    window, column(post, FLOOR, ROOF - 0.02, 0, ALU),
    back([1.09, HALF], [FLOOR, ROOF], 0.01, ALU), back([0.62, 1.16], [0.7, 0.83], -0.005, TAIL), panel(rect(BACK, BACK + 0.09, FLOOR, ROOF), zs, ALU), panel(rect(BACK + 0.16, BOX_FRONT - 0.3, FLOOR + 0.085, FLOOR + 0.135), zs + 0.012, '#c4686a'),
    box([MID, ROOF + 0.1, 0.95], [4.6, 0.05, 0.04], ALU),
    // The lamps at the corners, the mirror, the arch as a dark half disc.
    plate([[0.46, 0.7], [0.82, 0.7], [0.82, 1.03], [0.46, 1.03]], 3.4, 1, LENS), box([3.07, 1.68, 1.165], [0.1, 0.5, 0.2], BLACK),
    painted(new CircleGeometry(0.54, 9, 0, Math.PI), DARK).translate(FRONT, 0.52, CAB_HALF + 0.004),
  ];
  for (const [axle, out, wide] of [[FRONT, 0.95, 0.24], [REAR, 1.1, 0.46]] as const) {
    right.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, wide, 12).rotateX(Math.PI / 2), RUBBER).translate(axle, WHEEL_R, out - wide / 2), painted(new CircleGeometry(0.22, 8), RIM.hex).translate(axle, WHEEL_R, out + 0.006));
  }
  return merged([...parts, ...right, ...right.map(mirrored)], 'far cube truck');
}

export default function cubeTruck(): VehicleModel {
  const parts = lists(), right = lists();
  cab(parts, right);
  cargo(parts, right);
  rear(parts, right);
  chassis(parts, right);
  const near: VehicleParts = surfacesOf(parts, right, 'cube truck');
  const axles: Axle[] = [
    ...SIDES.map((s): Axle => ({ x: FRONT, z: s * 0.83, radius: WHEEL_R, steers: true })),
    ...SIDES.map((s): Axle => ({ x: REAR, z: s * 0.86, radius: WHEEL_R, steers: false, dual: true })),
  ];
  return { kind: 'cube-truck', near, wheel: steelWheel(WHEEL_R, RIM), dual: steelDual(WHEEL_R, RIM), lettering: [], lenses: null, lightBar: null, far: farBody(), axles };
}
