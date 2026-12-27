import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';

const plan = rotatedPlan(16.3);
export const auraAt = plan;
export const auraTowerAt = (a: number, b: number): LocalXZ => plan(a - 15.73, b + 0.72);
export const GERRARD = (a: number): number => Math.round((29.4 + 0.0292 * a) * 100) / 100;
export const SHAFT: readonly [number, number][] = [
  [1.5, -29.5], [10, -31.4], [13, -32.9], [16, -32.9], [19, -31], [26, -28.6], [30, -20], [31.4, -9], [30.2, 2], [26.6, 11], [21, 17], [1.5, 17],
];
