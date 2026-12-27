import type { RoofPart } from '../../appearance/profile.ts';
import type { HenryHouse, HenryLook } from './henry-west-bays.ts';

export const SECOND_BRICK = '#8a6453', SECOND_SEAM = '#7b5848';
export const SECOND: Omit<HenryLook, 'trim' | 'gutter' | 'frame'> = { brick: SECOND_BRICK, mortar: SECOND_SEAM, relief: '#764b3b', tiles: '#6c6c6b', line: '#5a5a5a', sill: '#857d73', base: '#7f594a' };
export function secondBay(h: HenryHouse, frame: string, o: { stained?: boolean } = {}): RoofPart[] {
  const { X, K } = h, low = [0.95, 3.02, 2.55] as const, high = [4.25, 6.3, 5.9] as const, outer = K.lift(h.far, 0);
  return [
    ...h.walls([[3.62, 3.69]]), ...([[2.78, 3.58], [4.12, 4.92]] as const).flatMap(([p, q]) => [...h.pane(h.mid, X(p), X(q), low, { stained: o.stained }), ...h.pane(h.mid, X(p), X(q), high)]), ...h.bricks(h.mid, X(2.7), X(5.0), 6.5, 6.7),
    ...h.pane(outer, 0.36, 0.78, low), ...h.pane(outer, 0.36, 0.78, high), ...K.arched(h.attic, X(h.c), 7.25, 0.74, 1.25, { frame, ring: '#764b3b', sill: '#857d73' }),
  ];
}
