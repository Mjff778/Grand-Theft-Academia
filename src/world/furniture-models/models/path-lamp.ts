/**
 * The campus path lamp: a black cast post on a stepped foot, its shaft fluted, under an acorn lantern with a cap and a
 * finial. The acorn's glass is the street lights' (street-lights.ts), about FURNITURE_DIMS.pathLamp.headY.
 */
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import { BLACK_PAINT } from '../finishes.ts';
import type { FurnitureModel } from '../model.ts';
import { bar, fluted, merged, sweep, turned } from '../shapes.ts';

const { headY, foot } = FURNITURE_DIMS.pathLamp;
const R = foot / 2;

export default function pathLamp(): FurnitureModel {
  const y = headY;
  const near = merged([
    turned([
      [R, -0.08], [R, 0.07], [R, 0.07], [R - 0.012, 0.085], [R - 0.03, 0.09], [R - 0.03, 0.09],
      [R - 0.045, 0.16], [R - 0.058, 0.42], [R - 0.058, 0.42], [R - 0.045, 0.44], [R - 0.085, 0.5], [R - 0.105, 0.62],
    ], 10, BLACK_PAINT),
    turned([[0.06, 0.6], [0.076, 0.63], [0.06, 0.66]], 10, BLACK_PAINT),
    sweep([[0, 0.6, 0], [0, y - 0.42, 0]], fluted(0.056, 0.009, 10), BLACK_PAINT, { caps: 'none', scale: [[1, 1], [0.82, 0.82]] }),
    // The collar and the cup the glass stands in.
    turned([[0.046, y - 0.5], [0.066, y - 0.475], [0.048, y - 0.45], [0.06, y - 0.4], [0.11, y - 0.31], [0.146, y - 0.29], [0.146, y - 0.29], [0.146, y - 0.245], [0.146, y - 0.245], [0.1, y - 0.24]], 10, BLACK_PAINT),
    // The cap and its finial.
    turned([[0.12, y + 0.18], [0.162, y + 0.175], [0.162, y + 0.175], [0.165, y + 0.2], [0.14, y + 0.265], [0.08, y + 0.315], [0.034, y + 0.335], [0.024, y + 0.365], [0.034, y + 0.39], [0.018, y + 0.43], [0, y + 0.47]], 10, BLACK_PAINT),
  ]);
  // As thick as the full body, which it takes over from: the posts' material thickens both with distance.
  const far = merged([
    turned([[R - 0.03, -0.08], [0.07, 0.6], [0.046, y - 0.42], [0.146, y - 0.27]], 6, BLACK_PAINT),
    turned([[0.162, y + 0.18], [0, y + 0.45]], 6, BLACK_PAINT),
  ]);
  const caster = merged([
    bar([0, -0.08, 0], [0, y - 0.25, 0], 0.11, 0.09, 4, BLACK_PAINT),
    bar([0, y - 0.25, 0], [0, y + 0.3, 0], 0.18, 0.15, 4, BLACK_PAINT, 'both'),
  ]);
  return { near, far, caster, tints: [] };
}
