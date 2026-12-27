import type { LocalXZ } from '../../appearance/profile.ts';
import type { UV } from './massey-college-plan.ts';
import { packGrid } from './pack-grid.ts';

const CENTRE = [-146.4028282828291, -202.51954545454655] as const, ORIGIN = [-4.199, 14.323] as const;
const GRID = packGrid(16.4, [...CENTRE]);
export const uv = (u: number, v: number): LocalXZ => GRID.at(u - ORIGIN[0], v - ORIGIN[1]);
export const corner = ([u, v]: UV): LocalXZ => GRID.corner(u - ORIGIN[0], v - ORIGIN[1]);

export interface Slab { u0: number; v0: number; u1: number; v1: number; top: number }
export const LOW = { n: { u0: -6.3, v0: 13.5, u1: -2.6, v1: 14.7, top: 9.4 }, e: { u0: -2.4, v0: 14.95, u1: -1.5, v1: 18.1, top: 9.2 }, s: { u0: -6, v0: 18.5, u1: -1.9, v1: 19.5, top: 10.7 }, w: { u0: -7, v0: 15.1, u1: -6.1, v1: 18.9, top: 9.5 } } as const satisfies Record<string, Slab>;
export const HIGH = { n: { u0: -4.9, v0: 14.95, u1: -2.7, v1: 15.7, top: 17.3 }, e: { u0: -3.4, v0: 16.05, u1: -2.7, v1: 18.4, top: 17.1 }, s: { u0: -5.75, v0: 17.7, u1: -3.75, v1: 18.4, top: 16.4 }, w: { u0: -5.95, v0: 15, u1: -5.25, v1: 17.35, top: 16.2 } } as const satisfies Record<string, Slab>;
export const CORE = { low: { u0: -6.1, v0: 14.7, u1: -2.4, v1: 18.5, top: 9 }, high: { u0: -5.25, v0: 15.7, u1: -3.4, v1: 17.7, top: 15.4 } } as const satisfies Record<string, Slab>;
export const outline = ({ u0, v0, u1, v1 }: Slab): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const SLABS: readonly Slab[] = [...Object.values(HIGH), CORE.high, ...Object.values(LOW), CORE.low];
