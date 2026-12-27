import { rotatedPlan } from './rotated-plan.ts';

export const at = rotatedPlan(16.65);
export const TOWER = { nw: [-12.4, -21], ne: [10.4, -31.7], se: [10.4, 4.1], sw: [-12.4, 14.8] } as const;
export const FRONT = { north: [13.6, -32], bend: [13.6, 15.3], corner: [8, 36.8], door: [3.6, 40.6], lane: [-16.6, 40.6] } as const;
export const GLASS = { west: -10.8, east: 12.6, north: -37.8, back: 11.4, south: -8 } as const;
export const TOP = { roof: 161, westRoof: 154.5, podium: 9.4, glass: 12.7 } as const;
