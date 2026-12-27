/**
 * A park bench: hardwood slats bolted to two black cast-iron ends with armrests. The sitter looks along -z.
 */
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import { BLACK_PAINT, WOOD } from '../finishes.ts';
import type { FurnitureModel } from '../model.ts';
import { box, merged, rect, slat, sweep, type Vec3 } from '../shapes.ts';

const { length } = FURNITURE_DIMS.bench;
/** Slats as (y, z, tilt, width): five on the seat, dished a little, the front one rolled over the edge, and four up the back. */
const SEAT: readonly (readonly [y: number, z: number, tilt: number, width: number])[] = [
  [0.425, -0.262, -0.42, 0.06], [0.444, -0.188, -0.05, 0.075], [0.441, -0.102, 0.06, 0.075], [0.435, -0.016, 0.08, 0.075], [0.43, 0.07, 0.04, 0.075],
];
const BACK: typeof SEAT = [[0.508, 0.17, -1.33, 0.085], [0.607, 0.196, -1.31, 0.085], [0.706, 0.224, -1.29, 0.085], [0.803, 0.254, -1.27, 0.08]];
const THICK = 0.034;

/** One cast end at x = 0: the front leg running up into the armrest, the back leg into the back, the rail under the seat. */
function end(): ReturnType<typeof merged> {
  const side: Vec3 = [1, 0, 0], iron = rect(0.05, 0.028);
  return merged([
    sweep([[0, -0.06, -0.3], [0, 0.02, -0.285], [0, 0.22, -0.225], [0, 0.4, -0.235], [0, 0.56, -0.29], [0, 0.635, -0.265], [0, 0.655, -0.2], [0, 0.65, 0.02], [0, 0.63, 0.2]], iron, BLACK_PAINT, { side }),
    sweep([[0, -0.06, 0.32], [0, 0.02, 0.3], [0, 0.24, 0.2], [0, 0.42, 0.145], [0, 0.5, 0.185], [0, 0.85, 0.295]], iron, BLACK_PAINT, { side }),
    sweep([[0, 0.395, -0.24], [0, 0.418, -0.12], [0, 0.404, 0.15]], iron, BLACK_PAINT, { side, caps: 'none' }),
    sweep([[0, 0.2, -0.225], [0, 0.26, -0.02], [0, 0.23, 0.2]], rect(0.03, 0.022), BLACK_PAINT, { side, caps: 'none' }),
  ]);
}

export default function bench(): FurnitureModel {
  const slats = [...SEAT, ...BACK].map(([y, z, tilt, width]) => slat([0, y, z], length, width, THICK, tilt, 0.008, WOOD));
  const near = merged([...slats, end().translate(-length / 2 + 0.16, 0, 0), end().translate(length / 2 - 0.16, 0, 0)]);
  const leg = (x: number) => [
    box([x, 0.2, -0.24], [0.06, 0.48, 0.05], BLACK_PAINT, ['+y', '-y']), box([x, 0.2, 0.21], [0.06, 0.48, 0.05], BLACK_PAINT, ['+y', '-y']),
    box([x, 0.645, -0.03], [0.06, 0.035, 0.46], BLACK_PAINT, ['+z']),
  ];
  const boards = (trim: readonly string[]) => [
    box([0, 0.43, -0.09], [length, 0.045, 0.4], WOOD, trim),
    // The back's two pairs of slats, with the light between them.
    box([0, 0, 0], [length, 0.17, 0.04], WOOD, trim).rotateX(0.28).translate(0, 0.56, 0.183),
    box([0, 0, 0], [length, 0.17, 0.04], WOOD, trim).rotateX(0.28).translate(0, 0.755, 0.241),
  ];
  const far = merged([...boards([]), ...leg(-length / 2 + 0.16), ...leg(length / 2 - 0.16)]);
  const caster = merged([...boards([]), ...[-1, 1].map((s) => box([s * (length / 2 - 0.16), 0.32, -0.02], [0.1, 0.7, 0.5], BLACK_PAINT, ['-y']))]);
  return { near, far, caster, tints: [] };
}
