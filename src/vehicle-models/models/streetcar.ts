/**
 * A low-floor streetcar in the red, white and black livery, unmarked: 30.2 m over the bumpers, 2.54 m
 * across the body, five sections over three bogies (Bo′+Bo′+Bo′), twelve wheels, four doors on the right side only
 * (single, double, double, single). The wire-contact arm is gone from the roof. With no crest and no fleet
 * number, the car's marks are its lamps: the nose carries two blue bullseye lamps, a red brow, the amber destination sign
 * in the top of the windscreen and four round lamps a side; the tail has red marker lamps, the red tail-light cluster and
 * the destination sign in the rear window; the roof has grey HVAC boxes over both ends and black louvred equipment over
 * the middle sections. Four amber hazard lamps stand at the corners, and the NOT IN SERVICE sign glows at both ends.
 *
 * Fixed livery, not a paint colour. Seen (reference photos of 4400–4660 on the street, 2026-12-17): the
 * red/white/black bands, the swept white corners, the doors, the blue bullseyes and the lamp clusters. Guessed: the loft
 * sections and exact silhouette, the bellows geometry, the roof equipment, the underside and bogies, and how far every
 * detail stands proud of the body.
 */
import { CircleGeometry, CylinderGeometry, PlaneGeometry, type BufferGeometry } from 'three';
import { SIDES } from '../car-parts.ts';
import { LoftSurface, type Section } from '../loft.ts';
import type { Axle, Lettering, SurfaceName, VehicleModel, VehicleParts } from '../model.ts';
import {
  box, flasher, lathe, merged, panel, painted, plate, roundedBox, roundedRect, tube,
} from '../shapes.ts';
import { handHoles, rect } from '../truck-parts.ts';

// ---- Colours: the livery and the fittings -------------------------------------------------------

const RED = '#c8201e';
const WHITE = '#eeeae2';
const BLACK = '#141416';
const MASK = '#0b0c0e';
const GLASS_DARK = '#141a20';
const ROOF_BOX = '#34373b';
const ROOF_LOUVER = '#222528';
const RUBBER = '#1b1c1e';
const WHEEL_STEEL = '#33363a';
const WHEEL_HUB = '#5b5e62';
const DARK = '#0c0d0e';
const LED_AMBER = '#ffa818';
const LED_WHITE = '#fff2d0';
const LED_TAIL = '#ff3824';
const LED_BLUE = '#3d8cff';
const BLUE_CORE = '#eaf4ff';
const STICKER = '#e8b21c';
const READER = '#152a4a';
const READER_RING = '#2b64ad';

// ---- The car's measurements (m) -----------------------------------------------------------------

const BODY_END = 14.88;
const ROOF = 3.5;
const SKIRT = 0.32;
/** Bellows centres, measured back from the front tip as 8.0, 12.6, 17.6 and 22.2 m. */
const BELLOWS = [7.1, 2.5, -2.5, -7.1] as const;
const DOORS = [
  { x0: 10.8, x1: 11.9, leaves: 1 },
  { x0: 3.8, x1: 5.3, leaves: 2 },
  { x0: -5.7, x1: -4.2, leaves: 2 },
  { x0: -12.0, x1: -10.9, leaves: 1 },
] as const;
const WHEEL_R = 0.3;
const TRACK = 0.7475;
const BOGIES = [11.1, 0, -11.1] as const;
const AXLE_X = [-12.025, -10.175, -0.925, 0.925, 10.175, 12.025] as const;

/** Where the red skirt ends: level along the body, swept down to the foot at the front corner only. */
const smooth = (u: number): number => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};
/** Band boundaries measured from the reference photos: red skirt, white waist, black window band, white upper band, red roof. */
const BAND = { skirt: 0.89, waist: 1.22, glass: 2.78, upper: 3.12 } as const;

/** Red skirt level along the body, swept up to the foot only in the last 0.9 m of the nose. */
const redTop = (x: number): number => (x <= 13.65 ? BAND.skirt : x >= 14.55 ? SKIRT : BAND.skirt - (BAND.skirt - SKIRT) * smooth((x - 13.65) / 0.9));

/** The body's plan narrowing and roof drop over the last 1.3 m and 1.0 m at each end. */
const bodyK = (a: number): number => (a <= 13.6 ? 1 : 1 - 0.2 * smooth((a - 13.6) / 1.28));
const bodyTop = (a: number): number => (a <= 13.9 ? ROOF : ROOF - 0.18 * smooth((a - 13.9) / 0.98));

// ---- The body's sections ------------------------------------------------------------------------

type P2 = readonly [number, number];

/**
 * One half of the body's section, bottom edge up the side and over the rounded roof to the centre line: 12 points.
 * Points 3, 4, 5 and 6 are the livery creases: skirt / white waist / black window band / white upper band / red roof.
 */
const BASE: readonly P2[] = [
  [1.17, 0.32], [1.22, 0.4], [1.24, 0.58], [1.24, BAND.skirt], [1.24, BAND.waist], [1.24, BAND.glass],
  [1.24, BAND.upper], [1.22, 3.24], [1.14, 3.36], [0.96, 3.45], [0.6, 3.495], [0, 3.5],
];

function section(x: number): Section {
  const a = Math.abs(x), k = bodyK(a), top = bodyTop(a), roof = (top - BAND.upper) / 0.38;
  return {
    x,
    points: BASE.map(([z, y]) => [z * k, y <= BAND.upper ? y : BAND.upper + (y - BAND.upper) * roof] as const),
  };
}

const SECTIONS: readonly Section[] = [-14.88, -14.84, -14.72, -14.5, -14.2, -13.8, -13.2, -12.0, -10.0, -8.0, -6.0, -4.0, -2.0, 0, 2.0, 4.0, 6.0, 8.0, 10.0, 12.0, 13.2, 13.8, 14.2, 14.5, 14.72, 14.84, 14.88].map(section);

/** Grid lines that keep the ends, the corners and the livery borders clean; the body is one loft from nose to tail. */
const EXTRA_X: readonly number[] = [
  ...SECTIONS.map((s) => s.x),
  -14.0, -13.95, -13.6, -13.55, -13.0, -12.0, -11.9, -10.8, -10.55, -7.37, -6.83, -6.0, -4.0, -3.0, -1.0,
  0, 1.0, 3.0, 4.0, 6.0, 6.83, 7.37, 10.55, 10.8, 11.9, 12.0, 13.55, 13.6, 13.95, 14.0,
];

/** The height of the body's foot at section parameter t, for the swept red/white border. */
const footY = (t: number): number => (t <= 1 ? 0.32 + 0.08 * t : t <= 2 ? 0.4 + 0.18 * (t - 1) : 0.58 + 0.31 * (t - 2));

/**
 * The livery, nose to tail: red skirt, white waist, black window band, white upper band, red roof; the white sweeps
 * up the last metre and a half of the skirt and forward round the A-pillar in a diagonal; glass is laid on top.
 */
function paintAt(x: number, t: number): string {
  if (t < 3) return footY(t) < redTop(x) ? RED : WHITE;
  if (t > 6) return RED;
  if (x >= 13.95 + 0.18 * Math.max(0, Math.min(2, t - 4))) return WHITE;
  if (t <= 4) return WHITE;
  if (t < 5) return BLACK;
  return WHITE;
}

// ---- Small drawing helpers ----------------------------------------------------------------------

/** A flat disc facing the nose (dir 1) or the tail (dir −1), at x. */
function roundFace(y: number, z: number, r: number, x: number, dir: -1 | 1, hex?: string, segments = 16): BufferGeometry {
  const g = new CircleGeometry(r, segments);
  return (hex === undefined ? g : painted(g, hex)).rotateY((Math.PI / 2) * dir).translate(x, y, z);
}

/** Rounded-rectangle outline in (z, y) for `plate`. */
function roundRect(z0: number, z1: number, y0: number, y1: number, r: number, steps = 5): P2[] {
  const out: P2[] = [];
  const corner = (cz: number, cy: number, from: number, to: number): void => {
    for (let k = 0; k <= steps; k++) {
      const a = from + ((to - from) * k) / steps;
      out.push([cz + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  out.push([z0 + r, y0], [z1 - r, y0]);
  corner(z1 - r, y0 + r, -Math.PI / 2, 0);
  out.push([z1, y1 - r]);
  corner(z1 - r, y1 - r, 0, Math.PI / 2);
  out.push([z0 + r, y1]);
  corner(z0 + r, y1 - r, Math.PI / 2, Math.PI);
  out.push([z0, y0 + r]);
  corner(z0 + r, y0 + r, Math.PI, Math.PI * 1.5);
  return out;
}

/** A flat patch facing +x (dir 1) or −x (dir −1), uv 0–1 reading left to right from outside. */
const facePlane = (x: number, dir: -1 | 1, z0: number, z1: number, y0: number, y1: number): BufferGeometry =>
  new PlaneGeometry(z1 - z0, y1 - y0).rotateY((Math.PI / 2) * dir).translate(x, (y0 + y1) / 2, (z0 + z1) / 2);

const faceWord = (
  x: number, dir: -1 | 1, z0: number, z1: number, y0: number, y1: number, word: string, ink: string, ground: string,
  flags: Pick<Lettering, 'lit' | 'far'> = {},
): Lettering => ({ geometry: facePlane(x, dir, z0, z1, y0, y1), word, ink, ground, ...flags });

// ---- The near body ------------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const body = new LoftSurface(SECTIONS, { along: 26, across: 2, creases: [3, 4, 5, 6], extraX: EXTRA_X });
  const parts: Record<SurfaceName, BufferGeometry[]> = { paint: [], glass: [], chrome: [], trim: [], lamp: [] };
  const up = (x: number, y: number): number => {
    let lo = 0, hi = 11;
    for (let k = 0; k < 24; k++) {
      const t = (lo + hi) / 2;
      if (body.point(x, t, 1).y < y) lo = t;
      else hi = t;
    }
    return (lo + hi) / 2;
  };

  // 1. The shell, in the red, white and black livery.
  parts.paint.push(body.geometry(paintAt));

  // 2. Side glass: cab windows, passenger panes, and on the left the panes that fill the bays where the doors are on the right.
  const RIGHT: readonly (readonly [number, number])[] = [
    [7.45, 8.75], [8.95, 10.55], [5.46, 7.0], [2.78, 3.64], [0.16, 2.28], [-2.28, -0.16],
    [-4.06, -2.78], [-7.0, -5.84], [-10.55, -9.2], [-9.0, -7.45],
  ];
  const LEFT: readonly (readonly [number, number])[] = [
    [7.45, 8.75], [8.95, 10.25], [10.45, 11.85], [5.46, 7.0], [3.84, 5.28], [2.78, 3.64],
    [0.16, 2.28], [-2.28, -0.16], [-4.06, -2.78], [-5.74, -4.22], [-7.0, -5.84],
    [-10.25, -8.95], [-11.85, -10.45], [-8.75, -7.45],
  ];
  const CAB: readonly (readonly [number, number])[] = [[12.05, 14.0], [-14.0, -12.05]];
  for (const s of SIDES) {
    for (const [x0, x1] of [...(s === 1 ? RIGHT : LEFT), ...CAB]) {
      parts.glass.push(painted(body.patch(x0, x1, 4.03, 4.96, s, 0.008)));
    }
  }

  // 3. The four doors on the right, flat on the side: dark frame, dark glass leaves, threshold, stickers and decals.
  for (const d of DOORS) {
    const mid = (d.x0 + d.x1) / 2;
    parts.trim.push(panel(roundedRect(d.x0 - 0.045, d.x1 + 0.045, 0.36, 2.8, 0.06), 1.246, MASK));
    parts.glass.push(panel(rect(d.x0 + 0.06, d.x1 - 0.06, 0.46, 2.7), 1.252));
    if (d.leaves === 2) {
      parts.trim.push(panel(rect(mid - 0.028, mid + 0.028, 0.46, 2.7), 1.257, MASK));
    }
    parts.trim.push(box([mid, 0.36, 1.25], [d.x1 - d.x0 + 0.06, 0.08, 0.03], MASK));
    const stickers: readonly (readonly [number, number])[] = d.leaves === 1
      ? [[d.x0 + 0.34, d.x0 + 0.52]]
      : [[d.x0 + 0.24, d.x0 + 0.42], [d.x1 - 0.42, d.x1 - 0.24]];
    for (const [a, b] of stickers) parts.trim.push(panel(rect(a, b, 2.58, 2.66), 1.256, STICKER));
    const acc = d.leaves === 1 ? d.x0 + 0.12 : d.x0 + 0.14;
    parts.trim.push(panel(rect(acc, acc + 0.16, 0.6, 0.76), 1.256, '#1f6fd0'));
    if (d.leaves === 2) {
      // Round card readers on the white waist either side of the double doors.
      for (const x of [d.x0 - 0.14, d.x1 + 0.14]) {
        parts.trim.push(painted(new CircleGeometry(0.052, 14).translate(x, 1.05, 1.247), READER));
        parts.trim.push(painted(new CircleGeometry(0.036, 14).translate(x, 1.05, 1.248), READER_RING));
      }
    }
  }

  // 4. Bellows between the five sections: a black sleeve and seven proud ribs apiece.
  for (const b of BELLOWS) {
    for (const s of SIDES) {
      const rows = [-0.3, -0.15, 0, 0.15, 0.3].map((dx) => [0, 2, 3, 4, 5, 6, 8, 9.5, 11].map((t) => [b + dx, t] as const));
      parts.trim.push(body.sheet(rows, s, 0.014, () => '#0f1012'));
      for (const dx of [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24]) {
        parts.trim.push(body.strip(
          [[b + dx, 0.03], [b + dx, 2.9], [b + dx, 3.1], [b + dx, 3.9], [b + dx, 4.1], [b + dx, 4.9], [b + dx, 5.1], [b + dx, 5.9], [b + dx, 6.1], [b + dx, 8.5], [b + dx, 10.98]],
          s, 0.05, 0.024, '#1c1e21',
        ));
      }
    }
  }

  // 5. Panel seams on the white waist and upper band.
  for (const s of SIDES) {
    for (const x of [9.75, 6.2, 1.9, -1.9, -6.2, -9.75]) {
      parts.trim.push(body.strip([[x, up(x, 0.94)], [x, up(x, 1.16)]], s, 0.008, 0.003, '#b9b5ad'));
      parts.trim.push(body.strip([[x, up(x, 2.84)], [x, up(x, 3.06)]], s, 0.008, 0.003, '#b9b5ad'));
    }
  }

  // 6. The nose: windscreen, red brow with the bullseye lamps, lit destination sign, light panel and bumper, white
  //    chin and red lip; wipers, mirrors and camera pods. The amber corner bars are hazard lenses, added as `lenses`.
  const front = BODY_END;
  parts.trim.push(plate(roundRect(-0.9, 0.9, 1.4, 3.08, 0.2), front + 0.012, 1, MASK));
  parts.glass.push(plate(roundRect(-0.87, 0.87, 1.45, 3.05, 0.18), front + 0.022, 1));
  parts.paint.push(roundedBox([front + 0.008, 3.215, 0], [0.1, 0.23, 1.88], 0.06, RED));
  for (const s of SIDES) {
    parts.trim.push(painted(new CircleGeometry(0.08, 18).rotateY(Math.PI / 2).translate(14.939, 3.26, s * 0.7), '#0d0e10'));
    parts.lamp.push(roundFace(3.26, s * 0.7, 0.066, 14.941, 1, LED_BLUE, 18));
    parts.lamp.push(roundFace(3.26, s * 0.7, 0.037, 14.943, 1, BLUE_CORE, 14));
    parts.lamp.push(roundFace(3.26, s * 0.7, 0.018, 14.944, 1, LED_BLUE, 10));
  }
  parts.paint.push(roundedBox([front + 0.015, 1.2425, 0], [0.06, 0.445, 1.86], 0.04, RED));
  for (const s of SIDES) {
    // Four-dot marker, headlight and white daytime strip, outer to centre; the amber corner bar is a hazard lens.
    parts.trim.push(painted(new CircleGeometry(0.072, 16).rotateY(Math.PI / 2).translate(14.927, 1.27, s * 0.61), '#111214'));
    for (const [dy, dz] of [[-0.021, -0.021], [-0.021, 0.021], [0.021, -0.021], [0.021, 0.021]] as const) {
      parts.lamp.push(box([14.93, 1.27 + dy, s * 0.61 + dz], [0.006, 0.022, 0.022], '#f5f2df'));
    }
    parts.trim.push(painted(new CircleGeometry(0.082, 18).rotateY(Math.PI / 2).translate(14.927, 1.27, s * 0.4), '#17181a'));
    parts.lamp.push(roundFace(1.27, s * 0.4, 0.062, 14.93, 1, LED_WHITE, 18));
    parts.lamp.push(roundFace(1.27, s * 0.4, 0.028, 14.932, 1, '#ffffff', 12));
    parts.lamp.push(box([14.93, 1.27, s * 0.18], [0.008, 0.04, 0.2], LED_WHITE));
  }
  parts.paint.push(roundedBox([front + 0.075, 0.9, 0], [0.14, 0.24, 2.04], 0.05, RED));
  parts.paint.push(roundedBox([front + 0.02, 0.63, 0], [0.1, 0.32, 1.8], 0.06, WHITE));
  parts.paint.push(roundedBox([front + 0.035, 0.3975, 0], [0.08, 0.155, 1.76], 0.04, RED));
  parts.trim.push(tube([[14.925, 1.54, -0.08], [14.925, 1.62, -0.42], [14.925, 1.67, -0.58]], 0.012, '#15171a', 6, 5));
  parts.trim.push(tube([[14.925, 1.54, 0.22], [14.925, 1.62, 0.55], [14.925, 1.67, 0.7]], 0.012, '#15171a', 6, 5));
  for (const s of SIDES) {
    parts.paint.push(roundedBox([13.98, 2.99, s * 1.19], [0.14, 0.17, 0.07], 0.035, WHITE));
    parts.trim.push(box([13.98, 2.86, s * 1.19], [0.08, 0.06, 0.05], MASK));
  }

  // 7. The tail: red brow with the two red marker lamps, plain white band, rear window with the destination and
  //    do-not-pass strip, the white tail-light band, bumper, white chin and red lip.
  const tail = -BODY_END;
  parts.trim.push(plate(roundRect(-0.84, 0.84, 1.4, 2.86, 0.18), tail - 0.02, -1, MASK));
  parts.glass.push(plate(roundRect(-0.81, 0.81, 1.45, 2.82, 0.16), tail - 0.028, -1));
  parts.paint.push(roundedBox([tail - 0.012, 3.24, 0], [0.1, 0.24, 1.88], 0.06, RED));
  parts.paint.push(roundedBox([tail - 0.014, 2.98, 0], [0.06, 0.28, 1.84], 0.04, WHITE));
  // "We stop. You stop." on the rear bumper, inside a rounded white border.
  parts.paint.push(plate(roundRect(-0.5, 0.5, 0.8, 1.0, 0.035), tail - 0.149, -1, '#f4f1ea'));
  parts.paint.push(plate(roundRect(-0.47, 0.47, 0.83, 0.97, 0.025), tail - 0.151, -1, RED));
  for (const s of SIDES) {
    parts.trim.push(painted(new CircleGeometry(0.072, 16).rotateY(-Math.PI / 2).translate(-14.943, 3.25, s * 0.7), '#0d0e10'));
    parts.lamp.push(roundFace(3.25, s * 0.7, 0.058, -14.945, -1, LED_TAIL, 16));
    parts.lamp.push(roundFace(3.25, s * 0.7, 0.022, -14.947, -1, '#ffb08a', 12));
  }
  parts.paint.push(roundedBox([tail - 0.02, 1.25, 0], [0.06, 0.38, 1.84], 0.04, WHITE));
  for (const s of SIDES) {
    parts.trim.push(painted(new CircleGeometry(0.072, 16).rotateY(-Math.PI / 2).translate(-14.931, 1.27, s * 0.6), '#111214'));
    parts.lamp.push(roundFace(1.27, s * 0.6, 0.06, -14.933, -1, LED_TAIL, 16));
    parts.lamp.push(roundFace(1.27, s * 0.6, 0.024, -14.935, -1, '#ffb08a', 12));
    parts.trim.push(painted(new CircleGeometry(0.05, 14).rotateY(-Math.PI / 2).translate(-14.931, 1.27, s * 0.46), '#15171a'));
    parts.lamp.push(box([-14.934, 1.27, s * 0.25], [0.008, 0.04, 0.22], LED_TAIL));
  }
  parts.paint.push(roundedBox([tail - 0.075, 0.9, 0], [0.14, 0.24, 2.04], 0.05, RED));
  parts.paint.push(roundedBox([tail - 0.02, 0.63, 0], [0.1, 0.32, 1.8], 0.06, WHITE));
  parts.paint.push(roundedBox([tail - 0.035, 0.3975, 0], [0.08, 0.155, 1.76], 0.04, RED));
  for (const s of SIDES) {
    parts.paint.push(roundedBox([-13.98, 2.99, s * 1.19], [0.14, 0.17, 0.07], 0.035, WHITE));
    parts.trim.push(box([-13.98, 2.86, s * 1.19], [0.08, 0.06, 0.05], MASK));
  }

  // 8. The roof: grey HVAC boxes over the ends, black louvred equipment over the middle sections, a low spine and
  //    aerials. No pantograph / wire-contact arm: removed at the user's request (2026-12-18).
  parts.trim.push(roundedBox([11.7, 3.64, 0], [3.0, 0.28, 1.5], 0.06, ROOF_BOX));
  parts.trim.push(roundedBox([-11.7, 3.64, 0], [3.0, 0.28, 1.5], 0.06, ROOF_BOX));
  for (const [x, len] of [[4.55, 3.4], [0, 2.3], [-4.55, 3.4]] as const) {
    parts.trim.push(box([x, 3.62, 0], [len, 0.24, 1.44], ROOF_LOUVER));
    for (const z of [-0.54, -0.36, -0.18, 0, 0.18, 0.36, 0.54]) parts.trim.push(box([x, 3.748, z], [len - 0.24, 0.02, 0.075], '#34373b'));
  }
  parts.trim.push(box([0.2, 3.52, 0], [18.2, 0.06, 1.6], '#2e3134'));
  parts.trim.push(roundedBox([9.7, 3.56, 0.34], [0.16, 0.1, 0.08], 0.03, '#2f3134'));
  parts.trim.push(roundedBox([-9.7, 3.56, -0.34], [0.16, 0.1, 0.08], 0.03, '#2f3134'));

  // 9. Underneath: one dark floor closing the whole footprint, the bogie frames and the six axle tubes; the wheels
  //    stand in their own part. The floor reaches past the skirt so nothing below sees the open foot of the loft.
  parts.trim.push(box([0, 0.3, 0], [29.78, 0.04, 2.36], DARK));
  for (const b of BOGIES) {
    parts.trim.push(box([b, 0.48, 0], [2.3, 0.2, 0.46], '#17191b'));
    for (const s of SIDES) parts.trim.push(box([b, 0.5, s * 0.58], [2.6, 0.16, 0.1], '#17191b'));
  }
  for (const x of AXLE_X) parts.trim.push(painted(new CylinderGeometry(0.055, 0.055, 1.55, 8).rotateX(Math.PI / 2).translate(x, 0.3, 0), '#1c1d1f'));

  return Object.fromEntries((Object.entries(parts) as [SurfaceName, BufferGeometry[]][])
    .filter(([, list]) => list.length > 0)
    .map(([surface, list]) => [surface, merged(list, `streetcar ${surface}`)]));
}

// ---- Wheels -------------------------------------------------------------------------------------

/** A 0.60 m steel wheel: rubber tyre, dished steel disc, hub and five hand holes, closed on the inside. */
function wheel(): VehicleParts {
  const rim = 0.19, half = 0.095;
  const outer: readonly P2[] = [[rim, half - 0.012], [rim + 0.03, half], [0.262, half - 0.004], [0.288, half - 0.035], [0.298, half - 0.065], [WHEEL_R, half - 0.078]];
  const profile: P2[] = [...outer.map(([r, z]) => [r, -z] as const), ...[...outer].reverse().map(([r, z]) => [r, z] as const)];
  return {
    trim: merged([
      lathe(profile, 20, RUBBER),
      painted(new CircleGeometry(0.225, 16).rotateY(Math.PI).translate(0, 0, -0.087), '#0f1012'),
      lathe([[0.19, 0.07], [0.195, 0.088], [0.175, 0.092], [0.14, 0.087], [0.11, 0.09], [0.07, 0.088], [0.04, 0.09], [0, 0.092]], 16, WHEEL_STEEL),
      lathe([[0.075, 0.09], [0.078, 0.104], [0.06, 0.108], [0.03, 0.112], [0, 0.114]], 12, WHEEL_HUB),
      ...handHoles(5, 0.022, 0.132, 0.0915, 1.7),
    ], 'streetcar wheel'),
  };
}

// ---- The far body -------------------------------------------------------------------------------

/** Grid lines for the far shell: ends, the livery corners, doors and bellows. */
const FAR_X: readonly number[] = [
  -14.88, -14.5, -14.0, -13.95, -13.6, -13.55, -13.0, -12.0, -11.9, -10.8, -10.55, -7.37, -6.83, -6.0, -4.0, -3.0, -2.8, -2.2, -1.0,
  0, 1.0, 2.2, 2.8, 3.0, 4.0, 6.0, 6.83, 7.37, 10.55, 10.8, 11.9, 12.0, 13.0, 13.55, 13.6, 13.95, 14.0, 14.5, 14.88,
];

/**
 * One vertex-coloured mesh: a coarse loft of the same silhouette and livery, flat glass panels, door patches, brow,
 * bumpers, roof boxes, raised pantograph, lamps and the twelve wheels. The lit destination signs are lettering on the
 * far body; the amber hazard lamps are in `lenses`, like the near ones.
 */
function farBody(): BufferGeometry {
  // The far loft keeps the foot, the skirt top, waist, glass bottom, glass top, roof crease, roof shoulder and centre:
  // eight points, so red is below t=2, the waist t=2–3, black t=3–4, white t=4–5 and red above t=5.
  const picked = [0, 2, 3, 4, 5, 6, 8, 11];
  const sections = SECTIONS.map((s) => ({ x: s.x, points: picked.map((p) => s.points[p]!) }));
  const body = new LoftSurface(sections, { along: 14, across: 1, creases: [2, 3, 4, 5], extraX: FAR_X });
  const parts: BufferGeometry[] = [body.geometry((x, t) => {
    if (BELLOWS.some((b) => Math.abs(x - b) < 0.3)) return '#101113';
    if (t < 2) {
      const y = t <= 1 ? 0.32 + 0.26 * t : 0.58 + 0.31 * (t - 1);
      return y < redTop(x) ? RED : WHITE;
    }
    if (t > 5) return RED;
    if (x >= 13.95 + 0.18 * Math.max(0, Math.min(2, t - 3))) return WHITE;
    if (t <= 3) return WHITE;
    if (t < 4) return BLACK;
    return WHITE;
  })];

  // The glass as flat dark panels at both ends, and the red/white panel arrangement around them.
  parts.push(box([14.905, 2.25, 0], [0.008, 1.6, 1.74], GLASS_DARK), box([-14.905, 2.135, 0], [0.008, 1.37, 1.6], GLASS_DARK));
  parts.push(box([14.888, 3.215, 0], [0.1, 0.23, 1.88], RED), box([-14.892, 3.24, 0], [0.1, 0.24, 1.88], RED));
  parts.push(box([-14.894, 2.98, 0], [0.06, 0.28, 1.84], WHITE), box([14.9, 1.24, 0], [0.06, 0.44, 1.86], RED));
  parts.push(box([-14.9, 1.25, 0], [0.06, 0.38, 1.84], WHITE));

  // Bumpers, white chins and red lips at both ends.
  for (const dir of [1, -1] as const) {
    parts.push(box([dir * 14.955, 0.9, 0], [0.14, 0.24, 2.04], RED));
    parts.push(box([dir * 14.9, 0.63, 0], [0.1, 0.32, 1.8], WHITE));
    parts.push(box([dir * 14.915, 0.3975, 0], [0.08, 0.155, 1.76], RED));
  }

  // Doors only on the right side; mirrors and lamp marks on both sides. Corner hazard bars are in `lenses`.
  for (const d of DOORS) parts.push(box([(d.x0 + d.x1) / 2, 0.96, 1.244], [d.x1 - d.x0 + 0.08, 1.12, 0.012], GLASS_DARK));
  for (const s of SIDES) {
    parts.push(box([13.98, 2.99, s * 1.19], [0.14, 0.17, 0.03], WHITE), box([-13.98, 2.99, s * 1.19], [0.14, 0.17, 0.03], WHITE));
    // Front: white lamp and blue bullseye. Tail: red lamp and red strip, plus the red brow lamps.
    parts.push(box([14.932, 1.27, s * 0.61], [0.012, 0.05, 0.05], '#f5f2df'));
    parts.push(painted(new CircleGeometry(0.062, 12).rotateY(Math.PI / 2).translate(14.94, 3.26, s * 0.7), LED_BLUE));
    parts.push(box([-14.933, 1.27, s * 0.6], [0.01, 0.08, 0.1], LED_TAIL));
    parts.push(box([-14.933, 1.27, s * 0.25], [0.008, 0.04, 0.22], LED_TAIL));
    parts.push(painted(new CircleGeometry(0.058, 12).rotateY(-Math.PI / 2).translate(-14.944, 3.25, s * 0.7), LED_TAIL));
  }

  // Roof boxes, louvred equipment and aerials; no pantograph (removed 2026-12-18).
  parts.push(box([11.7, 3.64, 0], [3.0, 0.28, 1.5], ROOF_BOX), box([-11.7, 3.64, 0], [3.0, 0.28, 1.5], ROOF_BOX));
  for (const [x, len] of [[4.55, 3.4], [0, 2.3], [-4.55, 3.4]] as const) parts.push(box([x, 3.62, 0], [len, 0.24, 1.44], ROOF_LOUVER));
  parts.push(box([0.2, 3.52, 0], [18.2, 0.06, 1.6], '#2e3134'));

  // Underside and the twelve wheels.
  parts.push(box([0, 0.3, 0], [29.78, 0.04, 2.36], DARK));
  for (const x of AXLE_X) {
    for (const s of SIDES) {
      parts.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 0.18, 12).rotateX(Math.PI / 2).translate(x, WHEEL_R, s * TRACK), RUBBER));
    }
  }
  return merged(parts, 'streetcar far');
}

// ---- Lettering and the model --------------------------------------------------------------------

function lettering(): Lettering[] {
  const out: Lettering[] = [];
  // The destination signs glow: NOT IN SERVICE at both ends of the near body and again on the far body, so the far
  // body shows it too. No crest and no fleet number anywhere: the car is unmarked.
  out.push(faceWord(14.916, 1, -0.52, 0.52, 2.83, 2.96, 'NOT IN SERVICE', LED_AMBER, '#050505', { lit: true }));
  // The do-not-pass strip sits on the left of the windscreen and the right of the rear window, as photographed.
  // On the front the decal sits on the car's left half (the right of a head-on view); on the rear on its right half.
  out.push(faceWord(14.916, 1, -0.82, -0.28, 1.9, 1.985, 'DO NOT PASS', '#ffd58a', '#0e1012'));
  out.push(faceWord(14.916, 1, -0.82, -0.28, 1.8, 1.885, 'OPEN DOORS', '#ffd58a', '#0e1012'));
  out.push(faceWord(-14.92, -1, -0.52, 0.52, 2.64, 2.77, 'NOT IN SERVICE', LED_AMBER, '#050505', { lit: true }));
  out.push(faceWord(-14.92, -1, 0.3, 0.82, 1.9, 1.985, 'DO NOT PASS', '#ffd58a', '#0e1012'));
  out.push(faceWord(-14.92, -1, 0.3, 0.82, 1.8, 1.885, 'OPEN DOORS', '#ffd58a', '#0e1012'));
  out.push(faceWord(-15.033, -1, -0.4, 0.4, 0.86, 0.95, 'We stop. You stop.', '#f4f1ea', RED));
  out.push(faceWord(14.916, 1, -0.52, 0.52, 2.83, 2.96, 'NOT IN SERVICE', LED_AMBER, '#050505', { lit: true, far: true }));
  out.push(faceWord(-14.92, -1, -0.52, 0.52, 2.64, 2.77, 'NOT IN SERVICE', LED_AMBER, '#050505', { lit: true, far: true }));
  return out;
}

/** Four amber hazard lamps, one at each corner; all on side 0 so a pair flashes together when a beacon lens drives them. */
function hazardLenses(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (const s of SIDES) {
    parts.push(flasher([14.932, 1.27, s * 0.8], [0.018, 0.06, 0.24], LED_AMBER, 0));
    parts.push(flasher([-14.935, 1.27, s * 0.8], [0.018, 0.06, 0.22], LED_AMBER, 0));
  }
  return merged(parts, 'streetcar hazard lamps');
}

const AXLES: readonly Axle[] = AXLE_X.flatMap((x) => SIDES.map((s) => ({ x, z: s * TRACK, radius: WHEEL_R, steers: false })));

/** The unmarked Flexity Outlook: a fixed-livery streetcar with twelve wheels, lit destination signs and four hazard lamps. */
export default function streetcar(): VehicleModel {
  return {
    kind: 'streetcar',
    near: nearBody(),
    wheel: wheel(),
    axles: AXLES,
    far: farBody(),
    lettering: lettering(),
    lenses: hazardLenses(),
    lightBar: null,
  };
}
