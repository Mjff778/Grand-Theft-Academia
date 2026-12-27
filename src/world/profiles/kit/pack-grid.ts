import type { LocalXZ } from '../../appearance/profile.ts';
import { rotatedPlan } from './rotated-plan.ts';
import { face, type Face } from './stonework.ts';

export interface PackGrid {
  at(a: number, b: number): LocalXZ;
  corner(a: number, b: number): LocalXZ;
  wall(left: readonly [a: number, b: number], right: readonly [a: number, b: number], inside: readonly [a: number, b: number]): Face;
}
export function packGrid(deg: number, centre: LocalXZ): PackGrid {
  const at = rotatedPlan(deg);
  const corner = (a: number, b: number): LocalXZ => { const p = at(a, b); return [Math.round((p[0] + centre[0]) * 10) / 10 - centre[0], Math.round((p[1] + centre[1]) * 10) / 10 - centre[1]]; };
  return { at, corner, wall: (l, r, i) => face(corner(...l), corner(...r), at(...i)) };
}
