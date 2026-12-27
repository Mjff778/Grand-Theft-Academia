/** People as one bumps into them (design doc 5.22.4): an upright post, lower when they sit. */
import type { MoverShape, PostSolid } from '../world/api.ts';
import type { MotionId } from './motion-format.ts';

type Post = Extract<MoverShape, { shape: 'post' }>;
export const STANDING: Post = { shape: 'post', radius: 0.25, height: 1.75 };
const ON_A_SEAT: Post = { shape: 'post', radius: 0.3, height: 1.3 };
const ON_THE_GROUND: Post = { shape: 'post', radius: 0.4, height: 0.9 };

/** The post of somebody who does this. */
export function postOf(motion: MotionId): Post {
  if (motion.startsWith('sit') || motion === 'lounge') return ON_A_SEAT;
  return motion.startsWith('ground') || motion === 'knees' ? ON_THE_GROUND : STANDING;
}

/** Somebody who stands there for good. */
export const standingAt = (x: number, y: number, z: number): PostSolid => ({ ...STANDING, x, y, z });
