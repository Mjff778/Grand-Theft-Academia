/**
 * A king on horseback, in the middle of the park. About
 * 1.65 times life size: 4.4 m from the hooves to the crown of the king's head. [u, v, h] in metres: forward, to the
 * horse's right, up from the bronze ground; u = 0 half way between the standing right hooves.
 *
 * HIGH: the outline and the pose, measured on a metre grid laid over a straight side view from the right (Alamy
 * 2FBN351) and checked against one from the right rear (JR0HG2) and one from the left (baycloverhill.com): the right
 * foreleg stands, the left is raised; the right hind leg is back, the left one forward; the horse's head turns to its
 * left, the king's a little to his right; his left hand holds the reins before his chest, his right arm hangs, a plumed
 * hat in the hand; a sword on his left; a bordered cloth with a badge under the saddle, a flap and a rolled cloak before
 * it; the mane falls to the left.
 * HIGH: the scale, from the people beside it in the foundry's photo of 1919-21 (victorianweb.org) and by the pedestal.
 * MEDIUM: widths across, from the views off the front corners.
 */
import { cloth, cone, cord, cut, drum, egg, limb, modelled, onto, strap, together, turned, turnedPoint, type Form, type P3, type Skin } from '../sculpture.ts';

type Ball = readonly [number, number, number, number];
/** The same on both sides: `v` is out from the middle. */
const pair = (make: (s: 1 | -1) => Form | Form[]): Form[] => ([1, -1] as const).flatMap((s) => make(s));

// --- The horse --------------------------------------------------------------------------------------------------------
const TRUNK: Form[] = [
  egg([0.32, 0, 2.08], [0.9, 0.49, 0.62], 0.1),
  egg([-0.45, 0, 2.2], [0.52, 0.45, 0.53], 0.25),
  egg([1.28, 0, 2.16], [0.6, 0.43, 0.6], 0.25),
  ...pair((s) => egg([-0.5, s * 0.2, 2.14], [0.5, 0.31, 0.52], 0.12)),
  ...pair((s) => egg([1.62, s * 0.14, 2.12], [0.36, 0.22, 0.38], 0.1)),
  ...pair((s) => egg([1.3, s * 0.24, 2.18], [0.34, 0.24, 0.52], 0.12, 0.35)),
  cone([0.55, 0, 2.52], [1.2, 0, 2.72], 0.16, 0.22, 0.2, { flat: 0.8 }),
  // The hollow of the flanks.
  ...pair((s) => cut(egg([-0.08, s * 0.56, 1.98], [0.13, 0.12, 0.24], 0.16, 0.5))),
  egg([-0.12, 0, 1.58], [0.2, 0.09, 0.1], 0.08),
  // Furrows between the muscles: before the thigh, down the buttock, before the shoulder blade, down the breast.
  ...pair((s) => cut(cone([-0.12, s * 0.5, 2.42], [-0.3, s * 0.52, 1.95], 0.03, 0.03, 0.1))), ...pair((s) => cut(cone([-0.86, s * 0.36, 2.3], [-0.82, s * 0.42, 1.78], 0.03, 0.03, 0.1))),
  ...pair((s) => cut(cone([1.52, s * 0.45, 2.62], [1.74, s * 0.38, 2.12], 0.035, 0.03, 0.1))), cut(cone([2.02, 0, 2.3], [1.9, 0, 1.8], 0.03, 0.03, 0.09)),
];
const NECK: Form[] = [
  ...limb([[1.42, 0, 2.52, 0.52], [1.67, -0.01, 2.83, 0.42], [1.89, -0.03, 3.09, 0.35], [2.08, -0.05, 3.22, 0.27], [2.27, -0.05, 3.33, 0.17]], 0.2, { flat: 0.6 }, 0.12),
  // The furrow under the neck's muscle, and the crest.
  ...pair((s) => cut(cone([1.72, s * 0.3, 2.5], [2.08, s * 0.2, 2.98], 0.05, 0.03, 0.09))),
  ...limb([[1.3, 0, 2.98, 0.09], [1.56, -0.01, 3.26, 0.075], [1.86, -0.03, 3.42, 0.065], [2.2, -0.05, 3.44, 0.06]], 0.08),
];
/** The mane: locks from the crest down the left side of the neck. */
const MANE: Form[] = Array.from({ length: 13 }, (_v, i): Form[] => {
  const s = i / 12, u = 2.2 - 0.86 * s, h = 3.44 - 0.02 * s - 0.42 * s * s * s, long = 0.34 + 0.3 * Math.sin(Math.PI * Math.min(1, s * 1.15)) + (i % 3) * 0.05;
  return limb([[u, -0.05, h, 0.06], [u - 0.05, -0.18, h - long * 0.4, 0.075], [u - 0.02 - 0.04 * (i % 2), -0.255 - 0.06 * s, h - long, 0.028]], 0.02);
}).flat();

/** A hoof: a flat-soled cone, `to` the middle of its sole; those that stand go a little into the bronze ground. */
const hoof = (from: P3, to: P3): Form[] => [drum(from, to, 0.092, 0.137, 0.02)];
const HIND_BACK: Form[] = [
  ...limb([[-0.55, 0.25, 2.1, 0.38], [-0.62, 0.3, 1.72, 0.29], [-0.86, 0.29, 1.42, 0.165], [-1.13, 0.27, 1.2, 0.1], [-1.24, 0.26, 0.84, 0.077], [-1.34, 0.25, 0.42, 0.07]] as Ball[], 0.14, {}, 0.05),
  ...limb([[-0.98, 0.27, 1.42, 0.06], [-1.235, 0.265, 1.215, 0.056], [-1.29, 0.26, 0.95, 0.045], [-1.4, 0.25, 0.45, 0.04]] as Ball[], 0.05),
  egg([-1.35, 0.25, 0.35], [0.09, 0.085, 0.09], 0.04), cone([-1.36, 0.25, 0.32], [-1.25, 0.25, 0.16], 0.07, 0.068, 0.04),
  ...hoof([-1.27, 0.25, 0.17], [-1.17, 0.25, -0.05]),
];
const HIND_FRONT: Form[] = [
  ...limb([[-0.4, -0.25, 2.1, 0.38], [-0.2, -0.3, 1.74, 0.27], [-0.22, -0.29, 1.4, 0.175], [-0.33, -0.27, 1.05, 0.105], [-0.12, -0.26, 0.72, 0.077], [0.1, -0.25, 0.44, 0.07]] as Ball[], 0.14, {}, 0.05),
  ...limb([[-0.34, -0.28, 1.36, 0.06], [-0.44, -0.27, 1.03, 0.056], [-0.27, -0.26, 0.76, 0.045], [0.04, -0.25, 0.41, 0.04]] as Ball[], 0.05),
  egg([0.13, -0.25, 0.36], [0.09, 0.085, 0.09], 0.04), cone([0.13, -0.25, 0.33], [0.22, -0.25, 0.16], 0.07, 0.068, 0.04),
  ...hoof([0.2, -0.25, 0.17], [0.29, -0.25, -0.05]),
];
const FORE_STANDING: Form[] = [
  ...limb([[1.38, 0.27, 1.95, 0.24], [1.3, 0.27, 1.6, 0.185], [1.2, 0.26, 1.2, 0.115], [1.17, 0.26, 0.98, 0.103], [1.1, 0.25, 0.72, 0.07], [1.05, 0.25, 0.42, 0.066]] as Ball[], 0.12, {}, 0.05),
  cone([1.12, 0.26, 0.95], [0.99, 0.25, 0.42], 0.05, 0.04, 0.05),
  egg([1.02, 0.25, 0.34], [0.085, 0.082, 0.09], 0.04), cone([1.02, 0.25, 0.32], [1.13, 0.25, 0.16], 0.07, 0.068, 0.04),
  ...hoof([1.11, 0.25, 0.17], [1.21, 0.25, -0.05]),
];
const FORE_RAISED: Form[] = [
  ...limb([[1.45, -0.26, 1.95, 0.24], [1.72, -0.27, 1.68, 0.18], [2.04, -0.27, 1.49, 0.115], [2.2, -0.27, 1.39, 0.1], [2.14, -0.26, 1.18, 0.072], [2.02, -0.25, 0.95, 0.066]] as Ball[], 0.12, {}, 0.05),
  cone([2.12, -0.27, 1.34], [1.94, -0.25, 0.96], 0.05, 0.04, 0.05),
  egg([1.98, -0.25, 0.89], [0.085, 0.082, 0.09], 0.04), cone([1.97, -0.25, 0.87], [1.86, -0.25, 0.76], 0.068, 0.066, 0.04),
  ...hoof([1.88, -0.25, 0.77], [1.76, -0.25, 0.61]),
];
const strands = (_u: number, v: number, h: number): number => 0.014 * Math.sin(38 * v + 5 * h) + 0.01 * Math.sin(61 * v - 7 * h);
const TAIL: Form[] = limb([[-0.86, 0, 2.42, 0.1], [-1.08, 0.01, 2.46, 0.1], [-1.25, 0.02, 2.36, 0.13], [-1.33, 0.02, 2.16, 0.155], [-1.29, 0.02, 1.75, 0.15], [-1.27, 0.02, 1.4, 0.115], [-1.38, 0.01, 1.08, 0.03]] as Ball[],
  0.05, { flat: 0.85, bump: strands }, 0.04);

const POLL: P3 = [2.27, -0.05, 3.35], HEAD_TURN = -0.3;
/** The horse's head as it looks straight ahead, before it is turned. */
const HEAD_STRAIGHT: Form[] = [
  cone([2.32, -0.05, 3.3], [2.45, -0.05, 3.06], 0.165, 0.15, 0.08, { flat: 0.86 }),
  ...pair((s) => egg([2.29, -0.05 + s * 0.075, 3.06], [0.17, 0.075, 0.235], 0.05, 0.12)),
  cone([2.47, -0.05, 3.22], [2.555, -0.05, 2.68], 0.105, 0.08, 0.07, { flat: 0.92 }),
  cone([2.37, -0.05, 2.95], [2.48, -0.05, 2.64], 0.12, 0.085, 0.07, { flat: 0.78 }),
  egg([2.525, -0.05, 2.59], [0.1, 0.1, 0.115], 0.06), egg([2.435, -0.05, 2.54], [0.07, 0.066, 0.06], 0.03),
  // The mouth, the nostrils, the cheek's edge, the hollow over the eyes.
  cut(cone([2.4, -0.16, 2.575], [2.4, 0.06, 2.575], 0.012, 0.012, 0.03)), cut(cone([2.52, -0.17, 2.535], [2.52, 0.07, 2.535], 0.012, 0.012, 0.03)),
  ...pair((s) => cut(egg([2.6, -0.05 + s * 0.075, 2.62], [0.026, 0.03, 0.042], 0.025))),
  ...pair((s) => cut(cone([2.4, -0.05 + s * 0.135, 3.12], [2.44, -0.05 + s * 0.12, 2.84], 0.02, 0.012, 0.05))),
  ...pair((s) => cone([2.42, -0.05 + s * 0.12, 3.27], [2.54, -0.05 + s * 0.112, 3.2], 0.028, 0.024, 0.04)),
  ...pair((s) => egg([2.485, -0.05 + s * 0.128, 3.185], [0.042, 0.026, 0.034], 0.012)),
  // Ears, hollow towards the front; the forelock.
  ...pair((s) => cone([2.32, -0.05 + s * 0.085, 3.43], [2.51, -0.05 + s * 0.11, 3.72], 0.068, 0.012, 0.03, { flat: 0.8 })),
  ...pair((s) => cut(cone([2.41, -0.05 + s * 0.09, 3.47], [2.53, -0.05 + s * 0.11, 3.66], 0.036, 0.01, 0.02, { flat: 0.7 }))),
  ...[-0.05, 0, 0.05].flatMap((v) => limb([[2.3, -0.05 + v * 0.6, 3.5, 0.045], [2.47, -0.05 + v, 3.44, 0.04], [2.565, -0.05 + v * 1.3, 3.25, 0.015]], 0.02)),
];
const HEAD = turned(HEAD_STRAIGHT, POLL, HEAD_TURN);
const HORSE: Form[] = [...TRUNK, ...NECK, ...HIND_BACK, ...HIND_FRONT, ...FORE_STANDING, ...FORE_RAISED, ...HEAD];
/** The bridle's throat strap: the head is modelled finer than the neck, and the change lies under it. */
const inHead = (u: number, _v: number, h: number): boolean => (u - 2.2) * 0.93 + (h - 3.1) * 0.12 > 0;

/** A place on the turned head, from one on the straight head: `out` from its middle. */
const onHead = (u: number, out: number, h: number): P3 => turnedPoint([u, -0.05 + out, h], POLL, HEAD_TURN);
const BIT = { u: 2.44, out: 0.115, h: 2.62 } as const;

// --- The king ---------------------------------------------------------------------------------------------------------
const CHEST: Form[] = [egg([0.42, 0, 2.95], [0.3, 0.33, 0.26], 0.04), egg([0.53, 0, 3.2], [0.32, 0.32, 0.36], 0.1), egg([0.5, 0, 3.52], [0.3, 0.355, 0.36], 0.12)];
const BODY: Form[] = [
  // Saddle: seat, pommel, the rolled cloak under the flap.
  egg([0.48, 0, 2.76], [0.52, 0.3, 0.15], 0.02), egg([-0.02, 0, 2.8], [0.12, 0.27, 0.07], 0.05),
  cone([1.02, -0.12, 2.92], [1.02, 0.12, 2.92], 0.13, 0.13, 0.05),
  ...pair((s) => drum([1.24, s * 0.5, 2.4], [1.42, s * 0.5, 2.38], 0.07, 0.07, 0.01)),
  // Trunk: hips, belly, chest, shoulders, collar.
  ...CHEST,
  cone([0.4, -0.29, 3.76], [0.4, 0.29, 3.76], 0.125, 0.125, 0.1), cone([0.45, 0, 3.8], [0.48, 0, 3.98], 0.15, 0.125, 0.05),
  drum([0.462, 0, 3.86], [0.482, 0, 3.985], 0.146, 0.136, 0.01),
  // Epaulettes with their fringes, the aiguillette's knots behind.
  ...pair((s) => egg([0.39, s * 0.39, 3.86], [0.15, 0.125, 0.05], 0.015)), ...pair((s) => limb([[0.38, s * 0.3, 3.86, 0.05], [0.31, s * 0.33, 3.85, 0.046], [0.28, s * 0.34, 3.77, 0.03]], 0.04)),
  // The right arm hangs, bent a little; the hand holds the hat at the hip.
  ...limb([[0.38, 0.385, 3.72, 0.13], [0.25, 0.5, 3.32, 0.1], [0.27, 0.51, 3.2, 0.095], [0.46, 0.52, 3.0, 0.078]], 0.05), egg([0.52, 0.52, 2.94], [0.09, 0.055, 0.07], 0.02),
  drum([0.29, 0.51, 3.18], [0.4, 0.515, 3.06], 0.104, 0.096, 0.01),
  // The hat on its side against the thigh, its feathers trailing back over the wrist.
  cone([0.18, 0.56, 3.02], [0.74, 0.56, 2.98], 0.1, 0.12, 0.02, { flat: 0.42 }), cone([0.3, 0.57, 2.9], [0.8, 0.56, 2.93], 0.09, 0.05, 0.03, { flat: 0.4 }),
  ...([[0.02, 0.66, 3.3], [-0.06, 0.62, 3.2], [-0.02, 0.68, 3.1], [0.04, 0.6, 3.0], [0.12, 0.7, 3.38], [0.0, 0.56, 3.36]] as const).flatMap((tip, i) =>
    limb([[0.5, 0.6 + 0.012 * i, 3.26 - 0.03 * i, 0.05], [0.24, 0.64, (3.3 + tip[2]) / 2, 0.055], [...tip, 0.02]], 0.02)),
  // The left arm comes forward across the chest, the reins in the fist.
  ...limb([[0.42, -0.385, 3.72, 0.13], [0.58, -0.52, 3.45, 0.105], [0.66, -0.52, 3.4, 0.1], [1.02, -0.24, 3.4, 0.076]], 0.05), egg([1.1, -0.17, 3.4], [0.085, 0.07, 0.09], 0.02),
  drum([0.8, -0.41, 3.4], [0.95, -0.295, 3.4], 0.104, 0.094, 0.01),
  egg([0.18, 0, 2.94], [0.16, 0.31, 0.2], 0.06),
  // The panels that hang from the belt on the left.
  ...[0.14, 0.3, 0.46].flatMap((u, i) => limb([[u + 0.12, -0.37, 3.12, 0.06], [u + 0.04, -0.47, 2.86, 0.075], [u - 0.04, -0.54, 2.6 + 0.05 * i, 0.06]], 0.015, { flat: 0.55 })),
  // Legs: breeches, tall boots that flare at the knee, the feet out over the stirrups, spurs.
  ...pair((s) => limb([[0.46, s * 0.25, 2.92, 0.2], [0.96, s * 0.49, 2.68, 0.15]], 0.07)),
  ...pair((s) => [drum([0.99, s * 0.505, 2.78], [0.975, s * 0.53, 2.55], 0.178, 0.15, 0.012), ...limb([[0.975, s * 0.53, 2.6, 0.142], [0.965, s * 0.575, 2.2, 0.125], [0.955, s * 0.6, 1.82, 0.082], [0.95, s * 0.605, 1.7, 0.082]], 0.03)]),
  ...pair((s) => [cone([0.94, s * 0.605, 1.65], [1.16, s * 0.625, 1.64], 0.078, 0.068, 0.05), cone([1.14, s * 0.625, 1.63], [1.36, s * 0.645, 1.66], 0.07, 0.042, 0.03)]),
  ...pair((s) => drum([0.9, s * 0.605, 1.6], [0.9, s * 0.605, 1.53], 0.062, 0.068, 0.01)),
  ...pair((s) => limb([[0.88, s * 0.605, 1.66, 0.028], [0.74, s * 0.61, 1.64, 0.026], [0.69, s * 0.61, 1.65, 0.034]], 0.01)),
  // The sword's hilt.
  egg([0.86, -0.6, 3.0], [0.05, 0.07, 0.09], 0.02, -0.8), cone([0.88, -0.6, 3.03], [1.0, -0.56, 3.17], 0.035, 0.03, 0.02),
  // Stars and medals on the breast.
  ...([[-0.12, 3.62], [-0.22, 3.6], [-0.14, 3.46], [-0.24, 3.44]] as const).map(([v, h]) => { const { at } = onto(CHEST, [0.9, v, h]); return egg(at, [0.03, 0.042, 0.042], 0.008); }),
];

const NAPE: P3 = [0.47, 0, 4.0], KING_TURN = 0.26;
/** Curls in the beard and the hair round the bald crown. */
const curls = (u: number, v: number, h: number): number => 0.006 * Math.sin(95 * v + 40 * h) * Math.sin(80 * h - 50 * u);
const KING: Form[] = turned([
  cone([0.455, 0, 3.86], [0.475, 0, 4.06], 0.118, 0.108, 0.02),
  egg([0.455, 0, 4.235], [0.168, 0.13, 0.165], 0.05), egg([0.53, 0, 4.15], [0.12, 0.106, 0.15], 0.06),
  egg([0.55, 0, 4.065], [0.112, 0.112, 0.105], 0.04, 0, { bump: curls }), cone([0.6, 0, 4.055], [0.632, 0, 3.975], 0.075, 0.042, 0.035, { bump: curls }),
  ...pair((s) => egg([0.45, s * 0.098, 4.185], [0.12, 0.045, 0.085], 0.015, 0, { bump: curls })), egg([0.34, 0, 4.17], [0.06, 0.09, 0.08], 0.03, 0, { bump: curls }),
  cone([0.63, -0.055, 4.232], [0.63, 0.055, 4.232], 0.022, 0.022, 0.025), cone([0.645, 0, 4.22], [0.688, 0, 4.146], 0.014, 0.024, 0.014),
  ...pair((s) => egg([0.668, s * 0.018, 4.14], [0.016, 0.014, 0.013], 0.01)),
  ...pair((s) => cut(egg([0.66, s * 0.047, 4.196], [0.026, 0.028, 0.016], 0.014))), ...pair((s) => egg([0.628, s * 0.047, 4.194], [0.02, 0.023, 0.014], 0.004)),
  ...pair((s) => egg([0.6, s * 0.068, 4.14], [0.045, 0.03, 0.03], 0.025)),
  ...pair((s) => limb([[0.668, s * 0.012, 4.108, 0.021], [0.65, s * 0.055, 4.096, 0.021], [0.615, s * 0.1, 4.105, 0.01]], 0.006)),
  cone([0.655, -0.025, 4.082], [0.655, 0.025, 4.082], 0.012, 0.012, 0.006),
  ...pair((s) => egg([0.475, s * 0.135, 4.165], [0.026, 0.016, 0.042], 0.006)), ...pair((s) => cut(egg([0.483, s * 0.152, 4.168], [0.012, 0.008, 0.024], 0.006))),
], NAPE, KING_TURN);

// --- Straps, reins, the sword, the cloth --------------------------------------------------------------------------------
const mirrored = (points: readonly P3[]): P3[] => [...points, ...points.slice(0, -1).reverse().map(([u, v, h]): P3 => [u, -v, h])];
const ring = (at: (cos: number, sin: number) => P3, n = 14): P3[] => Array.from({ length: n + 1 }, (_v, i) => at(Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)));
const SWORD = cord([[0.84, -0.63, 3.0], [-0.38, -0.66, 1.46]], 0.075, 0.036, [0, -1, 0]);

const HOLSTERS: Form[] = pair((s) => egg([1.2, s * 0.3, 2.72], [0.2, 0.17, 0.24], 0.06));
/** The coat's skirts and the thighs they lie over. */
const HIPS: Form[] = [...CHEST, ...pair((s) => limb([[0.3, s * 0.22, 2.88, 0.2], [0.62, s * 0.36, 2.82, 0.185], [0.96, s * 0.49, 2.68, 0.15]], 0.07)), egg([0.2, 0, 2.9], [0.24, 0.42, 0.24], 0.08)];

function trappings(): Skin[] {
  const trunk = [...TRUNK, ...NECK], fist: P3 = [1.13, -0.16, 3.42];
  const bit = (s: 1 | -1): P3 => onHead(BIT.u, s * BIT.out, BIT.h);
  const head = (points: readonly P3[], width = 0.036, thick = 0.014): Skin => strap(HEAD, points.map(([u, v, h]) => onHead(u, v, h)), width, thick, 0.05);
  const side = (make: (s: 1 | -1) => Skin[]): Skin[] => ([1, -1] as const).flatMap(make);
  return [
    cloth(trunk, [[-0.17, 2.71], [1.4, 2.72]], (s) => [-0.3 + 1.73 * s, 1.9 + 0.03 * Math.sin(Math.PI * s)], 0.028, 0.014, 0.12, 30, 16),
    // The flap over the holsters, and the skirts of the coat in folds over the thighs.
    cloth([...trunk, ...HOLSTERS], [[0.98, 3.02], [1.3, 3.02]], (s) => [0.99 + 0.5 * s, 2.42 + 0.2 * s ** 3], 0.03, 0.014, 0.06, 10, 10),
    cloth(HIPS, [[0.12, 3.1], [0.76, 3.1]], (s) => [0.04 + 0.78 * s, 2.52 + 0.05 * Math.cos(9 * s) + 0.12 * s], (s, t) => 0.02 + t * (0.035 + 0.028 * Math.sin(24 * s)), 0.008, 0.03, 26, 8),
    // The badge in the cloth's corner: a wreath round a bar.
    ...side((s) => [strap(trunk, ring((c, n) => [0.06 + 0.125 * c, s * 0.6, 2.3 + 0.125 * n]), 0.045, 0.06), strap(trunk, [[-0.02, s * 0.6, 2.22], [0.14, s * 0.6, 2.38]], 0.035, 0.055)]),
    // Breastplate, with its medallion, and the girth.
    strap(trunk, mirrored([[1.4, 0.5, 2.72], [1.72, 0.42, 2.5], [1.95, 0.2, 2.3], [2.0, 0, 2.24]]), 0.055, 0.016), strap(trunk, [[2.0, 0, 2.24], [1.92, 0, 1.9], [1.7, 0, 1.55]], 0.055, 0.016),
    strap(trunk, ring((c, n) => [2.0, 0.055 * c, 2.24 + 0.055 * n], 8), 0.04, 0.03, 1), strap(trunk, mirrored([[0.86, 0.5, 1.95], [0.86, 0.36, 1.6], [0.86, 0, 1.44]]), 0.13, 0.014),
    // Bridle: throat strap over the join of head and neck, cheekpieces, browband, noseband, the bit with its shanks.
    strap(HORSE, ring((c, n) => [2.215 - 0.05 * n, -0.05 + 0.3 * c, 3.2 + 0.36 * n], 20), 0.085, 0.012, 0.06),
    ...side((s) => [head([[2.31, s * 0.16, 3.42], [2.37, s * 0.19, 3.1], [2.43, s * 0.14, 2.68]]), cord([onHead(2.455, s * 0.115, 2.7), onHead(2.4, s * 0.135, 2.45)], 0.03, 0.012, [0, s, 0])]),
    head(mirrored([[2.33, 0.19, 3.37], [2.5, 0.14, 3.34], [2.6, 0, 3.33]])), head(mirrored([[2.33, 0.16, 2.87], [2.5, 0.14, 2.87], [2.62, 0, 2.86]])),
    // Reins: one drawn over the neck on either side, one hanging in a loop on the left.
    cord([fist, [1.5, 0.23, 3.3], [1.78, 0.29, 3.17], [2.08, 0.25, 2.97], bit(1)], 0.04, 0.01, [0, 1, 0]), cord([fist, [1.5, -0.34, 3.2], [1.8, -0.42, 3.02], bit(-1)], 0.04, 0.01, [0, -1, 0]),
    cord([fist, [1.32, -0.42, 2.98], [1.56, -0.5, 2.74], [1.82, -0.47, 2.66], [2.1, -0.4, 2.62], onHead(2.4, -0.135, 2.45)], 0.04, 0.01, [0, -1, 0.2]),
    // Stirrups and their leathers.
    ...side((s) => [cord([[1.08, s * 0.6, 2.5], [1.17, s * 0.64, 1.95]], 0.04, 0.012, [0, s, 0]),
      cord([[1.19, s * 0.55, 1.565], [1.18, s * 0.545, 1.72], [1.17, s * 0.64, 1.94], [1.18, s * 0.725, 1.72], [1.19, s * 0.72, 1.565], [1.19, s * 0.55, 1.565]], 0.05, 0.012, [1, 0, 0.1])]),
    // Belt, the collar's chain, the aiguillette's cords across the breast.
    strap(CHEST, ring((c, n) => [0.5 + 0.4 * c, 0.4 * n, 3.13], 20), 0.075, 0.016), strap(BODY, mirrored([[0.5, 0.27, 3.88], [0.72, 0.17, 3.72], [0.8, 0, 3.66]]), 0.05, 0.02),
    strap(BODY, [[0.56, 0.34, 3.8], [0.76, 0.25, 3.52], [0.84, 0.08, 3.44], [0.8, -0.08, 3.62], [0.7, -0.14, 3.78]], 0.035, 0.02), strap(BODY, [[0.58, 0.32, 3.8], [0.78, 0.17, 3.6], [0.82, 0.02, 3.56], [0.78, -0.08, 3.68]], 0.03, 0.02),
    SWORD,
  ];
}

let near: Skin | undefined, far: Skin | undefined;
/** Where the legs are thin enough to want finer cells than the trunk. */
const LEG_TOP = 1.5;
/**
 * The group as it is seen close to. Each piece in cells to suit it, from 5.5 cm on the horse's flanks to 1.7 cm on the
 * king's face; where cells of two sizes meet they overlap by a few centimetres on the same surface. Made once.
 */
export function edwardNear(): Skin {
  return near ??= together([
    modelled(HORSE, 0.055, (u, v, h) => h > LEG_TOP - 0.03 && !inHead(u - 0.06, v, h)), modelled(HORSE, 0.036, (_u, _v, h) => h < LEG_TOP + 0.03),
    modelled(HORSE, 0.025, (u, v, h) => h > LEG_TOP && inHead(u + 0.02, v, h)), modelled(TAIL, 0.036), modelled(MANE, 0.034),
    modelled(BODY, 0.037), modelled(KING, 0.0175), ...trappings(),
  ]);
}
/** The same forms in cells of 9 cm, for the simplified body and the one people bump into. */
export function edwardFar(): Skin {
  return far ??= together([modelled([...HORSE, ...TAIL, ...HOLSTERS, ...BODY, ...KING], 0.09), SWORD]);
}
/** From the hooves to the crown of the king's head (m). */
export const EDWARD_HEIGHT = 4.4;
