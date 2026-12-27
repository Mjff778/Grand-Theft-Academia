import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, houseKit, IRON, nearOnly, painted, range, stroke, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { H132, NO_132 } from './kit/baldwin-north-plan.ts';

const GREEN = '#647042', PALE = '#a9a77f', INK = '#1f2325', TEAL = '#4f9d98', LIME = '#86b552', ORANGE = '#c0703c', RUST = '#6a3f32', K = houseKit(NO_132, { brick: GREEN, mortar: '#5f6d3f', frame: IRON, sill: false, surface: 'painted-brick' });
const { front, back, east, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, top } = H132, wall = front(a0, a1, b1);

const painting = (): RoofPart[] => {
  const F = wall.F, P = (shapes: readonly (readonly Pt[])[], out: number, c: string): RoofPart[] => painted(F, shapes, c, out);
  const east = [[4.35, 1.5, 4.75, 3.05, 0.34, 0.24], [4.7, 3.0, 5.2, 1.75, 0.22, 0.36], [4.4, 2.05, 5.3, 2.35, 0.2, 0.26], [5.15, 1.45, 5.45, 3.0, 0.34, 0.26], [5.4, 2.95, 6.0, 2.6, 0.26, 0.34], [5.95, 2.6, 5.45, 2.2, 0.3, 0.2], [5.5, 2.2, 6.3, 1.35, 0.24, 0.36], [6.25, 1.75, 6.35, 2.85, 0.32, 0.36], [6.35, 2.85, 6.95, 2.8, 0.3, 0.32], [6.95, 2.8, 6.9, 1.7, 0.36, 0.3], [6.9, 1.65, 6.3, 1.6, 0.26, 0.3], [7.15, 1.3, 7.05, 2.95, 0.3, 0.22]] as const;
  const facets = [[4.45, 1.95, 4.7, 2.85, 0.16, 0.1, 0], [4.85, 2.6, 5.12, 1.95, 0.1, 0.2, 1], [5.25, 1.65, 5.42, 2.5, 0.18, 0.12, 0], [5.55, 2.85, 5.9, 2.65, 0.12, 0.18, 1], [5.75, 1.95, 6.2, 1.45, 0.1, 0.2, 0], [6.32, 2.0, 6.38, 2.7, 0.18, 0.2, 0], [6.55, 2.82, 6.85, 2.78, 0.14, 0.16, 1], [6.92, 2.5, 6.9, 1.85, 0.18, 0.14, 0], [6.7, 1.62, 6.4, 1.6, 0.1, 0.14, 1], [7.12, 1.5, 7.07, 2.4, 0.14, 0.1, 1]] as const;
  const west = [[2.0, 1.65, 2.2, 2.95, 0.3, 0.24], [2.2, 2.9, 2.55, 2.1, 0.22, 0.26], [2.55, 2.1, 2.95, 2.95, 0.24, 0.22], [2.95, 2.95, 3.1, 1.6, 0.26, 0.32], [2.5, 1.35, 3.3, 1.0, 0.28, 0.3], [3.3, 1.0, 3.35, 1.55, 0.26, 0.2], [3.45, 2.3, 3.55, 1.35, 0.26, 0.3]] as const;
  const spots = range(18).map((i) => disc(0.75 + ((i * 2.37) % 8.0), 0.45 + ((i * 0.83) % 2.6), 0.3 + (i % 3) * 0.11, 9));
  return [
    ...P([[[4.45, 0], [7.15, 0], [7.15, 0.9], [4.45, 0.9]]], 0.008, PALE), ...P(spots.filter((_, i) => i % 2), 0.012, '#76853f'), ...P(spots.filter((_, i) => !(i % 2)), 0.015, '#4f5d33'),
    ...P(east.map((q) => stroke(q, 0.1)), 0.02, '#cfd3c8'), ...P(east.map((q) => stroke(q, 0.045)), 0.026, INK), ...P(facets.filter((q) => !q[6]).map((q) => stroke(q)), 0.032, LIME), ...P(facets.filter((q) => q[6]).map((q) => stroke(q)), 0.032, TEAL),
    ...P([disc(6.0, 2.62, 0.2, 10)], 0.036, LIME), ...P([[[5.9, 2.58], [6.12, 2.6], [6.1, 2.7], [5.9, 2.68]]], 0.041, TEAL),
    ...P(west.map((q) => stroke(q, 0.09)), 0.02, INK), ...P(west.map((q) => stroke(q, 0.05)), 0.026, ORANGE), ...P(west.map((q) => stroke(q, -0.03)), 0.032, '#cbcabf'),
    ...P([[[1.35, 0.55], [1.95, 0.55], [2.0, 1.15], [1.85, 1.4], [1.5, 1.42], [1.32, 1.15]]], 0.02, '#c9cdc4'), ...P([1.52, 1.78].map((x) => disc(x, 1.12, 0.07, 7)), 0.026, INK),
  ];
};
export default {
  osm: NO_132.osm, name: '132 Baldwin Street',
  style: 'blank', wall: GREEN, roof: '#4a4744', trim: '#6b6459', glass: '#2b3138', surface: 'painted-brick', mortar: '#5f6d3f',
  wallColours: [{ walls: [K.ab(a1, 2)], colour: '#8d5a48' }, { walls: [K.ab(-30, b0)], colour: '#8d5a48' }],
  doors: [{ wall: K.ab(-35.45, b1), width: 0.9, height: 2.1, shape: 'rect' }, { wall: K.ab(-28.4, b1), width: 0.9, height: 2.1, shape: 'rect' }],
  roofParts: ((): RoofPart[] => {
    sash(wall, -28.75, -27.85, 2.5, 3.05, { rail: 0, lights: 3 }); sash(east(a1, b0, b1), 1.6, 2.6, 1.4, 2.4, { rail: 0, lights: 3 }); sash(back(a0, a1, b0), -33, -31.6, 1.5, 2.5, { rail: 0, lights: 2 });
    const AW = '#8f857a', l = -36.2, r = -34.55, o = 0.95, aw = (a: number): P3[] => [[a, b1, 2.42], [a, b1 + o, 2.42], [a, b1 + o, 2.78], [a, b1 + o * 0.8, 3.08], [a, b1 + o * 0.4, 3.2], [a, b1, 3.22]], box = (p: number, q: number, u: number, v: number, y0: number, y1: number, c: string): RoofPart => slab(p, u, q, v, y0, y1, c);
    return [
      ...painting(), course([[a0, b1], [a1, b1], [a1, b0]], top - 0.1, top + 0.06, 0.07, '#4d4843'),
      hull(AW, ...aw(l), ...aw(r)), ...nearOnly([hull('#3a3733', [l + 0.3, b1 + o + 0.004, 2.52], [r - 0.3, b1 + o + 0.004, 2.52], [l + 0.3, b1 + o + 0.004, 2.68], [r - 0.3, b1 + o + 0.004, 2.68], [l + 0.3, b1 + o - 0.05, 2.52], [r - 0.3, b1 + o - 0.05, 2.68])]),
      ...K.door(wall, -36.0, -34.9, 0.02, 2.35, { frame: '#c9c5ba', leaf: '#d0ccc1', panes: [[0.2, 0.52, 0.8, 0.9]] }), ...K.door(wall, -28.85, -27.95, 0.02, 2.4, { frame: '#8f9495', leaf: '#aab0b1', knob: 'l' }), ...nearOnly([on(wall, -28.7, -28.2, 1.35, 1.42, 0.09, '#b5544f'), on(wall, -28.6, -28.15, 0.9, 0.96, 0.09, INK), on(wall, -28.5, -28.4, 0.6, 1.1, 0.09, INK)]),
      box(-34.2, -30.0, 0.3, 1.7, 4.05, 4.75, RUST), box(-32.9, -31.0, 0.5, 1.6, 4.75, 6.3, '#5a4038'), ...[-33.9, -30.4].map((a) => box(a - 0.08, a + 0.08, 0.4, 1.6, top, 4.05, '#4a3630')), bar(front(-32.9, -31.0, 1.6).F, 0.15, 1.75, 5.0, 6.1, 0.02, '#8a9496'), ...nearOnly([[0.28, 5.2, 0.45, 5.98], [0.45, 5.9, 0.85, 5.55], [0.85, 5.6, 0.7, 5.12], [1.0, 5.15, 1.25, 5.95], [1.25, 5.9, 1.55, 5.3], [1.1, 5.5, 1.5, 5.6]].map(([x0, y0, x1, y1]) => front(-32.9, -31.0, 1.6).F.solid([[x0! - 0.07, y0!], [x0! + 0.07, y0!], [x1! + 0.07, y1!], [x1! - 0.07, y1!]], 0, 0.035, INK))), box(-29.6, -28.8, 2.2, 3.0, top, 4.1, '#9a9c99'),
      ...K.joinery(),
    ];
  })(),
} satisfies BuildingProfile;
