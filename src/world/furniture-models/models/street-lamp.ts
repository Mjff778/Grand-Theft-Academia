/**
 * The common street light: a tapered round steel pole bolted down on a flange, an arm that rises a little and a
 * slim LED cobra head. The LED panel itself is the street lights' (street-lights.ts), at FURNITURE_DIMS.streetLamp.
 */
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import { GALVANISED } from '../finishes.ts';
import type { FurnitureModel } from '../model.ts';
import { bar, box, merged, rect, round, sweep, turned, type Finish, type Vec3 } from '../shapes.ts';

const { headY, reach, foot } = FURNITURE_DIMS.streetLamp;
/** The pole's top, and its radius at the ground and there. */
const TOP = 8.55, R0 = 0.105, R1 = 0.062;
const HEAD: Finish = { colour: '#868b8f', roughness: 0.45, metalness: 0.3 };
const SEAM: Finish = { colour: '#5c6063', roughness: 0.7, metalness: 0.3 };

/** The arm, from inside the pole out to the head's neck. */
const ARM: readonly Vec3[] = [
  [0, 8.22, 0], [0, 8.34, -0.12], [0, 8.46, -0.34], [0, 8.56, -0.66], [0, 8.625, -1.05], [0, 8.655, -1.45], [0, 8.66, -1.9],
];

/** The head along its length: how far out, how wide and how high. Its underside is flat, at the lamp's height. */
const RINGS: readonly (readonly [out: number, width: number, height: number])[] = [
  [-0.46, 0.085, 0.085], [-0.4, 0.12, 0.095], [-0.3, 0.25, 0.1], [-0.18, 0.31, 0.095], [0.16, 0.31, 0.08], [0.3, 0.27, 0.065], [0.36, 0.18, 0.045],
];

function head(sides: 'near' | 'far', grow: number) {
  const rings = sides === 'near' ? RINGS : [RINGS[0]!, RINGS[3]!, RINGS[6]!];
  return sweep(
    rings.map(([out, , height]): Vec3 => [0, headY + 0.008 + (height * grow) / 2, -reach - out]),
    rect(1, 1, sides === 'near' ? 0.24 : 0), HEAD, { side: [1, 0, 0], scale: rings.map(([, w, h]) => [w * grow, h * grow]) },
  );
}

export default function streetLamp(): FurnitureModel {
  const bolts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) =>
    bar([sx! * foot * 0.37, 0.02, sz! * foot * 0.37], [sx! * foot * 0.37, 0.065, sz! * foot * 0.37], 0.019, 0.019, 6, SEAM, 'end'));
  const near = merged([
    sweep([[0, -0.1, 0], [0, 0.03, 0]], rect(foot, foot, 0.03), GALVANISED, { caps: 'end' }),
    ...bolts,
    // The foot's weld collar, the pole, its cap.
    turned([[R0 + 0.035, 0.03], [R0 + 0.03, 0.075], [R0 + 0.002, 0.1]], 14, GALVANISED),
    bar([0, 0.03, 0], [0, TOP, 0], R0, R1, 14, GALVANISED),
    turned([[R1 + 0.006, TOP - 0.05], [R1 + 0.006, TOP], [R1 * 0.75, TOP + 0.035], [0, TOP + 0.05]], 14, GALVANISED),
    // The hand-hole's cover, on the side away from the road, in its darker seam.
    box([0, 0.62, R0 - 0.008], [0.112, 0.262, 0.02], SEAM, ['-z']),
    box([0, 0.62, R0 - 0.002], [0.098, 0.248, 0.02], GALVANISED, ['-z']),
    // Where the arm is clamped to the pole.
    bar([0, 8.12, 0], [0, 8.34, 0], R1 + 0.016, R1 + 0.016, 14, SEAM, 'both'),
    sweep(ARM, round(1, 8), GALVANISED, { side: [1, 0, 0], caps: 'none', scale: ARM.map((_, i) => { const r = 0.042 - i * 0.0018; return [r * 1.15, r]; }) }),
    head('near', 1),
    // The light sensor on its back.
    turned([[0.04, headY + 0.09], [0.04, headY + 0.135], [0.03, headY + 0.15], [0, headY + 0.152]], 8, { colour: '#3a4148', roughness: 0.3 }).translate(0, 0, -reach + 0.14),
  ]);
  // As thick as the full body, which it takes over from: the posts' material thickens both with distance.
  const far = merged([
    bar([0, -0.1, 0], [0, TOP, 0], R0, R1, 7, GALVANISED),
    sweep([ARM[0]!, ARM[3]!, ARM[6]!], round(1, 4, 0.5), GALVANISED, { side: [1, 0, 0], caps: 'none', scale: [0, 3, 6].map((i) => { const r = 0.042 - i * 0.0018; return [r * 1.15, r]; }) }),
    head('far', 1),
  ]);
  // Wide enough to cover a texel of the shadow map.
  const caster = merged([
    bar([0, -0.1, 0], [0, TOP, 0], 0.13, 0.1, 4, GALVANISED),
    sweep([ARM[0]!, ARM[3]!, ARM[6]!], round(0.09, 3), GALVANISED, { side: [1, 0, 0], caps: 'none' }),
    box([0, headY + 0.05, -reach], [0.34, 0.09, 0.75], HEAD),
  ]);
  return { near, far, caster, tints: [] };
}
