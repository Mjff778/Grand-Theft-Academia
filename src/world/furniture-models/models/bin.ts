/**
 * The street bin: a dark grey moulded box with a rounded top, two hooded openings toward the path: litter on one
 * side, recycling, with its blue label, on the other.
 */
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import type { FurnitureModel } from '../model.ts';
import { box, merged, rect, slat, sweep, type Finish, type Vec3 } from '../shapes.ts';

const { length, depth } = FURNITURE_DIMS.bin;
const BODY: Finish = { colour: '#4a5055', roughness: 0.48 };
const DARK: Finish = { colour: '#1c1f21', roughness: 0.75 };
const HOLE: Finish = { colour: '#050505', roughness: 1 };
const BLUE: Finish = { colour: '#1d5f9e', roughness: 0.4 };
const GREY: Finish = { colour: '#b9bdbf', roughness: 0.4 };
const FRONT = -depth / 2;

/** Up the body: height, and the size there. */
const RINGS: readonly (readonly [y: number, width: number, depth: number])[] = [
  [0.07, length - 0.03, depth - 0.03], [0.11, length, depth], [0.9, length, depth], [1.06, length, depth - 0.02],
  [1.14, length - 0.04, depth - 0.07], [1.195, length - 0.12, depth - 0.18], [1.22, length - 0.26, depth - 0.34],
];

function shell(rings: typeof RINGS, bevel: number) {
  return sweep(rings.map(([y]): Vec3 => [0, y, 0]), rect(1, 1, bevel), BODY, { side: [1, 0, 0], caps: 'end', scale: rings.map(([, w, d]) => [w, d]) });
}

export default function bin(): FurnitureModel {
  const opening = (x: number, label: Finish) => [
    box([x, 0.95, FRONT - 0.001], [0.235, 0.135, 0.012], DARK, ['+z']),
    box([x, 0.94, FRONT - 0.008], [0.2, 0.095, 0.004], HOLE, ['+z']),
    // The hood over it, and the label under it.
    slat([x, 1.012, FRONT - 0.032], 0.235, 0.085, 0.014, 0.35, 0.004, DARK),
    box([x, 0.79, FRONT - 0.001], [0.2, 0.12, 0.008], label, ['+z']),
  ];
  const near = merged([
    box([0, 0.02, 0], [length - 0.08, 0.14, depth - 0.08], DARK, ['+y', '-y']),
    shell(RINGS, 0.085),
    ...opening(-0.15, GREY), ...opening(0.15, BLUE),
    // The two doors the bags come out of: the seams round them and their locks.
    box([0, 0.42, FRONT + 0.002], [0.012, 0.56, 0.012], DARK, ['+z']),
    box([0, 0.7, FRONT + 0.002], [length - 0.1, 0.012, 0.012], DARK, ['+z']),
    box([0, 0.14, FRONT + 0.002], [length - 0.1, 0.012, 0.012], DARK, ['+z']),
    box([-0.05, 0.5, FRONT - 0.002], [0.026, 0.05, 0.012], GREY, ['+z']), box([0.05, 0.5, FRONT - 0.002], [0.026, 0.05, 0.012], GREY, ['+z']),
  ]);
  const far = merged([
    shell([[0.0, length - 0.02, depth - 0.02], [1.06, length, depth], [1.21, length - 0.2, depth - 0.26]], 0),
    ...[-0.15, 0.15].map((x) => box([x, 0.95, FRONT - 0.003], [0.22, 0.12, 0.01], HOLE, ['+x', '-x', '+y', '-y', '+z'])),
    box([0.15, 0.79, FRONT - 0.003], [0.2, 0.12, 0.01], BLUE, ['+x', '-x', '+y', '-y', '+z']),
  ]);
  const caster = merged([box([0, 0.58, 0], [length, 1.22, depth], BODY, ['-y'])]);
  return { near, far, caster, tints: [] };
}
