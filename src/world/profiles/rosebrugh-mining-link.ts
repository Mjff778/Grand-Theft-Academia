import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { LINK, linkAt, linkWall } from './kit/rosebrugh-plan.ts';
import { squareWindow, type Face } from './kit/stonework.ts';


const TEAL = '#2f5f70', EDGE = '#24495a', GLASS = '#5d7f90';
const E = linkWall([LINK.a1, LINK.b1], [LINK.a1, LINK.b0]), W = linkWall([LINK.a0, LINK.b0], [LINK.a0, LINK.b1]);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -0.06, out, colour);
const side = (F: Face): RoofPart[] => {
  const L = F.length, y = LINK.base;
  return [
    squareWindow(F, L / 2, y + 2.05, L - 0.5, 2.6, 2, 1, TEAL, GLASS, { out: 0.06, bar: 0.1 }), bar(F, 0, L, LINK.top - 0.12, LINK.top + 0.1, 0.1, EDGE), bar(F, 0, L, y - 0.05, y + 0.3, 0.08, EDGE),
    ...nearOnly([bar(F, 0, L, y + 1.95, y + 2.08, 0.1, EDGE), bar(F, 0, L, y + 4.62, y + 4.75, 0.1, EDGE), bar(F, L / 2 - 0.03, L / 2 + 0.03, y + 0.3, y + 1.95, 0.07, EDGE), bar(F, L / 2 - 0.03, L / 2 + 0.03, y + 4.75, LINK.top - 0.12, 0.07, EDGE), ...[0.08, L - 0.08].map((s) => bar(F, s - 0.08, s + 0.08, y + 0.3, LINK.top - 0.12, 0.09, TEAL))]),
  ];
};
export default {
  osm: 'w1026901988',
  name: 'Rosebrugh-Mining Link',
  wall: TEAL, roof: '#4a5355', trim: EDGE, glass: GLASS, style: 'blank',
  roofParts: [
    ...side(E), ...side(W),
    { type: 'block', outline: [[LINK.a0 + 0.03, LINK.b0 + 0.02], [LINK.a1 - 0.03, LINK.b0 + 0.02], [LINK.a1 - 0.03, LINK.b1 - 0.02], [LINK.a0 + 0.03, LINK.b1 - 0.02]].map(([a, b]) => linkAt(a!, b!)), y: LINK.base - 0.04, height: 0.2, colour: '#3c4649' },
  ],
} satisfies BuildingProfile;
