import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { range, type Side } from './baldwin-north-pieces.ts';
import { face, panes, type Face, type Light } from './shop-walls.ts';
import type { Lot } from './baldwin-north-plan.ts';

export interface Rows { w: number; h: number; every: number; floor: number; sill: number; start?: number; surface?: WallSurface; mortar?: string; out?: number }
export const sheet = (S: Side, s0: number, s1: number, y0: number, y1: number, o: Rows, colour: string): RoofPart => ({
  type: 'windowGrid', left: S.F.at(s0, o.out ?? 0.12), right: S.F.at(s1, o.out ?? 0.12), y: y0, height: +(y1 - y0).toFixed(2), width: o.w, tall: o.h, spacing: o.every, floor: o.floor, sill: o.sill, colour,
  ...(o.start === undefined ? {} : { start: o.start }), ...(o.surface ? { surface: o.surface } : {}), ...(o.mortar ? { mortar: o.mortar } : {}),
});
export const band = (S: Side, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, o: { surface?: WallSurface; mortar?: string; closed?: boolean } = {}): RoofPart => ({
  type: 'wallCourse', path: [S.F.at(s0, out), S.F.at(s1, out)], y: +y0.toFixed(2), height: +(y1 - y0).toFixed(2), depth: out + 0.05, colour, ...(o.surface ? { surface: o.surface } : {}), ...(o.mortar ? { mortar: o.mortar } : {}), closed: o.closed ?? true,
});
export const ribbon = (S: Side, s0: number, s1: number, y0: number, y1: number, n: number, frame: string, glass: string, out = 0.14): RoofPart => panes(S.F, [[(s0 + s1) / 2, s1 - s0, y0, y1] as Light], frame, glass, range(n).map(() => 1), out);
export const plate = ({ ab }: Pick<Lot, 'ab'>, a0: number, a1: number, b: number): Face => face(ab(a0, b), ab(a1, b), ab((a0 + a1) / 2, b - 2));
export const len = (S: Side): number => S.F.length;
