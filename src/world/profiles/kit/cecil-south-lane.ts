import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, nearOnly, range, type Face, type Look } from './baldwin-north-pieces.ts';
import { lone, type Garage } from './cecil-south-plan.ts';

export function garageKit(G: Garage, look: Look) {
  const K = houseKit(lone(G), look), { a0, a1, b0, b1 } = G, lane = K.lift(K.back(a0, a1, b0), 0.03), F = lane.F, L = F.length, ring = [[a0, b1], [a1, b1], [a1, b0], [a0, b0], [a0, b1]] as const;
  const door = (s0: number, s1: number, y1: number, leaf: string, seam: string, frame: string, rows = 4, cols = 6): RoofPart[] => [
    bar(F, s0 - 0.12, s1 + 0.12, 0, y1 + 0.12, 0.03, frame), bar(F, s0, s1, 0.02, y1, 0.05, leaf), ...nearOnly([...range(rows - 1).map((i) => bar(F, s0, s1, (y1 * (i + 1)) / rows - 0.012, (y1 * (i + 1)) / rows + 0.012, 0.056, seam)), ...range(cols - 1).map((i) => { const s = s0 + ((s1 - s0) * (i + 1)) / cols; return bar(F, s - 0.01, s + 0.01, 0.06, y1 - 0.04, 0.055, seam); })]),
  ];
  const yard = (leaf: string, frame: string): RoofPart[] => K.door(K.lift(K.front(a0, a1, b1), 0.03), a0 + 0.8, a0 + 1.7, 0.02, 2.1, { frame, leaf });
  const around = (y0: number, y1: number, out: number, colour: string): RoofPart => K.course(ring, y0, y1, out, colour);
  return { K, G, lane, F: F as Face, L, door, yard, around };
}
export const chance = (i: number): number => { const v = Math.sin((i + 1) * 127.1) * 43758.5453; return v - Math.floor(v); };
