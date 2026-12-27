import type { RoofPart } from '../../appearance/profile.ts';
import { lid } from './baldwin-north-end.ts';
import { halfHouse, type Half } from './baldwin-north-halves.ts';
import { nearOnly, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { eaves, type Cover } from './baldwin-south-east.ts';
import { PAIR_105, PAIR_101, ROOF_105 } from './baldwin-south-east-plan.ts';
import { coat } from './baldwin-south-pieces.ts';

export const RED = '#6b3937', RED_SEAM = '#542b2a', PLUM = '#5a302f', SHADE = '#2b2220';
export const cottage = (house: House, party: number, k: 1 | -1, look: { brick: string; mortar: string; surface?: 'painted-brick' | 'rough-stone' }): Half => halfHouse(house, party, k, { ...look, frame: '#c4c3bc', sill: '#aba79c', surface: look.surface ?? 'painted-brick', shade: SHADE });

export const roofs = (h: Half, end: number, C: Cover, gable = false): RoofPart[] => {
  const G = PAIR_105.gable, T = PAIR_105, S = ROOF_105;
  return [
    ...h.roof(S, end, C.tiles, C.line, gable ? { open: [G.half, T.wall - 0.1] } : {}), ...eaves(h, S, gable ? G.half + 0.04 : 0, end, T.wall, C, T.back),
    ...(gable ? [...h.gableHalf(G, T.wall, 6.75, G.half - 0.1, S, { tiles: C.tiles, line: C.line, board: C.board, deep: 0.22, over: 0.42 }), h.slab(G.half - 0.1, T.wall, G.half + 0.12, T.wall + 0.45, G.foot - 0.26, G.foot - 0.06, C.board)] : []),
  ];
};
export function wing(house: House, party: number, k: 1 | -1, W: { end: number; b: number; eave: number; y: number }, C: Cover, brick: string, seam: string, kind: 'brick' | 'painted-brick' | 'siding', foot = 0): RoofPart[] {
  const r = halfHouse(house, party, k, { brick, mortar: seam, frame: '#c4c3bc', sill: false, surface: kind }), wall = r.line([W.end, PAIR_105.back], [W.end, W.b], [0, W.b]);
  return [...r.wing(W, PAIR_105.back, ROOF_105, C.tiles, C.line, C.gutter, '#b9b8b1'), coat(r.K, wall[0]!, wall[1]!, 0, W.eave - 0.06, brick, seam, kind === 'siding' ? 'siding' : kind, 0.02), coat(r.K, wall[1]!, wall[2]!, foot, W.eave - 0.06, brick, seam, kind, 0.02)];
}
export const porchRoof = (h: Half, reach: number, C: { tiles: string; line: string; fascia: string; gutter: string }): RoofPart[] => {
  const P = PAIR_105.porch;
  return [...lid(h, { d0: 0, d1: reach, edge: P.b, wall: PAIR_105.wall, low: P.low, high: P.high, hip1: 0.4, tiles: C.tiles, line: C.line, trim: C.fascia, fascia: 0.42, gutter: C.gutter }), h.slab(0, P.b - 0.32, reach - 0.1, P.b - 0.12, 3.3, 3.46, C.fascia)];
};
export const porchFloor = (h: Half, reach: number, [p, q]: readonly [number, number], base: string, floor: string): RoofPart[] => {
  const f = PAIR_105.porch.floor, w = PAIR_105.wall - 0.05;
  return [h.slab(0, w, reach, 6.92, 0, f - 0.05, base), h.slab(0, w, reach + 0.02, 6.98, f - 0.05, f, floor), ...h.flight(...h.span(p, q), 6.98, f, 5, 0.27, floor)];
};
export const canopy = (h: Half, reach: number): RoofPart[] => {
  const { canopy: P, wall } = PAIR_101;
  return [
    h.slab(0, wall, reach, P.b, P.y0 + 0.08, P.y1 - 0.06, '#24272a'), h.slab(0, wall, reach + 0.04, P.b + 0.04, P.y1 - 0.06, P.y1, '#2c3033'), h.slab(0, P.b - 0.06, reach + 0.02, P.b + 0.02, P.y0, P.y1 - 0.06, '#1f2224'), h.slab(reach - 0.05, wall, reach + 0.02, P.b, P.y0, P.y1 - 0.06, '#1f2224'),
    ...nearOnly([h.H('#1a1c1e', ...[0, reach + 0.04].flatMap((d): P3[] => [[d, P.b + 0.02, P.y1 - 0.12], [d, P.b + 0.13, P.y1 - 0.1], [d, P.b + 0.14, P.y1], [d, P.b + 0.02, P.y1]]))]),
  ];
};
