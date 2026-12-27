import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { ab, corner, DEG, side, type AB } from './gilson-house-plan.ts';
import { joinery, outer, piecesOn } from './newman-centre-pieces.ts';

export const { at3, hull, prism, slab, slates, fence } = piecesOn({ ab, side });
export type P = readonly [a: number, b: number, y: number];

export const BRICK = '#614039', MORTAR = '#715750', HEADS = '#523631';
export const BROWNSTONE = '#74503f', ROCK = '#bcab9b', ROCK_JOINT = '#8f8273', CHIP = '#cdbbaa';
export const SLATE = '#3a3e43', SLATE_LINE = '#2c3034', RIDGE = '#33373b', LEAD = '#5d6164';
export const EAVES = '#26282b', CREAM = '#c3b093', SOFFIT = '#c9aea8', STUCCO = '#d8cda9';
export const SAND = '#b59d7d', BOARDS = '#d3c29c', SHINGLE = '#4b4844';
export const SASH = '#e2ddd0', GLASS = '#2f363d', TAN = '#a59a7c', DARK = '#25211f';
export const BOARD = '#a38c80', TREAD = '#ab9487', RAIL = '#5e3630', WORN = '#4a4442';

const rot = (a: number, b: number): LocalXZ => { const t = (DEG * Math.PI) / 180; return [a * Math.cos(t) + b * Math.sin(t), b * Math.cos(t) - a * Math.sin(t)]; };
export function course(path: readonly AB[], y0: number, y1: number, out: number, colour: string, surface?: WallSurface, mortar?: string, o: { depth?: number; closed?: boolean } = {}): RoofPart {
  const off = outer(path, out);
  return {
    type: 'wallCourse', y: y0, height: y1 - y0, depth: o.depth ?? out + 0.12, colour, ...(surface ? { surface } : {}), ...(mortar ? { mortar } : {}), closed: o.closed ?? true,
    path: path.map((p, i): LocalXZ => { const c = corner(...p), d = rot(off[i]![0] - p[0], off[i]![1] - p[1]); return [c[0] + d[0], c[1] + d[1]]; }),
  };
}
export const SASHES = joinery(SASH, GLASS, { bar: 0.1, deep: 0.1, out: 0.05 });
