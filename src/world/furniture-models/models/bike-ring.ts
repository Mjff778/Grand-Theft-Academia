/**
 * The post and ring: a steel post with a cast ring round it at lock height. The bikes stand along x, beside the
 * ring.
 */
import type { FurnitureModel } from '../model.ts';
import { merged, round, sweep, turned, bar, type Finish, type Vec3 } from '../shapes.ts';

const POST: Finish = { colour: '#ffffff', roughness: 0.46, metalness: 0.4, tint: 1 };
const CAST: Finish = { colour: '#a3a7a8', roughness: 0.55, metalness: 0.45 };
const RING_Y = 0.66, RING_R = 0.215;

const circle = (n: number): Vec3[] => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return [Math.cos(a) * RING_R, RING_Y + Math.sin(a) * RING_R, 0]; });

export default function bikeRing(): FurnitureModel {
  return {
    near: merged([
      turned([
        [0.085, -0.08], [0.085, 0.008], [0.085, 0.008], [0.042, 0.016], [0.035, 0.04], [0.035, 0.95], [0.035, 0.95],
        [0.038, 0.96], [0.03, 0.99], [0, 1.002],
      ], 10, POST),
      // The collar that clamps the ring to the post, over it and under it.
      ...[RING_Y - RING_R, RING_Y + RING_R].map((y) => bar([0, y - 0.035, 0], [0, y + 0.035, 0], 0.044, 0.044, 10, CAST, 'both')),
      sweep(circle(16), round(0.018, 6), CAST, { side: [0, 0, 1], closed: true }),
    ]),
    far: merged([
      bar([0, -0.08, 0], [0, 1, 0], 0.042, 0.042, 4, POST, 'end'),
      sweep(circle(8), round(0.023, 3), CAST, { side: [0, 0, 1], closed: true }),
    ]),
    caster: null,
    tints: ['#1b1d1f', '#8f9598', '#1b1d1f'],
  };
}
