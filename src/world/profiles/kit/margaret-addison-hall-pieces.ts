import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import { at3, type Side } from './margaret-addison-hall-plan.ts';

export const BRICK = '#735847', MORTAR = '#8c7a6b', CONCRETE = '#baab95', PANEL = '#b6a793', FRAME = '#3d352e', GRILLE = '#7b7466', KERB = '#a9a297', STEEL = '#8f9294', IRON = '#17181a', LINING = '#b5b1bb';

export const course = (path: LocalXZ[], y0: number, y1: number, depth: number, colour: string, closed = true): RoofPart =>
  ({ type: 'wallCourse', path, y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), depth, colour, ...(colour === BRICK ? { surface: 'brick' as const, mortar: MORTAR } : {}), ...(closed ? {} : { closed: false }) });
export const bar = (S: Side, u0: number, u1: number, y0: number, y1: number, o0: number, o1: number, colour: string): RoofPart & { type: 'crystal' } =>
  ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => [at3(S, u0, o0, y), at3(S, u1, o0, y), at3(S, u1, o1, y), at3(S, u0, o1, y)]) });
export const picket = (S: Side, u: number, o: number, y0: number, y1: number, w: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => [at3(S, u - w / 2, o + w / 2, y), at3(S, u + w / 2, o + w / 2, y), at3(S, u, o - w / 2, y)]) });
export const strip = (S: Side, u0: number, u1: number, o0: number, o1: number, y0: number, y1: number, colour: string, step = 0.8): RoofPart =>
  ({ type: 'block', outline: [...S.path(u0, u1, o0, step), ...S.path(u0, u1, o1, step).reverse()], y: y0, height: +(y1 - y0).toFixed(3), colour });
export const pane = (S: Side, u0: number, u1: number, y0: number, y1: number, o: number, lights: readonly number[], glass: string): StripWindow =>
  ({ left: S.at(u0, o), right: S.at(u1, o), y: y0, height: +(y1 - y0).toFixed(3), lights, glass });
