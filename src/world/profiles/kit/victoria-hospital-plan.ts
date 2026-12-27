import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';

export const P = rotatedPlan(16.7);
export const rect = (a0: number, a1: number, b0: number, b1: number): LocalXZ[] => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];

export const FRONT = -20.2;
export const RECESS = -18;
export const BACK = -11.5;

export const PAVILION_W = rect(-22.7, -15.2, FRONT, BACK);
export const PAVILION_E = rect(15.6, 23.05, FRONT, BACK);
export const CENTRE = rect(-6.7, 6.9, FRONT, BACK);
export const RECESS_W = rect(-15.2, -6.7, RECESS, BACK);
export const RECESS_E = rect(6.9, 15.6, RECESS, BACK);
export const BODY: LocalXZ[] = [P(-22.75, BACK), P(23.5, BACK), P(23.3, 12.2), P(-21.9, 8), P(-23.2, 8)];
export const ADDITION: LocalXZ[] = [
  P(-21.9, 8), P(23.3, 12.2), P(20.9, 12.2), P(20.8, 13), P(22.1, 13.1), P(22, 21.8), P(-19.2, 21.8), P(-22.1, 21.7),
];

export const TOPS = { pavilion: 19.6, centre: 16.3, recess: 15, body: 17.6, addition: 32 } as const;
