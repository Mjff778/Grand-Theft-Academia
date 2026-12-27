import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G54 as G } from './kit/henry-west-south-plan.ts';

const DARK = '#3c4344', ROOF = '#66706c', LINE = '#545e5a';
const g = garageKit(G, { brick: DARK, mortar: '#333a3b', frame: DARK, sill: false, surface: 'siding' }), { K, F, L } = g, m = L / 2, { a0, a1, b0, b1, top } = G, high = 3.25;
const view = (p: number, q: number): ReturnType<typeof painted> => {
  const w = q - p, at = (u: number, y: number): Pt => [p + u * w, y];
  return [bar(F, p, q, 0.1, 2.1, 0.05, '#8d8694'), ...nearOnly([...painted(F, [[at(0, 1.45), at(1, 1.45), at(1, 1.75), at(0, 1.6)]], '#a79fa8', 0.056), ...painted(F, [[at(0, 1.1), at(1, 1.1), at(1, 1.35), at(0.7, 1.28), at(0.4, 1.42), at(0, 1.3)]], '#5d5a63', 0.062), ...painted(F, [[at(0, 0.12), at(1, 0.12), at(1, 0.95), at(0.6, 1.12), at(0, 1.05)]], '#6f6874', 0.068), ...painted(F, [[at(0.2, 0.12), at(0.75, 0.12), at(0.55, 0.8), at(0.42, 0.82)]], '#8a8390', 0.074)])];
};

export default {
  osm: G.osm, name: 'Garage behind 54 Henry Street', style: 'blank', wall: DARK, roof: ROOF, trim: DARK, glass: GLASS, surface: 'siding', mortar: '#333a3b',
  roofParts: [
    ...K.slope([[a0 - 0.1, b0 - 0.35, top], [a1 + 0.1, b0 - 0.35, top], [a1 + 0.1, b1 + 0.2, high], [a0 - 0.1, b1 + 0.2, high]], ROOF, LINE, 0.12), K.hull(DARK, ...[a0, a1].flatMap((a): P3[] => [[a, b0, top - 0.1], [a, b1, top - 0.1], [a, b1, high - 0.14]])), K.gutter(a0 - 0.1, a1 + 0.1, b0 - 0.35, top, '#4a4f50', -1),
    ...view(0.5, m - 0.2), ...view(m + 0.2, L - 0.5), ...[0.2, m, L - 0.2].map((s) => bar(F, s - 0.2, s + 0.2, 0, 2.3, 0.09, DARK)), bar(F, 0, L, 2.12, 2.4, 0.1, '#454c4d'), ...g.yard('#6b6358', DARK),
  ],
} satisfies BuildingProfile;
