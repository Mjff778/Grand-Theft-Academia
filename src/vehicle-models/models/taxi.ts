/**
 * A generic city cab: the sedan's body and running gear in fixed taxi yellow, with the fittings that make it read as a
 * cab from across the street: a black-and-ivory checker band along both doors, bold TAXI on the front doors, and an
 * ivory roof sign with amber lamp faces front and back, TAXI on both sides, standing on two black feet. No make, model,
 * company or plate of its own; the roof sign is a fixed lamp, not a beacon.
 *
 * Everything structural is the sedan's: body, glass, chrome, trim, lamps, wheels and the four axles come from
 * `./sedan.ts`. Only the paint is replaced: the near paint mesh and the far body both run through `repainted`, so the
 * shell is taxi yellow instead of the placeholder and no paint swatch repaints it. Added: the roof sign, the checker
 * band, the door and sign lettering, and flat, brief versions of the sign, checker and lettering on the far body.
 *
 * Guessed: the roof sign's size, corners and mounts, the amber lamp faces, the checker band's height and length, the
 * lettering's size, and how far each flat patch stands off the body's curved side. The side is z=0.91-0.92 around the
 * checker band and the door lettering, so those sit at z=0.92 and 0.922, just proud of the widest part; the roof sign
 * stands on feet at x=+-0.12 and keeps the car under 1.70 m.
 */
import type { BufferGeometry } from 'three';
import { SIDES, type Side } from '../car-parts.ts';
import type { Lettering, VehicleModel, VehicleParts } from '../model.ts';
import { repainted } from '../paint.ts';
import { box, merged, mirrored, panel, plate, roundedBox, wordPatch } from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';
import { rect } from '../truck-parts.ts';
import sedan from './sedan.ts';

const YELLOW = '#efb428';
const IVORY = '#f4f1e6';
const INK = '#111111';
const BLACK = '#16181a';
const AMBER = '#ffc14d';

// The roof sign: an ivory housing over the middle of the roof, its lamp faces on the fronts and its word on the sides.
const SIGN = { halfX: 0.22, base: 1.42, top: 1.68, halfZ: 0.13, radius: 0.045 } as const;
const LAMP = { y0: 1.492, y1: 1.608, halfZ: 0.064 } as const;
const FEET = { x: 0.12, y: 1.4, halfX: 0.05, halfY: 0.035, halfZ: 0.1 } as const;
const SIGN_WORD = { x0: -0.16, x1: 0.16, y0: 1.498, y1: 1.598, z: SIGN.halfZ + 0.0025 } as const;
// "TAXI" on the front doors, below the handles and clear of the B-pillar gap and the front wheel arch.
const DOOR_WORD = { x0: -0.06, x1: 0.6, y0: 0.752, y1: 0.878, z: 0.922 } as const;
// The checker band: two rows of 5 cm squares along both doors, under the lettering and above the arches' lower edge.
const BAND = { x0: -1.05, x1: 0.75, y0: 0.64, y1: 0.74, z: 0.92, farZ: 0.912, farColumns: 18 } as const;

const housing = (): BufferGeometry => roundedBox([0, (SIGN.base + SIGN.top) / 2, 0], [2 * SIGN.halfX, SIGN.top - SIGN.base, 2 * SIGN.halfZ], SIGN.radius, IVORY);
const housingFar = (): BufferGeometry => box([0, (SIGN.base + SIGN.top) / 2, 0], [2 * SIGN.halfX, SIGN.top - SIGN.base, 2 * SIGN.halfZ], IVORY);
const foot = (s: Side): BufferGeometry => box([s * FEET.x, FEET.y, 0], [2 * FEET.halfX, 2 * FEET.halfY, 2 * FEET.halfZ], BLACK);
const lampFace = (s: Side): BufferGeometry =>
  plate([[-LAMP.halfZ, LAMP.y0], [LAMP.halfZ, LAMP.y0], [LAMP.halfZ, LAMP.y1], [-LAMP.halfZ, LAMP.y1]], s * (SIGN.halfX + 0.0015), s, AMBER);
const divider = (s: Side): BufferGeometry =>
  plate([[-0.006, LAMP.y0 + 0.003], [0.006, LAMP.y0 + 0.003], [0.006, LAMP.y1 - 0.003], [-0.006, LAMP.y1 - 0.003]], s * (SIGN.halfX + 0.0025), s, BLACK);
// A dark strip along the foot of the sign's side faces, under the word.
const strip = (s: Side): BufferGeometry => {
  const g = panel(rect(SIGN_WORD.x0 - 0.01, SIGN_WORD.x1 + 0.01, 1.466, 1.486), s * (SIGN.halfZ + 0.001), BLACK);
  return s === 1 ? g : mirrored(g);
};

/** Squares on the right side only; the left side is the same list mirrored. */
function checker(size: number, columns: number, z: number): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  const rows = 2;
  const w = (BAND.x1 - BAND.x0) / columns;
  const h = (BAND.y1 - BAND.y0) / rows;
  for (let c = 0; c < columns; c++)
    for (let r = 0; r < rows; r++)
      out.push(panel(rect(BAND.x0 + c * w, BAND.x0 + (c + 1) * w, BAND.y0 + r * h, BAND.y0 + (r + 1) * h), z, (c + r) % 2 === 0 ? BLACK : IVORY));
  return out;
}

function nearBody(base: VehicleParts): VehicleParts {
  const right = checker(0.05, 36, BAND.z);
  const checkerParts = [...right, ...right.map(mirrored)];
  return {
    ...base,
    paint: merged([repainted(base.paint!, YELLOW), housing()], 'taxi paint'),
    trim: merged([base.trim!, ...SIDES.map(foot), ...SIDES.map(strip), ...SIDES.map(divider), ...checkerParts], 'taxi trim'),
    lamp: merged([base.lamp!, ...SIDES.map(lampFace)], 'taxi lamp'),
  };
}

function farBody(base: BufferGeometry): BufferGeometry {
  const right = checker(0.05, BAND.farColumns, BAND.farZ);
  const parts: BufferGeometry[] = [
    repainted(base, YELLOW),
    housingFar(),
    ...SIDES.map(foot),
    ...SIDES.map(lampFace),
    ...SIDES.flatMap((s) => strokeWord('TAXI', SIGN_WORD.x0, SIGN_WORD.x1, SIGN_WORD.y0, SIGN_WORD.y1, s, SIGN_WORD.z, INK)),
    ...SIDES.flatMap((s) => strokeWord('TAXI', DOOR_WORD.x0, DOOR_WORD.x1, DOOR_WORD.y0, DOOR_WORD.y1, s, DOOR_WORD.z, INK)),
    ...right,
    ...right.map(mirrored),
  ];
  return merged(parts, 'far taxi');
}

function lettering(): Lettering[] {
  const sign = (s: Side): Lettering => ({
    geometry: wordPatch(SIGN_WORD.x0, SIGN_WORD.x1, SIGN_WORD.y0, SIGN_WORD.y1, s, SIGN_WORD.z),
    word: 'TAXI',
    ink: INK,
    ground: IVORY,
  });
  const door = (s: Side): Lettering => ({
    geometry: wordPatch(DOOR_WORD.x0, DOOR_WORD.x1, DOOR_WORD.y0, DOOR_WORD.y1, s, DOOR_WORD.z),
    word: 'TAXI',
    ink: INK,
    ground: YELLOW,
  });
  return [door(1), door(-1), sign(1), sign(-1)];
}

export default function taxi(): VehicleModel {
  const base = sedan();
  return { kind: 'taxi', near: nearBody(base.near), wheel: base.wheel, axles: base.axles, far: farBody(base.far), lettering: lettering(), lenses: null, lightBar: null };
}
