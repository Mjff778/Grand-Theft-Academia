import type { RoofPart } from '../../appearance/profile.ts';
import { about, bayOf, lid } from './baldwin-north-end.ts';
import type { Half } from './baldwin-north-halves.ts';
import type { Bay } from './baldwin-north-end-plan.ts';
import type { AB } from './baldwin-north-plan.ts';
import { bar, nearOnly, painted, stroke, type Pt, type Side } from './baldwin-north-pieces.ts';
import { lowRoof } from './baldwin-south-east.ts';
import { wireFence } from './baldwin-south-pieces.ts';

export const TILES = '#5d6063', LINE = '#494c4f', BOARD = '#c3c3bd', GUTTER = '#b5b4ad', GREEN_WIRE = '#3f6b58';

export const bayWindows = (h: Half, Y: Bay, p: number, q: number, y0: number, y1: number, o: Parameters<Half['headed']>[5] & { side: number }): RoofPart[] => {
  const bay = bayOf(h, Y); return [...h.headed(bay.mid, h.X(p), h.X(q), y0, y1, o), ...h.headed(bay.near, ...about(bay.near, o.side), y0 + 0.02, y1 - 0.06, o), ...h.headed(bay.far, ...about(bay.far, o.side), y0 + 0.02, y1 - 0.06, o)];
};
export const lowPorch = (h: Half, d0: number, d1: number, P: { b: number; low: number; high: number }, wall: number, o: { hip0?: number; hip1?: number; tiles?: string } = {}): RoofPart[] =>
  lid(h, { d0, d1, edge: P.b, wall, low: P.low, high: P.high, hip0: o.hip0, hip1: o.hip1, tiles: o.tiles ?? '#55524d', line: '#45423e', trim: BOARD, fascia: 0.15, gutter: '#c1c1ba', slates: 0.4 });
export const flatWing = (h: Half, d0: number, d1: number, b: number, back: number, top: number): RoofPart[] => lowRoof(h, d0, d1, b, back + 0.2, top + 0.05, '#3c3f43', '#a9a8a1');
export const greenFence = (h: Half, path: readonly AB[], y = 1.05): RoofPart[] => wireFence(h.K, path.map(([d, b]): AB => [h.X(d), b]), y, GREEN_WIRE);
export const cooler = (S: Side, p: number, q: number, y0: number, y1: number, out: number): RoofPart[] => {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), F = S.F; return nearOnly([bar(F, s0, s1, y0, y1, out, '#a5a49d'), ...painted(F, [[[s0 + 0.05, y0 + 0.05], [s1 - 0.05, y0 + 0.05], [s1 - 0.05, y1 - 0.05], [s0 + 0.05, y1 - 0.05]]] as Pt[][], '#5f615f', out + 0.005), ...painted(F, [0.3, 0.55, 0.8].map((v) => stroke([s0 + 0.05, y0 + (y1 - y0) * v, s1 - 0.05, y0 + (y1 - y0) * v, 0.02, 0.02])), '#a5a49d', out + 0.012)]);
};
