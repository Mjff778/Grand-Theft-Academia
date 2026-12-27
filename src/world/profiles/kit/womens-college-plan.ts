import { rotatedPlan } from './rotated-plan.ts';

export const at = rotatedPlan(16.4);
export const PLAN = {
  west: -36.4, mid: 2.4, east: 39.8,
  north: -33.5, inner: -5.4, south: 43.6,
  atrium: -34.8, atriumSouth: 14,
  tower: [-36.4, -29, 10, 20.2],
  wing: [-28, 39.2],
  box: [-37.9, -25, 29.3, 42.2],
  foot: [-35.9, 40.2],
  core: [1.7, 6.9, -4, 8.4],
} as const;
export const TOP = { slab: 50, block: 45.6, core: 58.4, plant: 54, yard: 45.6, atrium: 16, wing: 12.6, tower: 18.7, box: 15, boxFoot: 5.2, canopy: 6.9, porch: 6.1 } as const;
