/**
 * A parked city bike, its front wheel toward -z and standing upright: what makes it lean is the instance. The frame,
 * the fork and the mudguards take the instance's tint.
 */
import type { BufferGeometry } from 'three';
import { BRIGHT_STEEL, RUBBER } from '../finishes.ts';
import type { FurnitureModel } from '../model.ts';
import { bar, box, flat, merged, rect, round, sweep, type Finish, type Section, type Vec3 } from '../shapes.ts';

const PAINT: Finish = { colour: '#ffffff', roughness: 0.32, metalness: 0.1, tint: 1 };
const RIM: Finish = { colour: '#a4a8ab', roughness: 0.35, metalness: 0.6 };
const BLACK: Finish = { colour: '#191a1c', roughness: 0.5 };
const SADDLE: Finish = { colour: '#1d1917', roughness: 0.7 };
const SPOKE: Finish = { colour: '#b4b8bb', roughness: 0.4, metalness: 0.4 };
const CHAIN: Finish = { colour: '#4a4642', roughness: 0.55, metalness: 0.5 };

/** The wheels' radius over the tyre, and their hubs; the points the frame's tubes meet in. */
const R = 0.345;
const REAR: Vec3 = [0, R, 0.52], FRONT: Vec3 = [0, R, -0.53], CRANK: Vec3 = [0, 0.285, 0.085];
const SEAT_LUG: Vec3 = [0, 0.77, 0.235], HEAD_TOP: Vec3 = [0, 0.875, -0.285], HEAD_LOW: Vec3 = [0, 0.73, -0.332];
const ACROSS: Vec3 = [1, 0, 0];

const arc = (centre: Vec3, r: number, n: number, from = 0, to = Math.PI * 2): Vec3[] => {
  const whole = to - from > 6.28;
  return Array.from({ length: n }, (_, k) => {
    const a = from + ((to - from) * k) / (whole ? n : n - 1);
    return [centre[0], centre[1] + Math.cos(a) * r, centre[2] + Math.sin(a) * r];
  });
};

/** The inner faces of a rim: both sides and the bed between them; the tyre covers the rest. */
const RIM_SECTION: Section = {
  open: true,
  points: [
    { x: 0.012, y: 0.008, nx: 1, ny: 0 }, { x: 0.011, y: -0.011, nx: 1, ny: 0 }, { x: 0.011, y: -0.011, nx: 0, ny: -1 },
    { x: -0.011, y: -0.011, nx: 0, ny: -1 }, { x: -0.011, y: -0.011, nx: -1, ny: 0 }, { x: -0.012, y: 0.008, nx: -1, ny: 0 },
  ],
};
/** The outside of a mudguard, arched across. */
const GUARD: Section = { open: true, points: [{ x: 0.021, y: -0.008, nx: 0.8, ny: 0.6 }, { x: 0, y: 0.003, nx: 0, ny: 1 }, { x: -0.021, y: -0.008, nx: -0.8, ny: 0.6 }] };

function wheel([, y, z]: Vec3): BufferGeometry {
  const c: Vec3 = [0, y, z], spokes = 12;
  const needles: (readonly [Vec3, Vec3, Vec3])[][] = [[], []];
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2 + 0.13, side = k % 2, x = side === 0 ? 0.024 : -0.024, w = 0.0024;
    const at = (r: number, off: number, px: number): Vec3 => [px, y + Math.cos(a) * r - Math.sin(a) * off, z + Math.sin(a) * r + Math.cos(a) * off];
    const t: readonly [Vec3, Vec3, Vec3] = [at(0.015, 0, x), at(0.31, w, x * 0.2), at(0.31, -w, x * 0.2)];
    needles[0]!.push(t);
    needles[1]!.push(t);
  }
  return merged([
    sweep(arc(c, R - 0.018, 26), round(0.018, 5), RUBBER, { side: ACROSS, closed: true }),
    sweep(arc(c, R - 0.034, 26), RIM_SECTION, RIM, { side: ACROSS, closed: true }),
    flat(needles[0]!, [1, 0, 0], SPOKE), flat(needles[1]!, [-1, 0, 0], SPOKE),
    bar([-0.045, y, z], [0.045, y, z], 0.018, 0.018, 6, BRIGHT_STEEL, 'both'),
  ]);
}

function near(): BufferGeometry {
  const tube = (a: Vec3, b: Vec3, r: number, sides = 7) => bar(a, b, r, r, sides, PAINT);
  const both = (make: (s: 1 | -1) => BufferGeometry) => [make(1), make(-1)];
  return merged([
    wheel(REAR), wheel(FRONT),
    tube(SEAT_LUG, [0, 0.835, -0.296], 0.0145), tube(CRANK, [0, 0.745, -0.327], 0.0175), tube(CRANK, [0, 0.8, 0.246], 0.0155), tube(HEAD_LOW, HEAD_TOP, 0.02, 8),
    ...both((s) => bar([s * 0.02, 0.29, 0.1], [s * 0.052, R, 0.52], 0.0105, 0.008, 5, PAINT)),
    ...both((s) => bar([s * 0.014, 0.76, 0.24], [s * 0.052, R, 0.52], 0.0085, 0.007, 5, PAINT)),
    // The fork's crown and blades, raked at their ends.
    bar([-0.045, 0.71, -0.338], [0.045, 0.71, -0.338], 0.016, 0.016, 6, PAINT, 'both'),
    ...both((s) => sweep([[s * 0.04, 0.715, -0.337], [s * 0.046, 0.5, -0.41], [s * 0.048, R, -0.53]], round(1, 5), PAINT, { side: ACROSS, caps: 'none', scale: [[0.012, 0.015], [0.011, 0.013], [0.007, 0.008]] })),
    sweep(arc(REAR, R + 0.012, 9, -0.95, 1.75), GUARD, PAINT, { side: ACROSS }),
    sweep(arc(FRONT, R + 0.012, 7, -1.45, 0.5).reverse(), GUARD, PAINT, { side: [-1, 0, 0] }),
    // Seat post and saddle.
    bar([0, 0.79, 0.243], [0, 0.94, 0.292], 0.0125, 0.0125, 6, BRIGHT_STEEL),
    sweep([[0, 0.952, 0.135], [0, 0.958, 0.19], [0, 0.955, 0.28], [0, 0.968, 0.36], [0, 0.972, 0.41]], round(1, 8), SADDLE, { side: ACROSS, scale: [[0.014, 0.012], [0.024, 0.02], [0.055, 0.026], [0.078, 0.028], [0.06, 0.02]] }),
    // Stem, bars swept back, grips.
    sweep([[0, 0.87, -0.287], [0, 0.965, -0.257], [0, 0.985, -0.31]], round(0.0135, 6), BRIGHT_STEEL, { side: ACROSS }),
    sweep([[-0.285, 0.998, -0.16], [-0.2, 1.01, -0.235], [-0.075, 0.99, -0.31], [0.075, 0.99, -0.31], [0.2, 1.01, -0.235], [0.285, 0.998, -0.16]], round(0.011, 6), BRIGHT_STEEL, { side: [0, 1, 0], caps: 'none' }),
    ...both((s) => bar([s * 0.215, 1.009, -0.223], [s * 0.305, 0.995, -0.14], 0.0165, 0.0165, 6, BLACK, 'both')),
    ...both((s) => bar([s * 0.12, 1.0, -0.3], [s * 0.245, 0.985, -0.235], 0.005, 0.005, 4, BLACK)),
    // Chain wheel, cranks, pedals; the chain's two runs to the rear sprocket.
    bar([0.036, CRANK[1], CRANK[2]], [0.042, CRANK[1], CRANK[2]], 0.088, 0.088, 14, BRIGHT_STEEL, 'both'),
    bar([-0.055, CRANK[1], CRANK[2]], [0.055, CRANK[1], CRANK[2]], 0.017, 0.017, 6, BLACK, 'both'),
    ...both((s) => sweep([[s * 0.06, CRANK[1], CRANK[2]], [s * 0.068, CRANK[1] - s * 0.075, CRANK[2] - s * 0.15]], rect(0.012, 0.024), BLACK, { side: ACROSS })),
    ...both((s) => box([s * 0.118, CRANK[1] - s * 0.075, CRANK[2] - s * 0.15], [0.085, 0.022, 0.07], BLACK)),
    bar([0.03, R, 0.52], [0.042, R, 0.52], 0.034, 0.034, 8, CHAIN, 'both'),
    sweep([[0.039, CRANK[1] + 0.087, CRANK[2]], [0.039, R + 0.034, 0.52]], rect(0.006, 0.009), CHAIN, { side: ACROSS, caps: 'none' }),
    sweep([[0.039, CRANK[1] - 0.087, CRANK[2]], [0.039, R - 0.034, 0.52]], rect(0.006, 0.009), CHAIN, { side: ACROSS, caps: 'none' }),
    // A rear light and a bell, specks of colour.
    box([0, 0.71, 0.275], [0.03, 0.035, 0.02], { colour: '#9c1414', roughness: 0.25 }),
  ]);
}

function far(): BufferGeometry {
  const tube = (a: Vec3, b: Vec3, r: number, finish: Finish = PAINT) => bar(a, b, r, r, 3, finish);
  return merged([
    ...[REAR, FRONT].map((c) => sweep(arc(c, R - 0.02, 11), round(0.022, 3), RUBBER, { side: ACROSS, closed: true })),
    tube(SEAT_LUG, [0, 0.835, -0.296], 0.02), tube(CRANK, [0, 0.745, -0.327], 0.022), tube(CRANK, [0, 0.94, 0.28], 0.02),
    tube([0, R, 0.52], SEAT_LUG, 0.015), tube([0, 0.3, 0.1], REAR, 0.015), tube(FRONT, [0, 0.95, -0.262], 0.02),
    tube([-0.29, 1, -0.2], [0.29, 1, -0.2], 0.017, BLACK),
    box([0, 0.96, 0.28], [0.12, 0.05, 0.26], SADDLE, ['-y']),
    box([0.04, CRANK[1], CRANK[2]], [0.01, 0.15, 0.15], CHAIN, ['+y', '-y', '+z', '-z']),
  ]);
}

/**
 * Sheets, as wide as a texel of the shadow map: two open wheels, the frame between them. Each sheet faces both ways, as
 * the shadow map is drawn from whichever side the sun is on and sees only the faces turned from it.
 */
function caster(): BufferGeometry {
  const sheet: (readonly [Vec3, Vec3, Vec3])[] = [];
  for (const c of [REAR, FRONT]) {
    const inner = arc(c, R - 0.13, 8), outer = arc(c, R + 0.03, 8);
    for (let k = 0; k < 8; k++) {
      const n = (k + 1) % 8;
      sheet.push([inner[k]!, outer[k]!, outer[n]!], [inner[k]!, outer[n]!, inner[n]!]);
    }
  }
  sheet.push([[0, 0.27, 0.12], [0, 0.85, 0.26], [0, 0.72, 0.22]], [[0, 0.27, 0.06], [0, 0.4, 0.06], [0, 0.82, -0.3]], [[0, 0.72, 0.24], [0, 0.82, 0.24], [0, 0.82, -0.3]]);
  return merged([flat(sheet, [1, 0, 0], BLACK), flat(sheet, [-1, 0, 0], BLACK), box([0, 0.97, 0.28], [0.16, 0.06, 0.26], SADDLE, ['-y']), box([0, 1, -0.22], [0.58, 0.06, 0.1], BLACK, ['-y'])]);
}

export default function bike(): FurnitureModel {
  return { near: near(), far: far(), caster: caster(), tints: ['#23262a', '#1f3350', '#6b1f20', '#2d4a3a', '#8c8f90', '#b9b4a6', '#2f5d6e'] };
}
